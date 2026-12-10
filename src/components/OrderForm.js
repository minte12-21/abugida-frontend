'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Field, Sheet } from './ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';

export default function OrderForm() {
  const { order } = useUI();
  if (!order) return null;
  return <Inner order={order} />;
}

// Opens from "Order Now" and from the cart's "Ask price to order".
// New visitors fill name/phone/PIN: that creates their account in the same step.
function Inner({ order }) {
  const { t, errText } = useI18n();
  const { user, setSession } = useAuth();
  const cart = useCart();
  const { closeOrder, toast } = useUI();
  const router = useRouter();
  const [f, setF] = useState({ name: '', phone: '', pin: '', telegram: '', description: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const phoneTaken = error === errText({ code: 'phone_taken' });

  async function submit(e) {
    e.preventDefault();
    if (user && user.role === 'owner') return setError(errText({ code: 'owner_cannot_order' }));
    setBusy(true);
    setError('');
    try {
      const body = { items: order.items, description: f.description.trim() || null };
      if (!user) body.contact = { name: f.name.trim(), phone: f.phone, pin: f.pin, telegram: f.telegram.trim() || null };
      const r = await api('/orders', { method: 'POST', body });
      if (r.token) setSession(r.token, r.user);
      if (order.fromCart) cart.clear();
      closeOrder();
      toast(t('order_sent'));
      router.push('/orders');
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  const n = order.items.reduce((s, i) => s + i.qty, 0);
  return (
    <Sheet title={t('order_title')} onClose={closeOrder}>
      <form onSubmit={submit}>
        <div className="rounded-2xl bg-soft px-4 py-3 mb-4 text-sm text-ink/80 font-semibold">
          {t('items')}: <b className="text-ink">{n}</b>
          {user && (
            <>
              {' · '}
              {t('ordering_as')} <b className="text-ink">{user.name}</b>
            </>
          )}
        </div>
        {!user && (
          <>
            <Field label={t('name')}>
              <input className="input" value={f.name} onChange={set('name')} required maxLength={80} autoComplete="name" />
            </Field>
            <Field label={t('phone')}>
              <input className="input" value={f.phone} onChange={set('phone')} required inputMode="tel" placeholder="09XXXXXXXX" autoComplete="tel" />
            </Field>
            <Field label={t('pin')} hint={t('pin_hint')}>
              <input className="input" type="password" value={f.pin} onChange={set('pin')} required inputMode="numeric" pattern="\d{4,6}" maxLength={6} autoComplete="new-password" />
            </Field>
            <Field label={t('telegram_optional')}>
              <input className="input" value={f.telegram} onChange={set('telegram')} placeholder="@username" autoCapitalize="none" />
            </Field>
          </>
        )}
        <Field label={t('description_optional')}>
          <textarea className="input min-h-[80px]" value={f.description} onChange={set('description')} maxLength={500} />
        </Field>
        {error && (
          <div className="mb-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold px-4 py-2.5">
            {error}{' '}
            {phoneTaken && (
              <Link href="/login?next=/cart" onClick={closeOrder} className="underline font-bold">
                {t('login')}
              </Link>
            )}
          </div>
        )}
        <button className="btn-gold w-full !py-3.5 text-base" disabled={busy}>
          {busy ? '…' : t('submit')}
        </button>
        {!user && <p className="text-xs text-ink/50 text-center mt-3">{t('account_auto')}</p>}
      </form>
    </Sheet>
  );
}
