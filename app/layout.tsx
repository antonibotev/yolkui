import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/toast";
import { SHARE_IMAGE, SITE_URL } from "@/lib/docs-nav";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

// Paper Mono v1.000 (SIL OFL 1.1, app/fonts/PaperMono-OFL.txt), the variable
// woff2 from github.com/paper-design/paper-mono: one 53 KB file, weights 100 to 800.
const paperMono = localFont({
  src: "./fonts/PaperMono-Variable.woff2",
  variable: "--font-paper-mono",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "YolkUI",
  description: "Accessible UI components built on Base UI and Tailwind CSS.",
  // The default for pages without their own share text, such as the playground.
  openGraph: { siteName: "YolkUI", type: "website", locale: "en_US", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", site: "@Sinote", creator: "@Sinote", images: [SHARE_IMAGE] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${paperMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
        {/* Page views without cookies. Only Vercel serves the script it loads, so a build
            anywhere else (the browser tests, a fork) leaves it out instead of logging a 404. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
