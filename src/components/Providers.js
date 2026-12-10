'use client';
import { I18nProvider } from '@/lib/i18n';
import { AuthProvider } from '@/lib/auth';
import { CartProvider } from '@/lib/cart';
import { FavsProvider } from '@/lib/favs';
import { UIProvider } from '@/lib/ui';
import { ThemeProvider } from '@/lib/theme';
import Shell from './Shell';

export default function Providers({ children }) {
  return (
    <ThemeProvider>
    <I18nProvider>
      <AuthProvider>
        <FavsProvider>
          <CartProvider>
            <UIProvider>
              <Shell>{children}</Shell>
            </UIProvider>
          </CartProvider>
        </FavsProvider>
      </AuthProvider>
    </I18nProvider>
    </ThemeProvider>
  );
}
