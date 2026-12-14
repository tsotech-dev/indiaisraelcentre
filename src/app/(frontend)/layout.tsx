import type { Metadata } from "next";
import { EB_Garamond } from "next/font/google";
import Script from "next/script";
import "../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Suspense } from "react";
import { SeorceScriptRouteHandler } from "./SeorceScriptRouteHandler";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, ORG_ID, SITE_NAME, absoluteUrl } from "@/lib/seo";

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
  weight: ["400", "500", "600", "700", "800"],
});

const SITE_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: absoluteUrl("/logo/iic_logo_navy.png") },
      description:
        "An independent forum for rigorous academic inquiry, policy engagement and public dissemination on the India-Israel bilateral relationship, working in academic partnership with the Centre for Israel Studies at O.P. Jindal Global University.",
      knowsAbout: [
        "India-Israel relations",
        "Foreign policy",
        "Security and counter-terrorism cooperation",
        "Technology and innovation",
        "Water, agriculture and development cooperation",
        "Culture and heritage",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "editorial and research enquiries",
        email: "research@indiaisraelcentre.org",
      },
      sameAs: [
        "https://x.com/IndIsraelCentre",
        "https://www.instagram.com/indiaisraelcenter/",
        "https://www.youtube.com/@indiaisraelcenter",
        "https://www.linkedin.com/company/india-israel-centre/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "en",
      publisher: { "@id": ORG_ID },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://indiaisraelcentre.org"
  ),
  icons: {
    icon: [{ url: "/logo/iic_logo_navy.png", type: "image/png" }],
    apple: "/logo/iic_logo_navy.png",
  },
  title: {
    default: "India Israel Centre | Independent Policy Research Forum",
    template: "%s | India Israel Centre",
  },
  description:
    "An independent forum for rigorous academic inquiry, policy engagement and public dissemination on the India-Israel bilateral relationship.",
  openGraph: {
    type: "website",
    siteName: "India Israel Centre",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
  },
  applicationName: "India Israel Centre",
  authors: [{ name: "India Israel Centre", url: "https://indiaisraelcentre.org" }],
  creator: "India Israel Centre",
  publisher: "India Israel Centre",
  category: "Policy research",
  keywords: [
    "India Israel relations",
    "India-Israel policy research",
    "India Israel think tank",
    "India Israel Forum",
    "Israel studies",
  ],
  alternates: {
    types: { "application/rss+xml": [{ url: "/feed.xml", title: "India Israel Centre: research and events" }] },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${ebGaramond.variable} scroll-smooth`}
    >
      <head>
        <meta
          name="google-site-verification"
          content="aQWNhgRdLx45GPF7CtY3OEL10wHUa6y9Ef1JM3Pwl4Y"
        />
      </head>
      <body className="bg-white text-stone-900 antialiased font-serif selection:bg-iic-saffron/30 selection:text-iic-navy">
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-25RRV76HP1" strategy="afterInteractive" />
        <Script id="gtag-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-25RRV76HP1');`}</Script>
        <JsonLd data={SITE_JSONLD} />
        <Header />
        <main className="min-h-screen">{children}</main>
        <Suspense fallback={null}>
          <SeorceScriptRouteHandler />
        </Suspense>
        <Footer />
      </body>
    </html>
  );
}
