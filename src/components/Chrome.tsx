import type { ComponentChildren } from 'preact';
import { useEffect } from 'preact/hooks';
import { EVENT, type Person } from '../config';
import { avatarColor } from './tableScene';

export type Tab = 'stol' | 'ankieta' | 'lista' | 'moje';
export const TABS: { id: Tab; label: string; long: string }[] = [
  { id: 'stol', label: 'Stół', long: 'Stół' },
  { id: 'ankieta', label: 'Ankieta', long: 'Ankieta' },
  { id: 'lista', label: 'Lista', long: 'Podsumowanie' },
  { id: 'moje', label: 'Moje', long: 'Moje' },
];

export function daysLeft(now = Date.now()) {
  return Math.max(0, Math.ceil((EVENT.date.getTime() - now) / 86400000));
}
export function daysWord(n: number) {
  if (n === 1) return 'dzień';
  return 'dni';
}

function Monogram() {
  return (
    <svg class="monogram" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="20" fill="none" stroke="#b8925a" stroke-width="1" />
      <circle cx="22" cy="22" r="17" fill="none" stroke="#b8925a" stroke-width=".5" />
      <text x="22" y="29" text-anchor="middle" font-family="Cormorant Garamond, serif" font-style="italic" font-weight="600" font-size="22" fill="#d8bd8a">W</text>
    </svg>
  );
}

export function TopRow({ me, tab, go }: { me: Person; tab: Tab; go: (t: Tab) => void }) {
  return (
    <div class="hero-top">
      <a href="#stol" onClick={e => { e.preventDefault(); go('stol'); }} aria-label="Stół"><Monogram /></a>
      <nav class="topnav">
        {TABS.map(t => <a key={t.id} href={`#${t.id}`} class={tab === t.id ? 'active' : ''} onClick={e => { e.preventDefault(); go(t.id); }}>{t.long}</a>)}
      </nav>
      <button class="avatar avatar-btn" style={{ background: avatarColor(me) }} onClick={() => go('moje')} aria-label={`Moje — ${me}`}>{me[0]}</button>
    </div>
  );
}

export function PageHeader({ me, tab, go, eyebrow, title, children }: {
  me: Person; tab: Tab; go: (t: Tab) => void; eyebrow: string; title: string; children?: ComponentChildren;
}) {
  return (
    <>
      <div class="strip tartan-red" />
      <header class="hero hero-compact">
        <TopRow me={me} tab={tab} go={go} />
        <div class="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {children}
      </header>
    </>
  );
}

const ICONS: Record<Tab, preact.JSX.Element> = {
  stol: <svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="6" /><circle cx="12" cy="12" r="3" /></svg>,
  ankieta: <svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1.5" /><path d="M8.5 9l2 2 4-4M8.5 15h7" /></svg>,
  lista: <svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-3-6 3z" /><path d="M9 8h6M9 12h6" /></svg>,
  moje: <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>,
};

export function TabBar({ tab, go, surveyDot }: { tab: Tab; go: (t: Tab) => void; surveyDot: boolean }) {
  return (
    <nav class="tabbar">
      {TABS.map(t => (
        <a key={t.id} href={`#${t.id}`} class={`tab${tab === t.id ? ' active' : ''}`} aria-current={tab === t.id ? 'page' : undefined}
          onClick={e => { e.preventDefault(); go(t.id); }}>
          {ICONS[t.id]}{t.label}{t.id === 'ankieta' && surveyDot && <span class="dot" />}
        </a>
      ))}
    </nav>
  );
}

export function Sheet({ onClose, children, label }: { onClose: () => void; children: ComponentChildren; label: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    document.body.classList.add('no-scroll');
    return () => { removeEventListener('keydown', k); document.body.classList.remove('no-scroll'); };
  }, []);
  return (
    <>
      <div class="scrim" onClick={onClose} />
      <div class="sheet" role="dialog" aria-modal="true" aria-label={label}>
        <div class="handle" />
        <button class="sheet-close" onClick={onClose} aria-label="Zamknij">×</button>
        {children}
      </div>
    </>
  );
}

export function Avatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
  return <span class={`avatar${size === 'sm' ? ' sm' : ''}`} style={{ background: avatarColor(name) }}>{name[0]}</span>;
}
