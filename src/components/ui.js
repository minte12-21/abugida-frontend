'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Icon from './Icon';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { uploadFiles } from '@/lib/api';
import { homeFor } from '@/lib/format';

export function Spinner({ full = false, size = 28 }) {
  const el = (
    <div className="relative" style={{ width: full ? 64 : size, height: full ? 64 : size }}>
      <div className="ring-load" />
      {full && <img src="/logo.png" alt="" className="absolute inset-2 w-[calc(100%-1rem)] h-[calc(100%-1rem)] rounded-full object-cover animate-pulse" />}
    </div>
  );
  return full ? <div className="h-full min-h-[50vh] flex items-center justify-center">{el}</div> : el;
}

export function Empty({ icon = 'box', title, text }) {
  return (
    <div className="flex flex-col items-center text-center px-8 py-14 text-ink/70 animate-pop">
      <div className="relative mb-5">
        <div className="absolute -inset-3 rounded-full bg-gold/15" />
        <div className="relative w-20 h-20 rounded-full bg-soft border-2 border-dashed border-gold/60 flex items-center justify-center text-gold-deep dark:text-gold">
          <Icon name={icon} size={34} />
        </div>
      </div>
      <div className="font-extrabold text-ink text-lg">{title}</div>
      {text && <div className="text-sm mt-1 text-ink/60">{text}</div>}
    </div>
  );
}

// Horizontal scroller: touch scroll, mouse drag, optional arrow buttons and optional auto-slide.
export function HScroll({ children, className = '', arrows = false, autoplay = 0 }) {
  const ref = useRef(null);
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  const pause = useRef(0);

  const by = (dir) => {
    const el = ref.current;
    if (!el) return;
    pause.current = Date.now() + 5000;
    el.scrollBy({ left: dir * Math.max(120, el.clientWidth * 0.6), behavior: 'smooth' });
  };

  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(() => {
      const el = ref.current;
      if (!el || Date.now() < pause.current) return;
      if (el.scrollWidth <= el.clientWidth + 4) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) el.scrollTo({ left: 0, behavior: 'smooth' });
      else el.scrollBy({ left: Math.max(90, el.clientWidth * 0.4), behavior: 'smooth' });
    }, autoplay);
    return () => clearInterval(id);
  }, [autoplay]);

  const down = (e) => {
    if (e.pointerType !== 'mouse') return;
    drag.current = { on: true, x: e.clientX, left: ref.current.scrollLeft, moved: false };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    ref.current.scrollLeft = d.left - dx;
    pause.current = Date.now() + 5000;
  };
  const up = () => {
    drag.current.on = false;
  };
  const arrow = 'absolute top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-surface/95 text-ink shadow-md border border-gold/50 flex items-center justify-center active:scale-90 transition';
  return (
    <div className="relative">
      <div
        ref={ref}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.stopPropagation();
            e.preventDefault();
            drag.current.moved = false;
          }
        }}
        className={`flex overflow-x-auto no-scrollbar select-none touch-pan-x ${className}`}
        style={{ WebkitOverflowScrolling: 'touch', cursor: 'grab' }}
      >
        {children}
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

// Bottom sheet. Rendered inside the app frame (absolute), lifted above the on-screen keyboard.
export function Sheet({ title, onClose, children, tall = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="absolute inset-0 z-[60] flex flex-col justify-end" style={{ paddingBottom: tall ? 0 : 'var(--kb, 0px)' }}>
      <div className="absolute inset-0 bg-black/50 animate-fade" onClick={onClose} />
      <div className={`relative bg-surface rounded-t-[28px] flex flex-col animate-sheet shadow-2xl ${tall ? 'h-full' : 'max-h-full'}`}>
        <div className="flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
          <div className="font-extrabold text-ink text-lg">{title}</div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-soft text-ink flex items-center justify-center" aria-label="close">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pt-1" style={{ paddingBottom: tall ? 'calc(2rem + var(--kb, 0px))' : '2rem' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="block mb-3">
      <span className="block text-[13px] font-semibold text-ink/80 mb-1 ml-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-ink/50 mt-1 ml-1">{hint}</span>}
    </label>
  );
}

export function Segmented({ value, onChange, options }) {
  return (
    <div className="flex bg-soft rounded-full p-1 gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-full py-2 text-sm font-bold transition ${value === o.value ? 'bg-navy text-white dark:bg-gold dark:text-navy-dark shadow' : 'text-ink/70'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function GenderBadge({ gender }) {
  const { t } = useI18n();
  const cls = { boys: 'bg-blue-100 text-blue-700', girls: 'bg-pink-100 text-pink-600', both: 'bg-purple-100 text-purple-700' }[gender] || '';
  return <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cls}`}>{t('g_' + gender)}</span>;
}

export function StatusBadge({ status }) {
  const { t } = useI18n();
  const cls = {
    new: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    delivered: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-600',
  }[status];
  return <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cls}`}>{t('st_' + status)}</span>;
}

export function Avatar({ src, name = '?', size = 44 }) {
  return src ? (
    <img src={src} alt="" className="rounded-full object-cover shrink-0" style={{ width: size, height: size }} />
  ) : (
    <div
      className="rounded-full bg-gradient-to-br from-navy to-navy-light text-white font-bold flex items-center justify-center shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {String(name).trim().charAt(0).toUpperCase()}
    </div>
  );
}

// Full-frame image viewer
export function Lightbox({ src, onClose }) {
  if (!src) return null;
  return (
    <div className="absolute inset-0 z-[80] bg-black/92 flex items-center justify-center animate-fade" onClick={onClose}>
      <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center">
        <Icon name="x" />
      </button>
      <img src={src} alt="" className="max-w-full max-h-full object-contain" />
    </div>
  );
}

// Redirects visitors who are not logged in (or have the wrong role)
export function Guard({ roles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const wrong = user && roles && !roles.includes(user.role);
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login?next=' + encodeURIComponent(path));
    else if (wrong) router.replace(homeFor(user.role));
  }, [loading, user, wrong, path, router]);
  if (loading || !user || wrong) return <Spinner full />;
  return children;
}

export function PageTitle({ children, back, right }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2 px-4 pt-4 pb-2">
      {back && (
        <button onClick={() => router.back()} className="w-9 h-9 rounded-full bg-soft text-ink flex items-center justify-center shrink-0">
          <Icon name="back" size={20} />
        </button>
      )}
      <h1 className="text-xl font-extrabold text-ink flex-1 truncate">{children}</h1>
      {right}
    </div>
  );
}

// Multi image picker that uploads immediately. First image = main image.
export function ImageUploader({ value = [], onChange, folder, max = 10, single = false }) {
  const { errText } = useI18n();
  const { toast } = useUI();
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  async function pick(e) {
    const files = [...e.target.files].slice(0, Math.max(0, max - value.length));
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      const urls = await uploadFiles(files, folder);
      onChange(single ? urls.slice(0, 1) : [...value, ...urls]);
    } catch (err) {
      toast(errText(err), 'err');
    } finally {
      setBusy(false);
    }
  }
  const makeMain = (i) => onChange([value[i], ...value.filter((_, j) => j !== i)]);

  return (
    <div className="flex flex-wrap gap-2">
      {value.map((u, i) => (
        <div key={u} className="relative w-[78px] h-[78px] rounded-2xl overflow-hidden border border-ink/15">
          <img src={u} alt="" className="w-full h-full object-cover" />
          {i === 0 && !single && <span className="absolute bottom-0 inset-x-0 bg-gold text-navy-dark text-[10px] font-bold text-center">★</span>}
          {i > 0 && (
            <button type="button" onClick={() => makeMain(i)} className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[10px] font-bold">
              ★?
            </button>
          )}
          <button
            type="button"
            onClick={() => onChange(value.filter((_, j) => j !== i))}
            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center"
          >
            <Icon name="x" size={12} />
          </button>
        </div>
      ))}
      {value.length < max && (
        <button
          type="button"
          onClick={() => input.current && input.current.click()}
          className="w-[78px] h-[78px] rounded-2xl border-2 border-dashed border-ink/25 text-ink/60 flex flex-col items-center justify-center"
        >
          {busy ? <Spinner size={22} /> : <Icon name="image" />}
          <span className="text-[10px] font-bold mt-0.5">+</span>
        </button>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple={!single} hidden onChange={pick} />
    </div>
  );
}
