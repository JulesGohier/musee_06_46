<script setup lang="ts">
import type { Ref } from 'vue'

useHead({
  title: 'Voyage dans le temps – Musée',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600&display=swap' },
  ],
})

const LINE1 = 'Bienvenue dans l’expérience immersive de voyage dans le temps de notre musée'
const LINE2 = 'Début du voyage de 2006 à aujourd’hui (2046)'

const n1 = ref(0)
const n2 = ref(0)
const pct = ref(0)
const phase = ref<'idle' | 'l1' | 'l2' | 'load' | 'done'>('idle')
const transitioning = ref(false)

const typed1 = computed(() => LINE1.slice(0, n1.value))
const rest1 = computed(() => LINE1.slice(n1.value))
const typed2 = computed(() => LINE2.slice(0, n2.value))
const rest2 = computed(() => LINE2.slice(n2.value))

let alive = true
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

async function typeInto(n: Ref<number>, len: number, speed: number) {
  for (let i = 1; i <= len && alive; i++) {
    n.value = i
    await sleep(speed)
  }
}

const tween = (to: number, ms: number) =>
  new Promise<void>((resolve) => {
    const from = pct.value
    const start = performance.now()
    const frame = (now: number) => {
      if (!alive) return resolve()
      const p = Math.min(1, (now - start) / ms)
      pct.value = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)))
      p < 1 ? requestAnimationFrame(frame) : resolve()
    }
    requestAnimationFrame(frame)
  })

const STEPS: [number, number][] = [[14, 700], [38, 900], [41, 500], [73, 1200], [88, 800], [100, 1400]]

async function enterNextPage() {
  if (transitioning.value) return
  transitioning.value = true
  await sleep(1800)
  await navigateTo('/experience')////////////////////////////////
}

async function run() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    n1.value = LINE1.length
    n2.value = LINE2.length
    pct.value = 100
    phase.value = 'done'
    await sleep(500)
    enterNextPage()
    return
  }

  n1.value = n2.value = pct.value = 0
  phase.value = 'idle'
  await sleep(700)

  phase.value = 'l1'
  await typeInto(n1, LINE1.length, 45)
  await sleep(500)

  phase.value = 'l2'
  await typeInto(n2, LINE2.length, 55)
  await sleep(500)

  phase.value = 'load'
  for (const [to, ms] of STEPS) {
    await tween(to, ms)
    await sleep(120)
  }

  phase.value = 'done'
  await sleep(900)
  enterNextPage()
}

onMounted(run)
onBeforeUnmount(() => (alive = false))
</script>

<template>
  <main class="stage" :class="{ 'is-transitioning': transitioning }">
    <section class="panel" aria-label="Écran d’accueil du voyage dans le temps">
      <svg class="frame" viewBox="0 0 1000 500" aria-hidden="true">
        <defs>
          <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <pattern id="hatch" width="9" height="6" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)">
            <rect width="4" height="6" fill="#8be9ff" />
          </pattern>
          <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#1590d8" stop-opacity=".38" />
            <stop offset="1" stop-color="#0a4a8c" stop-opacity=".55" />
          </linearGradient>
        </defs>

        <path class="outer" filter="url(#glow)" d="M70 70 L110 40 L330 40 L360 24 L640 24 L670 40 L890 40 L930 70 L930 200 L945 215 L945 285 L930 300 L930 430 L890 460 L670 460 L640 476 L360 476 L330 460 L110 460 L70 430 L70 300 L55 285 L55 215 L70 200 Z" />
        <path class="inner" fill="url(#glass)" d="M90 84 L122 58 L878 58 L910 84 L910 416 L878 442 L122 442 L90 416 Z" />
        <path class="hl" filter="url(#glow)" d="M390 24 L610 24 M410 476 L590 476" />

        <rect x="112" y="76" width="140" height="7" fill="url(#hatch)" />
        <rect x="800" y="74" width="90" height="3" fill="#8be9ff" />
        <rect x="800" y="82" width="50" height="3" fill="#8be9ff" opacity=".55" />

        <g transform="translate(155 380)" filter="url(#glow)">
          <circle class="spin" r="48" fill="none" stroke="#2fd0ff" stroke-width="2" stroke-dasharray="5 6" />
          <circle class="spin rev" r="38" fill="none" stroke="#8be9ff" stroke-width="2.5" stroke-dasharray="110 30 50 20" />
          <circle r="26" fill="none" stroke="#2fd0ff" stroke-width="1" opacity=".6" />
        </g>

        <g v-for="i in 4" :key="i" :transform="`translate(${675 + i * 45} 395)`">
          <circle r="14" fill="none" stroke="#2fd0ff" stroke-width="2" />
          <circle class="pip" :class="{ on: pct >= i * 25 }" r="7" />
        </g>
      </svg>

      <div class="content">
        <div class="texts">
          <h1 :aria-label="LINE1">
            <span aria-hidden="true">{{ typed1 }}</span><i v-if="phase === 'l1'" class="caret" /><span class="rest" aria-hidden="true">{{ rest1 }}</span>
          </h1>
          <p :aria-label="LINE2">
            <span aria-hidden="true">{{ typed2 }}</span><i v-if="phase === 'l2'" class="caret" /><span class="rest" aria-hidden="true">{{ rest2 }}</span>
          </p>
        </div>

        <div class="loader" :class="{ on: phase === 'load' || phase === 'done' }" role="progressbar" aria-label="Chargement" :aria-valuenow="pct" aria-valuemin="0" aria-valuemax="100">
          <span>Chargement</span>
          <div class="bar"><div class="track"><div class="fill" :style="{ width: pct + '%' }"></div></div></div>
          <span class="pct">{{ pct }} %</span>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
:global(body) { margin: 0; background: #020b1d; }
.stage {
  --cy: #2fd0ff;
  --ice: #8be9ff;
  min-height: 100dvh;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  padding: 20px;
  font-family: 'Oxanium', system-ui, sans-serif;
  color: #e8fbff;
  background:
    linear-gradient(rgba(47, 208, 255, 0.05) 1px, transparent 1px) 0 0 / 44px 44px,
    linear-gradient(90deg, rgba(47, 208, 255, 0.05) 1px, transparent 1px) 0 0 / 44px 44px,
    radial-gradient(70% 70% at 50% 50%, #06295a 0%, #020b1d 75%);
}
.panel {
  position: relative;
  width: min(94vw, calc((100dvh - 40px) * 2));
  aspect-ratio: 2 / 1;
  container-type: inline-size;
  filter: drop-shadow(0 0 40px rgba(47, 208, 255, 0.22));
}
.frame { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.outer { fill: rgba(16, 120, 210, 0.22); stroke: var(--cy); stroke-width: 5; stroke-linejoin: round; }
.inner { stroke: var(--ice); stroke-width: 1.5; stroke-opacity: 0.7; }
.hl { fill: none; stroke: #d6f7ff; stroke-width: 3; stroke-linecap: round; }
.spin { animation: spin 14s linear infinite; }
.spin.rev { animation-duration: 9s; animation-direction: reverse; }
@keyframes spin { to { transform: rotate(360deg); } }
.pip { fill: rgba(47, 208, 255, 0.12); transition: fill 0.3s; }
.pip.on { fill: var(--ice); filter: drop-shadow(0 0 4px var(--cy)); }
.content {
  position: absolute;
  inset: 8cqw 14cqw 6.5cqw;
  display: grid;
  grid-template-rows: 1fr auto;
}
.texts { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2.4cqw; text-align: center; }
h1 {
  margin: 0;
  max-width: 70cqw;
  font: 600 3.1cqw / 1.22 'Oxanium', system-ui, sans-serif;
  color: #f2fdff;
  text-shadow: 0 0 1.2cqw rgba(47, 208, 255, 0.85);
}
p {
  margin: 0;
  font: 400 1.9cqw / 1.3 'Oxanium', system-ui, sans-serif;
  letter-spacing: 0.06em;
  color: var(--ice);
  text-shadow: 0 0 0.8cqw rgba(47, 208, 255, 0.6);
}
.rest { visibility: hidden; }
.caret {
  display: inline-block;
  width: 0.09em;
  height: 0.95em;
  margin-left: 0.05em;
  vertical-align: -0.1em;
  background: var(--ice);
  box-shadow: 0 0 0.6cqw var(--cy);
  animation: blink 0.9s steps(1) infinite;
}
@keyframes blink { 50% { opacity: 0; } }
.loader {
  display: flex;
  align-items: center;
  gap: 1.4cqw;
  width: 44cqw;
  margin: 0 auto;
  font-size: 1.4cqw;
  letter-spacing: 0.08em;
  color: var(--ice);
  opacity: 0;
  transition: opacity 0.5s;
}
.loader.on { opacity: 1; }
.bar {
  flex: 1;
  padding: 0.3cqw;
  border: 1px solid rgba(139, 233, 255, 0.55);
  box-shadow: 0 0 1.2cqw rgba(47, 208, 255, 0.35), inset 0 0 0.8cqw rgba(47, 208, 255, 0.2);
}
.track {
  height: 1.3cqw;
  background: repeating-linear-gradient(90deg, rgba(47, 208, 255, 0.16) 0 0.8cqw, transparent 0.8cqw 1.1cqw);
}
.fill {
  height: 100%;
  background: repeating-linear-gradient(90deg, var(--ice) 0 0.8cqw, transparent 0.8cqw 1.1cqw);
  filter: drop-shadow(0 0 0.6cqw var(--cy));
}
.pct { min-width: 4.4cqw; text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) { .spin, .caret { animation: none; } }

.stage.is-transitioning .panel {
  animation: temporalExit 1.8s cubic-bezier(.7, 0, .2, 1) forwards;
}
.stage.is-transitioning::before,
.stage.is-transitioning::after {
  content: '';
  position: fixed;
  z-index: 20;
  inset: 0;
  pointer-events: none;
}
.stage.is-transitioning::before {
  background:
    linear-gradient(90deg, transparent 35%, rgba(139,233,255,.7) 49.8%, transparent 50.2%),
    radial-gradient(circle at center, transparent 0 8%, rgba(47,208,255,.22) 9%, transparent 25%);
  animation: chromaticSplit 1.8s ease-in forwards;
}
.stage.is-transitioning::after {
  background: radial-gradient(circle at center, transparent 0 2%, #020b1d 3% 100%);
  transform: scale(.05);
  animation: tunnelOpen 1.8s cubic-bezier(.7, 0, .2, 1) forwards;
}
@keyframes temporalExit {
  0% { filter: brightness(1) blur(0) drop-shadow(0 0 40px rgba(47,208,255,.22)); transform: scale(1); }
  35% { filter: brightness(1.8) blur(1px) hue-rotate(12deg); transform: scale(1.03) skewX(-2deg); }
  70% { filter: brightness(2.4) blur(8px) hue-rotate(-16deg); transform: scale(1.28) skewX(4deg); opacity: 1; }
  100% { filter: brightness(4) blur(30px); transform: scale(2.2); opacity: 0; }
}
@keyframes chromaticSplit {
  0% { opacity: 0; transform: scaleX(.1); }
  30% { opacity: .8; transform: scaleX(1); }
  100% { opacity: 0; transform: scaleX(3); }
}
@keyframes tunnelOpen {
  0% { opacity: 0; transform: scale(.02) rotate(0deg); }
  25% { opacity: 1; }
  100% { opacity: 1; transform: scale(12) rotate(2deg); }
}
</style>
