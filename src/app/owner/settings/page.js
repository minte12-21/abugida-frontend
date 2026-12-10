'use client';
import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { Field, PageTitle, Sheet, Spinner } from '@/components/ui';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';

const FIELDS = ['tg_username', 'hours', 'location', 'support_phone'];

function BankSheet({ bank, onClose }) {
  const { t, errText } = useI18n();
  const { toast } = useUI();
  const [f, setF] = useState({ bank_name: bank?.bank_name || '', account_number: bank?.account_number || '', account_holder: bank?.account_holder || '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { bank_name: f.bank_name.trim(), account_number: f.account_number.trim(), account_holder: f.account_holder.trim() };
      if (bank) await api(`/banks/${bank.id}`, { method: 'PATCH', body });
      else await api('/banks', { method: 'POST', body });
      toast(t('saved'));
      onClose();
    } catch (err) {
      toast(errText(err), 'err');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet title={bank ? t('edit_bank') : t('add_bank')} onClose={onClose}>
      <form onSubmit={save}>
        <Field label={t('bank_name')}>
          <input className="input" value={f.bank_name} onChange={set('bank_name')} maxLength={100} required />
        </Field>
        <Field label={t('account_number')}>
          <input className="input" value={f.account_number} onChange={set('account_number')} maxLength={60} inputMode="numeric" required />
        </Field>
        <Field label={t('account_name')}>
          <input className="input" value={f.account_holder} onChange={set('account_holder')} maxLength={120} required />
        </Field>
        <button className="btn-gold w-full !py-3.5 text-base" disabled={busy}>
          {busy ? '…' : t('save')}
        </button>
      </form>
    </Sheet>
  );
}

function Banks() {
  const { t, errText } = useI18n();
  const { toast } = useUI();
  const { data: banks, loading } = useQuery('/banks', { events: ['banks:changed'] });
  const [edit, setEdit] = useState(undefined); // undefined = closed, null = new, object = edit

  async function remove(b) {
    if (!window.confirm(t('confirm_delete_bank'))) return;
    try {
      await api(`/banks/${b.id}`, { method: 'DELETE' });
      toast(t('deleted'));
    } catch (err) {
      toast(errText(err), 'err');
    }
  }
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2">
        <div className="font-extrabold text-ink">{t('bank_accounts')}</div>
        <button type="button" onClick={() => setEdit(null)} className="btn-gold !py-1.5 !px-3 !text-xs">
          <Icon name="plus" size={14} /> {t('add_bank')}
        </button>
      </div>
      {loading && !banks ? (
        <div className="skeleton h-20 rounded-2xl" />
      ) : !banks || !banks.length ? (
        <div className="rounded-2xl border-2 border-dashed border-gold/50 text-center text-sm text-ink/60 py-5">{t('no_banks')}</div>
      ) : (
        <div className="space-y-2">
          {banks.map((b) => (
            <div key={b.id} className="card p-3 flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-soft text-gold-deep dark:text-gold flex items-center justify-center shrink-0">
                <Icon name="cash" size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-ink truncate">{b.bank_name}</div>
                <div className="text-sm text-ink/70 break-all">{b.account_number}</div>
                <div className="text-xs text-ink/55 truncate">{b.account_holder}</div>
              </div>
              <button type="button" onClick={() => setEdit(b)} className="w-9 h-9 rounded-full bg-soft text-ink flex items-center justify-center" aria-label="edit">
                <Icon name="edit" size={16} />
              </button>
              <button type="button" onClick={() => remove(b)} className="w-9 h-9 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center" aria-label="delete">
                <Icon name="trash" size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
      {edit !== undefined && <BankSheet bank={edit} onClose={() => setEdit(undefined)} />}
    </div>
  );
}

// Bank accounts (shown on the customer's cart), the Telegram username used by "Ask price", opening hours, location, phone.
export default function OwnerSettings() {
  const { t, errText } = useI18n();
  const { toast } = useUI();
  const { data } = useQuery('/settings');
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (data && !f) setF(data);
  }, [data, f]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = Object.fromEntries(FIELDS.map((k) => [k, (f[k] || '').trim()]));
      await api('/settings', { method: 'PUT', body });
      toast(t('saved'));
    } catch (err) {
      toast(errText(err), 'err');
    } finally {
      setBusy(false);
    }
  }

  if (!f) return <Spinner full />;
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  return (
    <div className="pb-6">
      <PageTitle back>{t('store_settings')}</PageTitle>
      <div className="px-4 pt-2">
        <Banks />
        <form onSubmit={save}>
          <Field label={t('tg_username')} hint={t('tg_username_hint')}>
            <input className="input" value={f.tg_username || ''} onChange={set('tg_username')} maxLength={64} placeholder="@username" autoCapitalize="none" />
          </Field>
          <Field label={t('support_phone')}>
            <input className="input" value={f.support_phone || ''} onChange={set('support_phone')} maxLength={30} inputMode="tel" placeholder="0934360761" />
          </Field>
          <Field label={t('hours')}>
            <input className="input" value={f.hours || ''} onChange={set('hours')} maxLength={200} />
          </Field>
          <Field label={t('location')}>
            <input className="input" value={f.location || ''} onChange={set('location')} maxLength={200} />
          </Field>
          <button className="btn-gold w-full !py-3.5 text-base" disabled={busy}>
            {busy ? '…' : t('save')}
          </button>
        </form>
      </div>
    </div>
  );
}
