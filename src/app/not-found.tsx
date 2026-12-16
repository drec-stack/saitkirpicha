import Link from "next/link";
import { BrickPattern, HouseArt } from "@/components/art";

export const metadata = { title: "404 — Страница не найдена" };

export default function NotFound() {
  return (
    <div className="relative min-h-[80vh] flex items-center overflow-hidden">
      {/* Фоновая кладка */}
      <div className="absolute inset-0 opacity-[0.08]">
        <BrickPattern category="Кирпич" className="w-full h-full" />
      </div>
      <div className="absolute -left-32 top-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-accent/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Ошибка 404</p>
            <h1 className="font-display mt-5 text-6xl sm:text-8xl font-medium leading-none">
              Стена <em>без</em> дома
            </h1>
            <p className="mt-6 text-inksoft text-lg leading-relaxed max-w-md">
              Похоже, этой страницы нет — как кирпича без раствора.
              Возможно, адрес изменился или была опечатка в ссылке.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-3 px-7 py-4 bg-ink text-paper text-sm font-semibold tracking-wide rounded-full hover:bg-accent transition-colors duration-300"
              >
                На главную
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </Link>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-3 px-7 py-4 border border-ink/20 text-sm font-semibold rounded-full hover:border-ink transition-colors"
              >
                Каталог материалов
              </Link>
            </div>
          </div>

          {/* Иллюстрация: дом без стены */}
          <div className="hidden lg:flex justify-center">
            <div className="relative w-full max-w-md">
              <div className="absolute inset-0 dot-tex opacity-50 rounded-3xl" />
              <div className="relative bg-surface border border-ink/10 rounded-3xl p-10 shadow-[0_40px_80px_-40px_rgba(28,26,23,0.4)]">
                <HouseArt className="w-full h-auto text-ink/70" />
                <div className="mt-6 pt-5 border-t border-ink/10 flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-muted">Код</p>
                  <p className="font-display text-4xl font-medium text-accent">404</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
