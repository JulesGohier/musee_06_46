<script setup lang="ts">
defineProps<{ label: string, destination?: string, future?: boolean, opening?: boolean }>()
</script>

<template>
  <button type="button" class="door" :class="{ future, opening }" :aria-disabled="opening || undefined">
    <span class="label">
      <strong>{{ label }}</strong>
      <span v-if="destination">{{ destination }}</span>
    </span>
    <span class="frame" aria-hidden="true"><span class="leaf left" /><span class="leaf right" /></span>
  </button>
</template>

<style scoped>
.door {
  --light: #ffcd7a;
  --panel: #503b2b;
  --trim: #523a23;
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-rows: auto 1fr;
  gap: 10px;
  width: 100%;
  padding: 0 4px 8px;
  border: 0;
  color: #fff5e0;
  font: inherit;
  background: transparent;
  cursor: pointer;
}
.future { --light: #8feeff; --panel: #2f315c; --trim: #45366c; color: #e8fbff; }
.label { display: grid; place-content: center; gap: 2px; min-height: 3.4em; padding-inline: 5px; }
.label strong { font-size: clamp(1.12rem, 3.4vw, 2.15rem); line-height: 1.1; }
.label span { font-size: clamp(.85rem, 2.1vw, 1.12rem); line-height: 1.2; }
.frame {
  display: flex;
  position: relative;
  min-height: clamp(110px, 38dvh, 360px);
  padding: 7px;
  border: 1px solid var(--light);
  background: radial-gradient(ellipse at bottom, var(--panel), #030b19 72%);
  box-shadow: 0 0 0 3px var(--trim), 0 0 0 4px var(--light), 0 12px 26px #010613;
  perspective: 700px;
}
.frame::after {
  content: '';
  position: absolute;
  inset: auto 10% -30px;
  height: 35px;
  pointer-events: none;
  background: radial-gradient(ellipse, var(--light), transparent 70%);
  opacity: .35;
  transform: scaleY(.5);
}
.leaf {
  flex: 1;
  border: 1px solid var(--trim);
  background: linear-gradient(150deg, var(--panel), #09172a 82%);
  box-shadow: inset 0 0 22px #ffffff18;
  transition: transform .48s ease;
}
.left { transform-origin: left center; border-right-color: var(--light); }
.right { transform-origin: right center; }
.opening .left { transform: rotateY(-76deg); }
.opening .right { transform: rotateY(76deg); }
.door:hover .frame { filter: brightness(1.2); }
.door:focus-visible { outline: 2px solid var(--light); outline-offset: 7px; }
@media (max-width: 420px) { .frame { min-height: clamp(65px, 17dvh, 150px); } }
@media (prefers-reduced-motion: reduce) { .leaf { transition: none; } }
</style>
