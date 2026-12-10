'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import ContactCard from '@/components/ContactCard';
import { Avatar, Field, Guard, ImageUploader, PageTitle, Sheet } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useFavs } from '@/lib/favs';
import { useTheme } from '@/lib/theme';
import { useQuery } from '@/lib/hooks';

function EditProfile({ onClose }) {
  const { user, setUser } = useAuth();
  const { t, errText } = useI18n();
  const { toast } = useUI();
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', telegram: user.telegram || '', description: user.description || '', current_pin: '', new_pin: '' });
  const [avatar, setAvatar] = useState(user.avatar_url ? [user.avatar_url] : []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { name: f.name.trim(), telegram: f.telegram.trim() || null, description: f.description.trim() || null };
      if (user.role !== 'user') body.avatar_url = avatar[0] || null;

      // phone is the login ID: only send it when it changed, and it needs the current PIN
      const phoneChanged = f.phone.trim() !== (user.phone || '');
      if (phoneChanged) body.phone = f.phone.trim();

      if (f.new_pin) body.new_pin = f.new_pin;
      if (phoneChanged || f.new_pin) {
        if (!f.current_pin) {
          setError(t('current_pin'));
          setBusy(false);
          return;
        }
        body.current_pin = f.current_pin;
      }

      const r = await api('/auth/me', { method: 'PATCH', body });
      setUser(r.user);
      toast(t('saved'));
      onClose();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title={t('edit_profile')} onClose={onClose} tall>
      <form onSubmit={save}>
        {user.role !== 'user' && (
          <Field label={t('photo')}>
            <ImageUploader value={avatar} onChange={setAvatar} folder="avatars" single max={1} />
          </Field>
        )}
        <Field label={t('name')}>
          <input className="input" value={f.name} onChange={set('name')} required maxLength={80} />
        </Field>
        <Field label={t('phone')}>
          <input className="input" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} required maxLength={20} placeholder="09XXXXXXXX" />
        </Field>
        <Field label={t('telegram_optional')}>
          <input className="input" value={f.telegram} onChange={set('telegram')} placeholder="@username" autoCapitalize="none" />
        </Field>
        <Field label={t('description_optional')}>
          <textarea className="input min-h-[80px]" value={f.description} onChange={set('description')} maxLength={500} />
        </Field>
        <div className="rounded-2xl bg-soft p-3 mb-3">
          <div className="text-sm font-bold text-ink mb-2">{t('change_pin')}</div>
          <input className="input mb-2" type="password" inputMode="numeric" maxLength={6} placeholder={t('current_pin')} value={f.current_pin} onChange={set('current_pin')} autoComplete="current-password" />
          <input className="input" type="password" inputMode="numeric" maxLength={6} placeholder={t('new_pin')} value={f.new_pin} onChange={set('new_pin')} autoComplete="new-password" />
        </div>
        {error && <div className="mb-3 rounded-2xl bg-red-50 text-red-600 text-sm font-semibold px-4 py-2.5">{error}</div>}
        <button className="btn-gold w-full !py-3.5 text-base" disabled={busy}>
          {busy ? '…' : t('save')}
        </button>
      </form>
    </Sheet>
  );
}

function Row({ href, icon, label, badge, color = 'text-ink' }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-3.5 active:bg-soft">
      <span className={`w-10 h-10 rounded-full bg-soft flex items-center justify-center ${color}`}>
        <Icon name={icon} size={20} />
      </span>
      <span className="flex-1 font-bold text-ink">{label}</span>
      {badge > 0 && <span className="min-w-6 h-6 px-2 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">{badge}</span>}
      <Icon name="chevron" size={18} className="text-ink/40" />
    </Link>
  );
}

function Inner() {
  const { user, logout } = useAuth();
  const { t, lang, toggle } = useI18n();
  const favs = useFavs();
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const { setPreview } = useUI();
  const { theme, toggleTheme } = useTheme();
  const notif = useQuery('/notifications/count', { events: ['notification:new'] });
  const unread = useQuery('/messages/unread', { events: ['message:new', 'message:read'] });
  const isUser = user.role === 'user';

  return (
    <div className="pb-6">
      <PageTitle>{t('nav_profile')}</PageTitle>
      <div className="mx-3 card p-4 flex items-center gap-4">
        <Avatar src={user.avatar_url} name={user.name} size={72} />
        <div className="min-w-0 flex-1">
          <div className="font-extrabold text-ink text-xl truncate">{user.name}</div>
          <div className="text-sm text-ink/65">{user.phone}</div>
          {user.telegram && <div className="text-sm text-ink/65">@{user.telegram}</div>}
          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gold/30 text-navy-dark dark:text-gold-light">{t('role_' + user.role)}</span>
        </div>
      </div>
      {user.description && <div className="mx-3 mt-2 px-4 py-3 rounded-2xl bg-soft text-sm text-ink/75 whitespace-pre-line">{user.description}</div>}
      <div className="px-3 mt-3">
        <button className="btn-navy w-full" onClick={() => setEdit(true)}>
          <Icon name="edit" size={18} /> {t('edit_profile')}
        </button>
      </div>

      <div className="mx-3 mt-4 card divide-y divide-ink/5 overflow-hidden">
        {isUser && <Row href="/favorites" icon="heart" label={t('my_favorites')} badge={favs.count} color="text-red-500" />}
        {isUser && <Row href="/orders" icon="clipboard" label={t('nav_orders')} />}
        <Row href={user.role === 'admin' ? '/admin/chat' : '/chat'} icon="chat" label={t('chat_with_owner')} badge={unread.data ? unread.data.count : 0} />
        <Row href="/notifications" icon="bell" label={t('notifications')} badge={notif.data ? notif.data.count : 0} />
        {user.role === 'admin' && <Row href="/admin" icon="tag" label={t('admin_board')} />}
        {user.role === 'owner' && <Row href="/owner" icon="shield" label={t('owner_board')} />}
        {!isUser && (
          <button
            onClick={() => {
              setPreview(true);
              router.push('/');
            }}
            className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-soft"
          >
            <span className="w-10 h-10 rounded-full bg-soft flex items-center justify-center text-ink">
              <Icon name="home" size={20} />
            </span>
            <span className="flex-1 text-left">
              <span className="block font-bold text-ink">{t('view_store')}</span>
              <span className="block text-xs text-ink/55">{t('view_store_hint')}</span>
            </span>
            <Icon name="chevron" size={18} className="text-ink/40" />
          </button>
        )}
        <button onClick={toggleTheme} className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-soft">
          <span className="w-10 h-10 rounded-full bg-soft flex items-center justify-center text-ink">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
          </span>
          <span className="flex-1 text-left font-bold text-ink">{t('theme')}</span>
          <span className="text-sm font-bold text-ink/55">{theme === 'dark' ? t('theme_dark') : t('theme_light')}</span>
        </button>
        <button onClick={toggle} className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-soft">
          <span className="w-10 h-10 rounded-full bg-soft flex items-center justify-center text-ink font-extrabold text-sm">{lang === 'am' ? 'አማ' : 'EN'}</span>
          <span className="flex-1 text-left font-bold text-ink">{t('language')}</span>
          <span className="text-sm font-bold text-ink/55">{lang === 'am' ? 'አማርኛ' : 'English'}</span>
        </button>
      </div>

      <div className="mt-5">
        <ContactCard />
      </div>

      <div className="px-3 mt-5">
        <button
          className="btn-danger w-full !py-3"
          onClick={() => {
            logout();
            router.replace('/');
          }}
        >
          <Icon name="logout" size={18} /> {t('logout')}
        </button>
      </div>
      {edit && <EditProfile onClose={() => setEdit(false)} />}
    </div>
  );
}

export default function Profile() {
  return (
    <Guard>
      <Inner />
    </Guard>
  );
}