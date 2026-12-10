'use client';
import { useState } from 'react';
import { SoldList } from '@/components/Staff';
import { Empty, Segmented, Spinner } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';
import { fmtMoney } from '@/lib/format';
import { ETH_MONTHS, fmtIsoAsEth } from '@/lib/ethiopian';

const EVENTS = ['sales:changed', 'stock:changed', 'catalog:changed'];

function PeriodCard({ title, sub, d, accent }) {
  const { t } = useI18n();
  const Line = ({ label, value, strong, tone }) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-[13px] text-ink/60 font-semibold">{label}</span>
      <span className={`${strong ? 'text-lg' : 'text-[14px]'} font-extrabold ${tone || 'text-ink'}`}>{value}</span>
    </div>
  );
  return (
    <div className={`card p-4 ${accent ? 'border-gold/70 border-2' : ''}`}>
      <div className="flex items-baseline justify-between mb-1">
        <div className="font-extrabold text-ink text-base">{title}</div>
        {sub && <div className="text-[11px] text-ink/50 font-semibold">{sub}</div>}
      </div>
      <Line label={t('revenue')} value={fmtMoney(d.revenue)} />
      <Line label={t('cost')} value={fmtMoney(d.cost)} />
      <div className="my-1 h-px bg-ink/10" />
      <Line label={t('profit')} value={fmtMoney(d.profit)} strong tone={d.profit >= 0 ? 'text-emerald-600' : 'text-red-600'} />
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold">
        <span className="px-2.5 py-1 rounded-full bg-soft text-ink/70">
          {t('units_sold')}: {d.units}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
          {t('stock_spend')}: {fmtMoney(d.stockSpend)}
        </span>
      </div>
    </div>
  );
}

const PERIODS = [
  { key: 'today', label: 'p_today', title: 'today', data: 'today' },
  { key: 'week', label: 'p_week', title: 'last_7_days', data: 'week' },
  { key: 'month', label: 'p_month', title: 'this_month', data: 'month' },
  { key: 'all', label: 'p_all', title: 'all_time', data: 'all' },
];

function Summary() {
  const { t, lang } = useI18n();
  const { data: s, loading } = useQuery('/finance/summary', { events: EVENTS });
  const [period, setPeriod] = useState('today');
  const { data: daily } = useQuery('/finance/daily?days=30', { events: EVENTS });

  if (loading && !s) return <Spinner full />;
  if (!s) return <Empty icon="chart" title={t('nothing_found')} />;
  const monthName = ETH_MONTHS[lang][s.month.eth.m - 1];
  const active = (daily || []).filter((r) => r.revenue || r.cost || r.stock_spend);

  return (
    <div className="px-3 pb-6 space-y-3">
      <div className="text-xs text-ink/55 font-semibold px-1">
        {t('today')}: {fmtIsoAsEth(s.date, lang)}
      </div>
      {/* one row of period tabs; the chosen period shows below in one column */}
      <div className="grid grid-cols-4 gap-1.5">
        {PERIODS.map((p) => (
          <button key={p.key} onClick={() => setPeriod(p.key)} className={`chip !px-1 !py-2 !text-[12px] whitespace-nowrap ${period === p.key ? 'chip-on' : ''}`}>
            {t(p.label)}
          </button>
        ))}
      </div>
      <div key={period} className="animate-pop">
        <PeriodCard
          title={t(PERIODS.find((p) => p.key === period).title)}
          sub={period === 'month' ? `${monthName} ${s.month.eth.y}` : undefined}
          d={s[PERIODS.find((p) => p.key === period).data]}
          accent
        />
      </div>

      <div className="card overflow-hidden">
        <div className="px-4 py-3 font-extrabold text-ink border-b border-ink/10">{t('daily_report')}</div>
        {!active.length ? (
          <div className="px-4 py-6 text-sm text-ink/55 text-center">{t('no_sales')}</div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-[12px] min-w-[420px]">
              <thead>
                <tr className="text-ink/55 text-left">
                  <th className="px-3 py-2 font-bold">{t('date')}</th>
                  <th className="px-2 py-2 font-bold text-right">{t('revenue')}</th>
                  <th className="px-2 py-2 font-bold text-right">{t('cost')}</th>
                  <th className="px-3 py-2 font-bold text-right">{t('profit')}</th>
                </tr>
              </thead>
              <tbody>
                {active.map((r) => (
                  <tr key={r.day} className="border-t border-ink/5">
                    <td className="px-3 py-2 font-semibold text-ink whitespace-nowrap">{fmtIsoAsEth(r.day, lang)}</td>
                    <td className="px-2 py-2 text-right text-ink">{Number(r.revenue).toLocaleString()}</td>
                    <td className="px-2 py-2 text-right text-ink/70">{Number(r.cost).toLocaleString()}</td>
                    <td className={`px-3 py-2 text-right font-bold ${r.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{Number(r.profit).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-[11px] text-ink/45 px-1 leading-snug">{t('finance_note')}</p>
    </div>
  );
}

// One tab: money summary (day / 7 days / month / all) + the sold products list with buying and selling prices.
export default function OwnerSales() {
  const { t } = useI18n();
  const [tab, setTab] = useState('summary');
  return (
    <div>
      <div className="px-4 pt-4 pb-2 text-xl font-extrabold text-ink">{t('sales_profit')}</div>
      <div className="px-3 pb-3">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'summary', label: t('summary') },
            { value: 'sold', label: t('sold_products') },
          ]}
        />
      </div>
      {tab === 'summary' ? <Summary /> : <SoldList />}
    </div>
  );
}
