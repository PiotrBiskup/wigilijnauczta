import type { Ctx } from '../app';
import type { Dish } from '../types';
import { STATUS_LABEL } from '../lib/estimate';
import { illustrationHTML, illustrationKeyFor } from '../illustrations';
import { WARN_TAGS, PEOPLE } from '../config';
import { Avatar } from './Chrome';

export function qtyText(d: Dish) {
  if (d.unit === 'komplet') return 'komplet';
  return `${d.qty.toLocaleString('pl-PL')} ${d.unit}`;
}

export function DishCard({ ctx, dish: d }: { ctx: Ctx; dish: Dish }) {
  const inf = ctx.info.get(d.id);
  const t = inf?.tally;
  const est = inf?.est;
  return (
    <button class="dish" onClick={() => ctx.openDish(d.id)}>
      <span class="dish-thumb" dangerouslySetInnerHTML={{ __html: illustrationHTML(illustrationKeyFor(d), d.name) }} />
      <span class="dish-body">
        <span class="dish-top"><span class="dish-name">{d.name}</span><span class="qty">{qtyText(d)}</span></span>
        <span class="dish-by"><Avatar name={d.cook} />przygotowuje <b>{d.cook === ctx.me ? `${d.cook} (Ty)` : d.cook}</b></span>
        {d.tags.length > 0 && (
          <span class="tags">{d.tags.map(tg => <span key={tg} class={`tag${WARN_TAGS.has(tg) ? ' warn' : ''}`}>{tg}</span>)}</span>
        )}
        {d.category !== 'inne' && t && est && (
          <span class="dish-meta">
            <span class="eaters"><span class="bar"><i style={{ width: `${(t.yes / PEOPLE.length) * 100}%` }} /></span>zje {t.yes}/{PEOPLE.length}</span>
            {est.status !== 'unknown' && <span class={`status ${est.status}`}>{STATUS_LABEL[est.status]}</span>}
          </span>
        )}
        {est?.hint && <span class={`hint${est.status === 'ok' ? ' soft' : ''}`}>{est.hint}</span>}
      </span>
    </button>
  );
}
