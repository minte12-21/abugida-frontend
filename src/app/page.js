'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import HeroSlider from '@/components/HeroSlider';
import ContactCard from '@/components/ContactCard';
import { GenderTabs, ProductGrid, TypePicker } from '@/components/Catalog';
import { useAuth } from '@/lib/auth';
import { useUI } from '@/lib/ui';
import { homeFor } from '@/lib/format';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const { preview } = useUI();
  // staff land on their own board (unless they are previewing the customer view)
  useEffect(() => {
    if (user && user.role !== 'user' && !preview) router.replace(homeFor(user.role));
  }, [user, router, preview]);

  const scrollToProducts = () => {
    const el = document.getElementById('products');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pb-6">
      <HeroSlider onShop={scrollToProducts} />
      <GenderTabs />
      <TypePicker />
      <div id="products" className="scroll-mt-2" />
      <ProductGrid />
      <div className="mt-6">
        <ContactCard />
      </div>
    </div>
  );
}
