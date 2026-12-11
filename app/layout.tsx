import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: {
    default: "Winlator Community — Windows-игры на Android",
    template: "%s — Winlator Community",
  },
  description:
    "Совместимость Windows-игр в Winlator, отчёты о производительности, конфигурации, сравнение устройств и сообщество Android-гейминга.",
  applicationName: "Winlator Community",
  keywords: [
    "Winlator",
    "Windows games on Android",
    "эмуляция Windows",
    "FPS",
    "совместимость игр",
    "конфигурации Winlator",
  ],
  openGraph: {
    title: "Winlator Community — Windows-игры на Android",
    description:
      "Совместимость, отчёты, конфигурации и сравнение устройств для Windows-игр в Winlator.",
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
