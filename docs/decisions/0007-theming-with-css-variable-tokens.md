# 0007. Theming with CSS-variable tokens and next-themes

- Status: Accepted
- Date: 2026-12-17

## Context

The app is dark by default with a light mode (see 0003). Both themes must stay consistent as components are added. The theme must also apply before the first paint, because a dark-first app that flashes white on load looks broken.

## Decision

- **Tokens:** semantic colour names (`background`, `surface`, `surface-raised`, `border`, `foreground`, `muted`, `subtle`, `accent`, `positive`, `negative`, `chart-grid`…) are CSS variables in `app/ui/global.css`. `:root` holds the light values and `.dark` overrides them. They're exposed to Tailwind v4 through `@theme inline`, so components write `bg-surface` or `text-positive` and never a hex value.
- **Switching:** `next-themes` puts the theme class on `<html>` with a tiny inline script before hydration, so there is no flash. Dark is the default and the choice persists in `localStorage`. `dark:` is a class-based custom variant.
- **Toggle:** the toggle renders both icons and shows the right one with `dark:`, so the server HTML is already correct and no "mounted" check is needed.
- **Fonts:** Geist Sans everywhere, including prices. Prices use `tabular-nums`, which keeps digits a fixed width as they tick while looking sleeker than a monospace font. Geist Mono is only for small technical text.
- **Depth:** the tokens include an inner highlight and a soft shadow (`--card-shadow`), a top sheen (`--sheen`), an accent glow (`--glow`) and a shadow for the floating app frame. Their values differ per theme. The `surface-card` and `ambient-glow` utilities apply them, giving the UI depth without heavy gradients.

## Alternatives considered

- **Hand-rolled script plus context**: next-themes is about 2 kB and already handles flash prevention, persistence and syncing between tabs.
- **Following the OS theme by default**: the design direction is dark-first, so the OS preference isn't used. It would be a one-line change.

## Consequences

Adding a third theme, or a brand-specific accent colour, only means adding one block of variable overrides. Chart colours are read from the same variables, so charts follow the theme too.
