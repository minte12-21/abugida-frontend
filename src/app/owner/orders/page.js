'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Empty, PageTitle, Spinner, StatusBadge } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';
import { fmtTime } from '@/lib/format';
import { fmtIsoAsEth } from '@/lib/ethiopian';

// Every order with full info (including codes and prices, which customers never see). Tap to open the chat.
export default function OwnerOrders() {
  const { t, name, lang } = useI18n();
  const { data, loading } = useQuery('/orders/all', { events: ['orders:changed'] });
  // opening this page marks the orders as seen (badge disappears); new ones arriving later badge again
  const count = data ? data.length : 0;
  useEffect(() => {
    if (count) api('/orders/seen', { method: 'POST', body: {}, quiet: true }).catch(() => {});
  }, [count]);
  return (
    <div className="pb-6">
      <PageTitle back>{t('nav_orders')}</PageTitle>
      {loading && !data ? (
        <Spinner full />
      ) : !data || !data.length ? (
        <Empty icon="clipboard" title={t('no_orders')} />
      ) : (
        <div className="px-3 space-y-3">
          {data.map((o) => (
            <Link key={o.id} href={`/owner/chat/${o.user_id}`} className="card p-3 block">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-extrabold text-ink truncate">{o.user_name}</span>
                <StatusBadge status={o.status} />
              </div>
              <div className="text-xs text-ink/55 mb-2">
                {o.user_phone}
                {o.user_telegram ? ` · @${o.user_telegram}` : ''} · {fmtIsoAsEth(o.created_at.slice(0, 10), lang)} {fmtTime(o.created_at)}
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {o.items.map((it, i) => (
                  <div key={i} className="shrink-0 w-[96px]">
                    <div className="w-[96px] h-[96px] rounded-2xl overflow-hidden bg-soft">{it.image && <img src={it.image} alt="" className="w-full h-full object-cover" />}</div>
                    <div className="text-[12px] font-bold text-ink mt-1 truncate">{name(it)}</div>
                    <div className="text-[11px] text-ink/55">
                      {it.code} × {it.qty}
                    </div>
                  </div>
                ))}
              </div>
              {o.description && <div className="mt-2 text-sm text-ink/70 whitespace-pre-line">{o.description}</div>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
