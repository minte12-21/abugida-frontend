'use client';
import { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { Avatar, Empty, Spinner } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';
import { fmtLast } from '@/lib/format';

// Owner inbox: every customer / admin conversation, like the Telegram chat list.
export default function OwnerInbox() {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const { data, loading } = useQuery('/messages/threads', { events: ['message:new', 'message:read', 'message:deleted', 'users:changed'] });
  const list = (data || []).filter((x) => !q.trim() || `${x.name} ${x.phone}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="pb-6">
      <div className="px-4 pt-4 pb-2 text-xl font-extrabold text-ink">{t('nav_inbox')}</div>
      <div className="px-3 pb-2">
        <div className="flex items-center rounded-full border border-ink/10 bg-soft/60 px-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search_people_ph')} className="flex-1 min-w-0 bg-transparent outline-none py-2.5 text-ink placeholder:text-ink/40" />
          <Icon name="search" size={20} className="text-ink/50" />
        </div>
      </div>
      {loading && !data ? (
        <Spinner full />
      ) : !list.length ? (
        <Empty icon="inbox" title={t('no_conversations')} />
      ) : (
        <div className="divide-y divide-ink/5">
          {list.map((th) => (
            <Link key={th.id} href={`/owner/chat/${th.id}`} className="flex items-center gap-3 px-4 py-3 active:bg-soft">
              <Avatar src={th.avatar_url} name={th.name} size={52} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-ink truncate flex items-center gap-1.5">
                    {th.name}
                    {th.role === 'admin' && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gold/30 text-navy-dark dark:text-gold-light font-bold">{t('role_admin')}</span>}
                  </span>
                  <span className="text-[11px] text-ink/50 shrink-0">{fmtLast(th.last_at)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <span className={`text-sm truncate ${th.unread > 0 ? 'text-ink font-bold' : 'text-ink/60'}`}>
                    {th.last_at ? (th.kind === 'order' ? `🛒 ${t('order')}` : th.body || `📷 ${t('photo')}`) : t('no_messages')}
                  </span>
                  {th.unread > 0 && <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-navy text-white text-[11px] font-bold flex items-center justify-center shrink-0">{th.unread}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
