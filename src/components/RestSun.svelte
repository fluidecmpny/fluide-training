<script lang="ts">
  // Rest countdown (D-61): the sun sets as the rest runs out. Shared by the session and the re-test.
  // The number is drawn twice, dark on the sun and light on the sky, so it stays readable
  // wherever the sun is. It only moves with the clock of the screen: no animation of its own.
  interface Props {
    /** Seconds left. */
    seconds: number;
    text: string;
  }
  let { seconds, text }: Props = $props();

  const HORIZON = 340;
  const RADIUS = 165;
  const HIGH = 178;
  // The length of the rest is not stored: the first value seen stands for it. After a reload in
  // the middle of a rest, the sun simply starts again from the top.
  let longest = $state(1);
  $effect(() => {
    if (seconds > longest) longest = seconds;
  });
  const cy = $derived(HIGH + (1 - Math.min(1, seconds / Math.max(longest, seconds, 1))) * (HORIZON + RADIUS - HIGH));
</script>

<svg viewBox="0 0 390 {HORIZON + 2}" role="timer" aria-label="Repos, {text}">
  <defs>
    <linearGradient id="rest-sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" class="top" />
      <stop offset="1" class="bottom" />
    </linearGradient>
    <clipPath id="rest-sky"><rect width="390" height={HORIZON} /></clipPath>
    <clipPath id="rest-disc"><circle cx="195" {cy} r={RADIUS} /></clipPath>
  </defs>
  <g class="light">
    <text x="195" y="112" class="word">Repos</text>
    <text x="195" y="226" class="number">{text}</text>
  </g>
  <g clip-path="url(#rest-sky)">
    <circle cx="195" {cy} r={RADIUS} fill="url(#rest-sun)" />
    <g class="dark" clip-path="url(#rest-disc)">
      <text x="195" y="112" class="word">Repos</text>
      <text x="195" y="226" class="number">{text}</text>
    </g>
  </g>
  <path class="horizon" d="M-600 {HORIZON}H990" />
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    max-height: 46dvh;
    overflow: visible;
  }
  .top {
    stop-color: var(--sun-top);
  }
  .bottom {
    stop-color: var(--sun-bottom);
  }
  text {
    text-anchor: middle;
  }
  .word {
    font-size: 20px;
    font-weight: 700;
  }
  .number {
    font-size: 124px;
    font-weight: 700;
    font-stretch: var(--wide);
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }
  .light {
    fill: var(--text);
  }
  .dark {
    fill: var(--accent-ink);
  }
  .horizon {
    stroke: var(--border);
    stroke-width: 2;
  }
</style>
