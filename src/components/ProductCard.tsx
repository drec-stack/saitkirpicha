"use client";

import { useState } from "react";
import { Product } from "@/data/products";
import { useCart } from "@/lib/cart";
import { BrickPattern, CategoryIcon } from "./art";

const badgeStyle: Record<string, string> = {
  "Хит": "bg-ink text-paper",
  "Новинка": "bg-accent text-paper",
  "Акция": "bg-gold text-paper",
};

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    add(product.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="card-lift group flex flex-col bg-surface border border-ink/10 rounded-2xl overflow-hidden">
      {/* Визуал: фото товара или паттерн кладки + иконка категории */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#efe9e0]">
        {product.photo ? (
          <>
            <img
              src={product.photo}
              alt={product.name}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
          </>
        ) : (
          <>
            <BrickPattern category={product.category} className="absolute inset-0 w-full h-full" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="w-14 h-14 rounded-full bg-paper/80 backdrop-blur border border-ink/10 text-ink grid place-items-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                <CategoryIcon category={product.category} className="w-6 h-6" />
              </span>
            </div>
          </>
        )}
        {product.badge && (
          <span className={`absolute top-3.5 left-3.5 text-[10px] font-semibold tracking-[0.14em] uppercase px-3 py-1.5 rounded-full ${badgeStyle[product.badge]}`}>
            {product.badge}
          </span>
        )}
        <span className={`absolute bottom-3.5 left-3.5 text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1 rounded-md ${product.photo ? "text-paper/90 bg-ink/40 backdrop-blur" : "text-ink/60 bg-paper/70 backdrop-blur"}`}>
          {product.category}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display text-[17px] font-medium leading-snug line-clamp-2 min-h-[46px]">
          {product.name}
        </h3>
        {product.brand && (
          <p className="mt-1.5 text-[11px] tracking-[0.06em] uppercase text-muted truncate">{product.brand}</p>
        )}

        <div className="flex flex-wrap gap-1.5 mt-3">
          {product.specs.slice(0, 3).map((s) => (
            <span key={s} className="text-[11px] text-inksoft bg-paper border border-ink/10 px-2 py-1 rounded-md">
              {s}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-semibold tabular-nums tracking-tight">
              {product.price.toLocaleString("ru-RU")} ₽
            </span>
            <span className="text-xs text-muted">/ {product.unit}</span>
          </div>
          {product.pricePerPallet && product.perPallet && (
            <p className="mt-1 text-xs text-muted tabular-nums">
              {product.pricePerPallet.toLocaleString("ru-RU")} ₽ / поддон · {product.perPallet} шт
            </p>
          )}
          <button
            onClick={onAdd}
            aria-live="polite"
            className={`mt-4 w-full py-3 rounded-full text-[13px] font-semibold tracking-wide transition-all duration-200 active:scale-[0.97] ${
              added ? "bg-emerald-700 text-white" : "bg-ink text-paper hover:bg-accent"
            }`}
          >
            {added ? "Добавлено" : "В корзину"}
          </button>
        </div>
      </div>
    </div>
  );
}
