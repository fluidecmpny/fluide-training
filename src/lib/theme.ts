// Theme Sombre · Clair · Auto (D-14). The palettes live in app.css; this module only picks one
// and tells the browser. The choice itself is stored by storage/ (settings.theme, schema v2).

import type { ThemePreference } from './storage/storage';

export type ResolvedTheme = 'dark' | 'light';

/** Page background of each palette. MUST match --bg in app.css (checked by theme.test.ts). */
export const THEME_BACKGROUNDS: Record<ResolvedTheme, string> = {
  dark: '#0f1115',
  light: '#f5f6f8',
};

/** Auto follows the phone; anything else is the user's explicit choice. */
export function resolveTheme(preference: ThemePreference, systemPrefersLight: boolean): ResolvedTheme {
  if (preference === 'auto') return systemPrefersLight ? 'light' : 'dark';
  return preference;
}

/**
 * Applies a preference to the document and, for Auto, follows the phone's setting live.
 * Returns the cleanup that stops following it.
 */
export function applyTheme(preference: ThemePreference): () => void {
  const query = window.matchMedia('(prefers-color-scheme: light)');
  const paint = (): void => {
    const theme = resolveTheme(preference, query.matches);
    document.documentElement.dataset.theme = theme;
    // Browser tab / Android status bar tint. The iOS standalone status bar keeps its
    // launch-time style (black-translucent): app.css gives the light theme a dark strip
    // behind it instead of switching the style at run time.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_BACKGROUNDS[theme]);
  };
  paint();
  if (preference !== 'auto') return () => {};
  query.addEventListener('change', paint);
  return () => query.removeEventListener('change', paint);
}
