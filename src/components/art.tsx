// Линейная SVG-графика: иконки категорий и иллюстрации.
// Стиль — тонкий контур на тёплом нейтральном фоне.

import type { ReactNode } from "react";

const S = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);

export const IconBrick = ({ className = "w-5 h-5" }: { className?: string }) => (
  <S className={className}>
    <rect x="3" y="4" width="18" height="7" rx="1" />
    <rect x="3" y="13" width="18" height="7" rx="1" />
    <path d="M8 7.5h.01M16 7.5h.01M8 16.5h.01M16 16.5h.01" />
  </S>
);
export const IconBlock = ({ className = "w-5 h-5" }: { className?: string }) => (
  <S className={className}>
    <rect x="4" y="3" width="16" height="18" rx="1" />
    <path d="M4 9h16M4 15h16M10 3v18M15 3v18" />
  </S>
);
export const IconSand = ({ className = "w-5 h-5" }: { className?: string }) => (
  <S className={className}>
    <path d="M3 18c3-6 6-9 9-9s6 3 9 9" />
    <path d="M7 18c2-3 4-4.5 6-4.5" opacity=".5" />
  </S>
);
export const IconRoof = ({ className = "w-5 h-5" }: { className?: string }) => (
  <S className={className}>
    <path d="M3 11l9-8 9 8" />
    <path d="M5 10v9h14v-9" />
    <path d="M10 19v-5h4v5" />
  </S>
);
export const IconMetal = ({ className = "w-5 h-5" }: { className?: string }) => (
  <S className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
  </S>
);
export const IconPaint = ({ className = "w-5 h-5" }: { className?: string }) => (
  <S className={className}>
    <rect x="3" y="4" width="18" height="12" rx="1" />
    <path d="M8 20h8M12 16v4" />
    <path d="M7 8h10M7 12h6" opacity=".5" />
  </S>
);
export const IconTool = ({ className = "w-5 h-5" }: { className?: string }) => (
  <S className={className}>
    <path d="M14.5 6.5a4 4 0 00-5.6 5L4 16.4V20h3.6l4.9-4.9a4 4 0 005-5.6l-2.7 2.7-2.5-.6-.6-2.5 2.8-2.6z" />
  </S>
);

export function CategoryIcon({ category, className = "w-6 h-6" }: { category: string; className?: string }) {
  switch (category) {
    case "Кирпич": return <IconBrick className={className} />;
    case "Блоки": return <IconBlock className={className} />;
    case "Сыпучие материалы": return <IconSand className={className} />;
    case "Кровля": return <IconRoof className={className} />;
    case "Арматура и металл": return <IconMetal className={className} />;
    case "Отделка": return <IconPaint className={className} />;
    default: return <IconTool className={className} />;
  }
}

// Линейная иллюстрация дома — для карточек проектов
export function HouseArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <path d="M20 70 L100 20 L180 70" />
      <path d="M32 66 V118 H168 V66" />
      <path d="M32 66 L100 26 L168 66" opacity=".35" />
      <rect x="86" y="84" width="28" height="34" />
      <rect x="46" y="82" width="22" height="18" />
      <rect x="132" y="82" width="22" height="18" />
      <path d="M100 20 V8 M100 8 h14" opacity=".6" />
      <path d="M60 118 v-8 M80 118 v-8 M120 118 v-8 M140 118 v-8" opacity=".4" />
    </svg>
  );
}

// Кирпичная кладка — абстрактный паттерн для визуала товаров
export function BrickPattern({ category, className = "" }: { category: string; className?: string }) {
  const palettes: Record<string, { bg: string; line: string }> = {
    Кирпич: { bg: "#efe4da", line: "#a4471f" },
    Блоки: { bg: "#eceae4", line: "#6b655c" },
    "Сыпучие материалы": { bg: "#efece4", line: "#8a7a5c" },
    Кровля: { bg: "#e9e6e0", line: "#4a5568" },
    "Арматура и металл": { bg: "#ececea", line: "#555" },
    Отделка: { bg: "#f0ece6", line: "#7a6a55" },
    Инструмент: { bg: "#eceae6", line: "#55503f" },
  };
  const c = palettes[category] ?? palettes["Кирпич"];

  return (
    <svg viewBox="0 0 320 160" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="320" height="160" fill={c.bg} />
      {Array.from({ length: 6 }).map((_, r) =>
        Array.from({ length: 5 }).map((_, col) => {
          const offset = r % 2 === 0 ? 0 : 32;
          const x = col * 64 + offset - 32;
          const y = r * 27;
          return (
            <g key={`${r}-${col}`}>
              <rect x={x} y={y} width="56" height="22" rx="2.5" fill="none" stroke={c.line} strokeOpacity="0.35" strokeWidth="1.4" />
              <path d={`M${x + 14} ${y + 11} h8 M${x + 36} ${y + 11} h8`} stroke={c.line} strokeOpacity="0.22" strokeWidth="1.2" />
            </g>
          );
        }),
      )}
    </svg>
  );
}
