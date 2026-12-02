import { useEffect, useState } from 'preact/hooks';
import type { Ctx } from '../app';
import type { Answer } from '../types';
import { CATEGORIES } from '../config';
import { setAnswers } from '../data/store';
import { illustrationHTML, illustrationKeyFor } from '../illustrations';
import { PageHeader } from './Chrome';

export function YesNo({ value, onChange }: { value?: Answer; onChange: (a: Answer | null) => void }) {
  return (
    <span class="yn" role="group" aria-label="Czy zjesz?">
      <button type="button" class={value === 'yes' ? 'yes' : ''} aria-pressed={value === 'yes'} onClick={() => onChange(value === 'yes' ? null : 'yes')}>Tak</button>
      <button type="button" class={value === 'no' ? 'no' : ''} aria-pressed={value === 'no'} onClick={() => onChange(value === 'no' ? null : 'no')}>Nie</button>
    </span>
  );
}

export function SurveyPage({ ctx }: { ctx: Ctx }) {
  const { dishes, votes, me } = ctx;
  const seenKey = `wu.seen.${me}`;
  const [lastSeen] = useState(() => Number(localStorage.getItem(seenKey) ?? 0));
  useEffect(() => () => localStorage.setItem(seenKey, String(Date.now())), []);

  const mine = votes[me] ?? {};
  const votable = dishes.filter(d => d.category !== 'inne');
  const answered = votable.filter(d => mine[d.id]).length;
  const answer = (id: string, a: Answer | null) => setAnswers(ctx.eventId, me, { [id]: a });

  return (
    <>
      <PageHeader me={me} tab={ctx.tab} go={ctx.go} eyebrow="Ankieta" title="Czy będziesz to jeść?">
        <div class="survey-progress">
          <div class="survey-bar"><i style={{ width: votable.length ? `${(answered / votable.length) * 100}%` : '0' }} /></div>
          <div>Odpowiedziano na <b>{answered}</b> z {votable.length}{answered === votable.length && votable.length > 0 ? ' — dziękujemy!' : ''}</div>
        </div>
      </PageHeader>

      <main class="survey">
        <p class="survey-intro">Zaznacz przy każdym daniu, czy go spróbujesz. Dzięki temu gotujący będą wiedzieć, ile przygotować.</p>
        {votable.length === 0 && <p class="empty-note">Na stole jeszcze pusto — wróć, gdy ktoś coś zadeklaruje.</p>}
        {CATEGORIES.filter(c => c.id !== 'inne').map(c => {
          const ds = votable.filter(d => d.category === c.id);
          if (!ds.length) return null;
          return (
            <section key={c.id} class="survey-cat">
              <div class="section-head">
                <h2>{c.short}</h2><span class="rule" />
                <button class="btn-link" onClick={() => setAnswers(ctx.eventId, me, Object.fromEntries(ds.map(d => [d.id, 'yes' as Answer])))}>Tak dla wszystkich</button>
              </div>
              {ds.map(d => {
                const isNew = !mine[d.id] && d.createdAt > lastSeen && lastSeen > 0;
                return (
                  <div key={d.id} class={`survey-row${mine[d.id] ? '' : ' pending'}`}>
                    <button class="survey-art" onClick={() => ctx.openDish(d.id)} aria-label={`Szczegóły: ${d.name}`}
                      dangerouslySetInnerHTML={{ __html: illustrationHTML(illustrationKeyFor(d), d.name) }} />
                    <div class="survey-text">
                      <div class="survey-name">{d.name}{isNew && <span class="badge-new">Nowe</span>}</div>
                      <div class="survey-by">{d.cook === me ? 'Twoje danie' : `przygotowuje ${d.cook}`}</div>
                    </div>
                    <YesNo value={mine[d.id]} onChange={a => answer(d.id, a)} />
                  </div>
                );
              })}
            </section>
          );
        })}
      </main>
    </>
  );
}
