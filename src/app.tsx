import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { PEOPLE, type CategoryId, type Person } from './config';
import { useDishes, useVotes } from './data/store';
import { estimate, tally, type Estimate, type Tally } from './lib/estimate';
import type { Dish, Votes } from './types';
import { Gate, NamePicker } from './components/Gate';
import { TabBar, type Tab } from './components/Chrome';
import { StolPage } from './components/StolPage';
import { DishForm } from './components/DishForm';
import { DishDetail } from './components/DishDetail';
import { SurveyPage } from './components/SurveyPage';
import { SummaryPage } from './components/SummaryPage';
import { MePage } from './components/MePage';

const LS_EVENT = 'wu.event', LS_ME = 'wu.me';

export function App() {
  const [eventId, setEventId] = useState(() => localStorage.getItem(LS_EVENT));
  const [me, setMe] = useState<Person | null>(() => {
    const v = localStorage.getItem(LS_ME);
    return v && (PEOPLE as readonly string[]).includes(v) ? (v as Person) : null;
  });

  if (!eventId) return <Gate onUnlock={id => { localStorage.setItem(LS_EVENT, id); setEventId(id); }} />;
  if (!me) return <NamePicker onPick={p => { localStorage.setItem(LS_ME, p); setMe(p); }}
    onBack={() => { localStorage.removeItem(LS_EVENT); setEventId(null); }} />;

  return <Main eventId={eventId} me={me}
    switchPerson={() => { localStorage.removeItem(LS_ME); setMe(null); }}
    logout={() => { localStorage.removeItem(LS_ME); localStorage.removeItem(LS_EVENT); setMe(null); setEventId(null); }} />;
}

export interface DishInfo { tally: Tally; est: Estimate }

export interface Ctx {
  eventId: string;
  me: Person;
  dishes: Dish[];
  votes: Votes;
  info: Map<string, DishInfo>;
  newIds: Set<string>;
  tab: Tab;
  go: (t: Tab) => void;
  openAdd: (cat?: CategoryId) => void;
  openDish: (id: string) => void;
  openEdit: (d: Dish) => void;
  toast: (msg: string) => void;
  switchPerson: () => void;
  logout: () => void;
}

type SheetState = { kind: 'add'; category?: CategoryId } | { kind: 'edit'; dish: Dish } | { kind: 'detail'; id: string } | null;

const tabFromHash = (): Tab => {
  const h = location.hash.slice(1);
  return (['stol', 'ankieta', 'lista', 'moje'] as Tab[]).includes(h as Tab) ? (h as Tab) : 'stol';
};

function Main({ eventId, me, switchPerson, logout }: { eventId: string; me: Person; switchPerson: () => void; logout: () => void }) {
  const { dishes: loaded, error } = useDishes(eventId);
  const votes = useVotes(eventId);
  const dishes = loaded ?? [];
  const [tab, setTab] = useState<Tab>(tabFromHash);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const h = () => setTab(tabFromHash());
    addEventListener('hashchange', h);
    return () => removeEventListener('hashchange', h);
  }, []);
  const go = (t: Tab) => {
    if (t !== tab) { history.pushState(null, '', `#${t}`); setTab(t); }
    scrollTo({ top: 0 });
  };

  // dishes that appeared while the page is open → "land" animation
  const known = useRef<Set<string> | null>(null);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!loaded) return;
    if (!known.current) { known.current = new Set(loaded.map(d => d.id)); return; }
    const fresh = loaded.filter(d => !known.current!.has(d.id)).map(d => d.id);
    if (!fresh.length) return;
    fresh.forEach(id => known.current!.add(id));
    setNewIds(new Set(fresh));
    const t = setTimeout(() => setNewIds(new Set()), 4000);
    return () => clearTimeout(t);
  }, [loaded]);

  const info = useMemo(() => {
    const m = new Map<string, DishInfo>();
    for (const d of dishes) {
      const t = tally(d.id, votes);
      m.set(d.id, { tally: t, est: estimate(d, t) });
    }
    return m;
  }, [dishes, votes]);

  const toast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2600); };

  const ctx: Ctx = {
    eventId, me, dishes, votes, info, newIds, tab, go, toast, switchPerson, logout,
    openAdd: category => setSheet({ kind: 'add', category }),
    openDish: id => setSheet({ kind: 'detail', id }),
    openEdit: dish => setSheet({ kind: 'edit', dish }),
  };

  const myAnswers = votes[me] ?? {};
  const unanswered = dishes.filter(d => d.category !== 'inne' && !myAnswers[d.id]).length;
  const detail = sheet?.kind === 'detail' ? dishes.find(d => d.id === sheet.id) : undefined;

  return (
    <div class={`page page-${tab}`}>
      {error && <div class="banner-error">Problem z połączeniem: {error}</div>}
      {loaded === null && !error && <div class="loading">Nakrywamy do stołu…</div>}
      {tab === 'stol' && <StolPage ctx={ctx} />}
      {tab === 'ankieta' && <SurveyPage ctx={ctx} />}
      {tab === 'lista' && <SummaryPage ctx={ctx} />}
      {tab === 'moje' && <MePage ctx={ctx} />}

      {tab !== 'ankieta' && (
        <button class="fab" onClick={() => setSheet({ kind: 'add' })}><span class="plus">+</span> Dodaj danie</button>
      )}
      <TabBar tab={tab} go={go} surveyDot={unanswered > 0} />

      {sheet?.kind === 'add' && <DishForm ctx={ctx} initialCategory={sheet.category} onClose={() => setSheet(null)} />}
      {sheet?.kind === 'edit' && <DishForm ctx={ctx} dish={sheet.dish} onClose={() => setSheet(null)} />}
      {detail && <DishDetail ctx={ctx} dish={detail} onClose={() => setSheet(null)} />}
      {toastMsg && <div class="toast" role="status">{toastMsg}</div>}
    </div>
  );
}
