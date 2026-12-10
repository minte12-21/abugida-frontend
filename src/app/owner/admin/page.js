'use client';
import { useState } from 'react';
import { SoldList, StaffProducts } from '@/components/Staff';
import { Segmented } from '@/components/ui';
import { useI18n } from '@/lib/i18n';

// Owner acting as admin: product list with the Sold button, plus the sold list.
export default function OwnerAsAdmin() {
  const { t } = useI18n();
  const [tab, setTab] = useState('products');
  return (
    <div>
      <div className="px-3 pt-3">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'products', label: t('nav_products') },
            { value: 'sold', label: t('sold_products') },
          ]}
        />
      </div>
      {tab === 'products' ? <StaffProducts /> : <div className="pt-3"><SoldList /></div>}
    </div>
  );
}
