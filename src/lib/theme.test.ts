import { describe, expect, it } from 'vitest';
import { resolveTheme, THEME_BACKGROUNDS } from './theme';

// app.css is read from disk: vitest stubs CSS imports (`?raw` included). Node's fs is loaded
// by a run-time specifier and typed by hand, to avoid adding @types/node as a dependency.
const { readFileSync } = (await import(/* @vite-ignore */ ['node', 'fs'].join(':'))) as {
  readFileSync: (path: URL, encoding: 'utf8') => string;
};

describe('resolveTheme (D-14)', () => {
  it('keeps an explicit choice whatever the phone says', () => {
    expect(resolveTheme('dark', true)).toBe('dark');
    expect(resolveTheme('light', false)).toBe('light');
  });

  it('follows the phone on Auto', () => {
    expect(resolveTheme('auto', true)).toBe('light');
    expect(resolveTheme('auto', false)).toBe('dark');
  });
});

describe('palettes in app.css', () => {
  const css = readFileSync(new URL('../app.css', import.meta.url), 'utf8');

  function block(selector: string): string {
    const start = css.indexOf(`${selector} {`);
    if (start < 0) throw new Error(`missing ${selector}`);
    return css.slice(start, css.indexOf('}', start));
  }

  it('use the same backgrounds as the browser tint', () => {
    expect(block(':root')).toContain(`--bg: ${THEME_BACKGROUNDS.dark};`);
    expect(block(":root[data-theme='light']")).toContain(`--bg: ${THEME_BACKGROUNDS.light};`);
  });

  it('keep every text readable: 4.5:1 for text, 3:1 for shapes (CHARTE.md)', () => {
    const TEXT = [
      ['text', 'bg'], ['text', 'surface'], ['text', 'surface-2'], ['text', 'hero'],
      ['muted', 'bg'], ['muted', 'surface'], ['muted', 'surface-2'], ['hero-muted', 'hero'],
      ['accent-text', 'bg'], ['accent-text', 'surface'], ['accent-ink', 'accent'], ['accent-ink', 'sun-top'], ['accent-ink', 'sun-bottom'],
      ['warn', 'surface'], ['danger', 'surface-2'],
    ];
    const SHAPES = [['accent', 'bg'], ['accent', 'surface'], ['figure', 'sun-top'], ['figure', 'sun-bottom']];
    for (const selector of [':root', ":root[data-theme='light']"]) {
      const palette = Object.fromEntries([...block(selector).matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]!]));
      const luminance = (name: string) => {
        const [r, g, b] = [1, 3, 5].map((i) => {
          const c = parseInt(palette[name]!.slice(i, i + 2), 16) / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        }) as [number, number, number];
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a: string, b: string) => {
        const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
        return (high + 0.05) / (low + 0.05);
      };
      for (const [a, b] of TEXT) expect(contrast(a!, b!), `${selector} ${a} on ${b}`).toBeGreaterThanOrEqual(4.5);
      for (const [a, b] of SHAPES) expect(contrast(a!, b!), `${selector} ${a} on ${b}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('define every colour token in both themes', () => {
    const tokens = (b: string) => [...b.matchAll(/(--[a-z0-9-]+):\s*#/g)].map((m) => m[1]).sort();
    expect(tokens(block(":root[data-theme='light']"))).toEqual(tokens(block(':root')));
  });
});
