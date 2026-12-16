import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./fonts-local.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Кирпич & Стройка — материалы и дома под ключ в Казани",
  description:
    "Кирпич, стройматериалы и строительство домов ~120 м² под ключ. Один заказ — одна смета — один договор.",
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf8f4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        {/* Шрифты самохостятся в /public/fonts (woff2, кириллица) — сайт работает офлайн.
            При сбое загрузки сработают системные фолбэки из CSS. */}
        {/* Фолбэк-иконки для iOS/Android */}
        <link rel="apple-touch-icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='20' fill='%231c1a17'/%3E%3Ctext x='50' y='68' font-size='52' text-anchor='middle' fill='%23faf8f4' font-family='serif'%3EК%3C/text%3E%3C/svg%3E" />
      </head>
      <body>
        <CartProvider>
          <Header />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
