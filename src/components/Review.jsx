import { useEffect, useMemo, useState } from 'react';
import { inClaude, SITE, SITE_URL } from '../config.js';
import { CloseIcon } from './Icons.jsx';

const canShare = (file) => {
  try {
    return !inClaude && Boolean(navigator.canShare?.({ files: [file] }));
  } catch {
    return false;
  }
};

async function saveFile(file, url) {
  if (inClaude) {
    const downloads = await window.claude.use('downloads');
    if (!downloads) return "Saving isn't available here. Press and hold the picture instead.";
    await downloads.save({ filename: file.name, data: file });
    return 'Saved.';
  }
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  return 'Saved to your downloads.';
}

export function Review({ files, onRetake }) {
  const [format, setFormat] = useState('png');
  const [note, setNote] = useState('');
  const [urls, setUrls] = useState(null);
  const file = files[format];
  const shareable = useMemo(() => canShare(files.png), [files]);

  useEffect(() => {
    const next = { png: URL.createObjectURL(files.png), jpg: URL.createObjectURL(files.jpg) };
    setUrls(next);
    return () => Object.values(next).forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const share = async () => {
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      if (e.name !== 'AbortError') setNote("Sharing isn't available here. Use Save.");
    }
  };
  const save = async () => {
    try {
      setNote(await saveFile(file, urls[format]));
    } catch {
      setNote("It wasn't saved. Try again, or press and hold the picture.");
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE_URL);
      setNote('Link copied. Paste it into a Link sticker.');
    } catch {
      setNote(SITE_URL);
    }
  };
  const details = `1080 x 1920, ${(file.size / 1048576).toFixed(1)} MB${SITE ? '. Add a Link sticker so friends can try it.' : ''}`;

  return (
    <div className="done">
      {urls && <img src={urls.png} alt="Your picture through the straw portal" />}
      <div className="top">
        <button type="button" className="ic" aria-label="Retake" onClick={onRetake}><CloseIcon /></button>
        <div className="seg" role="group" aria-label="File type">
          {['png', 'jpg'].map((f) => (
            <button key={f} type="button" aria-pressed={f === format} onClick={() => { setFormat(f); setNote(''); }}>{f.toUpperCase()}</button>
          ))}
        </div>
      </div>
      <div className="out">
        <div className="acts">
          {shareable && <button type="button" className="btn" onClick={share}>Share to story</button>}
          <button type="button" className={shareable ? 'btn ghost' : 'btn'} onClick={save}>Save</button>
          {SITE && <button type="button" className="btn ghost" onClick={copy}>Copy link</button>}
        </div>
        <p className="note" role="status">{note || details}</p>
      </div>
    </div>
  );
}
