import { useMemo, useState } from 'preact/hooks';
import type { Ctx } from '../app';
import type { Dish, DishInput } from '../types';
import { CATEGORIES, PEOPLE, TAGS, UNITS, type CategoryId, type Person, type Unit } from '../config';
import { addDish, updateDish } from '../data/store';
import { ILLU_META, illustrationHTML, matchIllustration } from '../illustrations';
import { Sheet } from './Chrome';

const DEFAULT_UNIT: Record<CategoryId, Unit> = {
  przystawki: 'porcje', zupy: 'l', pierogi: 'szt.', ryby: 'kg', dodatki: 'kg', salatki: 'kg',
  sosy: 'ml', warzywa: 'kg', pieczywo: 'szt.', desery: 'szt.', napoje: 'l', inne: 'komplet',
};

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').trim();

function similar(a: string, b: string) {
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  if (x === y || x.includes(y) || y.includes(x)) return true;
  const fx = x.split(/\s+/)[0], fy = y.split(/\s+/)[0];
  return fx.length >= 5 && fx.slice(0, 5) === fy.slice(0, 5);
}

export function DishForm({ ctx, dish, initialCategory, onClose }: {
  ctx: Ctx; dish?: Dish; initialCategory?: CategoryId; onClose: () => void;
}) {
  const startCat = dish?.category ?? initialCategory ?? 'zupy';
  const [name, setName] = useState(dish?.name ?? '');
  const [category, setCategory] = useState<CategoryId>(startCat);
  const [cook, setCook] = useState<Person>(dish?.cook ?? ctx.me);
  const [qty, setQty] = useState<string>(dish ? String(dish.qty).replace('.', ',') : '');
  const [unit, setUnit] = useState<Unit>(dish?.unit ?? DEFAULT_UNIT[startCat]);
  const [unitTouched, setUnitTouched] = useState(!!dish);
  const [servings, setServings] = useState<string>(dish?.servings ? String(dish.servings) : '');
  const [tags, setTags] = useState<string[]>(dish?.tags ?? []);
  const [note, setNote] = useState(dish?.note ?? '');
  const [illu, setIllu] = useState<string | null>(dish?.illustration ?? null);
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const autoKey = matchIllustration(name, category);
  const key = illu ?? autoKey;

  const dupes = useMemo(() => ctx.dishes.filter(d => d.id !== dish?.id && d.category === category && similar(d.name, name)),
    [name, category, ctx.dishes]);

  const pickCategory = (c: CategoryId) => {
    setCategory(c);
    if (!unitTouched) setUnit(DEFAULT_UNIT[c]);
  };

  async function save(e: Event) {
    e.preventDefault();
    const q = unit === 'komplet' ? 1 : parseFloat(qty.replace(',', '.'));
    if (!name.trim()) return setErr('Podaj nazwę dania.');
    if (unit !== 'komplet' && (!isFinite(q) || q <= 0)) return setErr('Podaj ilość (np. 3 albo 2,5).');
    const s = servings ? parseInt(servings, 10) : null;
    const input: DishInput = {
      name: name.trim().slice(0, 80), category, cook, qty: Math.round(q * 100) / 100, unit,
      servings: s && s > 0 ? s : null, illustration: illu, tags, note: note.trim().slice(0, 300),
    };
    setBusy(true); setErr(null);
    try {
      if (dish) {
        await updateDish(ctx.eventId, ctx.me, dish.id, input);
        ctx.toast('Zapisano zmiany');
      } else {
        await addDish(ctx.eventId, ctx.me, input);
        ctx.toast('Danie ląduje na stole ✦');
        if (ctx.tab !== 'stol') ctx.go('stol');
        else scrollTo({ top: 0, behavior: 'smooth' });
      }
      onClose();
    } catch (e: any) {
      setErr('Nie udało się zapisać. Spróbuj ponownie.');
      console.error(e);
    } finally { setBusy(false); }
  }

  const toggleTag = (t: string) => setTags(tags.includes(t) ? tags.filter(x => x !== t) : [...tags, t]);

  return (
    <Sheet onClose={onClose} label={dish ? 'Edytuj danie' : 'Nowe danie'}>
      <form class="form" onSubmit={save}>
        <div class="form-head">
          <button type="button" class="form-art" onClick={() => setPicking(!picking)} aria-label="Zmień grafikę"
            dangerouslySetInnerHTML={{ __html: illustrationHTML(key) }} />
          <div>
            <div class="eyebrow">{dish ? 'Edycja' : 'Na stół'}</div>
            <h3 class="sheet-title">{dish ? 'Edytuj danie' : 'Nowe danie'}</h3>
            <button type="button" class="btn-link" onClick={() => setPicking(!picking)}>{picking ? 'Schowaj grafiki' : 'Zmień grafikę'}</button>
          </div>
        </div>

        {picking && (
          <div class="illu-grid" role="listbox" aria-label="Grafika na stole">
            <button type="button" class={`illu-opt auto${illu === null ? ' on' : ''}`} onClick={() => { setIllu(null); setPicking(false); }}>
              <span dangerouslySetInnerHTML={{ __html: illustrationHTML(autoKey) }} /><small>automatycznie</small>
            </button>
            {ILLU_META.map(m => (
              <button type="button" key={m.key} class={`illu-opt${illu === m.key ? ' on' : ''}`} title={m.label}
                onClick={() => { setIllu(m.key); setPicking(false); }}>
                <span dangerouslySetInnerHTML={{ __html: illustrationHTML(m.key) }} /><small>{m.label}</small>
              </button>
            ))}
          </div>
        )}

        <div class="field">
          <label for="f-name">Nazwa dania</label>
          <input id="f-name" class="input" value={name} maxLength={80} placeholder="np. Barszcz czerwony"
            onInput={e => setName((e.target as HTMLInputElement).value)} />
          {dupes.length > 0 && <div class="hint">Podobne już jest: {dupes.map(d => `„${d.name}” (${d.cook})`).join(', ')}</div>}
        </div>

        <div class="field">
          <label>Kategoria</label>
          <div class="chips">
            {CATEGORIES.map(c => (
              <button type="button" key={c.id} class={`chip${category === c.id ? ' on' : ''}`} onClick={() => pickCategory(c.id)}>{c.short}</button>
            ))}
          </div>
        </div>

        <div class="field">
          <label for="f-cook">Kto przygotowuje</label>
          <select id="f-cook" class="input" value={cook} onChange={e => setCook((e.target as HTMLSelectElement).value as Person)}>
            {PEOPLE.map(p => <option key={p} value={p}>{p === ctx.me ? `${p} (Ty)` : p}</option>)}
          </select>
        </div>

        <div class="field">
          <label for="f-qty">Ilość</label>
          <div class="qty-row">
            {unit !== 'komplet' && (
              <input id="f-qty" class="input qty-input" inputMode="decimal" value={qty} placeholder="0"
                onInput={e => setQty((e.target as HTMLInputElement).value.replace(/[^\d.,]/g, ''))} />
            )}
            <select class="input" value={unit} aria-label="Jednostka"
              onChange={e => { setUnit((e.target as HTMLSelectElement).value as Unit); setUnitTouched(true); }}>
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        {category !== 'inne' && (
          <div class="field">
            <label for="f-serv">Wystarczy na ok. <span class="opt">(liczba porcji, opcjonalnie)</span></label>
            <input id="f-serv" class="input" inputMode="numeric" value={servings} placeholder="policzymy z ilości"
              onInput={e => setServings((e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 3))} />
          </div>
        )}

        <div class="field">
          <label>Oznaczenia <span class="opt">(opcjonalnie)</span></label>
          <div class="chips">
            {TAGS.map(t => <button type="button" key={t} class={`chip${tags.includes(t) ? ' on-gold' : ''}`} onClick={() => toggleTag(t)}>{t}</button>)}
          </div>
        </div>

        <div class="field">
          <label for="f-note">Notatka <span class="opt">(opcjonalnie)</span></label>
          <textarea id="f-note" class="input" rows={2} maxLength={300} value={note} placeholder="np. przywiozę w termosie"
            onInput={e => setNote((e.target as HTMLTextAreaElement).value)} />
        </div>

        {err && <div class="form-err" role="alert">{err}</div>}
        <button class="btn btn-primary" disabled={busy}>{busy ? 'Zapisuję…' : dish ? 'Zapisz zmiany' : 'Postaw na stole'}</button>
      </form>
    </Sheet>
  );
}
