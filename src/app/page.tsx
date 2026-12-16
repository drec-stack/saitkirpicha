import Link from "next/link";
import Reveal from "@/components/Reveal";
import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";
import ConstructionScene from "@/components/ConstructionScene";

const hits = products.filter((p) => p.badge === "Хит").slice(0, 4);
const marqueeItems = [
  "Кирпич от заводов Татарстана",
  "Доставка до 60 км",
  "Смета за 1 минуту",
  "Дома ~120 м² под ключ",
  "Один договор на всё",
];

const categories = [
  { name: "Кирпич", desc: "Рядовой, лицевой, декоративный — цена за штуку и поддон", href: "/bricks", count: "11 позиций" },
  { name: "Блоки и газобетон", desc: "D400–D500, керамические блоки", href: "/catalog?cat=Блоки", count: "5 позиций" },
  { name: "Сыпучие материалы", desc: "Цемент, песок, щебень, керамзит", href: "/catalog?cat=Сыпучие материалы", count: "6 позиций" },
  { name: "Кровля", desc: "Металлочерепица, профнастил, черепица", href: "/catalog?cat=Кровля", count: "5 позиций" },
  { name: "Металл и арматура", desc: "Арматура, сетка, профильная труба", href: "/catalog?cat=Арматура и металл", count: "5 позиций" },
  { name: "Отделка", desc: "Штукатурка, шпаклёвка, краска, напольные покрытия", href: "/catalog?cat=Отделка", count: "6 позиций" },
  { name: "Инструмент", desc: "Бетономешалки, перфораторы — продажа и аренда", href: "/catalog?cat=Инструмент", count: "4 позиции" },
];

export default function Home() {
  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="relative border-b border-ink/10 overflow-hidden">
        <div className="absolute inset-0 brick-tex opacity-60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-6 pt-16 sm:pt-24 pb-16 sm:pb-24">
            {/* Левая колонка — текст */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <Reveal>
                <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">
                  Казань · Татарстан · с 2024 года
                </p>
              </Reveal>
              <Reveal delay={80}>
                <h1 className="font-display mt-6 text-[13vw] sm:text-7xl lg:text-[5.6rem] leading-[1.02] font-medium">
                  Один дом.
                  <br />
                  Одна смета.
                  <br />
                  <em className="text-accent">Один договор.</em>
                </h1>
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-7 text-lg text-inksoft leading-relaxed max-w-lg">
                  Кирпич и все материалы для дома ~120 м² — с ценами напрямую от заводов.
                  Посчитайте смету за минуту и решите: купить материалы или заказать стройку под ключ.
                </p>
              </Reveal>
              <Reveal delay={240}>
                <div className="mt-9 flex flex-wrap items-center gap-5">
                  <Link
                    href="/calculator"
                    className="group inline-flex items-center gap-3 px-7 py-4 bg-ink text-paper text-sm font-semibold tracking-wide lift rounded-full hover:bg-accent active:scale-[0.98]"
                  >
                    Рассчитать дом
                    <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                    </svg>
                  </Link>
                  <Link href="/catalog" className="link-line text-sm font-semibold text-ink">
                    Каталог материалов
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Правая колонка — композиция */}
            <div className="lg:col-span-5 relative min-h-[380px] hidden sm:block">
              <Reveal delay={200} className="absolute top-0 right-0 w-[85%]">
                <div className="rounded-2xl bg-white border border-ink/10 shadow-[0_30px_60px_-30px_rgba(23,20,15,0.3)] p-7">
                  <div className="flex items-center justify-between pb-4 border-b border-ink/10">
                    <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-muted">Смета · дом 120 м²</p>
                    <span className="w-2 h-2 rounded-full bg-accent" />
                  </div>
                  <div className="py-5 space-y-4">
                    {[
                      ["Кирпич рядовой и лицевой", "32 000 шт"],
                      ["Бетон, арматура, песок", "38 м³ + 0,9 т"],
                      ["Кровля и утеплитель", "145 м²"],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between text-sm">
                        <span className="text-inksoft">{k}</span>
                        <span className="font-semibold tabular-nums">{v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-ink/10 flex items-end justify-between">
                    <p className="text-[11px] tracking-[0.18em] uppercase text-muted">7 машин</p>
                    <p className="font-display text-3xl font-semibold">~9,6 тыс. шт<span className="text-base text-muted">/машина</span></p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={350} className="absolute bottom-0 left-0 w-[62%]">
                <div className="rounded-2xl bg-ink text-paper p-6 shadow-[0_30px_60px_-30px_rgba(23,20,15,0.45)]">
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-paper/60">Дом под ключ</p>
                  <p className="font-display mt-2 text-4xl font-semibold">
                    от 7,4<em className="text-accent"> млн ₽</em>
                  </p>
                  <p className="mt-2 text-xs text-paper/60 leading-relaxed">
                    Материалы уже в смете. Срок — 5–7 месяцев.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>

        {/* бегущая строка */}
        <div className="relative border-t border-ink/10 py-4 overflow-hidden">
          <div className="flex gap-14 animate-marquee whitespace-nowrap w-max">
            {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((m, i) => (
              <span key={i} className="flex items-center gap-14 text-[13px] font-medium tracking-[0.14em] uppercase text-inksoft">
                {m}
                <span className="w-1.5 h-1.5 rounded-full bg-accent/60" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ============ КАТЕГОРИИ ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Каталог</p>
            <h2 className="font-display mt-4 text-5xl sm:text-6xl font-medium leading-[1.05]">
              Всё для стройки — <em>в одном месте</em>
            </h2>
          </div>
          <p className="text-inksoft max-w-sm text-sm leading-relaxed">
            Работаем с заводами Татарстана напрямую. Цены без наценки посредников,
            доставка до 60 км от Казани.
          </p>
        </Reveal>

        <div className="mt-14 border-t border-ink/10">
          {categories.map((c, i) => (
            <Reveal key={c.name} delay={i * 40}>
              <Link
                href={c.href}
                className="group grid grid-cols-12 items-center gap-4 py-6 sm:py-7 border-b border-ink/10 transition-colors hover:bg-white/60 px-2 -mx-2 rounded-lg"
              >
                <span className="col-span-2 sm:col-span-1 font-display text-lg text-muted tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="col-span-10 sm:col-span-4 font-display text-2xl sm:text-3xl font-medium group-hover:text-accent transition-colors">
                  {c.name}
                </span>
                <span className="hidden sm:block sm:col-span-5 text-sm text-inksoft">{c.desc}</span>
                <span className="col-span-12 sm:col-span-2 flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-xs text-muted tracking-wide">{c.count}</span>
                  <svg className="w-5 h-5 text-ink transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-accent" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ КАК ЭТО РАБОТАЕТ ============ */}
      <section className="bg-ink text-paper relative overflow-hidden">
        <div className="absolute inset-0 hatch-dark" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <Reveal>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-paper/60">Процесс</p>
            <h2 className="font-display mt-4 text-5xl sm:text-6xl font-medium leading-[1.05] max-w-2xl">
              От сметы до <em className="text-accent">въезда</em> — три шага
            </h2>
          </Reveal>

          <div className="mt-14 grid md:grid-cols-3 gap-px bg-paper/10 rounded-2xl overflow-hidden border border-paper/10">
            {[
              {
                n: "01",
                t: "Выберите проект",
                d: "Типовые дома ~120 м² — от 7,4 млн ₽. Или просто нужный объём материалов.",
              },
              {
                n: "02",
                t: "Получите смету",
                d: "Автоматический расчёт: кирпич в штуках и машинах, бетон, кровля, блоки. С ценами заводов.",
              },
              {
                n: "03",
                t: "Купите или стройте",
                d: "Только материалы с доставкой — или дом под ключ с одним договором и гарантийным сроком.",
              },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 120} className="bg-ink">
                <div className="p-8 sm:p-10 h-full">
                  <span className="font-display text-6xl font-light text-paper/15">{s.n}</span>
                  <h3 className="font-display mt-6 text-2xl font-medium">{s.t}</h3>
                  <p className="mt-3 text-sm text-paper/60 leading-relaxed">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ЖИВАЯ СЦЕНА СТРОЙКИ ============ */}
      <ConstructionScene />

      {/* ============ ХИТЫ ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <Reveal className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Популярное</p>
            <h2 className="font-display mt-4 text-5xl sm:text-6xl font-medium">Хиты продаж</h2>
          </div>
          <Link href="/catalog" className="link-line text-sm font-semibold inline-flex items-center gap-2">
            Весь каталог
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
            </svg>
          </Link>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {hits.map((p, i) => (
            <Reveal key={p.id} delay={i * 80}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-ink text-paper">
            <div className="absolute inset-0 hatch-dark" />
            <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-accent/25 blur-3xl" />
            <div className="relative px-8 py-16 sm:px-16 sm:py-20 text-center">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-paper/60">Калькулятор</p>
              <h2 className="font-display mt-4 text-4xl sm:text-6xl font-medium leading-tight">
                Сколько стоит <em>ваш дом?</em>
              </h2>
              <p className="mt-5 text-paper/60 max-w-xl mx-auto leading-relaxed">
                Одна минута — и у вас точная смета: кирпич, блоки, бетон, кровля.
                Добавьте всё в корзину или оставьте заявку на стройку.
              </p>
              <Link
                href="/calculator"
                className="group inline-flex items-center gap-3 mt-10 px-8 py-4 bg-paper text-ink text-sm font-semibold tracking-wide rounded-full lift hover:bg-accent hover:text-paper active:scale-[0.98]"
              >
                Открыть калькулятор
                <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
