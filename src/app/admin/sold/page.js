'use client';
import { SoldList } from '@/components/Staff';
import { PageTitle } from '@/components/ui';
import { useI18n } from '@/lib/i18n';

export default function AdminSold() {
  const { t } = useI18n();
  return (
    <div>
      <PageTitle>{t('sold_products')}</PageTitle>
      <SoldList />
    </div>
  );
}
