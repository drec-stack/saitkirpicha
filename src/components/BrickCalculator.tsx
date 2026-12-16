"use client";

import { useMemo, useState } from "react";
import { products } from "@/data/products";

const BRICK_TYPES = [
  "рядовой полнотелый М150",
  "рядовой пустотелый М150",
  "облицовочный красный",
  "облицовочный коричневый «Клинкер»",
  "ручной формовки",
];

const WALL_TYPES = [
  { label: "В полкирпича · 120 мм", t: 0.12 },
  { label: "В один кирпич · 250 мм", t: 0.25 },
  { label: "В полтора кирпича · 380 мм", t: 0.38 },
  { label: "В два кирпича · 510 мм", t: 0.51 },
];

const BRICKS_PER_M3 = 400; // 1НФ с учётом швов
const TRUCK_PALLETS = 20;

function findBrick(match: string) {
  return products.find((p) => p.category === "Кирпич" && p.name.includes(match));
}

export default function BrickCalculator() {
  const [perimeter, setPerimeter] = useState(44);
  const [height, setHeight] = useState(3);
  const [wallIdx, setWallIdx] = useState(1);
  const [typeIdx, setTypeIdx] = useState(0);
  const [reserve, setReserve] = useState(5);

  const brick = BRICK_TYPES.map((m) => findBrick(m)).filter(Boolean);
  const product = brick[typeIdx] ?? brick[0];
  const perPallet = product?.perPallet ?? 480;

  const calc = useMemo(() => {
    if (!product) return null;
    const thickness = WALL_TYPES[wallIdx].t;
    const wallVolume = perimeter * height * thickness;
    const qty = Math.ceil(wallVolume * BRICKS_PER_M3 * (1 + reserve / 100));
    const pallets = Math.ceil(qty / perPallet);
    const trucks = Math.ceil(pallets / TRUCK_PALLETS);
    const cost = qty * product.price;
    return { wallVolume, qty, pallets, trucks, cost };
  }, [product, perimeter, height, wallIdx, reserve, perPallet]);

  const inputCls =
    "w-full rounded-xl border border-ink/10 bg-paper px-4 py-3 text-sm font-medium tabular-nums outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition";

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      {/* Ввод */}
      <div className="bg-surface rounded-3xl border border-ink/10 p-6 sm:p-8">
        <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-muted">Параметры дома</h3>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-inksoft">Периметр, м</span>
            <input
              type="number" min={8} max={120} step={1}
              value={perimeter}
              onChange={(e) => setPerimeter(Math.max(1, +e.target.value || 0))}
              className={`mt-1.5 ${inputCls}`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-inksoft">Высота стен, м</span>
            <input
              type="number" min={2.4} max={6} step={0.1}
              value={height}
              onChange={(e) => setHeight(Math.max(1, +e.target.value || 0))}
              className={`mt-1.5 ${inputCls}`}
            />
          </label>
        </div>

        <div className="mt-5">
          <span className="text-xs font-semibold text-inksoft">Толщина кладки</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {WALL_TYPES.map((w, i) => (
              <button
                key={w.label}
                onClick={() => setWallIdx(i)}
                className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all duration-200 ${
                  wallIdx === i
                    ? "border-accent bg-accent-soft/60 text-accent"
                    : "border-ink/10 hover:border-ink/35 bg-paper text-inksoft"
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <span className="text-xs font-semibold text-inksoft">Вид кирпича</span>
          <select
            value={typeIdx}
            onChange={(e) => setTypeIdx(+e.target.value)}
            className={`mt-1.5 ${inputCls} appearance-none`}
          >
            {BRICK_TYPES.map((t, i) => (
              <option key={t} value={i}>{t}</option>
            ))}
          </select>
          {product && (
            <p className="mt-1.5 text-xs text-muted tabular-nums">
              {product.price.toLocaleString("ru-RU")} ₽/шт · {perPallet} шт на поддоне
            </p>
          )}
        </div>

        <div className="mt-5">
          <div className="flex justify-between items-baseline">
            <span className="text-xs font-semibold text-inksoft">Запас на брак и подрезку</span>
            <span className="text-sm font-semibold text-accent tabular-nums">{reserve}%</span>
          </div>
          <input
            type="range" min={0} max={15} step={1}
            value={reserve}
            onChange={(e) => setReserve(+e.target.value)}
            className="mt-3 w-full accent-accent"
          />
        </div>
      </div>

      {/* Результат */}
      <div className="bg-ink text-paper rounded-3xl p-6 sm:p-8 lg:sticky lg:top-28">
        <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-paper/50">Нужно кирпича</p>
        {calc && product && (
          <>
            <p className="mt-4 font-display text-4xl sm:text-5xl font-medium tabular-nums">
              {calc.qty.toLocaleString("ru-RU")}
              <span className="text-xl text-paper/60 ml-2">шт</span>
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div>
                <p className="font-display text-2xl font-medium tabular-nums">{calc.pallets}</p>
                <p className="text-[11px] text-paper/50 mt-1">поддонов · {perPallet} шт</p>
              </div>
              <div>
                <p className="font-display text-2xl font-medium tabular-nums">{calc.trucks}</p>
                <p className="text-[11px] text-paper/50 mt-1">машин · {TRUCK_PALLETS} подд.</p>
              </div>
              <div>
                <p className="font-display text-2xl font-medium text-accent tabular-nums">
                  {(calc.cost / 1000).toFixed(0)}k
                </p>
                <p className="text-[11px] text-paper/50 mt-1">тыс. ₽ за кирпич</p>
              </div>
            </div>
            <div className="mt-6 pt-5 border-t border-paper/15 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-paper/60">Объём кладки</span>
                <span className="tabular-nums">{calc.wallVolume.toFixed(1)} м³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-paper/60">Расход</span>
                <span className="tabular-nums">{(calc.qty / calc.wallVolume).toFixed(0)} шт/м³</span>
              </div>
              <div className="flex justify-between items-baseline pt-2">
                <span className="text-paper/60">Сумма за кирпич</span>
                <span className="font-display text-xl font-semibold text-accent tabular-nums">
                  {calc.cost.toLocaleString("ru-RU")} ₽
                </span>
              </div>
            </div>
            <p className="mt-5 text-xs text-paper/50 leading-relaxed">
              Расчёт по норме ~400 шт/м³ для кирпича 1НФ с учётом раствора.
              Цены — розничные с НДС, доставка рассчитывается отдельно.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
