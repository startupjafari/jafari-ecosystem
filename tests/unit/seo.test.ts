import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  renderHead,
  safeJson,
  type PageMeta,
} from '../../packages/shared-utils/src/seo';

const base: PageMeta = {
  title: 'JAFARI Charts — React charts',
  description: 'A self-contained React chart library with its own math core and renderers.',
  path: '/',
};

function parseHead(head: string): Document {
  return new DOMParser().parseFromString(
    `<!doctype html><html><head>${head}</head></html>`,
    'text/html',
  );
}

function meta(doc: Document, key: string): string | null {
  return (
    doc.head.querySelector<HTMLMetaElement>(`meta[property="${key}"], meta[name="${key}"]`)
      ?.content ?? null
  );
}

describe('escapeHtml', () => {
  it('escapes the five HTML-significant characters', () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe(
      '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;',
    );
  });

  it('does not double-escape in a single pass and leaves plain text alone', () => {
    expect(escapeHtml('Data, beautifully understood.')).toBe('Data, beautifully understood.');
    expect(escapeHtml('&amp;')).toBe('&amp;amp;');
  });
});

describe('safeJson', () => {
  it('round-trips through JSON.parse', () => {
    const value = {
      a: '</script><script>alert(1)</script>',
      b: 'x & y',
      c: '\u2028\u2029',
      d: [1, true],
    };
    expect(JSON.parse(safeJson(value))).toEqual(value);
  });

  it('cannot close or open tags inside <script>', () => {
    const out = safeJson({ x: '</script><!-- <script>' });
    expect(out).not.toMatch(/[<>]/);
    expect(out).not.toContain('&');
  });

  it('escapes U+2028 and U+2029 (line terminators in old JS parsers)', () => {
    const out = safeJson({ x: 'a\u2028b\u2029c' });
    expect(out).not.toMatch(/[\u2028\u2029]/);
    expect(out).toContain('\\u2028');
    expect(out).toContain('\\u2029');
  });
});

describe('renderHead', () => {
  it('renders title, description, canonical, Open Graph and Twitter tags', () => {
    const doc = parseHead(
      renderHead({ ...base, path: '/gallery' }, { site: 'charts', siteName: 'JAFARI Charts' }),
    );
    expect(doc.title).toBe(base.title);
    expect(meta(doc, 'description')).toBe(base.description);
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://charts.jafari.tech/gallery',
    );
    expect(meta(doc, 'og:type')).toBe('website');
    expect(meta(doc, 'og:site_name')).toBe('JAFARI Charts');
    expect(meta(doc, 'og:title')).toBe(base.title);
    expect(meta(doc, 'og:description')).toBe(base.description);
    expect(meta(doc, 'og:url')).toBe('https://charts.jafari.tech/gallery');
    expect(meta(doc, 'og:image')).toBe('https://charts.jafari.tech/og.png');
    expect(meta(doc, 'og:image:width')).toBe('1200');
    expect(meta(doc, 'og:image:height')).toBe('630');
    expect(meta(doc, 'twitter:card')).toBe('summary_large_image');
    expect(meta(doc, 'twitter:title')).toBe(base.title);
    expect(meta(doc, 'twitter:description')).toBe(base.description);
    expect(meta(doc, 'twitter:image')).toBe('https://charts.jafari.tech/og.png');
    expect(doc.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });

  it('uses production URLs only (never localhost)', () => {
    const head = renderHead(base, { site: 'nano', siteName: 'JAFARI Nano' });
    expect(head).not.toContain('localhost');
    expect(head).toContain('href="https://nano.jafari.tech/"');
  });

  it('uses a custom og:image path and og:type', () => {
    const doc = parseHead(
      renderHead(
        { ...base, ogImage: '/og/gallery.png', ogType: 'article' },
        { site: 'main', siteName: 'JAFARI' },
      ),
    );
    expect(meta(doc, 'og:image')).toBe('https://jafari.tech/og/gallery.png');
    expect(meta(doc, 'twitter:image')).toBe('https://jafari.tech/og/gallery.png');
    expect(meta(doc, 'og:type')).toBe('article');
  });

  it('escapes HTML in every text value', () => {
    const evil = `"><script>alert('x')</script><meta name="`;
    const head = renderHead(
      { title: evil, description: evil, path: '/' },
      { site: 'main', siteName: evil },
    );
    expect(head).not.toContain('<script>alert');
    expect(head).not.toMatch(/"><script/);
    const doc = parseHead(head);
    expect(doc.title).toBe(evil);
    expect(meta(doc, 'description')).toBe(evil);
    expect(meta(doc, 'og:site_name')).toBe(evil);
    expect(doc.head.querySelectorAll('script')).toHaveLength(0);
  });

  it('adds noindex only when asked', () => {
    expect(renderHead(base, { site: 'main', siteName: 'JAFARI' })).not.toContain('noindex');
    const doc = parseHead(
      renderHead({ ...base, noindex: true, path: '/404' }, { site: 'main', siteName: 'JAFARI' }),
    );
    expect(meta(doc, 'robots')).toBe('noindex');
  });

  it('renders JSON-LD that parses back and cannot break out of its <script>', () => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: '</script><script>alert(1)</script>',
      description: 'Line\u2028separator & "quotes"',
    };
    const head = renderHead(
      { ...base, jsonLd: [data, { '@type': 'Organization' }] },
      { site: 'charts', siteName: 'JAFARI Charts' },
    );
    const blocks = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) ?? [];
    expect(blocks).toHaveLength(2);
    // Exactly one closing tag per block: the payload never contains "</script".
    expect(head.match(/<\/script/gi)).toHaveLength(2);
    const doc = parseHead(head);
    const scripts = [...doc.head.querySelectorAll('script[type="application/ld+json"]')];
    expect(scripts).toHaveLength(2);
    expect(JSON.parse(scripts[0]!.textContent ?? '')).toEqual(data);
    expect(JSON.parse(scripts[1]!.textContent ?? '')).toEqual({ '@type': 'Organization' });
  });

  it('renders no empty lines (noindex omitted cleanly)', () => {
    const head = renderHead(base, { site: 'main', siteName: 'JAFARI' });
    expect(head.split('\n').every((line) => line.trim().length > 0)).toBe(true);
  });
});
