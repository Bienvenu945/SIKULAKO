import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {describe, it} from 'node:test';
import {buildDemoEvent, buildDemoMemories, buildDemoWishes} from '../src/services/storage';
import {PRESET_THEMES} from '../src/theme/themes';
import {generateSecureToken} from '../src/utils/dateCountdown';
import {isSupportedImageFile} from '../src/utils/imageProcessor';
import {
  buildPortableShareUrl,
  buildWishReturnUrl,
  decodeShareFragment,
  decodeWishFragment,
  encodeSharePayload,
} from '../src/utils/portableLinks';
import {
  hasDangerousKeys,
  safeJsonParse,
  sanitizeCachedThemePalette,
  sanitizeExternalUrl,
  sanitizeImageUrl,
  sanitizeText,
  sanitizeTimezone,
  validateBackupPayload,
} from '../src/utils/security';

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe('URL, Image & Text Sanitization', () => {
  it('blocks unsafe image URL schemes and allows only safe raster/local sources', () => {
    const unsafe = [
      'javascript:alert(1)',
      'JAVASCRIPT:alert(1)',
      'vbscript:msgbox(1)',
      'data:text/html,<script>alert(1)</script>',
      'data:image/svg+xml;base64,PHN2Zy8+',
      'data:image/svg+xml,<svg onload=alert(1)>',
      '//evil.example/tracker.png',
      'https://evil.example/pic.jpg',
      'http://insecure.example/pic.png',
      '/src/assets/../secret.jpg',
    ];
    for (const candidate of unsafe) {
      assert.equal(sanitizeImageUrl(candidate), undefined, `Should block ${candidate}`);
    }

    const safe = [
      'data:image/png;base64,iVBORw0KGgo=',
      'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
      'data:image/webp;base64,UklGRh4AAABXRUJQ',
      'blob:https://sikulako.vercel.app/1234-5678',
      '/src/assets/images/amara_avatar_1798827089545.jpg',
      '/pwa-192x192.png',
    ];
    for (const candidate of safe) {
      assert.equal(sanitizeImageUrl(candidate), candidate, `Should allow ${candidate}`);
    }
  });

  it('blocks unsafe external URLs and allows only https: and mailto:', () => {
    assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeExternalUrl('http://example.com'), null);
    assert.equal(sanitizeExternalUrl('data:text/html,hi'), null);
    assert.equal(sanitizeExternalUrl('https://sikulako.vercel.app'), 'https://sikulako.vercel.app/');
    assert.equal(
      sanitizeExternalUrl('mailto:bienvenukalenga07@gmail.com'),
      'mailto:bienvenukalenga07@gmail.com',
    );
  });

  it('strips ASCII control characters and clamps text length', () => {
    assert.equal(sanitizeText('Hello\u0000\u0007World\u001F', 80), 'HelloWorld');
    assert.equal(sanitizeText('a'.repeat(200), 10).length, 10);
  });

  it('falls back cleanly on invalid timezone strings', () => {
    assert.equal(sanitizeTimezone('Invalid/Timezone'), 'Africa/Lubumbashi');
    assert.equal(sanitizeTimezone('Africa/Lubumbashi'), 'Africa/Lubumbashi');
    assert.equal(sanitizeTimezone('Europe/Paris'), 'Europe/Paris');
  });
});

describe('JSON Parsing & Prototype Pollution Protection', () => {
  it('detects and rejects prototype pollution payloads', () => {
    const protoPayload = '{"__proto__":{"polluted":true}}';
    assert.throws(() => safeJsonParse(protoPayload), /JSON_DANGEROUS_KEYS/);

    const ctorPayload = '{"constructor":{"prototype":{"admin":true}}}';
    assert.throws(() => safeJsonParse(ctorPayload), /JSON_DANGEROUS_KEYS/);

    assert.equal(hasDangerousKeys(JSON.parse('{"nested":{"__proto__":{"x":1}}}')), true);
    assert.equal(hasDangerousKeys({safe: [1, 2, {ok: true}]}), false);
  });

  it('rejects oversized JSON inputs', () => {
    assert.throws(() => safeJsonParse('{"a":"' + 'x'.repeat(200) + '"}', 50), /JSON_SIZE_INVALID/);
  });
});

describe('Backup Import Validation', () => {
  it('accepts a valid v2 backup payload and preserves clean data', () => {
    const ev = buildDemoEvent();
    const mems = buildDemoMemories(ev.id);
    const wishes = buildDemoWishes(ev.id);
    const payload = {
      app: 'SIKU_LAKO',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      settings: {
        activeEventId: ev.id,
        language: 'fr',
        themeId: 'midnight-titanium',
        onboardingCompleted: true,
        owner: {displayName: 'Test User', email: '', city: ''},
      },
      events: [ev],
      memories: mems,
      wishes,
    };

    const validated = validateBackupPayload(payload);
    assert.equal(validated.events.length, 1);
    assert.equal(validated.memories.length, 3);
    assert.equal(validated.wishes?.length, 3);
    assert.equal(validated.events[0].fullName, 'Amara Mwamba');
  });

  it('rejects tampered backup payloads and strips dangerous URLs', () => {
    assert.throws(() => validateBackupPayload({app: 'OTHER', events: [], memories: []}));
    assert.throws(() => validateBackupPayload({app: 'SIKU_LAKO', events: [], memories: []}));

    const evilProto = JSON.parse(
      '{"app":"SIKU_LAKO","events":[{"id":"e1","fullName":"Test","eventMonth":5,"eventDay":10}],"memories":[],"__proto__":{"hacked":true}}',
    );
    assert.throws(() => validateBackupPayload(evilProto), /INVALID_BACKUP/);

    const ev = buildDemoEvent();
    const tampered = {
      app: 'SIKU_LAKO',
      events: [
        {
          ...ev,
          profilePhotoDataUrl: 'javascript:alert(1)',
          customCoverDataUrl: 'data:image/svg+xml,<svg onload=alert(1)>',
          coverMode: 'custom',
        },
      ],
      memories: [
        {
          id: 'bad-mem',
          eventId: ev.id,
          title: 'Bad',
          description: '',
          date: '2026-01-01',
          category: 'other',
          order: 0,
          mimeType: 'image/svg+xml',
          fileSizeBytes: 10,
          width: 100,
          height: 100,
          dataUrl: 'data:image/svg+xml;base64,PHN2Zy8+',
          thumbnailUrl: 'javascript:alert(1)',
          allowShare: false,
          allowDownload: false,
          isDemo: false,
        },
      ],
      wishes: [],
    };
    const cleaned = validateBackupPayload(tampered);
    assert.equal(cleaned.events[0].profilePhotoDataUrl, undefined);
    assert.equal(cleaned.events[0].customCoverDataUrl, undefined);
    assert.equal(cleaned.events[0].coverMode, 'official');
    assert.equal(cleaned.memories.length, 0, 'Malicious SVG memory must be dropped');
  });

  it('rejects backups containing invalid calendar dates like February 31', () => {
    const ev = buildDemoEvent();
    assert.throws(() =>
      validateBackupPayload({
        app: 'SIKU_LAKO',
        events: [{...ev, eventMonth: 2, eventDay: 31}],
        memories: [],
        wishes: [],
      }),
    );
  });
});

describe('Portable Share & Wish Links Hardening', () => {
  it('round-trips valid Unicode share and wish fragments safely', () => {
    const ev = buildDemoEvent();
    const shareUrl = buildPortableShareUrl(ev, 'velvet-indigo');
    const hash = shareUrl.slice(shareUrl.indexOf('#'));
    const decoded = decodeShareFragment(hash);
    assert.ok(decoded);
    assert.equal(decoded.n, ev.fullName);
    assert.equal(decoded.m, 8);
    assert.equal(decoded.d, 18);
    assert.equal(decoded.th, 'velvet-indigo');

    const wishUrl = buildWishReturnUrl({
      eventSlug: ev.slug,
      authorName: 'Nadia K.',
      relationship: 'Famille',
      message: 'Joyeux anniversaire !',
    });
    const wHash = wishUrl.slice(wishUrl.indexOf('#'));
    const wDecoded = decodeWishFragment(wHash);
    assert.ok(wDecoded);
    assert.equal(wDecoded.a, 'Nadia K.');
    assert.equal(wDecoded.msg, 'Joyeux anniversaire !');
  });

  it('rejects invalid calendar dates, weak tokens, prototype keys, and oversized payloads', () => {
    const toFrag = (obj: object | string) =>
      '#s=' +
      Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj), 'utf8')
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

    // Feb 31 invalid date
    assert.equal(decodeShareFragment(toFrag({v: 1, n: 'A', m: 2, d: 31, tok: 'ValidToken123'})), null);
    // Weak/malformed token
    assert.equal(decodeShareFragment(toFrag({v: 1, n: 'A', m: 5, d: 10, tok: 'bad!tok'})), null);
    // Prototype pollution inside fragment
    assert.equal(
      decodeShareFragment(
        toFrag('{"v":1,"n":"A","m":5,"d":10,"tok":"ValidToken123","__proto__":{"x":1}}'),
      ),
      null,
    );
    // Oversized fragment
    assert.equal(decodeShareFragment('#s=' + 'A'.repeat(9000)), null);

    // Custom theme injection falls back cleanly to midnight-titanium
    const ev = buildDemoEvent();
    const encoded = encodeSharePayload(ev, 'custom', {
      mode: 'dark',
      bg: 'red;background:url(evil)' as string,
      surface: '#111111',
      text: '#FFFFFF',
      accent: '#AAAAAA',
    });
    const decoded = decodeShareFragment('#s=' + encoded);
    assert.ok(decoded);
    assert.equal(decoded.th, 'midnight-titanium');
    assert.equal(decoded.ct, undefined);
  });
});

describe('Cryptographic Tokens, Image Uploads & Theme Cache', () => {
  it('generates strong unique alphanumeric tokens via Web Crypto', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i += 1) {
      const tok = generateSecureToken(24);
      assert.match(tok, /^[A-Za-z0-9]{24}$/);
      assert.equal(seen.has(tok), false, 'Duplicate token generated');
      seen.add(tok);
    }
  });

  it('blocks SVG uploads and accepts safe raster image files', () => {
    const fakeFile = (name: string, type: string) => ({name, type}) as File;
    assert.equal(isSupportedImageFile(fakeFile('vector.svg', 'image/svg+xml')), false);
    assert.equal(isSupportedImageFile(fakeFile('vector.svg', '')), false);
    assert.equal(isSupportedImageFile(fakeFile('compressed.svgz', 'image/svg+xml')), false);
    assert.equal(isSupportedImageFile(fakeFile('script.html', 'text/html')), false);
    assert.equal(isSupportedImageFile(fakeFile('photo.jpg', 'image/jpeg')), true);
    assert.equal(isSupportedImageFile(fakeFile('photo.png', 'image/png')), true);
    assert.equal(isSupportedImageFile(fakeFile('photo.webp', 'image/webp')), true);
  });

  it('rejects tampered localStorage theme palettes and accepts valid dark palettes', () => {
    const valid = PRESET_THEMES[0].palette;
    assert.ok(sanitizeCachedThemePalette(valid));

    const light = {...valid, mode: 'light'};
    assert.equal(sanitizeCachedThemePalette(light), null);

    const injected = {...valid, bg: '#000000;background-image:url(https://evil.com/x)'};
    assert.equal(sanitizeCachedThemePalette(injected), null);
  });
});

describe('Static Security Regression Checks', () => {
  it('contains no forbidden XSS sinks or hardcoded secret patterns in src/', () => {
    const files = walkFiles(path.resolve('src'));
    assert.ok(files.length > 0, 'Expected source files in src/');

    const forbidden: Array<{name: string; regex: RegExp}> = [
      {name: 'dangerouslySetInnerHTML', regex: /\bdangerouslySetInnerHTML\b/},
      {name: 'innerHTML assignment', regex: /\.innerHTML\s*=/},
      {name: 'outerHTML assignment', regex: /\.outerHTML\s*=/},
      {name: 'document.write', regex: /\bdocument\.write\s*\(/},
      {name: 'eval()', regex: /\beval\s*\(/},
      {name: 'new Function', regex: /\bnew\s+Function\s*\(/},
      {name: 'window.open', regex: /\bwindow\.open\s*\(/},
      {name: 'hardcoded Google API key', regex: /AIza[0-9A-Za-z\-_]{35}/},
      {name: 'hardcoded OpenAI key', regex: /\bsk-[A-Za-z0-9]{20,}\b/},
      {name: 'hardcoded GitHub token', regex: /\bghp_[A-Za-z0-9]{30,}\b/},
      {name: 'private key block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/},
    ];

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      for (const rule of forbidden) {
        assert.equal(
          rule.regex.test(content),
          false,
          `Forbidden pattern "${rule.name}" found in ${path.relative(process.cwd(), file)}`,
        );
      }
    }
  });

  it('enforces all required HTTP security headers in vercel.json', () => {
    const raw = fs.readFileSync(path.resolve('vercel.json'), 'utf8');
    const config = JSON.parse(raw) as {
      headers: Array<{source: string; headers: Array<{key: string; value: string}>}>;
    };
    const rootRule = config.headers.find((h) => h.source === '/(.*)');
    assert.ok(rootRule, 'Missing root header rule in vercel.json');
    const headerMap = new Map(rootRule.headers.map((h) => [h.key.toLowerCase(), h.value]));

    const required = [
      'content-security-policy',
      'x-content-type-options',
      'referrer-policy',
      'strict-transport-security',
      'permissions-policy',
      'cross-origin-opener-policy',
    ];
    for (const key of required) {
      assert.ok(headerMap.has(key), `Missing security header: ${key}`);
    }
    const csp = headerMap.get('content-security-policy') || '';
    assert.equal(csp.includes("'unsafe-eval'"), false, 'CSP must not allow unsafe-eval');
    assert.equal(csp.includes("object-src 'none'"), true, 'CSP must disable object embeds');
    assert.equal(csp.includes("frame-ancestors 'none'"), true, 'CSP must prevent clickjacking');
  });
});
