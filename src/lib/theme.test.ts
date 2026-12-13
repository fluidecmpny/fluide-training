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

  it('define every colour token in both themes', () => {
    const tokens = (b: string) => [...b.matchAll(/(--[a-z0-9-]+):\s*#/g)].map((m) => m[1]).sort();
    expect(tokens(block(":root[data-theme='light']"))).toEqual(tokens(block(':root')));
  });
});
