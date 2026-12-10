'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { Avatar, Empty, Field, PageTitle, Segmented, Sheet, Spinner } from '@/components/ui';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';
import { fmtIsoAsEth } from '@/lib/ethiopian';

// Owner sees every user and admin (never the PIN). Can add, edit, remove.
function UserForm({ user, onClose }) {
  const { t, errText } = useI18n();
  const { toast } = useUI();
  const edit = !!user;
  const [f, setF] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    pin: '',
    role: user?.role || 'user',
    telegram: user?.telegram || '',
    description: user?.description || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { name: f.name.trim(), phone: f.phone, role: f.role, telegram: f.telegram.trim() || null, description: f.description.trim() || null };
      if (f.pin) body.pin = f.pin;
      if (edit) await api(`/users/${user.id}`, { method: 'PATCH', body });
      else await api('/users', { method: 'POST', body: { ...body, pin: f.pin } });
      toast(t('saved'));
      onClose();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title={edit ? t('edit_user') : t('add_user')} onClose={onClose} tall>
      <form onSubmit={submit}>
        <Field label={t('role')}>
          <Segmented
            value={f.role}
            onChange={(r) => setF((s) => ({ ...s, role: r }))}
            options={[
              { value: 'user', label: t('role_user') },
              { value: 'admin', label: t('role_admin') },
            ]}
          />
        </Field>
        <Field label={t('name')}>
          <input className="input" value={f.name} onChange={set('name')} required maxLength={80} />
        </Field>
        <Field label={t('phone')}>
          <input className="input" value={f.phone} onChange={set('phone')} required inputMode="tel" placeholder="09XXXXXXXX" />
        </Field>
        <Field label={edit ? t('new_pin_optional') : t('pin')} hint={t('pin_hint')}>
          <input className="input" type="text" inputMode="numeric" value={f.pin} onChange={set('pin')} required={!edit} maxLength={6} autoComplete="off" />
        </Field>
        <Field label={t('telegram_optional')}>
          <input className="input" value={f.telegram} onChange={set('telegram')} placeholder="@username" autoCapitalize="none" />
        </Field>
        <Field label={t('description_optional')}>
          <textarea className="input min-h-[70px]" value={f.description} onChange={set('description')} maxLength={500} />
        </Field>
        {error && <div className="mb-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold px-4 py-2.5">{error}</div>}
        <button className="btn-gold w-full !py-3.5 text-base" disabled={busy}>
          {busy ? '…' : t('save')}
        </button>
      </form>
    </Sheet>
  );
}

export default function OwnerUsers() {
  const { t, lang, errText } = useI18n();
  const { toast } = useUI();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // null | 'new' | user
  const [role, setRole] = useState('all');
  const { data, loading, reload } = useQuery(`/users${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`, { events: ['users:changed'] });
  const list = (data || []).filter((u) => role === 'all' || u.role === role);

  const del = async (u) => {
    if (!confirm(`${t('confirm_delete_user')}\n${u.name} (${u.phone})`)) return;
    try {
      await api(`/users/${u.id}`, { method: 'DELETE' });
      toast(t('deleted'));
      reload();
    } catch (e) {
      toast(errText(e), 'err');
    }
  };

  return (
    <div className="pb-6">
      <PageTitle
        back
        right={
          <button onClick={() => setForm('new')} className="btn-gold !py-2">
            <Icon name="plus" size={18} /> {t('add_user')}
          </button>
        }
      >
        {t('users_manage')}
      </PageTitle>
      <div className="px-3 pb-2">
        <div className="flex items-center rounded-full border border-ink/10 bg-soft/60 px-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search_people_ph')} className="flex-1 min-w-0 bg-transparent outline-none py-2.5 text-ink placeholder:text-ink/40" />
          <Icon name="search" size={20} className="text-ink/50" />
        </div>
      </div>
      <div className="px-3 pb-3">
        <Segmented
          value={role}
          onChange={setRole}
          options={[
            { value: 'all', label: t('all') },
            { value: 'user', label: t('role_user') },
            { value: 'admin', label: t('role_admin') },
          ]}
        />
      </div>
      {loading && !data ? (
        <Spinner full />
      ) : !list.length ? (
        <Empty icon="users" title={t('no_users')} />
      ) : (
        <div className="px-3 space-y-2.5">
          {list.map((u) => (
            <div key={u.id} className="card p-3">
              <div className="flex items-center gap-3">
                <Avatar src={u.avatar_url} name={u.name} size={48} />
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-ink truncate flex items-center gap-1.5">
                    {u.name}
                    {u.role === 'admin' && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gold/30 text-navy-dark dark:text-gold-light font-bold">{t('role_admin')}</span>}
                  </div>
                  <div className="text-xs text-ink/60">
                    {u.phone}
                    {u.telegram ? ` · @${u.telegram}` : ''}
                  </div>
                  <div className="text-[11px] text-ink/45">
                    {fmtIsoAsEth(String(u.created_at).slice(0, 10), lang)} · {t('nav_orders')}: {u.orders_count}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-2.5">
                <button onClick={() => router.push(`/owner/chat/${u.id}`)} className="btn-navy flex-1 !py-2">
                  <Icon name="chat" size={16} /> {t('message')}
                </button>
                <button onClick={() => setForm(u)} className="btn-ghost flex-1 !py-2">
                  <Icon name="edit" size={16} /> {t('edit')}
                </button>
                <button onClick={() => del(u)} className="btn-danger !px-3.5 !py-2" aria-label="delete">
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {form && <UserForm user={form === 'new' ? null : form} onClose={() => setForm(null)} />}
    </div>
  );
}
