// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WatchlistState } from '@/app/lib/actions';
import type { Locale } from '@/app/lib/definitions';
import { setStarred } from '@/app/lib/actions';
import { announceWatchlistChange } from '@/app/lib/watchlist-sync';
import { I18nProvider } from '@/app/ui/i18n-provider';
import StarButton from '@/app/ui/watchlist/star-button';

vi.mock('@/app/lib/actions', () => ({ setStarred: vi.fn() }));
vi.mock('@/app/lib/watchlist-sync', () => ({
  announceWatchlistChange: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

/** A Server Action call we resolve by hand, to look at the pending state. */
function pendingAction() {
  let resolve!: (state: WatchlistState) => void;
  vi.mocked(setStarred).mockReturnValue(
    new Promise((r) => {
      resolve = r;
    }),
  );
  return (state: WatchlistState) => act(async () => resolve(state));
}

function renderButton(locale: Locale = 'en', starred = false) {
  render(
    <I18nProvider locale={locale}>
      <StarButton symbol="AAPL" starred={starred} />
    </I18nProvider>,
  );
  return screen.getByRole('button');
}

describe('StarButton', () => {
  it('stars instantly, then tells other tabs once the server agrees', async () => {
    const finish = pendingAction();
    const button = renderButton();
    expect(button).toHaveProperty('ariaPressed', 'false');

    await userEvent.click(button);
    expect(button).toHaveProperty('ariaPressed', 'true');
    expect(setStarred).toHaveBeenCalledWith('AAPL', true);

    await finish({ ok: true });
    expect(announceWatchlistChange).toHaveBeenCalledWith({
      symbol: 'AAPL',
      starred: true,
    });
  });

  it('rolls back and announces the error when saving fails', async () => {
    const finish = pendingAction();
    const button = renderButton();

    await userEvent.click(button);
    expect(button).toHaveProperty('ariaPressed', 'true');

    await finish({ ok: false, error: 'failed' });
    expect(button).toHaveProperty('ariaPressed', 'false');
    expect(screen.getByRole('status').textContent).toBe(
      'Could not update your watchlist.',
    );
    expect(announceWatchlistChange).not.toHaveBeenCalled();
  });

  it('unstars a starred stock', async () => {
    const finish = pendingAction();
    const button = renderButton('en', true);
    await userEvent.click(button);
    expect(button).toHaveProperty('ariaPressed', 'false');
    expect(setStarred).toHaveBeenCalledWith('AAPL', false);
    await finish({ ok: true });
  });

  it('is labelled in the page language', () => {
    expect(renderButton('ar').getAttribute('aria-label')).toBe('متابعة AAPL');
  });
});
