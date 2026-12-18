'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Icon from './Icon';
import Loader from './Loader';
import ProductView from './ProductView';
import OrderForm from './OrderForm';
import SoldForm from './SoldForm';
import AskSheet from './AskSheet';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery, prefetch } from '@/lib/hooks';
import { subscribeBusy } from '@/lib/api';
import { useTheme } from '@/lib/theme';

const NAV_USER = [
  { href: '/', icon: 'home', key: 'nav_home' },
  { href: '/categories', icon: 'grid', key: 'nav_categories' },
  { href: '/orders', icon: 'clipboard', key: 'nav_orders' },
  { href: '/cart', icon: 'cart', key: 'nav_cart', badge: 'cart' },
  { href: '/profile', icon: 'user', key: 'nav_profile' },
];
const NAV_ADMIN = [
  { href: '/admin', icon: 'tag', key: 'nav_products' },
  { href: '/admin/sold', icon: 'cash', key: 'nav_sold' },
  { href: '/admin/stock', icon: 'box', key: 'nav_stock' },
  { href: '/admin/chat', icon: 'chat', key: 'nav_chat', badge: 'chat' },
  { href: '/profile', icon: 'user', key: 'nav_profile' },
];
const NAV_OWNER = [
  { href: '/owner', icon: 'inbox', key: 'nav_inbox', badge: 'chat', also: ['/owner/chat'] },
  { href: '/owner/products', icon: 'tag', key: 'nav_products' },
  { href: '/owner/stock', icon: 'box', key: 'nav_stock' },
  { href: '/owner/sales', icon: 'chart', key: 'nav_sales' },
  { href: '/owner/more', icon: 'settings', key: 'nav_more', badge: 'orders', also: ['/owner/users', '/owner/types', '/owner/settings', '/owner/admin', '/owner/orders'] },
];
const SHARED = ['/profile', '/notifications'];
const NAV_HEIGHT = 84;

function Badge({ n }) {
  if (!n) return null;
  return (
    <span className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-surface">
      {n > 9 ? '9+' : n}
    </span>
  );
}

function Header({ section }) {
  const { lang, toggle, t } = useI18n();
  const { user, logout } = useAuth();
  const cart = useCart();
  const { q, setQ } = useUI();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const staff = section !== 'user';

  const notif = useQuery('/notifications/count', { events: ['notification:new'], enabled: !!user });
  const unread = useQuery('/messages/unread', { events: ['message:new', 'message:read'], enabled: !!user });
  useEffect(() => {
    const f = () => {
      notif.reload();
      unread.reload();
    };
    window.addEventListener('abugida:recount', f);
    return () => window.removeEventListener('abugida:recount', f);
  });

  const showSearch = pathname === '/';
  const iconBtn = 'relative w-10 h-10 rounded-full bg-surface shadow-[0_3px_10px_rgba(16,32,143,.15)] border border-ink/10 flex items-center justify-center text-ink active:scale-95 transition';

  return (
    <header className="shrink-0 z-30 bg-surface px-3 pt-[max(env(safe-area-inset-top),8px)] pb-2 border-b border-ink/5">
      <div className="flex items-center gap-2">
        <Link href={user && staff ? (section === 'owner' ? '/owner' : '/admin') : '/'} className="shrink-0">
          <img src="/logo.png" alt="ABUGIDA" className="w-11 h-11 rounded-full ring-2 ring-gold object-cover" />
        </Link>
        <div className="w-px h-9 bg-gold/70" />
        <div className="leading-none">
          <div className="font-extrabold text-ink text-[24px] leading-[1.05]">አቡጊዳ</div>
          <div className="tracking-[0.3em] text-gold-deep font-bold text-[11px] mt-0.5">ABUGIDA</div>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button onClick={toggleTheme} className="w-9 h-9 rounded-full bg-soft text-ink flex items-center justify-center active:scale-95 transition" aria-label="theme">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          <button onClick={toggle} className="h-9 px-3 rounded-full bg-navy text-white dark:bg-gold dark:text-navy-dark text-xs font-extrabold active:scale-95 transition" aria-label="language">
            {lang === 'am' ? 'EN' : 'አማ'}
          </button>
          {!staff && (
            <>
              <Link href="/chat" className={iconBtn} aria-label="chat">
                <Icon name="chat" size={20} />
                <Badge n={user && unread.data ? unread.data.count : 0} />
              </Link>
              <Link href="/cart" className={iconBtn} aria-label="cart">
                <Icon name="cart" size={21} />
                <Badge n={cart.count} />
              </Link>
              <Link href="/notifications" className={iconBtn} aria-label="notifications">
                <Icon name="bell" size={21} />
                <Badge n={user && notif.data ? notif.data.count : 0} />
              </Link>
            </>
          )}
          {staff && user && (
            <>
              <Link href="/notifications" className={iconBtn} aria-label="notifications">
                <Icon name="bell" size={20} />
                <Badge n={notif.data ? notif.data.count : 0} />
              </Link>
              <button
                onClick={() => {
                  logout();
                  router.push('/');
                }}
                className={iconBtn}
                aria-label="logout"
              >
                <Icon name="logout" size={20} />
              </button>
            </>
          )}
        </div>
      </div>
      {showSearch && (
        <form
          className="mt-2 flex items-center rounded-full border border-ink/10 bg-soft/60 pl-4 pr-1 py-1 shadow-inner"
          onSubmit={(e) => {
            e.preventDefault();
            document.activeElement && document.activeElement.blur();
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search_ph')}
            className="flex-1 min-w-0 bg-transparent outline-none text-ink placeholder:text-ink/40 py-2"
            enterKeyHint="search"
          />
          {/* single search icon (the duplicate on the left was removed) */}
          <button type="submit" className="w-11 h-11 rounded-full bg-gold-grad text-navy-dark flex items-center justify-center shadow" aria-label="search">
            <Icon name="search" size={21} />
          </button>
        </form>
      )}
    </header>
  );
}

function BottomNav({ section }) {
  const { t } = useI18n();
  const newOrders = useQuery('/orders/unseen', { events: ['orders:changed'], enabled: section === 'owner' });
  const cart = useCart();
  const { user } = useAuth();
  const pathname = usePathname();
  const unread = useQuery('/messages/unread', { events: ['message:new', 'message:read'], enabled: !!user });
  const items = section === 'owner' ? NAV_OWNER : section === 'admin' ? NAV_ADMIN : NAV_USER;

  const active = (it) => {
    if (pathname === it.href) return true;
    if (it.href !== '/' && it.href !== '/admin' && it.href !== '/owner' && pathname.startsWith(it.href + '/')) return true;
    return (it.also || []).some((p) => pathname === p || pathname.startsWith(p + '/'));
  };
  const badgeFor = (it) => (it.badge === 'cart' ? cart.count : it.badge === 'chat' && user && unread.data ? unread.data.count : it.badge === 'orders' && newOrders.data ? newOrders.data.count : 0);

  return (
    <nav id="app-nav" className="shrink-0 z-30 px-3 pt-1 pb-[max(env(safe-area-inset-bottom),10px)] bg-gradient-to-t from-navy/80 to-transparent">
      <div className="flex rounded-[30px] bg-surface shadow-[0_8px_26px_rgba(16,32,143,.28)] border border-gold/60 px-1 py-1.5">
        {items.map((it) => {
          const on = active(it);
          return (
            <Link key={it.href} href={it.href} className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1 relative">
              <span
                className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all ${
                  on ? 'bg-gold-grad text-navy-dark shadow-[0_4px_10px_rgba(166,124,0,.5)] -translate-y-0.5' : 'text-ink'
                }`}
              >
                <Icon name={it.icon} size={on ? 24 : 25} stroke={on ? 2.1 : 1.8} />
                <Badge n={badgeFor(it)} />
              </span>
              <span className={`text-[11px] leading-none font-bold ${on ? 'text-navy-dark dark:text-gold' : 'text-ink/80'}`}>{t(it.key)}</span>
              {on && <span className="absolute bottom-0 h-[3px] w-9 rounded-full bg-gold-deep" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function Toasts() {
  const { toasts } = useUI();
  return (
    <div className="absolute bottom-28 inset-x-0 z-[90] flex flex-col items-center gap-2 pointer-events-none px-4">
      {toasts.map((x) => (
        <div
          key={x.id}
          className={`animate-pop max-w-full px-4 py-2.5 rounded-2xl text-sm font-semibold shadow-xl text-white ${x.kind === 'err' ? 'bg-red-600' : 'bg-navy-dark'}`}
        >
          {x.message}
        </div>
      ))}
    </div>
  );
}

export default function Shell({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const mainRef = useRef(null);
  const [minDone, setMinDone] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMinDone(true), 2000);
    return () => clearTimeout(id);
  }, []);

  // Keyboard handling (works whether the browser resizes the page or overlays it):
  // - the app frame keeps the FULL screen height, so the header and bottom nav never move (the keyboard just covers the nav)
  // - the middle area (pages, forms, sheets, chat) ends right above the keyboard and scrolls the typed field into view
  useEffect(() => {
    const vv = window.visualViewport;
    const root = document.documentElement;
    let full = Math.max(window.innerHeight, vv ? vv.height : 0);
    let t1;
    // Nothing is resized when the keyboard opens (the layout stays exactly as it is). We only scroll the form, so the field you
    // are typing in sits just above the keyboard. Extra scroll room is added under the content (see --kb in globals/ui).
    const focusActive = () => {
      const el = document.activeElement;
      if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || !vv) return;
      const visibleBottom = vv.offsetTop + vv.height - 14;
      const r = el.getBoundingClientRect();
      if (r.bottom <= visibleBottom) return;
      let p = el.parentElement;
      while (p && p !== document.body) {
        const oy = getComputedStyle(p).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) break;
        p = p.parentElement;
      }
      if (p && p !== document.body) p.scrollBy({ top: r.bottom - visibleBottom, behavior: 'smooth' });
    };
    const update = () => {
      const h = vv ? vv.height : window.innerHeight;
      const ae = document.activeElement;
      const typing = !!ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
      // While nobody is typing, follow the real screen height (address bar / rotation changes). While typing, keep it frozen.
      if (!typing) full = Math.max(window.innerHeight, h);
      root.style.setProperty('--fh', full + 'px');
      // keep the frame glued to the top of what you SEE, so the browser panning the page never lifts the nav
      root.style.setProperty('--vvt', (vv ? Math.round(vv.offsetTop) : 0) + 'px');
      // exact overlap: how far the keyboard covers the area above the nav (measured, not guessed)
      const nav = document.getElementById('app-nav');
      let lift = 0;
      if (typing && nav && vv) {
        const visibleBottom = vv.offsetTop + vv.height;
        lift = Math.max(0, Math.round(nav.getBoundingClientRect().top - visibleBottom));
        if (lift < 40) lift = 0;
      }
      root.style.setProperty('--kb', lift + 'px');
      if (window.scrollY > 0) window.scrollTo(0, 0);
      if (lift > 0) {
        clearTimeout(t1);
        t1 = setTimeout(focusActive, 120);
      }
    };
    const onFocus = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
        setTimeout(focusActive, 350);
        setTimeout(focusActive, 800);
      }
    };
    if (vv) {
      vv.addEventListener('resize', update);
      vv.addEventListener('scroll', update);
    }
    window.addEventListener('resize', update);
    document.addEventListener('focusin', onFocus);
    update();
    return () => {
      clearTimeout(t1);
      if (vv) {
        vv.removeEventListener('resize', update);
        vv.removeEventListener('scroll', update);
      }
      window.removeEventListener('resize', update);
      document.removeEventListener('focusin', onFocus);
    };
  }, []);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTo(0, 0);
  }, [pathname]);

  const { preview, setPreview } = useUI();
  const { t } = useI18n();
  const router = useRouter();

  // warm the cache so the first tab switches are instant
  useEffect(() => {
    prefetch(['/products', '/types?gender=both', '/settings', '/banks']);
  }, []);

  // browser "please fill out…" bubbles follow the app language
  useEffect(() => {
    const onInvalid = (e) => {
      const el = e.target;
      if (!el || !el.validity) return;
      const v = el.validity;
      let key = 'v_invalid';
      if (v.valueMissing) key = el.tagName === 'SELECT' ? 'v_select' : 'v_required';
      else if (v.patternMismatch) key = 'v_pin';
      else if (v.rangeUnderflow) key = 'v_min';
      else if (v.rangeOverflow) key = 'v_max';
      el.setCustomValidity(t(key));
    };
    const onInput = (e) => e.target && e.target.setCustomValidity && e.target.setCustomValidity('');
    document.addEventListener('invalid', onInvalid, true);
    document.addEventListener('input', onInput, true);
    return () => {
      document.removeEventListener('invalid', onInvalid, true);
      document.removeEventListener('input', onInput, true);
    };
  }, [t]);

  const [busy, setBusy] = useState(0);
  const [routing, setRouting] = useState(false);
  useEffect(() => subscribeBusy(setBusy), []);
  useEffect(() => {
    setRouting(true);
    const id = setTimeout(() => setRouting(false), 450);
    return () => clearTimeout(id);
  }, [pathname]);

  let section = 'user';
  if (pathname.startsWith('/owner')) section = 'owner';
  else if (pathname.startsWith('/admin')) section = 'admin';
  else if (user && SHARED.some((p) => pathname.startsWith(p))) section = user.role === 'owner' ? 'owner' : user.role === 'admin' ? 'admin' : 'user';
  if (preview && !pathname.startsWith('/owner') && !pathname.startsWith('/admin') && !SHARED.some((p) => pathname.startsWith(p))) section = 'user';
  const prevPath = useRef(pathname);
  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    if (preview && (pathname.startsWith('/owner') || pathname.startsWith('/admin'))) setPreview(false);
  }, [preview, pathname, setPreview]);
  const previewing = preview && section === 'user' && user && user.role !== 'user';

  return (
    <>
      <Loader done={minDone && !loading} />
      <div className="fixed inset-x-0 flex justify-center app-backdrop" style={{ top: 'var(--vvt, 0px)', height: 'var(--fh, 100%)' }}>
        <div className="relative w-full max-w-[400px] h-full flex flex-col bg-surface overflow-hidden md:shadow-[0_0_70px_rgba(16,32,143,.28)]">
          <Header section={previewing ? 'user' : section} />
          {previewing && (
            <button
              onClick={() => {
                setPreview(false);
                router.push(user.role === 'owner' ? '/owner/more' : '/admin');
              }}
              className="shrink-0 bg-gold-grad text-navy-dark text-xs font-extrabold py-1.5 px-3 flex items-center justify-center gap-2"
            >
              <Icon name="eye" size={14} /> {t('preview_bar')} · {t('back_to_board')}
            </button>
          )}
          <div className="relative flex-1 min-h-0">
            {(busy > 0 || routing) && <div className="progress-bar" />}
            <main ref={mainRef} onScroll={() => { window.__abuScroll = performance.now() + 180; }} className="absolute inset-0 overflow-y-auto overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
              {/* chat pages: the whole chat ends above the keyboard (text box stays visible). Other pages: extra scroll room instead. */}
              <div key={pathname} className="page-enter h-full" style={/\/chat(\/|$)/.test(pathname) ? { paddingBottom: 'var(--kb, 0px)' } : undefined}>
                {children}
                {!/\/chat(\/|$)/.test(pathname) && <div aria-hidden style={{ height: 'var(--kb, 0px)' }} />}
              </div>
            </main>
            {/* overlays stay between the header and the bottom nav, so both bars never move or get covered */}
            <ProductView />
            <OrderForm />
            <SoldForm />
            <AskSheet />
          </div>
          <BottomNav section={previewing ? 'user' : section} />
          <Toasts />
        </div>
      </div>
    </>
  );
}