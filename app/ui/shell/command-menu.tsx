'use client';

import {
  ArrowTurnDownLeftIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/20/solid';
import { Squares2X2Icon, StarIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { readRecentViews } from '@/app/lib/activity-client';
import type { Dictionary } from '@/app/lib/i18n/dictionaries';
import { fill } from '@/app/lib/i18n/translate';
import { localizeHref } from '@/app/lib/i18n/config';
import { instruments } from '@/app/lib/market/instruments';
import type { MarketId } from '@/app/lib/definitions';
import Flag from '@/app/ui/flag';
import { useI18n } from '@/app/ui/i18n-provider';
import { LivePrice } from '@/app/ui/live-price';
import StockAvatar from '@/app/ui/stock-avatar';

type Item =
  | {
      kind: 'page';
      id: string;
      label: string;
      href: string;
      icon: typeof StarIcon;
    }
  | {
      kind: 'stock';
      id: string;
      label: string;
      href: string;
      name: string;
      symbol: string;
      market: MarketId;
    };

const pagesFor = (t: Dictionary): Item[] => [
  {
    kind: 'page',
    id: 'page-overview',
    label: t.overview.title,
    href: '/',
    icon: Squares2X2Icon,
  },
  {
    kind: 'page',
    id: 'page-watchlist',
    label: t.watchlist.title,
    href: '/watchlist',
    icon: StarIcon,
  },
];

const STOCKS: Item[] = instruments.map((i) => ({
  kind: 'stock',
  id: `stock-${i.symbol}`,
  label: i.symbol,
  href: `/stocks/${i.symbol}`,
  name: i.name,
  symbol: i.symbol,
  market: i.market,
}));

/** Ticker matches outrank name matches, and prefix matches outrank the rest. */
function score(item: Item, query: string) {
  if (item.kind === 'page')
    return item.label.toLowerCase().includes(query) ? 1 : 0;
  const symbol = item.symbol.toLowerCase();
  const name = item.name.toLowerCase();
  if (symbol === query) return 5;
  if (symbol.startsWith(query)) return 4;
  if (name.startsWith(query)) return 3;
  if (name.split(/\s+/).some((word) => word.startsWith(query))) return 2;
  return symbol.includes(query) || name.includes(query) ? 1 : 0;
}

const STOCKS_BY_SYMBOL = new Map(
  STOCKS.map((item) => [item.label, item] as const),
);

/** With no query, the stocks you opened last come first. */
function search(raw: string, recent: readonly string[], PAGES: Item[]) {
  const query = raw.trim().toLowerCase();
  if (!query) {
    const recentItems = recent.flatMap((s) => STOCKS_BY_SYMBOL.get(s) ?? []);
    return recentItems.length > 0
      ? { stocks: recentItems.slice(0, 6), pages: PAGES, recent: true }
      : { stocks: STOCKS.slice(0, 6), pages: PAGES, recent: false };
  }
  const ranked = (items: Item[]) =>
    items
      .map((item) => ({ item, score: score(item, query) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.item);
  return {
    stocks: ranked(STOCKS).slice(0, 8),
    pages: ranked(PAGES),
    recent: false,
  };
}

const noopSubscribe = () => () => {};
const useIsMac = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => false,
  );

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * ⌘K / Ctrl+K (or "/") jump-to menu for stocks and pages. Built on the native <dialog>,
 * which gives focus trapping, Escape and inert background for free; the list follows the
 * ARIA combobox pattern so screen readers announce the active option.
 */
export default function CommandMenu() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const isMac = useIsMac();
  const { locale, t } = useI18n();

  const {
    stocks,
    pages,
    recent: showingRecent,
  } = search(query, recent, pagesFor(t));
  const items = [...stocks, ...pages];
  const activeItem = items[Math.min(active, items.length - 1)];

  function show() {
    setQuery('');
    setActive(0);
    setRecent(readRecentViews().map((view) => view.symbol));
    setOpen(true);
    dialogRef.current?.showModal();
    inputRef.current?.focus();
  }

  function close() {
    dialogRef.current?.close();
  }

  function go(item: Item | undefined) {
    if (!item) return;
    close();
    router.push(localizeHref(locale, item.href));
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const shortcut =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      const slash = event.key === '/' && !isTyping(event.target);
      if (!shortcut && !slash) return;
      event.preventDefault();
      if (dialogRef.current?.open) dialogRef.current.close();
      else show();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive(
        (i) =>
          (Math.min(i, items.length - 1) + step + items.length) % items.length,
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(activeItem);
    }
  }

  const option = (item: Item) => {
    const selected = item.id === activeItem?.id;
    return (
      <li
        key={item.id}
        id={`${listId}-${item.id}`}
        role="option"
        aria-selected={selected}
        onMouseMove={() => setActive(items.indexOf(item))}
        onClick={() => go(item)}
        className={clsx(
          'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5',
          selected && 'bg-surface-raised',
        )}
      >
        {item.kind === 'stock' ? (
          <>
            <StockAvatar symbol={item.symbol} size="sm" />
            <span className="min-w-0 grow">
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <bdi>{item.symbol}</bdi>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-subtle">
                  <Flag market={item.market} className="h-2.5 w-[15px]" />
                  {t.marketsShort[item.market]}
                </span>
              </span>
              <span className="block truncate text-xs text-muted">
                {item.name}
              </span>
            </span>
            {open ? (
              <LivePrice symbol={item.symbol} className="text-sm font-medium" />
            ) : null}
          </>
        ) : (
          <>
            <span className="flex size-8 items-center justify-center rounded-lg border border-border">
              <item.icon className="size-4 text-muted" aria-hidden />
            </span>
            <span className="grow text-sm font-medium">{item.label}</span>
          </>
        )}
        <ArrowTurnDownLeftIcon
          aria-hidden
          className={clsx('size-4 text-subtle', !selected && 'invisible')}
        />
      </li>
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K /"
        className="flex h-9 items-center gap-2 rounded-xl border border-border bg-surface/60 px-2.5 text-sm text-muted transition-colors hover:border-border-strong hover:text-foreground lg:w-64"
      >
        <MagnifyingGlassIcon className="size-4 shrink-0" aria-hidden />
        <span className="sr-only lg:not-sr-only">{t.search.button}</span>
        <kbd className="ms-auto hidden rounded-md border border-border bg-surface-raised px-1.5 py-0.5 font-mono text-[11px] lg:inline">
          {isMac ? '⌘' : 'Ctrl '}K
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={t.search.dialog}
        onClose={() => setOpen(false)}
        // A click on the dialog element itself (not its content) is a click on the backdrop.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto mt-[12vh] w-[min(600px,calc(100%-2rem))] overflow-hidden rounded-2xl border border-border-strong bg-surface p-0 text-foreground shadow-frame backdrop:bg-black/40 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <MagnifyingGlassIcon
            className="size-5 shrink-0 text-subtle"
            aria-hidden
          />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={
              activeItem ? `${listId}-${activeItem.id}` : undefined
            }
            aria-autocomplete="list"
            placeholder={t.search.placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            className="h-14 grow bg-transparent text-[15px] placeholder:text-subtle focus:outline-none"
          />
          <kbd className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[11px] text-subtle">
            Esc
          </kbd>
        </div>

        <div className="max-h-[min(440px,60vh)] overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-muted">
              {fill(t.search.noResults, { query: query.trim() })}
            </p>
          ) : (
            <ul id={listId} role="listbox" aria-label={t.search.results}>
              {stocks.length > 0 ? (
                <li
                  role="presentation"
                  className="px-3 pt-2 pb-1.5 text-[11px] font-medium tracking-[0.12em] text-subtle uppercase"
                >
                  {showingRecent ? t.search.recentlyViewed : t.search.stocks}
                </li>
              ) : null}
              {stocks.map(option)}
              {pages.length > 0 ? (
                <li
                  role="presentation"
                  className="px-3 pt-3 pb-1.5 text-[11px] font-medium tracking-[0.12em] text-subtle uppercase"
                >
                  {t.search.pages}
                </li>
              ) : null}
              {pages.map(option)}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
