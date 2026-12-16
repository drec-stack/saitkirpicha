"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { IconBrick } from "@/components/art";

const nav = [
  { href: "/projects", label: "Дома" },
  { href: "/catalog", label: "Материалы" },
  { href: "/bricks", label: "Кирпич" },
  { href: "/calculator", label: "Смета" },
  { href: "/configure", label: "Конфигуратор" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { count, total } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-paper/90 backdrop-blur-md border-b transition-shadow duration-300 ${
        scrolled ? "border-ink/15 shadow-[0_8px_30px_-12px_rgba(28,26,23,0.25)]" : "border-ink/10"
      }`}
    >
      {/* Верхняя строка */}
      <div className="hidden md:block border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between text-[11px] tracking-[0.14em] uppercase text-inksoft">
          <span>Казань · Татарстан · доставка до 60 км</span>
          <span className="flex gap-6">
            <a href="tel:+78432000000" className="hover:text-ink transition-colors">+7 (843) 200-00-00</a>
            <a href="mailto:zakaz@kirpich-stroyka.ru" className="hover:text-ink transition-colors">zakaz@kirpich-stroyka.ru</a>
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-[72px]">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="w-10 h-10 rounded-md bg-ink text-paper grid place-items-center group-hover:bg-accent transition-colors duration-300">
              <IconBrick className="w-5 h-5" />
            </span>
            <span className="font-display text-[22px] font-semibold leading-none">
              Кирпич<em className="text-accent">&amp;</em>Стройка
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {nav.map((n) => {
              const active = pathname === n.href || pathname.startsWith(n.href + "/");
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`link-line text-[13px] font-medium tracking-[0.08em] uppercase transition-colors ${
                    active ? "text-accent" : "text-inksoft hover:text-ink"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="relative flex items-center gap-2.5 px-5 py-2.5 lift rounded-full bg-ink text-paper text-[13px] font-semibold tracking-wide hover:bg-accent"
            >
              Корзина
              {count > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-accent text-paper text-[11px] font-bold grid place-items-center">
                  {count > 99 ? "99" : count}
                </span>
              )}
            </Link>
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 -mr-2 text-ink active:scale-95 transition-transform"
              aria-label="Меню"
              aria-expanded={open}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                {open ? <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-ink/10 bg-paper px-6 py-4 space-y-1 animate-[fadeIn_.2s_ease]">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className="block px-2 py-3 text-sm font-medium tracking-wide uppercase text-inksoft hover:text-ink border-b border-ink/5 last:border-0"
            >
              {n.label}
            </Link>
          ))}
          {count > 0 && (
            <p className="px-2 pt-3 text-xs text-muted">
              В корзине: {count} позиций · ~{total.toLocaleString("ru-RU")} ₽
            </p>
          )}
        </nav>
      )}
    </header>
  );
}
