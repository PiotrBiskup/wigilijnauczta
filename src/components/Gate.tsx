import { useState } from 'preact/hooks';
import { EVENT, PEOPLE, type Person } from '../config';
import { eventIdFromPassword } from '../lib/hash';
import { checkEvent } from '../data/store';
import { wreathSVG, avatarColor } from './tableScene';

export function Gate({ onUnlock }: { onUnlock: (eventId: string) => void }) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: Event) {
    e.preventDefault();
    if (!pw.trim()) return;
    setBusy(true); setErr(null);
    try {
      const id = await eventIdFromPassword(pw);
      if (await checkEvent(id)) onUnlock(id);
      else setErr('To nie to hasło. Spróbuj jeszcze raz.');
    } catch {
      setErr('Brak połączenia. Sprawdź internet i spróbuj ponownie.');
    } finally { setBusy(false); }
  }

  return (
    <div class="gate">
      <div class="strip tartan-red" />
      <div class="gate-inner">
        <div class="gate-wreath" dangerouslySetInnerHTML={{ __html: wreathSVG() }} />
        <div class="eyebrow">16 osób · {EVENT.dateLabel}</div>
        <h1 class="gate-title">{EVENT.title}</h1>
        <div class="gate-sub">{EVENT.subtitle}</div>
        <form class="gate-form" onSubmit={submit}>
          <label class="gate-label" for="pw">Hasło do naszej Wigilii</label>
          <input id="pw" class="input gate-input" type="password" autocomplete="current-password" autocapitalize="none"
            value={pw} onInput={e => setPw((e.target as HTMLInputElement).value)} placeholder="wpisz hasło" />
          {err && <div class="gate-err" role="alert">{err}</div>}
          <button class="btn btn-gold" disabled={busy}>{busy ? 'Sprawdzam…' : 'Wejdź do stołu'}</button>
        </form>
      </div>
      <div class="strip tartan-red gate-bottom" />
    </div>
  );
}

export function NamePicker({ onPick, onBack }: { onPick: (p: Person) => void; onBack: () => void }) {
  return (
    <div class="picker">
      <div class="strip tartan-red" />
      <div class="picker-inner">
        <div class="eyebrow">Wigilia 2026</div>
        <h1 class="picker-title">Kim jesteś?</h1>
        <p class="picker-sub">Wybierz swoje imię. Zapamiętamy je na tym urządzeniu.</p>
        <div class="picker-grid">
          {PEOPLE.map(p => (
            <button class="picker-tile" key={p} onClick={() => onPick(p)}>
              <span class="avatar" style={{ background: avatarColor(p) }}>{p[0]}</span>
              <span class="picker-name">{p}</span>
            </button>
          ))}
        </div>
        <button class="btn-link picker-back" onClick={onBack}>Zmień hasło</button>
      </div>
    </div>
  );
}
