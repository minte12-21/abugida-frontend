'use client';
import { useEffect } from 'react';
import Icon from '@/components/Icon';
import { Empty, PageTitle, Spinner } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';
import { copyText } from '@/lib/format';

export function BankCard() {
  const { t } = useI18n();
  const { toast } = useUI();
  const { data: banks } = useQuery('/banks', { events: ['banks:changed'] });
  if (!banks || !banks.length) return null;
  const copy = async (v) => toast((await copyText(v)) ? t('copied') : t('copy_failed'), 'ok');
  const Row = ({ label, value }) => (
    <button onClick={() => copy(value)} className="w-full flex items-center justify-between gap-2 py-1.5 text-left active:opacity-70">
      <span className="min-w-0">
        <span className="block text-[11px] text-white/60 font-semibold">{label}</span>
        <span className="block font-extrabold text-white break-all">{value}</span>
      </span>
      <span className="shrink-0 w-8 h-8 rounded-full bg-white/15 text-gold flex items-center justify-center">
        <Icon name="copy" size={16} />
      </span>
    </button>
  );
  return (
    <div className="mx-3 mt-1 space-y-3">
      {banks.map((b, i) => (
        <div key={b.id} className="rounded-3xl bg-gradient-to-br from-navy to-navy-dark p-4 shadow-[0_8px_20px_rgba(16,32,143,.3)] border-2 border-gold/60">
          {i === 0 && (
            <div className="flex items-center gap-2 text-gold font-extrabold text-sm mb-1">
              <Icon name="cash" size={18} /> {t('pay_to')}
            </div>
          )}
          <Row label={t('bank_name')} value={b.bank_name} />
          <Row label={t('account_number')} value={b.account_number} />
          <Row label={t('account_name')} value={b.account_holder} />
        </div>
      ))}
    </div>
  );
}

export default function Cart() {
  const { t, name, typeName } = useI18n();
  const cart = useCart();
  const { openOrder, openProduct } = useUI();
  const ids = cart.items.map((i) => i.id).join(',');
  const { data: products, loading } = useQuery(ids ? `/products?ids=${ids}` : null, { events: ['catalog:changed'] });

  // drop items that are no longer available
  useEffect(() => {
    if (products) cart.prune(products.map((p) => p.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  const byId = Object.fromEntries((products || []).map((p) => [p.id, p]));
  const rows = cart.items.filter((i) => byId[i.id]);

  return (
    <div className="pb-6">
      <PageTitle>{t('nav_cart')}</PageTitle>
      <BankCard />
      {!cart.items.length ? (
        <Empty icon="cart" title={t('cart_empty')} text={t('cart_empty_hint')} />
      ) : loading && !products ? (
        <Spinner full />
      ) : (
        <>
          <div className="px-3 mt-4 space-y-3">
            {rows.map((i) => {
              const p = byId[i.id];
              return (
                <div key={i.id} className="card p-2.5 flex gap-3 items-center">
                  <button onClick={() => openProduct(p.id)} className="w-20 h-20 shrink-0 rounded-2xl overflow-hidden bg-soft">
                    {p.images[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-ink truncate">{name(p)}</div>
                    <div className="text-xs text-ink/60">{typeName(p)} · {t('g_' + p.gender)}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <button onClick={() => cart.setQty(i.id, i.qty - 1)} className="w-8 h-8 rounded-full bg-soft text-ink flex items-center justify-center" aria-label="less">
                        <Icon name="minus" size={16} />
                      </button>
                      <span className="w-7 text-center font-extrabold text-ink">{i.qty}</span>
                      <button onClick={() => cart.setQty(i.id, i.qty + 1)} className="w-8 h-8 rounded-full bg-soft text-ink flex items-center justify-center" aria-label="more">
                        <Icon name="plus" size={16} />
                      </button>
                    </div>
                  </div>
                  <button onClick={() => cart.remove(i.id)} className="w-9 h-9 rounded-full bg-red-50 text-red-500 flex items-center justify-center shrink-0" aria-label="remove">
                    <Icon name="trash" size={18} />
                  </button>
                </div>
              );
            })}
          </div>
          <div className="px-3 mt-5">
            <button className="btn-gold w-full !py-3.5 text-base" disabled={!rows.length} onClick={() => openOrder(rows.map((i) => ({ product_id: i.id, qty: i.qty })), true)}>
              <Icon name="chat" size={20} /> {t('ask_price_to_order')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
