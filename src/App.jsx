import { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND, inClaude } from './config.js';
import { closeCamera, explain, openCamera } from './camera.js';
import { PortalRenderer } from './engine/renderer.js';
import { attachGestures } from './gestures.js';
import { loadView, saveView } from './view.js';
import { FilterReel } from './components/FilterReel.jsx';
import { Review } from './components/Review.jsx';
import { FlipIcon, Logo } from './components/Icons.jsx';

const INTRO = 'Point your camera at anyone, or at yourself.';

export default function App() {
  const canvas = useRef(null);
  const video = useRef(null);
  const renderer = useRef(null);
  const stream = useRef(null);
  const snapRef = useRef(() => {});
  const request = useRef(0);
  const [phase, setPhase] = useState('start'); // start | opening | live | unsupported
  const [text, setText] = useState(INTRO);
  const [toast, setToast] = useState('');
  const [filter, setFilter] = useState(() => loadView().filter);
  const [thumbnails, setThumbnails] = useState([]);
  const [shot, setShot] = useState(null);

  const open = useCallback(async () => {
    const r = renderer.current;
    if (!r?.supported) return;
    const id = ++request.current;
    setPhase((p) => (p === 'live' ? p : 'opening'));
    closeCamera(stream.current);
    stream.current = null;
    r.live = false;
    try {
      const next = await openCamera(r.view.mirror ? 'user' : 'environment');
      if (id !== request.current) return closeCamera(next);
      stream.current = next;
      video.current.srcObject = next;
      await video.current.play();
      if (id !== request.current) return;
      next.getVideoTracks()[0].onended = () => {
        if (stream.current !== next) return;
        r.live = false;
        setText('The camera stopped. Open it again to carry on.');
        setPhase('start');
      };
      r.live = true;
      setPhase('live');
      setToast('Drag to move, pinch to resize');
    } catch (e) {
      if (id !== request.current) return;
      closeCamera(stream.current);
      stream.current = null;
      setText(explain(e));
      setPhase('start');
    }
  }, []);

  useEffect(() => {
    const r = new PortalRenderer(canvas.current, video.current);
    renderer.current = r;
    if (!r.supported) {
      setText("This browser can't run the filter. Try the latest Chrome, Safari, Edge or Firefox.");
      setPhase('unsupported');
      return undefined;
    }
    r.view = loadView();
    setThumbnails(r.thumbnails());
    r.start();
    const detach = attachGestures(canvas.current, r.view, { onChange: () => saveView(r.view), onSnap: () => snapRef.current() });
    const wake = () => {
      if (!document.hidden && r.live && video.current?.paused) video.current.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', wake);
    if (!inClaude) open(); // hosted: go straight to the camera
    return () => {
      request.current++;
      document.removeEventListener('visibilitychange', wake);
      detach();
      r.stop();
      closeCamera(stream.current);
    };
  }, [open]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const pick = (i) => {
    setFilter(i);
    renderer.current.view.filter = i;
    saveView(renderer.current.view);
  };

  const flip = () => {
    const { view } = renderer.current;
    view.mirror = !view.mirror;
    saveView(view);
    open();
  };

  const snap = async () => {
    const r = renderer.current;
    if (!r?.live || r.paused) return;
    r.paused = true;
    try {
      const name = `${BRAND.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
      setShot(await r.capture(name));
    } catch {
      r.paused = false;
      setToast("The picture couldn't be made. Try again.");
    }
  };
  useEffect(() => {
    snapRef.current = snap;
  });

  const retake = () => {
    setShot(null);
    renderer.current.paused = false;
  };

  return (
    <div className="frame">
      <canvas
        ref={canvas}
        className="view"
        tabIndex={0}
        aria-label="Camera with straw portal. Arrow keys move the portal, plus and minus resize it, Enter takes the picture."
      />
      <video ref={video} className="feed" playsInline muted />

      {phase === 'live' && !shot && (
        <>
          <div className="top">
            <p className="mark"><Logo />{BRAND.name}</p>
            <button type="button" className="ic" aria-label="Switch camera" onClick={flip}><FlipIcon /></button>
          </div>
          <FilterReel active={filter} thumbnails={thumbnails} onPick={pick} onSnap={snap} />
        </>
      )}

      {phase !== 'live' && (
        <div className="start">
          <h1>Look through 3,000 straws</h1>
          <p>{phase === 'opening' ? 'Allow the camera when your browser asks.' : text}</p>
          {phase !== 'unsupported' && (
            <button type="button" className="btn" onClick={open} disabled={phase === 'opening'}>
              {phase === 'opening' ? 'Opening camera' : 'Open camera'}
            </button>
          )}
        </div>
      )}

      {toast && !shot && <div className="msg" role="status">{toast}</div>}
      {shot && <Review files={shot} onRetake={retake} />}
      {shot && <div className="flash" />}
    </div>
  );
}
