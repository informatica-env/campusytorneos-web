import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Providers from "@/components/site/Providers";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import ContactFab from "@/components/site/ContactFab";
import GoogleTagManager from "@/components/site/GoogleTagManager";
import { getServerLocale } from "@/lib/locale-server";
import { getDictionary } from "@/lib/i18n";
import { getSettings } from "@/lib/content";
import { SITE_URL } from "@/lib/config";
import { SITE_NAME } from "@/lib/assets";
import { LOCALES } from "@/lib/locale";

const akrobat = localFont({
  src: [
    { path: "../public/fonts/Akrobat-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/Akrobat-Bold.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/Akrobat-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-akrobat",
  display: "swap",
});

const caveat = localFont({
  src: [{ path: "../public/fonts/Caveat-Medium.woff2", weight: "500", style: "normal" }],
  variable: "--font-caveat",
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#001d36" };

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const dict = await getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: dict.site.title, template: `%s · ${SITE_NAME}` },
    description: dict.site.description,
    robots: { index: true, follow: true },
    openGraph: { type: "website", siteName: SITE_NAME, title: dict.site.title, description: dict.site.description, locale },
    alternates: {
      canonical: `/${locale}/`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/`])),
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getServerLocale();
  const [dict, settings] = await Promise.all([getDictionary(locale), getSettings(locale)]);

  return (
    <html lang={locale} className={`${akrobat.variable} ${caveat.variable}`} suppressHydrationWarning>
      <body>
        <Providers locale={locale} dict={dict} settings={settings}>
          <Nav />
          <main>{children}</main>
          <Footer />
          <ContactFab />
        </Providers>
        <GoogleTagManager />
      </body>
    </html>
  );
}
