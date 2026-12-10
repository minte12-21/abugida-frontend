'use client';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import ProductCard from './ProductCard';
import { Empty, HScroll } from './ui';
import LoopScroll from './LoopScroll';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useQuery } from '@/lib/hooks';

const GENDERS = [
  { v: 'both', icon: 'users' },
  { v: 'boys', icon: 'boy' },
  { v: 'girls', icon: 'girl' },
];
const PAGE = 6;

export function GenderTabs() {
  const { t } = useI18n();
  const { gender, setGender, setTypeId } = useUI();
  return (
    <div className="grid grid-cols-3 gap-2 px-3 mt-4">
      {GENDERS.map((g) => {
        const on = gender === g.v;
        const cls =
          g.v === 'both'
            ? on
              ? 'bg-gold-grad text-navy-dark'
              : 'bg-surface text-ink'
            : on
            ? 'bg-navy text-white dark:bg-gold dark:text-navy-dark'
            : 'bg-surface text-ink';
        return (
          <button
            key={g.v}
            onClick={() => {
              setGender(g.v);
              setTypeId(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-full py-3 font-extrabold text-[15px] border border-ink/10 shadow-[0_4px_10px_rgba(16,32,143,.12)] active:scale-95 transition ${cls}`}
          >
            <Icon name={g.icon} size={22} />
            {t('g_' + g.v)}
          </button>
        );
      })}
    </div>
  );
}

// Type circles (with a cover photo) + name chips. Newest type is last.
export function TypePicker() {
  const { typeObj, t } = useI18n();
  const { gender, typeId, setTypeId } = useUI();
  const { data: types } = useQuery(`/types?gender=${gender}`, { events: ['catalog:changed'] });
  const list = types || [];

  // the chosen type disappeared (hidden / not in this gender): fall back to All
  useEffect(() => {
    if (typeId && types && !types.some((x) => x.id === typeId)) setTypeId(null);
  }, [types, typeId, setTypeId]);

  return (
    <>
      <div className="mt-4 px-3">
        {types === null || types === undefined ? (
          <div className="flex gap-3 overflow-hidden">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton w-[68px] h-[68px] rounded-full shrink-0" />
            ))}
          </div>
        ) : (
          <LoopScroll arrows speed={26} className="px-1 pb-1">
            {list.map((ty) => (
              <button key={ty.id} onClick={() => setTypeId(typeId === ty.id ? null : ty.id)} className="shrink-0 flex flex-col items-center gap-1 w-[72px] mr-3">
                <span className={`w-[68px] h-[68px] rounded-full p-[3px] bg-surface shadow-md overflow-hidden ring-2 ${typeId === ty.id ? 'ring-ink' : 'ring-gold/80'}`}>
                  {ty.cover ? (
                    <img src={ty.cover} alt="" className="w-full h-full rounded-full object-cover pointer-events-none" loading="lazy" draggable={false} />
                  ) : (
                    <span className="w-full h-full rounded-full bg-soft text-ink/50 flex items-center justify-center">
                      <Icon name="tag" size={26} />
                    </span>
                  )}
                </span>
              </button>
            ))}
          </LoopScroll>
        )}
      </div>
      <HScroll className="gap-2 px-3 mt-3 pb-1">
        <button onClick={() => setTypeId(null)} className={`chip ${!typeId ? 'chip-on' : ''}`}>
          {t('all')}
        </button>
        {list.map((ty) => (
          <button key={ty.id} onClick={() => setTypeId(ty.id)} className={`chip whitespace-nowrap ${typeId === ty.id ? 'chip-on' : ''}`}>
            {typeObj(ty)}
          </button>
        ))}
      </HScroll>
    </>
  );
}

export function ProductGrid({ limit = true }) {
  const { t, typeObj } = useI18n();
  const { gender, typeId, q } = useUI();
  const [dq, setDq] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [expanding, setExpanding] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setDq(q.trim()), 300);
    return () => clearTimeout(id);
  }, [q]);
  useEffect(() => setShowAll(false), [gender, typeId, dq]);

  const params = new URLSearchParams();
  if (gender !== 'both') params.set('gender', gender);
  if (typeId) params.set('type', typeId);
  if (dq) params.set('q', dq);
  const { data: products, loading, fetching } = useQuery(`/products?${params}`, { events: ['catalog:changed'] });
  const { data: types } = useQuery(`/types?gender=${gender}`, { events: ['catalog:changed'] });

  if (loading && !products) {
    return (
      <div className="grid grid-cols-2 gap-3 px-3 mt-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-[210px] rounded-3xl" />
        ))}
      </div>
    );
  }
  if (!products || !products.length) {
    if (fetching) {
      return (
        <div className="grid grid-cols-2 gap-3 px-3 mt-4">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton h-[210px] rounded-3xl" />
          ))}
        </div>
      );
    }
    const ty = typeId && (types || []).find((x) => x.id === typeId);
    return ty ? (
      <Empty icon="box" title={`${t('no_products_for')} ${typeObj(ty)}`} text={t('coming_soon')} />
    ) : (
      <Empty icon="search" title={t('nothing_found')} text={dq ? t('try_other') : t('coming_soon')} />
    );
  }
  const shown = limit && !showAll ? products.slice(0, PAGE) : products;
  return (
    <>
      <div className={`grid grid-cols-2 gap-3 px-3 mt-4 transition-opacity ${fetching ? 'opacity-70' : ''}`}>
        {shown.map((p, i) => (
          <ProductCard key={p.id} p={p} delay={Math.min(i, 8) * 45} />
        ))}
        {expanding && [0, 1].map((i) => <div key={'sk' + i} className="skeleton h-[210px] rounded-3xl" />)}
      </div>
      {limit && products.length > PAGE && (
        <div className="flex items-center gap-3 px-3 mt-5">
          <div className="flex-1 h-px bg-gold/70" />
          <button onClick={() => {
              setExpanding(true);
              setTimeout(() => {
                setShowAll((s) => !s);
                setExpanding(false);
              }, 450);
            }}
            disabled={expanding} className="btn-navy !px-7 !py-2.5">
            {showAll ? t('see_less') : t('see_all')} <Icon name={showAll ? 'back' : 'arrowDown'} size={16} className={showAll ? 'rotate-90' : ''} />
          </button>
          <div className="flex-1 h-px bg-gold/70" />
        </div>
      )}
    </>
  );
}
