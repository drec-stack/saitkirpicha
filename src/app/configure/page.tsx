import type { Metadata } from "next";
import HouseConfigurator from "@/components/HouseConfigurator";

export const metadata: Metadata = {
  title: "Конфигуратор дома — соберите свой дом в 3D",
  description: "Выберите планировку, материал стен, тип и цвет крыши — и посмотрите свой дом в 3D. Мгновенная ориентировочная смета на материалы и строительство под ключ.",
};

export default function ConfigurePage() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8 pt-28 pb-16">
      <div className="max-w-2xl mb-8">
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-accent">Конфигуратор</p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium mt-3 leading-tight">
          Соберите дом <span className="italic text-accent">своими руками</span> — в 3D
        </h1>
        <p className="text-ink-soft mt-4 leading-relaxed">
          Выберите форму плана, материал стен, тип и цвет кровли. Модель пересобирается
          на лету, а смета пересчитывается мгновенно — ещё до звонка менеджеру.
        </p>
      </div>

      <HouseConfigurator />
    </div>
  );
}
