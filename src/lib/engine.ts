import * as THREE from "three";

// Движок конфигуратора дома: типы, геометрия плана, сетка комнат, смета.
// UI-независимый модуль — можно использовать в любом вьювере/виджете.

export type Shape = "rect" | "l" | "t";
export type WallMat = "brick" | "aerated" | "ceramic";
export type RoofKind = "gable" | "hip";
export type RoofColor = "graphite" | "brown" | "red";

export interface HouseConfig {
  shape: Shape;
  wallMat: WallMat;
  roofKind: RoofKind;
  roofColor: RoofColor;
  width: number; // м
  depth: number; // м
}

export const WALL_H = 3.0;
export const WALL_NAMES: Record<WallMat, string> = {
  brick: "Кирпич",
  aerated: "Газобетон",
  ceramic: "Керамоблок",
};
export const SHAPE_NAMES: Record<Shape, string> = { rect: "Прямой", l: "Г-образный", t: "Т-образный" };
export const ROOF_NAMES: Record<RoofKind, string> = { gable: "Двускатная", hip: "Вальмовая" };
export const ROOF_COLORS: Record<RoofColor, string> = {
  graphite: "#3d3833",
  brown: "#5d4632",
  red: "#7e3b28",
};

// ---------- Геометрия плана ----------

export interface Vol { w: number; d: number; x: number; z: number }

export function rawVolumes(cfg: HouseConfig): Vol[] {
  const { width: W, depth: D } = cfg;
  if (cfg.shape === "rect") return [{ w: W, d: D, x: 0, z: 0 }];
  if (cfg.shape === "l") {
    // задний бар на всю ширину + переднее крыло слева
    return [
      { w: W, d: D * 0.62, x: 0, z: -D * 0.19 },
      { w: W * 0.55, d: D * 0.38, x: -W * 0.225, z: D * 0.31 },
    ];
  }
  // t: задний бар + центральный "стебель" спереди
  return [
    { w: W, d: D * 0.6, x: 0, z: -D * 0.2 },
    { w: W * 0.5, d: D * 0.4, x: 0, z: D * 0.3 },
  ];
}

export function shapeArea(cfg: HouseConfig): number {
  const W = cfg.width, D = cfg.depth;
  if (cfg.shape === "rect") return W * D;
  if (cfg.shape === "l") return W * D * 0.62 + W * 0.55 * D * 0.38;
  return W * D * 0.6 + W * 0.5 * D * 0.4;
}

// Приводим все формы к одинаковой площади ~W×D
export function volumes(cfg: HouseConfig): Vol[] {
  const target = cfg.width * cfg.depth;
  const s = Math.sqrt(target / shapeArea(cfg));
  return rawVolumes(cfg).map((v) => ({ w: v.w * s, d: v.d * s, x: v.x * s, z: v.z * s }));
}

export function metrics(vols: Vol[]) {
  const area = vols.reduce((a, v) => a + v.w * v.d, 0);
  let perim = vols.reduce((a, v) => a + 2 * (v.w + v.d), 0);
  // вычитаем внутренние (общие) грани
  let shared = 0;
  for (let i = 0; i < vols.length; i++) {
    for (let j = i + 1; j < vols.length; j++) {
      const a = vols[i], b = vols[j];
      const aX1 = a.x - a.w / 2, aX2 = a.x + a.w / 2, aZ1 = a.z - a.d / 2, aZ2 = a.z + a.d / 2;
      const bX1 = b.x - b.w / 2, bX2 = b.x + b.w / 2, bZ1 = b.z - b.d / 2, bZ2 = b.z + b.d / 2;
      // общая граница по z (a перед b или наоборот) с перекрытием по x
      for (const [az, bz] of [[aZ2, bZ1], [bZ2, aZ1]] as const) {
        if (Math.abs(az - bz) < 0.02) {
          const ov = Math.min(aX2, bX2) - Math.max(aX1, bX1);
          if (ov > 0) shared += ov;
        }
      }
      // общая граница по x
      for (const [ax, bx] of [[aX2, bX1], [bX2, aX1]] as const) {
        if (Math.abs(ax - bx) < 0.02) {
          const ov = Math.min(aZ2, bZ2) - Math.max(aZ1, bZ1);
          if (ov > 0) shared += ov;
        }
      }
    }
  }
  perim -= 2 * shared;
  return { area, perim };
}

// ---------- Текстуры (PBR, Poly Haven CC0) ----------

// клон текстуры с нужным тайлингом (метры -> UV)
// ---------- Крыши ----------

export function gableGeometry(span: number, len: number, rh: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-span / 2, 0);
  s.lineTo(0, rh);
  s.lineTo(span / 2, 0);
  s.lineTo(span / 2, -0.35);
  s.lineTo(0, rh - 0.4);
  s.lineTo(-span / 2, -0.35);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  g.translate(0, 0, -len / 2);
  return g;
}

export function hipGeometry(w: number, d: number, rh: number): THREE.BufferGeometry {
  // двускатные скаты + вальмы; конёк по длинной оси
  const hw = w / 2, hd = d / 2;
  const alongX = w >= d;
  const rl = Math.max(0.01, (Math.max(w, d) - Math.min(w, d)) / 2);
  // нормализуем: работаем в координатах, где длина по X
  const L = Math.max(w, d) / 2, S = Math.min(w, d) / 2;
  const e = [
    [-L, 0, -S], [L, 0, -S], [L, 0, S], [-L, 0, S], // eaves
  ];
  const r1 = [-rl, rh, 0], r2 = [rl, rh, 0];
  const tris: number[][][] = [
    [e[3], e[2], r2], [e[3], r2, r1],      // передний скат (z+)
    [e[1], e[0], r1], [e[1], r1, r2],      // задний скат (z-)
    [e[0], e[3], r1],                       // вальма -x
    [e[2], e[1], r2],                       // вальма +x
  ];
  const pos: number[] = [];
  const uvs: number[] = [];
  for (const t of tris) for (const v of t) {
    pos.push(v[0], v[1], v[2]);
    // UV: u поперёк ската (x), v вдоль ската (высота + вылет)
    uvs.push(v[0] * 0.5, (v[1] * 0.8 + Math.abs(v[2]) * 0.6) * 0.5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  if (!alongX) g.rotateY(Math.PI / 2);
  return g;
}

// ---------- Смета ----------

export const PRICES = {
  brickRow: 18.5, brickFace: 26.5,
  aeratedM3: 4200, ceramicM2: 1490,
  cementBag: 420, sandM3: 950, crushedM3: 2100, rebarT: 68500,
  roofGable: 545, roofHip: 690,
};
// ₽/м² под ключ по типу стен (калибровка по типовым проектам)
export const KEY_RATES: Record<WallMat, number> = { brick: 66000, aerated: 60000, ceramic: 82000 };

export interface Estimate { lines: { name: string; qty: string; cost: number }[]; materials: number; turnkey: number }

export function estimate(cfg: HouseConfig, vols: Vol[], m: { area: number; perim: number }): Estimate {
  const wallVol = m.perim * WALL_H * 0.5;
  const roofArea = m.area * (cfg.roofKind === "gable" ? 1.18 : 1.32);
  const concrete = m.area * 0.34;
  const lines: Estimate["lines"] = [];
  const add = (name: string, qty: string, cost: number) => lines.push({ name, qty, cost: Math.round(cost) });

  if (cfg.wallMat === "brick") {
    const qty = Math.ceil(wallVol * 430);
    const row = Math.round(qty * 0.75), face = qty - row;
    add("Кирпич рядовой М150", `${row.toLocaleString("ru-RU")} шт`, row * PRICES.brickRow);
    add("Кирпич облицовочный", `${face.toLocaleString("ru-RU")} шт`, face * PRICES.brickFace);
  } else if (cfg.wallMat === "aerated") {
    const m3 = Math.ceil(m.perim * WALL_H * 0.2 * 10) / 10;
    add("Газобетон D500 200 мм", `${m3} м³`, m3 * PRICES.aeratedM3);
  } else {
    const m2 = Math.ceil(m.perim * WALL_H);
    add("Керамоблок Porotherm 51", `${m2} м²`, m2 * PRICES.ceramicM2);
  }

  add("Цемент М500", `${Math.ceil(concrete * 6)} мешков`, Math.ceil(concrete * 6) * PRICES.cementBag);
  add("Песок", `${Math.ceil(concrete * 0.5)} м³`, Math.ceil(concrete * 0.5) * PRICES.sandM3);
  add("Щебень", `${Math.ceil(concrete * 0.9)} м³`, Math.ceil(concrete * 0.9) * PRICES.crushedM3);
  add("Арматура А500С", `${Math.round(concrete * 0.04 * 10) / 10} т`, concrete * 0.04 * PRICES.rebarT);
  add(cfg.roofKind === "gable" ? "Металлочерепица" : "Гибкая черепица", `${Math.ceil(roofArea)} м²`, roofArea * (cfg.roofKind === "gable" ? PRICES.roofGable : PRICES.roofHip));
  if (cfg.wallMat !== "brick") {
    add("Утеплитель стен", `${Math.ceil((m.perim * WALL_H) / 6)} уп.`, Math.ceil(m.perim * WALL_H / 6) * 2100);
  }

  const materials = lines.reduce((a, l) => a + l.cost, 0);
  let turnkey = Math.round((m.area * KEY_RATES[cfg.wallMat]) / 10000) * 10000;
  if (cfg.roofKind === "hip") turnkey = Math.round(turnkey * 1.04 / 10000) * 10000;
  if (cfg.shape !== "rect") turnkey = Math.round(turnkey * 1.03 / 10000) * 10000; // сложнее планировка
  return { lines, materials, turnkey };
}

export const fmt = (n: number) => n.toLocaleString("ru-RU") + " ₽";

// ---------- Планировка комнат ----------

export const CELL = 1.5; // ячейка сетки, м

export type RoomType = "bedroom" | "living" | "kitchen" | "bath" | "study";

export interface Room { id: number; type: RoomType; cx: number; cz: number; cw: number; cd: number }

export interface Openings {
  front: { win: number; door: number }; // door: 0..2 (левее/центр/правее)
  back: { win: number };
  left: { win: number };
  right: { win: number };
}

export const ROOM_META: Record<RoomType, { label: string; cw: number; cd: number; color: string }> = {
  bedroom: { label: "Спальня", cw: 3, cd: 3, color: "#d98e5f" },
  living: { label: "Гостиная", cw: 4, cd: 3, color: "#7d9b76" },
  kitchen: { label: "Кухня", cw: 3, cd: 2, color: "#c2a24a" },
  bath: { label: "Санузел", cw: 2, cd: 2, color: "#6f9bb5" },
  study: { label: "Кабинет", cw: 3, cd: 2, color: "#9b7fb8" },
};
export const ROOM_TYPES = Object.keys(ROOM_META) as RoomType[];

export interface Grid { ox: number; oz: number; gx: number; gz: number }

export function gridInfo(vols: Vol[]): Grid {
  const minX = Math.min(...vols.map((v) => v.x - v.w / 2));
  const minZ = Math.min(...vols.map((v) => v.z - v.d / 2));
  const maxX = Math.max(...vols.map((v) => v.x + v.w / 2));
  const maxZ = Math.max(...vols.map((v) => v.z + v.d / 2));
  return { ox: minX, oz: minZ, gx: Math.ceil((maxX - minX) / CELL), gz: Math.ceil((maxZ - minZ) / CELL) };
}

export function cellCenter(g: Grid, cx: number, cz: number) {
  return { x: g.ox + (cx + 0.5) * CELL, z: g.oz + (cz + 0.5) * CELL };
}

export function cellValid(vols: Vol[], g: Grid, cx: number, cz: number): boolean {
  if (cx < 0 || cz < 0 || cx >= g.gx || cz >= g.gz) return false;
  const { x, z } = cellCenter(g, cx, cz);
  return vols.some((v) => Math.abs(x - v.x) <= v.w / 2 - 0.05 && Math.abs(z - v.z) <= v.d / 2 - 0.05);
}

export function roomCells(room: Room): [number, number][] {
  const out: [number, number][] = [];
  for (let x = room.cx; x < room.cx + room.cw; x++)
    for (let z = room.cz; z < room.cz + room.cd; z++) out.push([x, z]);
  return out;
}

export function occupancy(rooms: Room[]): Map<string, number> {
  const map = new Map<string, number>();
  rooms.forEach((r) => roomCells(r).forEach(([x, z]) => map.set(`${x},${z}`, r.id)));
  return map;
}

export function canPlace(rooms: Room[], vols: Vol[], g: Grid, type: RoomType, cx: number, cz: number): boolean {
  const meta = ROOM_META[type];
  if (cx < 0 || cz < 0 || cx + meta.cw > g.gx || cz + meta.cd > g.gz) return false;
  const occ = occupancy(rooms);
  for (let x = cx; x < cx + meta.cw; x++)
    for (let z = cz; z < cz + meta.cd; z++) {
      if (!cellValid(vols, g, x, z) || occ.has(`${x},${z}`)) return false;
    }
  return true;
}

// проверка прямоугольника cw×cd: внутри контура и без пересечений (exceptId — игнорируемая комната)
export function rectFree(
  rooms: Room[], vols: Vol[], g: Grid,
  exceptId: number, cx: number, cz: number, cw: number, cd: number
): boolean {
  if (cx < 0 || cz < 0 || cx + cw > g.gx || cz + cd > g.gz) return false;
  const occ = occupancy(rooms);
  for (let x = cx; x < cx + cw; x++)
    for (let z = cz; z < cz + cd; z++) {
      if (!cellValid(vols, g, x, z)) return false;
      const id = occ.get(`${x},${z}`);
      if (id !== undefined && id !== exceptId) return false;
    }
  return true;
}

// можно ли поставить комнату в позицию (с учётом её текущего места)
export function canPlaceRoom(rooms: Room[], vols: Vol[], g: Grid, room: Room, cx: number, cz: number, cw = room.cw, cd = room.cd): boolean {
  return rectFree(rooms, vols, g, room.id, cx, cz, cw, cd);
}

export function roomAt(rooms: Room[], cx: number, cz: number): Room | undefined {
  return rooms.find((r) => cx >= r.cx && cx < r.cx + r.cw && cz >= r.cz && cz < r.cz + r.cd);
}

export function roomWorldRect(g: Grid, room: Room) {
  return {
    x0: g.ox + room.cx * CELL, z0: g.oz + room.cz * CELL,
    x1: g.ox + (room.cx + room.cw) * CELL, z1: g.oz + (room.cz + room.cd) * CELL,
    cx: g.ox + (room.cx + room.cw / 2) * CELL, cz: g.oz + (room.cz + room.cd / 2) * CELL,
    w: room.cw * CELL, d: room.cd * CELL,
  };
}

// сколько сторон прямоугольника комнаты прилегают к наружному контуру
// (больше = комната «вжата» в стену, планировка выглядит аккуратнее)
function wallScore(rooms: Room[], vols: Vol[], g: Grid, cx: number, cz: number, cw: number, cd: number): number {
  const occ = occupancy(rooms);
  let score = 0;
  const edgeCells: [number, number][] = [];
  for (let x = cx; x < cx + cw; x++) { edgeCells.push([x, cz - 1], [x, cz + cd]); }
  for (let z = cz; z < cz + cd; z++) { edgeCells.push([cx - 1, z], [cx + cw, z]); }
  for (const [x, z] of edgeCells) {
    if (x < 0 || z < 0 || x >= g.gx || z >= g.gz) { score++; continue; }
    if (!cellValid(vols, g, x, z)) score++;
    else if (occ.has(`${x},${z}`)) score += 0.4; // соседняя комната — тоже хорошо
  }
  return score;
}

// дефолтная расстановка: комнаты прижимаем к стенам, крупные — первыми
export function defaultRooms(vols: Vol[], g: Grid): Room[] {
  const rooms: Room[] = [];
  let id = 1;
  const plan: RoomType[] = ["living", "bedroom", "bedroom", "kitchen", "study", "bath"];
  for (const t of plan) {
    const meta = ROOM_META[t];
    let best: { x: number; z: number; score: number } | null = null;
    for (let z = 0; z <= g.gz - meta.cd; z++)
      for (let x = 0; x <= g.gx - meta.cw; x++) {
        if (!canPlace(rooms, vols, g, t, x, z)) continue;
        const score = wallScore(rooms, vols, g, x, z, meta.cw, meta.cd);
        // при равном счёте — ближе к верху/левому краю
        const rank = score * 100 - z * 2 - x * 0.5;
        if (!best || rank > best.score) best = { x, z, score: rank };
      }
    if (best) {
      rooms.push({ id: id++, type: t, cx: best.x, cz: best.z, cw: meta.cw, cd: meta.cd });
    }
  }
  return rooms;
}

