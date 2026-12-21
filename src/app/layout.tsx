import type { Metadata, Viewport } from 'next';
import { Alexandria, IBM_Plex_Sans_Arabic } from 'next/font/google';
import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/components.css';
import '@/styles/sections.css';

const alexandria = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-alexandria',
  display: 'swap'
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-ibm-plex-arabic',
  display: 'swap'
});

export const viewport: Viewport = {
  themeColor: '#070b14',
  width: 'device-width',
  initialScale: 1
};

export const metadata: Metadata = {
  metadataBase: new URL('https://3mad18.github.io/kayan-el-ezz'),
  title: 'كيان العز | حلول الأعمال والتوظيف والهندسة والتقنية',
  description:
    'كيان العز تقدم منظومة أعمال ذكية تجمع التوظيف عن بُعد، المبيعات والتدريب، الهندسة والمكتب الفني، البرمجة والأتمتة، والدعم الفني لخدمة الشركات الحديثة.',
  keywords: [
    'حلول أعمال',
    'التوظيف عن بعد',
    'حلول المبيعات والتدريب',
    'المكتب الفني والهندسة',
    'البرمجة والحلول التقنية',
    'الدعم الفني',
    'خدمة العملاء',
    'كيان العز'
  ],
  icons: {
    icon: '/images/favicon.svg'
  },
  openGraph: {
    type: 'website',
    locale: 'ar_AR',
    title: 'كيان العز | منظومة أعمال ذكية تصنع نموًا مستدامًا',
    description:
      'منظومة متكاملة من حلول التوظيف والمبيعات والهندسة والتكنولوجيا لنساعدك على تطوير أعمالك وتحقيق أهدافك بكفاءة واحترافية.',
    images: [{ url: '/images/hero-architecture.jpg', width: 1408, height: 792 }]
  }
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'كيان العز - Kayan El-Ezz',
  description:
    'شركة تقدم منظومة متكاملة من حلول التوظيف عن بُعد، المبيعات والتدريب، الحلول الهندسية والمكتب الفني، البرمجة والحلول التقنية، والدعم الفني وخدمة العملاء.',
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
      className={`${alexandria.variable} ${ibmPlexArabic.variable}`}
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/images/hero-architecture.jpg"
          fetchPriority="high"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
