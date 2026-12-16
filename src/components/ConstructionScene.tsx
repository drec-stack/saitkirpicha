"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Cinematic-сцена стройки: таймлапс + поэтапная сборка + живые рабочие.
// Фон крутится всегда (кран, люди, техника), дом достраивается по скроллу:
// подготовка → фундамент → кладка → фермы → кровля → остекление → сдача.

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const stageT = (p: number, s: number, e: number) => ease(clamp01((p - s) / (e - s)));

function G({ t, dy = 26, children }: { t: number; dy?: number; children: ReactNode }) {
  if (t <= 0) return null;
  return (
    <g opacity={t} style={{ transform: `translateY(${(1 - t) * dy}px)` }}>
      {children}
    </g>
  );
}

// Кирпич с фактурой
function Brick({ x, y, w, h, tone = 0 }: { x: number; y: number; w: number; h: number; tone?: number }) {
  const tones = ["#9a5230", "#8f4a2b", "#a05a36", "#93502e"];
  const c = tones[tone % tones.length];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={c} stroke="#4e2a18" strokeWidth="1" />
      <rect x={x + 1.5} y={y + 1.5} width={w - 3} height={h * 0.38} fill="#c07a4e" opacity="0.55" />
      {tone % 3 === 0 && <circle cx={x + w * 0.7} cy={y + h * 0.65} r="1.4" fill="#5c3018" opacity="0.6" />}
    </g>
  );
}

// Рабочий в каске и жилете
function Worker({
  x, y, flip = false, delay = 0, pose = "hammer",
}: { x: number; y: number; flip?: boolean; delay?: number; pose?: "hammer" | "carry" | "stand" | "point" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} className="worker-bob" style={{ animationDelay: `${delay}s` }}>
      {/* ноги */}
      <path d="M-3 0 L-9 36 M5 0 L11 36" stroke="#1e1a15" strokeWidth="8" strokeLinecap="round" />
      <rect x="-14" y="32" width="13" height="6" rx="2" fill="#141210" />
      <rect x="4" y="32" width="13" height="6" rx="2" fill="#141210" />
      {/* туловище — оранжевый жилет */}
      <path d="M-11 -4 Q0 -10 11 -4 L9 -42 Q0 -48 -9 -42 Z" fill="#c96a1e" />
      <path d="M-11 -4 Q0 -10 11 -4 L10 -18 Q0 -22 -10 -18 Z" fill="#e8e0d0" opacity="0.25" />
      {/* руки */}
      {pose === "hammer" && (
        <g className="hammer-arm" style={{ transformOrigin: "7px -34px", animationDelay: `${delay}s` }}>
          <path d="M7 -34 L30 -22" stroke="#c9a186" strokeWidth="5.5" strokeLinecap="round" />
          <rect x="26" y="-34" width="16" height="11" rx="2" fill="#4a4238" transform="rotate(38 26 -28)" />
          <path d="M-8 -34 L-24 -26" stroke="#c9a186" strokeWidth="5.5" strokeLinecap="round" />
        </g>
      )}
      {pose === "carry" && (
        <g>
          <path d="M-8 -34 L-26 -18" stroke="#c9a186" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M8 -34 L26 -18" stroke="#c9a186" strokeWidth="5.5" strokeLinecap="round" />
          {/* кирпич в руках */}
          <rect x="-14" y="-30" width="28" height="14" rx="2" fill="#9a5230" stroke="#4e2a18" />
        </g>
      )}
      {pose === "point" && (
        <g>
          <path d="M8 -34 L30 -30" stroke="#c9a186" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M-8 -34 L-20 -20" stroke="#c9a186" strokeWidth="5.5" strokeLinecap="round" />
        </g>
      )}
      {pose === "stand" && (
        <g>
          <path d="M-8 -34 L-22 -24" stroke="#c9a186" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M8 -34 L22 -24" stroke="#c9a186" strokeWidth="5.5" strokeLinecap="round" />
        </g>
      )}
      {/* голова + каска */}
      <circle cx="0" cy="-56" r="10" fill="#c9a186" />
      <path d="M-11 -58 a11 11 0 0 1 22 0 l0 -4 a11 11 0 0 0 -22 0 Z" fill="#e8b93c" />
      <rect x="-12" y="-60" width="24" height="4.5" rx="2" fill="#c99a2e" />
    </g>
  );
}

// Арматурная сетка фундамента
function RebarMesh({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const bars: ReactNode[] = [];
  for (let i = 0; i <= Math.floor(w / 36); i++) bars.push(<line key={`v${i}`} x1={x + i * 36} y1={y} x2={x + i * 36} y2={y + h} stroke="#7a4a30" strokeWidth="3" />);
  for (let j = 0; j <= Math.floor(h / 36); j++) bars.push(<line key={`h${j}`} x1={x} y1={y + j * 36} x2={x + w} y2={y + j * 36} stroke="#7a4a30" strokeWidth="3" />);
  return <g opacity="0.85">{bars}</g>;
}

const HX = 440; // левый край дома
const HW = 400; // ширина дома
const WALL_TOP = 310;
const COURSE_H = 30;
const COURSES = 9; // рядов кладки
const GROUND_Y = 615;

export default function ConstructionScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      setP(clamp01(-rect.top / Math.max(1, total)));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Этапы скролла
  const tPrep = stageT(p, 0.0, 0.1);     // подготовка, разметка
  const tFound = stageT(p, 0.08, 0.22);  // фундамент
  const tFrame = stageT(p, 0.2, 0.32);   // армопояс/перемычки
  const tWalls = stageT(p, 0.3, 0.62);   // кладка
  const tTrusses = stageT(p, 0.6, 0.72); // фермы краном
  const tRoof = stageT(p, 0.68, 0.84);   // кровля
  const tOpen = stageT(p, 0.82, 0.95);   // окна, дверь
  const tDone = stageT(p, 0.92, 1.0);    // финал: флаг, дым

  // курсы кладки: каждый ряд появляется в своём диапазоне tWalls
  const wallBottom = WALL_TOP + COURSES * COURSE_H; // 580

  return (
    <section ref={wrapRef} className="relative bg-[#161310]" style={{ height: "380vh" }}>
      <style>{`
        @keyframes cloudDrift { from { transform: translateX(-300px); } to { transform: translateX(1700px); } }
        @keyframes craneSlew { 0%,100% { transform: rotate(-3.5deg); } 50% { transform: rotate(4deg); } }
        @keyframes hookLift { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-60px); } }
        @keyframes loadSwing { 0%,100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
        @keyframes hammerSwing { 0%,100% { transform: rotate(-40deg); } 50% { transform: rotate(30deg); } }
        @keyframes workerBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes drumSpin { to { transform: rotate(360deg); } }
        @keyframes smokeRise { 0% { transform: translateY(0) scale(.5); opacity: 0; } 15% { opacity: .55; } 100% { transform: translateY(-110px) scale(1.8); opacity: 0; } }
        @keyframes flagWave { 0%,100% { transform: skewY(0deg) scaleX(1); } 50% { transform: skewY(-8deg) scaleX(.94); } }
        @keyframes dustFloat { 0% { transform: translate(0,0); opacity: 0; } 20% { opacity: .6; } 100% { transform: translate(40px,-50px); opacity: 0; } }
        @keyframes pourStream { 0% { transform: translateY(-14px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(120px); opacity: .9; } }
        @keyframes sunPulse { 0%,100% { opacity: .8; } 50% { opacity: 1; } }
        @keyframes mixerRock { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
        .cloud { animation: cloudDrift linear infinite; }
        .crane-jib { transform-origin: 1130px 220px; animation: craneSlew 10s ease-in-out infinite; }
        .hook { animation: hookLift 6s ease-in-out infinite; }
        .load { transform-origin: 1180px 300px; animation: loadSwing 6s ease-in-out infinite; }
        .hammer-arm { animation: hammerSwing 1.05s ease-in-out infinite; }
        .worker-bob { animation: workerBob 2.3s ease-in-out infinite; }
        .mixer-drum { transform-origin: 170px 560px; animation: drumSpin 2.2s linear infinite; }
        .mixer-body { transform-origin: 200px 620px; animation: mixerRock 3s ease-in-out infinite; }
        .smoke { animation: smokeRise 4.5s ease-out infinite; }
        .flag { transform-origin: 640px 92px; animation: flagWave 2.4s ease-in-out infinite; }
        .dust { animation: dustFloat 7s ease-in-out infinite; }
        .sun { animation: sunPulse 9s ease-in-out infinite; }
        .pour { animation: pourStream 1.6s ease-in infinite; }
      `}</style>

      <div className="sticky top-0 h-screen overflow-hidden">
        <svg
          viewBox="0 0 1440 810"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          role="img"
          aria-label="Анимация поэтапного строительства дома"
        >
          <defs>
            <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#141c28" />
              <stop offset="50%" stopColor="#33291f" />
              <stop offset="100%" stopColor="#6e4a2e" />
            </linearGradient>
            <linearGradient id="ground2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2e231a" />
              <stop offset="100%" stopColor="#181310" />
            </linearGradient>
            <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9ec4d8" />
              <stop offset="100%" stopColor="#4a6a80" />
            </linearGradient>
            <radialGradient id="vig" cx="50%" cy="42%" r="78%">
              <stop offset="62%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.5" />
            </radialGradient>
          </defs>

          <rect width="1440" height="810" fill="url(#sky2)" />
          <circle className="sun" cx="1150" cy="290" r="80" fill="#e89a55" opacity="0.4" />
          <circle cx="1150" cy="290" r="46" fill="#f2b877" opacity="0.9" />

          {/* облака */}
          <g className="cloud" style={{ animationDuration: "80s" }} opacity="0.55">
            <ellipse cx="0" cy="110" rx="110" ry="20" fill="#e8dcc8" opacity="0.22" />
            <ellipse cx="60" cy="98" rx="70" ry="15" fill="#e8dcc8" opacity="0.16" />
          </g>
          <g className="cloud" style={{ animationDuration: "110s", animationDelay: "-50s" }} opacity="0.4">
            <ellipse cx="0" cy="210" rx="140" ry="15" fill="#e8dcc8" opacity="0.16" />
          </g>
          <g stroke="#101820" strokeWidth="2" fill="none" opacity="0.65">
            <path className="cloud" style={{ animationDuration: "65s", animationDelay: "-25s" }} d="M320 140 q8 -8 16 0 q8 -8 16 0" />
            <path className="cloud" style={{ animationDuration: "85s", animationDelay: "-60s" }} d="M420 105 q6 -6 12 0 q6 -6 12 0" />
          </g>

          {/* дальний план */}
          <path d="M0 540 L0 480 L90 480 L90 450 L180 450 L180 495 L300 495 L300 465 L390 465 L390 505 L540 505 L540 480 L660 480 L660 520 L820 520 L820 490 L950 490 L950 530 L1120 530 L1120 500 L1280 500 L1280 540 L1440 540 L1440 810 L0 810 Z" fill="#1f1913" opacity="0.85" />

          {/* земля */}
          <rect y="560" width="1440" height="250" fill="url(#ground2)" />
          <line x1="0" y1="560" x2="1440" y2="560" stroke="#4a3a2a" strokeWidth="2" />

          {/* разметка участка (этап подготовки) */}
          <G t={tPrep}>
            <g stroke="#e8b93c" strokeWidth="2" strokeDasharray="10 8" opacity="0.8">
              <line x1={HX - 50} y1={GROUND_Y - 10} x2={HX + HW + 50} y2={GROUND_Y - 10} />
              <line x1={HX - 50} y1={GROUND_Y - 10} x2={HX - 50} y2={GROUND_Y - 60} />
              <line x1={HX + HW + 50} y1={GROUND_Y - 10} x2={HX + HW + 50} y2={GROUND_Y - 60} />
            </g>
            {/* колышки */}
            {[HX - 50, HX + HW + 50, HX + HW / 2].map((x) => (
              <g key={x}>
                <line x1={x} y1={GROUND_Y - 60} x2={x} y2={GROUND_Y - 30} stroke="#8a6a45" strokeWidth="5" />
                <rect x={x - 8} y={GROUND_Y - 66} width="16" height="10" fill="#e8b93c" />
              </g>
            ))}
            <text x={HX} y={GROUND_Y - 74} fill="#e8b93c" fontSize="14" letterSpacing="4" fontFamily="monospace" opacity="0.9">РАЗМЕТКА УЧАСТКА</text>
          </G>

          {/* ==== БАШЕННЫЙ КРАН ==== */}
          <g>
            <g stroke="#4f4234" strokeWidth="7">
              <line x1="1130" y1="650" x2="1130" y2="215" />
              <line x1="1162" y1="650" x2="1162" y2="215" />
            </g>
            <g stroke="#4f4234" strokeWidth="3" opacity="0.75">
              {Array.from({ length: 10 }).map((_, i) => (
                <g key={i}>
                  <line x1="1130" y1={235 + i * 42} x2="1162" y2={205 + i * 42} />
                  <line x1="1162" y1={235 + i * 42} x2="1130" y2={205 + i * 42} />
                </g>
              ))}
            </g>
            <rect x="1112" y="200" width="38" height="32" rx="4" fill="#33291f" stroke="#4f4234" strokeWidth="2" />
            <rect x="1119" y="207" width="16" height="11" fill="#e8c98a" opacity="0.85" />
            {/* противовес */}
            <rect x="880" y="198" width="56" height="30" rx="4" fill="#3a3128" stroke="#4f4234" strokeWidth="2" />
            <rect x="880" y="198" width="56" height="9" rx="4" fill="#6b5638" />
            {/* стрела */}
            <g className="crane-jib">
              <rect x="900" y="205" width="480" height="11" fill="#413527" />
              <rect x="900" y="216" width="480" height="4" fill="#2c241b" />
              {/* трос с фермой (этап стропил) ИЛИ с кирпичом */}
              <g className="hook">
                <line x1="1230" y1="220" x2="1230" y2="330" stroke="#141210" strokeWidth="3" />
                <g className="load">
                  {/* поднимаемая ферма */}
                  <g opacity={tTrusses}>
                    <path d="M1180 330 L1230 270 L1280 330" fill="none" stroke="#7a6248" strokeWidth="7" />
                    <line x1="1180" y1="330" x2="1280" y2="330" stroke="#7a6248" strokeWidth="5" />
                    <line x1="1230" y1="270" x2="1230" y2="330" stroke="#7a6248" strokeWidth="4" />
                  </g>
                  {/* поддон кирпича — всегда на крюке как фон */}
                  <g opacity={1 - tTrusses * 0.9}>
                    <rect x="1200" y="326" width="60" height="9" fill="#4f3b24" />
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Brick key={i} x={1204 + (i % 3) * 19} y={326 - 12 - Math.floor(i / 3) * 12} w={17} h={11} />
                    ))}
                  </g>
                  <path d="M1212 268 L1230 254 L1248 268" fill="none" stroke="#141210" strokeWidth="3" />
                </g>
              </g>
            </g>
          </g>

          {/* ==== ДОМ ==== */}
          <g>
            {/* котлован/земляные работы */}
            <G t={tFound} dy={20}>
              <ellipse cx={HX + HW / 2} cy={GROUND_Y - 4} rx={HW / 2 + 55} ry="12" fill="#241b13" />
            </G>

            {/* Фундамент: котлован → опалубка → заливка → плита */}
            <G t={tFound}>
              {/* опалубка */}
              <rect x={HX - 26} y={GROUND_Y - 52} width={HW + 52} height="52" fill="none" stroke="#6b5a44" strokeWidth="4" />
              {/* арматура */}
              <RebarMesh x={HX - 18} y={GROUND_Y - 44} w={HW + 36} h={36} />
              {/* мокрый бетон заливается */}
              <rect x={HX - 20} y={GROUND_Y - 40} width={HW + 40} height="40" fill="#7a7268" opacity="0.9" />
              <rect x={HX - 20} y={GROUND_Y - 40} width={HW + 40} height="10" fill="#8f877b" opacity="0.9" />
              {/* струя из миксера */}
              <path className="pour" d={`M ${HX - 190} ${GROUND_Y - 150} Q ${HX - 60} ${GROUND_Y - 90} ${HX - 20} ${GROUND_Y - 42}`} stroke="#9a9284" strokeWidth="12" fill="none" strokeLinecap="round" opacity="0.9" />
              <text x={HX - 26} y={GROUND_Y - 62} fill="#8a7a68" fontSize="14" letterSpacing="3" fontFamily="monospace">БЕТОН М300 · ЗАЛИВКА</text>
            </G>

            {/* Армопояс и перемычки */}
            <G t={tFrame}>
              <rect x={HX - 4} y={WALL_TOP - 12} width={HW + 8} height="12" fill="#5c5348" stroke="#3a332b" strokeWidth="1.5" />
              <rect x={HX - 4} y={wallBottom - 4} width={HW + 8} height="10" fill="#5c5348" stroke="#3a332b" strokeWidth="1.5" />
            </G>

            {/* Кладка — ряды кирпича снизу вверх */}
            {Array.from({ length: COURSES }).map((_, r) => {
              const fromBottom = COURSES - 1 - r;
              const rowT = clamp01(tWalls * COURSES - fromBottom);
              if (rowT <= 0) return null;
              const y = wallBottom - (r + 1) * COURSE_H;
              const bricksPerRow = Math.floor(HW / 50);
              return (
                <g key={r} opacity={rowT} style={{ transform: `translateY(${(1 - rowT) * 18}px)` }}>
                  {Array.from({ length: bricksPerRow }).map((_, c) => {
                    const off = r % 2 === 0 ? 0 : 25;
                    const x = HX + c * 50 + off - (r % 2 === 0 ? 0 : 12);
                    if (x < HX - 5 || x + 46 > HX + HW + 5) return null;
                    return <Brick key={c} x={x} y={y + 2} w={46} h={COURSE_H - 4} tone={c + r} />;
                  })}
                </g>
              );
            })}

            {/* Строительные леса (видны пока стены растут, уходят в финале) */}
            <G t={tWalls * (1 - tDone * 0.85)}>
              <g stroke="#5c4a33" strokeWidth="5" fill="none">
              <line x1={HX - 70} y1="330" x2={HX - 70} y2="600" />
              <line x1={HX + HW + 70} y1="330" x2={HX + HW + 70} y2="600" />
              <rect x={HX - 82} y="428" width={HW + 164} height="9" fill="#5c4a33" stroke="none" />
              <rect x={HX - 82} y="528" width={HW + 164} height="9" fill="#5c4a33" stroke="none" />
              {Array.from({ length: 8 }).map((_, i) => (
                <g key={i} opacity="0.8">
                  <line x1={HX - 70} y1={348 + i * 34} x2={HX - 30} y2={330 + i * 34} />
                  <line x1={HX + HW + 30} y1={330 + i * 34} x2={HX + HW + 70} y2={348 + i * 34} />
                </g>
              ))}
              </g>
            </G>

            {/* Стропильные фермы — сначала "висят" от крана, потом встают на место */}
            {[-1, 0, 1].map((i) => {
              const fx = HX + 100 + i * 100;
              // ферма "летит" от крана к дому в диапазоне tTrusses
              const fly = 1 - ease(clamp01((tTrusses - i * 0.18) / 0.5));
              const gx = 1180 + (fx - 1180) * (1 - fly);
              const gy = 300 - fly * 40;
              return (
                <g key={i} opacity={clamp01(tTrusses * 1.4 - i * 0.2)} style={{ transform: `translate(${gx - fx}px, ${gy - 300}px)` }}>
                  <path d={`M ${fx - 52} 300 L ${fx} 236 L ${fx + 52} 300`} fill="none" stroke="#8a6f52" strokeWidth="8" strokeLinecap="round" />
                  <line x1={fx - 52} y1="300" x2={fx + 52} y2="300" stroke="#8a6f52" strokeWidth="6" strokeLinecap="round" />
                  <line x1={fx} y1="236" x2={fx} y2="300" stroke="#8a6f52" strokeWidth="5" />
                  <line x1={fx - 26} y1="268" x2={fx + 26} y2="268" stroke="#8a6f52" strokeWidth="4" />
                </g>
              );
            })}

            {/* Кровля: скаты + профнастил */}
            <G t={tRoof} dy={30}>
              <path
                d={`M ${HX - 46} ${WALL_TOP - 4} L ${HX + HW / 2} ${WALL_TOP - 96} L ${HX + HW + 46} ${WALL_TOP - 4} Z`}
                fill="#4a3a2c"
                stroke="#241c14"
                strokeWidth="4"
              />
              {/* конёк */}
              <rect x={HX + HW / 2 - 16} y={WALL_TOP - 108} width="32" height="14" rx="4" fill="#8a6a45" />
              {/* линии профнастила */}
              {Array.from({ length: 14 }).map((_, i) => {
                const t = i / 13;
                const x = HX - 46 + t * (HW + 92);
                const y = WALL_TOP - 4 - Math.sin(t * Math.PI) * 92;
                return <line key={i} x1={x} y1={y + 4} x2={x + 16} y2={y - 1} stroke="#6b5638" strokeWidth="3" opacity="0.65" />;
              })}
              {/* свесы */}
              <rect x={HX - 60} y={WALL_TOP - 8} width="14" height="10" fill="#3a2d20" />
              <rect x={HX + HW + 46} y={WALL_TOP - 8} width="14" height="10" fill="#3a2d20" />
            </G>

            {/* Дымоход */}
            <G t={tRoof}>
              <rect x={HX + HW - 110} y={WALL_TOP - 150} width="36" height="86" fill="#6b5a48" stroke="#33291f" strokeWidth="2.5" />
              <rect x={HX + HW - 118} y={WALL_TOP - 160} width="52" height="12" fill="#4a3d30" />
              {[0, 1, 2].map((i) => (
                <circle key={i} className="smoke" style={{ animationDelay: `${i * 1.5}s` }} cx={HX + HW - 92} cy={WALL_TOP - 172} r="11" fill="#d8cdbb" />
              ))}
            </G>

            {/* Окна и дверь */}
            <G t={tOpen} dy={24}>
              {/* наличники + стеклопакеты */}
              {[
                { x: HX + 60, y: wallBottom - 150 },
                { x: HX + 210, y: wallBottom - 150 },
                { x: HX + 310, y: wallBottom - 110 },
              ].map((w, i) => (
                <g key={i}>
                  <rect x={w.x - 8} y={w.y - 8} width="104" height="112" fill="#3a2f24" />
                  <rect x={w.x} y={w.y} width="88" height="96" fill="url(#glass)" stroke="#241c14" strokeWidth="3" />
                  <line x1={w.x + 44} y1={w.y} x2={w.x + 44} y2={w.y + 96} stroke="#241c14" strokeWidth="3" />
                  <line x1={w.x} y1={w.y + 48} x2={w.x + 88} y2={w.y + 48} stroke="#241c14" strokeWidth="3" />
                  <rect x={w.x - 12} y={w.y + 96} width="112" height="9" fill="#5c5348" />
                </g>
              ))}
              {/* дверь */}
              <g>
                <rect x={HX + HW - 108} y={wallBottom - 140} width="76" height="140" fill="#33291f" />
                <rect x={HX + HW - 100} y={wallBottom - 132} width="60" height="124" fill="#4a3826" stroke="#241a10" strokeWidth="3" />
                <rect x={HX + HW - 92} y={wallBottom - 122} width="44" height="54" fill="url(#glass)" opacity="0.9" />
                <circle cx={HX + HW - 48} cy={wallBottom - 62} r="5" fill="#d9a441" />
                {/* козырёк */}
                <rect x={HX + HW - 116} y={wallBottom - 152} width="92" height="10" rx="3" fill="#4a3d30" />
              </g>
            </G>

            {/* Флаг и табличка «сдано» */}
            <G t={tDone}>
              <g className="flag">
                <line x1={HX + HW / 2} y1={WALL_TOP - 96} x2={HX + HW / 2} y2={WALL_TOP - 140} stroke="#d9a441" strokeWidth="3" />
                <path d={`M ${HX + HW / 2} ${WALL_TOP - 140} l 52 12 l -52 12 Z`} fill="#e0764a" />
              </g>
              <g>
                <rect x={HX - 130} y={GROUND_Y - 90} width="86" height="34" rx="6" fill="#1c1917" stroke="#d9a441" strokeWidth="2" />
                <text x={HX - 87} y={GROUND_Y - 67} fill="#e8dcc8" fontSize="15" textAnchor="middle" letterSpacing="2" fontFamily="monospace">СДАНО</text>
              </g>
            </G>
          </g>

          {/* ==== ЛЕВАЯ ЧАСТЬ: техника и материалы ==== */}
          <g>
            {/* Бетономешалка */}
            <g className="mixer-body" opacity={tFound}>
              <path d="M120 585 L165 585 L155 650 L135 650 Z" fill="#33291f" stroke="#1c1917" strokeWidth="2" />
              <g className="mixer-drum">
                <path d="M105 545 a34 34 0 1 1 62 0 Z" fill="#4a5a68" stroke="#2c3844" strokeWidth="3" transform="translate(10 -10)" />
                <rect x="165" y="522" width="52" height="11" rx="5" fill="#33291f" transform="rotate(20 165 527)" />
              </g>
              <circle cx="138" cy="656" r="11" fill="#141210" />
              <circle cx="180" cy="656" r="11" fill="#141210" />
              {/* ножки */}
              <line x1="140" y1="585" x2="120" y2="620" stroke="#241f1a" strokeWidth="6" />
              <line x1="160" y1="585" x2="185" y2="620" stroke="#241f1a" strokeWidth="6" />
            </g>
            {/* ручная тачка */}
            <g opacity={tWalls} transform="translate(240 640) rotate(-8)">
              <path d="M0 0 L60 0 L50 34 L10 34 Z" fill="#3a5a68" stroke="#1c2a33" strokeWidth="2" />
              <circle cx="12" cy="42" r="10" fill="#141210" />
              <line x1="58" y1="6" x2="95" y2="-24" stroke="#6b5a44" strokeWidth="6" strokeLinecap="round" />
            </g>
            {/* поддоны кирпича стопкой */}
            <g opacity={tFound}>
              {[0, 1].map((lvl) => (
                <g key={lvl} transform={`translate(${60 + lvl * 30} ${630 - lvl * 46})`}>
                  <rect x="0" y="0" width="120" height="10" fill="#4f3b24" />
                  {Array.from({ length: 12 }).map((_, i) => (
                    <Brick key={i} x={4 + (i % 6) * 19} y={-11 - Math.floor(i / 6) * 10} w={17} h={9} tone={i + lvl} />
                  ))}
                </g>
              ))}
            </g>
            {/* мешки цемента */}
            <g opacity={tFound}>
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${300 + i * 34} ${640 - (i % 2) * 14})`}>
                  <path d="M0 0 q8 -24 24 -24 q16 0 22 24 Z" fill={i === 1 ? "#8a7a60" : "#7a6a50"} />
                  <rect x="8" y="-14" width="18" height="6" fill="#5c4a33" />
                </g>
              ))}
            </g>
            {/* куча песка */}
            <path d="M1250 700 Q1310 630 1400 630 Q1440 630 1440 700 Z" fill="#7d6c4e" opacity="0.95" />
            <path d="M1280 700 Q1330 650 1390 650 Q1415 650 1425 700 Z" fill="#94835f" opacity="0.8" />
          </g>

          {/* ==== ЛЮДИ ==== */}
          {/* каменщик на лесах — кладёт кирпич */}
          <g opacity={tWalls}>
            <g transform="translate(600 452)">
              <Worker x={0} y={0} pose="carry" delay={0.2} />
            </g>
            <g transform="translate(700 452) scale(-1 1)">
              <Worker x={0} y={0} pose="hammer" delay={0.7} />
            </g>
          </g>
          {/* прораб у дома */}
          <g opacity={tWalls}>
            <Worker x={880} y={GROUND_Y - 4} pose="point" delay={0.4} />
          </g>
          {/* рабочий у миксера */}
          <g opacity={tFound}>
            <Worker x={310} y={GROUND_Y - 6} pose="hammer" delay={0.9} />
          </g>
          {/* рабочий у крана */}
          <g opacity={tTrusses}>
            <Worker x={1060} y={GROUND_Y - 4} flip pose="point" delay={0.1} />
          </g>

          {/* пыль */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle
              key={i}
              className="dust"
              style={{ animationDelay: `${i * 1.1}s`, animationDuration: `${6 + i * 0.8}s` }}
              cx={350 + i * 180}
              cy={600 + (i % 3) * 26}
              r="3"
              fill="#cbb89a"
              opacity="0"
            />
          ))}

          {/* виньетка */}
          <rect width="1440" height="810" fill="url(#vig)" />
        </svg>

        {/* Текст */}
        <div className="absolute inset-x-0 top-0 pointer-events-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20">
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-paper/60">Стройка · как у людей</p>
            <h2 className="font-display mt-3 text-3xl sm:text-5xl font-medium text-paper leading-tight max-w-3xl">
              Ваш дом строится <em className="text-accent">точно так же</em>
            </h2>
            <p className="mt-3 text-paper/55 text-sm max-w-xl">
              Бригада, кран, миксер и материалы — за 5–7 месяцев из этого места выезжает готовый дом ~120 м².
            </p>
          </div>
        </div>

        {/* Этапы */}
        <div className="absolute right-4 sm:right-8 bottom-16 hidden sm:flex flex-col gap-2.5 w-60">
          {[
            ["Подготовка", tPrep],
            ["Фундамент", tFound],
            ["Кладка стен", tWalls],
            ["Стропила и кровля", tRoof],
            ["Остекление", tOpen],
            ["Сдача", tDone],
          ].map(([label, t], i) => {
            const tv = t as number;
            const active = i === Math.min(5, Math.floor(p * 6));
            return (
              <div key={label as string} className="flex items-center gap-3 transition-opacity duration-300" style={{ opacity: 0.25 + tv * 0.75 }}>
                <span className={`text-[10px] font-bold tabular-nums w-5 ${active ? "text-accent" : "text-paper/40"}`}>{String(i + 1).padStart(2, "0")}</span>
                <div className="flex-1 h-px bg-paper/20 relative overflow-hidden">
                  <div className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${tv * 100}%` }} />
                </div>
                <span className={`text-[11px] font-semibold tracking-[0.12em] uppercase w-32 text-right ${active ? "text-paper" : "text-paper/50"}`}>
                  {label as string}
                </span>
              </div>
            );
          })}
        </div>

        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-paper/50">
          <span className="text-[10px] tracking-[0.2em] uppercase">листайте — стройка идёт</span>
          <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7-7-7M12 3v18" />
          </svg>
        </div>
      </div>
    </section>
  );
}
