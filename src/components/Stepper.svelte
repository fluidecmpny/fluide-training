<script lang="ts">
  // Big −/+ number input, usable with sweaty fingers. Typing is possible but never required.
  interface Props {
    value: number;
    step?: number;
    min?: number;
    max?: number;
    unit?: string;
    size?: 'normal' | 'large';
    label?: string;
  }

  let { value = $bindable(), step = 1, min = 0, max = 999, unit = '', size = 'normal', label = 'Valeur' }: Props = $props();

  function clamp(v: number): number {
    return Math.min(max, Math.max(min, v));
  }

  function onInput(event: Event) {
    const parsed = Number((event.currentTarget as HTMLInputElement).value);
    if (Number.isFinite(parsed)) value = clamp(Math.round(parsed));
  }
</script>

<div class="stepper" class:large={size === 'large'} class:long={value > 99}>
  <button type="button" class="round" aria-label="Moins" onclick={() => (value = clamp(value - step))}>−</button>
  <label class="value">
    <span class="sr-only">{label}</span>
    <input type="number" inputmode="numeric" {min} {max} value={value} oninput={onInput} />
    {#if unit}<span class="unit">{unit}</span>{/if}
  </label>
  <button type="button" class="round" aria-label="Plus" onclick={() => (value = clamp(value + step))}>+</button>
</div>

<style>
  .stepper {
    display: grid;
    grid-template-columns: var(--tap) 1fr var(--tap);
    align-items: center;
    gap: 0.75rem;
  }
  .round {
    height: var(--tap);
    border-radius: 50%;
    background: var(--surface-2);
    font-size: 1.75rem;
    line-height: 1;
  }
  .large {
    grid-template-columns: 72px 1fr 72px;
  }
  .large .round {
    height: 72px;
    font-size: 2.25rem;
  }
  .value {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 0.35rem;
  }
  input {
    width: 100%;
    max-width: 5ch;
    text-align: center;
    background: transparent;
    border: none;
    color: var(--text);
    font: inherit;
    font-size: 1.75rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    -moz-appearance: textfield;
    appearance: textfield;
  }
  /* The number being entered, read from a phone on the floor. */
  .large .value {
    flex-direction: column;
    align-items: center;
    gap: 0;
  }
  .large input {
    font-size: 6.4rem;
    line-height: 1;
    height: 6.6rem;
    max-width: none;
    padding: 0;
    font-stretch: var(--wide);
    letter-spacing: -0.02em;
  }
  .large.long input {
    font-size: 4.2rem;
  }
  input::-webkit-outer-spin-button,
  input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  .unit {
    color: var(--muted);
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
