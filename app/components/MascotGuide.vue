<script setup lang="ts">
import { salons } from '~/utils/salons'
import { MASCOT_LEVELS, useMascot } from '~/composables/useMascot'

const route = useRoute()
const mascot = useMascot()
const state = mascot.state

const bubbleOpen = ref(false)
const settingsOpen = ref(false)
const hidden = computed(() => route.path === '/')
const room = computed(() => salons.find(salon => salon.path === route.path))
const inHall = computed(() => route.path === '/experience')

// Temps sans action avant que Pio relance le visiteur.
const IDLE_DELAY = 30_000
// Durée d'affichage d'une bulle.
const BUBBLE_DELAY = 9_000

let idleTimer: ReturnType<typeof setTimeout> | undefined
let bubbleTimer: ReturnType<typeof setTimeout> | undefined
let helpTimer: ReturnType<typeof setTimeout> | undefined

function openBubble() {
  bubbleOpen.value = true
  clearTimeout(bubbleTimer)
  bubbleTimer = setTimeout(() => {
    if (!settingsOpen.value) bubbleOpen.value = false
  }, BUBBLE_DELAY)
}

// Chaque nouveau message ouvre la bulle (sauf si Pio est réduit : une pastille s'affiche).
watch(() => state.value.message?.id, () => {
  if (!state.value.minimized) openBubble()
})

function contextHelp() {
  if (room.value) {
    mascot.say('help', `Bienvenue dans la salle ${room.value.period} ! Déplace-moi avec les flèches ou ZQSD, ou clique sur le sol. Clique sur un objet pour lire sa fiche.`, `room:${room.value.id}`)
  } else if (inHall.value) {
    mascot.say('help', 'Bienvenue au musée ! La porte de gauche mène au passé (2006–2026), celle de droite au futur (2026–2046). Clique sur une porte pour commencer.', 'hall')
  }
}

function onIdle() {
  if (hidden.value) return
  if (state.value.reading) {
    mascot.say('idle', 'Prends ton temps pour lire ! Quand tu as fini, ferme la fiche ou passe à l’objet suivant.')
  } else if (room.value) {
    mascot.say('idle', state.value.near
      ? `Tu es toujours là ? Appuie sur E pour lire la fiche « ${state.value.near} ».`
      : 'Tu es toujours là ? Approche-moi d’un objet et appuie sur E, ou clique directement dessus.')
  } else if (inHall.value) {
    mascot.say('idle', 'Tu hésites ? Clique sur une porte pour commencer la visite : le passé à gauche, le futur à droite.')
  } else {
    mascot.say('idle', 'Tu es toujours là ? Je peux te ramener aux portes du musée.')
  }
}

function resetIdle() {
  clearTimeout(idleTimer)
  idleTimer = setTimeout(onIdle, IDLE_DELAY)
}

function onKey(event: KeyboardEvent) {
  resetIdle()
  // Erreur volontaire : appuyer sur E alors qu'aucun objet n'est à portée.
  if (event.key.toLowerCase() === 'e' && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey
    && room.value && !state.value.near && !state.value.reading
    && !(event.target instanceof HTMLElement && event.target.closest('input, textarea, select'))) {
    mascot.say('error', 'Il n’y a rien à lire ici : approche-moi d’un objet, puis appuie sur E.')
  }
}

const activity = ['pointerdown', 'pointermove', 'wheel', 'touchstart'] as const

function scheduleHelp() {
  clearTimeout(helpTimer)
  helpTimer = setTimeout(contextHelp, 600)
}

onMounted(() => {
  mascot.load()
  resetIdle()
  scheduleHelp()
  window.addEventListener('keydown', onKey)
  for (const name of activity) window.addEventListener(name, resetIdle, { passive: true })
})

onBeforeUnmount(() => {
  clearTimeout(idleTimer)
  clearTimeout(bubbleTimer)
  clearTimeout(helpTimer)
  window.removeEventListener('keydown', onKey)
  for (const name of activity) window.removeEventListener(name, resetIdle)
})

watch(() => route.path, () => {
  state.value.near = undefined
  state.value.reading = false
  resetIdle()
  scheduleHelp()
})

function clickPio() {
  if (state.value.minimized) {
    mascot.minimize(false)
    openBubble()
    return
  }
  if (bubbleOpen.value) {
    bubbleOpen.value = false
    settingsOpen.value = false
  } else {
    openBubble()
  }
}

function toggleSettings() {
  settingsOpen.value = !settingsOpen.value
  if (settingsOpen.value) {
    clearTimeout(bubbleTimer)
    bubbleOpen.value = true
  } else {
    openBubble()
  }
}

function reduce() {
  settingsOpen.value = false
  bubbleOpen.value = false
  mascot.minimize(true)
}

function cut() {
  settingsOpen.value = false
  bubbleOpen.value = false
  mascot.cut()
}
</script>

<template>
  <aside v-if="!hidden" class="mascot" :class="{ minimized: state.minimized }" aria-label="Pio, ton guide">
    <button v-if="state.off" type="button" class="recall" @click="mascot.recall()">
      <svg viewBox="-18 -50 36 52" aria-hidden="true"><PioMascot /></svg>
      Rappeler Pio
    </button>

    <template v-else>
      <div v-if="bubbleOpen && !state.minimized" class="bubble" :class="state.message?.kind">
        <fieldset v-if="settingsOpen" class="settings">
          <legend>Combien Pio intervient ?</legend>
          <label v-for="level in MASCOT_LEVELS" :key="level.value">
            <input type="radio" name="pio-level" :value="level.value" :checked="state.level === level.value"
              @change="mascot.setLevel(level.value)">
            <span>{{ level.label }}</span>
            <small>{{ level.hint }}</small>
          </label>
        </fieldset>
        <p v-else role="status" aria-live="polite">
          {{ state.message?.text ?? 'Je suis Pio, ton guide ! Clique sur « Réglages » pour choisir combien je parle.' }}
        </p>
        <div class="tools">
          <button type="button" :aria-expanded="settingsOpen" @click="toggleSettings">Réglages</button>
          <button type="button" @click="reduce">Réduire</button>
          <button type="button" @click="cut">Couper</button>
        </div>
      </div>

      <button type="button" class="pio" :class="{ talking: bubbleOpen && !state.minimized }"
        :aria-label="state.minimized ? 'Ouvrir Pio' : 'Afficher le message de Pio'" @click="clickPio">
        <span v-if="state.unread" class="dot" aria-hidden="true" />
        <svg viewBox="-18 -50 36 52" aria-hidden="true"><PioMascot /></svg>
      </button>
    </template>
  </aside>
</template>

<style scoped>
.mascot {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 200;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  max-width: calc(100vw - 32px);
  font-family: Oxanium, system-ui, sans-serif;
  color: #e2f3ff;
}

.bubble {
  position: relative;
  width: min(300px, calc(100vw - 110px));
  padding: 12px 14px;
  border: 1px solid #2fd0ff;
  border-radius: 12px 12px 2px 12px;
  background: #041226f2;
  box-shadow: 0 8px 24px #0008;
  font-size: 14px;
  line-height: 1.4;
}
.bubble.error { border-color: #fb923c; }
.bubble.error p::before { content: '⚠ '; color: #fb923c; }
.bubble p { margin: 0 0 10px; }

.tools { display: flex; gap: 6px; flex-wrap: wrap; }
.tools button,
.recall {
  border: 1px solid #2fd0ff88;
  border-radius: 6px;
  background: #0b2440;
  color: #bfefff;
  font: inherit;
  font-size: 12px;
  padding: 4px 8px;
  cursor: pointer;
}
.tools button:hover,
.recall:hover,
.tools button:focus-visible,
.recall:focus-visible { background: #12365e; outline: 2px solid #2fd0ff; outline-offset: 1px; }

.settings { border: 0; margin: 0 0 10px; padding: 0; display: grid; gap: 6px; }
.settings legend { margin-bottom: 6px; font-weight: 600; }
.settings label { display: grid; grid-template-columns: auto auto 1fr; align-items: baseline; gap: 6px; cursor: pointer; }
.settings small { color: #8fb8cc; }

.pio {
  position: relative;
  flex: none;
  width: 64px;
  height: 64px;
  padding: 4px;
  border: 1px solid #2fd0ff66;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 40%, #12365e, #041226);
  cursor: pointer;
}
.pio:focus-visible { outline: 2px solid #2fd0ff; outline-offset: 2px; }
.pio svg { width: 100%; height: 100%; }
.minimized .pio { width: 44px; height: 44px; opacity: .85; }
.talking svg { animation: hop .5s ease-out; }
.dot {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #fb923c;
  border: 2px solid #041226;
}

.recall { display: flex; align-items: center; gap: 6px; padding: 6px 10px; font-size: 13px; }
.recall svg { width: 22px; height: 30px; }

@keyframes hop {
  40% { transform: translateY(-6px); }
}
@media (prefers-reduced-motion: reduce) {
  .talking svg { animation: none; }
}
</style>
