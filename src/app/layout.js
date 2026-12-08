import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { GoogleAnalytics } from '@next/third-parties/google';
import Script from 'next/script';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const HOME_OG_IMAGE = 'https://www.thekoracle.com/api/og?title=Decode%20Your%20Korean%20Saju%2C%2010-Year%20Daewoon%20%26%20K-Beauty%20Aura&type=saju';

export const metadata = {
  metadataBase: new URL('https://www.thekoracle.com'),
  alternates: {
    canonical: '/',
  },
  title: {
    default: "K-Oracle Saju | Ancient Korean Astrology & Cosmic Blueprint",
    template: "%s | K-Oracle Saju"
  },
  description: "Discover your true destiny, 10-Year Daewoon cycles, K-Pop idol compatibility, and 12-season K-Beauty personal color aura with K-Oracle.",
  keywords: ["k-oracle", "k-oracle saju", "saju oracle", "korean astrology", "kpop compatibility", "four pillars of destiny", "korean personal color"],
  verification: {
    google: "NWFd1BBHryk6Y4wUhL95WOAa1s4CjMwolOT9ulW3KlQ",
  },
  openGraph: {
    title: "K-Oracle | Korean Saju Astrology & K-Beauty Personal Color",
    description: "Decode your Four Pillars of Destiny, 10-Year Daewoon cycles, K-Pop idol chemistry, and Cheongdam 12-season personal color.",
    url: "https://www.thekoracle.com",
    siteName: "K-Oracle",
    type: "website",
    images: [
      {
        url: HOME_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "K-Oracle Korean Saju & K-Beauty Personal Color",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "K-Oracle | Korean Saju Astrology & K-Beauty Personal Color",
    description: "Decode your Four Pillars of Destiny, 10-Year Daewoon cycles, and K-Pop idol compatibility.",
    images: [HOME_OG_IMAGE],
  },
};

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://www.thekoracle.com/#organization',
      name: 'K-Oracle',
      url: 'https://www.thekoracle.com/',
      email: 'koraclesupport@gmail.com',
    },
    {
      '@type': 'WebSite',
      '@id': 'https://www.thekoracle.com/#website',
      url: 'https://www.thekoracle.com/',
      name: 'K-Oracle & K-Beauty',
      description: 'Korean Saju Astrology (Four Pillars of Destiny) and Cheongdam 12-Season Personal Color Analysis.',
      publisher: { '@id': 'https://www.thekoracle.com/#organization' },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://www.thekoracle.com/#software',
      name: 'K-Oracle Saju & Personal Color Suite',
      url: 'https://www.thekoracle.com/',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web',
      description: 'Korean Manseryeok Four Pillars calculator, 10-Year Daewoon timeline, K-Pop idol compatibility, and 12-season personal color studio.',
      offers: {
        '@type': 'AggregateOffer',
        lowPrice: '0',
        highPrice: '11.99',
        priceCurrency: 'USD',
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="fo-verify" content="a3dbfbf2-262f-4ef6-9a39-4937464bd3d2" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd).replace(/</g, '\\u003c') }}
        />
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5395815436840186" crossOrigin="anonymous"></script>
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <GoogleAnalytics gaId="G-VKB8KNJP9W" />
        <Script src="https://gumroad.com/js/gumroad.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
