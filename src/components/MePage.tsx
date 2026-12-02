import type { Ctx } from '../app';
import { PageHeader } from './Chrome';
import { DishCard } from './DishCard';

function greeting() {
  const h = new Date().getHours();
  return h < 18 && h >= 5 ? 'Dzień dobry' : 'Dobry wieczór';
}

export function MePage({ ctx }: { ctx: Ctx }) {
  const { dishes, votes, me } = ctx;
  const mine = dishes.filter(d => d.cook === me);
  const votable = dishes.filter(d => d.category !== 'inne');
  const answered = votable.filter(d => votes[me]?.[d.id]).length;
  const yes = votable.filter(d => votes[me]?.[d.id] === 'yes');

  return (
    <>
      <PageHeader me={me} tab={ctx.tab} go={ctx.go} eyebrow="Moje" title={`${greeting()}, ${me}`} />
      <main class="me">
        <section>
          <div class="section-head"><h2>Przygotowuję</h2><span class="rule" /><span class="count">{mine.length}</span></div>
          {mine.length ? mine.map(d => <DishCard key={d.id} ctx={ctx} dish={d} />) : (
            <div class="empty-cat">
              <div class="t">Jeszcze nic nie zadeklarowałeś(-aś)</div>
              <div class="s">Zobacz, czego brakuje na stole, i dopisz swoje danie.</div>
              <button class="btn-link" onClick={() => ctx.openAdd()}>Dodaj danie</button>
            </div>
          )}
        </section>

        <section>
          <div class="section-head"><h2>Moja ankieta</h2><span class="rule" /><span class="count">{answered}/{votable.length}</span></div>
          <div class="card me-survey">
            {answered < votable.length
              ? <p>Brakuje Twojej odpowiedzi przy {votable.length - answered} {votable.length - answered === 1 ? 'daniu' : 'daniach'}.</p>
              : <p>Wszystko zaznaczone — dziękujemy!</p>}
            {yes.length > 0 && <p class="me-yes">Zjesz: {yes.map(d => d.name).join(', ')}</p>}
            <button class="btn btn-primary" onClick={() => ctx.go('ankieta')}>{answered < votable.length ? 'Dokończ ankietę' : 'Zobacz ankietę'}</button>
          </div>
        </section>

        <section class="me-actions">
          <button class="btn btn-ghost" onClick={ctx.switchPerson}>To nie ja — zmień osobę</button>
          <button class="btn-link" onClick={ctx.logout}>Wyloguj z tego urządzenia</button>
        </section>
      </main>
    </>
  );
}
