"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Sky, useTexture } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, BrightnessContrast } from "@react-three/postprocessing";
import * as THREE from "three";
import {
  CELL,
  Estimate,
  Grid,
  HouseConfig,
  KEY_RATES,
  Openings,
  PRICES,
  ROOF_COLORS,
  ROOF_NAMES,
  ROOM_META,
  ROOM_TYPES,
  RoofColor,
  RoofKind,
  Room,
  RoomType,
  SHAPE_NAMES,
  Shape,
  Vol,
  WALL_H,
  WALL_NAMES,
  WallMat,
  canPlace,
  canPlaceRoom,
  rectFree,
  cellCenter,
  cellValid,
  defaultRooms,
  estimate,
  fmt,
  gableGeometry,
  hipGeometry,
  gridInfo,
  metrics,
  occupancy,
  rawVolumes,
  roomAt,
  roomCells,
  shapeArea,
  volumes,
} from "@/lib/engine";

import Link from "next/link";

// Конфигуратор дома: клиент сам собирает планировку, материал стен и крышу —
// видит живую 3D-модель и ориентировочную смету.

// ---------- 3D ----------

// наружная ли грань объёма
// ---------- Текстуры (PBR, Poly Haven CC0) ----------

function useTexSet(prefix: string, maps: string[]) {
  const textures = useTexture(maps.map((m) => `/textures/${prefix}_${m}.jpg`));
  return useMemo(() => {
    const set: Record<string, THREE.Texture> = {};
    maps.forEach((m, i) => {
      const t = textures[i];
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      if (m === "diff") t.colorSpace = THREE.SRGBColorSpace;
      set[m] = t;
    });
    return set;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textures]);
}

// клон текстуры с нужным тайлингом (метры -> UV)
function tiled(t: THREE.Texture | undefined, rx: number, ry: number): THREE.Texture | undefined {
  if (!t) return undefined;
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
}

function isExterior(vols: Vol[], idx: number, dx: number, dz: number): boolean {
  const v = vols[idx];
  const px = v.x + dx * (v.w / 2 + 0.4);
  const pz = v.z + dz * (v.d / 2 + 0.4);
  return !vols.some((o, i) =>
    i !== idx &&
    px >= o.x - o.w / 2 - 0.01 && px <= o.x + o.w / 2 + 0.01 &&
    pz >= o.z - o.d / 2 - 0.01 && pz <= o.z + o.d / 2 + 0.01
  );
}

// Наружные стены «каркасом»: панели по граням объёмов с вырезанными
// оконными и дверным проёмами (используется в режиме интерьера).
const WALL_T = 0.35;
const Y_BOT = 0.55;
const Y_TOP = 0.55 + WALL_H;

function ShellWalls({ vols, openings, wallMats }: { vols: Vol[]; openings: Openings; wallMats: THREE.Material[] }) {
  const frameMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8d2c4", roughness: 0.7 }), []);
  const sillMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cfc8b8", roughness: 0.8 }), []);

  type Opening = { t: number; w: number; y0: number; y1: number; kind: "win" | "door" };
  type Panel = {
    key: string; mat: THREE.Material; alongX: boolean;
    coord: number;   // постоянная координата плоскости стены
    inw: number;     // направление внутрь объёма по нормали (+1/-1)
    center: number;  // центр пролёта вдоль стены
    len: number;
    opens: Opening[];
  };

  const panels = useMemo<Panel[]>(() => {
    const DIRS: Record<"front" | "back" | "left" | "right", [number, number]> = {
      front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0],
    };
    const DOOR_FRACS = [0.3, 0.5, 0.7];
    const out: Panel[] = [];
    (Object.keys(DIRS) as (keyof typeof DIRS)[]).forEach((dirName) => {
      const [dx, dz] = DIRS[dirName];
      const alongZ = dx !== 0;
      const winTotal = openings[dirName].win;
      const isFront = dirName === "front";
      const doorSlot = isFront ? openings.front.door : -1;
      const faces = vols
        .map((v, i) => ({ v, i, len: (alongZ ? v.d : v.w) }))
        .filter(({ i }) => isExterior(vols, i, dx, dz));
      if (!faces.length) return;
      const sumLen = faces.reduce((a, f) => a + f.len, 0);
      let doorFace = -1, doorT = 0, doorLen = 0;
      if (isFront) {
        let bestZ = -Infinity;
        faces.forEach((f, fi) => {
          const zf = f.v.z + f.v.d / 2;
          if (zf > bestZ) { bestZ = zf; doorFace = fi; doorLen = f.len; }
        });
        doorT = (DOOR_FRACS[doorSlot] - 0.5) * doorLen;
      }
      faces.forEach((f, fi) => {
        const { v, i } = f;
        let n = Math.round((winTotal * f.len) / sumLen);
        if (fi === faces.length - 1) {
          const used = faces.slice(0, -1).reduce((a, ff, fj) => a + Math.round((winTotal * ff.len) / sumLen), 0);
          n = Math.max(0, winTotal - used);
        }
        const opens: Opening[] = [];
        if (fi === doorFace) opens.push({ t: doorT, w: 1.15, y0: 0.62, y1: 3.08, kind: "door" });
        const usable = f.len - 2.0;
        for (let k = 0; k < n; k++) {
          const t = -usable / 2 + ((k + 0.5) * usable) / n;
          if (fi === doorFace && Math.abs(t - doorT) < 1.8) continue;
          opens.push({ t, w: 1.5, y0: 1.6, y1: 3.0, kind: "win" });
        }
        opens.sort((a, b) => a.t - b.t);
        const alongX = !alongZ;
        const outer = alongX ? v.z + dz * (v.d / 2) : v.x + dx * (v.w / 2);
        out.push({
          key: `${dirName}-${i}`,
          mat: wallMats[i],
          alongX,
          coord: outer - (alongX ? dz : dx) * (WALL_T / 2),
          inw: -(alongX ? dz : dx),
          center: alongX ? v.x : v.z,
          len: f.len,
          opens,
        });
      });
    });
    return out;
  }, [vols, openings, wallMats]);

  const items: React.ReactNode[] = [];
  let key = 0;
  for (const p of panels) {
    // резка пролёта на простенки и проёмы
    const pieces: { a: number; b: number; y0: number; y1: number }[] = [];
    let cur = -p.len / 2;
    const pier = (a: number, b: number) => { if (b - a > 0.03) pieces.push({ a, b, y0: Y_BOT, y1: Y_TOP }); };
    for (const o of p.opens) {
      pier(cur, o.t - o.w / 2);
      if (o.y0 - Y_BOT > 0.03) pieces.push({ a: o.t - o.w / 2, b: o.t + o.w / 2, y0: Y_BOT, y1: o.y0 });
      if (Y_TOP - o.y1 > 0.03) pieces.push({ a: o.t - o.w / 2, b: o.t + o.w / 2, y0: o.y1, y1: Y_TOP });
      cur = o.t + o.w / 2;
    }
    pier(cur, p.len / 2);

    const place = (a: number, b: number, y0: number, y1: number) => {
      const mid = (a + b) / 2, ulen = b - a, yc = (y0 + y1) / 2, hh = y1 - y0;
      const pos: [number, number, number] = p.alongX
        ? [p.center + mid, yc, p.coord]
        : [p.coord, yc, p.center + mid];
      const size: [number, number, number] = p.alongX ? [ulen, hh, WALL_T] : [WALL_T, hh, ulen];
      items.push(<mesh key={key++} position={pos} castShadow receiveShadow material={p.mat}><boxGeometry args={size} /></mesh>);
    };
    pieces.forEach((pc) => place(pc.a, pc.b, pc.y0, pc.y1));

    // рамки проёмов с обеих граней стены
    const innerCoord = p.coord + p.inw * (WALL_T / 2);
    const outerCoord = p.coord - p.inw * (WALL_T / 2);
    for (const o of p.opens) {
      const mid = o.t, hw = o.w / 2;
      for (const side of [innerCoord + p.inw * 0.04, outerCoord - p.inw * 0.04]) {
        const trim = (a: number, b: number, y0: number, y1: number) => {
          const tm = (a + b) / 2, tl = b - a, ty = (y0 + y1) / 2, th = y1 - y0;
          const tp: [number, number, number] = p.alongX ? [p.center + tm, ty, side] : [side, ty, p.center + tm];
          const ts: [number, number, number] = p.alongX ? [tl, th, 0.08] : [0.08, th, tl];
          items.push(<mesh key={key++} position={tp} material={frameMat}><boxGeometry args={ts} /></mesh>);
        };
        trim(mid - hw - 0.05, mid - hw + 0.04, o.y0 - 0.05, o.y1 + 0.05);
        trim(mid + hw - 0.04, mid + hw + 0.05, o.y0 - 0.05, o.y1 + 0.05);
        trim(mid - hw - 0.05, mid + hw + 0.05, o.y1 - 0.04, o.y1 + 0.05);
        trim(mid - hw - 0.05, mid + hw + 0.05, o.y0 - 0.05, o.y0 + 0.04);
      }
      // подоконник для окон (изнутри)
      if (o.kind === "win") {
        const sp: [number, number, number] = p.alongX ? [p.center + mid, o.y0 - 0.03, innerCoord + p.inw * 0.1] : [innerCoord + p.inw * 0.1, o.y0 - 0.03, p.center + mid];
        const ss: [number, number, number] = p.alongX ? [o.w + 0.3, 0.07, 0.22] : [0.22, 0.07, o.w + 0.3];
        items.push(<mesh key={key++} position={sp} castShadow material={sillMat}><boxGeometry args={ss} /></mesh>);
      }
    }
  }
  return <group>{items}</group>;
}

function HouseModel({ cfg, rooms, openings, interior, paint }: { cfg: HouseConfig; rooms: Room[]; openings: Openings; interior: boolean; paint: string }) {
  const vols = useMemo(() => volumes(cfg), [cfg]);
  const grid = useMemo(() => gridInfo(vols), [vols]);

  // PBR-текстуры (Poly Haven, CC0): diff/nor/rough
  const brickSet = useTexSet("brick", ["diff", "nor", "rough"]);
  const aeratedSet = useTexSet("aerated", ["diff", "nor", "rough"]);
  const ceramicSet = useTexSet("ceramic", ["diff", "nor", "rough"]);
  const roofSet = useTexSet("roof", ["diff", "nor", "rough"]);
  const concreteSet = useTexSet("concrete", ["diff", "rough"]);

  const wallSet = cfg.wallMat === "brick" ? brickSet : cfg.wallMat === "aerated" ? aeratedSet : ceramicSet;
  // тайлинг: ~2м на повтор текстуры
  const wallMats = useMemo(
    () => vols.map((v) => {
      const avg = (v.w + v.d) / 2;
      return new THREE.MeshStandardMaterial({
        map: tiled(wallSet.diff, avg / 2, WALL_H / 2),
        normalMap: tiled(wallSet.nor, avg / 2, WALL_H / 2),
        roughnessMap: tiled(wallSet.rough, avg / 2, WALL_H / 2),
        roughness: 1,
        normalScale: new THREE.Vector2(0.7, 0.7),
      });
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vols, wallSet]
  );
  const concreteMats = useMemo(
    () => vols.map((v) => {
      const avg = (v.w + v.d) / 2;
      return new THREE.MeshStandardMaterial({
        map: tiled(concreteSet.diff, avg / 2, 0.55 / 2),
        roughnessMap: tiled(concreteSet.rough, avg / 2, 0.55 / 2),
        roughness: 1,
        color: "#b5aea2",
      });
    }),
    [vols, concreteSet]
  );
  const partitionMat = useMemo(() => new THREE.MeshStandardMaterial({ color: paint, roughness: 0.9 }), [paint]);

  // перегородки: ребро сетки — стена там, где по разные стороны разные зоны.
  // Соседние сегменты одной линии склеиваются в стену, в середине — дверной проём.
  const partitions = useMemo(() => {
    const empty = { segs: [] as { x1: number; z1: number; x2: number; z2: number }[], headers: [] as { x: number; z: number; len: number; alongX: boolean }[], doors: [] as { x: number; z: number }[] };
    if (!interior) return empty;
    const occ = occupancy(rooms);
    const occAt = (x: number, z: number) => occ.get(`${x},${z}`) ?? 0;
    const validAt = (x: number, z: number) => cellValid(vols, grid, x, z);
    const wx = (cx: number) => grid.ox + cx * CELL;
    const wz = (cz: number) => grid.oz + cz * CELL;
    // 1) Собираем все границы зон → сплошные стены (интервалы по линиям сетки)
    type Iv = { line: number; a: number; b: number; ida: number; idb: number };
    const horiz: Iv[] = [];
    const vert: Iv[] = [];
    for (let z = 0; z < grid.gz; z++)
      for (let x = 0; x < grid.gx; x++) {
        if (!validAt(x, z)) continue;
        const id = occAt(x, z);
        if (x + 1 < grid.gx && validAt(x + 1, z)) {
          const nid = occAt(x + 1, z);
          // общий край — вертикальная стена x=const, пролёт по z
          if (nid !== id) vert.push({ line: wx(x + 1), a: wz(z), b: wz(z + 1), ida: id, idb: nid });
        }
        if (z + 1 < grid.gz && validAt(x, z + 1)) {
          const nid = occAt(x, z + 1);
          // общий край — горизонтальная стена z=const, пролёт по x
          if (nid !== id) horiz.push({ line: wz(z + 1), a: wx(x), b: wx(x + 1), ida: id, idb: nid });
        }
      }
    type Run = { line: number; a: number; b: number; alongX: boolean; items: Iv[] };
    const runs: Run[] = [];
    const build = (list: Iv[], alongX: boolean) => {
      const byLine = new Map<number, Iv[]>();
      for (const iv of list) (byLine.get(iv.line) ?? byLine.set(iv.line, []).get(iv.line)!).push(iv);
      for (const [line, items] of byLine) {
        items.sort((p, q) => p.a - q.a);
        let cur: Run | null = null;
        for (const it of items) {
          if (cur && it.a <= cur.b + 1e-6) { cur.b = Math.max(cur.b, it.b); cur.items.push(it); }
          else { if (cur) runs.push(cur); cur = { line, a: it.a, b: it.b, alongX, items: [it] }; }
        }
        if (cur) runs.push(cur);
      }
    };
    build(horiz, true);
    build(vert, false);

    // 2) Двери: ровно один проём на комнату.
    //    Лучший вариант — граница с коридором (zone 0); если комната со всех
    //    сторон окружена другими комнатами — дверь в соседнюю (иначе она «запечатана»).
    const DOOR_W = 0.95;
    type Cand = { line: number; alongX: boolean; a: number; b: number; score: number };
    const gaps: { line: number; alongX: boolean; c: number }[] = [];
    for (const room of rooms) {
      const cands: Cand[] = [];
      for (const run of runs) {
        let open = false, sa = 0, sb = 0, sOther = -1, sLine = 0, sAlong = false;
        const flush = () => {
          if (!open) return;
          const len = sb - sa;
          if (len >= 1.2) cands.push({ line: sLine, alongX: sAlong, a: sa, b: sb, score: (sOther === 0 ? 1000 : 0) + len });
          open = false;
        };
        for (const it of run.items) {
          const touch = it.ida === room.id || it.idb === room.id;
          const other = it.ida === room.id ? it.idb : it.ida;
          if (!touch) { flush(); continue; }
          if (open && other === sOther && it.a <= sb + 1e-6) sb = Math.max(sb, it.b);
          else { flush(); open = true; sa = it.a; sb = it.b; sOther = other; sLine = run.line; sAlong = run.alongX; }
        }
        flush();
      }
      const best = cands.sort((p, q) => q.score - p.score)[0];
      if (best) gaps.push({ line: best.line, alongX: best.alongX, c: (best.a + best.b) / 2 });
    }

    // 3) Вырезаем проёмы из готовых стен + перемычки сверху
    const segs: typeof empty.segs = [];
    const headers: typeof empty.headers = [];
    const doors: typeof empty.doors = [];
    const h = DOOR_W / 2;
    for (const run of runs) {
      const gs = gaps
        .filter((g) => g.line === run.line && g.alongX === run.alongX && g.c - h > run.a && g.c + h < run.b)
        .sort((p, q) => p.c - q.c);
      let cur = run.a;
      const push = (a: number, b: number) => {
        if (b - a <= 0.05) return;
        segs.push(run.alongX ? { x1: a, z1: run.line, x2: b, z2: run.line } : { x1: run.line, z1: a, x2: run.line, z2: b });
      };
      for (const g of gs) {
        push(cur, g.c - h);
        headers.push({ x: run.alongX ? g.c : run.line, z: run.alongX ? run.line : g.c, len: DOOR_W, alongX: run.alongX });
        doors.push({ x: run.alongX ? g.c : run.line, z: run.alongX ? run.line : g.c });
        cur = g.c + h;
      }
      push(cur, run.b);
    }

    // 4) Примыкания: если в торец стены упирается перпендикулярная стена,
    //    которая продолжается дальше (Т-образный стык), подрезаем конец
    //    на половину толщины — перегородки не перекрываются.
    //    В углах (обе стены заканчиваются в одной точке) не трогаем —
    //    там стык и так чистый.
    const JT = 0.075;
    type W = { x1: number; z1: number; x2: number; z2: number; alongX: boolean };
    const obstacles: W[] = [
      ...segs.map((g) => ({ ...g, alongX: g.z1 === g.z2 })),
      ...headers.map((h) => (h.alongX
        ? { x1: h.x - h.len / 2, z1: h.z, x2: h.x + h.len / 2, z2: h.z, alongX: true }
        : { x1: h.x, z1: h.z - h.len / 2, x2: h.x, z2: h.z + h.len / 2, alongX: false })),
    ];
    // проходит ли перпендикулярная стена w сквозь точку (px,pz) (строго внутри её пролёта)
    const crosses = (w: W, px: number, pz: number) => {
      if (w.alongX) return Math.abs(w.z1 - pz) < 0.02 && Math.min(w.x1, w.x2) < px - 0.02 && Math.max(w.x1, w.x2) > px + 0.02;
      return Math.abs(w.x1 - px) < 0.02 && Math.min(w.z1, w.z2) < pz - 0.02 && Math.max(w.z1, w.z2) > pz + 0.02;
    };
    const trim = (g: { x1: number; z1: number; x2: number; z2: number }) => {
      const alongX = g.z1 === g.z2;
      let { x1, z1, x2, z2 } = g;
      const perp = obstacles.filter((w) => w.alongX !== alongX);
      // концы: a=(x1,z1), b=(x2,z2)
      if (perp.some((w) => crosses(w, x1, z1))) { if (alongX) x1 += JT; else z1 += JT; }
      if (perp.some((w) => crosses(w, x2, z2))) { if (alongX) x2 -= JT; else z2 -= JT; }
      return { x1, z1, x2, z2 };
    };
    // 5) Наружные стены: торец перегородки, выходящий на наружную грань,
    //    утапливаем в толщу стены (внутренняя грань + небольшой заход),
    //    чтобы перегородка и наружная стена не накладывались и не торчали.
    const EMBED = WALL_T - 0.02;
    const seal = (g: { x1: number; z1: number; x2: number; z2: number }) => {
      const alongX = g.z1 === g.z2;
      let { x1, z1, x2, z2 } = g;
      const fix = (px: number, pz: number, axis: "x" | "z") => {
        for (let i = 0; i < vols.length; i++) {
          const v = vols[i];
          if (axis === "x") {
            for (const sx of [1, -1] as const) {
              const face = v.x + sx * (v.w / 2);
              if (Math.abs(px - face) < 0.04 && pz >= v.z - v.d / 2 - 0.04 && pz <= v.z + v.d / 2 + 0.04 && isExterior(vols, i, sx, 0))
                return px - sx * EMBED;
            }
          } else {
            for (const sz of [1, -1] as const) {
              const face = v.z + sz * (v.d / 2);
              if (Math.abs(pz - face) < 0.04 && px >= v.x - v.w / 2 - 0.04 && px <= v.x + v.w / 2 + 0.04 && isExterior(vols, i, 0, sz))
                return pz - sz * EMBED;
            }
          }
        }
        return null;
      };
      if (alongX) {
        const nx1 = fix(x1, z1, "x"); if (nx1 != null) x1 = nx1;
        const nx2 = fix(x2, z2, "x"); if (nx2 != null) x2 = nx2;
      } else {
        const nz1 = fix(x1, z1, "z"); if (nz1 != null) z1 = nz1;
        const nz2 = fix(x2, z2, "z"); if (nz2 != null) z2 = nz2;
      }
      return { x1, z1, x2, z2 };
    };
    const segs2 = segs.map(trim).map(seal).filter((g) => Math.hypot(g.x2 - g.x1, g.z2 - g.z1) > 0.05);
    const headers2 = headers.map((h) => {
      const g = trim(h.alongX
        ? { x1: h.x - h.len / 2, z1: h.z, x2: h.x + h.len / 2, z2: h.z }
        : { x1: h.x, z1: h.z - h.len / 2, x2: h.x, z2: h.z + h.len / 2 });
      const len = Math.hypot(g.x2 - g.x1, g.z2 - g.z1);
      return { x: (g.x1 + g.x2) / 2, z: (g.z1 + g.z2) / 2, len, alongX: h.alongX };
    });
    return { segs: segs2, headers: headers2, doors };
  }, [interior, rooms, vols, grid]);

  const roofMat = useMemo(() => new THREE.MeshStandardMaterial({
    map: tiled(roofSet.diff, 0.5, 0.5),
    normalMap: tiled(roofSet.nor, 0.5, 0.5),
    roughnessMap: tiled(roofSet.rough, 0.5, 0.5),
    color: ROOF_COLORS[cfg.roofColor],
    roughness: 0.9,
    metalness: 0.25,
  }), [roofSet, cfg.roofColor]);
  const plinthMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5c5348", roughness: 0.95 }), []);
  // фронтоны под скатами (закрывают «дырки» по торцам двускатной крыши)
  const gableMat = useMemo(() => new THREE.MeshStandardMaterial({
    map: tiled(wallSet.diff, 0.5, 0.5),
    normalMap: tiled(wallSet.nor, 0.5, 0.5),
    roughnessMap: tiled(wallSet.rough, 0.5, 0.5),
    roughness: 1,
    normalScale: new THREE.Vector2(0.7, 0.7),
    side: THREE.DoubleSide,
  }), [wallSet]);

  const gableWalls = useMemo(() => vols.map((v) => {
    const cross = Math.min(v.w, v.d) + 0.8;
    const rh = (Math.min(v.w, v.d) * 0.32 + 0.9) * 0.94;
    const alongX = v.w >= v.d;
    const shape = new THREE.Shape();
    shape.moveTo(-cross / 2, 0);
    shape.lineTo(0, rh);
    shape.lineTo(cross / 2, 0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false });
    geo.translate(0, 0, -0.09);
    return { geo, alongX };
  }), [vols]);

  // крыши для каждого объёма
  const roofs = useMemo(() => vols.map((v) => {
    const span = Math.min(v.w, v.d) + 1.1;
    const len = Math.max(v.w, v.d) + 1.1;
    const rh = Math.min(v.w, v.d) * 0.32 + 0.9;
    return cfg.roofKind === "gable"
      ? { geo: gableGeometry(span, len, rh), rotY: v.w >= v.d ? Math.PI / 2 : 0, ridgeAlongX: v.w >= v.d }
      : { geo: hipGeometry(v.w + 1.1, v.d + 1.1, rh), rotY: 0, ridgeAlongX: true };
  }), [vols, cfg.roofKind]);

  return (
    <group>
      {/* фундамент */}
      {vols.map((v, i) => (
        <mesh key={`f${i}`} position={[v.x, 0.28, v.z]} castShadow receiveShadow material={concreteMats[i]}>
          <boxGeometry args={[v.w + 0.5, 0.55, v.d + 0.5]} />
        </mesh>
      ))}

      {/* цоколь */}
      {vols.map((v, i) => (
        <mesh key={`p${i}`} position={[v.x, 0.62, v.z]} castShadow={!interior} receiveShadow material={plinthMat}>
          <boxGeometry args={[v.w + 0.08, 0.5, v.d + 0.08]} />
        </mesh>
      ))}

      {/* наружные стены-панели с реальными проёмами (окна + входная дверь) — в обоих режимах */}
      <ShellWalls vols={vols} openings={openings} wallMats={wallMats} />

      {/* фронтоны (только для двускатной крыши) */}
      {!interior && cfg.roofKind === "gable" && vols.map((v, i) => {
        const wallTop = 0.55 + WALL_H;
        const { geo, alongX } = gableWalls[i];
        return alongX ? (
          <group key={`g${i}`}>
            <mesh geometry={geo} position={[v.x + v.w / 2, wallTop, v.z]} rotation={[0, Math.PI / 2, 0]} castShadow material={gableMat} />
            <mesh geometry={geo} position={[v.x - v.w / 2, wallTop, v.z]} rotation={[0, -Math.PI / 2, 0]} castShadow material={gableMat} />
          </group>
        ) : (
          <group key={`g${i}`}>
            <mesh geometry={geo} position={[v.x, wallTop, v.z + v.d / 2]} castShadow material={gableMat} />
            <mesh geometry={geo} position={[v.x, wallTop, v.z - v.d / 2]} rotation={[0, Math.PI, 0]} castShadow material={gableMat} />
          </group>
        );
      })}

      {/* крыши */}
      {!interior && vols.map((v, i) => (
        <group key={`r${i}`}>
          <mesh
            geometry={roofs[i].geo}
            position={[v.x, 0.55 + WALL_H, v.z]}
            rotation={[0, roofs[i].rotY, 0]}
            castShadow
            material={roofMat}
          />
          {/* конёк */}
          {cfg.roofKind === "gable" && (() => {
            const ridgeLen = Math.max(v.w, v.d) + 1.0;
            const ridgeH = 0.55 + WALL_H + (Math.min(v.w, v.d) * 0.32 + 0.9);
            const alongX = v.w >= v.d;
            return (
              <mesh position={[v.x, ridgeH, v.z]} castShadow>
                <boxGeometry args={alongX ? [ridgeLen, 0.2, 0.45] : [0.45, 0.2, ridgeLen]} />
                <meshStandardMaterial color="#8a6a45" roughness={0.6} />
              </mesh>
            );
          })()}
        </group>
      ))}

      {/* дымоход на самом большом объёме */}
      {!interior && (() => {
        const big = vols.reduce((a, b) => (a.w * a.d > b.w * b.d ? a : b));
        const roofH = Math.min(big.w, big.d) * 0.32 + 0.9;
        return (
          <group position={[big.x + big.w / 2 - 1.1, 0, big.z - big.d / 2 + 1.1]}>
            <mesh position={[0, 0.55 + WALL_H + roofH * 0.45, 0]} castShadow>
              <boxGeometry args={[0.65, roofH * 1.05, 0.65]} />
              <meshStandardMaterial color="#6b5a48" roughness={0.95} />
            </mesh>
            <mesh position={[0, 0.55 + WALL_H + roofH * 1.08, 0]} castShadow>
              <boxGeometry args={[0.9, 0.15, 0.9]} />
              <meshStandardMaterial color="#4a3d30" />
            </mesh>
          </group>
        );
      })()}

      {/* ===== ИНТЕРЬЕР ===== */}
      {interior && (
        <group>
          {/* внутренние перегородки с дверными проёмами */}
          {partitions.segs.map((sg, i) => {
            const len = Math.hypot(sg.x2 - sg.x1, sg.z2 - sg.z1);
            const ang = Math.atan2(sg.z2 - sg.z1, sg.x2 - sg.x1);
            return (
              <mesh
                key={`pt${i}`}
                position={[(sg.x1 + sg.x2) / 2, 0.885 + 1.33, (sg.z1 + sg.z2) / 2]}
                rotation={[0, -ang, 0]}
                castShadow
                material={partitionMat}
              >
                <boxGeometry args={[len, 2.66, 0.15]} />
              </mesh>
            );
          })}
          {/* перемычки над дверными проёмами */}
          {partitions.headers.map((h, i) => (
            <mesh
              key={`hdr${i}`}
              position={[h.x, 0.885 + 2.05 + 0.3, h.z]}
              rotation={[0, h.alongX ? 0 : Math.PI / 2, 0]}
              castShadow
              material={partitionMat}
            >
              <boxGeometry args={[h.len + 0.24, 0.6, 0.15]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

// анимация появления при пересборке конфига (remount по key)
function PopIn({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const born = useRef(0);
  useFrame(() => {
    if (!ref.current) return;
    if (!born.current) born.current = performance.now();
    const t = Math.min(1, (performance.now() - born.current) / 380);
    const e = 1 - Math.pow(1 - t, 3); // easeOutCubic
    ref.current.scale.setScalar(Math.max(0.001, e));
    ref.current.visible = t > 0.01;
  });
  return <group ref={ref}>{children}</group>;
}

// Дерево: ствол + крона из low-poly икосаэдров
function Tree({ pos, s = 1 }: { pos: [number, number, number]; s?: number }) {
  const trunkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a4632", roughness: 1, flatShading: true }), []);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3e5c33", roughness: 0.9, flatShading: true }), []);
  const leafMat2 = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a6b3a", roughness: 0.9, flatShading: true }), []);
  return (
    <group position={pos} scale={s}>
      <mesh position={[0, 1.1, 0]} castShadow material={trunkMat}>
        <cylinderGeometry args={[0.16, 0.24, 2.2, 7]} />
      </mesh>
      <mesh position={[0, 2.9, 0]} castShadow material={leafMat}>
        <icosahedronGeometry args={[1.5, 1]} />
      </mesh>
      <mesh position={[0.7, 3.6, 0.3]} castShadow material={leafMat2}>
        <icosahedronGeometry args={[1.0, 1]} />
      </mesh>
      <mesh position={[-0.6, 3.4, -0.4]} castShadow material={leafMat}>
        <icosahedronGeometry args={[0.9, 1]} />
      </mesh>
    </group>
  );
}

function Bush({ pos, s = 1 }: { pos: [number, number, number]; s?: number }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#44603a", roughness: 1, flatShading: true }), []);
  return (
    <mesh position={pos} scale={[s, s * 0.7, s]} castShadow material={mat}>
      <icosahedronGeometry args={[0.55, 1]} />
    </mesh>
  );
}

function Scene({ cfg, rooms, openings, interior, paint }: { cfg: HouseConfig; rooms: Room[]; openings: Openings; interior: boolean; paint: string }) {
  const maxDim = Math.max(cfg.width, cfg.depth);
  const grassSet = useTexSet("grass", ["diff"]);
  const grassMat = useMemo(() => {
    const t = tiled(grassSet.diff, 30, 30);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  }, [grassSet]);
  const dirtMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a6a55", roughness: 1 }), []);
  // деревья по периметру участка, не перекрывая дом
  const trees: [number, number, number, number][] = [
    [-1.25, 0, -0.55, 1.1], [1.3, 0, -0.6, 1.3], [-1.3, 0, 0.6, 1.0],
    [1.25, 0, 0.65, 0.9], [-0.6, 0, -1.3, 1.2], [0.7, 0, -1.25, 1.0],
    [-1.35, 0, 0.1, 1.4], [1.4, 0, 0.15, 1.1],
  ];
  const bushes: [number, number, number][] = [
    [-0.75, 0, 0.72], [0.78, 0, 0.7], [-0.72, 0, -0.75], [0.75, 0, -0.72],
  ];
  const R = maxDim * 1.35;

  return (
    <>
      <Sky sunPosition={[60, 45, 30]} turbidity={6} rayleigh={1.5} distance={4000} inclination={0.52} azimuth={0.25} />
      <fog attach="fog" args={["#bfd4e2", maxDim * 2.2, maxDim * 4.5]} />
      {/* свет: солнце + мягкий небесныйfill */}
      <hemisphereLight args={["#cfe0f0", "#6b5f4d", 0.75]} />
      <directionalLight
        position={[maxDim * 1.1, maxDim * 1.6, maxDim * 0.7]}
        intensity={2.1}
        color="#fff2dd"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={80}
        shadow-camera-left={-maxDim * 1.6}
        shadow-camera-right={maxDim * 1.6}
        shadow-camera-top={maxDim * 1.6}
        shadow-camera-bottom={-maxDim * 1.6}
      />
      {/* земля: газон с текстурой */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow material={grassMat}>
        <circleGeometry args={[maxDim * 2.6, 72]} />
      </mesh>
      {/* участок под домом чуть темнее/плотнее */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} receiveShadow material={dirtMat}>
        <planeGeometry args={[maxDim * 1.7, maxDim * 1.7]} />
      </mesh>
      {/* дорожка к двери */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, maxDim * 0.78]} receiveShadow material={dirtMat}>
        <planeGeometry args={[2.2, maxDim * 0.62]} />
      </mesh>
      <PopIn key={JSON.stringify(cfg)}>
        <HouseModel cfg={cfg} rooms={rooms} openings={openings} interior={interior} paint={paint} />
      </PopIn>
      {/* зелень вокруг */}
      {trees.map(([x, y, z, s], i) => (
        <Tree key={i} pos={[x * R, y, z * R]} s={s * (maxDim / 11)} />
      ))}
      {bushes.map(([x, y, z], i) => (
        <Bush key={i} pos={[x * maxDim * 1.05, 0.35, z * maxDim * 1.05]} s={maxDim / 12} />
      ))}
      <ContactShadows position={[0, 0.02, 0]} opacity={0.4} scale={maxDim * 2.2} blur={2.4} far={9} color="#1c2415" />
    </>
  );
}

// ---------- UI ----------

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-paper/50 mb-2.5">{children}</p>;
}

function OptionBtn({ active, onClick, children, title }: { active: boolean; onClick: () => void; children: React.ReactNode; title?: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex-1 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 border ${
        active
          ? "bg-accent border-accent text-paper"
          : "bg-paper/5 border-paper/15 text-paper/75 hover:bg-paper/10 hover:border-paper/30"
      }`}
    >
      {children}
    </button>
  );
}

function MiniPlan({ shape }: { shape: Shape }) {
  // мини-карта плана 34×26
  const cells: React.ReactNode[] = [];
  const W = 10, H = 8;
  const filled = (x: number, z: number) => {
    if (shape === "rect") return true;
    if (shape === "l") return !(x >= 6 && z >= 3); // missing front-right
    return z < 5 || (x >= 3 && x <= 6 && z >= 5); // T: back bar + stem
  };
  for (let z = 0; z < H; z++)
    for (let x = 0; x < W; x++)
      if (filled(x, z))
        cells.push(<rect key={`${x}-${z}`} x={x + 1} y={z + 1} width={0.86} height={0.86} rx={0.15} fill="currentColor" />);
  return (
    <svg viewBox={`0 0 ${W + 2} ${H + 2}`} className="w-full h-14 text-paper/80">
      {cells}
    </svg>
  );
}

export default function HouseConfigurator() {
  const [cfg, setCfg] = useState<HouseConfig>({
    shape: "rect", wallMat: "brick", roofKind: "gable", roofColor: "graphite",
    width: 11, depth: 10.5,
  });
  const [autoRotate, setAutoRotate] = useState(true);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selRoom, setSelRoom] = useState<RoomType>("bedroom");
  const [interior, setInterior] = useState(false);
  const [tab, setTab] = useState<"rooms" | "openings" | "house" | "estimate">("rooms");
  const [paint, setPaint] = useState("#e7e0d2");
  const [openings, setOpenings] = useState<Openings>({
    front: { win: 3, door: 1 }, back: { win: 2 }, left: { win: 2 }, right: { win: 2 },
  });
  const controlsRef = useRef<{ object: THREE.Camera; target: THREE.Vector3; update: () => void } | null>(null);
  const maxDim = Math.max(cfg.width, cfg.depth);

  const goOrbit = () => {
    const c = controlsRef.current;
    if (!c) return;
    setAutoRotate(true);
    c.object.position.set(maxDim * 1.3, maxDim * 0.85, maxDim * 1.3);
    c.target.set(0, 2, 0);
    c.update();
  };
  const goPlan = () => {
    const c = controlsRef.current;
    if (!c) return;
    setAutoRotate(false);
    c.object.position.set(0.01, maxDim * 3.2, 0.01);
    c.target.set(0, 0, 0);
    c.update();
  };
  const vols = useMemo(() => volumes(cfg), [cfg]);
  const m = useMemo(() => metrics(vols), [vols]);
  const est = useMemo(() => estimate(cfg, vols, m), [cfg, vols, m]);
  const set = <K extends keyof HouseConfig>(k: K, v: HouseConfig[K]) => setCfg((c) => ({ ...c, [k]: v }));

  const occMap = useMemo(() => occupancy(rooms), [rooms]);
  const cellFromEvent = (e: { clientX: number; clientY: number }, el: SVGSVGElement) => {
    const rect = el.getBoundingClientRect();
    return {
      cx: Math.floor(((e.clientX - rect.left) / rect.width) * grid.gx),
      cz: Math.floor(((e.clientY - rect.top) / rect.height) * grid.gz),
    };
  };
  const didDrag = useRef(false);
  const dragRef = useRef<{ id: number; gx: number; gz: number } | null>(null);

  const planDown = (e: React.PointerEvent<SVGSVGElement>) => {
    didDrag.current = false;
    const { cx, cz } = cellFromEvent(e, e.currentTarget);
    const hit = roomAt(rooms, cx, cz);
    if (hit) {
      dragRef.current = { id: hit.id, gx: cx - hit.cx, gz: cz - hit.cz };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };
  const planMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const { cx, cz } = cellFromEvent(e, e.currentTarget);
    const room = rooms.find((r) => r.id === d.id);
    if (!room) return;
    const nx = cx - d.gx, nz = cz - d.gz;
    if (nx === room.cx && nz === room.cz) return;
    if (canPlaceRoom(rooms, vols, grid, room, nx, nz)) {
      didDrag.current = true;
      setRooms((rs) => rs.map((r) => (r.id === d.id ? { ...r, cx: nx, cz: nz } : r)));
    }
  };
  const planUp = () => { dragRef.current = null; };

  const planClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (didDrag.current) { didDrag.current = false; return; }
    const { cx, cz } = cellFromEvent(e, e.currentTarget);
    if (!cellValid(vols, grid, cx, cz)) return;
    const hit = roomAt(rooms, cx, cz);
    if (hit) {
      setRooms((rs) => rs.filter((r) => r.id !== hit.id));
      return;
    }
    if (canPlace(rooms, vols, grid, selRoom, cx, cz)) {
      setRooms((rs) => [...rs, {
        id: Date.now() + Math.random(), type: selRoom, cx, cz,
        cw: ROOM_META[selRoom].cw, cd: ROOM_META[selRoom].cd,
      }]);
    }
  };

  // сетка планировки + дефолтные комнаты
  const grid = useMemo(() => gridInfo(vols), [vols]);
  useEffect(() => {
    setRooms(defaultRooms(volumes(cfg), gridInfo(volumes(cfg))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.shape, cfg.width, cfg.depth]);

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6">
      {/* 3D сцена */}
      <div className="relative h-[56vh] min-h-[380px] lg:h-[680px] rounded-3xl overflow-hidden border border-ink/10 bg-[#141210]" style={{ touchAction: "none" }}>
        <Canvas shadows camera={{ position: [14, 9, 14], fov: 40 }} gl={{ antialias: true }} dpr={[1, 2]}>
          <Suspense fallback={null}>
            <Scene cfg={cfg} rooms={rooms} openings={openings} interior={interior} paint={paint} />
          </Suspense>
          <OrbitControls
            ref={controlsRef as never}
            enablePan={false}
            minDistance={7}
            maxDistance={30}
            maxPolarAngle={Math.PI / 2.05}
            autoRotate={autoRotate}
            autoRotateSpeed={0.7}
            target={[0, 2, 0]}
          />
          <EffectComposer multisampling={4}>
            <Bloom intensity={0.32} luminanceThreshold={0.82} luminanceSmoothing={0.25} mipmapBlur />
            <BrightnessContrast contrast={0.07} brightness={0.02} />
            <Vignette offset={0.28} darkness={0.42} />
          </EffectComposer>
        </Canvas>
        <div className="absolute top-4 left-4 right-4 flex items-start justify-between pointer-events-none">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-paper/60">Конфигуратор</p>
            <p className="font-display text-xl text-paper mt-0.5">
              {SHAPE_NAMES[cfg.shape]} · {WALL_NAMES[cfg.wallMat]}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={goPlan} className="pointer-events-auto px-3.5 py-2 rounded-full text-[11px] font-semibold bg-paper/10 text-paper/85 hover:bg-paper/20 border border-paper/15 backdrop-blur transition-colors">
              План
            </button>
            <button
              onClick={() => setInterior(!interior)}
              className={`pointer-events-auto px-3.5 py-2 rounded-full text-[11px] font-semibold border backdrop-blur transition-colors ${
                interior ? "bg-accent border-accent text-paper" : "bg-paper/10 text-paper/85 hover:bg-paper/20 border-paper/15"
              }`}
            >
              Интерьер
            </button>
            <button onClick={goOrbit} className="pointer-events-auto px-3.5 py-2 rounded-full text-[11px] font-semibold bg-paper/10 text-paper/85 hover:bg-paper/20 border border-paper/15 backdrop-blur transition-colors">
              3D
            </button>
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              className="pointer-events-auto px-3.5 py-2 rounded-full text-[11px] font-semibold bg-paper/10 text-paper/85 hover:bg-paper/20 border border-paper/15 backdrop-blur transition-colors"
            >
              {autoRotate ? "Пауза" : "Вращать"}
            </button>
          </div>
        </div>
        <div className="absolute bottom-4 left-4 text-paper/60 text-[11px] tracking-wide pointer-events-none">
          Тяните — вращение · колесо — масштаб
        </div>
      </div>

      {/* Панель управления */}
      <div className="rounded-3xl bg-ink text-paper p-5 sm:p-6 flex flex-col gap-5 self-start lg:sticky lg:top-24">
        {/* Табы */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-paper/5 border border-paper/10">
          {([
            ["rooms", "Комнаты"], ["openings", "Проёмы"], ["house", "Дом"], ["estimate", "Смета"],
          ] as const).map(([k, l]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`py-2.5 rounded-xl text-[11px] sm:text-xs font-semibold tracking-wide transition-all duration-200 ${
                tab === k ? "bg-accent text-paper shadow-sm" : "text-paper/60 hover:text-paper hover:bg-paper/10"
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {tab === "house" && (<>
        {/* Планировка */}
        <div>
          <SectionLabel>Планировка</SectionLabel>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(SHAPE_NAMES) as Shape[]).map((s) => (
              <button
                key={s}
                onClick={() => set("shape", s)}
                className={`rounded-xl border p-2 transition-all duration-200 ${
                  cfg.shape === s ? "border-accent bg-accent/20" : "border-paper/15 hover:border-paper/35 bg-paper/5"
                }`}
              >
                <MiniPlan shape={s} />
                <p className={`mt-1 text-[10px] font-semibold tracking-wide ${cfg.shape === s ? "text-paper" : "text-paper/60"}`}>
                  {SHAPE_NAMES[s]}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Материал стен */}
        <div>
          <SectionLabel>Материал стен</SectionLabel>
          <div className="flex gap-2">
            {(Object.keys(WALL_NAMES) as WallMat[]).map((w) => (
              <OptionBtn key={w} active={cfg.wallMat === w} onClick={() => set("wallMat", w)}>
                {WALL_NAMES[w]}
              </OptionBtn>
            ))}
          </div>
        </div>

        {/* Крыша */}
        <div>
          <SectionLabel>Крыша</SectionLabel>
          <div className="flex gap-2">
            {(Object.keys(ROOF_NAMES) as RoofKind[]).map((r) => (
              <OptionBtn key={r} active={cfg.roofKind === r} onClick={() => set("roofKind", r)}>
                {ROOF_NAMES[r]}
              </OptionBtn>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            {(Object.keys(ROOF_COLORS) as RoofColor[]).map((c) => (
              <button
                key={c}
                onClick={() => set("roofColor", c)}
                className={`w-9 h-9 rounded-full border-2 transition-all duration-200 ${
                  cfg.roofColor === c ? "border-paper scale-110" : "border-paper/25 hover:border-paper/60"
                }`}
                style={{ background: ROOF_COLORS[c] }}
                title={c}
              />
            ))}
          </div>
        </div>

        {/* Размер */}
        <div>
          <SectionLabel>Размер дома</SectionLabel>
          <div className="space-y-4">
            {([["width", "Ширина", "м"], ["depth", "Глубина", "м"]] as const).map(([k, label, unit]) => (
              <div key={k}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-paper/70">{label}</span>
                  <span className="font-semibold tabular-nums">{cfg[k].toFixed(1)} {unit}</span>
                </div>
                <input
                  type="range"
                  min={7}
                  max={14}
                  step={0.5}
                  value={cfg[k]}
                  onChange={(e) => set(k, parseFloat(e.target.value))}
                  className="w-full accent-[#a4471f] h-1.5 cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        </>)}

        {tab === "openings" && (<>
        {/* Окна и дверь */}
        <div>
          <SectionLabel>Окна и дверь</SectionLabel>
          <div className="space-y-2.5">
            {([
              ["front", "Фасад"], ["back", "Тыл"], ["left", "Левый"], ["right", "Правый"],
            ] as const).map(([key, label]) => (
              <div key={key} className="flex items-center gap-3">
                <span className="w-16 text-xs text-paper/70">{label}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setOpenings((o) => ({ ...o, [key]: { ...o[key], win: Math.max(0, o[key].win - 1) } }))}
                    className="w-9 h-9 rounded-lg bg-paper/10 hover:bg-paper/20 active:bg-paper/25 text-paper text-base font-bold transition-colors"
                  >−</button>
                  <span className="w-8 text-center text-xs font-semibold tabular-nums">{openings[key].win}</span>
                  <button
                    onClick={() => setOpenings((o) => ({ ...o, [key]: { ...o[key], win: Math.min(5, o[key].win + 1) } }))}
                    className="w-9 h-9 rounded-lg bg-paper/10 hover:bg-paper/20 active:bg-paper/25 text-paper text-base font-bold transition-colors"
                  >+</button>
                  <span className="text-[10px] text-paper/55 ml-1">окон</span>
                </div>
                {key === "front" && (
                  <div className="flex gap-1 ml-auto">
                    {(["Левее", "Центр", "Правее"] as const).map((lb, i) => (
                      <button
                        key={lb}
                        onClick={() => setOpenings((o) => ({ ...o, front: { ...o.front, door: i } }))}
                        className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors ${
                          openings.front.door === i ? "bg-accent text-paper" : "bg-paper/10 text-paper/60 hover:bg-paper/20"
                        }`}
                      >
                        {lb}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        </>)}

        {tab === "rooms" && (<>
        {/* Планировка комнат */}
        <div>
          <SectionLabel>Планировка дома</SectionLabel>
          <div className="grid grid-cols-5 gap-1.5 mb-3">
            {ROOM_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setSelRoom(t)}
                className={`rounded-lg border px-1 py-2.5 text-center transition-all duration-200 ${
                  selRoom === t ? "border-accent bg-accent/20" : "border-paper/15 bg-paper/5 hover:border-paper/35"
                }`}
              >
                <span className="block w-3 h-3 rounded-sm mx-auto mb-1" style={{ background: ROOM_META[t].color }} />
                <span className="block text-[9px] font-semibold leading-tight text-paper/80">{ROOM_META[t].label}</span>
                <span className="block text-[8px] text-paper/55">{ROOM_META[t].cw * CELL}×{ROOM_META[t].cd * CELL} м</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] text-paper/50 uppercase tracking-wider">Отделка</span>
            {(["#e7e0d2", "#dfe4ea", "#ead9c8", "#d9c9b4"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setPaint(c)}
                className={`w-7 h-7 rounded-full border-2 transition-all ${paint === c ? "border-paper scale-110" : "border-paper/25 hover:border-paper/60"}`}
                style={{ background: c }}
                title={c}
              />
            ))}
          </div>
          <svg
            viewBox={`0 0 ${grid.gx} ${grid.gz}`}
            className="w-full rounded-xl border border-paper/15 cursor-pointer"
            style={{ aspectRatio: `${grid.gx} / ${grid.gz}`, background: "#221f1a" }}
            onClick={planClick}
            onPointerDown={planDown}
            onPointerMove={planMove}
            onPointerUp={planUp}
            onPointerCancel={planUp}
          >
            {Array.from({ length: grid.gz }).map((_, z) =>
              Array.from({ length: grid.gx }).map((_, x) => {
                if (!cellValid(vols, grid, x, z)) return null;
                const room = occMap.size ? [...occMap.entries()].find(([, id]) => {
                  const r = rooms.find((rr) => rr.id === id);
                  return r && x >= r.cx && x < r.cx + r.cw && z >= r.cz && z < r.cz + r.cd;
                }) : undefined;
                const rid = room ? room[1] : occMap.get(`${x},${z}`);
                const r = rooms.find((rr) => rr.id === rid);
                return (
                  <rect
                    key={`${x}-${z}`}
                    x={x + 0.04} y={z + 0.04} width={0.92} height={0.92} rx={0.12}
                    fill={r ? ROOM_META[r.type].color : "#3a352c"}
                    stroke="#221f1a" strokeWidth={0.04}
                  />
                );
              })
            )}
            {rooms.map((r) => {
              const label = ROOM_META[r.type].label;
              const area = Math.round(r.cw * r.cd * CELL * CELL * 10) / 10;
              return (
                <g key={`t${r.id}`} style={{ pointerEvents: "none" }}>
                  <text
                    x={r.cx + r.cw / 2}
                    y={r.cz + r.cd / 2 + (r.cw * r.cd >= 8 ? 0.1 : 0.42)}
                    textAnchor="middle"
                    fontSize={Math.min(0.5, r.cw * 0.32)}
                    fill="#221f1a"
                    fontWeight={700}
                  >
                    {label}
                  </text>
                  {r.cw * r.cd >= 8 && (
                    <text
                      x={r.cx + r.cw / 2}
                      y={r.cz + r.cd / 2 + 0.42}
                      textAnchor="middle"
                      fontSize={0.3}
                      fill="#3d362c"
                    >
                      {area} м²
                    </text>
                  )}
                </g>
              );
            })}
            {rooms.map((r) => (
              <g key={`del${r.id}`} style={{ pointerEvents: "all" }} onClick={(e) => { e.stopPropagation(); setRooms((rs) => rs.filter((rr) => rr.id !== r.id)); }} className="cursor-pointer">
                <g transform={`translate(${r.cx + r.cw - 0.5} ${r.cz + 0.45})`}>
                  <line x1={-0.22} y1={-0.22} x2={0.22} y2={0.22} stroke="#f3ede2" strokeWidth={0.16} strokeLinecap="round" />
                  <line x1={0.22} y1={-0.22} x2={-0.22} y2={0.22} stroke="#f3ede2" strokeWidth={0.16} strokeLinecap="round" />
                  <line x1={-0.22} y1={-0.22} x2={0.22} y2={0.22} stroke="#221f1a" strokeWidth={0.08} strokeLinecap="round" />
                  <line x1={0.22} y1={-0.22} x2={-0.22} y2={0.22} stroke="#221f1a" strokeWidth={0.08} strokeLinecap="round" />
                </g>
              </g>
            ))}
          </svg>
          <p className="mt-2 text-[10px] text-paper/55 leading-snug">
            Клик по свободной клетке — поставить «{ROOM_META[selRoom].label}», клик по комнате — убрать её.
            Неразмеченное место — коридор и прихожая.
          </p>
        </div>

        </>)}

        {tab === "estimate" && (<>
        {/* Параметры */}
        <div className="grid grid-cols-3 gap-2 text-center border-y border-paper/15 py-4">
          {[
            [`${Math.round(m.area)} м²`, "площадь"],
            [`${Math.round(m.perim)} м`, "периметр стен"],
            [`${WALL_H} м`, "высота"],
          ].map(([v, l]) => (
            <div key={l}>
              <p className="font-display text-lg font-medium">{v}</p>
              <p className="text-[9px] font-semibold tracking-[0.14em] uppercase text-paper/50">{l}</p>
            </div>
          ))}
        </div>

        {/* Смета */}
        <div>
          <SectionLabel>Ориентировочная смета</SectionLabel>
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {est.lines.map((l) => (
              <div key={l.name} className="flex justify-between text-xs gap-3">
                <span className="text-paper/70">{l.name} <span className="text-paper/55">{l.qty}</span></span>
                <span className="tabular-nums whitespace-nowrap">{fmt(l.cost)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-paper/15 space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-paper/70">Материалы (коробка)</span>
              <span className="font-semibold tabular-nums">{fmt(est.materials)}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-paper/90 font-semibold">Под ключ, ~</span>
              <span className="font-display text-2xl font-semibold text-accent tabular-nums">{fmt(est.turnkey)}</span>
            </div>
            <p className="text-[10px] text-paper/55 leading-snug">Точная смета — после замера участка и проектирования.</p>
          </div>
        </div>

        <Link
          href="/calculator"
          className="block text-center px-6 py-4 bg-accent text-paper text-sm font-semibold tracking-wide rounded-full hover:brightness-110 transition-all duration-300 active:scale-[0.98]"
        >
          Получить точную смету →
        </Link>
        </>)}
      </div>
    </div>
  );
}
