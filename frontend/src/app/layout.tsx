import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { Toaster } from 'react-hot-toast';
import LayoutShell from '@/components/layout/LayoutShell';

const inter = Inter({ subsets: ['latin'], display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-display', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://coursio.com';

export const metadata: Metadata = {
  title: { default: 'Coursio — Learn skills that accelerate your career', template: '%s | Coursio' },
  description: 'Professional courses taught by industry experts. Learn at your own pace and earn certificates recognized by employers.',
  keywords: ['online courses', 'e-learning', 'education', 'programming', 'design', 'certificates'],
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: 'website',
    siteName: 'Coursio',
    title: 'Coursio — Learn skills that accelerate your career',
    description: 'Professional courses taught by industry experts. Learn at your own pace and earn certificates recognized by employers.',
    url: siteUrl,
    images: [{ url: '/coursiologoh.png', width: 512, height: 512, alt: 'Coursio' }],
  },
  twitter: {
    card: 'summary',
    title: 'Coursio — Learn skills that accelerate your career',
    description: 'Professional courses taught by industry experts. Learn at your own pace and earn certificates recognized by employers.',
    images: ['/coursiologoh.png'],
  },
  icons: {
    icon:    [{ url: '/coursiologoh.png', type: 'image/png' }],
    shortcut: '/coursiologoh.png',
    apple:   '/coursiologoh.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${manrope.variable} bg-white text-[#0F172A]`}>
        <AuthProvider>
          <CartProvider>
            <LayoutShell>{children}</LayoutShell>
            {/* Ads are disabled for the paid product. Re-enable by setting
                NEXT_PUBLIC_ENABLE_ADS=true and providing NEXT_PUBLIC_ADSENSE_CLIENT. */}
            {process.env.NEXT_PUBLIC_ENABLE_ADS === 'true' && process.env.NEXT_PUBLIC_ADSENSE_CLIENT && (
              <Script
                async
                src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT}`}
                crossOrigin="anonymous"
                strategy="afterInteractive"
              />
            )}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  borderRadius: '12px',
                  fontSize: '14px',
                  background: '#ffffff',
                  color: '#0F172A',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 12px 32px -8px rgba(15, 23, 42, 0.16)',
                },
                success: { iconTheme: { primary: '#1E73FF', secondary: '#fff' } },
                error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
              }}
            />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
