import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: {
    default: "WinScaler — реальные тесты Windows-игр на Android",
    template: "%s — WinScaler",
  },
  description:
    "Реальные отчёты WinScaler: FPS, 1% low, температура, версии компонентов и условия запуска Windows-игр на Android.",
  applicationName: "WinScaler",
  keywords: [
    "WinScaler",
    "Windows games on Android",
    "эмуляция Windows",
    "FPS",
    "1% low",
    "тесты Windows-игр",
  ],
  openGraph: {
    title: "WinScaler — реальные тесты Windows-игр на Android",
    description:
      "Только реальные запуски WinScaler: производительность, стабильность кадра и условия теста.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#070b0d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Providers>
          <SiteHeader />
          <main className="site-main">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
