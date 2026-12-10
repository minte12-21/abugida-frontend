'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { useI18n } from '@/lib/i18n';

// 5 banner photos from web/public/images (hero-1.webp ... hero-5.webp)
const SLIDES = [1, 2, 3, 4, 5].map((n) => `/images/hero-${n}.webp`);

// Pure photos, auto-advances every 5 seconds (like Amazon), swipeable, with left/right arrows.
// ONE "Shop now" button sits over all slides.
export default function HeroSlider({ onShop }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const pausedUntil = useRef(0);
  const [idx, setIdx] = useState(0);
  const safeIdx = Math.min(Math.max(idx, 0), SLIDES.length - 1);

  const goTo = (i) => {
    const el = ref.current;
    if (!el) return;
    const n = (i + SLIDES.length) % SLIDES.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' });
  };
  const cur = () => (ref.current ? Math.round(ref.current.scrollLeft / ref.current.clientWidth) : 0);

  useEffect(() => {
    const id = setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      goTo(cur() + 1);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const manual = (i) => {
    pausedUntil.current = Date.now() + 6000;
    goTo(i);
  };
  const arrow = 'absolute top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center active:scale-90 transition';

  return (
    <div className="relative mx-3 mt-3 rounded-[28px] overflow-hidden ring-2 ring-gold/70 shadow-[0_10px_24px_rgba(16,32,143,.25)]">
      <div
        ref={ref}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onTouchStart={() => (pausedUntil.current = Date.now() + 6000)}
        onMouseDown={() => (pausedUntil.current = Date.now() + 6000)}
      >
        {SLIDES.map((src, i) => (
          <div key={src} className="relative shrink-0 w-full snap-center h-[190px] skeleton">
            <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => manual(cur() - 1)} className={`${arrow} left-2`} aria-label="previous">
        <Icon name="back" size={20} />
      </button>
      <button type="button" onClick={() => manual(cur() + 1)} className={`${arrow} right-2`} aria-label="next">
        <Icon name="chevron" size={20} />
      </button>
      {/* text on the left (change the hero_* texts in lib/dict.js later); photo stays clean, no colour overlay */}
      <div key={idx} className="absolute left-4 top-5 z-10 max-w-[58%] animate-rise pointer-events-none" style={{ textShadow: '0 2px 8px rgba(0,0,0,.65)' }}>
        <div className="text-white font-extrabold text-[20px] leading-tight">
          {t(`hero_${safeIdx + 1}_a`)} <span className="text-gold-light">{t(`hero_${safeIdx + 1}_b`)}</span>
        </div>
        <div className="text-white/95 text-[12px] mt-1 leading-snug">{t('hero_sub')}</div>
      </div>
      <button onClick={onShop} className="btn-gold absolute left-4 bottom-4 z-10 !px-5">
        {t('shop_now')} <Icon name="arrowRight" size={16} />
      </button>
      <div className="absolute bottom-2 right-4 flex gap-1.5">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => manual(i)} aria-label={`slide ${i + 1}`} className={`h-2 rounded-full transition-all ${i === idx ? 'w-6 bg-gold' : 'w-2 bg-white/70'}`} />
        ))}
      </div>
    </div>
  );
}