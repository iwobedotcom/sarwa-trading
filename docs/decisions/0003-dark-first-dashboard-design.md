# 0003. Dark-first dashboard design with a light theme

- Status: Accepted
- Date: 2026-12-17

## Context

There are no designs, and the UI is part of the assessment. We compared three trading-dashboard directions: a light, airy one; a dark one with heavy gradients; and a dark, neutral, data-dense one.

## Decision

Sarwa Trading uses the dark, neutral, data-dense direction:

- a sidebar for navigation, and a top bar with breadcrumbs and search
- price cards with a LIVE badge, range tabs and a Line/Candle toggle

Dark is the default and a light theme is one toggle away. Both themes come from the same design tokens. We also borrow a few details from the other directions: a line chart with a crosshair and tooltip, a live ticker strip, sparklines in rows, and tinted badges for price changes.

Scope is limited to the three required features. We don't build wallet, portfolio, news or trading screens.

## Alternatives considered

- **Gradient-heavy dark style**: most striking at a glance, but it's easy to get contrast and accessibility wrong, and it reads as a crypto exchange rather than a stock app.
- **Light-only**: clean, but most of its layout was built around features outside our scope.

## Consequences

Colours must come from tokens, never hex values in components, or the two themes will drift apart. Every new component needs checking in both themes.
