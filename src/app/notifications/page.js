'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Empty, Guard, PageTitle, Spinner } from '@/components/ui';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';
import { fmtLast } from '@/lib/format';

function Inner() {
  const { t } = useI18n();
  const router = useRouter();
  const { data, loading, reload } = useQuery('/notifications', { events: ['notification:new'] });

  // opening the page marks everything as read; the header badge refreshes
  useEffect(() => {
    api('/notifications/read-all', { method: 'POST' })
      .then(() => window.dispatchEvent(new Event('abugida:recount')))
      .catch(() => {});
  }, [data && data.length]);

  return (
    <div className="pb-6">
      <PageTitle back>{t('notifications')}</PageTitle>
      {loading && !data ? (
        <Spinner full />
      ) : !data || !data.length ? (
        <Empty icon="bell" title={t('no_notifications')} />
      ) : (
        <div className="px-3 space-y-2 mt-1">
          {data.map((n) => (
            <button
              key={n.id}
              onClick={() => n.link && router.push(n.link)}
              className={`w-full text-left card px-4 py-3 ${n.read ? '' : 'border-gold bg-gold/10'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-ink text-[15px]">{n.title}</span>
                <span className="text-[11px] text-ink/50 shrink-0">{fmtLast(n.created_at)}</span>
              </div>
              {n.body && <div className="text-sm text-ink/65 mt-0.5 whitespace-pre-line line-clamp-3">{n.body}</div>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Notifications() {
  return (
    <Guard>
      <Inner />
    </Guard>
  );
}
