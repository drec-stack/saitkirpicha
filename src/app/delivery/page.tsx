import Reveal from "@/components/Reveal";

export const metadata = { title: "Доставка по Татарстану — зоны и цены" };

const zones = [
  { zone: "Казань", price: "от 3 500 ₽", time: "1–2 дня", note: "Самовывоз и доставка" },
  { zone: "До 30 км", price: "от 6 000 ₽", time: "1–3 дня", note: "за машину · 20 т" },
  { zone: "30–60 км", price: "от 8 000 ₽", time: "2–4 дня", note: "с манипулятором" },
];

export default function DeliveryPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Reveal>
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Логистика</p>
        <h1 className="font-display mt-4 text-5xl sm:text-6xl font-medium leading-tight">
          Доставка по <em>Татарстану</em>
        </h1>
        <p className="mt-4 text-inksoft max-w-2xl leading-relaxed">
          Кирпич и сыпучие материалы — напрямую с заводов-партнёров.
          Одна машина: до 20 поддонов кирпича (≈ 9 600 шт) или 20 тонн сыпучих.
        </p>
      </Reveal>

      <div className="mt-12 grid md:grid-cols-3 gap-5">
        {zones.map((z, i) => (
          <Reveal key={z.zone} delay={i * 90}>
            <div className="card-lift h-full p-8 rounded-3xl bg-surface border border-ink/10 text-center">
              <h3 className="font-display text-2xl font-medium">{z.zone}</h3>
              <p className="mt-3 font-display text-3xl font-semibold text-accent tabular-nums">{z.price}</p>
              <p className="mt-1 text-sm text-muted">{z.time}</p>
              <div className="mt-6 pt-5 border-t border-ink/10 text-xs text-inksoft tracking-wide">{z.note}</div>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-10 grid sm:grid-cols-2 gap-5">
        <Reveal delay={100}>
          <div className="p-8 rounded-3xl bg-paper border border-ink/10 h-full">
            <h3 className="font-display text-xl font-medium">Манипулятор и разгрузка</h3>
            <p className="mt-3 text-sm text-inksoft leading-relaxed">
              Разгрузка кирпича и блоков манипулятором — 3 500 ₽/час.
              Никакого крана и лишней техники на объекте.
            </p>
          </div>
        </Reveal>
        <Reveal delay={180}>
          <div className="p-8 rounded-3xl bg-paper border border-ink/10 h-full">
            <h3 className="font-display text-xl font-medium">Самовывоз</h3>
            <p className="mt-3 text-sm text-inksoft leading-relaxed">
              Бесплатно со склада в Казани. Погрузка фронтальным погрузчиком
              уже включена в цену.
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
