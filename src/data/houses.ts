export interface HouseProject {
  id: string;
  name: string;
  area: number;
  priceKey: number; // млн ₽ под ключ
  walls: "Кирпич" | "Газобетон" | "Керамический блок" | "Кирпич + газобетон";
  roof: string;
  features: string[];
  tint: string;
  photo: string;
  popular?: boolean;
  // параметры для калькулятора
  perimeter: number; // м
  wallHeight: number; // м
  roofArea: number; // м²
  concreteM3: number; // фундамент+перекрытия, м³
  brickPerM3Wall: number; // расход кирпича на м³ кладки
}

export const houses: HouseProject[] = [
  {
    id: "house-1",
    name: "Дом «Классик»",
    area: 120,
    priceKey: 7.9,
    walls: "Кирпич",
    roof: "Металлочерепица",
    features: ["4 комнаты", "Котельная", "Мансарда", "Терраса 12 м²"],
    tint: "from-amber-600 to-stone-800",
    photo: "/images/brick_bungalow.jpg",
    popular: true,
    perimeter: 44,
    wallHeight: 3.0,
    roofArea: 145,
    concreteM3: 38,
    brickPerM3Wall: 430,
  },
  {
    id: "house-2",
    name: "Дом «Барн»",
    area: 118,
    priceKey: 8.6,
    walls: "Кирпич + газобетон",
    roof: "Профнастил",
    features: ["Open space", "2 спальни + кабинет", "Гараж на 1 авто", "Панорамные окна"],
    tint: "from-stone-600 to-stone-900",
    photo: "/images/house_1570129477492-45c003edd2be.jpg",
    perimeter: 42,
    wallHeight: 3.2,
    roofArea: 140,
    concreteM3: 35,
    brickPerM3Wall: 400,
  },
  {
    id: "house-3",
    name: "Дом «Сканди»",
    area: 124,
    priceKey: 7.4,
    walls: "Газобетон",
    roof: "Металлочерепица",
    features: ["3 спальни", "Санузел + постирочная", "Эркер", "Крыльцо"],
    tint: "from-orange-500 to-red-800",
    photo: "/images/house_1600596542815-ffad4c1539a9.jpg",
    perimeter: 46,
    wallHeight: 2.9,
    roofArea: 150,
    concreteM3: 40,
    brickPerM3Wall: 0,
  },
  {
    id: "house-4",
    name: "Дом «Усадьба»",
    area: 120,
    priceKey: 9.8,
    walls: "Керамический блок",
    roof: "Гибкая черепица",
    features: ["5 комнат", "Каминный зал", "Балкон", "Утеплённый фасад"],
    tint: "from-yellow-700 to-stone-900",
    photo: "/images/house_1564013799919-ab600027ffc6.jpg",
    perimeter: 45,
    wallHeight: 3.0,
    roofArea: 142,
    concreteM3: 36,
    brickPerM3Wall: 0,
  },
];
