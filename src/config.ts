export const PEOPLE = [
  'Inga', 'Krystian', 'Julian', 'Gosia', 'Paweł', 'Ela', 'Tomek', 'Stefan',
  'Anita', 'Oskar', 'Piotr', 'Michał', 'Emilia', 'Hubert', 'Ania', 'Asia',
] as const;
export type Person = (typeof PEOPLE)[number];

export const EVENT = {
  title: 'Wigilia 2026',
  subtitle: 'Razem przy jednym stole',
  date: new Date('2026-12-24T17:00:00+01:00'),
  dateLabel: '24 grudnia 2026',
};

export type CategoryId =
  | 'przystawki' | 'zupy' | 'pierogi' | 'ryby' | 'dodatki' | 'salatki'
  | 'sosy' | 'warzywa' | 'pieczywo' | 'desery' | 'napoje' | 'inne';

export interface Category { id: CategoryId; label: string; short: string; hint: string }

export const CATEGORIES: Category[] = [
  { id: 'przystawki', label: 'Przystawki i zakąski', short: 'Przystawki', hint: 'Śledzie, jajka faszerowane' },
  { id: 'zupy', label: 'Zupy', short: 'Zupy', hint: 'Barszcz, grzybowa' },
  { id: 'pierogi', label: 'Pierogi i uszka', short: 'Pierogi', hint: 'Z kapustą i grzybami, uszka' },
  { id: 'ryby', label: 'Ryby', short: 'Ryby', hint: 'Karp, ryba po grecku' },
  { id: 'dodatki', label: 'Dodatki', short: 'Dodatki', hint: 'Kapusta z grochem, ziemniaki' },
  { id: 'salatki', label: 'Sałatki', short: 'Sałatki', hint: 'Jarzynowa, śledziowa' },
  { id: 'sosy', label: 'Sosy', short: 'Sosy', hint: 'Chrzanowy, grzybowy' },
  { id: 'warzywa', label: 'Warzywa', short: 'Warzywa', hint: 'Pieczone, ćwikła' },
  { id: 'pieczywo', label: 'Pieczywo', short: 'Pieczywo', hint: 'Chleb, chałka, opłatek' },
  { id: 'desery', label: 'Desery', short: 'Desery', hint: 'Makowiec, sernik, kutia' },
  { id: 'napoje', label: 'Napoje', short: 'Napoje', hint: 'Kompot z suszu, wino' },
  { id: 'inne', label: 'Inne', short: 'Inne', hint: 'Świece, sianko, dekoracje' },
];
export const categoryById = (id: string) => CATEGORIES.find(c => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];

export const UNITS = ['szt.', 'porcje', 'kg', 'g', 'l', 'ml', 'blachy', 'słoiki', 'butelki', 'komplet'] as const;
export type Unit = (typeof UNITS)[number];

export const TAGS = ['wegetariańskie', 'wegańskie', 'bez glutenu', 'bez laktozy', 'zawiera orzechy', 'z alkoholem'] as const;
export const WARN_TAGS = new Set(['zawiera orzechy', 'z alkoholem']);

/** How much one person eats, per category. */
export interface Norm {
  base: 'g' | 'ml' | 'szt';
  per: number;            // amount of `base` per person
  piece?: number;         // portions in one "szt." when base is g/ml (e.g. one cake ≈ 10 portions)
  gramsPerPiece?: number; // when base is szt and the amount is given by weight
}
export const NORMS: Record<CategoryId, Norm | null> = {
  przystawki: { base: 'g', per: 100, piece: 0.5 },
  zupy: { base: 'ml', per: 300 },
  pierogi: { base: 'szt', per: 6, gramsPerPiece: 30 },
  ryby: { base: 'g', per: 150, piece: 1 },
  dodatki: { base: 'g', per: 150 },
  salatki: { base: 'g', per: 150 },
  sosy: { base: 'ml', per: 50 },
  warzywa: { base: 'g', per: 120, piece: 0.5 },
  pieczywo: { base: 'g', per: 60, piece: 8 },
  desery: { base: 'g', per: 120, piece: 10 },
  napoje: { base: 'ml', per: 500 },
  inne: null,
};

/** Rough conversions for container units. */
export const CONTAINERS = { blachy: 15 /* portions */, słoiki: 900 /* ml */, butelki: 750 /* ml */ };
