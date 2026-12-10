'use client';
import Icon from './Icon';
import { GenderBadge } from './ui';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useCart } from '@/lib/cart';
import { useFavs } from '@/lib/favs';
import { useAskPrice } from '@/lib/ask';

// Customer card. No price and no code here: customers use "Ask Price" (opens Telegram).
export default function ProductCard({ p, delay = 0 }) {
  const { t, name, desc } = useI18n();
  const { openProduct, openOrder, toast } = useUI();
  const cart = useCart();
  const favs = useFavs();
  const ask = useAskPrice();
  const fav = favs.has(p.id);
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };

  return (
    <div
      onClick={() => openProduct(p.id)}
      style={{ animationDelay: `${delay}ms` }}
      className="card overflow-hidden flex flex-col cursor-pointer active:scale-[.99] transition"
    >
      {/* the photo fills the whole top of the card */}
      <div className="relative w-full aspect-[4/5] bg-soft">
        {p.images[0] ? <img src={p.images[0]} alt={name(p)} className="absolute inset-0 w-full h-full object-cover" loading="lazy" decoding="async" /> : <div className="absolute inset-0 skeleton" />}
        <div className="absolute top-2 left-2">
          <GenderBadge gender={p.gender} />
        </div>
        <button
          onClick={stop(() => favs.toggle(p.id))}
          className={`absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-surface/90 shadow flex items-center justify-center ${fav ? 'text-red-500' : 'text-ink'}`}
          aria-label="favorite"
        >
          <Icon name="heart" size={19} fill={fav ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={stop(() => {
            cart.add(p.id);
            toast(t('added_to_cart'));
          })}
          className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-gold-grad text-navy-dark shadow-md flex items-center justify-center active:scale-90 transition"
          aria-label="add to cart"
        >
          <Icon name="cart" size={18} />
        </button>
      </div>

      {/* title + description under the photo */}
      <div className="px-2.5 pt-2 flex-1">
        <div className="font-extrabold text-ink text-[14px] leading-tight break-words line-clamp-2">{name(p)}</div>
        {desc(p) && <div className="text-[12px] text-ink/60 mt-0.5 leading-snug line-clamp-2">{desc(p)}</div>}
      </div>

      {/* the two buttons side by side, full text visible */}
      <div className="grid grid-cols-2 gap-1.5 p-2.5 pt-2">
        <button onClick={stop(() => openOrder([{ product_id: p.id, qty: 1 }]))} className="btn-green !px-1 !py-2 !text-[12px] leading-none whitespace-nowrap">
          {t('order_now')}
        </button>
        <button onClick={stop(() => ask(p))} className="btn-gold !px-1 !py-2 !text-[12px] leading-none whitespace-nowrap">
          {t('ask_price')}
        </button>
      </div>
    </div>
  );
}
