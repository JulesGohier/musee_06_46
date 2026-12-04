<script setup lang="ts">
import { salons } from '~/utils/salons'

const futureSalon = salons.find(salon => salon.wing === 'future' && salon.available)

useHead({
  title: '2026 · Vous êtes ici · Musée 06–46',
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600;700&display=swap' }],
})
</script>

<template>
  <main class="hall">
    <section class="gallery" aria-labelledby="hall-title">
      <h1 id="hall-title">2026 · Vous êtes ici</h1>
      <div class="portals">
        <NuxtLink class="door past" to="/p1">
          <span class="frame" aria-hidden="true"><span class="leaf" /><span class="leaf" /></span>
          <span class="label">2006-2026</span>
        </NuxtLink>

        <svg class="pio" viewBox="-20 -100 55 105" role="img" aria-label="Pio">
          <ellipse cx="0" cy="3" rx="15" ry="3" fill="#020b1d" />
          <PioMascot />
        </svg>

        <NuxtLink class="door future" :to="futureSalon?.path ?? '/p4'">
          <span class="frame" aria-hidden="true"><span class="leaf" /><span class="leaf" /></span>
          <span class="label">2026-2046</span>
        </NuxtLink>
      </div>
      <NuxtLink class="hearts-link" to="/coeurs">♥ Coups de cœur du public</NuxtLink>
    </section>
  </main>
</template>

<style scoped>
:global(body:has(.hall)) { margin: 0; background: #020b1d; }
.hall {
  display: grid;
  place-items: center;
  min-height: 100dvh;
  box-sizing: border-box;
  padding: clamp(16px, 4vw, 48px);
  color: #e8fbff;
  font-family: Oxanium, system-ui, sans-serif;
  background:
    linear-gradient(#2fd0ff0c 1px, transparent 1px) 0 0 / 44px 44px,
    linear-gradient(90deg, #2fd0ff0c 1px, transparent 1px) 0 0 / 44px 44px,
    radial-gradient(ellipse at center, #103355, #020b1d 75%);
}
.gallery { width: min(100%, 880px); text-align: center; }
h1 { margin: 0 0 clamp(20px, 5vh, 48px); font-size: clamp(1.45rem, 5vw, 2.65rem); }
.portals {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: end;
  gap: clamp(8px, 2vw, 24px);
}
.door {
  --light: #ffcd7a;
  --panel: #503b2b;
  --trim: #523a23;
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  min-height: clamp(170px, 52dvh, 410px);
  padding: 8px;
  box-sizing: border-box;
  border: 1px solid var(--light);
  background: #07162b;
  color: #fff5e0;
  box-shadow: 0 0 0 3px var(--trim), 0 0 0 4px var(--light), 0 12px 26px #010613;
  text-decoration: none;
}
.future { --light: #8feeff; --panel: #2f315c; --trim: #45366c; color: #e8fbff; }
.frame { position: absolute; inset: 7px; display: flex; z-index: -1; }
.leaf {
  flex: 1;
  border: 1px solid var(--trim);
  background: linear-gradient(150deg, var(--panel), #09172a 82%);
  box-shadow: inset 0 0 22px #ffffff18;
}
.leaf:first-child { border-inline-end-color: var(--light); }
.door::after {
  content: '';
  position: absolute;
  inset: auto 8% -18px;
  height: 18px;
  background: radial-gradient(ellipse, var(--light), transparent 70%);
  opacity: .35;
  pointer-events: none;
}
.label {
  max-width: 100%;
  box-sizing: border-box;
  padding: .18em clamp(6px, 2vw, 24px);
  border: 1px solid var(--light);
  background: #07162b;
  font-size: clamp(.8rem, 4vw, 2.65rem);
  white-space: nowrap;
  font-weight: 700;
}
.door:hover .label { background: #153453; }
.door:focus-visible { outline: 2px solid var(--light); outline-offset: 7px; }
.pio {
  display: block;
  width: clamp(40px, 9vw, 105px);
  height: auto;
  margin-bottom: -12px;
  overflow: visible;
  filter: drop-shadow(0 0 10px #2fd0ff66);
}
.hearts-link {
  display: inline-block;
  margin-top: clamp(28px, 5vh, 48px);
  padding: 6px 14px;
  border: 1px solid #fb7185;
  border-radius: 999px;
  color: #fecdd3;
  text-decoration: none;
}
.hearts-link:hover,
.hearts-link:focus-visible { background: #4c1d2b; outline: 2px solid #fb7185; outline-offset: 2px; }
</style>
