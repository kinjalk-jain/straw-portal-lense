import { useLayoutEffect, useRef } from 'react';
import { FILTERS } from '../filters.js';

const STEP = 72; // item width plus gap, matches styles.css

// Swipe to choose. The filter inside the ring is active, and tapping it takes the picture.
export function FilterReel({ active, thumbnails, onPick, onSnap }) {
  const reel = useRef(null);

  useLayoutEffect(() => {
    reel.current.scrollLeft = active * STEP;
    // Only on first show: afterwards the scroll position drives the choice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = () => {
    const i = Math.max(0, Math.min(FILTERS.length - 1, Math.round(reel.current.scrollLeft / STEP)));
    if (i !== active) onPick(i);
  };

  return (
    <div className="dock">
      <span className="fname" role="status">{FILTERS[active].name}</span>
      <div className="car">
        <div className="reel" ref={reel} onScroll={onScroll}>
          {FILTERS.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-current={i === active}
              aria-label={i === active ? `Take picture, ${name}` : name}
              style={thumbnails[i] ? { backgroundImage: `url(${thumbnails[i]})` } : undefined}
              onClick={() => (i === active ? onSnap() : reel.current.scrollTo({ left: i * STEP, behavior: 'smooth' }))}
            />
          ))}
        </div>
        <span className="ring" />
      </div>
    </div>
  );
}
