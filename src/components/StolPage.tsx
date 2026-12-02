import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CATEGORIES, EVENT, PEOPLE } from '../config';
import type { Ctx } from '../app';
import { TopRow, daysLeft, daysWord } from './Chrome';
import { buildTable } from './tableScene';
import { parts, illustrationHTML, CATEGORY_ILLUSTRATION } from '../illustrations';
import { DishCard } from './DishCard';

export function StolPage({ ctx }: { ctx: Ctx }) {
  const { dishes, votes, me, tab, go } = ctx;
  const filled = CATEGORIES.filter(c => dishes.some(d => d.category === c.id)).length;
  const responded = PEOPLE.filter(p => Object.keys(votes[p] ?? {}).length > 0).length;
  const days = daysLeft();

  return (
    <>
      <div class="strip tartan-red" />
      <header class="hero">
        <TopRow me={me} tab={tab} go={go} />
        <div class="eyebrow">16 osób · {EVENT.dateLabel}</div>
        <h1>{EVENT.title}</h1>
        <div class="sub">{EVENT.subtitle}</div>
        {days > 0
          ? <div class="count-down">{days === 1 ? 'został' : 'zostały'} <b>{days}</b> {daysWord(days)}</div>
          : <div class="count-down">Wesołych <b>Świąt</b></div>}
        <div class="hero-stats">
          <div><b>{dishes.length}</b>potraw</div>
          <div><b>{filled}/12</b>kategorii</div>
          <div><b>{responded}/16</b>w ankiecie</div>
        </div>
      </header>

      <TableView ctx={ctx} />
      <p class="table-note">Dotknij potrawy, aby zobaczyć szczegóły · Twoje miejsce ma burgundową winietkę</p>

      <MenuList ctx={ctx} />
    </>
  );
}

function TableView({ ctx }: { ctx: Ctx }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current!;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scene = width ? buildTable(width, { dishes: ctx.dishes, me: ctx.me, newIds: ctx.newIds }) : null;

  useEffect(() => {
    const el = ref.current!;
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest('[data-id],[data-cat]') as HTMLElement | null;
      if (!t) return;
      if (t.dataset.id) ctx.openDish(t.dataset.id);
      else if (t.dataset.cat) ctx.openAdd(t.dataset.cat as any);
    };
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, [ctx.openDish, ctx.openAdd]);

  return (
    <div class="table-wrap">
      <div ref={ref} class={`table${scene?.horizontal ? ' is-h' : ''}`} style={{ height: scene ? `${scene.height}px` : '900px' }}
        dangerouslySetInnerHTML={{ __html: scene?.html ?? '' }} />
    </div>
  );
}

function MenuList({ ctx }: { ctx: Ctx }) {
  const { dishes } = ctx;
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section class="menu">
      <div class="menu-head">
        <div class="holly-divider"><svg width="34" height="20" viewBox="-17 -10 34 20" dangerouslySetInnerHTML={{ __html: parts.holly(-6, 0, 0.8, 0) }} /></div>
        <h2>Nasze wigilijne menu</h2>
        <p>Wybierz kategorię i dopisz, co przygotujesz</p>
      </div>
      <div class="menu-list">
        {CATEGORIES.map(c => {
          const ds = dishes.filter(d => d.category === c.id);
          const isOpen = open === c.id && ds.length > 0;
          const missing = ds.length === 0 && c.id !== 'inne';
          return (
            <div key={c.id} class={`cat-card${missing ? ' missing' : ''}${isOpen ? ' open' : ''}`}>
              <div class="cat-row">
                <button class="cat-toggle" onClick={() => setOpen(isOpen ? null : c.id)} aria-expanded={isOpen} disabled={!ds.length}>
                  <span class="cat-icon" dangerouslySetInnerHTML={{ __html: illustrationHTML(CATEGORY_ILLUSTRATION[c.id]) }} />
                  <span class="cat-text">
                    <span class="cat-name">{c.label}{ds.length > 0 && <span class="n">{ds.length}</span>}</span>
                    <span class={`cat-sub${missing ? ' missing' : ''}`}>
                      {ds.length ? ds.map(d => d.name).join(', ') : missing ? 'Jeszcze nikt — może Ty?' : c.hint}
                    </span>
                  </span>
                </button>
                <button class="cat-add" onClick={() => ctx.openAdd(c.id)} aria-label={`Dodaj: ${c.label}`}>Dodaj</button>
              </div>
              {isOpen && (
                <div class="cat-dishes">
                  {ds.map(d => <DishCard key={d.id} ctx={ctx} dish={d} />)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

