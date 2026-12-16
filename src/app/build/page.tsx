import Reveal from "@/components/Reveal";

export const metadata = { title: "Строительство домов под ключ — этапы и сроки" };

const stages = [
  { n: "01", t: "Договор и проект", d: "Фиксируем цену в договоре. Уточняем планировку, материалы и сроки. Аванс 20%.", time: "1–2 недели" },
  { n: "02", t: "Фундамент", d: "Разметка, земляные работы, опалубка, армирование, заливка бетона. Вибрирование и уход за бетоном.", time: "2–3 недели" },
  { n: "03", t: "Стены и перекрытия", d: "Кладка кирпича или блоков, армопояс, монтаж плит перекрытия, перемычки.", time: "4–6 недель" },
  { n: "04", t: "Кровля", d: "Стропильная система, обрешётка, кровельный пирог, водосток, утепление чердака.", time: "2–3 недели" },
  { n: "05", t: "Инженерия", d: "Электрика, сантехника, отопление, вентиляция. Прокладка всех коммуникаций.", time: "3–4 недели" },
  { n: "06", t: "Отделка и сдача", d: "Штукатурка, стяжка, чистовая отделка. Уборка, приёмка, гарантийные обязательства.", time: "6–8 недель" },
];

export default function BuildPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Reveal>
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Строительство</p>
        <h1 className="font-display mt-4 text-5xl sm:text-6xl font-medium leading-tight">
          Дом под ключ — <em>по этапам</em>
        </h1>
        <p className="mt-4 text-inksoft max-w-2xl leading-relaxed">
          Типовые проекты ~120 м² за 5–7 месяцев. Цена фиксируется в договоре
          и не меняется в процессе строительства.
        </p>
      </Reveal>

      <div className="mt-14 relative">
        <div className="absolute left-[27px] sm:left-[35px] top-2 bottom-2 w-px bg-ink/15" />
        <div className="space-y-6">
          {stages.map((s, i) => (
            <Reveal key={s.n} delay={i * 50}>
              <div className="card-lift relative flex gap-6 sm:gap-8 pl-0">
                <div className="relative z-10 shrink-0 w-14 h-14 sm:w-[72px] sm:h-[72px] rounded-2xl bg-ink text-paper grid place-items-center">
                  <span className="font-display text-xl font-medium">{s.n}</span>
                </div>
                <div className="flex-1 bg-surface border border-ink/10 rounded-2xl p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-xl sm:text-2xl font-medium">{s.t}</h3>
                    <span className="text-xs font-semibold tracking-[0.1em] uppercase text-accent bg-accent-soft px-3.5 py-1.5 rounded-full tabular-nums">
                      {s.time}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm text-inksoft leading-relaxed">{s.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal delay={100} className="mt-16">
        <div className="relative overflow-hidden rounded-3xl bg-ink text-paper px-8 py-14 sm:px-14 text-center">
          <div className="absolute inset-0 hatch-dark" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl font-medium">Контроль каждого этапа</h2>
            <p className="mt-4 text-paper/60 max-w-xl mx-auto leading-relaxed">
              Фото и видеоотчёты с объекта, личный кабинет заказчика, выезды инженера.
              Вы видите, как растёт ваш дом.
            </p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
