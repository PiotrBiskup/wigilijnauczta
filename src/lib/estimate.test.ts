import { describe, expect, it } from 'vitest';
import { estimate, portions, tally, formatAmount } from './estimate';
import { matchIllustration } from '../illustrations/draw';
import type { Votes } from '../types';

const t = (yes: number, undecided = 0) => ({ yes, no: 16 - yes - undecided, undecided });

describe('portions', () => {
  it('converts litres of soup with the 300 ml norm', () => {
    expect(portions({ category: 'zupy', qty: 3, unit: 'l', servings: null })).toBeCloseTo(10);
  });
  it('uses explicit servings first', () => {
    expect(portions({ category: 'zupy', qty: 3, unit: 'l', servings: 20 })).toBe(20);
  });
  it('counts pierogi by pieces (6 per person)', () => {
    expect(portions({ category: 'pierogi', qty: 60, unit: 'szt.', servings: null })).toBe(10);
  });
  it('converts pierogi by weight', () => {
    expect(portions({ category: 'pierogi', qty: 1.8, unit: 'kg', servings: null })).toBeCloseTo(10);
  });
  it('treats a cake as 10 portions', () => {
    expect(portions({ category: 'desery', qty: 2, unit: 'szt.', servings: null })).toBe(20);
  });
  it('baking trays are 15 portions', () => {
    expect(portions({ category: 'ryby', qty: 2, unit: 'blachy', servings: null })).toBe(30);
  });
  it('bottles of wine as 750 ml', () => {
    expect(portions({ category: 'napoje', qty: 2, unit: 'butelki', servings: null })).toBeCloseTo(3);
  });
  it('cannot estimate "komplet" or the "inne" category', () => {
    expect(portions({ category: 'inne', qty: 1, unit: 'komplet', servings: null })).toBeNull();
    expect(portions({ category: 'zupy', qty: 1, unit: 'komplet', servings: null })).toBeNull();
  });
  it('cannot estimate pieces of soup', () => {
    expect(portions({ category: 'zupy', qty: 3, unit: 'szt.', servings: null })).toBeNull();
  });
});

describe('estimate', () => {
  it('flags too little soup with a hint in litres', () => {
    const e = estimate({ category: 'zupy', qty: 3, unit: 'l', servings: null }, t(12));
    expect(e.status).toBe('low');
    expect(e.hint).toBe('brakuje ok. 0,6 l');
  });
  it('ok when it roughly fits', () => {
    expect(estimate({ category: 'zupy', qty: 5, unit: 'l', servings: null }, t(15)).status).toBe('ok');
  });
  it('plenty when far more than needed', () => {
    expect(estimate({ category: 'pierogi', qty: 120, unit: 'szt.', servings: null }, t(8)).status).toBe('plenty');
  });
  it('waits for the survey when nobody said yes', () => {
    expect(estimate({ category: 'zupy', qty: 5, unit: 'l', servings: null }, t(0, 16)).status).toBe('waiting');
  });
  it('warns softly when undecided people could tip it over', () => {
    const e = estimate({ category: 'zupy', qty: 3, unit: 'l', servings: null }, t(10, 6));
    expect(e.status).toBe('ok');
    expect(e.hint).toMatch(/niezdecydowani/);
  });
  it('hint in portions when servings were given', () => {
    expect(estimate({ category: 'ryby', qty: 1, unit: 'blachy', servings: 10 }, t(16)).hint).toBe('brakuje ok. 6 porcji');
  });
});

describe('tally', () => {
  it('counts yes/no/undecided over the 16 people', () => {
    const v: Votes = { Inga: { a: 'yes' }, Gosia: { a: 'no' }, Piotr: { a: 'yes', b: 'no' }, Nobody: { a: 'yes' } };
    expect(tally('a', v)).toEqual({ yes: 2, no: 1, undecided: 13 });
  });
});

describe('formatAmount', () => {
  it('formats grams and kilograms', () => {
    expect(formatAmount(320, 'g')).toBe('300 g');
    expect(formatAmount(1450, 'g')).toBe('1,5 kg');
    expect(formatAmount(11, 'szt')).toBe('11 szt.');
  });
});

describe('matchIllustration', () => {
  it.each([
    ['Barszcz czerwony z uszkami', 'zupy', 'barszcz'],
    ['Uszka z grzybami', 'pierogi', 'uszka'],
    ['Pierogi ruskie', 'pierogi', 'pierogi_ruskie'],
    ['Karp w galarecie', 'ryby', 'karp_galareta'],
    ['Smażony karp', 'ryby', 'karp_smazony'],
    ['Śledzie w śmietanie', 'przystawki', 'sledzie_smietana'],
    ['Makowiec babci', 'desery', 'makowiec'],
    ['Sernik wiedeński', 'desery', 'sernik'],
    ['Kompot z suszu', 'napoje', 'kompot'],
    ['Coś tajemniczego', 'sosy', 'sos'],
    ['Niespodzianka', 'desery', 'makowiec'],
  ])('%s → %s', (name, cat, key) => {
    expect(matchIllustration(name, cat)).toBe(key);
  });
});
