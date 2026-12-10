import './globals.css';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'ABUGIDA — Kids Fashion',
  description: 'Stylish & comfy kids fashion — ABUGIDA',
  icons: { icon: '/logo.png', apple: '/logo.png' },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'ABUGIDA', statusBarStyle: 'black-translucent' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#10208F',
  // the app frame follows the visible viewport (see Shell.js), so the keyboard never covers inputs
  viewportFit: 'cover',
  interactiveWidget: 'overlays-content',
};

export default function RootLayout({ children }) {
  return (
    <html lang="am" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "try{var t=localStorage.getItem('abugida_theme');if(t==='dark')document.documentElement.setAttribute('data-theme','dark')}catch(e){}",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
