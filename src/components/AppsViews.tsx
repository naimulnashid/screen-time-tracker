'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { formatDuration, formatOpens } from '@/lib/format';
import { Card, CardTitle } from './Card';
import { CloseIcon, GridIcon, SearchIcon, TableIcon } from './Icons';
import { matchesQuery, queryWords, searchText } from '@/lib/app-search';

export type AppsView = 'table' | 'grid';

const VIEW_KEY = 'st-apps-view';

/**
 * Table or grid, remembered per browser: a viewing preference, like the
 * theme, so localStorage rather than the database. Read in an effect, never
 * during render, so the server and the first client render agree.
 */
function useAppsView(): [AppsView, (v: AppsView) => void] {
  const [view, setView] = useState<AppsView>('table');
  useEffect(() => {
    try {
      if (localStorage.getItem(VIEW_KEY) === 'grid') setView('grid');
    } catch {
      /* storage blocked: the table it is */
    }
  }, []);
  const choose = (v: AppsView) => {
    setView(v);
    try { localStorage.setItem(VIEW_KEY, v); } catch { /* not remembered */ }
  };
  return [view, choose];
}

/** The two-way switch in the Apps card's head. */
function ViewToggle({ view, onChange }: { view: AppsView; onChange: (v: AppsView) => void }) {
  return (
    <div className="view-toggle" role="group" aria-label="Show apps as">
      <button type="button" data-active={view === 'table'} aria-pressed={view === 'table'} onClick={() => onChange('table')} title="Table">
        <TableIcon size={15} /><span>Table</span>
      </button>
      <button type="button" data-active={view === 'grid'} aria-pressed={view === 'grid'} onClick={() => onChange('grid')} title="Grid">
        <GridIcon size={15} /><span>Grid</span>
      </button>
    </div>
  );
}

/**
 * One app as a card: its logo large, then the figures. The whole card opens
 * the detail page when the app has one; the name is the link for keyboards
 * and assistive tech, and clicks on the card's own controls are left alone.
 */
export function AppCard({
  href, icon, title, badges, actions, ms, opens, days, hidden, index,
}: {
  href?: string;
  /** The logo, at 52px. */
  icon: ReactNode;
  /** The name, a link when the app has a detail page. */
  title: ReactNode;
  badges?: ReactNode;
  /** The "..." menu. */
  actions: ReactNode;
  ms: number;
  opens: number;
  days: number;
  hidden?: boolean;
  index: number;
}) {
  const router = useRouter();
  return (
    <div
      className={`app-card${href ? ' app-card--link' : ''}${hidden ? ' app-card--hidden' : ''} animate-in`}
      style={{ animationDelay: `${Math.min(index * 22, 360)}ms` }}
      onClick={(e) => {
        if (!href) return;
        if ((e.target as HTMLElement).closest('a, button, input, select, form, label, dialog')) return;
        router.push(href);
      }}
    >
      <div className="app-card-top">
        {icon}
        <span className="app-card-actions">{actions}</span>
      </div>
      <div className="app-card-name">{title}</div>
      {badges && <div className="app-card-badges">{badges}</div>}
      <div className="app-card-total">{formatDuration(ms)}</div>
      <div className="app-card-io">{formatOpens(opens)}</div>
      <div className="app-card-days">{days} active {days === 1 ? 'day' : 'days'}</div>
    </div>
  );
}

export interface AppsItem {
  key: string;
  /** Hidden from this page by the user (lib/app-prefs.ts). */
  hidden: boolean;
  /** Clears `isListed()` (lib/app-list.ts); the rest wait behind "Show all". */
  listed: boolean;
  /** Every name the app answers to in the search: shown, original, key. */
  names: (string | undefined)[];
  row: ReactNode;
  card: ReactNode;
}

/**
 * By App's list: a table or a grid of the same apps, the long tail folded
 * behind "Show all N apps", and hidden apps behind "Show N hidden".
 *
 * The rows and cards arrive already rendered from the server page -- links,
 * logos and menus -- and this only decides which are in the DOM. Which apps
 * fold is `splitForList()`, not a decision made here. Client toggles rather
 * than `?all=1` links: the list is already on the page, so a press should not
 * refetch every query behind it or throw the reader back to the top.
 */
export function AppsBrowser({
  title, sub, head, items, restSummary,
}: {
  title: string;
  sub: string;
  head: ReactNode;
  items: AppsItem[];
  /** What the folded, unhidden apps add up to, so the list still reconciles. */
  restSummary: string;
}) {
  const [view, setView] = useAppsView();
  const [all, setAll] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [query, setQuery] = useState('');
  const box = useRef<HTMLInputElement>(null);
  const words = queryWords(query);
  const searching = words.length > 0;
  const texts = useMemo(() => items.map((i) => searchText(i.names)), [items]);
  const hiddenCount = items.filter((i) => i.hidden).length;
  const visible = items.filter((i) => showHidden || !i.hidden);
  const folded = visible.filter((i) => !i.listed).length;
  // A search looks through EVERY app, the folded tail and the hidden ones
  // included: the folding is there to shorten a list read top to bottom, and
  // someone typing a name already knows which app they want.
  const shown = searching
    ? items.filter((_, n) => matchesQuery(texts[n] ?? '', words))
    : all ? visible : visible.filter((i) => i.listed);

  // "/" and Ctrl+F go to the box. The folded and hidden apps are not in the
  // page, so the browser's own find could never reach them; a second Ctrl+F
  // while the box has focus is left to the browser.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || document.querySelector('dialog[open]')) return;
      const t = e.target as HTMLElement | null;
      const typing = !!t?.closest('input, textarea, select, [contenteditable="true"]');
      const find = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f';
      const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing;
      if (!(slash || (find && t !== box.current))) return;
      e.preventDefault();
      box.current?.focus();
      box.current?.select();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Card delay={120}>
      <CardTitle sub={sub} aside={<ViewToggle view={view} onChange={setView} />}>
        {title}
      </CardTitle>
      <div className="app-search">
        <SearchIcon size={16} />
        <input
          ref={box}
          type="search"
          className="app-search-input"
          placeholder="Search apps"
          aria-label="Search apps"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Escape') return;
            e.preventDefault();
            if (query) setQuery(''); else e.currentTarget.blur();
          }}
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button type="button" className="app-search-clear" onClick={() => { setQuery(''); box.current?.focus(); }} aria-label="Clear search" title="Clear search">
            <CloseIcon size={15} />
          </button>
        )}
      </div>
      {searching && shown.length === 0 ? (
        <p className="prose-note app-search-empty">No app matches &ldquo;{query.trim()}&rdquo;</p>
      ) : view === 'table' ? (
        <div className="table-wrap">
          <table className="app-table">
            {head}
            <tbody>{shown.map((i) => i.row)}</tbody>
          </table>
        </div>
      ) : (
        <div className="app-grid">{shown.map((i) => i.card)}</div>
      )}
      {!searching && (folded > 0 || hiddenCount > 0) && (
        <div className="table-more">
          {folded > 0 && (
            <button type="button" className="chip" onClick={() => setAll((o) => !o)} aria-expanded={all}>
              {all ? 'Show fewer apps' : `Show all ${visible.length} apps`}
            </button>
          )}
          {hiddenCount > 0 && (
            <button type="button" className="chip" onClick={() => setShowHidden((o) => !o)} aria-pressed={showHidden}>
              {showHidden ? `Leave out the ${hiddenCount} hidden` : `Show ${hiddenCount} hidden`}
            </button>
          )}
          {!all && folded > 0 && restSummary && <span className="table-more-note">{restSummary}</span>}
        </div>
      )}
    </Card>
  );
}
