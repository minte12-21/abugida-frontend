'use client';
import ProductCard from '@/components/ProductCard';
import { Empty, Guard, PageTitle, Spinner } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useQuery } from '@/lib/hooks';

function Inner() {
  const { t } = useI18n();
  const { data, loading } = useQuery('/favorites', { events: ['favorites:changed', 'catalog:changed'] });
  return (
    <div className="pb-6">
      <PageTitle back>{t('my_favorites')}</PageTitle>
      {loading && !data ? (
        <Spinner full />
      ) : !data || !data.length ? (
        <Empty icon="heart" title={t('no_favorites')} text={t('favorites_hint')} />
      ) : (
        <div className="grid grid-cols-2 gap-3 px-3 mt-2">
          {data.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Favorites() {
  return (
    <Guard>
      <Inner />
    </Guard>
  );
}
