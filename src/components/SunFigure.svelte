<script lang="ts">
  // The app's signature (D-61): the figure of the icon hanging in front of the sun. It keeps the
  // place of the future avatar (D-26). Decorative: the text next to it says everything.
</script>

<svg viewBox="0 0 512 512" aria-hidden="true">
  <defs>
    <linearGradient id="sun-figure" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" class="top" />
      <stop offset="1" class="bottom" />
    </linearGradient>
  </defs>
  <circle cx="256" cy="262" r="232" fill="url(#sun-figure)" />
  <!-- The bar runs past the drawing: the panel around it cuts it at its edges. -->
  <path class="stroke" d="M-400 150 H912" stroke-width="20" />
  <g class="body">
    <path d="M206 204 L306 204 L280 304 L232 304 Z" stroke-width="20" />
    <g fill="none" stroke-width="34">
      <path d="M184 150 L162 238 L214 212" />
      <path d="M328 150 L350 238 L298 212" />
      <path d="M240 300 L228 410" />
      <path d="M272 300 L284 410" />
    </g>
    <circle cx="256" cy="108" r="40" stroke="none" />
  </g>
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .top {
    stop-color: var(--sun-top);
  }
  .bottom {
    stop-color: var(--sun-bottom);
  }
  .stroke {
    stroke: var(--figure);
  }
  .body {
    fill: var(--figure);
    stroke: var(--figure);
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
