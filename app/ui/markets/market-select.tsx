'use client';

import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import type { MarketId } from '@/app/lib/definitions';
import Flag from '@/app/ui/flag';

export type MarketOption = {
  id: MarketId;
  name: string;
  detail: string;
  href: string;
};

/**
 * Market picker with flags. Options are links (the market lives in the URL), shown in a
 * disclosure menu: arrow keys move between them, Escape or a click outside closes it and
 * focus returns to the button. A native <select> can't show images, hence the custom menu.
 */
export default function MarketSelect({
  options,
  current,
}: {
  options: MarketOption[];
  current: MarketId;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.id === current) ?? options[0]!;

  const links = () =>
    Array.from(
      rootRef.current?.querySelectorAll<HTMLAnchorElement>('[data-option]') ??
        [],
    );

  useEffect(() => {
    if (!open) return;
    // Start on the current market, like a native select. preventScroll: focusing an option
    // further down would otherwise scroll the page as the menu opens.
    links()
      .find((a) => a.getAttribute('aria-current'))
      ?.focus({ preventScroll: true });
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (!open) {
      setOpen(true);
      return;
    }
    const items = links();
    const index = items.indexOf(document.activeElement as HTMLAnchorElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    items[(index + step + items.length) % items.length]?.focus({
      preventScroll: true,
    });
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        // Tabbing out of the menu closes it.
        if (!rootRef.current?.contains(event.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-border bg-surface/70 pr-2.5 pl-3 text-sm font-medium shadow-card transition-colors hover:border-border-strong sm:w-60"
      >
        <span className="sr-only">Market: </span>
        <Flag market={selected.id} />
        <span className="grow truncate text-left">{selected.name}</span>
        <ChevronUpDownIcon
          className="size-4 shrink-0 text-subtle"
          aria-hidden
        />
      </button>

      <div
        id={listId}
        hidden={!open}
        className="absolute top-full left-0 z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] min-w-full overflow-hidden rounded-2xl border border-border-strong bg-surface p-1.5 shadow-frame motion-safe:animate-enter"
      >
        <p className="px-2.5 pt-1.5 pb-2 text-[11px] font-medium tracking-[0.12em] text-subtle uppercase">
          Markets
        </p>
        <ul>
          {options.map((option) => {
            const active = option.id === current;
            return (
              <li key={option.id}>
                <Link
                  data-option
                  href={option.href}
                  scroll={false}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                  className={clsx(
                    'flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors outline-none hover:bg-surface-raised focus-visible:bg-surface-raised',
                    active && 'bg-surface-raised/60',
                  )}
                >
                  <Flag market={option.id} />
                  <span className="min-w-0 grow">
                    <span className="block text-sm font-medium">
                      {option.name}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {option.detail}
                    </span>
                  </span>
                  <CheckIcon
                    aria-hidden
                    className={clsx(
                      'size-4 shrink-0 text-accent',
                      !active && 'invisible',
                    )}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
