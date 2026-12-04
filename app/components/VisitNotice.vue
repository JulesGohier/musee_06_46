<script setup lang="ts">
import type { VisitEvent } from '~/utils/visit'

const props = withDefaults(defineProps<{
  event: VisitEvent
  artId: string
  canPrevious: boolean
  canNext: boolean
  motion?: boolean
  fictional?: boolean
  viewBox?: string
}>(), { motion: true, fictional: undefined })

const emit = defineEmits<{ close: [], replay: [], step: [delta: number] }>()
const dialog = ref<HTMLDialogElement>()
const body = ref<HTMLElement>()
const replayCount = ref(0)
const earth = computed(() => props.artId.startsWith('p2-') && props.event.year === 2022)
const artworkView = computed(() => props.viewBox ?? (earth.value ? '-53 -118 106 106' :
  props.artId.startsWith('p2-') ? '-70 -137 140 140' : '-60 -121 120 108'))

let returnFocus: Element | null
let scrollRoot: HTMLElement | null
let scrollTop = 0
let overflow = ''
let release: (() => void) | undefined

onMounted(() => {
  returnFocus = document.activeElement
  scrollRoot = dialog.value?.closest<HTMLElement>('.visit-scroll') ?? document.documentElement
  scrollTop = scrollRoot.scrollTop
  overflow = scrollRoot.style.overflowY
  scrollRoot.style.overflowY = 'hidden'
  release = () => {
    if (!scrollRoot) return
    scrollRoot.style.overflowY = overflow
    scrollRoot.scrollTop = scrollTop
    if (returnFocus instanceof HTMLElement || returnFocus instanceof SVGElement) {
      returnFocus.focus({ preventScroll: true })
    }
    scrollRoot = null
  }
  dialog.value?.showModal()
})

onBeforeUnmount(() => {
  dialog.value?.close()
  release?.()
})

watch(() => props.artId, () => {
  body.value?.scrollTo(0, 0)
  replayCount.value = 0
})

function replay() {
  replayCount.value++
  emit('replay')
}

function close() {
  dialog.value?.close()
  release?.()
  emit('close')
}
</script>

<template>
  <dialog ref="dialog" class="modal-shell" :class="{ 'no-motion': !motion }"
    aria-labelledby="visit-notice-title" @cancel.prevent="close">
    <div class="modal-inner">
      <header class="notice-toolbar">
        <span>{{ event.year }} <template v-if="fictional ?? (event.year > 2026)">· Scénario imaginé</template></span>
        <button type="button" autofocus @click="close">Fermer <kbd>Échap</kbd></button>
      </header>
      <div ref="body" class="notice-content">
        <figure :class="{ earth }">
          <slot name="artwork" :key="`${artId}-${replayCount}`" :event="event">
            <svg :viewBox="artworkView" aria-hidden="true">
              <g class="illustration"><use :href="`#${artId}`" /></g>
            </svg>
          </slot>
          <figcaption v-if="earth">8 000 000 000</figcaption>
        </figure>
        <article>
          <h2 id="visit-notice-title">{{ event.title }}</h2>
          <slot name="details" />
          <slot name="story" :event="event">
            <p>{{ event.note }}</p>
            <p v-if="event.impact">{{ event.impact }}</p>
            <p v-if="earth">Et toi, tu fais partie de cette histoire.</p>
          </slot>
          <a v-if="event.url" :href="event.url" target="_blank" rel="noopener noreferrer">Source · {{ event.source }}</a>
          <slot />
        </article>
      </div>
      <footer class="notice-toolbar">
        <button type="button" :disabled="!canPrevious" @click="emit('step', -1)">Précédent</button>
        <button type="button" @click="replay">Rejouer</button>
        <button type="button" :disabled="!canNext" @click="emit('step', 1)">Suivant</button>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.modal-shell {
  --cut: polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px);
  width: min(1050px, calc(100% - 24px));
  max-width: none;
  padding: 2px;
  border: 0;
  overflow: hidden;
  clip-path: var(--cut);
  background: linear-gradient(135deg, #5ce1ff, #1d6f96, #5ce1ff);
  color: #e8fbff;
  font: 18px/1.55 Oxanium, system-ui, sans-serif;
}
.modal-shell::backdrop { background: #020816df; }
.modal-inner {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  max-height: 88dvh;
  clip-path: var(--cut);
  background: linear-gradient(170deg, #0b223f, #061326);
}
.notice-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px clamp(10px, 3vw, 26px);
  color: #a4efff;
  border-block: 1px solid #3abce744;
}
.notice-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(14px, 4vw, 36px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: clamp(12px, 3vw, 26px);
}
.notice-content article { align-self: start; }
figure { margin: 0; text-align: center; }
figure :deep(svg) { display: block; width: 100%; max-height: 48dvh; overflow: visible; }
figcaption { font-size: clamp(1.3rem, 4vw, 2.45rem); font-weight: 700; color: #a4efff; }
h2 { margin: 0; line-height: 1.15; font-size: clamp(1.5rem, 3vw, 2.4rem); }
a { color: #a4efff; }
button {
  background: #07162b;
  color: #e8fbff;
  border: 1px solid #55c5e8;
  padding: 7px clamp(7px, 2vw, 14px);
  font: inherit;
  font-size: .88rem;
  cursor: pointer;
}
button:hover { background: #134466; }
button:focus-visible, a:focus-visible { outline: 2px solid #a4efff; outline-offset: 3px; }
button:disabled { opacity: .48; cursor: default; }
kbd { font: inherit; color: #a4efff; margin-inline-start: .25em; }
.illustration { animation: illuminate .85s ease-out both; transform-box: fill-box; transform-origin: center; }
.earth svg { --earth-lights: 1; }
.earth .illustration { animation-duration: 1.35s; filter: drop-shadow(0 0 5px #54dcff); }
@keyframes illuminate {
  from { transform: scale(.6); filter: brightness(.65) drop-shadow(0 0 0 transparent); }
}
@media (max-width: 650px) {
  .notice-content { grid-template-columns: minmax(0, 1fr); align-content: start; }
  figure :deep(svg) { max-height: 28dvh; }
}
.no-motion .illustration { animation: none; }
@media (prefers-reduced-motion: reduce) { .illustration { animation: none; } }
</style>
