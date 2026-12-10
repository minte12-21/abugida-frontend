'use client';
import { useState } from 'react';
import { Field, ImageUploader, Sheet } from './ui';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { ETH_MONTHS, daysInEthMonth, todayEth } from '@/lib/ethiopian';

export default function SoldForm() {
  const { sold } = useUI();
  if (!sold) return null;
  return <Inner product={sold} />;
}

// Admin / owner records a sale. The date is entered in the Ethiopian calendar.
function Inner({ product }) {
  const { t, lang, name, errText } = useI18n();
  const { closeSold, toast } = useUI();
  const te = todayEth();
  const [y, setY] = useState(te.y);
  const [m, setM] = useState(te.m);
  const [d, setD] = useState(te.d);
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(product.sell_price || 0);
  const [buyer, setBuyer] = useState('');
  const [phone, setPhone] = useState('');
  const [txn, setTxn] = useState('');
  const [shot, setShot] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const maxD = daysInEthMonth(y, m);
  const day = Math.min(d, maxD);
  const years = [te.y - 2, te.y - 1, te.y];

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/sales', {
        method: 'POST',
        body: {
          product_id: product.id,
          qty: Number(qty),
          unit_price: Number(price),
          eth: { y, m, d: day },
          buyer_name: buyer.trim(),
          buyer_phone: phone.trim() || null,
          screenshot_url: shot[0] || null,
          txn_ref: txn.trim() || null,
        },
      });
      toast(t('sale_saved'));
      closeSold();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title={`${t('sold')} · ${name(product)}`} onClose={closeSold} tall>
      <form onSubmit={submit}>
        <div className="text-xs text-ink/60 mb-3">
          {t('code')}: <b>{product.code}</b> · {t('stock')}: <b>{product.stock}</b>
        </div>

        <Field label={`${t('sold_date')} (${t('ethiopian_calendar')})`}>
          <div className="grid grid-cols-[1fr_1.6fr_1.1fr] gap-2">
            <select className="input !px-3" value={day} onChange={(e) => setD(Number(e.target.value))}>
              {Array.from({ length: maxD }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <select className="input !px-3" value={m} onChange={(e) => setM(Number(e.target.value))}>
              {ETH_MONTHS[lang].map((mn, i) => (
                <option key={mn} value={i + 1}>
                  {mn}
                </option>
              ))}
            </select>
            <select className="input !px-3" value={y} onChange={(e) => setY(Number(e.target.value))}>
              {years.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </Field>

        <Field label={t('buyer_name')}>
          <input className="input" value={buyer} onChange={(e) => setBuyer(e.target.value)} required maxLength={100} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={t('qty')}>
            <input className="input" type="number" min={1} max={product.stock} value={qty} onChange={(e) => setQty(e.target.value)} required inputMode="numeric" />
          </Field>
          <Field label={t('price_each')}>
            <input className="input" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required inputMode="decimal" />
          </Field>
        </div>
        <Field label={t('phone_optional')}>
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={30} />
        </Field>
        <Field label={t('txn_optional')}>
          <input className="input" value={txn} onChange={(e) => setTxn(e.target.value)} maxLength={300} />
        </Field>
        <Field label={t('screenshot_optional')}>
          <ImageUploader value={shot} onChange={setShot} folder="sales" single max={1} />
        </Field>

        {error && <div className="mb-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold px-4 py-2.5">{error}</div>}
        <button className="btn-gold w-full !py-3.5 text-base" disabled={busy}>
          {busy ? '…' : t('submit')}
        </button>
      </form>
    </Sheet>
  );
}
