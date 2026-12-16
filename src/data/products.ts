export type Category =
  | "Кирпич"
  | "Блоки"
  | "Сыпучие материалы"
  | "Кровля"
  | "Арматура и металл"
  | "Отделка"
  | "Инструмент";

export interface Product {
  id: string;
  name: string;
  category: Category;
  brand?: string; // завод-партнёр
  unit: string;
  price: number; // за unit
  pricePerPallet?: number;
  perPallet?: number; // шт в поддоне
  specs: string[];
  badge?: "Хит" | "Новинка" | "Акция";
  tint: string; // css gradient class for image placeholder
  photo?: string; // фото товара в /public/images/products
}

const tints = [
  "from-orange-500 to-red-700",
  "from-stone-500 to-stone-800",
  "from-amber-500 to-orange-700",
  "from-yellow-600 to-amber-800",
  "from-red-700 to-stone-900",
  "from-orange-700 to-amber-900",
];
let ti = 0;
const tint = () => tints[ti++ % tints.length];

export const CATEGORIES: Category[] = [
  "Кирпич",
  "Блоки",
  "Сыпучие материалы",
  "Кровля",
  "Арматура и металл",
  "Отделка",
  "Инструмент",
];

export const BRANDS = [
  "Казанский керамический завод",
  "Набережночелнинский кирпичный",
  "Альметьевский завод",
  "Челнинские блоки",
];

export const products: Product[] = [
  // ===== КИРПИЧ =====
  { id: "br-1", name: "Кирпич рядовой полнотелый М150 1НФ", category: "Кирпич", brand: BRANDS[0], unit: "шт", price: 18.5, pricePerPallet: 8960, perPallet: 480, specs: ["250×120×65", "М150", "Полнотелый", "F75", "ГОСТ 530-2012"], badge: "Хит", tint: tint(), photo: "/images/products/red_stack.jpg" },
  { id: "br-2", name: "Кирпич рядовой полнотелый М125 1НФ", category: "Кирпич", brand: BRANDS[1], unit: "шт", price: 16.2, pricePerPallet: 7792, perPallet: 480, specs: ["250×120×65", "М125", "Полнотелый", "F50"], tint: tint(), photo: "/images/products/red_stack2.jpg" },
  { id: "br-3", name: "Кирпич рядовой пустотелый М150 1НФ", category: "Кирпич", brand: BRANDS[2], unit: "шт", price: 15.8, pricePerPallet: 7584, perPallet: 480, specs: ["250×120×65", "М150", "Пустотелый", "3-5 отверстий"], tint: tint(), photo: "/images/products/brick_wall2.jpg" },
  { id: "br-4", name: "Кирпич рядовой полнотелый М200 1НФ", category: "Кирпич", brand: BRANDS[0], unit: "шт", price: 21.9, pricePerPallet: 10512, perPallet: 480, specs: ["250×120×65", "М200", "Полнотелый", "F100"], tint: tint(), photo: "/images/products/clinker2.jpg" },
  { id: "br-5", name: "Кирпич рядовой утолщённый М150 1,4НФ", category: "Кирпич", brand: BRANDS[1], unit: "шт", price: 22.4, pricePerPallet: 7884, perPallet: 352, specs: ["250×120×88", "М150", "Полнотелый", "1,4НФ"], badge: "Хит", tint: tint(), photo: "/images/products/red_stack.jpg" },
  { id: "br-6", name: "Кирпич облицовочный красный гладкий М150 1НФ", category: "Кирпич", brand: BRANDS[3], unit: "шт", price: 26.5, pricePerPallet: 12720, perPallet: 480, specs: ["250×120×65", "М150", "Гладкий", "Лицевой"], tint: tint(), photo: "/images/products/brick_tex.jpg" },
  { id: "br-7", name: "Кирпич облицовочный «Терракота» М200 1НФ", category: "Кирпич", brand: BRANDS[3], unit: "шт", price: 29.9, pricePerPallet: 14352, perPallet: 480, specs: ["250×120×65", "М200", "Фасонный", "Лицевой"], tint: tint(), photo: "/images/products/paving_red.jpg" },
  { id: "br-8", name: "Кирпич облицовочный жёлтый М150 1НФ", category: "Кирпич", brand: BRANDS[2], unit: "шт", price: 27.4, pricePerPallet: 13152, perPallet: 480, specs: ["250×120×65", "М150", "Гладкий", "Лицевой"], badge: "Новинка", tint: tint(), photo: "/images/products/yellow.jpg" },
  { id: "br-9", name: "Кирпич облицовочный коричневый «Клинкер» М175 1НФ", category: "Кирпич", brand: BRANDS[0], unit: "шт", price: 34.0, pricePerPallet: 16320, perPallet: 480, specs: ["250×120×65", "М175", "Клинкер", "Лицевой"], tint: tint(), photo: "/images/products/clinker.jpg" },
  { id: "br-10", name: "Кирпич ручной формовки WDF М150", category: "Кирпич", brand: BRANDS[3], unit: "шт", price: 38.5, pricePerPallet: 12320, perPallet: 320, specs: ["215×102×65", "М150", "Ручная формовка", "Декоративный"], badge: "Новинка", tint: tint(), photo: "/images/products/handmade.jpg" },
  { id: "br-11", name: "Кирпич шамотный М140 огнеупорный", category: "Кирпич", brand: BRANDS[1], unit: "шт", price: 42.0, pricePerPallet: 13440, perPallet: 320, specs: ["230×114×65", "М140", "Шамотный", "Для печей"], tint: tint(), photo: "/images/products/refractory.jpg" },
  { id: "br-12", name: "Кирпич рядовой пустотелый М125 1НФ", category: "Кирпич", brand: BRANDS[2], unit: "шт", price: 14.9, pricePerPallet: 7152, perPallet: 480, specs: ["250×120×65", "М125", "Пустотелый", "3-5 отверстий"], tint: tint(), photo: "/images/products/brick_wall2.jpg" },
  { id: "br-13", name: "Кирпич рядовой полнотелый М300 1НФ", category: "Кирпич", brand: BRANDS[0], unit: "шт", price: 24.9, pricePerPallet: 11952, perPallet: 480, specs: ["250×120×65", "М300", "Полнотелый", "Для фундамента и цоколя"], tint: tint(), photo: "/images/brick_wall.jpg" },
  { id: "br-14", name: "Кирпич облицовочный красный рифлёный М150 1НФ", category: "Кирпич", brand: BRANDS[3], unit: "шт", price: 28.9, pricePerPallet: 13872, perPallet: 480, specs: ["250×120×65", "М150", "Рифлёный", "Лицевой"], badge: "Новинка", tint: tint(), photo: "/images/products/brick_tex.jpg" },
  { id: "br-15", name: "Кирпич облицовочный белый М200 1НФ", category: "Кирпич", brand: BRANDS[1], unit: "шт", price: 31.5, pricePerPallet: 15120, perPallet: 480, specs: ["250×120×65", "М200", "Гладкий", "Лицевой"], tint: tint(), photo: "/images/products/white_wall.jpg" },
  { id: "br-16", name: "Кирпич облицовочный графит М175 1НФ", category: "Кирпич", brand: BRANDS[0], unit: "шт", price: 36.0, pricePerPallet: 17280, perPallet: 480, specs: ["250×120×65", "М175", "Гладкий", "Лицевой"], badge: "Новинка", tint: tint(), photo: "/images/brick_close.jpg" },
  { id: "br-17", name: "Кирпич тротуарный М400", category: "Кирпич", brand: BRANDS[2], unit: "шт", price: 48.0, pricePerPallet: 15360, perPallet: 320, specs: ["200×100×60", "М400", "Для дорожек и площадок"], tint: tint(), photo: "/images/products/paving.jpg" },
  { id: "br-18", name: "Кирпич силикатный рядовой М150 1НФ", category: "Кирпич", brand: BRANDS[1], unit: "шт", price: 15.9, pricePerPallet: 7632, perPallet: 480, specs: ["250×120×65", "М150", "Силикатный", "F35"], tint: tint(), photo: "/images/products/white_brick.jpg" },
  { id: "br-19", name: "Кирпич облицовочный «Старый город» фасонный М150", category: "Кирпич", brand: BRANDS[3], unit: "шт", price: 33.5, pricePerPallet: 10720, perPallet: 320, specs: ["250×120×65", "М150", "Фасонный", "Состаренный"], badge: "Новинка", tint: tint(), photo: "/images/products/paving_red.jpg" },
  // ===== БЛОКИ =====
  { id: "bl-1", name: "Газобетонный блок D500 100 мм", category: "Блоки", brand: BRANDS[2], unit: "м³", price: 3850, specs: ["600×100×250", "D500", "ГОСТ 31360"], badge: "Хит", tint: tint() },
  { id: "bl-2", name: "Газобетонный блок D500 200 мм", category: "Блоки", brand: BRANDS[2], unit: "м³", price: 4200, specs: ["600×200×250", "D500", "ГОСТ 31360"], tint: tint() },
  { id: "bl-3", name: "Газобетонный блок D400 300 мм", category: "Блоки", brand: BRANDS[0], unit: "м³", price: 4650, specs: ["600×300×250", "D400", "Тёплый"], tint: tint() },
  { id: "bl-4", name: "Керамический блок Porotherm 51", category: "Блоки", brand: BRANDS[1], unit: "м²", price: 1490, specs: ["510 мм", "Для наружных стен", "Паз-гребень"], badge: "Хит", tint: tint() },
  { id: "bl-5", name: "Керамзитобетонный блок 390×190×188", category: "Блоки", unit: "шт", price: 145, specs: ["390×190×188", "Для перегородок"], tint: tint() },
  // ===== СЫПУЧИЕ =====
  { id: "sy-1", name: "Цемент М500 ЦЕМ II 50 кг", category: "Сыпучие материалы", unit: "мешок", price: 420, specs: ["М500", "50 кг", "Доставка от 10 мешков"], badge: "Хит", tint: tint() },
  { id: "sy-2", name: "Песок карьерный", category: "Сыпучие материалы", unit: "м³", price: 950, specs: ["Мытый", "Доставка самосвалом"], tint: tint() },
  { id: "sy-3", name: "Песок речной", category: "Сыпучие материалы", unit: "м³", price: 1350, specs: ["Высокая марка", "Для кладочных растворов"], tint: tint() },
  { id: "sy-4", name: "Щебень гранитный 5–20 мм", category: "Сыпучие материалы", unit: "м³", price: 2100, specs: ["Фракция 5–20", "Для фундамента и отсыпки"], tint: tint() },
  { id: "sy-5", name: "Щебень известняковый 20–40 мм", category: "Сыпучие материалы", unit: "м³", price: 1650, specs: ["Фракция 20–40"], tint: tint() },
  { id: "sy-6", name: "Керамзит 10–20 мм", category: "Сыпучие материалы", unit: "м³", price: 2400, specs: ["Для утепления и стяжки"], tint: tint() },
  // ===== КРОВЛЯ =====
  { id: "kr-1", name: "Металлочерепица «Монтеррей» RAL 8017", category: "Кровля", unit: "м²", price: 545, specs: ["0,5 мм", "Покрытие полиэстер", "Гарантия 15 лет"], badge: "Хит", tint: tint() },
  { id: "kr-2", name: "Профнастил С8 для забора", category: "Кровля", unit: "м²", price: 385, specs: ["0,45 мм", "Оцинкованный"], tint: tint() },
  { id: "kr-3", name: "Гибкая черепица «Технониколь Шинглас»", category: "Кровля", unit: "м²", price: 690, specs: ["Битумная", "Гарантия 25 лет"], tint: tint() },
  { id: "kr-4", name: "Ондулин лист 3×0,95 м", category: "Кровля", unit: "лист", price: 1650, specs: ["Битумный", "10 листов/уп"], tint: tint() },
  { id: "kr-5", name: "Водосточная система пластиковая 3 м", category: "Кровля", unit: "компл", price: 2890, specs: ["Воронка + труба + крюки"], tint: tint() },
  // ===== МЕТАЛЛ =====
  { id: "mt-1", name: "Арматура А500С 12 мм", category: "Арматура и металл", unit: "т", price: 68500, specs: ["А500С", "Прутки 6–12 м"], badge: "Хит", tint: tint() },
  { id: "mt-2", name: "Арматура А500С 10 мм", category: "Арматура и металл", unit: "т", price: 67200, specs: ["А500С", "Прутки 6–12 м"], tint: tint() },
  { id: "mt-3", name: "Сетка сварная 150×150×4 мм", category: "Арматура и металл", unit: "лист 2×0,5 м", price: 890, specs: ["150×150", "4 мм"], tint: tint() },
  { id: "mt-4", name: "Труба профильная 40×40×2 мм", category: "Арматура и металл", unit: "м", price: 245, specs: ["40×40×2", "Ст3"], tint: tint() },
  { id: "mt-5", name: "Лист профнастила оцинк. 0,7 мм", category: "Арматура и металл", unit: "м²", price: 495, specs: ["Опалубка", "0,7 мм"], tint: tint() },
  // ===== ОТДЕЛКА =====
  { id: "ot-1", name: "Штукатурка гипсовая Knauf Rotband 30 кг", category: "Отделка", unit: "мешок", price: 780, specs: ["30 кг", "Финишная"], tint: tint() },
  { id: "ot-2", name: "Шпаклёвка финишная 20 кг", category: "Отделка", unit: "мешок", price: 640, specs: ["20 кг", "Под покраску"], tint: tint() },
  { id: "ot-3", name: "Краска водоэмульсионная 14 кг", category: "Отделка", unit: "ведро", price: 1250, specs: ["Белая", "Расход ~10 м²/л"], tint: tint() },
  { id: "ot-4", name: "Плитка напольная 60×60 керамогранит", category: "Отделка", unit: "м²", price: 890, specs: ["Керамогранит", "Ректифицированный"], tint: tint() },
  { id: "ot-5", name: "Ламинат 33 класс 8 мм", category: "Отделка", unit: "м²", price: 1350, specs: ["AC4", "Дуб натуральный"], tint: tint() },
  { id: "ot-6", name: "Утеплитель Rockwool 50 мм", category: "Отделка", unit: "уп (6 м²)", price: 2100, specs: ["Базальтовый", "λ=0,036"], tint: tint() },
  // ===== ИНСТРУМЕНТ =====
  { id: "in-1", name: "Бетономешалка 180 л", category: "Инструмент", unit: "шт", price: 14900, specs: ["180 л", "Аренда: 350 ₽/сут"], tint: tint() },
  { id: "in-2", name: "Виброрейка для бетона 3 м", category: "Инструмент", unit: "шт", price: 4200, specs: ["Аренда: 250 ₽/сут"], tint: tint() },
  { id: "in-3", name: "Перфоратор SDS-plus 800 Вт", category: "Инструмент", unit: "шт", price: 8900, specs: ["800 Вт", "Аренда: 300 ₽/сут"], tint: tint() },
  { id: "in-4", name: "Лопата штыковая", category: "Инструмент", unit: "шт", price: 750, specs: ["Стальная", "Деревянный черенок"], tint: tint() },
];

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
