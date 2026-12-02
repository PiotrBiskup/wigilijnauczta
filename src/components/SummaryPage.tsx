import type { Ctx } from '../app';
import { CATEGORIES, PEOPLE, EVENT } from '../config';
import { PageHeader, Avatar } from './Chrome';
import { qtyText } from './DishCard';

export function SummaryPage({ ctx }: { ctx: Ctx }) {
  const { dishes, votes, info, me } = ctx;
  const votable = dishes.filter(d => d.category !== 'inne');
  const emptyCats = CATEGORIES.filter(c => c.id !== 'inne' && !dishes.some(d => d.category === c.id));
  const low = dishes.filter(d => info.get(d.id)?.est.status === 'low');
  const noSurvey = PEOPLE.filter(p => votable.some(d => !votes[p]?.[d.id]));
  const nothingYet = PEOPLE.filter(p => !dishes.some(d => d.cook === p));

  const text = [
    `${EVENT.title} — kto co przynosi:`,
    ...PEOPLE.filter(p => !nothingYet.includes(p)).map(p =>
      `• ${p}: ${dishes.filter(d => d.cook === p).map(d => `${d.name} (${qtyText(d)})`).join(', ')}`),
    emptyCats.length ? `\nBrakuje: ${emptyCats.map(c => c.short).join(', ')}` : '',
    low.length ? `Za mało: ${low.map(d => `${d.name} (${info.get(d.id)!.est.hint})`).join('; ')}` : '',
    noSurvey.length ? `Ankieta czeka na: ${noSurvey.join(', ')}` : '',
    `\n${location.origin}${location.pathname}`,
  ].filter(Boolean).join('\n');

  async function copy() {
    try { await navigator.clipboard.writeText(text); ctx.toast('Skopiowano — wklej na grupę'); }
    catch { ctx.toast('Nie udało się skopiować'); }
  }

  return (
    <>
      <PageHeader me={me} tab={ctx.tab} go={ctx.go} eyebrow="Podsumowanie" title="Kto co przynosi" />
      <main class="summary">
        <div class="tiles">
          <div class="tile"><b>{dishes.length}</b>potraw na stole</div>
          <div class={`tile${emptyCats.length ? ' alert' : ''}`}><b>{emptyCats.length}</b>pustych kategorii</div>
          <div class={`tile${noSurvey.length ? ' alert' : ''}`}><b>{noSurvey.length}</b>bez pełnej ankiety</div>
        </div>

        {(emptyCats.length > 0 || low.length > 0) && (
          <section class="card warn-card">
            <h2 class="card-title">Do uzupełnienia</h2>
            {emptyCats.map(c => (
              <button key={c.id} class="warn-row" onClick={() => ctx.openAdd(c.id)}>
                <span><b>{c.label}</b> — jeszcze nikt się nie zgłosił</span><span class="btn-link">Dodaj</span>
              </button>
            ))}
            {low.map(d => (
              <button key={d.id} class="warn-row" onClick={() => ctx.openDish(d.id)}>
                <span><b>{d.name}</b> ({d.cook}) — {info.get(d.id)!.est.hint}</span><span class="status low">za mało</span>
              </button>
            ))}
          </section>
        )}

        <section class="card">
          <h2 class="card-title">Kto co przynosi</h2>
          {PEOPLE.map(p => {
            const ds = dishes.filter(d => d.cook === p);
            return (
              <div key={p} class={`person-row${ds.length ? '' : ' idle'}`}>
                <Avatar name={p} size="md" />
                <div class="person-body">
                  <div class="person-name">{p}{p === me && <span class="you"> (Ty)</span>}</div>
                  <div class="person-dishes">
                    {ds.length ? ds.map(d => (
                      <button key={d.id} class="person-dish" onClick={() => ctx.openDish(d.id)}>{d.name} <span>{qtyText(d)}</span></button>
                    )) : <em>jeszcze nic nie zadeklarował(a)</em>}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {noSurvey.length > 0 && (
          <section class="card">
            <h2 class="card-title">Ankieta czeka na</h2>
            <div class="chips">{noSurvey.map(p => <span key={p} class="chip">{p}</span>)}</div>
          </section>
        )}

        <button class="btn btn-ghost copy-btn" onClick={copy}>Kopiuj podsumowanie na grupę</button>
      </main>
    </>
  );
}
