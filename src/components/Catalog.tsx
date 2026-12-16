"use client";

import { useMemo, useState } from "react";
import { products, CATEGORIES, Category, Product } from "@/data/products";
import ProductCard from "./ProductCard";
import { CategoryIcon } from "./art";

const PRICE_RANGES = [
  { label: "До 500 ₽", min: 0, max: 500 },
  { label: "500–5 000 ₽", min: 500, max: 5000 },
  { label: "5 000–20 000 ₽", min: 5000, max: 20000 },
  { label: "20 000+ ₽", min: 20000, max: Infinity },
];

type Sort = "popular" | "cheap" | "expensive";

export default function Catalog({ initialCat, hideCats }: { initialCat?: Category; hideCats?: boolean }) {
  const [cat, setCat] = useState<Category | "Все">(initialCat ?? "Все");
  const [query, setQuery] = useState("");
  const [priceIdx, setPriceIdx] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>("popular");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list: Product[] = products;
    if (cat !== "Все") list = list.filter((p) => p.category === cat);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.specs.some((s) => s.toLowerCase().includes(q)) ||
          (p.brand ?? "").toLowerCase().includes(q),
      );
    }
    if (priceIdx !== null) {
      const r = PRICE_RANGES[priceIdx];
      list = list.filter((p) => p.price >= r.min && p.price <= r.max);
    }
    const sorted = [...list];
    if (sort === "cheap") sorted.sort((a, b) => a.price - b.price);
    if (sort === "expensive") sorted.sort((a, b) => b.price - a.price);
    if (sort === "popular")
      sorted.sort((a, b) => Number(b.badge === "Хит") - Number(a.badge === "Хит"));
    return sorted;
  }, [cat, query, priceIdx, sort]);

  return (
    <div>
      {/* Категории — пилюли */}
      {!hideCats && (
      <div className="flex flex-wrap gap-2">
        {(["Все", ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] font-medium tracking-wide border transition-all duration-300 ${
              cat === c
                ? "bg-ink text-paper border-ink"
                : "bg-surface text-inksoft border-ink/15 hover:border-ink/40 hover:text-ink"
            }`}
          >
            {c !== "Все" && <CategoryIcon category={c} className="w-4 h-4" />}
            {c}
          </button>
        ))}
      </div>
      )}

      {/* Панель */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" /><path strokeLinecap="round" d="M21 21l-4.3-4.3" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск: кирпич М150, газобетон, цемент…"
            aria-label="Поиск по каталогу"
            className="w-full pl-11 pr-4 py-3.5 rounded-full border border-ink/15 bg-surface text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Сортировка"
              className="appearance-none w-full sm:w-auto pl-5 pr-10 py-3.5 rounded-full border border-ink/15 bg-surface text-sm font-medium focus:outline-none focus:border-accent cursor-pointer"
            >
              <option value="popular">Сначала хиты</option>
              <option value="cheap">Сначала дешевле</option>
              <option value="expensive">Сначала дороже</option>
            </select>
            <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-inksoft pointer-events-none" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-5 py-3.5 rounded-full text-sm font-medium border transition ${
              showFilters ? "bg-ink text-paper border-ink" : "bg-surface text-inksoft border-ink/15 hover:border-ink/40"
            }`}
          >
            Цена
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mt-4 p-5 rounded-2xl bg-surface border border-ink/10 animate-[fadeIn_.2s_ease]">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-muted mb-3">Цена, ₽/ед.</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setPriceIdx(null)}
              className={`px-4 py-2 rounded-full text-sm border transition ${priceIdx === null ? "bg-accent text-paper border-accent" : "bg-paper text-inksoft border-ink/15 hover:border-ink/40"}`}
            >
              Любая
            </button>
            {PRICE_RANGES.map((r, i) => (
              <button
                key={r.label}
                onClick={() => setPriceIdx(i)}
                className={`px-4 py-2 rounded-full text-sm border transition ${priceIdx === i ? "bg-accent text-paper border-accent" : "bg-paper text-inksoft border-ink/15 hover:border-ink/40"}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-muted">
          Найдено: <span className="font-semibold text-ink tabular-nums">{filtered.length}</span>
        </p>
        {(cat !== (initialCat ?? "Все") || query || priceIdx !== null) && (
          <button
            onClick={() => { setCat(initialCat ?? "Все"); setQuery(""); setPriceIdx(null); }}
            className="text-sm text-accent font-medium link-line"
          >
            Сбросить фильтры
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-ink/15 rounded-3xl mt-4">
          <p className="font-display text-2xl">Ничего не нашлось</p>
          <p className="mt-2 text-sm text-inksoft">Попробуйте изменить запрос или фильтры</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((p, i) => (
            <div key={p.id} className="animate-[fadeInUp_.5s_ease_both]" style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
