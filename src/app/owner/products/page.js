'use client';
import { useState } from 'react';
import Icon from '@/components/Icon';
import ProductForm from '@/components/ProductForm';
import { Empty, GenderBadge, Spinner } from '@/components/ui';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';
import { fmtMoney } from '@/lib/format';

// Owner: add / edit / delete / hide products. Latest product first.
export default function OwnerProducts() {
  const { t, name, typeName, errText } = useI18n();
  const { toast, openProduct } = useUI();
  const { data, loading, reload } = useQuery('/products?all=1', { events: ['catalog:changed'] });
  const [form, setForm] = useState(null); // null | 'new' | product
  const [q, setQ] = useState('');

  const list = (data || []).filter((p) => !q.trim() || `${p.name} ${p.name_en || ''} ${p.code}`.toLowerCase().includes(q.trim().toLowerCase()));

  const toggle = async (p) => {
    try {
      await api(`/products/${p.id}/hidden`, { method: 'PATCH', body: { hidden: !p.hidden } });
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };
  const del = async (p) => {
    if (!confirm(`${t('confirm_delete_product')}\n${name(p)}`)) return;
    try {
      await api(`/products/${p.id}`, { method: 'DELETE' });
      toast(t('deleted'));
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };

  return (
    <div className="pb-6">
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="text-xl font-extrabold text-ink">{t('nav_products')}</div>
        <button onClick={() => setForm('new')} className="btn-gold !py-2">
          <Icon name="plus" size={18} /> {t('add_product')}
        </button>
      </div>
      <div className="px-3 pb-2">
        <div className="flex items-center rounded-full border border-ink/10 bg-soft/60 px-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search_staff_ph')} className="flex-1 min-w-0 bg-transparent outline-none py-2.5 text-ink placeholder:text-ink/40" />
          <Icon name="search" size={20} className="text-ink/50" />
        </div>
      </div>

      {loading && !data ? (
        <Spinner full />
      ) : !list.length ? (
        <Empty icon="box" title={t('no_products_yet')} text={t('add_first_product')} />
      ) : (
        <div className="px-3 space-y-3">
          {list.map((p) => (
            <div key={p.id} className={`card p-2.5 ${p.hidden || p.type_hidden ? 'opacity-70' : ''}`}>
              <div className="flex gap-3">
                <button onClick={() => openProduct(p.id)} className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-soft">
                  {p.images[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-extrabold text-ink leading-tight">{name(p)}</div>
                    <GenderBadge gender={p.gender} />
                  </div>
                  <div className="text-xs text-ink/60 mt-0.5">
                    {typeName(p)} · <b className="text-ink">{p.code}</b>
                  </div>
                  <div className="text-[13px] text-ink/75 mt-1">
                    {t('buy_price')}: <b>{fmtMoney(p.buy_price)}</b>
                  </div>
                  <div className="text-[13px] text-ink/75">
                    {t('price')}: <b>{fmtMoney(p.sell_price)}</b> · {t('stock')}: <b>{p.stock}</b>
                  </div>
                  {(p.hidden || p.type_hidden) && (
                    <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-bold text-ink/60">
                      <Icon name="eyeOff" size={13} /> {p.type_hidden ? t('type_hidden') : t('hidden')}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-2.5">
                <button onClick={() => setForm(p)} className="btn-navy flex-1 !py-2">
                  <Icon name="edit" size={16} /> {t('edit')}
                </button>
                <button onClick={() => toggle(p)} className="btn-ghost flex-1 !py-2">
                  <Icon name={p.hidden ? 'eye' : 'eyeOff'} size={16} /> {p.hidden ? t('show') : t('hide')}
                </button>
                <button onClick={() => del(p)} className="btn-danger !px-3.5 !py-2" aria-label="delete">
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {form && <ProductForm product={form === 'new' ? null : form} onClose={() => setForm(null)} />}
    </div>
  );
}
