import Link from "next/link";
import Reveal from "@/components/Reveal";
import { houses } from "@/data/houses";

export const metadata = { title: "Дома ~120 м² под ключ — проекты и цены" };

export default function ProjectsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Reveal>
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Строительство</p>
        <h1 className="font-display mt-4 text-5xl sm:text-6xl font-medium leading-tight">
          Типовые дома ~120 м² — <em>под ключ</em>
        </h1>
        <p className="mt-4 text-inksoft max-w-2xl leading-relaxed">
          Фиксированная цена в договоре. В смету уже включены все материалы и работы —
          кирпич, блоки, бетон, кровля, инженерия и отделка.
        </p>
      </Reveal>

      <div className="mt-14 space-y-8">
        {houses.map((h, i) => (
          <Reveal key={h.id} delay={i * 80}>
            <article className="card-lift grid lg:grid-cols-2 gap-0 rounded-3xl bg-surface border border-ink/10 overflow-hidden">
              {/* Визуал */}
              <div className="relative bg-ink min-h-[280px] lg:min-h-full overflow-hidden">
                <img
                  src={h.photo}
                  alt={h.name}
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
                {h.popular && (
                  <span className="absolute top-5 left-5 text-[10px] font-semibold tracking-[0.16em] uppercase bg-ink text-paper px-3.5 py-1.5 rounded-full">
                    Хит продаж
                  </span>
                )}
                <span className="absolute bottom-5 left-5 text-[11px] font-semibold tracking-[0.14em] uppercase text-paper/90 bg-ink/45 backdrop-blur px-3 py-1.5 rounded-md">
                  {h.area} м² · 1 этаж · {h.walls}
                </span>
              </div>

              {/* Контент */}
              <div className="p-8 sm:p-10 flex flex-col">
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h2 className="font-display text-3xl font-medium">{h.name}</h2>
                    <p className="mt-1 text-sm text-muted">{h.roof}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-muted">под ключ</p>
                    <p className="font-display text-3xl font-semibold text-accent tabular-nums">
                      {h.priceKey.toLocaleString("ru-RU")} <span className="text-lg">млн ₽</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {h.features.map((f) => (
                    <span key={f} className="text-xs text-inksoft bg-paper border border-ink/10 px-3 py-1.5 rounded-full">
                      {f}
                    </span>
                  ))}
                </div>

                <div className="mt-8 grid grid-cols-3 divide-x divide-ink/10 border-y border-ink/10">
                  {[
                    ["~5–7 мес", "срок стройки"],
                    ["5 лет", "гарантия"],
                    ["1 договор", "на всё"],
                  ].map(([v, l]) => (
                    <div key={l} className="py-4 px-3 text-center first:pl-0">
                      <p className="font-display text-lg font-medium">{v}</p>
                      <p className="mt-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-muted">{l}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-auto pt-8 flex flex-col sm:flex-row gap-3">
                  <Link
                    href={`/calculator?house=${h.id}`}
                    className="flex-1 text-center px-6 py-4 bg-ink text-paper text-sm font-semibold tracking-wide lift rounded-full hover:bg-accent"
                  >
                    Смета материалов
                  </Link>
                  <button className="px-6 py-4 lift rounded-full border border-ink/20 text-sm font-semibold hover:border-ink hover:bg-ink hover:text-paper">
                    Записаться на просмотр
                  </button>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      {/* Материал: тёмный кирпич */}
      <Reveal>
        <div className="mt-20">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Материал</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl font-medium">
            Тёмный кирпич — фасад на десятилетия
          </h2>
          <p className="mt-3 text-inksoft max-w-2xl leading-relaxed">
            Облицовочный и рядовой кирпич М150–М200, клинкер и ручная формовка.
            Морозостойкость F75–F100, цвет не выгорает — дом выглядит дорого через 20 лет.
          </p>
          <div className="mt-8 grid sm:grid-cols-3 gap-4">
            {[
              ["/images/brick_row.jpg", "Ряд домов из тёмного кирпича"],
              ["/images/brick_wall.jpg", "Кладка в полтора кирпича"],
              ["/images/brick_close.jpg", "Фактура облицовочного кирпича"],
            ].map(([src, alt]) => (
              <figure key={src} className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-ink">
                <img
                  src={src}
                  alt={alt}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <figcaption className="absolute bottom-0 inset-x-0 p-4 text-[11px] font-semibold tracking-[0.14em] uppercase text-paper/90 bg-gradient-to-t from-ink/60 to-transparent">
                  {alt}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
