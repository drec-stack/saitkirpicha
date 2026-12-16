import { products, Product } from "@/data/products";
import { HouseProject } from "@/data/houses";

export interface EstimateLine {
  product: Product;
  qty: number;
  note?: string;
}

export interface HouseEstimate {
  brickQty: number;
  pallets: number;
  trucks: number;
  lines: EstimateLine[];
}

const PALLET_BRICK = 480;
const TRUCK_PALLETS = 20;

function find(cat: string, match: (p: Product) => boolean): Product | undefined {
  return products.find((p) => p.category === cat && match(p));
}

export function estimateHouse(h: HouseProject): HouseEstimate {
  const lines: EstimateLine[] = [];

  // Кирпич: кладка = периметр * высота * толщина 0.5м -> ~65м³ на стену? используем brickPerM3Wall
  // Объём стен: периметр * высота * 0.5 м ≈ 44*3*0.5 = 66 м³
  const wallVolume = h.perimeter * h.wallHeight * 0.5;
  let brickQty = 0;
  const isBrick = h.walls.includes("Кирпич");

  if (isBrick && h.brickPerM3Wall > 0) {
    brickQty = Math.ceil(wallVolume * h.brickPerM3Wall);
    const shareRow = Math.round(brickQty * 0.75);
    const shareFace = brickQty - shareRow;
    const rowBrick = find("Кирпич", (p) => p.name.includes("рядовой полнотелый М150"));
    const faceBrick = find("Кирпич", (p) => p.name.includes("облицовочный красный"));
    if (rowBrick) lines.push({ product: rowBrick, qty: shareRow, note: "рядовой, кладка стен" });
    if (faceBrick) lines.push({ product: faceBrick, qty: shareFace, note: "лицевой, фасад" });
  }

  // Блоки для газобетонных/керамоблочных
  if (h.walls.includes("Газобетон")) {
    const block = find("Блоки", (p) => p.name.includes("Газобетонный блок D500 200"));
    if (block) lines.push({ product: block, qty: Math.ceil(wallVolume * 10) / 10, note: "стены дома" });
  }
  if (h.walls.includes("Керамический блок")) {
    const block = find("Блоки", (p) => p.name.includes("Porotherm 51"));
    if (block) lines.push({ product: block, qty: Math.ceil(h.perimeter * h.wallHeight * 1.1), note: "м² наружных стен" });
  }

  // Фундамент: бетон, цемент, песок, щебень, арматура
  const cement = find("Сыпучие материалы", (p) => p.name.includes("Цемент М500"));
  if (cement) lines.push({ product: cement, qty: Math.ceil(h.concreteM3 * 6), note: "мешков" });
  const sand = find("Сыпучие материалы", (p) => p.name.includes("Песок карьерный"));
  if (sand) lines.push({ product: sand, qty: Math.ceil(h.concreteM3 * 0.5), note: "м³" });
  const crushed = find("Сыпучие материалы", (p) => p.name.includes("Щебень гранитный"));
  if (crushed) lines.push({ product: crushed, qty: Math.ceil(h.concreteM3 * 0.9), note: "м³" });
  const rebar = find("Арматура и металл", (p) => p.name.includes("Арматура А500С 12"));
  if (rebar) lines.push({ product: rebar, qty: Math.max(0.5, Math.round(h.concreteM3 * 0.04 * 10) / 10), note: "т" });

  // Кровля
  const roofMat = find("Кровля", (p) => p.name.includes("Металлочерепица"))!;
  lines.push({ product: roofMat, qty: Math.ceil(h.roofArea * 1.05), note: "м² с запасом" });

  // Утеплитель стен (газобетон/керамоблок) или не нужен для кирпича
  const insulation = find("Отделка", (p) => p.name.includes("Rockwool"));
  if (insulation && !isBrick) {
    lines.push({ product: insulation, qty: Math.ceil((h.perimeter * h.wallHeight) / 6), note: "упаковок" });
  }

  const pallets = Math.ceil(brickQty / PALLET_BRICK);
  const trucks = Math.ceil(pallets / TRUCK_PALLETS);

  return { brickQty, pallets, trucks, lines };
}

export function fmtRub(n: number): string {
  return n.toLocaleString("ru-RU") + " ₽";
}
