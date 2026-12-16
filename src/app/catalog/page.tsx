"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Catalog from "@/components/Catalog";
import { Category } from "@/data/products";

const VALID = ["Кирпич", "Блоки", "Сыпучие материалы", "Кровля", "Арматура и металл", "Отделка", "Инструмент"];

function CatalogInner() {
  const params = useSearchParams();
  const cat = params.get("cat");
  const initialCat = cat && VALID.includes(cat) ? (cat as Category) : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Каталог</p>
      <h1 className="font-display mt-4 text-5xl sm:text-6xl font-medium leading-tight">
        Стройматериалы <em>от заводов</em>
      </h1>
      <p className="mt-4 text-inksoft max-w-2xl leading-relaxed">
        Кирпич, блоки, сыпучие материалы, кровля и отделка. Цены напрямую от заводов-партнёров
        Татарстана. Доставка по Казани и до 60 км от города.
      </p>
      <div className="mt-10">
        <Catalog initialCat={initialCat} />
      </div>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-6 py-24 text-center text-muted">Загрузка каталога…</div>}>
      <CatalogInner />
    </Suspense>
  );
}
