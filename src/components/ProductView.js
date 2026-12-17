'use client';
import { useRef, useState } from 'react';
import Icon from './Icon';
import { GenderBadge, Spinner } from './ui';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useCart } from '@/lib/cart';
import { useFavs } from '@/lib/favs';
import { useAskPrice } from '@/lib/ask';
import { useQuery } from '@/lib/hooks';
import { fmtMoney } from '@/lib/format';

export default function ProductView() {
  const { productId } = useUI();
  if (!productId) return null;
  return <Inner key={productId} id={productId} />;
}

function Info({ label, value, strong }) {
  return (
    <div className="rounded-2xl bg-surface border border-ink/10 px-3 py-2">
      <div className="text-[11px] text-ink/50 font-semibold">{label}</div>
      <div className={`${strong ? 'text-lg' : 'text-[15px]'} font-extrabold text-ink break-words`}>{value}</div>
    </div>
  );
}

function Inner({ id }) {
  const { t, name, typeName, desc } = useI18n();
  const { user } = useAuth();
  const { closeProduct, openOrder, openSold, toast } = useUI();
  const cart = useCart();
  const favs = useFavs();
  const ask = useAskPrice();
  const { data: p, loading, error, reload } = useQuery(`/products/${id}`, { events: ['catalog:changed'] });
  const [idx, setIdx] = useState(0);
  const car = useRef(null);

  const staff = user && (user.role === 'admin' || user.role === 'owner');
  const images = p && p.images.length ? p.images : [];
  const fav = favs.has(id);
  const scrollBy = (dir) => car.current && car.current.scrollBy({ left: dir * car.current.clientWidth, behavior: 'smooth' });

  return (
    <div className="absolute inset-0 z-50 bg-surface flex flex-col animate-sheet">
      {loading && !p ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner />
        </div>
      ) : error || !p ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center">
          {/* "not available" only when the server really says the product is gone (404); a connection problem gets its own message */}
          <div className="font-bold text-ink">{error && error.status !== 404 ? t('err_network') : t('product_gone')}</div>
          {error && error.status !== 404 && (
            <button className="btn-gold" onClick={reload}>
              {t('try_again')}
            </button>
          )}
          <button className="btn-navy" onClick={closeProduct}>
            {t('close')}
          </button>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto">
            <div className="relative bg-soft">
              <div
                ref={car}
                className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
                onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
              >
                {images.length ? (
                  images.map((src) => (
                    <div key={src} className="shrink-0 w-full snap-center aspect-square max-h-[56vh] flex items-center justify-center">
                      <img src={src} alt={name(p)} className="w-full h-full object-contain" />
                    </div>
                  ))
                ) : (
                  <div className="w-full aspect-square max-h-[56vh] skeleton" />
                )}
              </div>
              <button onClick={closeProduct} className="absolute top-3 left-3 w-10 h-10 rounded-full bg-surface/90 shadow text-ink flex items-center justify-center" aria-label="close">
                <Icon name="back" size={22} />
              </button>
              <button
                onClick={() => favs.toggle(id)}
                className={`absolute top-3 right-3 w-10 h-10 rounded-full bg-surface/90 shadow flex items-center justify-center ${fav ? 'text-red-500' : 'text-ink'}`}
                aria-label="favorite"
              >
                <Icon name="heart" size={22} fill={fav ? 'currentColor' : 'none'} />
              </button>
              {images.length > 1 && (
                <>
                  {idx > 0 && (
                    <button onClick={() => scrollBy(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/85 shadow text-ink flex items-center justify-center" aria-label="previous">
                      <Icon name="back" size={20} />
                    </button>
                  )}
                  {idx < images.length - 1 && (
                    <button onClick={() => scrollBy(1)} className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface/85 shadow text-ink flex items-center justify-center" aria-label="next">
                      <Icon name="chevron" size={20} />
                    </button>
                  )}
                  <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                    {images.map((_, i) => (
                      <span key={i} className={`h-2 rounded-full transition-all ${i === idx ? 'w-6 bg-gold' : 'w-2 bg-navy/30'}`} />
                    ))}
                  </div>
                  <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-black/55 text-white text-[11px] font-bold">
                    {idx + 1}/{images.length}
                  </div>
                </>
              )}
            </div>

            <div className="p-4">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <GenderBadge gender={p.gender} />
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gold/25 text-navy-dark dark:text-gold-light">{typeName(p)}</span>
                {!p.in_stock && !staff && <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-600">{t('out_of_stock')}</span>}
              </div>
              <h2 className="text-2xl font-extrabold text-ink leading-tight">{name(p)}</h2>
              {desc(p) && <p className="mt-2 text-[15px] text-ink/75 leading-relaxed whitespace-pre-line">{desc(p)}</p>}

              {staff && (
                <div className="mt-4 rounded-3xl bg-soft p-3">
                  <div className="text-xs font-bold text-ink/60 mb-2">{user.role === 'owner' ? t('owner_info') : t('staff_info')}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <Info label={t('code')} value={p.code} />
                    <Info label={t('price')} value={fmtMoney(p.sell_price)} strong />
                    <Info label={t('stock')} value={p.stock} />
                    {user.role === 'owner' && <Info label={t('buy_price')} value={fmtMoney(p.buy_price)} />}
                    {p.hidden && <Info label={t('visibility')} value={t('hidden')} />}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 p-3 border-t border-ink/10 bg-surface flex items-center gap-2 pb-[max(env(safe-area-inset-bottom),12px)]">
            {staff ? (
              <button className="btn-gold flex-1 !py-3 text-base" disabled={p.stock < 1} onClick={() => openSold(p)}>
                <Icon name="cash" size={20} /> {t('sold')}
              </button>
            ) : (
              <>
                <button className="btn-green flex-1 !py-3" onClick={() => openOrder([{ product_id: p.id, qty: 1 }])}>
                  <Icon name="cart" size={18} /> {t('order_now')}
                </button>
                <button className="btn-gold flex-1 !py-3" onClick={() => ask(p)}>
                  <Icon name="chat" size={18} /> {t('ask_price')}
                </button>
                <button
                  className="w-11 h-11 shrink-0 rounded-full bg-surface border border-ink/15 text-ink flex items-center justify-center shadow-sm"
                  onClick={() => {
                    cart.add(p.id);
                    toast(t('added_to_cart'));
                  }}
                  aria-label="add to cart"
                >
                  <Icon name="plus" size={20} />
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}