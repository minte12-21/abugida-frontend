'use client';
import { useState } from 'react';
import { Field, ImageUploader, Segmented, Sheet } from './ui';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';

// Owner: create / edit a product. A brand-new type can be created right here.
export default function ProductForm({ product, onClose }) {
  const { t, typeObj, errText } = useI18n();
  const { toast } = useUI();
  const { data: types } = useQuery('/types?all=1', { events: ['catalog:changed'] });
  const edit = !!product;
  const [f, setF] = useState({
    name: product?.name || '',
    name_en: product?.name_en || '',
    description: product?.description || '',
    description_en: product?.description_en || '',
    type_id: product?.type_id || '',
    gender: product?.gender || 'both',
    code: product?.code || '',
    buy_price: product?.buy_price ?? '',
    sell_price: product?.sell_price ?? '',
    stock: product?.stock ?? '',
  });
  const [images, setImages] = useState(product?.images || []);
  const [newType, setNewType] = useState(false);
  const [nt, setNt] = useState({ am: '', en: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      let type_id = f.type_id;
      if (newType) {
        if (!nt.am.trim() && !nt.en.trim()) throw { code: 'name_required' };
        const ty = await api('/types', { method: 'POST', body: { name_am: nt.am.trim() || undefined, name_en: nt.en.trim() || undefined } });
        type_id = ty.id;
      }
      if (!type_id) throw { code: 'validation' };
      const body = {
        name: f.name.trim(),
        name_en: f.name_en.trim() || null,
        description: f.description.trim() || null,
        description_en: f.description_en.trim() || null,
        type_id,
        gender: f.gender,
        code: f.code.trim(),
        buy_price: Number(f.buy_price || 0),
        sell_price: Number(f.sell_price || 0),
        stock: Number(f.stock || 0),
        images,
      };
      if (edit) await api(`/products/${product.id}`, { method: 'PATCH', body });
      else await api('/products', { method: 'POST', body });
      toast(t('saved'));
      onClose();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title={edit ? t('edit_product') : t('add_product')} onClose={onClose} tall>
      <form onSubmit={submit}>
        <Field label={t('images')} hint={t('images_hint')}>
          <ImageUploader value={images} onChange={setImages} folder="products" max={10} />
        </Field>
        <Field label={t('for_whom')}>
          <Segmented
            value={f.gender}
            onChange={(g) => setF((s) => ({ ...s, gender: g }))}
            options={[
              { value: 'boys', label: t('g_boys') },
              { value: 'girls', label: t('g_girls') },
              { value: 'both', label: t('g_both') },
            ]}
          />
        </Field>
        <Field label={t('name_am')}>
          <input className="input" value={f.name} onChange={set('name')} required maxLength={120} />
        </Field>
        <Field label={t('name_en')}>
          <input className="input" value={f.name_en} onChange={set('name_en')} maxLength={120} />
        </Field>

        <Field label={t('type')}>
          {!newType ? (
            <div className="flex gap-2">
              <select className="input" value={f.type_id} onChange={set('type_id')} required>
                <option value="">—</option>
                {(types || []).map((ty) => (
                  <option key={ty.id} value={ty.id}>
                    {typeObj(ty)}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => setNewType(true)} className="btn-navy shrink-0 !px-4">
                + {t('new_type')}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-soft p-3 space-y-2">
              <input className="input" placeholder={t('type_name_am')} value={nt.am} onChange={(e) => setNt((s) => ({ ...s, am: e.target.value }))} maxLength={60} />
              <input className="input" placeholder={t('type_name_en')} value={nt.en} onChange={(e) => setNt((s) => ({ ...s, en: e.target.value }))} maxLength={60} />
              <button type="button" onClick={() => setNewType(false)} className="text-sm font-bold text-ink underline">
                {t('choose_existing')}
              </button>
            </div>
          )}
        </Field>

        <Field label={t('code')}>
          <input className="input" value={f.code} onChange={set('code')} required maxLength={40} autoCapitalize="characters" />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={t('buy_price')}>
            <input className="input" type="number" min={0} step="0.01" value={f.buy_price} onChange={set('buy_price')} required inputMode="decimal" />
          </Field>
          <Field label={t('price')}>
            <input className="input" type="number" min={0} step="0.01" value={f.sell_price} onChange={set('sell_price')} required inputMode="decimal" />
          </Field>
        </div>
        <Field label={t('stock')} hint={edit ? undefined : t('stock_hint')}>
          <input className="input" type="number" min={0} step={1} value={f.stock} onChange={set('stock')} required inputMode="numeric" />
        </Field>
        <Field label={t('description_am')}>
          <textarea className="input min-h-[90px]" value={f.description} onChange={set('description')} maxLength={2000} />
        </Field>
        <Field label={t('description_en')}>
          <textarea className="input min-h-[90px]" value={f.description_en} onChange={set('description_en')} maxLength={2000} />
        </Field>
        {error && <div className="mb-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold px-4 py-2.5">{error}</div>}
        <button className="btn-gold w-full !py-3.5 text-base" disabled={busy}>
          {busy ? '…' : t('save')}
        </button>
      </form>
    </Sheet>
  );
}
