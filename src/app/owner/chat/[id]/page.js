'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import Chat from '@/components/Chat';
import { Avatar, Sheet, Spinner } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';
import { fmtIsoAsEth } from '@/lib/ethiopian';

function InfoSheet({ id, onClose }) {
  const { t, lang } = useI18n();
  const { data: u } = useQuery(`/users/${id}`, { events: ['users:changed'] });
  const Row = ({ label, value }) =>
    value ? (
      <div className="py-2 border-b border-ink/5">
        <div className="text-[11px] font-semibold text-ink/50">{label}</div>
        <div className="text-ink font-bold break-words whitespace-pre-line">{value}</div>
      </div>
    ) : null;
  return (
    <Sheet title={t('user_info')} onClose={onClose}>
      {!u ? (
        <Spinner full />
      ) : (
        <>
          <div className="flex items-center gap-3 mb-2">
            <Avatar src={u.avatar_url} name={u.name} size={64} />
            <div>
              <div className="font-extrabold text-ink text-lg">{u.name}</div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-gold/30 text-navy-dark dark:text-gold-light font-bold">{t('role_' + u.role)}</span>
            </div>
          </div>
          <Row label={t('phone')} value={u.phone} />
          <Row label="Telegram" value={u.telegram && '@' + u.telegram} />
          <Row label={t('description')} value={u.description} />
          <Row label={t('joined')} value={fmtIsoAsEth(String(u.created_at).slice(0, 10), lang)} />
          <Row label={t('nav_orders')} value={String(u.orders_count)} />
          <Row label={t('my_favorites')} value={String(u.favorites_count)} />
          {u.telegram && (
            <a href={`https://t.me/${u.telegram}`} target="_blank" rel="noopener noreferrer" className="btn-navy w-full mt-4">
              <Icon name="telegram" size={18} /> Telegram
            </a>
          )}
        </>
      )}
    </Sheet>
  );
}

export default function OwnerThread() {
  const { id } = useParams();
  const router = useRouter();
  const [info, setInfo] = useState(false);
  const { data: u } = useQuery(`/users/${id}`, { events: ['users:changed'] });
  return (
    <div className="h-full flex flex-col">
      <div className="shrink-0 flex items-center gap-2 px-3 py-2 bg-soft border-b border-ink/10">
        <button onClick={() => router.push('/owner')} className="w-9 h-9 rounded-full bg-surface text-ink flex items-center justify-center shadow-sm" aria-label="back">
          <Icon name="back" size={20} />
        </button>
        <button onClick={() => setInfo(true)} className="flex-1 min-w-0 flex items-center gap-2 text-left">
          <Avatar src={u && u.avatar_url} name={u ? u.name : '?'} size={38} />
          <span className="min-w-0">
            <span className="block font-extrabold text-ink truncate leading-tight">{u ? u.name : '…'}</span>
            <span className="block text-[11px] text-ink/55 truncate">{u ? u.phone : ''}</span>
          </span>
        </button>
        <button onClick={() => setInfo(true)} className="w-9 h-9 rounded-full bg-surface text-ink flex items-center justify-center shadow-sm" aria-label="info">
          <Icon name="user" size={18} />
        </button>
      </div>
      <div className="flex-1 min-h-0">
        <Chat threadId={id} />
      </div>
      {info && <InfoSheet id={id} onClose={() => setInfo(false)} />}
    </div>
  );
}
