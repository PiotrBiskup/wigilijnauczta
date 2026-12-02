import { CONTAINERS, NORMS, PEOPLE, type CategoryId, type Unit } from '../config';
import type { Answer, Votes } from '../types';

export type Status = 'low' | 'ok' | 'plenty' | 'unknown' | 'waiting';

export interface DishAmount { category: CategoryId; qty: number; unit: Unit; servings: number | null }

/** How many people-portions a declared amount covers, or null if it can't be estimated. */
export function portions(d: DishAmount): number | null {
  const norm = NORMS[d.category];
  if (d.servings && d.servings > 0) return d.servings;
  if (d.unit === 'porcje') return d.qty;
  if (d.unit === 'blachy') return d.qty * CONTAINERS.blachy;
  if (!norm || d.unit === 'komplet') return null;

  let amount: number | null = null; // in g or ml (treated as equal)
  if (d.unit === 'kg' || d.unit === 'l') amount = d.qty * 1000;
  else if (d.unit === 'g' || d.unit === 'ml') amount = d.qty;
  else if (d.unit === 'słoiki') amount = d.qty * CONTAINERS.słoiki;
  else if (d.unit === 'butelki') amount = d.qty * CONTAINERS.butelki;

  if (d.unit === 'szt.') {
    if (norm.base === 'szt') return d.qty / norm.per;
    return norm.piece ? d.qty * norm.piece : null;
  }
  if (amount === null) return null;
  if (norm.base === 'szt') return norm.gramsPerPiece ? amount / norm.gramsPerPiece / norm.per : null;
  return amount / norm.per;
}

export interface Tally { yes: number; no: number; undecided: number }

export function tally(dishId: string, votes: Votes): Tally {
  let yes = 0, no = 0;
  for (const p of PEOPLE) {
    const a: Answer | undefined = votes[p]?.[dishId];
    if (a === 'yes') yes++;
    else if (a === 'no') no++;
  }
  return { yes, no, undecided: PEOPLE.length - yes - no };
}

export interface Estimate {
  status: Status;
  portions: number | null;
  /** eaters counted: confirmed "yes" */
  eaters: number;
  /** if the undecided also eat */
  eatersMax: number;
  /** "brakuje ok. 0,6 l" etc. */
  hint: string | null;
}

export function formatAmount(value: number, base: 'g' | 'ml' | 'szt' | 'porcje'): string {
  const pl = (n: number, d = 1) => n.toLocaleString('pl-PL', { maximumFractionDigits: d });
  if (base === 'ml') return `${pl(Math.max(0.1, Math.round(value / 100) / 10))} l`;
  if (base === 'g') return value >= 1000 ? `${pl(Math.round(value / 100) / 10)} kg` : `${Math.max(50, Math.round(value / 50) * 50)} g`;
  if (base === 'szt') return `${Math.ceil(value)} szt.`;
  const n = Math.ceil(value);
  return `${n} ${n === 1 ? 'porcję' : n < 5 ? 'porcje' : 'porcji'}`;
}

export function estimate(d: DishAmount, t: Tally): Estimate {
  const p = portions(d);
  const eaters = t.yes, eatersMax = t.yes + t.undecided;
  if (p === null) return { status: 'unknown', portions: null, eaters, eatersMax, hint: null };
  if (eaters === 0) return { status: 'waiting', portions: p, eaters, eatersMax, hint: null };

  const ratio = p / eaters;
  if (ratio < 0.9) {
    const norm = NORMS[d.category];
    const missingPortions = eaters - p;
    const byAmount = d.unit !== 'porcje' && d.unit !== 'blachy' && !d.servings && norm;
    const hint = `brakuje ok. ${byAmount ? formatAmount(missingPortions * norm.per, norm.base) : formatAmount(missingPortions, 'porcje')}`;
    return { status: 'low', portions: p, eaters, eatersMax, hint };
  }
  if (ratio > 1.5 && p >= eatersMax) return { status: 'plenty', portions: p, eaters, eatersMax, hint: null };
  const hint = p < eatersMax * 0.9 ? 'może zabraknąć, jeśli niezdecydowani też zjedzą' : null;
  return { status: 'ok', portions: p, eaters, eatersMax, hint };
}

export const STATUS_LABEL: Record<Status, string> = {
  low: 'za mało', ok: 'w sam raz', plenty: 'z zapasem', unknown: '', waiting: 'czekamy na ankietę',
};

/** How much is needed for the current "yes" voters, as text, e.g. "potrzeba ok. 3,6 l". */
export function neededText(d: DishAmount, t: Tally): string | null {
  const norm = NORMS[d.category];
  if (!norm || t.yes === 0) return null;
  return `potrzeba ok. ${formatAmount(t.yes * norm.per, norm.base)}`;
}
