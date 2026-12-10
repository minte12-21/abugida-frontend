'use client';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { Empty, PageTitle } from '@/components/ui';
import { GenderTabs } from '@/components/Catalog';
import { useI18n } from '@/lib/i18n';
import { useUI } from '@/lib/ui';
import { useFavs } from '@/lib/favs';
import { useQuery } from '@/lib/hooks';

export default function Categories() {
  const { t, typeObj } = useI18n();
  const { gender, setTypeId } = useUI();
  const favs = useFavs();
  const router = useRouter();
  const { data: types, loading } = useQuery(`/types?gender=${gender}`, { events: ['catalog:changed'] });

  return (
    <div className="pb-6">
      <PageTitle>{t('nav_categories')}</PageTitle>

      {/* favorites button (login needed) */}
      <div className="px-3">
        <button
          onClick={() => (favs.count || true) && router.push('/favorites')}
          className="w-full flex items-center gap-3 rounded-3xl bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-950/40 dark:to-pink-950/40 border border-red-100 dark:border-red-900/50 px-4 py-3 active:scale-[.99] transition"
        >
          <span className="w-11 h-11 rounded-full bg-surface shadow flex items-center justify-center text-red-500">
            <Icon name="heart" size={24} fill="currentColor" />
          </span>
          <span className="flex-1 text-left">
            <span className="block font-extrabold text-ink">{t('my_favorites')}</span>
            <span className="block text-xs text-ink/60">{t('favorites_hint')}</span>
          </span>
          {favs.count > 0 && <span className="min-w-6 h-6 px-2 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">{favs.count}</span>}
          <Icon name="chevron" size={20} className="text-ink/50" />
        </button>
      </div>

      <GenderTabs />

      {loading && !types ? (
        <div className="grid grid-cols-2 gap-3 px-3 mt-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton aspect-[4/3] rounded-3xl" />
          ))}
        </div>
      ) : !types || !types.length ? (
        <Empty icon="tag" title={t('no_types')} text={t('coming_soon')} />
      ) : (
        <div className="grid grid-cols-2 gap-3 px-3 mt-4">
          {types.map((ty) => (
            <button
              key={ty.id}
              onClick={() => {
                setTypeId(ty.id);
                router.push('/');
              }}
              className="card overflow-hidden text-left active:scale-[.98] transition"
            >
              <div className="aspect-[4/3] bg-soft">
                {ty.cover ? (
                  <img src={ty.cover} alt="" className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-ink/40">
                    <Icon name="tag" size={36} />
                  </div>
                )}
              </div>
              <div className="px-3 py-2.5 flex items-center justify-between">
                <span className="font-extrabold text-ink truncate">{typeObj(ty)}</span>
                <span className="text-xs font-bold text-ink/60 bg-soft rounded-full px-2 py-0.5">{ty.count}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
