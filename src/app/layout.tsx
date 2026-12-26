import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic } from 'next/font/google';
import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/components.css';
import '@/styles/sections.css';
import '@/styles/theme.css';
import { ContactSettingsProvider } from '@/components/ContactSettingsProvider';

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-ibm-plex-arabic',
  display: 'swap'
});

export const viewport: Viewport = {
  themeColor: '#f7f9fc',
  width: 'device-width',
  initialScale: 1
};

export const metadata: Metadata = {
  metadataBase: new URL('https://3mad18.github.io/kayan-el-ezz'),
  title: 'كيان العز | حلول الأعمال الرقمية والتقنية',
  description:
    'كيان العز تقدم منظومة أعمال ذكية تجمع التوظيف عن بُعد، المبيعات والتدريب، البرمجة والأتمتة والأنظمة السحابية والدعم الفني للشركات الحديثة.',
  keywords: [
    'حلول أعمال',
    'التوظيف عن بعد',
    'حلول المبيعات والتدريب',
    'التحول الرقمي والأتمتة',
    'البرمجة والحلول التقنية',
    'الأنظمة السحابية',
    'الدعم الفني',
    'خدمة العملاء',
    'كيان العز'
  ],
  icons: {
    icon: '/images/kayan-logo-mark.png'
  },
  openGraph: {
    type: 'website',
    locale: 'ar_AR',
    title: 'كيان العز | منظومة أعمال ذكية تصنع نموًا مستدامًا',
    description:
      'منظومة متكاملة من التوظيف والمبيعات والأتمتة والبرمجة والتقنية لتطوير الأعمال وتحقيق أهداف الشركات بكفاءة واحترافية.',
    images: [{ url: '/images/kayan-logo-mark.png', width: 1024, height: 1024 }]
  }
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'كيان العز - Kayan El-Ezz',
  description:
    'شركة تقدم منظومة متكاملة من حلول التوظيف عن بُعد، المبيعات والتدريب، التحول الرقمي والأتمتة، البرمجة والحلول التقنية والدعم الفني.',
  telephone: '+1-808-481-4483',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'US'
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={ibmPlexArabic.variable}
      data-theme="dark"
      data-mobile-section="home"
      suppressHydrationWarning
    >
      <head>
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `(() => {
            let theme = 'dark';
            try {
              if (window.localStorage.getItem('kayan-theme') === 'light') {
                theme = 'light';
              }
            } catch (error) {
              console.warn('Unable to read the saved theme preference.', error);
            }
            document.documentElement.dataset.theme = theme;

            const validSections = ['home', 'about', 'services', 'why-us', 'contact'];
            const hash = window.location.hash.replace('#', '');
            document.documentElement.dataset.mobileSection = validSections.includes(hash) ? hash : 'home';
          })();`
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body>
        <ContactSettingsProvider>{children}</ContactSettingsProvider>
      </body>
    </html>
  );
}
