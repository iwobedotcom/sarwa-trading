// Response headers applied to every route (see next.config.ts). Pure so it can be tested.

type Options = {
  isDev: boolean;
  /** NEXT_PUBLIC_MARKET_FEED_URL: a ws(s) URL, "simulated", or unset. */
  feedUrl?: string;
};

/** Where the browser may open connections: the app itself plus the market feed. */
function connectSources({ isDev, feedUrl }: Options) {
  const sources = ["'self'"];
  const configured = feedUrl?.trim();
  if (configured && configured !== 'simulated') {
    sources.push(new URL(configured).origin.replace(/^http/, 'ws'));
  } else if (!configured || isDev) {
    // The local feed server runs on the page's host at another port, and that host isn't
    // known at build time (localhost, or an address on the LAN). Deployments that set
    // a feed URL get the narrower policy above. Dev also needs it for hot reloading.
    sources.push('ws:', 'wss:');
  }
  return sources;
}

/**
 * Static CSP. Nonces would be stricter but force every page to render per request and
 * rule out Partial Prerendering, so inline scripts (Next's streamed payload and the theme
 * script that prevents a flash) are allowed while everything else is locked down.
 * See docs/decisions/0012-security-headers.md.
 */
export function contentSecurityPolicy(options: Options) {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      ...(options.isDev ? ["'unsafe-eval'"] : []),
    ],
    // The chart library and React set inline style attributes.
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:'],
    'font-src': ["'self'"],
    'connect-src': connectSources(options),
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  };
  // No upgrade-insecure-requests: it breaks `pnpm start` opened over plain HTTP on a LAN
  // address, and HSTS already keeps HTTPS deployments on HTTPS.
  const policy = Object.entries(directives).map(
    ([name, values]) => `${name} ${values.join(' ')}`,
  );
  return policy.join('; ');
}

export function securityHeaders(options: Options) {
  return [
    {
      key: 'Content-Security-Policy',
      value: contentSecurityPolicy(options),
    },
    // Browsers ignore HSTS over plain HTTP, so this is safe locally.
    {
      key: 'Strict-Transport-Security',
      value: 'max-age=63072000; includeSubDomains',
    },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
    },
  ];
}
