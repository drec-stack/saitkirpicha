import Catalog from "@/components/Catalog";
import BrickCalculator from "@/components/BrickCalculator";
import Reveal from "@/components/Reveal";
import { products } from "@/data/products";
import { BrickPattern } from "@/components/art";

export const metadata = { title: "Кирпич — купить в Казани, цены за штуку и поддон" };

export default function BricksPage() {
  const bricks = products.filter((p) => p.category === "Кирпич");
  const brands = [...new Set(bricks.map((b) => b.brand).filter(Boolean))] as string[];
  const avgPrice = Math.round(bricks.reduce((s, b) => s + b.price, 0) / bricks.length);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-ink text-paper overflow-hidden">
        <div className="absolute inset-0 opacity-[0.13]">
          <BrickPattern category="Кирпич" className="w-full h-full" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <Reveal>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-paper/50">Специализация</p>
            <h1 className="font-display mt-4 text-4xl sm:text-6xl font-medium leading-[1.05]">
              Кирпич от <em className="text-accent">заводов Татарстана</em>
            </h1>
            <p className="mt-6 text-paper/60 text-lg max-w-2xl leading-relaxed">
              Рядовой, лицевой, пустотелый и декоративный. {bricks.length} позиций в каталоге —
              цена за штуку и за поддон, доставка машиной на 18–22 поддона.
            </p>
          </Reveal>

          <Reveal delay={150}>
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-t border-paper/15">
              {[
                { v: `${bricks.length}`, l: "видов кирпича" },
                { v: `${avgPrice} ₽`, l: "средняя цена за шт" },
                { v: `${brands.length}`, l: "заводов-партнёров" },
                { v: "18–22", l: "поддона в машине" },
              ].map((s) => (
                <div key={s.l} className="pt-6 pr-6 border-r border-paper/10 last:border-0">
                  <p className="font-display text-3xl sm:text-4xl font-medium tabular-nums">{s.v}</p>
                  <p className="mt-1 text-[11px] font-semibold tracking-[0.16em] uppercase text-paper/60">{s.l}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Как выбрать */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Гид</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl font-medium">Какой кирпич выбрать</h2>
        </Reveal>

        <div className="mt-10 grid md:grid-cols-3 gap-px bg-ink/10 border border-ink/10 rounded-2xl overflow-hidden">
          {[
            {
              n: "01",
              t: "Рядовой полнотелый",
              d: "Фундаменты, цоколи, несущие стены, печи и камины. Марки М125–М200, морозостойкость F50–F100.",
              price: "от 16,2 ₽/шт",
            },
            {
              n: "02",
              t: "Рядовой пустотелый",
              d: "Стены и перегородки малоэтажных домов. Легче и дешевле полнотелого, лучше держит тепло.",
              price: "от 15,8 ₽/шт",
            },
            {
              n: "03",
              t: "Облицовочный",
              d: "Фасады, заборы и декор: гладкий, фасонный, клинкер, ручная формовка. Водопоглощение и внешний вид — главное.",
              price: "от 26,5 ₽/шт",
            },
          ].map((c, i) => (
            <Reveal key={c.n} delay={i * 90} className="bg-surface">
              <div className="p-8 h-full flex flex-col">
                <span className="font-display text-5xl font-light text-ink/15">{c.n}</span>
                <h3 className="font-display mt-5 text-2xl font-medium">{c.t}</h3>
                <p className="mt-3 text-sm text-inksoft leading-relaxed flex-1">{c.d}</p>
                <p className="mt-6 text-sm font-semibold text-accent tabular-nums">{c.price}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Калькулятор кирпича */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 border-t border-ink/10">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Расчёт</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl font-medium">
            Калькулятор кирпича <em>на дом</em>
          </h2>
          <p className="mt-3 text-inksoft max-w-2xl leading-relaxed">
            Периметр, высота и толщина кладки — получите количество в штуках, поддонах и машинах
            с ценой по выбранному виду кирпича.
          </p>
        </Reveal>
        <Reveal delay={100} className="mt-10">
          <BrickCalculator />
        </Reveal>
      </section>

      {/* Каталог кирпича */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <Catalog initialCat="Кирпич" hideCats />
      </section>
    </div>
  );
}
