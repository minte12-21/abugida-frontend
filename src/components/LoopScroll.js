'use client';
import { Children, cloneElement, useEffect, useRef } from 'react';
import Icon from './Icon';

// Endless slow marquee (like a news ticker): items glide to the left continuously;
// the one that leaves on the left re-appears on the right, in the same order.
// The visitor can still swipe / drag / use the arrows; auto-motion resumes after a short pause.
// Children must be a plain array of elements. `speed` = pixels per second.
export default function LoopScroll({ children, speed = 28, arrows = false, className = '' }) {
  const ref = useRef(null);
  const state = useRef({ pos: 0, pausedUntil: 0, drag: null, moved: false });
  const items = Children.toArray(children);
  const loop = items.length >= 5; // enough items to need looping

  useEffect(() => {
    const el = ref.current;
    if (!el || !loop) return;
    const s = state.current;
    let raf;
    let last = performance.now();
    // measure once (and on resize) instead of every frame: reading scrollWidth each frame forces a layout and makes scrolling stutter
    let halfW = el.scrollWidth / 2;
    const measure = () => {
      halfW = el.scrollWidth / 2;
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(el);
    let visible = true;
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([en]) => (visible = en.isIntersecting)) : null;
    if (io) io.observe(el);
    const half = () => halfW;
    const tick = (now) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const h = half();
      const pageScrolling = typeof window !== 'undefined' && window.__abuScroll && now < window.__abuScroll;
      if (document.hidden || pageScrolling || !visible) {
        s.pos = el.scrollLeft;
      } else if (now >= s.pausedUntil && h > 0) {
        if (Math.abs(el.scrollLeft - s.pos) > 2) s.pos = el.scrollLeft; // user moved it
        s.pos += (speed * dt) / 1000;
        if (s.pos >= h) s.pos -= h;
        el.scrollLeft = s.pos;
      } else {
        s.pos = el.scrollLeft;
      }
      // manual scrolling past either end wraps around too
      if (h > 0) {
        if (el.scrollLeft >= h) {
          el.scrollLeft -= h;
          s.pos = el.scrollLeft;
        } else if (el.scrollLeft <= 0 && now < s.pausedUntil) {
          el.scrollLeft += h;
          s.pos = el.scrollLeft;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
    };
  }, [loop, speed]);

  const pause = (ms = 2500) => {
    state.current.pausedUntil = performance.now() + ms;
  };
  const down = (e) => {
    pause(60000); // hold while the finger / mouse is down
    if (e.pointerType === 'mouse') state.current.drag = { x: e.clientX, left: ref.current.scrollLeft };
    state.current.moved = false;
  };
  const move = (e) => {
    const d = state.current.drag;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) state.current.moved = true;
    ref.current.scrollLeft = d.left - dx;
  };
  const up = () => {
    state.current.drag = null;
    pause(2500);
  };
  const by = (dir) => {
    pause(1200);
    ref.current.scrollBy({ left: dir * 150, behavior: 'smooth' });
  };

  const arrow = 'absolute top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-surface/95 text-ink shadow-md border border-gold/50 flex items-center justify-center active:scale-90 transition';
  const list = loop ? [...items, ...items.map((c, i) => cloneElement(c, { key: `dup-${c.key ?? i}` }))] : items;
  return (
    <div className="relative">
      <div
        ref={ref}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={() => state.current.drag && up()}
        onClickCapture={(e) => {
          if (state.current.moved) {
            e.stopPropagation();
            e.preventDefault();
            state.current.moved = false;
          }
        }}
        className={`flex overflow-x-auto no-scrollbar select-none touch-pan-x ${className}`}
        style={{ cursor: 'grab' }}
      >
        {list}
      </div>
      {arrows && (
        <>
          <button type="button" onClick={() => by(-1)} className={`${arrow} left-0.5`} aria-label="left">
            <Icon name="back" size={18} />
          </button>
          <button type="button" onClick={() => by(1)} className={`${arrow} right-0.5`} aria-label="right">
            <Icon name="chevron" size={18} />
          </button>
        </>
      )}
    </div>
  );
}
