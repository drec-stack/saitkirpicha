"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { houses } from "@/data/houses";
import { estimateHouse, fmtRub } from "@/lib/estimate";
import { useCart } from "@/lib/cart";
import Reveal from "@/components/Reveal";
import { HouseArt } from "@/components/art";

function CalculatorInner() {
  const params = useSearchParams();
  const { add } = useCart();
  const [houseId, setHouseId] = useState(params.get("house") ?? houses[0].id);
  const house = houses.find((h) => h.id === houseId) ?? houses[0];
  const [addedAll, setAddedAll] = useState(false);

  const est = useMemo(() => estimateHouse(house), [house]);
  const materialsTotal = est.lines.reduce((s, l) => s + l.qty * l.product.price, 0);

  const addAll = () => {
    for (const l of est.lines) add(l.product.id, Math.ceil(l.qty));
    setAddedAll(true);
    setTimeout(() => setAddedAll(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Reveal>
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Калькулятор</p>
        <h1 className="font-display mt-4 text-5xl sm:text-6xl font-medium leading-tight">
          Смета материалов <em>за минуту</em>
        </h1>
        <p className="mt-4 text-inksoft max-w-2xl leading-relaxed">
          Выберите проект дома — получите список материалов с количеством и ценами от заводов.
          Кирпич считается в штуках, поддонах и машинах.
        </p>
      </Reveal>

      <div className="mt-12 grid lg:grid-cols-5 gap-8 items-start">
        {/* Выбор проекта */}
        <Reveal className="lg:col-span-2">
          <div className="bg-surface rounded-3xl border border-ink/10 p-6 lg:sticky lg:top-28">
            <h2 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-muted mb-5">Шаг 1 · Проект</h2>
            <div className="space-y-3">
              {houses.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setHouseId(h.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 ${
                    h.id === houseId
                      ? "border-accent bg-accent-soft/60"
                      : "border-ink/10 hover:border-ink/35 bg-paper"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 shrink-0">
                      <HouseArt className={`w-full h-auto ${h.id === houseId ? "text-accent" : "text-ink/50"}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline">
                        <span className="font-display font-medium">{h.name}</span>
                        <span className="text-xs font-semibold text-muted tabular-nums">{h.area} м²</span>
                      </div>
                      <p className="text-xs text-muted mt-0.5">{h.walls}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-ink/10 grid grid-cols-2 gap-px bg-ink/10 rounded-xl overflow-hidden">
              {[
                ["Площадь", `${house.area} м²`],
                ["Периметр", `${house.perimeter} м`],
                ["Кровля", `${house.roofArea} м²`],
                ["Бетон", `${house.concreteM3} м³`],
              ].map(([k, v]) => (
                <div key={k} className="bg-surface px-4 py-3">
                  <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-muted">{k}</p>
                  <p className="font-display text-lg font-medium mt-0.5 tabular-nums">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Смета */}
        <Reveal delay={100} className="lg:col-span-3">
          <div className="bg-surface rounded-3xl border border-ink/10 overflow-hidden">
            <div className="p-6 sm:p-8 border-b border-ink/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-muted">Шаг 2 · Смета</h2>
                <p className="font-display text-2xl font-medium mt-1">{house.name}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-muted">материалы</p>
                <p className="font-display text-3xl font-semibold text-accent tabular-nums">{fmtRub(materialsTotal)}</p>
              </div>
            </div>

            {house.walls.includes("Кирпич") && est.brickQty > 0 && (
              <div className="mx-6 sm:mx-8 mt-6 p-6 rounded-2xl bg-ink text-paper">
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-paper/50">Кирпич на дом</p>
                <div className="mt-4 grid grid-cols-3 gap-4">
                  <div>
                    <p className="font-display text-2xl sm:text-3xl font-medium tabular-nums">{est.brickQty.toLocaleString("ru-RU")}</p>
                    <p className="text-[11px] text-paper/50 mt-1">штук</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl sm:text-3xl font-medium tabular-nums">{est.pallets}</p>
                    <p className="text-[11px] text-paper/50 mt-1">поддонов · 480 шт</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl sm:text-3xl font-medium text-accent tabular-nums">{est.trucks}</p>
                    <p className="text-[11px] text-paper/50 mt-1">машин · 20 подд.</p>
                  </div>
                </div>
              </div>
            )}

            <ul className="divide-y divide-ink/10">
              {est.lines.map((l) => (
                <li key={l.product.id} className="px-6 sm:px-8 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{l.product.name}</p>
                    <p className="text-xs text-muted mt-0.5">{l.note} · {l.product.unit}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-sm tabular-nums whitespace-nowrap">
                      {Math.ceil(l.qty).toLocaleString("ru-RU")} {l.product.unit}
                    </p>
                    <p className="text-xs text-muted tabular-nums">{fmtRub(l.qty * l.product.price)}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="p-6 sm:p-8 bg-paper border-t border-ink/10 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-inksoft">Доставка (до 60 км)</span>
                <span className="font-medium tabular-nums">от 8 000 ₽/машина</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-inksoft">Разгрузка манипулятором</span>
                <span className="font-medium tabular-nums">3 500 ₽/час</span>
              </div>
              <div className="flex justify-between items-baseline pt-4 border-t border-ink/10">
                <span className="font-semibold">Материалы + доставка</span>
                <span className="font-display text-2xl font-semibold text-accent tabular-nums">
                  {fmtRub(materialsTotal + est.trucks * 8000)}
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Работы под ключ по этому проекту: ~{house.priceKey.toLocaleString("ru-RU")} млн ₽ — материалы уже включены.
              </p>
              <button
                onClick={addAll}
                className={`w-full mt-3 py-4 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 active:scale-[0.99] ${
                  addedAll ? "bg-emerald-700 text-white" : "lift bg-ink text-paper hover:bg-accent"
                }`}
              >
                {addedAll ? "Всё добавлено в корзину" : "Добавить все материалы в корзину"}
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export default function CalculatorPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-6 py-24 text-center text-muted">Загрузка калькулятора…</div>}>
      <CalculatorInner />
    </Suspense>
  );
}
