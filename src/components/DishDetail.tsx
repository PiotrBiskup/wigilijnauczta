import { useState } from 'preact/hooks';
import type { Ctx } from '../app';
import type { Dish } from '../types';
import { categoryById, PEOPLE, WARN_TAGS } from '../config';
import { STATUS_LABEL, neededText } from '../lib/estimate';
import { removeDish, setAnswers } from '../data/store';
import { illustrationHTML, illustrationKeyFor } from '../illustrations';
import { Avatar, Sheet } from './Chrome';
import { qtyText } from './DishCard';
import { YesNo } from './SurveyPage';

export function DishDetail({ ctx, dish: d, onClose }: { ctx: Ctx; dish: Dish; onClose: () => void }) {
  const [confirmDel, setConfirmDel] = useState(false);
  const inf = ctx.info.get(d.id)!;
  const mine = ctx.votes[ctx.me]?.[d.id];
  const eaters = PEOPLE.filter(p => ctx.votes[p]?.[d.id] === 'yes');
  const needed = neededText(d, inf.tally);

  async function del() {
    await removeDish(ctx.eventId, d.id);
    ctx.toast('Usunięto danie');
    onClose();
  }

  return (
    <Sheet onClose={onClose} label={d.name}>
      <div class="sheet-top">
        <div class="sheet-art" dangerouslySetInnerHTML={{ __html: illustrationHTML(illustrationKeyFor(d), d.name) }} />
        <div>
          <div class="eyebrow">{categoryById(d.category).label}</div>
          <h3 class="sheet-title">{d.name}</h3>
          <div class="dish-by"><Avatar name={d.cook} />przygotowuje <b>{d.cook}</b></div>
        </div>
      </div>

      {d.category !== 'inne' ? (
        <div class="sheet-grid">
          <div><b>{qtyText(d)}</b>{d.servings ? `≈ ${d.servings} porcji` : 'przygotuje'}</div>
          <div><b>{inf.tally.yes}/{PEOPLE.length}</b>zje{inf.tally.undecided ? ` · ${inf.tally.undecided} ?` : ''}</div>
          <div><b class={`status ${inf.est.status}`}>{STATUS_LABEL[inf.est.status] || '—'}</b>ilość</div>
        </div>
      ) : <div class="sheet-grid one"><div><b>{qtyText(d)}</b>przygotuje</div></div>}

      {(inf.est.hint || needed) && <p class={`hint${inf.est.status === 'low' ? '' : ' soft'}`}>{[needed, inf.est.hint].filter(Boolean).join(' · ')}</p>}
      {d.tags.length > 0 && <div class="tags">{d.tags.map(t => <span key={t} class={`tag${WARN_TAGS.has(t) ? ' warn' : ''}`}>{t}</span>)}</div>}
      {d.note && <p class="sheet-note">„{d.note}”</p>}

      {d.category !== 'inne' && (
        <div class="sheet-vote">
          <span>Czy zjesz?</span>
          <YesNo value={mine} onChange={a => setAnswers(ctx.eventId, ctx.me, { [d.id]: a })} />
        </div>
      )}
      {eaters.length > 0 && <p class="sheet-eaters">Zjedzą: {eaters.join(', ')}</p>}

      <div class="sheet-actions">
        {confirmDel
          ? <button class="btn btn-danger" onClick={del}>Na pewno usunąć?</button>
          : <button class="btn btn-ghost" onClick={() => setConfirmDel(true)}>Usuń</button>}
        <button class="btn btn-primary" onClick={() => { onClose(); ctx.openEdit(d); }}>Edytuj</button>
      </div>
      <p class="sheet-meta">Dodał(a) {d.createdBy}{d.updatedBy !== d.createdBy ? ` · ostatnio zmienił(a) ${d.updatedBy}` : ''}</p>
    </Sheet>
  );
}
