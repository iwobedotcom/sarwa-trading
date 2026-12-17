'use client';

import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import { useEffect, useId, useRef, useState } from 'react';
import Link from '@/app/ui/link';

export type DropdownOption = {
  id: string;
  href: string;
  active: boolean;
  /** Main line of the option. */
  label: React.ReactNode;
  /** Muted second line. */
  detail?: React.ReactNode;
  /** Leading visual, e.g. a flag. */
  icon?: React.ReactNode;
  /** Language for the option's text, when it differs from the page. */
  lang?: string;
};

/**
 * A button that opens a menu of links, for choices that live in the URL (market,
 * language). Arrow keys move between options, Escape or a click outside closes it and
 * focus returns to the button. A native <select> can't show icons, hence the custom menu.
 */
export default function DropdownMenu({
  label,
  heading,
  trigger,
  options,
  reload = false,
  onSelect,
  align = 'start',
  className,
  menuClassName,
}: {
  /** Read before the trigger by screen readers, e.g. "Market:". */
  label: string;
  heading?: string;
  trigger: React.ReactNode;
  options: DropdownOption[];
  /**
   * Plain links with a full page load instead of client navigation. Switching language
   * swaps the root layout (lang, dir, fonts), which a fresh load handles cleanly.
   */
  reload?: boolean;
  onSelect?: (id: string) => void;
  align?: 'start' | 'end';
  className?: string;
  menuClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const links = () =>
    Array.from(
      rootRef.current?.querySelectorAll<HTMLAnchorElement>('[data-option]') ??
        [],
    );

  useEffect(() => {
    if (!open) return;
    // Start on the current option, like a native select. preventScroll: focusing an
    // option further down would otherwise scroll the page as the menu opens.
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
        className={clsx(
          'flex items-center gap-2.5 rounded-xl border border-border text-sm font-medium transition-colors hover:border-border-strong',
          className,
        )}
      >
        <span className="sr-only">{label} </span>
        {trigger}
        <ChevronUpDownIcon
          className="size-4 shrink-0 text-subtle"
          aria-hidden
        />
      </button>

      <div
        id={listId}
        hidden={!open}
        className={clsx(
          'absolute top-full z-30 mt-2 max-w-[calc(100vw-2rem)] min-w-full overflow-hidden rounded-2xl border border-border-strong bg-surface p-1.5 shadow-frame motion-safe:animate-enter',
          align === 'start' ? 'start-0' : 'end-0',
          menuClassName,
        )}
      >
        {heading ? (
          <p className="px-2.5 pt-1.5 pb-2 text-[11px] font-medium tracking-[0.12em] text-subtle uppercase">
            {heading}
          </p>
        ) : null}
        <ul>
          {options.map((option) => {
            const props = {
              'data-option': true,
              href: option.href,
              lang: option.lang,
              'aria-current': option.active ? ('true' as const) : undefined,
              onClick: () => {
                onSelect?.(option.id);
                setOpen(false);
              },
              className: clsx(
                'flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors outline-none hover:bg-surface-raised focus-visible:bg-surface-raised',
                option.active && 'bg-surface-raised/60',
              ),
            };
            const content = (
              <>
                {option.icon}
                <span className="min-w-0 grow">
                  <span className="block text-sm font-medium">
                    {option.label}
                  </span>
                  {option.detail ? (
                    <span className="block truncate text-xs text-muted">
                      {option.detail}
                    </span>
                  ) : null}
                </span>
                <CheckIcon
                  aria-hidden
                  className={clsx(
                    'size-4 shrink-0 text-accent',
                    !option.active && 'invisible',
                  )}
                />
              </>
            );
            return (
              <li key={option.id}>
                {reload ? (
                  <a {...props}>{content}</a>
                ) : (
                  <Link {...props} scroll={false}>
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
