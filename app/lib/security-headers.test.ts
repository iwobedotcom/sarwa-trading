import { describe, expect, it } from 'vitest';
import {
  contentSecurityPolicy,
  securityHeaders,
} from '@/app/lib/security-headers';

const directive = (csp: string, name: string) =>
  csp.split('; ').find((d) => d.startsWith(`${name} `));

describe('content security policy', () => {
  it('locks down production, allowing only our own origin', () => {
    const csp = contentSecurityPolicy({ isDev: false, feedUrl: 'simulated' });
    expect(directive(csp, 'script-src')).toBe(
      "script-src 'self' 'unsafe-inline'",
    );
    expect(directive(csp, 'connect-src')).toBe("connect-src 'self'");
    expect(directive(csp, 'frame-ancestors')).toBe("frame-ancestors 'none'");
    expect(directive(csp, 'object-src')).toBe("object-src 'none'");
  });

  it('allows the configured feed server and nothing else', () => {
    const csp = contentSecurityPolicy({
      isDev: false,
      feedUrl: 'wss://feed.example.com/stream',
    });
    expect(directive(csp, 'connect-src')).toBe(
      "connect-src 'self' wss://feed.example.com",
    );
  });

  it('needs no extra sources for the in-browser simulation', () => {
    const csp = contentSecurityPolicy({ isDev: false, feedUrl: 'simulated' });
    expect(directive(csp, 'connect-src')).toBe("connect-src 'self'");
  });

  it('allows the local feed server on whatever host serves the page', () => {
    const csp = contentSecurityPolicy({ isDev: false });
    expect(directive(csp, 'connect-src')).toBe("connect-src 'self' ws: wss:");
  });

  it('relaxes only what the dev server needs', () => {
    const csp = contentSecurityPolicy({ isDev: true });
    expect(directive(csp, 'script-src')).toContain("'unsafe-eval'");
    expect(directive(csp, 'connect-src')).toBe("connect-src 'self' ws: wss:");
  });
});

describe('security headers', () => {
  it('sends the standard protective headers', () => {
    const keys = securityHeaders({ isDev: false }).map((h) => h.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        'Content-Security-Policy',
        'Strict-Transport-Security',
        'X-Content-Type-Options',
        'X-Frame-Options',
        'Referrer-Policy',
        'Permissions-Policy',
      ]),
    );
  });
});
