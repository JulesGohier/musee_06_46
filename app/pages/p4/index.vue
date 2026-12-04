<script setup lang="ts">
import { salonNavigation } from '~/utils/salons'
import { p4Exhibits as exhibits, exhibitArt, type VisitState } from '~/utils/visit'
import { PIO_SPEED, pioScale, spotInFrontOf, walkAroundPlinths, type PlinthSize } from '~/utils/pio'
import { useMascot } from '~/composables/useMascot'

const props = defineProps<{ tour?: VisitState }>()
const emit = defineEmits<{ inspect: [index: number], select: [index: number] }>()
const focusExhibit = computed(() => props.tour ? exhibits[props.tour.index] : undefined)
const artId = (item: Exhibit) => exhibitArt('p4', exhibits.indexOf(item))

const roomLinks = salonNavigation('p4')

if (!props.tour) useHead({
  title: 'Salon 2030–2038 · Le Bureau du Futur',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600;700&display=swap' },
  ],
})



type Point = { x: number, y: number }
type Exhibit = typeof exhibits[number]

const position = ref<Point>({ x: 535, y: 426 })
const destination = ref<Point>()
const scene = ref<SVGSVGElement>()
const notice = shallowRef<Exhibit>()
const seen = ref<number[]>([])
function markSeen(index: number) {
  const item = exhibits[index]
  if (item && !seen.value.includes(item.year)) seen.value.push(item.year)
}
defineExpose({ markSeen })
const facing = ref(1)
const walking = ref(false)
const y2k38Overflow = ref(false)

// Taille de Pio dans ce salon : il grandit d'un salon à l'autre (voir utils/pio.ts).
const scale = pioScale('p4')
const PLINTH: PlinthSize = { rx: 49, ry: 15 }
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

const currentNoticeIndex = computed(() => {
  if (!notice.value) return -1
  return exhibits.findIndex(item => item.id === notice.value?.id)
})

const nearby = computed(() => {
  let nearest: Exhibit | undefined
  let range = 62
  for (const exhibit of exhibits) {
    const gap = distance(position.value, exhibit)
    if (gap < range) {
      nearest = exhibit
      range = gap
    }
  }
  return nearest
})

const directions: Record<string, Point> = {
  arrowleft: { x: -1, y: 0 }, q: { x: -1, y: 0 },
  arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
  arrowup: { x: 0, y: -1 }, z: { x: 0, y: -1 },
  arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
}

const held = new Set<string>()
let frame = 0
let previous = 0
let pendingExhibit: Exhibit | undefined
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function floorPoint({ x, y }: Point): Point {
  const depth = clamp(y, 201, 446)
  const left = 213 - (depth - 195) * 0.53
  return { x: clamp(x, left + 13, left + 668), y: depth }
}

function moveTo(event: MouseEvent) {
  if (notice.value) return
  const matrix = scene.value?.getScreenCTM()
  if (!matrix) return
  pendingExhibit = undefined
  destination.value = floorPoint(new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()))
}

function tick(now: number) {
  const step = Math.min(now - previous, 40) * PIO_SPEED
  previous = now
  let dx = 0
  let dy = 0
  for (const key of held) {
    const direction = directions[key]!
    dx += direction.x
    dy += direction.y
  }
  const target = destination.value
  if (target) {
    dx = target.x - position.value.x
    dy = target.y - position.value.y
  }
  const length = Math.hypot(dx, dy)
  walking.value = length > 0 && !notice.value
  if (walking.value) {
    const stride = target ? Math.min(step, length) : step
    const before = position.value
    position.value = walkAroundPlinths(before, stride * dx / length, stride * dy / length, exhibits, PLINTH, floorPoint)
    if (Math.abs(dx) > 0.1) facing.value = Math.sign(dx)
    if (stride > 0.01 && distance(before, position.value) < 0.01) {
      walking.value = false
      if (!pendingExhibit) mascot.bump()
    }
  }
  // Arrivé, ou bloqué contre un socle : Pio s'arrête là.
  if (target && (length <= step || !walking.value)) {
    destination.value = undefined
    walking.value = false
    if (pendingExhibit) {
      // Bloqué en chemin vers une œuvre : Pio la rejoint directement, comme en P3.
      position.value = target
      openExhibit(pendingExhibit)
    }
  }
  frame = requestAnimationFrame(tick)
}

function openExhibit(exhibit: Exhibit) {
  notice.value = exhibit
  markSeen(exhibits.indexOf(exhibit))
  clearMovement()
}

function closeNotice() {
  notice.value = undefined
}

function explore() {
  if (nearby.value) openExhibit(nearby.value)
}

function inspectFromObject(exhibit: Exhibit, event: Event) {
  if (props.tour) {
    emit('inspect', exhibits.indexOf(exhibit))
    return
  }
  if (event.currentTarget instanceof SVGElement) {
    event.currentTarget.focus({ preventScroll: true })
  }
  if (event.type !== 'click') {
    openExhibit(exhibit)
    return
  }

  const target = spotInFrontOf(exhibit, exhibits, PLINTH, floorPoint)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    position.value = target
    openExhibit(exhibit)
    return
  }

  held.clear()
  pendingExhibit = exhibit
  destination.value = target
}

function stepNotice(delta: number) {
  const next = exhibits[currentNoticeIndex.value + delta]
  if (next) openExhibit(next)
}

function clearMovement() {
  pendingExhibit = undefined
  held.clear()
  destination.value = undefined
}

function keyDown(event: KeyboardEvent) {
  if (event.defaultPrevented || (props.tour && (!props.tour.active || props.tour.reading))) return
  if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select')) return
  if (props.tour && ['e', 'Enter'].includes(event.key) && !event.repeat && focusExhibit.value
    && (event.key !== 'Enter' || !(event.target instanceof Element && event.target.closest('button, a, [role="button"]')))) {
    event.preventDefault()
    emit('inspect', props.tour.index)
    return
  }
  if (event.altKey || event.ctrlKey || event.metaKey) return

  if (notice.value) return

  const key = event.key.toLowerCase()
  const activatesControl = event.target instanceof Element && event.target.closest('button, a, [role="button"]')
  if (!props.tour && !event.repeat && nearby.value && (key === 'e' || (key === 'enter' && !activatesControl))) {
    event.preventDefault()
    explore()
  } else if (Object.hasOwn(directions, key)) {
    event.preventDefault()
    clearMovement()
    held.add(key)
  }
}

watch(() => [props.tour?.active, props.tour?.reading], ([active, reading]) => {
  if (active === false || reading) clearMovement()
})

function keyUp(event: KeyboardEvent) {
  held.delete(event.key.toLowerCase())
}

// Pio, la mascotte, suit la visite : objet proche, fiche ouverte, salle terminée.
const mascot = useMascot()
watch(nearby, item => mascot.near(item ? `${item.year} · ${item.title}` : undefined))
watch(notice, item => mascot.reading(!!item))
watch(() => seen.value.length, count => mascot.progress('p4', count, exhibits.length))

onMounted(() => {
  previous = performance.now()
  frame = requestAnimationFrame(tick)
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  window.addEventListener('blur', clearMovement)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('keydown', keyDown)
  window.removeEventListener('keyup', keyUp)
  window.removeEventListener('blur', clearMovement)
})
</script>

<template>
  <component :is="tour ? 'section' : 'main'" class="stage" :class="{ embedded: tour }">
    <article class="salon">
      <header v-if="!tour">
        <h1><span>Salon 2030–2038</span><span class="separator"> · </span>Le Bureau du Futur</h1>
        <div class="header-meta">
          <p>{{ seen.length }} / 7 prédictions explorées</p>
          <nav class="room-links" aria-label="Navigation des salons">
            <NuxtLink v-if="roomLinks.previous" :to="roomLinks.previous.path" :prefetch="false">← Salon précédent</NuxtLink>
            <span v-else class="nav-placeholder" aria-hidden="true"></span>
            <NuxtLink to="/experience" :prefetch="false">Retour aux portes</NuxtLink>
            <NuxtLink v-if="roomLinks.next" :to="roomLinks.next.path" :prefetch="false">Salon suivant →</NuxtLink>
          </nav>
        </div>
      </header>

      <div class="frame">
        <svg
          ref="scene"
          class="scene"
          viewBox="45 28 880 450"
          aria-label="Bureau du futur en trois quarts. Touchez le sol pour déplacer le pingouin ou cliquez sur un objet."
          @click="moveTo"
        >
          <defs>
            <linearGradient id="p4-wall" x2="0" y2="1">
              <stop stop-color="#13385c" />
              <stop offset="1" stop-color="#091d38" />
            </linearGradient>
            <linearGradient id="p4-floor" x2=".2" y2="1">
              <stop stop-color="#133754" />
              <stop offset="1" stop-color="#07152b" />
            </linearGradient>
            <linearGradient id="p4-space" x2="0" y2="1">
              <stop stop-color="#030917" />
              <stop offset=".68" stop-color="#0d2342" />
              <stop offset="1" stop-color="#3c1812" />
            </linearGradient>
            <radialGradient id="p4-earth-ocean" cx=".38" cy=".32" r=".78">
              <stop stop-color="#5ec8ff" />
              <stop offset=".55" stop-color="#1d6fb8" />
              <stop offset="1" stop-color="#0b2a5c" />
            </radialGradient>
            <radialGradient id="p4-earth-shade" cx=".3" cy=".28" r=".85">
              <stop offset=".55" stop-color="#020617" stop-opacity="0" />
              <stop offset="1" stop-color="#020617" stop-opacity=".6" />
            </radialGradient>
            <linearGradient id="p4-fusion" x2="1" y2="0">
              <stop stop-color="#8b5cf6" />
              <stop offset=".5" stop-color="#ec4899" />
              <stop offset="1" stop-color="#38bdf8" />
            </linearGradient>
            <pattern id="p4-tiles" width="68" height="51" patternUnits="userSpaceOnUse">
              <path d="M68 0H0V51" fill="none" stroke="#5bbbdf" stroke-opacity=".22" />
            </pattern>
            <g id="p4-plinth">
              <path d="M-50 -14 -37 -30H51L40 -14V4L-50 13Z" fill="#102b46" stroke="#3b7796" />
              <path d="M-50 -14 -37 -30H51L40 -14Z" fill="#1e4863" stroke="#78cce6" />
              <path d="M40 -14 51 -30V-11L40 4Z" fill="#0b1c34" />
              <path d="M-42 -9H-27M20 -9H33" stroke="#58d8ff" />
            </g>
          </defs>

          <!-- Sol du bureau futuriste -->
          <path d="M78 454 213 195H893L758 454Z" fill="url(#p4-floor)" stroke="#3989af" />
          <path d="M78 454H758L893 195V211L760 466H78Z" fill="#071125" stroke="#2d789b" />
          <path d="M78 454H758L893 195" fill="none" stroke="#68e0ff" stroke-width="2" class="cyan-glow" />
          <rect width="680" height="259" transform="matrix(1 0 -.5212 1 213 195)" fill="url(#p4-tiles)" />

          <!-- Murs & Baie vitrée spatiale du Bureau du Futur -->
          <path d="M213 195V45H893V195Z" fill="url(#p4-wall)" stroke="#4aa5ce" />
          <path d="M78 454V304L213 45V195Z" fill="#0b2643" stroke="#4aa5ce" />

          <!-- Baie vitrée panoramique sur l'espace et la Terre -->
          <g aria-hidden="true">
            <rect x="234" y="62" width="638" height="114" rx="4" fill="url(#p4-space)" stroke="#55c7eb" stroke-width="1.5" />
            <clipPath id="p4-window-clip">
              <rect x="234" y="62" width="638" height="114" rx="4" />
            </clipPath>
            <g clip-path="url(#p4-window-clip)">
              <!-- La Terre, entière dans la fenêtre -->
              <g transform="translate(812 124) scale(.88)">
                <clipPath id="p4-earth-clip"><circle r="40" /></clipPath>
                <circle r="45" fill="#38bdf8" opacity=".12" />
                <circle r="42" fill="none" stroke="#7dd3fc" stroke-width="2" opacity=".35" />
                <circle r="40" fill="url(#p4-earth-ocean)" />
                <g clip-path="url(#p4-earth-clip)">
                  <!-- Continents : Europe, Afrique, Arabie, Amérique du Sud, Groenland -->
                  <g fill="#3fae5a" stroke="#2f8f46" stroke-width=".6">
                    <path d="M-10 -24C-4 -30 6 -30 12 -26C14 -22 8 -18 2 -18C-4 -16 -10 -18 -12 -21Z" />
                    <path d="M-2 -8C6 -10 14 -6 16 2C18 8 14 12 12 18C10 24 6 30 2 32C-2 30 -4 24 -6 18C-8 12 -14 10 -16 4C-16 -2 -10 -6 -2 -8Z" />
                    <path d="M18 -6C24 -6 28 0 26 6C22 8 18 4 18 -6Z" />
                    <path d="M-40 6C-34 4 -28 8 -28 14C-28 22 -32 30 -38 34L-44 34Z" />
                    <path d="M-26 -30C-20 -34 -14 -32 -16 -28C-20 -26 -24 -26 -26 -30Z" />
                  </g>
                  <!-- Déserts : Sahara et Arabie -->
                  <g fill="#d6b36a" opacity=".85">
                    <path d="M-10 -4C-2 -7 8 -6 13 -1C10 3 0 4 -8 3C-12 2 -13 -1 -10 -4Z" />
                    <path d="M20 -3C23 -2 25 1 24 4C22 4 20 2 20 -3Z" />
                  </g>
                  <!-- Calottes glaciaires -->
                  <ellipse cy="-39" rx="16" ry="5" fill="#f1f5f9" opacity=".9" />
                  <ellipse cy="39" rx="22" ry="5" fill="#f1f5f9" opacity=".9" />
                  <!-- Nuages -->
                  <g fill="none" stroke="#ffffff" stroke-linecap="round" opacity=".7">
                    <path d="M-34 -10Q-26 -14 -18 -10T-2 -10" stroke-width="2.5" />
                    <path d="M4 10Q12 6 20 10T34 9" stroke-width="2" />
                    <path d="M-22 24Q-14 20 -6 24" stroke-width="2" />
                    <path d="M14 -30Q20 -33 26 -29" stroke-width="1.8" />
                  </g>
                  <!-- Côté nuit -->
                  <circle r="40" fill="url(#p4-earth-shade)" />
                </g>
              </g>
              <circle cx="290" cy="84" r="1.4" fill="#fff" />
              <circle cx="380" cy="96" r="1" fill="#8be9ff" />
              <circle cx="490" cy="78" r="1.5" fill="#fff" />
              <circle cx="615" cy="92" r="1.2" fill="#fde68a" />
              <circle cx="710" cy="80" r="1.5" fill="#fff" />
              <path d="M395 62V176M555 62V176M715 62V176" stroke="#38bdf8" stroke-opacity=".28" />
              <text x="862" y="77" text-anchor="end" font-size="8" fill="#7dd3fc" opacity=".75">ARCHIVES 2030–2038 · SECTEUR ORBITAL</text>
            </g>
          </g>

          <!-- Console murale gauche du bureau -->
          <path d="M92 404V312L197 111V201Z" fill="none" stroke="#599ec0" opacity=".48" />
          <path d="M78 304 213 45H893M91 319 224 61H878" fill="none" stroke="#62deff" class="cyan-glow" />
          <path d="M97 373 191 194" stroke="#133b5e" stroke-width="8" />
          <path d="M111 350 145 285M153 268 187 203" stroke="#42a7cc" opacity=".7" />

          <!-- Les 7 Socles Cliquables (2030 - 2038) -->
          <g
            v-for="item in exhibits"
            :key="artId(item)"
            :transform="`translate(${item.x} ${item.y})`"
            class="exhibit-group"
            :class="{ active: (tour ? focusExhibit === item : nearby === item || notice === item), seen: seen.includes(item.year) }"
            role="button"
            tabindex="0"
            :aria-label="`${item.year} : ${item.title}. Cliquer pour afficher la prédiction.`"
            @click.stop="inspectFromObject(item, $event)"
            @keydown.enter.stop.prevent="inspectFromObject(item, $event)"
            @keydown.space.stop.prevent="inspectFromObject(item, $event)"
          >
            <ellipse cy="3" rx="59" ry="15" fill="#020b1d" opacity=".62" />
            <use href="#p4-plinth" />
            <path class="pedestal-light" d="M-46 -14H37" stroke="#4292ae" stroke-width="2" />

            <g :id="artId(item)" :class="{ active: notice === item }">
            <!-- 2030 : Explosion de l'IA -->
            <g v-if="item.id === 'ai'">
              <ellipse cy="-26" rx="22" ry="6" fill="#164e63" stroke="#38bdf8" />
              <circle class="ai-ring" cy="-68" r="29" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="5 4" />
              <circle cy="-68" r="19" fill="#0ea5e933" stroke="#7dd3fc" stroke-width="2" />
              <circle class="ai-core" cy="-68" r="8" fill="#38bdf8" />
              <path d="M0 -97V-87M0 -49V-39M-29 -68H-19M19 -68H29" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" />
            </g>

            <!-- 2031 : PC Quantique -->
            <g v-else-if="item.id === 'quantum'">
              <rect x="-24" y="-112" width="48" height="7" rx="2" fill="#f59e0b" />
              <line x1="-14" y1="-105" x2="-14" y2="-44" stroke="#fbbf24" stroke-width="1.8" />
              <line x1="0" y1="-105" x2="0" y2="-36" stroke="#fbbf24" stroke-width="1.8" />
              <line x1="14" y1="-105" x2="14" y2="-44" stroke="#fbbf24" stroke-width="1.8" />
              <rect x="-20" y="-92" width="40" height="5" rx="2" fill="#d97706" />
              <rect x="-16" y="-75" width="32" height="5" rx="2" fill="#f59e0b" />
              <rect x="-12" y="-58" width="24" height="5" rx="2" fill="#fbbf24" />
              <circle class="qubit-glow" cy="-36" r="9" fill="#fbbf2444" stroke="#fde047" stroke-width="2" />
            </g>

            <!-- 2033 : Guérison du cancer -->
            <g v-else-if="item.id === 'cancer'">
              <rect x="-19" y="-110" width="38" height="82" rx="19" fill="#10b98122" stroke="#34d399" stroke-width="2" />
              <path class="dna-strand" d="M-10 -94C4 -86 4 -78 -10 -70C4 -62 4 -54 -10 -46" fill="none" stroke="#6ee7b7" stroke-width="2.5" stroke-linecap="round" />
              <path class="dna-strand" d="M10 -94C-4 -86 -4 -78 10 -70C-4 -62 -4 -54 10 -46" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" />
              <circle class="nano-pill" cy="-70" r="4.5" fill="#a7f3d0" />
            </g>

            <!-- 2034 : 1ère centrale à fusion nucléaire -->
            <g v-else-if="item.id === 'fusion'">
              <ellipse cy="-64" rx="40" ry="20" fill="none" stroke="#9333ea" stroke-width="3" />
              <ellipse class="plasma-ring" cy="-64" rx="27" ry="12" fill="#e879f933" stroke="url(#p4-fusion)" stroke-width="4" />
              <ellipse cy="-64" rx="13" ry="5" fill="#f5d0fe" />
              <path d="M-34 -76V-52M34 -76V-52M0 -90V-78M0 -50V-38" stroke="#c084fc" stroke-width="2.5" stroke-linecap="round" />
            </g>

            <!-- 2035 : 1er pays avec une IA au gouvernement -->
            <g v-else-if="item.id === 'gov-ai'">
              <polygon points="0,-106 34,-86 -34,-86" fill="#6366f144" stroke="#818cf8" stroke-width="2" />
              <rect x="-25" y="-83" width="7" height="44" fill="#818cf8" />
              <rect x="-3.5" y="-83" width="7" height="44" fill="#a5b4fc" />
              <rect x="18" y="-83" width="7" height="44" fill="#818cf8" />
              <rect x="-32" y="-39" width="64" height="8" rx="2" fill="#4f46e5" />
              <circle class="gov-eye" cy="-94" r="4.5" fill="#38bdf8" />
            </g>

            <!-- 2036 : Première mission vers Mars avec sa base -->
            <g v-else-if="item.id === 'mars'">
              <path d="M-42 -32Q0 -42 42 -32L36 -25H-36Z" fill="#9a3412" stroke="#fb923c" />
              <path class="mars-dome" d="M-26 -34C-26 -62 26 -62 26 -34Z" fill="#fb923c33" stroke="#fdba74" stroke-width="2" />
              <rect x="-9" y="-47" width="18" height="13" rx="2" fill="#fb923c" />
              <line x1="0" y1="-74" x2="0" y2="-56" stroke="#fed7aa" stroke-width="2" />
              <circle class="mars-beacon" cx="0" cy="-77" r="3" fill="#fb923c" />
            </g>

            <!-- 2038 : Bug de l'an 2038 (PC 32-bits) -->
            <g v-else>
              <rect x="-33" y="-104" width="66" height="52" rx="6" fill="#1e293b" stroke="#fb7185" stroke-width="2" />
              <rect x="-27" y="-98" width="54" height="38" rx="3" fill="#1f0912" stroke="#f43f5e" stroke-width="1.4" />
              <text class="y2k-ok" y="-76" font-size="8.5" text-anchor="middle" fill="#6ee7b7" font-weight="600">2038-01-19</text>
              <text class="y2k-err" y="-76" font-size="8.5" text-anchor="middle" fill="#fb7185" font-weight="700">1901 ERR 32b</text>
              <path d="M-12 -52L-18 -34H18L12 -52Z" fill="#475569" stroke="#fb7185" />
            </g>

            </g>
            <text class="year" x="-4" y="2" text-anchor="middle">{{ item.year }}</text>
          </g>

          <!-- Cible de déplacement au sol -->
          <circle v-if="destination" :cx="destination.x" :cy="destination.y" r="8" class="target" />

          <!-- Pingouin Low-Poly Couronné -->
          <g :transform="`translate(${position.x} ${position.y})`" style="pointer-events: none;">
            <ellipse :rx="15 * scale" :ry="4.5 * scale" fill="#020b1d" opacity=".8" />
            <g :transform="`scale(${(tour?.scale ?? scale) * facing} ${tour?.scale ?? scale})`">
              <g :class="{ waddling: walking }">
                <PioMascot />
              </g>
            </g>
          </g>
        </svg>
      </div>

      <!-- Barre d'information inférieure -->
      <section v-if="!tour" class="guide" aria-label="Prédiction sélectionnée ou à proximité">
        <div aria-live="polite">
          <template v-if="nearby">
            <h2><span>{{ nearby.year }}</span> {{ nearby.title }}</h2>
            <p>{{ nearby.question }}</p>
          </template>
          <p v-else>Cliquez directement sur un objet du bureau du futur ou approchez le pingouin pour explorer les prédictions 2030–2038.</p>
        </div>
        <button v-if="nearby" type="button" @click="explore">Lire l’histoire <kbd>E</kbd></button>
      </section>
      <p v-if="!tour" class="controls"><span>Flèches ou ZQSD pour marcher · </span>Cliquez sur un objet pour ouvrir sa prédiction ou sur le sol pour déplacer le pingouin.</p>
      <VisitNotice v-if="notice" :event="notice" :art-id="artId(notice)"
        :can-previous="currentNoticeIndex > 0" :can-next="currentNoticeIndex < exhibits.length - 1"
        @close="closeNotice" @step="stepNotice">
        <template #details>
          <p><strong>{{ notice.badge }}</strong><br>{{ notice.metric }}</p>
        </template>
        <TimeOverflow v-if="notice.id === 'y2k38'" v-model="y2k38Overflow" />
      </VisitNotice>
    </article>
  </component>
</template>

<style scoped>
.stage {
  --night: #020b1d;
  --cyan: #2fd0ff;
  --ice: #8be9ff;
  --cut: polygon(17px 0, calc(100% - 17px) 0, 100% 17px, 100% calc(100% - 17px), calc(100% - 17px) 100%, 17px 100%, 0 calc(100% - 17px), 0 17px);
  display: grid;
  place-items: center;
  min-height: 100dvh;
  box-sizing: border-box;
  padding: clamp(12px, 3vw, 36px);
  color: #e8fbff;
  font-family: Oxanium, system-ui, sans-serif;
  background:
    linear-gradient(#2fd0ff0c 1px, transparent 1px) 0 0 / 44px 44px,
    linear-gradient(90deg, #2fd0ff0c 1px, transparent 1px) 0 0 / 44px 44px,
    radial-gradient(ellipse at 50% 45%, #0a2e56 0%, var(--night) 73%);
}

:global(body:has(.salon)) {
  margin: 0;
  background: #020b1d;
}

.salon {
  width: min(100%, 1060px);
}

header {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 12px;
  margin: 0 0 16px;
}

h1 {
  margin: 0;
  font-size: clamp(1.45rem, 3.2vw, 2.45rem);
  line-height: 1.12;
  text-shadow: 0 0 18px #2fd0ff65;
}

h1 span,
header p,
h2 span {
  color: var(--ice);
}

.header-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

header p {
  margin: 0;
  white-space: nowrap;
  font-size: 0.85rem;
}

.room-links {
  display: flex;
  gap: 8px;
}

.room-links a {
  color: var(--ice);
  text-decoration: none;
  font-size: 0.78rem;
  padding: 2px 8px;
  border: 1px solid #3abce766;
  background: #07162b;
}

.room-links a:hover {
  background: #113850;
  border-color: var(--cyan);
}

.frame,
.guide {
  position: relative;
  isolation: isolate;
  filter: drop-shadow(0 0 12px #2fd0ff4d);
}

.frame::before,
.frame::after,
.guide::before,
.guide::after {
  content: '';
  position: absolute;
  inset: 0;
  clip-path: var(--cut);
  background: #3abce7;
  z-index: -2;
}

.frame::after,
.guide::after {
  inset: 1px;
  background: #07162b;
  z-index: -1;
}

.scene {
  width: 100%;
  display: block;
  cursor: crosshair;
  touch-action: manipulation;
}

.cyan-glow {
  filter: drop-shadow(0 0 5px #2fd0ffc0);
}

.exhibit-group {
  cursor: pointer;
}

.exhibit-group:focus {
  outline: none;
}

.year {
  fill: #b6e4f6;
  font-size: 15px;
  font-weight: 600;
}

.exhibit-group:hover .year,
.active .year,
.seen .year {
  fill: #fff;
  filter: drop-shadow(0 0 4px var(--cyan));
}

.exhibit-group:hover .pedestal-light,
.active .pedestal-light {
  stroke: #b6fbff;
  filter: drop-shadow(0 0 5px var(--cyan));
}

.target {
  fill: #8be9ff29;
  stroke: var(--ice);
  stroke-dasharray: 3 3;
}

.waddling {
  animation: waddle 0.25s ease-in-out infinite alternate;
}

@keyframes waddle {
  to {
    transform: translateY(-2px) rotate(4deg);
  }
}

/* Animations des artefacts */
.active .ai-core,
.seen .ai-core,
.exhibit-group:hover .ai-core {
  filter: drop-shadow(0 0 8px #38bdf8);
}

.active .qubit-glow,
.seen .qubit-glow {
  fill: #fde04788;
  filter: drop-shadow(0 0 8px #fbbf24);
}

.active .nano-pill,
.seen .nano-pill {
  filter: drop-shadow(0 0 8px #34d399);
}

.active .plasma-ring,
.seen .plasma-ring {
  filter: drop-shadow(0 0 10px #e879f9);
}

.active .gov-eye,
.seen .gov-eye {
  fill: #a5f3fc;
  filter: drop-shadow(0 0 8px #38bdf8);
}

.active .mars-dome,
.seen .mars-dome {
  fill: #fb923c66;
  filter: drop-shadow(0 0 8px #fb923c);
}

.y2k-err {
  opacity: 0;
}

.active .y2k-ok,
.seen .y2k-ok {
  opacity: 0;
}

.active .y2k-err,
.seen .y2k-err {
  opacity: 1;
  filter: drop-shadow(0 0 6px #fb7185);
}

.guide {
  display: flex;
  gap: 12px;
  min-height: 92px;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  margin-top: 12px;
  padding: 14px 20px;
}

h2 {
  margin: 0 0 6px;
  font-size: clamp(1rem, 2vw, 1.35rem);
}

h2 span {
  margin-right: 0.4em;
}

.guide p {
  margin: 0;
  line-height: 1.5;
  color: #c6e6f4;
}

button {
  border: 1px solid var(--ice);
  border-radius: 0;
  background: #113850;
  color: #f0fcff;
  font: inherit;
  padding: 9px 13px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

button:hover,
button:focus-visible {
  background: #1a5270;
  outline: 2px solid var(--cyan);
  outline-offset: 2px;
}

kbd {
  margin-left: 0.3em;
  font: inherit;
  font-size: 0.75em;
  color: var(--ice);
}

.controls {
  margin: 12px 0 0;
  color: #b6d6e8;
  font-size: 0.85rem;
  text-align: center;
}

@media (max-width: 650px) {
  header {
    align-items: start;
    flex-direction: column;
  }

  .header-meta {
    align-items: flex-start;
  }

  h1 span:first-child {
    display: block;
    margin-bottom: 4px;
    font-size: 0.75em;
  }

  .separator {
    display: none;
  }

  .guide {
    flex-wrap: wrap;
    padding: 14px;
  }

  .year {
    font-size: 18px;
  }

}

@media (pointer: coarse) {
  .controls span,
  kbd {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .waddling {
    animation: none;
  }
}
</style>
