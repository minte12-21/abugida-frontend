'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Field, Segmented } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { homeFor } from '@/lib/format';

export default function Login() {
  const { t, errText } = useI18n();
  const { user, setSession } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', phone: '', pin: '', telegram: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const nextPath = () => {
    try {
      const n = new URLSearchParams(window.location.search).get('next');
      return n && n.startsWith('/') && !n.startsWith('//') ? n : null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (user) router.replace(nextPath() || homeFor(user.role));
  }, [user, router]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = mode === 'login' ? { phone: f.phone, pin: f.pin } : { name: f.name.trim(), phone: f.phone, pin: f.pin, telegram: f.telegram.trim() || null };
      const r = await api(mode === 'login' ? '/auth/login' : '/auth/register', { method: 'POST', body });
      setSession(r.token, r.user);
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-5 py-6">
      <div className="flex flex-col items-center mb-5">
        <img src="/logo.png" alt="" className="w-24 h-24 rounded-full ring-4 ring-gold shadow-xl" />
        <h1 className="mt-3 text-2xl font-extrabold text-ink">{mode === 'login' ? t('welcome_back') : t('create_account')}</h1>
        <p className="text-sm text-ink/60 text-center mt-1">{t('login_hint')}</p>
      </div>
      <Segmented
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError('');
        }}
        options={[
          { value: 'login', label: t('login') },
          { value: 'register', label: t('register') },
        ]}
      />
      <form onSubmit={submit} className="mt-5">
        {mode === 'register' && (
          <Field label={t('name')}>
            <input className="input" value={f.name} onChange={set('name')} required maxLength={80} autoComplete="name" />
          </Field>
        )}
        <Field label={t('phone')}>
          <input className="input" value={f.phone} onChange={set('phone')} required inputMode="tel" placeholder="09XXXXXXXX" autoComplete="tel" />
        </Field>
        <Field label={t('pin')} hint={mode === 'register' ? t('pin_hint') : undefined}>
          <input className="input" type="password" value={f.pin} onChange={set('pin')} required inputMode="numeric" maxLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        </Field>
        {mode === 'register' && (
          <Field label={t('telegram_optional')}>
            <input className="input" value={f.telegram} onChange={set('telegram')} placeholder="@username" autoCapitalize="none" />
          </Field>
        )}
        {error && <div className="mb-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold px-4 py-2.5">{error}</div>}
        <button className="btn-gold w-full !py-3.5 text-base" disabled={busy}>
          {busy ? '…' : mode === 'login' ? t('login') : t('register')}
        </button>
      </form>
    </div>
  );
}
