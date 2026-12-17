# 0012. Static security headers, keeping Partial Prerendering

- Status: Accepted
- Date: 2026-12-17

## Context

A trading app should ship with a Content Security Policy and the standard protective headers. Next.js offers two kinds of CSP. A nonce-based policy is the strictest, but it makes every page render on each request and is incompatible with Partial Prerendering, which this app relies on for an instant shell with streamed prices (0010). A static policy keeps prerendering but must allow inline scripts, because Next streams its payload in inline scripts and `next-themes` uses one to avoid a flash of the wrong theme.

## Decision

All routes get headers from `app/lib/security-headers.ts`, a pure, unit-tested module wired up in `next.config.ts`:

- **CSP:** `default-src 'self'`. Scripts allow `'self'` and `'unsafe-inline'`, plus `'unsafe-eval'` in development only, which React needs for debugging. `connect-src` is `'self'` plus the configured feed origin only (or `ws:`/`wss:` in development, where the feed is on the page's host at another port). It also sets `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'` and `form-action 'self'`.
- **Other headers:** HSTS (two years), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, and a `Permissions-Policy` that turns off camera, microphone, geolocation and topics. The `X-Powered-By` header is removed.
- **No `upgrade-insecure-requests`:** it breaks `pnpm start` when opened over plain HTTP on a LAN address, and HSTS already keeps HTTPS deployments on HTTPS.

## Alternatives considered

- **Nonce-based CSP via `proxy.ts`**: blocks injected inline scripts too, but costs Partial Prerendering and CDN caching on every page. That trade is worth it once there are accounts and sensitive data. Today the app has no user input rendered as HTML and no third-party scripts.
- **Experimental SRI (hash-based)**: covers external script files but not Next's inline payload scripts, so `'unsafe-inline'` would still be needed.

## Consequences

The policy is strict about where data can go (`connect-src`) and about framing, which is where the real risk lies for this app. Moving to nonces later means adding a `proxy.ts` and accepting dynamic rendering; the header module stays the single place to change.
