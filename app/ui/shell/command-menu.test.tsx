// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Locale } from '@/app/lib/definitions';
import { I18nProvider } from '@/app/ui/i18n-provider';
import CommandMenu from '@/app/ui/shell/command-menu';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
// Live prices need the feed; the menu's behaviour doesn't.
vi.mock('@/app/ui/live-price', () => ({ LivePrice: () => null }));
vi.mock('@/app/lib/activity-client', () => ({
  readRecentViews: () => [
    { kind: 'view', symbol: '7203.T', at: 2 },
    { kind: 'view', symbol: 'EMAAR.AE', at: 1 },
  ],
}));

beforeAll(() => {
  // jsdom doesn't implement modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
});

afterEach(() => {
  cleanup();
  push.mockClear();
});

function renderMenu(locale: Locale = 'en') {
  render(
    <I18nProvider locale={locale}>
      <CommandMenu />
    </I18nProvider>,
  );
}

const options = () =>
  screen.getAllByRole('option').map((o) => o.textContent ?? '');

describe('CommandMenu', () => {
  it('opens with Ctrl+K and lists recently viewed stocks first', async () => {
    renderMenu();
    await userEvent.keyboard('{Control>}k{/Control}');

    expect(screen.getByRole('combobox')).toBe(document.activeElement);
    expect(screen.getByText('Recently viewed')).toBeTruthy();
    expect(options()[0]).toContain('7203.T');
    expect(options()[1]).toContain('EMAAR.AE');
  });

  it('ranks ticker matches first and opens the active result with Enter', async () => {
    renderMenu();
    await userEvent.click(
      screen.getByRole('button', { name: /Search all markets/ }),
    );
    await userEvent.type(screen.getByRole('combobox'), 'emaar');

    expect(options()[0]).toContain('EMAAR.AE');
    expect(options()[1]).toContain('EMAARDEV.AE');

    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(push).toHaveBeenCalledWith('/en/stocks/EMAARDEV.AE');
  });

  it('keeps you in your language when it navigates', async () => {
    renderMenu('ar');
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.type(screen.getByRole('combobox'), 'aapl{Enter}');
    expect(push).toHaveBeenCalledWith('/ar/stocks/AAPL');
  });

  it('says when nothing matches', async () => {
    renderMenu();
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.type(screen.getByRole('combobox'), 'zzzz');
    expect(screen.getByText('No results for “zzzz”')).toBeTruthy();
    expect(screen.queryAllByRole('option')).toHaveLength(0);
  });

  it('opens with "/" except while typing in another field', async () => {
    renderMenu();
    const field = document.body.appendChild(document.createElement('input'));
    field.focus();
    await userEvent.keyboard('/');
    expect(screen.queryByRole('combobox')).toBeNull();

    field.blur();
    await userEvent.keyboard('/');
    expect(screen.getByRole('combobox')).toBe(document.activeElement);
    field.remove();
  });
});
