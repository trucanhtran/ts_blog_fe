// import next
import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";

// import component
import { Providers } from "@/components/providers/Providers";

// import styles
import "@/app/globals.css";

// import theme
import { colors } from "@/theme/tokens";

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
});

const APP_NAME = "TS — Today Story";
const APP_DESCRIPTION = "Chia sẻ trải nghiệm thật mỗi ngày: du lịch, ẩm thực, làm đẹp, nhà cửa…";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover" as const,
  themeColor: colors.brand,
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://ts-blog.com"),
  title: {
    default: APP_NAME,
    template: "%s · TS",
  },
  description: APP_DESCRIPTION,
  twitter: {
    card: "summary_large_image",
    title: APP_NAME,
    description: APP_DESCRIPTION,
    images: ["/images/twitter-card.png"],
  },
  openGraph: {
    type: "website",
    url: "https://ts-blog.com",
    title: APP_NAME,
    description: APP_DESCRIPTION,
    images: ["/images/open-graph.png"],
  },
  alternates: {
    canonical: "https://ts-blog.com",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
  formatDetection: {
    email: false,
  },
  authors: [{ name: "Today Story", url: "https://ts-blog.com" }],
  creator: "Today Story",
  publisher: "Today Story",
  category: "social",
  keywords: ["Today Story", "TS", "chia sẻ trải nghiệm", "du lịch", "ẩm thực", "làm đẹp"],
  applicationName: "TS",
  appleWebApp: {
    title: "TS",
    statusBarStyle: "black-translucent",
  },
};

const RootLayout = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={beVietnamPro.variable}>
      <body className="min-h-screen">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
};

export default RootLayout;
