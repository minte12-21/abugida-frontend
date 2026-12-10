'use client';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { Avatar, Empty, GenderBadge, Lightbox, Sheet, Spinner, Field } from './ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';
import { fmtMoney, isUrl } from '@/lib/format';
import { fmtEthStr } from '@/lib/ethiopian';

function SearchBox({ value, onChange }) {
  const { t } = useI18n();
  return (
    <div className="px-3 pb-2">
      <div className="flex items-center rounded-full border border-ink/10 bg-soft/60 px-4">
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={t('search_staff_ph')} className="flex-1 min-w-0 bg-transparent outline-none py-2.5 text-ink placeholder:text-ink/40" />
        <Icon name="search" size={20} className="text-ink/50" />
      </div>
    </div>
  );
}

// Products as staff see them: code + selling price + stock, and a Sold button. (Latest product first.)
export function StaffProducts() {
  const { t, name, typeName } = useI18n();
  const { openProduct, openSold } = useUI();
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setDq(q.trim()), 300);
    return () => clearTimeout(id);
  }, [q]);
  const { data, loading } = useQuery(`/products${dq ? `?q=${encodeURIComponent(dq)}` : ''}`, { events: ['catalog:changed'] });

  return (
    <div className="pb-6">
      <div className="px-4 pt-4 pb-2 text-xl font-extrabold text-ink">{t('nav_products')}</div>
      <SearchBox value={q} onChange={setQ} />
      {loading && !data ? (
        <Spinner full />
      ) : !data || !data.length ? (
        <Empty icon="box" title={t('nothing_found')} />
      ) : (
        <div className="px-3 space-y-3">
          {data.map((p) => (
            <div key={p.id} className="card p-2.5 flex gap-3">
              <button onClick={() => openProduct(p.id)} className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-soft">
                {p.images[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" />}
              </button>
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <button onClick={() => openProduct(p.id)} className="font-extrabold text-ink text-left leading-tight">
                    {name(p)}
                  </button>
                  <GenderBadge gender={p.gender} />
                </div>
                <div className="text-xs text-ink/60 mt-0.5">
                  {typeName(p)} · <b className="text-ink">{p.code}</b>
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <span className="font-extrabold text-ink">{fmtMoney(p.sell_price)}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                    {t('stock')}: {p.stock}
                  </span>
                </div>
                <button className="btn-gold !py-2 mt-auto self-start" disabled={p.stock < 1} onClick={() => openSold(p)}>
                  <Icon name="cash" size={16} /> {t('sold')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Sold products, latest at the top. Admin never receives the buying price; the owner also sees cost + profit.
export function SoldList() {
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const owner = user.role === 'owner';
  const { data, loading } = useQuery('/sales', { events: ['sales:changed'] });
  const [zoom, setZoom] = useState(null);

  const totals = (data || []).reduce(
    (a, s) => ({ rev: a.rev + s.total, profit: a.profit + (s.profit || 0), units: a.units + s.qty }),
    { rev: 0, profit: 0, units: 0 }
  );

  if (loading && !data) return <Spinner full />;
  if (!data || !data.length) return <Empty icon="cash" title={t('no_sales')} text={t('no_sales_hint')} />;

  return (
    <div className="px-3 pb-6">
      <div className={`grid ${owner ? 'grid-cols-3' : 'grid-cols-2'} gap-2 mb-3`}>
        <Stat label={t('units_sold')} value={totals.units} />
        <Stat label={t('revenue')} value={fmtMoney(totals.rev)} />
        {owner && <Stat label={t('profit')} value={fmtMoney(totals.profit)} />}
      </div>
      <div className="space-y-3">
        {data.map((s) => (
          <div key={s.id} className="card p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-extrabold text-ink leading-tight">{s.product_name}</div>
                <div className="text-xs text-ink/60">
                  {t('code')}: <b className="text-ink">{s.product_code}</b>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-extrabold text-ink">{fmtMoney(s.total)}</div>
                <div className="text-[11px] text-ink/55">
                  {s.qty} × {fmtMoney(s.unit_price)}
                </div>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] text-ink/75">
              <div>📅 {fmtEthStr(s.sold_eth, lang)}</div>
              <div>👤 {s.buyer_name}</div>
              {s.buyer_phone && <div>📞 {s.buyer_phone}</div>}
              {s.sold_by && <div>🧾 {s.sold_by}</div>}
              {owner && (
                <>
                  <div>
                    {t('buy_price')}: <b>{fmtMoney(s.unit_cost)}</b>
                  </div>
                  <div className={s.profit >= 0 ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>
                    {t('profit')}: {fmtMoney(s.profit)}
                  </div>
                </>
              )}
            </div>
            {s.txn_ref && (
              <div className="mt-2 text-[13px] break-all text-ink/75">
                🔗 {isUrl(s.txn_ref) ? (
                  <a href={s.txn_ref} target="_blank" rel="noopener noreferrer nofollow" className="text-navy-light underline">
                    {s.txn_ref}
                  </a>
                ) : (
                  s.txn_ref
                )}
              </div>
            )}
            {s.screenshot_url && (
              <button onClick={() => setZoom(s.screenshot_url)} className="mt-2 block">
                <img src={s.screenshot_url} alt="" className="h-20 rounded-xl object-cover border border-ink/10" />
              </button>
            )}
          </div>
        ))}
      </div>
      <Lightbox src={zoom} onClose={() => setZoom(null)} />
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-soft px-3 py-2.5">
      <div className="text-[11px] font-semibold text-ink/55">{label}</div>
      <div className="font-extrabold text-ink text-[15px] break-words">{value}</div>
    </div>
  );
}

function AdjustSheet({ p, onClose }) {
  const { t, name, errText } = useI18n();
  const { toast } = useUI();
  const [mode, setMode] = useState('add');
  const [n, setN] = useState('1');
  const [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault();
    const v = parseInt(n, 10);
    if (!v || v < 1) return;
    setBusy(true);
    try {
      await api(`/stock/${p.id}/adjust`, { method: 'POST', body: { delta: mode === 'add' ? v : -v } });
      toast(t('saved'));
      onClose();
    } catch (err) {
      toast(errText(err), 'err');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet title={name(p)} onClose={onClose}>
      <form onSubmit={go}>
        <div className="text-sm text-ink/60 mb-3">
          {t('stock')}: <b className="text-ink">{p.stock}</b>
        </div>
        <div className="flex bg-soft rounded-full p-1 gap-1 mb-3">
          {['add', 'remove'].map((m) => (
            <button type="button" key={m} onClick={() => setMode(m)} className={`flex-1 rounded-full py-2 text-sm font-bold ${mode === m ? (m === 'add' ? 'bg-emerald-600' : 'bg-red-500') + ' text-white shadow' : 'text-ink/70'}`}>
              {t(m === 'add' ? 'add_stock' : 'decrease_stock')}
            </button>
          ))}
        </div>
        <Field label={t('qty')}>
          <input className="input" type="number" min={1} value={n} onChange={(e) => setN(e.target.value)} inputMode="numeric" required />
        </Field>
        <button className="btn-gold w-full !py-3.5" disabled={busy}>
          {busy ? '…' : t('save')}
        </button>
      </form>
    </Sheet>
  );
}

// Stock tab. Admin: read-only. Owner: add/decrease stock + hide/show manually (a product at 0 is hidden automatically).
export function StockList() {
  const { user } = useAuth();
  const { t, name, typeName, errText } = useI18n();
  const { toast } = useUI();
  const owner = user.role === 'owner';
  const { data, loading, reload } = useQuery('/stock', { events: ['stock:changed', 'catalog:changed'] });
  const [adj, setAdj] = useState(null);
  const [q, setQ] = useState('');

  const toggle = async (p) => {
    try {
      await api(`/products/${p.id}/hidden`, { method: 'PATCH', body: { hidden: !p.hidden } });
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };
  const quick = async (p, delta) => {
    try {
      await api(`/stock/${p.id}/adjust`, { method: 'POST', body: { delta } });
    } catch (e) {
      toast(errText(e), 'err');
    }
  };

  const list = (data || []).filter((p) => !q.trim() || `${p.name} ${p.name_en || ''} ${p.code}`.toLowerCase().includes(q.trim().toLowerCase()));
  const lowCount = (data || []).filter((p) => p.stock > 0 && p.stock <= 3).length;
  const zeroCount = (data || []).filter((p) => p.stock === 0).length;

  return (
    <div className="pb-6">
      <div className="px-4 pt-4 pb-2 text-xl font-extrabold text-ink">{t(owner ? 'stock_management' : 'nav_stock')}</div>
      <SearchBox value={q} onChange={setQ} />
      {data && (
        <div className="px-3 pb-3 flex gap-2 text-xs font-bold">
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700">{t('low_stock')}: {lowCount}</span>
          <span className="px-3 py-1 rounded-full bg-red-100 text-red-600">{t('out_of_stock')}: {zeroCount}</span>
        </div>
      )}
      {loading && !data ? (
        <Spinner full />
      ) : !list.length ? (
        <Empty icon="box" title={t('nothing_found')} />
      ) : (
        <div className="px-3 space-y-2.5">
          {list.map((p) => (
            <div key={p.id} className={`card p-2.5 flex gap-3 items-center ${p.hidden ? 'opacity-75' : ''}`}>
              <div className="w-16 h-16 shrink-0 rounded-2xl overflow-hidden bg-soft">{p.images[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" />}</div>
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-ink truncate">{name(p)}</div>
                <div className="text-xs text-ink/60 truncate">
                  {typeName(p)} · {p.code}
                </div>
                {p.hidden && (
                  <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-bold text-ink/60">
                    <Icon name="eyeOff" size={13} /> {t('hidden')}
                  </span>
                )}
              </div>
              {owner ? (
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center gap-1">
                    <button onClick={() => quick(p, -1)} disabled={p.stock < 1} className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center disabled:opacity-40" aria-label="decrease">
                      <Icon name="minus" size={16} />
                    </button>
                    <button onClick={() => setAdj(p)} className={`min-w-[44px] h-8 px-2 rounded-full font-extrabold text-sm ${p.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                      {p.stock}
                    </button>
                    <button onClick={() => quick(p, 1)} className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center" aria-label="increase">
                      <Icon name="plus" size={16} />
                    </button>
                  </div>
                  <button onClick={() => toggle(p)} className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${p.hidden ? 'bg-navy text-white border-navy' : 'bg-surface text-ink border-ink/20'}`}>
                    <Icon name={p.hidden ? 'eye' : 'eyeOff'} size={13} /> {p.hidden ? t('show') : t('hide')}
                  </button>
                </div>
              ) : (
                <span className={`shrink-0 min-w-[48px] text-center px-3 py-1.5 rounded-full font-extrabold ${p.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>{p.stock}</span>
              )}
            </div>
          ))}
        </div>
      )}
      {adj && <AdjustSheet p={adj} onClose={() => setAdj(null)} />}
    </div>
  );
}
