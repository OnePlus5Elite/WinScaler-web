import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LiquidFX } from "@/components/liquid-fx";
import { LiquidGlassMount } from "@/components/liquid-glass-mount";

const displayFont = localFont({
  src: [
    { path: "./fonts/d_din_pro_regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/d_din_pro_medium.otf", weight: "500", style: "normal" },
    { path: "./fonts/d_din_pro_bold.otf", weight: "700", style: "normal" },
    { path: "./fonts/d_din_pro_extrabold.otf", weight: "800", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});

const bodyFont = localFont({
  src: [{ path: "./fonts/misans_vf.ttf", style: "normal" }],
  variable: "--font-body",
  display: "swap",
});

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
  themeColor: "#0b0f12",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <div id="wall" aria-hidden="true" />
        <div className="site-shell">
          <Providers>
            <LiquidGlassMount />
            <LiquidFX />
            <SiteHeader />
            <main className="site-main">{children}</main>
            <SiteFooter />
          </Providers>
        </div>
      </body>
    </html>
  );
}
