'use client';
import { useEffect, useState } from 'react';

// Splash shown on every visit: spinning gold rings, popping logo, letter-by-letter wordmark, progress bar.
export default function Loader({ done }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), 750);
    return () => clearTimeout(t);
  }, [done]);
  if (gone) return null;
  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center splash-bg transition-opacity duration-700 ${
        done ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative w-44 h-44">
        <div className="ring ring1" />
        <div className="ring ring2" />
        <img src="/logo.png" alt="ABUGIDA" className="absolute inset-5 w-[calc(100%-2.5rem)] h-[calc(100%-2.5rem)] rounded-full logo-pop shadow-2xl" />
        <span className="spark" style={{ top: 2, right: 14, animationDelay: '0s' }} />
        <span className="spark" style={{ bottom: 10, left: 0, animationDelay: '.5s' }} />
        <span className="spark" style={{ top: 40, left: -10, animationDelay: '1s' }} />
        <span className="spark" style={{ bottom: -6, right: 30, animationDelay: '.3s' }} />
      </div>
      <div className="relative mt-9 flex text-[30px] font-extrabold tracking-[0.28em]">
        {'ABUGIDA'.split('').map((c, i) => (
          <span key={i} className="letter" style={{ animationDelay: `${0.5 + i * 0.09}s` }}>
            {c}
          </span>
        ))}
      </div>
      <div className="relative mt-1 text-white/85 text-xl font-bold" style={{ animation: 'fade .8s ease 1.2s both' }}>
        አቡጊዳ
      </div>
      <div className="relative mt-8 w-52 h-1.5 rounded-full bg-white/15 overflow-hidden">
        <div className="bar" />
      </div>
    </div>
  );
}
