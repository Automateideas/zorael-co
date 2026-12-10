import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Inter, Playfair_Display, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { AuthProvider } from "@/components/providers/auth-provider";
import { StoreProvider } from "@/components/providers/store-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { WebMcpRegister } from "@/components/web-mcp-register";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

/** Brand mark only — the rest of the site is set in Inter. */
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  manifest: "/manifest.webmanifest",
  alternates: { canonical: "/" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE.name,
  },
  openGraph: {
    type: "website",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    siteName: SITE.name,
  },
  // Google Search Console ownership proof. Next renders this as
  // <meta name="google-site-verification" ...>. Keep it even after the
  // property is verified — removing it un-verifies the site.
  verification: {
    google: "4QPKugSpGCHDYRE9IBFmhqSxMuUsrhUUUj0c2qNLjQU",
  },
};

export const viewport: Viewport = {
  themeColor: "#171613",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const hdrs = await headers();
  const pathname = hdrs.get("x-pathname") ?? "";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className="flex min-h-full flex-col bg-ivory"
        data-new-gr-c-s-check-loaded="14.1347.0"
        data-gr-ext-installed=""
        cz-shortcut-listen="true"
        data-temp-mail-org="0"
      >
        {isAdmin ? (
          children
        ) : (
          <AuthProvider>
            <StoreProvider>
              <SiteHeader />
              <main className="flex-1 pb-20 lg:pb-0">{children}</main>
              <SiteFooter />
              <MobileBottomNav />
            </StoreProvider>
          </AuthProvider>
        )}
        <ServiceWorkerRegister />
        <WebMcpRegister />
      </body>
    </html>
  );
}
