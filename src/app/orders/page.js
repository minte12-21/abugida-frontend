'use client';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { Empty, Guard, PageTitle, Spinner, StatusBadge } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';
import { fmtShortDate, fmtTime } from '@/lib/format';
import { fmtIsoAsEth } from '@/lib/ethiopian';

function Inner() {
  const { t, name, lang } = useI18n();
  const { data, loading } = useQuery('/orders', { events: ['orders:changed'] });
  return (
    <div className="pb-6">
      <PageTitle>{t('nav_orders')}</PageTitle>
      {loading && !data ? (
        <Spinner full />
      ) : !data || !data.length ? (
        <Empty icon="clipboard" title={t('no_orders')} text={t('no_orders_hint')} />
      ) : (
        <div className="px-3 space-y-3 mt-1">
          {data.map((o) => (
            <div key={o.id} className="card p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-ink/55 font-semibold">
                  {fmtIsoAsEth(o.created_at.slice(0, 10), lang)} · {fmtTime(o.created_at)}
                </span>
                <StatusBadge status={o.status} />
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {o.items.map((it, i) => (
                  <div key={i} className="shrink-0 w-[92px]">
                    <div className="w-[92px] h-[92px] rounded-2xl overflow-hidden bg-soft">{it.image && <img src={it.image} alt="" className="w-full h-full object-cover" />}</div>
                    <div className="text-[12px] font-bold text-ink mt-1 truncate">{name(it)}</div>
                    <div className="text-[11px] text-ink/55">× {it.qty}</div>
                  </div>
                ))}
              </div>
              {o.description && <div className="mt-2 text-sm text-ink/70 whitespace-pre-line">{o.description}</div>}
            </div>
          ))}
          <Link href="/chat" className="btn-navy w-full !py-3">
            <Icon name="chat" size={18} /> {t('message_owner')}
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Orders() {
  return (
    <Guard>
      <Inner />
    </Guard>
  );
}
