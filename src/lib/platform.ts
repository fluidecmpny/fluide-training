// Browser/platform helpers. Everything here degrades gracefully: iOS Safari first (CLAUDE.md).

/** Today's date in the user's local time zone, as YYYY-MM-DD. */
export function localToday(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isIos(): boolean {
  const ua = navigator.userAgent;
  // iPadOS 13+ reports itself as a Mac, but has touch.
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

/** Running as an app installed on the home screen. */
export function isStandalone(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches;
}

/** Asks the browser not to evict our data (D-08). Silently ignored where unsupported. */
export async function requestPersistentStorage(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch {
    // Not supported or refused: the export reminder (S03) is the safety net.
  }
}

// ---------------------------------------------------------------------------
// Screen wake lock
// ---------------------------------------------------------------------------

type WakeLockSentinelLike = { release(): Promise<void> };

export interface WakeLockHandle {
  supported: boolean;
  release(): void;
}

/**
 * Keeps the screen on while the handle is held. The lock is dropped by the browser
 * whenever the page is hidden, so it is re-requested when the page becomes visible.
 */
export function keepScreenOn(): WakeLockHandle {
  const api = (navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<WakeLockSentinelLike> } }).wakeLock;
  if (!api) return { supported: false, release: () => {} };

  let sentinel: WakeLockSentinelLike | null = null;
  let active = true;
  const acquire = async () => {
    try {
      sentinel = await api.request('screen');
    } catch {
      sentinel = null;
    }
  };
  const onVisibility = () => {
    if (active && document.visibilityState === 'visible') void acquire();
  };
  document.addEventListener('visibilitychange', onVisibility);
  void acquire();

  return {
    supported: true,
    release: () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibility);
      void sentinel?.release();
      sentinel = null;
    },
  };
}

// ---------------------------------------------------------------------------
// End-of-rest signal: short beep + vibration where available (no vibration on iOS)
// ---------------------------------------------------------------------------

let audioContext: AudioContext | null = null;

/** Must be called from a user gesture (tap): iOS only allows audio after one. */
export function unlockAudio(): void {
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') void audioContext.resume();
  } catch {
    audioContext = null;
  }
}

export function signalRestOver(): void {
  navigator.vibrate?.([200, 100, 200]);
  if (!audioContext) return;
  const ctx = audioContext;
  [0, 0.25].forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.2, ctx.currentTime + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + offset);
    osc.stop(ctx.currentTime + offset + 0.2);
  });
}
