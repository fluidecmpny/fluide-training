<script lang="ts">
  // Progress curve of one exercise (D-35): best set of each session, oldest on the left.
  // One series, one axis, one colour (the accent): no legend. Sessions are evenly spaced
  // (training days are irregular; the order is what matters). A variant change cuts the line
  // (or a load change) and draws a vertical tick: two variants are never joined, their numbers do not compare.
  // Hand-drawn SVG: no chart dependency.
  import type { ProgressPoint } from '../lib/engine';

  interface Props {
    points: readonly ProgressPoint[];
  }
  let { points }: Props = $props();

  const W = 320;
  const H = 150;
  const PAD = { top: 12, right: 12, bottom: 22, left: 30 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const max = $derived(Math.max(...points.map((p) => p.best)));
  const yMax = $derived(Math.max(1, Math.ceil(max * 1.1)));
  const x = (i: number) => PAD.left + (points.length === 1 ? plotW / 2 : (i * plotW) / (points.length - 1));
  const y = (v: number) => PAD.top + plotH - (v / yMax) * plotH;

  // Same variant (and same load) = one segment of line.
  const keyOf = (p: ProgressPoint) => (p.loadKg !== undefined ? `${p.loadKg} kg` : p.name);
  const segments = $derived.by(() => {
    const out: { from: number; to: number }[] = [];
    points.forEach((p, i) => {
      const last = out.at(-1);
      if (last && keyOf(points[last.to]!) === keyOf(p)) last.to = i;
      else out.push({ from: i, to: i });
    });
    return out;
  });
  const path = (from: number, to: number) =>
    points
      .slice(from, to + 1)
      .map((p, k) => `${k === 0 ? 'M' : 'L'}${x(from + k).toFixed(1)},${y(p.best).toFixed(1)}`)
      .join(' ');

  // Tap (or hover) a session to read it; the last one is shown by default.
  let selected = $state<number | null>(null);
  const shown = $derived(points[selected ?? points.length - 1]!);

  const unit = (p: ProgressPoint) => (p.metric === 'seconds' ? 's' : 'rép.');
  const fmt = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
</script>

<figure>
  <p class="readout small" aria-live="polite">
    <span class="muted">{fmt(shown.date)} ·</span>
    {shown.name}{#if shown.loadKg !== undefined}{' · '}{shown.loadKg} kg{/if} ·
    <strong>{shown.best} {unit(shown)}</strong>
  </p>
  <svg
    viewBox="0 0 {W} {H}"
    role="img"
    aria-label="Meilleure série de chaque séance, de {fmt(points[0]!.date)} à {fmt(points.at(-1)!.date)} : de {points[0]!.best} à {points.at(-1)!.best} {unit(points.at(-1)!)}."
  >
    <!-- Recessive frame: baseline and the top value only. -->
    <line class="grid" x1={PAD.left} x2={W - PAD.right} y1={y(0)} y2={y(0)} />
    <line class="grid faint" x1={PAD.left} x2={W - PAD.right} y1={y(yMax)} y2={y(yMax)} />
    <text class="axis" x={PAD.left - 6} y={y(0) + 4} text-anchor="end">0</text>
    <text class="axis" x={PAD.left - 6} y={y(yMax) + 4} text-anchor="end">{yMax}</text>
    <text class="axis" x={x(0)} y={H - 4} text-anchor={points.length === 1 ? 'middle' : 'start'}>{fmt(points[0]!.date)}</text>
    {#if points.length > 1}
      <text class="axis" x={x(points.length - 1)} y={H - 4} text-anchor="end">{fmt(points.at(-1)!.date)}</text>
    {/if}

    {#each segments.slice(1) as seg (seg.from)}
      {@const at = (x(seg.from - 1) + x(seg.from)) / 2}
      <line class="change" x1={at} x2={at} y1={PAD.top} y2={y(0)} />
    {/each}
    {#each segments as seg (seg.from)}
      <path class="line" d={path(seg.from, seg.to)} />
    {/each}
    {#each points as p, i (i)}
      <circle class="dot" class:on={i === (selected ?? points.length - 1)} cx={x(i)} cy={y(p.best)} r="4" />
    {/each}
    <!-- Hit targets wider than the marks: one full-height column per session. -->
    {#each points as p, i (i)}
      {@const half = points.length === 1 ? plotW / 2 : plotW / (points.length - 1) / 2}
      <rect
        class="hit"
        x={x(i) - half}
        y={PAD.top}
        width={half * 2}
        height={plotH}
        role="button"
        tabindex="-1"
        aria-label="{fmt(p.date)} : {p.best} {unit(p)}"
        onpointerdown={() => (selected = i)}
        onpointerenter={() => (selected = i)}
      />
    {/each}
  </svg>
  {#if segments.length > 1}
    <figcaption class="muted small">Un trait vertical marque un changement de {points[0]!.loadKg !== undefined ? 'charge' : 'niveau'} : les chiffres repartent de plus bas, c'est normal.</figcaption>
  {/if}
</figure>

<style>
  figure {
    margin: 0;
  }
  .readout {
    margin: 0 0 0.4rem;
    font-variant-numeric: tabular-nums;
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    touch-action: pan-y;
  }
  .grid {
    stroke: var(--border);
    stroke-width: 1;
  }
  .grid.faint {
    stroke-dasharray: 2 4;
  }
  .axis {
    fill: var(--muted);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .change {
    stroke: var(--muted);
    stroke-width: 1;
    stroke-dasharray: 3 3;
  }
  .line {
    fill: none;
    stroke: var(--accent);
    stroke-width: 2.5;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .dot {
    fill: var(--accent);
    stroke: var(--bg);
    stroke-width: 2;
  }
  .dot.on {
    fill: var(--text);
  }
  .hit {
    fill: transparent;
    outline: none;
  }
  figcaption {
    margin-top: 0.4rem;
  }
</style>
