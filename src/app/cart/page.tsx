"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { getProduct } from "@/data/products";
import { fmtRub } from "@/lib/estimate";
import Reveal from "@/components/Reveal";
import { BrickPattern } from "@/components/art";

const DELIVERY = 8000;

export default function CartPage() {
  const { items, setQty, remove, clear, total } = useCart();

  const rows = items
    .map((i) => ({ ...i, product: getProduct(i.productId) }))
    .filter((r) => r.product);

  if (rows.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <Reveal>
          <div className="mx-auto w-24 h-24 rounded-2xl bg-paper border border-ink/10 grid place-items-center mb-8">
            <svg className="w-10 h-10 text-ink/40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 4.6a1 1 0 00.9 1.4H19M9 22a1 1 0 100-2 1 1 0 000 2zm9 0a1 1 0 100-2 1 1 0 000 2z" />
            </svg>
          </div>
          <h1 className="font-display text-5xl font-medium">Корзина пуста</h1>
          <p className="mt-3 text-inksoft">Добавьте материалы из каталога или посчитайте смету для дома.</p>
          <div className="mt-8 flex justify-center gap-4 flex-wrap">
            <Link href="/catalog" className="px-7 py-4 bg-ink text-paper text-sm font-semibold lift rounded-full hover:bg-accent">
              В каталог
            </Link>
            <Link href="/calculator" className="px-7 py-4 border border-ink/20 text-sm font-semibold rounded-full hover:border-ink transition-colors">
              Калькулятор сметы
            </Link>
          </div>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Reveal>
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Заказ</p>
        <h1 className="font-display mt-4 text-5xl sm:text-6xl font-medium">Корзина</h1>
        <p className="mt-3 text-inksoft text-sm">
          {rows.length} позиций · наличие и точную доставку подтвердит менеджер после заявки
        </p>
      </Reveal>

      <div className="mt-10 grid lg:grid-cols-3 gap-8 items-start">
        <Reveal className="lg:col-span-2">
          <div className="bg-surface rounded-3xl border border-ink/10 divide-y divide-ink/10 overflow-hidden">
            {rows.map((r) => {
              const p = r.product!;
              return (
                <div key={r.productId} className="p-5 sm:p-6 flex items-center gap-4">
                  <div className="relative w-20 h-14 rounded-lg overflow-hidden border border-ink/10 shrink-0">
                    <BrickPattern category={p.category} className="absolute inset-0 w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{p.name}</p>
                    <p className="text-xs text-muted mt-0.5 tabular-nums">
                      {p.price.toLocaleString("ru-RU")} ₽/{p.unit}
                    </p>
                  </div>
                  <div className="flex items-center rounded-full border border-ink/15 overflow-hidden">
                    <button
                      onClick={() => setQty(r.productId, r.qty - 1)}
                      className="px-3.5 py-2 hover:bg-paper font-semibold transition-colors"
                      aria-label="Уменьшить"
                    >
                      −
                    </button>
                    <span className="px-1 min-w-9 text-center text-sm font-semibold tabular-nums">{r.qty}</span>
                    <button
                      onClick={() => setQty(r.productId, r.qty + 1)}
                      className="px-3.5 py-2 hover:bg-paper font-semibold transition-colors"
                      aria-label="Увеличить"
                    >
                      +
                    </button>
                  </div>
                  <p className="w-28 text-right font-semibold tabular-nums">{fmtRub(r.qty * p.price)}</p>
                  <button
                    onClick={() => remove(r.productId)}
                    className="p-2 text-muted hover:text-accent transition-colors"
                    aria-label="Удалить"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="bg-ink text-paper rounded-3xl p-7 lg:sticky lg:top-28">
            <h2 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-paper/50">Итого</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-paper/60">Товары</span>
                <span className="font-medium tabular-nums">{fmtRub(total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-paper/60">Доставка (предв.)</span>
                <span className="font-medium tabular-nums">{fmtRub(DELIVERY)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-4 border-t border-paper/15">
                <span className="font-semibold">Всего</span>
                <span className="font-display text-3xl font-semibold text-accent tabular-nums">
                  {fmtRub(total + DELIVERY)}
                </span>
              </div>
            </div>
            <button className="mt-6 w-full py-4 rounded-full bg-paper text-ink text-sm font-semibold tracking-wide lift hover:bg-accent hover:text-paper">
              Оформить заказ
            </button>
            <p className="mt-3 text-[11px] text-paper/60 text-center leading-relaxed">
              Менеджер свяжется для подтверждения наличия, точной доставки и счёта
            </p>
            <button
              onClick={clear}
              className="mt-4 w-full text-xs text-paper/60 hover:text-paper transition-colors"
            >
              Очистить корзину
            </button>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
