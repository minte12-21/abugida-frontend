'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { Avatar, PageTitle } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';
import { useUI } from '@/lib/ui';

function Row({ href, icon, label, hint, badge }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-3.5 active:bg-soft">
      <span className="w-10 h-10 rounded-full bg-soft text-ink flex items-center justify-center">
        <Icon name={icon} size={20} />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-bold text-ink">{label}</span>
        {hint && <span className="block text-xs text-ink/55 truncate">{hint}</span>}
      </span>
      {badge > 0 && <span className="min-w-6 h-6 px-2 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">{badge}</span>}
      <Icon name="chevron" size={18} className="text-ink/40" />
    </Link>
  );
}

export default function OwnerMore() {
  const { user, logout } = useAuth();
  const { t, lang, toggle } = useI18n();
  const router = useRouter();
  const unseen = useQuery('/orders/unseen', { events: ['orders:changed'] });
  const newOrders = unseen.data ? unseen.data.count : 0;
  const { setPreview } = useUI();

  return (
    <div className="pb-6">
      <PageTitle>{t('nav_more')}</PageTitle>
      <Link href="/profile" className="mx-3 card p-3 flex items-center gap-3">
        <Avatar src={user.avatar_url} name={user.name} size={52} />
        <div className="flex-1 min-w-0">
          <div className="font-extrabold text-ink truncate">{user.name}</div>
          <div className="text-xs text-ink/60">{user.phone} · {t('role_owner')}</div>
        </div>
        <Icon name="chevron" size={18} className="text-ink/40" />
      </Link>

      <div className="mx-3 mt-4 card divide-y divide-ink/5 overflow-hidden">
        <Row href="/owner/orders" icon="clipboard" label={t('nav_orders')} hint={t('orders_hint')} badge={newOrders} />
        <Row href="/owner/admin" icon="cash" label={t('admin_mode')} hint={t('admin_mode_hint')} />
        <Row href="/owner/types" icon="tag" label={t('types_manage')} hint={t('types_manage_hint')} />
        <Row href="/owner/users" icon="users" label={t('users_manage')} hint={t('users_manage_hint')} />
        <Row href="/owner/settings" icon="settings" label={t('store_settings')} hint={t('store_settings_hint')} />
        <Row href="/notifications" icon="bell" label={t('notifications')} />
        <button
          onClick={() => {
            setPreview(true);
            router.push('/');
          }}
          className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-soft"
        >
          <span className="w-10 h-10 rounded-full bg-soft text-ink flex items-center justify-center">
            <Icon name="home" size={20} />
          </span>
          <span className="flex-1 text-left">
            <span className="block font-bold text-ink">{t('view_store')}</span>
            <span className="block text-xs text-ink/55">{t('view_store_hint')}</span>
          </span>
          <Icon name="chevron" size={18} className="text-ink/40" />
        </button>
        <button onClick={toggle} className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-soft">
          <span className="w-10 h-10 rounded-full bg-soft text-ink font-extrabold text-sm flex items-center justify-center">{lang === 'am' ? 'አማ' : 'EN'}</span>
          <span className="flex-1 text-left font-bold text-ink">{t('language')}</span>
          <span className="text-sm font-bold text-ink/55">{lang === 'am' ? 'አማርኛ' : 'English'}</span>
        </button>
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
    </div>
  );
}
