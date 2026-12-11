import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: {
    default: "GameBench — сообщество Android-гейминга",
    template: "%s — GameBench",
  },
  description:
    "Совместимость игр, реальные отчёты WinScaler, пресеты, сравнение устройств и сообщество Android-гейминга.",
  applicationName: "GameBench",
  keywords: [
    "WinScaler",
    "Android gaming",
    "эмуляция Windows",
    "FPS",
    "совместимость игр",
    "пресеты",
  ],
  openGraph: {
    title: "GameBench — сообщество Android-гейминга",
    description:
      "Совместимость, отчёты, пресеты и сравнение устройств для Windows-игр на Android.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080705",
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
