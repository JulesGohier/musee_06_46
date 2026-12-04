<script setup lang="ts">
import { salonNavigation } from '~/utils/salons'
import { p1Exhibits as exhibits, exhibitArt, type VisitState } from '~/utils/visit'
import { PIO_SPEED, pioScale, spotInFrontOf, walkAroundPlinths, type PlinthSize } from '~/utils/pio'
import { useMascot } from '~/composables/useMascot'

const props = defineProps<{ tour?: VisitState }>()
const emit = defineEmits<{ inspect: [index: number], select: [index: number] }>()
const focusExhibit = computed(() => props.tour ? exhibits[props.tour.index] : undefined)
const artId = (item: Exhibit) => exhibitArt('p1', exhibits.indexOf(item))

const roomLinks = salonNavigation('p1')

if (!props.tour) useHead({
  title: 'Salon 2006–2014 · L’ère des ruptures',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600;700&display=swap' },
  ],
})



type Point = { x: number, y: number }
type Exhibit = typeof exhibits[number]

const position = ref<Point>({ x: 440, y: 432 })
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

// Taille de Pio dans ce salon : il grandit d'un salon à l'autre (voir utils/pio.ts).
// 48.7 = hauteur du dessin de Pio de ce salon quand scale = 1.
const scale = pioScale('p1', 48.7)
const PLINTH: PlinthSize = { rx: 44, ry: 14 }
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
watch(() => seen.value.length, count => mascot.progress('p1', count, exhibits.length))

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
        <h1><span>Salon 2006–2014</span><span class="separator"> · </span>L’ère des ruptures</h1>
        <div class="header-meta">
          <p>{{ seen.length }} / 8 événements explorés</p>
          <nav class="room-links" aria-label="Navigation des salons">
            <span class="nav-placeholder" aria-hidden="true"></span>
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
          aria-label="Salon 2006-2014 en trois quarts. Touchez le sol pour déplacer le pingouin ou cliquez sur un objet."
          @click="moveTo"
        >
          <defs>
            <linearGradient id="p1-wall" x2="0" y2="1">
              <stop stop-color="#13385c" />
              <stop offset="1" stop-color="#091d38" />
            </linearGradient>
            <linearGradient id="p1-floor" x2=".2" y2="1">
              <stop stop-color="#133754" />
              <stop offset="1" stop-color="#07152b" />
            </linearGradient>
            <linearGradient id="p1-sky" x2="0" y2="1">
              <stop stop-color="#030a18" />
              <stop offset=".7" stop-color="#0b2546" />
              <stop offset="1" stop-color="#134e6f" />
            </linearGradient>
            <radialGradient id="p1-milky-way">
              <stop stop-color="#e0f2fe" stop-opacity=".22" />
              <stop offset=".6" stop-color="#93c5fd" stop-opacity=".08" />
              <stop offset="1" stop-color="#93c5fd" stop-opacity="0" />
            </radialGradient>
            <pattern id="p1-tiles" width="68" height="51" patternUnits="userSpaceOnUse">
              <path d="M68 0H0V51" fill="none" stroke="#5bbbdf" stroke-opacity=".22" />
            </pattern>
            <g id="p1-plinth">
              <path d="M-46 -14 -34 -29H47L37 -14V4L-46 13Z" fill="#102b46" stroke="#3b7796" />
              <path d="M-46 -14 -34 -29H47L37 -14Z" fill="#1e4863" stroke="#78cce6" />
              <path d="M37 -14 47 -29V-11L37 4Z" fill="#0b1c34" />
              <path d="M-38 -9H-24M18 -9H30" stroke="#58d8ff" />
            </g>
          </defs>

          <!-- Sol du salon -->
          <path d="M78 454 213 195H893L758 454Z" fill="url(#p1-floor)" stroke="#3989af" />
          <path d="M78 454H758L893 195V211L760 466H78Z" fill="#071125" stroke="#2d789b" />
          <path d="M78 454H758L893 195" fill="none" stroke="#68e0ff" stroke-width="2" class="cyan-glow" />
          <rect width="680" height="259" transform="matrix(1 0 -.5212 1 213 195)" fill="url(#p1-tiles)" />

          <!-- Murs & Baie vitrée panoramique sur la Terre -->
          <path d="M213 195V45H893V195Z" fill="url(#p1-wall)" stroke="#4aa5ce" />
          <path d="M78 454V304L213 45V195Z" fill="#0b2643" stroke="#4aa5ce" />

          <g aria-hidden="true">
            <rect x="234" y="62" width="638" height="114" rx="4" fill="url(#p1-sky)" stroke="#55c7eb" stroke-width="1.5" />
            <clipPath id="p1-window-clip">
              <rect x="234" y="62" width="638" height="114" rx="4" />
            </clipPath>
            <g clip-path="url(#p1-window-clip)">
              <!-- Ciel étoilé : Voie lactée, étoiles et étoiles brillantes -->
              <ellipse cx="555" cy="114" rx="340" ry="24" transform="rotate(-7 555 114)" fill="url(#p1-milky-way)" />
              <g>
                <circle cx="574" cy="92" r="0.4" fill="#e0f2fe" opacity="0.39" />
                <circle cx="556" cy="111" r="0.5" fill="#e0f2fe" opacity="0.41" />
                <circle cx="522" cy="125" r="0.6" fill="#e0f2fe" opacity="0.42" />
                <circle cx="369" cy="142" r="0.7" fill="#e0f2fe" opacity="0.59" />
                <circle cx="795" cy="88" r="0.4" fill="#e0f2fe" opacity="0.47" />
                <circle cx="291" cy="130" r="0.5" fill="#e0f2fe" opacity="0.45" />
                <circle cx="493" cy="121" r="0.4" fill="#e0f2fe" opacity="0.75" />
                <circle cx="679" cy="109" r="0.4" fill="#e0f2fe" opacity="0.64" />
                <circle cx="754" cy="106" r="0.7" fill="#e0f2fe" opacity="0.48" />
                <circle cx="553" cy="120" r="0.5" fill="#e0f2fe" opacity="0.74" />
                <circle cx="572" cy="97" r="0.5" fill="#e0f2fe" opacity="0.40" />
                <circle cx="526" cy="134" r="0.4" fill="#e0f2fe" opacity="0.41" />
                <circle cx="369" cy="126" r="0.4" fill="#e0f2fe" opacity="0.56" />
                <circle cx="707" cy="96" r="0.6" fill="#e0f2fe" opacity="0.40" />
                <circle cx="320" cy="153" r="0.7" fill="#e0f2fe" opacity="0.39" />
                <circle cx="399" cy="146" r="0.6" fill="#e0f2fe" opacity="0.48" />
                <circle cx="744" cy="97" r="0.7" fill="#e0f2fe" opacity="0.53" />
                <circle cx="639" cy="116" r="0.6" fill="#e0f2fe" opacity="0.50" />
                <circle cx="562" cy="104" r="0.7" fill="#e0f2fe" opacity="0.41" />
                <circle cx="291" cy="147" r="0.5" fill="#e0f2fe" opacity="0.54" />
                <circle cx="314" cy="142" r="0.5" fill="#e0f2fe" opacity="0.58" />
                <circle cx="684" cy="93" r="0.5" fill="#e0f2fe" opacity="0.44" />
                <circle cx="375" cy="143" r="0.6" fill="#e0f2fe" opacity="0.71" />
                <circle cx="295" cy="136" r="0.7" fill="#e0f2fe" opacity="0.57" />
                <circle cx="334" cy="157" r="0.5" fill="#e0f2fe" opacity="0.63" />
                <circle cx="265" cy="151" r="0.7" fill="#e0f2fe" opacity="0.72" />
                <circle cx="678" cy="93" r="0.7" fill="#e0f2fe" opacity="0.48" />
                <circle cx="705" cy="102" r="0.4" fill="#e0f2fe" opacity="0.74" />
                <circle cx="573" cy="113" r="0.4" fill="#e0f2fe" opacity="0.58" />
                <circle cx="279" cy="149" r="0.4" fill="#e0f2fe" opacity="0.50" />
                <circle cx="580" cy="112" r="0.5" fill="#e0f2fe" opacity="0.66" />
                <circle cx="454" cy="131" r="0.4" fill="#e0f2fe" opacity="0.50" />
                <circle cx="323" cy="138" r="0.6" fill="#e0f2fe" opacity="0.36" />
                <circle cx="286" cy="150" r="0.4" fill="#e0f2fe" opacity="0.44" />
                <circle cx="322" cy="148" r="0.4" fill="#e0f2fe" opacity="0.51" />
                <circle cx="343" cy="143" r="0.5" fill="#e0f2fe" opacity="0.52" />
                <circle cx="274" cy="147" r="0.6" fill="#e0f2fe" opacity="0.66" />
                <circle cx="457" cy="124" r="0.5" fill="#e0f2fe" opacity="0.45" />
                <circle cx="418" cy="128" r="0.4" fill="#e0f2fe" opacity="0.71" />
                <circle cx="252" cy="147" r="0.6" fill="#e0f2fe" opacity="0.55" />
                <circle cx="647" cy="104" r="0.4" fill="#e0f2fe" opacity="0.60" />
                <circle cx="673" cy="86" r="0.5" fill="#e0f2fe" opacity="0.65" />
                <circle cx="731" cy="79" r="0.4" fill="#e0f2fe" opacity="0.43" />
                <circle cx="689" cy="90" r="0.7" fill="#e0f2fe" opacity="0.37" />
                <circle cx="557" cy="110" r="0.4" fill="#e0f2fe" opacity="0.66" />
                <circle cx="771" cy="102" r="0.5" fill="#e0f2fe" opacity="0.73" />
                <circle cx="626" cy="110" r="0.7" fill="#e0f2fe" opacity="0.50" />
                <circle cx="602" cy="105" r="0.5" fill="#e0f2fe" opacity="0.37" />
                <circle cx="633" cy="123" r="0.4" fill="#e0f2fe" opacity="0.36" />
                <circle cx="415" cy="132" r="0.5" fill="#e0f2fe" opacity="0.58" />
                <circle cx="519" cy="117" r="0.5" fill="#e0f2fe" opacity="0.48" />
                <circle cx="778" cy="86" r="0.6" fill="#e0f2fe" opacity="0.42" />
                <circle cx="513" cy="111" r="0.5" fill="#e0f2fe" opacity="0.51" />
                <circle cx="660" cy="89" r="0.7" fill="#e0f2fe" opacity="0.58" />
                <circle cx="293" cy="140" r="0.5" fill="#e0f2fe" opacity="0.55" />
                <circle cx="705" cy="93" r="0.4" fill="#e0f2fe" opacity="0.70" />
                <circle cx="630" cy="84" r="0.4" fill="#e0f2fe" opacity="0.61" />
                <circle cx="795" cy="84" r="0.6" fill="#e0f2fe" opacity="0.54" />
                <circle cx="353" cy="140" r="0.4" fill="#e0f2fe" opacity="0.65" />
                <circle cx="372" cy="151" r="0.7" fill="#e0f2fe" opacity="0.66" />
                <circle cx="585" cy="108" r="0.4" fill="#e0f2fe" opacity="0.61" />
                <circle cx="395" cy="122" r="0.6" fill="#e0f2fe" opacity="0.47" />
                <circle cx="477" cy="127" r="0.6" fill="#e0f2fe" opacity="0.60" />
                <circle cx="732" cy="92" r="0.5" fill="#e0f2fe" opacity="0.35" />
                <circle cx="635" cy="94" r="0.5" fill="#e0f2fe" opacity="0.52" />
                <circle cx="726" cy="97" r="0.4" fill="#e0f2fe" opacity="0.73" />
                <circle cx="385" cy="135" r="0.6" fill="#e0f2fe" opacity="0.37" />
                <circle cx="564" cy="126" r="0.6" fill="#e0f2fe" opacity="0.58" />
                <circle cx="690" cy="105" r="0.4" fill="#e0f2fe" opacity="0.37" />
                <circle cx="750" cy="86" r="0.6" fill="#e0f2fe" opacity="0.55" />
              </g>
              <g>
                <circle cx="588" cy="73" r="1.1" fill="#8be9ff" opacity="0.78" />
                <circle cx="646" cy="88" r="0.5" fill="#fbcfe8" opacity="0.67" />
                <circle cx="482" cy="123" r="1.0" fill="#ffffff" opacity="0.65" />
                <circle cx="743" cy="84" r="0.8" fill="#fde68a" opacity="0.86" />
                <circle cx="633" cy="160" r="0.9" fill="#ffffff" opacity="0.72" class="twinkle" style="animation-delay: 1.9s" />
                <circle cx="486" cy="130" r="0.9" fill="#fde68a" opacity="0.72" />
                <circle cx="778" cy="131" r="1.9" fill="#ffffff" opacity="0.55" />
                <circle cx="859" cy="115" r="0.9" fill="#ffffff" opacity="0.68" class="twinkle" style="animation-delay: 3.0s" />
                <circle cx="599" cy="121" r="1.3" fill="#8be9ff" opacity="0.55" />
                <circle cx="330" cy="101" r="0.7" fill="#8be9ff" opacity="0.58" />
                <circle cx="804" cy="162" r="1.3" fill="#fbcfe8" opacity="0.50" />
                <circle cx="320" cy="157" r="0.9" fill="#8be9ff" opacity="0.63" />
                <circle cx="707" cy="107" r="0.5" fill="#fde68a" opacity="0.72" />
                <circle cx="568" cy="151" r="1.2" fill="#ffffff" opacity="0.87" />
                <circle cx="448" cy="99" r="0.8" fill="#ffffff" opacity="0.47" />
                <circle cx="563" cy="77" r="1.7" fill="#8be9ff" opacity="0.62" class="twinkle" style="animation-delay: 2.5s" />
                <circle cx="696" cy="133" r="0.6" fill="#ffffff" opacity="0.91" />
                <circle cx="723" cy="107" r="0.9" fill="#ffffff" opacity="0.83" />
                <circle cx="360" cy="114" r="0.9" fill="#dbeafe" opacity="0.85" />
                <circle cx="570" cy="93" r="0.5" fill="#dbeafe" opacity="0.69" />
                <circle cx="679" cy="71" r="0.8" fill="#ffffff" opacity="0.55" />
                <circle cx="284" cy="139" r="0.5" fill="#fbcfe8" opacity="0.48" />
                <circle cx="395" cy="84" r="1.2" fill="#dbeafe" opacity="0.58" />
                <circle cx="849" cy="158" r="1.3" fill="#ffffff" opacity="0.46" />
                <circle cx="585" cy="159" r="0.7" fill="#fbcfe8" opacity="0.90" />
                <circle cx="279" cy="153" r="0.7" fill="#fde68a" opacity="0.81" />
                <circle cx="376" cy="137" r="0.8" fill="#fbcfe8" opacity="0.90" />
                <circle cx="489" cy="106" r="0.8" fill="#fde68a" opacity="0.47" />
                <circle cx="458" cy="153" r="0.9" fill="#fbcfe8" opacity="0.64" />
                <circle cx="695" cy="150" r="0.8" fill="#ffffff" opacity="0.93" class="twinkle" style="animation-delay: 1.6s" />
                <circle cx="855" cy="142" r="0.7" fill="#8be9ff" opacity="0.78" />
                <circle cx="440" cy="75" r="1.3" fill="#ffffff" opacity="0.88" />
                <circle cx="764" cy="83" r="1.1" fill="#ffffff" opacity="0.53" class="twinkle" style="animation-delay: 0.5s" />
                <circle cx="617" cy="167" r="0.8" fill="#dbeafe" opacity="0.69" />
                <circle cx="582" cy="167" r="0.5" fill="#ffffff" opacity="0.91" />
                <circle cx="698" cy="76" r="0.8" fill="#dbeafe" opacity="0.50" />
                <circle cx="347" cy="125" r="0.8" fill="#ffffff" opacity="0.56" />
                <circle cx="722" cy="147" r="0.8" fill="#ffffff" opacity="0.68" />
                <circle cx="415" cy="133" r="1.0" fill="#fde68a" opacity="0.68" />
                <circle cx="468" cy="71" r="1.3" fill="#dbeafe" opacity="0.83" />
                <circle cx="426" cy="73" r="0.6" fill="#ffffff" opacity="0.50" />
                <circle cx="430" cy="101" r="0.7" fill="#8be9ff" opacity="0.85" />
                <circle cx="583" cy="117" r="0.8" fill="#ffffff" opacity="0.86" />
                <circle cx="658" cy="109" r="1.2" fill="#8be9ff" opacity="0.83" />
                <circle cx="856" cy="89" r="1.1" fill="#ffffff" opacity="0.58" class="twinkle" style="animation-delay: 2.8s" />
                <circle cx="777" cy="103" r="0.5" fill="#ffffff" opacity="0.54" />
                <circle cx="254" cy="135" r="1.6" fill="#fde68a" opacity="0.45" />
                <circle cx="849" cy="100" r="0.7" fill="#fbcfe8" opacity="0.86" />
                <circle cx="809" cy="101" r="1.9" fill="#8be9ff" opacity="0.50" />
                <circle cx="464" cy="90" r="0.9" fill="#ffffff" opacity="0.77" />
                <circle cx="553" cy="69" r="0.5" fill="#8be9ff" opacity="0.48" class="twinkle" style="animation-delay: 1.2s" />
                <circle cx="326" cy="141" r="1.3" fill="#ffffff" opacity="0.64" />
                <circle cx="561" cy="141" r="0.8" fill="#ffffff" opacity="0.57" />
                <circle cx="790" cy="155" r="1.2" fill="#fbcfe8" opacity="0.79" />
                <circle cx="345" cy="81" r="0.7" fill="#dbeafe" opacity="0.76" />
                <circle cx="468" cy="71" r="0.6" fill="#dbeafe" opacity="0.56" />
                <circle cx="616" cy="123" r="0.5" fill="#8be9ff" opacity="0.83" />
                <circle cx="240" cy="79" r="0.7" fill="#ffffff" opacity="0.60" />
                <circle cx="338" cy="169" r="0.5" fill="#fde68a" opacity="0.76" />
                <circle cx="374" cy="172" r="0.5" fill="#8be9ff" opacity="0.48" />
                <circle cx="855" cy="156" r="1.9" fill="#fde68a" opacity="0.74" />
                <circle cx="464" cy="89" r="1.2" fill="#fbcfe8" opacity="0.72" />
                <circle cx="366" cy="90" r="0.5" fill="#ffffff" opacity="0.70" />
                <circle cx="607" cy="143" r="1.1" fill="#ffffff" opacity="0.61" />
                <circle cx="769" cy="107" r="2.0" fill="#fde68a" opacity="0.51" />
                <circle cx="340" cy="134" r="0.9" fill="#dbeafe" opacity="0.92" />
                <circle cx="349" cy="147" r="0.8" fill="#dbeafe" opacity="0.73" />
                <circle cx="614" cy="82" r="0.8" fill="#fde68a" opacity="0.49" />
                <circle cx="239" cy="127" r="0.6" fill="#dbeafe" opacity="0.68" />
                <circle cx="866" cy="86" r="1.9" fill="#8be9ff" opacity="0.51" />
                <circle cx="854" cy="132" r="0.7" fill="#dbeafe" opacity="0.79" class="twinkle" style="animation-delay: 0.6s" />
                <circle cx="300" cy="66" r="0.7" fill="#ffffff" opacity="0.67" class="twinkle" style="animation-delay: 1.4s" />
                <circle cx="540" cy="78" r="0.7" fill="#fde68a" opacity="0.90" />
                <circle cx="469" cy="100" r="0.8" fill="#ffffff" opacity="0.93" class="twinkle" style="animation-delay: 1.5s" />
                <circle cx="353" cy="141" r="1.3" fill="#dbeafe" opacity="0.54" />
                <circle cx="633" cy="66" r="1.3" fill="#fbcfe8" opacity="0.53" />
                <circle cx="385" cy="154" r="0.7" fill="#ffffff" opacity="0.59" />
                <circle cx="364" cy="96" r="0.9" fill="#ffffff" opacity="0.65" />
                <circle cx="572" cy="130" r="0.7" fill="#8be9ff" opacity="0.82" />
                <circle cx="671" cy="111" r="0.7" fill="#ffffff" opacity="0.70" />
                <circle cx="588" cy="93" r="0.7" fill="#dbeafe" opacity="0.91" />
                <circle cx="780" cy="127" r="0.7" fill="#fde68a" opacity="0.64" />
                <circle cx="626" cy="150" r="0.5" fill="#fbcfe8" opacity="0.76" />
                <circle cx="843" cy="114" r="0.8" fill="#ffffff" opacity="0.86" class="twinkle" style="animation-delay: 1.3s" />
                <circle cx="819" cy="120" r="0.9" fill="#dbeafe" opacity="0.46" />
                <circle cx="638" cy="139" r="0.7" fill="#fbcfe8" opacity="0.49" />
                <circle cx="700" cy="102" r="0.7" fill="#fde68a" opacity="0.47" />
                <circle cx="651" cy="95" r="0.7" fill="#ffffff" opacity="0.52" />
                <circle cx="582" cy="129" r="0.6" fill="#dbeafe" opacity="0.74" />
                <circle cx="359" cy="84" r="1.8" fill="#fbcfe8" opacity="0.93" />
                <circle cx="689" cy="137" r="0.8" fill="#dbeafe" opacity="0.85" />
                <circle cx="619" cy="128" r="0.6" fill="#fde68a" opacity="0.77" class="twinkle" style="animation-delay: 0.1s" />
                <circle cx="370" cy="115" r="0.7" fill="#fde68a" opacity="0.75" />
                <circle cx="475" cy="127" r="0.7" fill="#ffffff" opacity="0.71" class="twinkle" style="animation-delay: 2.0s" />
                <circle cx="663" cy="142" r="0.5" fill="#ffffff" opacity="0.65" />
                <circle cx="286" cy="104" r="1.2" fill="#dbeafe" opacity="0.82" />
                <circle cx="710" cy="113" r="1.2" fill="#fbcfe8" opacity="0.48" class="twinkle" style="animation-delay: 0.0s" />
                <circle cx="276" cy="127" r="0.7" fill="#8be9ff" opacity="0.71" />
                <circle cx="860" cy="170" r="1.7" fill="#ffffff" opacity="0.69" />
                <circle cx="418" cy="94" r="0.5" fill="#fbcfe8" opacity="0.67" />
                <circle cx="545" cy="69" r="1.2" fill="#8be9ff" opacity="0.46" />
                <circle cx="781" cy="157" r="0.8" fill="#fde68a" opacity="0.87" />
                <circle cx="660" cy="73" r="1.4" fill="#dbeafe" opacity="0.64" />
                <circle cx="379" cy="131" r="0.5" fill="#ffffff" opacity="0.56" />
                <circle cx="448" cy="79" r="0.5" fill="#fde68a" opacity="0.88" />
                <circle cx="479" cy="92" r="0.5" fill="#fde68a" opacity="0.84" />
                <circle cx="428" cy="147" r="0.6" fill="#fbcfe8" opacity="0.69" />
                <circle cx="559" cy="117" r="0.7" fill="#fbcfe8" opacity="0.60" />
                <circle cx="834" cy="160" r="0.9" fill="#ffffff" opacity="0.93" />
                <circle cx="847" cy="144" r="1.3" fill="#fbcfe8" opacity="0.82" />
              </g>
              <g>
                <path class="twinkle" style="animation-delay: 2.6s" d="M312 89.5L312.9 93.1L316.5 94L312.9 94.9L312 98.5L311.1 94.9L307.5 94L311.1 93.1Z" fill="#ffffff" />
                <path class="twinkle" style="animation-delay: 2.6s" d="M468 136.5L468.7 139.3L471.5 140L468.7 140.7L468 143.5L467.3 140.7L464.5 140L467.3 139.3Z" fill="#ffffff" />
                <path class="twinkle" style="animation-delay: 1.6s" d="M603 72L603.8 75.2L607 76L603.8 76.8L603 80L602.2 76.8L599 76L602.2 75.2Z" fill="#ffffff" />
                <path class="twinkle" style="animation-delay: 1.4s" d="M700 146.8L700.6 149.4L703.2 150L700.6 150.6L700 153.2L699.4 150.6L696.8 150L699.4 149.4Z" fill="#ffffff" />
                <path class="twinkle" style="animation-delay: 1.3s" d="M828 123L829.0 127.0L833 128L829.0 129.0L828 133L827.0 129.0L823 128L827.0 127.0Z" fill="#ffffff" />
              </g>
              <path d="M395 62V176M555 62V176M715 62V176" stroke="#38bdf8" stroke-opacity=".28" />
              <text x="862" y="77" text-anchor="end" font-size="8" fill="#7dd3fc" opacity=".75">ARCHIVES 2006–2014 · SALLE 01</text>
            </g>
          </g>

          <!-- Panneau mural gauche -->
          <path d="M92 404V312L197 111V201Z" fill="none" stroke="#599ec0" opacity=".48" />
          <path d="M78 304 213 45H893M91 319 224 61H878" fill="none" stroke="#62deff" class="cyan-glow" />
          <path d="M97 373 191 194" stroke="#133b5e" stroke-width="8" />
          <path d="M111 350 145 285M153 268 187 203" stroke="#42a7cc" opacity=".7" />

          <!-- Les 8 Socles Cliquables (2007 - 2014) -->
          <g
            v-for="item in exhibits"
            :key="artId(item)"
            :transform="`translate(${item.x} ${item.y})`"
            class="exhibit-group"
            :class="{ active: (tour ? focusExhibit === item : nearby === item || notice === item), seen: seen.includes(item.year) }"
            role="button"
            tabindex="0"
            :aria-label="`${item.year} : ${item.title}. Cliquer pour afficher l'événement.`"
            @click.stop="inspectFromObject(item, $event)"
            @keydown.enter.stop.prevent="inspectFromObject(item, $event)"
            @keydown.space.stop.prevent="inspectFromObject(item, $event)"
          >
            <ellipse cy="3" rx="54" ry="14" fill="#020b1d" opacity=".62" />
            <use href="#p1-plinth" />
            <path class="pedestal-light" d="M-42 -14H34" stroke="#4292ae" stroke-width="2" />

            <g :id="artId(item)" :class="{ active: notice === item }">
            <!-- 2007 : Premier iPhone -->
            <g v-if="item.id === 'iphone'">
              <rect x="-22" y="-106" width="44" height="78" rx="8" fill="#0f172a" stroke="#cbd5e1" stroke-width="2" />
              <rect x="-18" y="-98" width="36" height="58" rx="2" fill="#082f49" />
              <rect x="-13" y="-92" width="7" height="7" rx="1.5" fill="#34d399" />
              <rect x="-3.5" y="-92" width="7" height="7" rx="1.5" fill="#38bdf8" />
              <rect x="6" y="-92" width="7" height="7" rx="1.5" fill="#fbbf24" />
              <rect x="-13" y="-81" width="7" height="7" rx="1.5" fill="#f43f5e" />
              <rect x="-3.5" y="-81" width="7" height="7" rx="1.5" fill="#a855f7" />
              <rect x="6" y="-81" width="7" height="7" rx="1.5" fill="#fb923c" />
              <circle class="touch-ring" cx="0" cy="-60" r="7" fill="none" stroke="#7dd3fc" stroke-width="1.5" />
              <circle cx="0" cy="-34" r="3" fill="none" stroke="#94a3b8" stroke-width="1.2" />
            </g>

            <!-- 2008 : Crise financière mondiale (Lehman Brothers) -->
            <g v-else-if="item.id === 'crisis'">
              <rect x="-30" y="-102" width="60" height="58" rx="4" fill="#180a12" stroke="#f43f5e" stroke-width="1.8" />
              <path d="M-24 -54H24M-24 -72H24M-24 -90H24" stroke="#4c1d2f" stroke-width="1" />
              <polyline
                class="crash-line"
                points="-23,-88 -12,-84 -4,-91 5,-70 13,-74 23,-50"
                fill="none"
                stroke="#fb7185"
                stroke-width="2.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle class="crash-dot" cx="23" cy="-50" r="3.5" fill="#f43f5e" />
              <path d="M-10 -44L-14 -30H14L10 -44Z" fill="#334155" stroke="#fb7185" />
            </g>

            <!-- 2009 : Lancement du Bitcoin -->
            <g v-else-if="item.id === 'bitcoin'">
              <rect x="-24" y="-44" width="14" height="14" rx="2" fill="#78350f" stroke="#f59e0b" stroke-width="1.5" />
              <rect x="-7" y="-44" width="14" height="14" rx="2" fill="#92400e" stroke="#fbbf24" stroke-width="1.5" />
              <rect x="10" y="-44" width="14" height="14" rx="2" fill="#78350f" stroke="#f59e0b" stroke-width="1.5" />
              <line x1="-10" y1="-37" x2="-7" y2="-37" stroke="#fde047" stroke-width="1.5" />
              <line x1="7" y1="-37" x2="10" y2="-37" stroke="#fde047" stroke-width="1.5" />
              <circle class="btc-coin" cy="-76" r="22" fill="#d97706" stroke="#fde047" stroke-width="2.4" />
              <circle cy="-76" r="17" fill="none" stroke="#fef08a" stroke-width="1" stroke-dasharray="3 2" />
              <text y="-69" text-anchor="middle" fill="#fffbeb" font-size="20" font-weight="700">₿</text>
            </g>

            <!-- 2010 : Première cellule bactérienne synthétique -->
            <g v-else-if="item.id === 'synthia'">
              <ellipse cx="0" cy="-64" rx="26" ry="34" fill="#064e3b44" stroke="#34d399" stroke-width="2.4" />
              <ellipse cx="0" cy="-64" rx="20" ry="27" fill="none" stroke="#6ee7b7" stroke-width="1" stroke-dasharray="4 3" />
              <circle class="synth-genome" cx="0" cy="-64" r="11" fill="none" stroke="#2dd4bf" stroke-width="2.4" />
              <circle cx="-6" cy="-75" r="2.5" fill="#a7f3d0" />
              <circle cx="8" cy="-53" r="2.5" fill="#a7f3d0" />
              <path d="M-24 -46Q-33 -40 -28 -33M24 -46Q33 -40 28 -33" fill="none" stroke="#34d399" stroke-width="1.6" stroke-linecap="round" />
            </g>

            <!-- 2011 : Accident nucléaire de Fukushima -->
            <g v-else-if="item.id === 'fukushima'">
              <rect x="-24" y="-76" width="48" height="44" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.8" />
              <path d="M-24 -64H24M-24 -52H24" stroke="#475569" stroke-width="1.5" />
              <path d="M-34 -31L-26 -35L-18 -29L-10 -35L-2 -29L6 -35L14 -29L22 -35L34 -31" fill="none" stroke="#fb923c" stroke-width="2" />
              <circle class="fuku-alert" cy="-94" r="13" fill="#422006" stroke="#facc15" stroke-width="2" />
              <circle cy="-94" r="3" fill="#facc15" />
              <path d="M0 -94L-6 -102A10 10 0 0 1 6 -102ZM0 -94L9 -90A10 10 0 0 1 3 -85ZM0 -94L-3 -85A10 10 0 0 1 -9 -90Z" fill="#facc15" />
            </g>

            <!-- 2012 : Découverte du boson de Higgs au CERN -->
            <g v-else-if="item.id === 'higgs'">
              <circle cy="-66" r="31" fill="#1e1b4b66" stroke="#818cf8" stroke-width="2.2" />
              <circle cy="-66" r="21" fill="none" stroke="#a5b4fc" stroke-width="1.2" stroke-dasharray="3 3" />
              <path
                class="higgs-tracks"
                d="M-28 -66H28M0 -94V-38M-20 -86L20 -46M-20 -46L20 -86M-25 -78Q0 -66 25 -54"
                fill="none"
                stroke="#38bdf8"
                stroke-width="1.6"
              />
              <circle class="higgs-boson" cy="-66" r="6" fill="#f472b6" stroke="#fdf2f8" stroke-width="1.5" />
            </g>

            <!-- 2013 : Ciseaux génétiques CRISPR-Cas9 -->
            <g v-else-if="item.id === 'crispr'">
              <path d="M-12 -104C6 -94 6 -82 -12 -72C6 -62 6 -50 -12 -40" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />
              <path d="M12 -104C-6 -94 -6 -82 12 -72C-6 -62 -6 -50 12 -40" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-linecap="round" />
              <line x1="-7" y1="-94" x2="7" y2="-94" stroke="#7dd3fc" stroke-width="1.5" />
              <line x1="-7" y1="-50" x2="7" y2="-50" stroke="#7dd3fc" stroke-width="1.5" />
              <g class="crispr-scissors">
                <path d="M-24 -79L4 -70M-24 -65L4 -74" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" />
                <circle cx="-26" cy="-80" r="3.5" fill="none" stroke="#6ee7b7" stroke-width="1.8" />
                <circle cx="-26" cy="-64" r="3.5" fill="none" stroke="#6ee7b7" stroke-width="1.8" />
              </g>
            </g>

            <!-- 2014 : Atterrissage de Philae sur la comète Tchouri -->
            <g v-else>
              <path d="M-38 -32Q-15 -45 6 -39Q24 -44 38 -32L32 -25H-32Z" fill="#334155" stroke="#94a3b8" stroke-width="1.6" />
              <path d="M-10 -53L-19 -36M10 -53L19 -36M0 -51V-37" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round" />
              <rect x="-11" y="-68" width="22" height="15" rx="2" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1.6" />
              <rect x="-24" y="-65" width="12" height="8" rx="1" fill="#0284c7" stroke="#7dd3fc" stroke-width="1" />
              <rect x="12" y="-65" width="12" height="8" rx="1" fill="#0284c7" stroke="#7dd3fc" stroke-width="1" />
              <line x1="0" y1="-80" x2="0" y2="-68" stroke="#bae6fd" stroke-width="1.6" />
              <circle class="philae-signal" cx="0" cy="-82" r="2.8" fill="#38bdf8" />
            </g>

            </g>
            <text class="year" x="-4" y="2" text-anchor="middle">{{ item.year }}</text>
          </g>

          <!-- Cible de déplacement au sol -->
          <circle v-if="destination" :cx="destination.x" :cy="destination.y" r="8" class="target" />

          <!-- Nouveau Pingouin Couronné -->
          <g :transform="`translate(${position.x} ${position.y})`" style="pointer-events: none;">
            <ellipse :rx="15 * scale" :ry="4.5 * scale" fill="#020b1d" opacity=".8" />
            <g :transform="`scale(${(tour?.scale ?? scale) * facing} ${tour?.scale ?? scale})`">
              <g :class="{ waddling: walking }">
                <g transform="scale(0.031) translate(-1035 -1800)">
                  <path d="M959,233l4,1l17,38l6,13l9,22l11,25l13,29l7,17l-1,5l-4,5l8,3l43,9l43,8l51,10l61,12l9,2l13,13l7,8l22,24l9,10l7,8l27,30l10,11l7,8l12,14l12,13l7,9l6,36l15,93l1,7l3,3l22,8l26,9l20,8l5,4l7,8l11,11l11,14l7,8l-1,4l-12,5l-27,8l-31,11l-20,7l-19,6l-2,2l-16,56l-3,6l-10,11l-7,8l-22,24l-9,11l-9,10l-7,8l-12,14l-7,8l1,7l10,19l7,13l-1,35l-1,15l0,11l15,27l13,23l14,26l14,24l15,26l14,25l3,6l12,52l10,45l4,17l0,6l-4,1l-65-18l-4,1l-3,20l-12,95l-4,32l-15,27l-14,27l-12,22l-12,23l-9,17l-5,4l-41,17l-5,3l2,4l7,6l7,8l3,2l31,3l47,5l44,6l39,7l31,7l27,8l21,8l13,7l9,7l5,7l1,8l-4,8l-7,7l-15,9l-17,7l-26,8l-30,7l-38,7l-49,7l-35,4l-88,7l-64,2l-51,1l-81,0l-78-2l-55-3l-54-4l-54-6l-47-7l-38-7l-36-9l-24-8l-21-10l-10-9l-4-7l0-8l6-9l9-7l12-7l24-9l30-8l38-8l37-6l37-5l49-5l26-2l0-3l-25-11l-31-12l-30-11l-53-18l-42-15l-2-2l1-4l11-15l14-19l16-21l13-18l4-6l0-21l-5-86l-2-31l-2-1l-20,12l-19,12l-15,9l-23,14l-19,12l-9,5l-2-1l2-11l14-58l18-73l10-45l7-12l10-15l11-17l16-25l19-29l14-22l13-20l15-24l4-7l0-64l1-24l12-12l12-9l-9-19l-12-23l-12-22l-13-25l-12-22l-15-28l-17-32l-8-15l4-19l14-60l17-74l13-55l-1-5l-7-8l-7-10l-11-13l-10-13l-10-14l-13-16l-8-10l-11-14l-7-9l-4-6l-10-13l-9-11l-4-6l1-3l8,1l26,7l25,7l27,7l8,3l22,6l16,4l5,1l2-5l2-29l3-63l3-72l1-14l2-5l6,1l21,12l18,11l13,8l13,7l25,15l14,9l17,10l13,8l4-2l4-10l12-29l9-24l8-18l8-20Z" fill="#37777F" />
                  <path d="M758,1069l11,2l50,11l55,12l6,2l22,5l9,2l20,4l15,4l35,8l7,1l1,1l-1,8l-26,77l-26,78l-13,41l-13,40l-4,14l3,40l14,146l12,123l1,8l4-1l27-14l23-13l32-17l22-12l28-15l26-14l23-13l33-17l13-7l7,1l35,14l48,20l4,2l-1,6l-41,17l-5,3l2,4l7,6l7,8l3,2l31,3l47,5l44,6l39,7l31,7l27,8l21,8l13,7l9,7l5,7l1,8l-4,8l-7,7l-15,9l-17,7l-26,8l-30,7l-38,7l-49,7l-35,4l-88,7l-64,2l-51,1l-81,0l-78-2l-55-3l-54-4l-54-6l-47-7l-38-7l-36-9l-24-8l-21-10l-10-9l-4-7l0-8l6-9l9-7l12-7l24-9l30-8l38-8l37-6l37-5l49-5l26-2l0-3l-25-11l-31-12l-30-11l-53-18l-42-15l-2-2l1-4l11-15l14-19l16-21l13-18l4-6l0-21l-5-86l-2-31l-2-1l-20,12l-19,12l-15,9l-23,14l-19,12l-9,5l-2-1l2-11l14-58l18-73l10-45l7-12l10-15l11-17l16-25l19-29l14-22l13-20l15-24l5-5Z" fill="#37777F" />
                  <path d="M1287,1095l5,1l6,28l6,30l8,35l7,35l6,27l6,29l8,35l6,28l0,2l4,2l-3,2l-3,20l-12,95l-4,32l-15,27l-14,27l-12,22l-12,23l-9,17l-3,3l-2-1l1-4l-9-3l-43-18l-37-15l-5,0l-19,10l-29,15l-36,20l-34,18l-48,26l-29,16l-32,17l-4,1l-1-1l-8-80l-16-164l-6-69l1-7l10-33l18-55l14-43l31-93l10-29l4-1l70,5l31,2l38,2l3,3l1,2l-1,27l-7,131l-4,96l1,1l15,0l3-2l1-3l4-51l5-3l16-2l2,2l1,13l1,43l1,1l17,0l1-1l0-57l3-3l16-1l2,4l5,49l1,4l11-1l8-2l2-7l3-43l2-7l11,1l7,2l2,2l5,45l9,0l4-2l-1-24l-5-84l-2-45l-5-74l-2-28l0-14l2-3Z" fill="#C5DBE1" />
                  <path d="M782,958l11,4l37,10l22,6l7,2l34,9l7,2l5,2l21,5l8,3l21,5l7,2l25,7l16,5l82,4l10,0l-1-14l6-2l91-15l20-3l8,0l4,5l5,12l7,0l26-7l18-4l6-4l3-3l4,10l15,28l-1,35l-1,15l0,11l15,27l13,23l14,26l14,24l15,26l14,25l3,6l12,52l10,45l4,17l0,6l-4,1l-65-18l-5-3l-3-10l-7-33l-14-63l-6-31l-7-31l-13-63l-4-18l-7,1l-14,4l-1,2l0,14l6,85l2,33l2,45l5,84l0,8l-5,3l-7,0l-3-3l-5-43l-2-2l-11-2l-6,0l-2,19l-2,30l-2,7l-3,2l-11,2l-6,0l-2-5l-5-49l-1-3l-18,1l0,59l-2,2l-17,0l-2-2l-1-43l-1-13l-2-1l-15,2l-4,2l-4,51l-3,5l-2,1l-15,0l-2-4l5-113l7-129l0-10l-1-4l-53-3l-75-5l-17-1l-1-2l-20-4l-35-8l-13-3l-11-3l-25-5l-9-2l-6-2l-108-24l-5,1l0-67l1-24l12-12Z" fill="#B9A569" />
                  <path d="M1054,572l6,1l7,8l9,10l9,11l14,15l7,8l9,10l7,8l11,12l7,8l11,12l7,8l10,11l7,8l9,10l7,8l12,14l9,10l7,8l12,14l9,10l9,11l1,4l-14,14l-8,7l-8,8l-8,7l-12,11l-13,12l-16,15l-8,7l-15,14l-13,12l-17,16l-13,12l-20,18l-15,14l-8,7l-16,15l-12,11l-14,12l-16,16l-4-1l-6-16l-19-56l-18-53l-15-43l-21-61l-11-31l-12-36l-16-47l-6-17l1-4l12-6l36-16l38-18l33-15l30-14Z" fill="#9EBFC5" />
                  <path d="M843,1653l5,2l27,13l1,4l-9,10l-8,10l-9,10l-4,5l0,3l17,7l8,4l17,7l10,5l19,8l20,9l14,6l20,10l8,1l49-11l14-3l-2-5l-11-13l-9-11l-12-14l-8-10l-3-4l1-3l2-1l65-7l20-2l10,0l5,5l14,19l1,1l164,0l-2-4l-4-5l-42-42l2-1l31,3l47,5l44,6l39,7l31,7l27,8l21,8l13,7l9,7l5,7l1,8l-4,8l-7,7l-15,9l-17,7l-26,8l-30,7l-38,7l-49,7l-35,4l-88,7l-64,2l-51,1l-81,0l-78-2l-55-3l-54-4l-54-6l-47-7l-38-7l-36-9l-24-8l-21-10l-10-9l-4-7l0-8l6-9l9-7l12-7l24-9l30-8l38-8l37-6l37-5l49-5l26-2l0-3Z" fill="#92AFBE" />
                  <path d="M1228,431l6,0l8,7l7,7l7,8l22,24l9,10l7,8l27,30l10,11l7,8l12,14l12,13l7,9l6,36l15,93l1,7l3,3l22,8l26,9l20,8l5,4l7,8l11,11l11,14l7,8l-1,4l-12,5l-27,8l-31,11l-20,7l-19,6l-2,2l-16,56l-3,6l-5,5l-1-4l-22,9l-36,12l-55,19l-53,18l-43,15l-53,18l-37,13l-36,12l-21,8l-6,0l2-4l8-7l9-9l11-9l8-8l8-7l16-15l12-11l10-9l14-13l8-7l13-12l15-14l16-15l13-12l12-11l10-9l17-16l12-11l8-7l8-8l8-7l9-9l5,6l11,9l10,9l8,7l14,12l11,9l10,9l3,0l-10-8l-10-9l-11-9l-11-10l-11-9l-9-8l-5-4l-2-6l13-16l22-28l13-16l22-28l5-12l15-43l15-40l7-19l0-4l-105-3l-121-4l-68-2l-12-1l1-4l16-13l16-12l18-14l13-10l18-14l13-10l54-42l13-10l9-7l0-2Z" fill="#48919A" />
                  <path d="M884,1394l6,0l6,4l5,6l1,11l-2,2l2,2l0,3l2,0l1,5l-4,2l-8-1l2,4l5-1l2-1l5,4l3-4l13,135l12,123l1,8l4-1l27-14l23-13l32-17l22-12l28-15l26-14l23-13l33-17l13-7l7,1l35,14l48,20l4,2l-1,6l-41,17l-5,3l2,4l7,6l7,8l9,10l32,32l0,2l3,1l6,7l-1,3l-164,0l-8-10l-10-14l-2-1l-10,0l-67,7l-18,2l-2,1l2,5l8,9l8,10l12,14l13,16l1,5l-18,5l-31,7l-14,3l-8-1l-14-7l-16-7l-15-7l-25-11l-12-5l-11-5l-14-6l-11-5l-8-4l1-4l9-10l9-11l11-13l0-4l-6-2l-23-11l-12-5l-16-7l-31-12l-30-11l-53-18l-42-15l-2-2l1-4l11-15l14-19l16-21l13-18l4-6l0-21l-1-17l0-12l1,0l3,16l0,32l5-2l10-7l38-25l20-13l33-22l23-15Z" fill="#37777F" />
                  <path d="M991,1122l103,7l38,2l3,3l1,4l-4,1l-12,12l-7,8l-12,12l-7,8l-8,8l-7,8l-9,9l-7,8l-9,9l-7,8l-7,7l-7,8l-15,16l-7,8l-16,17l-12,13l-15,16l-14,15l-11,12l-8,8l-7,8l-16,17l-4,5l1,4l17,12l180,130l38,28l18,13l3,2l6,0l5-4l14-19l12-15l13-17l11-14l28-36l13-17l10-13l14-18l11-14l16-21l10-13l13-17l3,1l0,10l-13,103l-4,32l-15,27l-14,27l-12,22l-12,23l-9,17l-3,3l-2-1l1-4l-9-3l-43-18l-37-15l-5,0l-19,10l-29,15l-36,20l-34,18l-48,26l-29,16l-32,17l-4,1l-1-1l-8-80l-16-164l-6-69l1-7l10-33l18-55l14-43l31-93l10-29Z" fill="#94BCC2" />
                  <path d="M959,233l4,1l17,38l6,13l9,22l11,25l13,29l7,17l-1,5l-4,5l1,2l-10,2l-8,7l-15,10l-72,52l-17,12l-19,14l-13,8l-40,19l-10,5l-7,3l-26,13l-20,9l-17,9l-13,6l-2,5l-12-15l-8-11l-8-9l-10-13l-10-14l-13-16l-8-10l-11-14l-7-9l-4-6l-10-13l-9-11l-4-6l1-3l8,1l26,7l25,7l27,7l8,3l22,6l16,4l5,1l2-5l2-29l3-63l3-72l1-14l2-5l6,1l21,12l18,11l13,8l13,7l25,15l14,9l17,10l13,8l4-2l4-10l12-29l9-24l8-18l8-20Z" fill="#BAA66B" />
                  <path d="M758,1069l11,2l50,11l55,12l0,1l-5,1l-19,73l-23,91l-2,9l7-5l-2,4l-5,5l-4,1l-14,11l-15,12l-14,11l-16,13l-14,11l-11,9l-14,11l-8,7l-1,21l-1,0l-1-16l-2-1l-20,12l-19,12l-15,9l-23,14l-19,12l-9,5l-2-1l2-11l14-58l18-73l10-45l7-12l10-15l11-17l16-25l19-29l14-22l13-20l15-24l5-5Z" fill="#387880" />
                  <path d="M1054,572l4,1l-2,7l-4,30l-11,89l-17,137l-14,112l-8,69l2,0l0,2l-4-1l-6-16l-19-56l-18-53l-15-43l-21-61l-11-31l-12-36l-16-47l-6-17l1-4l12-6l36-16l38-18l33-15l30-14Z" fill="#79B0B7" />
                  <path d="M1055,571l17,0l68,2l121,4l105,3l1,5l-18,49l-11,30l-12,34l-10,12l-10,13l-14,17l-13,17l-14,17l-10,13l3,7l11,9l10,9l11,9l11,10l11,9l9,8l5,2l-1,2l-6-2l-12-11l-10-8l-14-12l-11-10l-11-9l-10-9l-9-11l-9-10l-9-11l-12-13l-9-11l-11-12l-7-8l-9-10l-7-8l-9-10l-7-8l-11-12l-7-8l-11-12l-7-8l-9-10l-7-8l-10-11l-7-8l-12-14l-12-13l0-2l-5-1Z" fill="#38787F" />
                  <path d="M782,958l11,4l37,10l22,6l7,2l34,9l7,2l5,2l21,5l8,3l21,5l7,2l25,7l16,5l3,5l7,7l7,8l7,7l7,8l24,26l9,10l11,12l14,15l7,8l6,2l12,1l0,1l-23,0l-103-7l-2,0l-1-2l-20-4l-35-8l-13-3l-11-3l-25-5l-9-2l-6-2l-108-24l-5,1l0-67l1-24l12-12Z" fill="#B9A56A" />
                  <path d="M870,493l3,0l1,7l0,154l-5,5l-20,12l-17,11l-26,16l-19,12l-25,16l-19,12l-22,14l-15,10l-17,9l-4,0l0-8l16-69l17-74l13-55l4-7l29-14l16-8l25-12l9-5l10-4l37-18Z" fill="#1F5864" />
                  <path d="M1250,789l5,5l28,24l11,10l14,11l12,11l5,1l7-3l37-12l21-7l1-1l5,0l-5,4l-16,56l-3,6l-5,5l-1-4l-22,9l-36,12l-55,19l-53,18l-43,15l-53,18l-37,13l-36,12l-21,8l-6,0l2-4l8-7l9-9l11-9l8-8l8-7l16-15l12-11l10-9l14-13l8-7l13-12l15-14l16-15l13-12l12-11l10-9l17-16l12-11l8-7l8-8l8-7l7-7Z" fill="#4B959D" />
                  <path d="M1167,1573l7,1l35,14l48,20l4,2l-1,6l-41,17l-5,3l2,4l7,6l7,8l9,10l32,32l0,2l3,1l6,7l-1,3l-164,0l-8-10l-10-14l-2-1l-10,0l-67,7l-18,2l-5,2l-1-1l-17,1l-34,3l-9,0l-4-2l0-4l4-1l1-3l1,8l4-1l27-14l23-13l32-17l22-12l28-15l26-14l23-13l33-17Z" fill="#387880" />
                  <path d="M822,1272l4,1l14,19l15,20l13,18l16,21l20,28l-1,4l-19,12l-72,48l-14,9l-23,15l-38,25l-13,9l-3-1l0-32l-3-16l-1-5l-3-52l0-36l11-10l13-10l17-14l17-13l13-11l13-10l15-12Z" fill="#1F5864" />
                  <path d="M1325,698l7,0l36,12l17,6l6,2l8,3l17,6l26,9l20,8l5,4l7,8l11,11l11,14l7,8l-1,4l-12,5l-27,8l-31,11l-20,7l-12,4l-9,1l-7,3l-36,12l-19,6l-6,0l-10-8l-10-9l-11-9l-11-10l-11-9l-9-8l-5-4l-2-6l13-16l22-28l13-16l22-28Z" fill="#B9A56A" />
                  <path d="M991,1122l103,7l38,2l3,3l1,4l-4,1l-12,12l-7,8l-12,12l-7,8l-8,8l-7,8l-9,9l-7,8l-9,9l-7,8l-7,7l-7,8l-15,16l-7,8l-16,17l-12,13l-15,16l-14,15l-11,12l-8,8l-7,8l-16,17l-4,5l1,4l17,12l7,10l-1,3l-4-1l-1-2l-9,1l-2,4l-3,3l0,7l-3,0l1,8l-2,2l-4-47l1-7l10-33l18-55l14-43l31-93l10-29Z" fill="#8FBAC0" />
                  <path d="M702,788l5,1l15,12l56,44l13,10l15,12l28,22l13,10l42,33l18,14l28,22l16,13l13,10l25,20l5,5l-7,0l-25-7l-7-2l-21-5l-8-3l-21-5l-5-2l-7-2l-34-9l-7-2l-59-16l-9-3l-4-4l-12-24l-12-22l-14-27l-12-22l-14-26l-12-22l-1-7l-3-10l0-2l3,0Z" fill="#205864" />
                  <path d="M1006,393l3,1l-5,5l-15,10l-72,52l-17,12l-19,14l-13,8l-40,19l-10,5l-7,3l-26,13l-20,9l-17,9l-13,6l-2,5l-12-15l-8-11l-8-9l-10-13l-10-14l-13-16l-8-10l-11-14l-7-9l-4-6l-10-13l-9-11l-4-6l1-3l8,1l26,7l25,7l27,7l8,3l22,6l16,4l2,1l0,2l10,2l66,19l41,12l8-1l11-8l13-9l8-6l15-11l17-12l12-9l16-11l14-10l18-13Z" fill="#B9A56B" />
                  <path d="M1301,1090l5,0l14,25l13,23l14,26l14,24l15,26l14,25l3,6l12,52l10,45l4,17l0,6l-4,1l-65-18l-5-3l-3-10l-7-33l-14-63l-6-31l-7-31l-13-63l-3-15l1-5Z" fill="#225B67" />
                  <path d="M1010,393l3,0l5,18l15,61l20,80l3,13l-1,5l-5-2l-24-15l-21-13l-20-12l-56-34l-25-14l-6-4l2-4l17-12l18-13l19-14l14-10l18-13l19-13Z" fill="#1F5864" />
                  <path d="M770,262l6,1l5,4l-4,1l-4-1l11,25l18,37l13,28l23,47l16,34l11,23l10,21l0,4l-7-1L764,455l-10-3l4-3l2-14l4-82l3-72l1-14Z" fill="#CDB67F" />
                  <path d="M869,1095l11,1l22,5l9,2l20,4l15,4l40,9l1,4l-8,7l-13,12l-8,7l-14,13l-8,7l-7,7l-8,7l-14,13l-8,7l-12,11l-10,9l-12,11l-20,18l-11,10l-7,6l-2,0l1-9l17-67l11-44l14-53Z" fill="#1F5864" />
                  <path d="M876,1671l6,0l52,26l23-1l29-3l8,0l5,5l9,10l8,10l12,14l13,16l1,5l-18,5l-31,7l-14,3l-8-1l-14-7l-16-7l-15-7l-25-11l-12-5l-11-5l-14-6l-11-5l-8-4l1-4l9-10l9-11l11-13Z" fill="#235D68" />
                  <path d="M1208,1636l4,1l11,9l7,8l9,10l32,32l0,2l3,1l6,7l-1,3l-164,0l-8-10l-10-14l1-4l21-9l17-7l12-5l32-13l13-5Z" fill="#235D68" />
                  <path d="M720,1503l3,1l21,32l9,14l24,36l9,13l10,15l14,19l2,5l-7,0l-31-12l-67-23l-37-13l-9-4l-1-4l12-16l14-19l16-21l12-17l5-3Z" fill="#245E69" />
                  <path d="M1256,790l244,0l0,4l-14,5l-29,9l-25,9l-20,7l-12,4l-9,1l-7,3l-36,12l-19,6l-6,0l-10-8l-10-9l-11-9l-11-10l-11-9l-9-8l-5-4Z" fill="#88743A" />
                  <path d="M1287,1095l5,1l6,28l6,30l8,35l7,35l6,27l6,29l8,35l5,25l-1,3l-10-13l-14-19l-14-18l-10-14l-12-17l-3-4l-3-1l-3-55l-6-85l0-14l2-3Z" fill="#90BAC0" />
                  <path d="M1167,1573l7,1l35,14l48,20l4,2l-1,6l-41,17l-5,3l-2,2l-4-1l-18,7l-12,5l-30,12l-12,5l-13,5l-13,6l-12,5l-1,2l-5-1l1-2l2,0l2-5l9-15l8-11l10-15l11-16l13-18l13-19l2-5Z" fill="#4A939C" />
                  <path d="M1003,1021l22,0l60,3l10,0l2-3l7,18l7,20l14,38l11,31l-2,3l-17,0l0-2l-12,0l-7-3l-14-15l-11-12l-14-15l-7-8l-24-26l-9-10l-16-17Z" fill="#A48F54" />
                  <path d="M1287,989l2,4l12,23l6,11l-1,35l-1,15l0,13l-11,4l-3,2l-7,1l-16,3l-3-3l-13-30l-15-36l-9-23l14-3l28-7l11-3l5-5Z" fill="#A49056" />
                  <path d="M1366,577l3,3l6,36l15,93l1,7l3,4l-9-3l-28-10l-25-8l-6-1l1-6l17-48l15-40l7-19Z" fill="#7AB0B7" />
                  <path d="M1167,1573l7,1l35,14l48,20l4,2l-1,6l-41,17l-5,3l-2,2l-4-1l-5,2l-9,0l-5-5l0-2l-7,0l-3-7l2,0l2-8l-3-2l0-2l-2,0l-3-4l-3-1l-1,2l2,0l0,2l-5,2l-6,1l3,2l0,2l-5,1l-1-4l-2,0l0-2l-4,1l1-3l2,0l3-3l1-3l2,0l1,6l7-1l-2-8l-2-1l0-2l2-1l-2-5l-4-5l1-3l0-10Z" fill="#4C969E" />
                  <path d="M829,1278l4,4l10,14l12,16l12,17l-4,1l0-3l-4-1l-3-4l0-2l-2,0l0-2l-3-1l1-4l-4,0l0-2l-3,0l-1,2l0-4l3,0l0-5l-5-1l0-3l-3-1l1-3l-10-2l2,12l0,11l-2,4l-6,0l-1,5l-4,1l0,2l3,0l1-2l7-1l0,3l-1,5l4-1l2,1l-1-5l2-3l1-5l5-1l6,2l0,2l-3,0l0,2l2,0l3,4l0,8l-2,0l1,4l-1,2l-2,0l0,2l-2,0l0,7l1-1l2-1l0,2l3-1l2,2l4,2l-2,0l2,5l1-2l2,0l0-2l3,0l1-4l4,2l-2,7l-2,4l-3,0l1,4l2,1l2,5l-11,0l-5-2l1-6l-2-3l0-7l-13,0l-2-1l-1,3l-8-2l-1,2l0-7l-3,0l0,2l2,0l-1,3l-3-1l-1,2l-2-5l-2,0l0-4l-2,0l-1,4l-6,2l-4,4l-5-1l-3-1l-3,1l-5-1l-4,0l-1-8l-2-1l-3-4l4,0l3-12l2,0l1-3l2,1l5-8l7-1l4-2l-1-5l-2,0l0-2l3-1l0,2l4,0l0-2l-2-2l3-2l2-4l2-7l6-1l1-6l1-1l11,0l0-4l-2-1Z" fill="#225C67" />
                  <path d="M1391,828l5,0l-5,4l-16,56l-3,6l-2,1l-2-5l-11-10l-11-9l-15-13l-6-5l1-3l43-14l21-7Z" fill="#7DB1B8" />
                  <path d="M620,1352l1,0l1,10l8,4l0,2l3,2l1,4l3,3l4,2l3,2l5,2l2,2l3,9l2,2l-23,14l-19,12l-9,5l-2-1l2-11l14-58Z" fill="#3E7C84" />
                  <path d="M1287,1095l5,1l6,28l0,7l-5,3l-6,1l-4,0l0-3l-3,2l-8,0l-2,1l-1-4l-1-14l0-14l2-3Z" fill="#94BCC2" />
                  <path d="M1283,819l8,6l14,12l11,9l4,4l6,3l15,13l11,9l12,11l6,5l0,5l-3,3l-1-4l-12,5l-3-1l-3-9l-1-2l1-2l-3-1l0-2l-3-3l-9-5l-4-5l-3-5l-5-5l-9-8l-7-11l-3-3l-11-3l-8-6Z" fill="#48919A" />
                  <path d="M1014,390l11,0l42,9l22,4l0,1l-18-1l-1,3l-7,3l-4,0l-2-3l-6-2l0,7l-8,2l-3-5l4-3l0-2l-3,0l-1-3l7-1l2,1l0-3l-8-1l0,3l-2,0l0,3l-5,1l-5-1l-3,2l1,7l6,1l5,4l-1,4l-5,2l-2-1l1,3l-2,2l0,5l-5,0l-4-8l-7-28l0-2l-2-1Z" fill="#3D7C83" />
                  <path d="M1122,1638l1,4l2,4l0,5l4,1l3,0l0,2l4,1l4,2l2,3l4,2l-10,4l-13,5l-13,6l-12,5l-1,2l-5-1l1-2l2,0l2-5l9-15l8-11Z" fill="#479099" />
                  <path d="M663,473l5,2l9,10l13,17l8,11l14,18l8,9l8,11l3,4l6-1l31-15l16-8l29-14l14-7l28-13l5-1l-1,3l-41,20l-7,3l-26,13l-20,9l-17,9l-13,6l-2,5l-12-15l-8-11l-8-9l-10-13l-10-14l-13-16l-8-10Z" fill="#B0AC84" />
                  <path d="M1379,1221l3,4l10,17l6,24l0,3l-4-1l-3,2l-5-2l-2,2l-5-1l2-3l-2-8l-8-1l-3-3l-1-2l0-9l1-1l5,0l1,8l1-5l-2-12l4-6l2-2Z" fill="#28616C" />
                  <path d="M886,1168l3,1l0,2l6,2l-3,4l-1,3l-1,1l-5,0l-2,8l2,1l-1,1l0,10l-8,4l7,1l3-1l4,1l0,2l3,1l-7,7l-1-3l0-2l-5,0l-3-2l-3-1l-3-2l0-2l-5,1l-1-3l-8-3l-2-1l0-2l6,1l3-3l3-2l2-2l-1-3l-2,0l0-2l3-1l2,2l1-5l2-1l1-7l5-2Z" fill="#225C67" />
                  <path d="M714,1359l5,2l4,5l1,4l8,1l0,2l2,0l0,2l-5,1l0-2l-2,0l0,2l-4,2l2,5l0,5l10-2l-2,4l-4,0l-3,11l0,7l-3,1l-4,0l-1,5l0,33l-1,0l-3-52Z" fill="#2D6670" />
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <!-- Barre d'information inférieure -->
      <section v-if="!tour" class="guide" aria-label="Événement sélectionné ou à proximité">
        <div aria-live="polite">
          <template v-if="nearby">
            <h2><span>{{ nearby.year }}</span> {{ nearby.title }}</h2>
            <p>{{ nearby.question }}</p>
          </template>
          <p v-else>Cliquez directement sur un objet du salon ou approchez le pingouin pour explorer les événements de 2007 à 2014.</p>
        </div>
        <button v-if="nearby" type="button" @click="explore">Lire l’histoire <kbd>E</kbd></button>
      </section>
      <p v-if="!tour" class="controls"><span>Flèches ou ZQSD pour marcher · </span>Cliquez sur un objet pour ouvrir sa fiche ou sur le sol pour déplacer le pingouin.</p>
      <VisitNotice v-if="notice" :event="notice" :art-id="artId(notice)"
        :can-previous="currentNoticeIndex > 0" :can-next="currentNoticeIndex < exhibits.length - 1"
        @close="closeNotice" @step="stepNotice">
        <template #details>
          <p><strong>{{ notice.badge }}</strong><br>{{ notice.metric }}</p>
        </template>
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
  font-size: 14px;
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

.active .touch-ring,
.seen .touch-ring,
.exhibit-group:hover .touch-ring {
  filter: drop-shadow(0 0 6px #38bdf8);
}

.active .crash-dot,
.seen .crash-dot {
  filter: drop-shadow(0 0 8px #f43f5e);
}

.active .btc-coin,
.seen .btc-coin,
.exhibit-group:hover .btc-coin {
  filter: drop-shadow(0 0 8px #fbbf24);
}

.active .synth-genome,
.seen .synth-genome {
  filter: drop-shadow(0 0 8px #2dd4bf);
}

.active .fuku-alert,
.seen .fuku-alert {
  filter: drop-shadow(0 0 8px #facc15);
}

.active .higgs-boson,
.seen .higgs-boson,
.exhibit-group:hover .higgs-boson {
  filter: drop-shadow(0 0 9px #f472b6);
}

.active .crispr-scissors,
.seen .crispr-scissors {
  filter: drop-shadow(0 0 7px #34d399);
}

.active .philae-signal,
.seen .philae-signal {
  filter: drop-shadow(0 0 8px #38bdf8);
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
    font-size: 17px;
  }

}

@media (pointer: coarse) {
  .controls span,
  kbd {
    display: none;
  }
}

.twinkle { animation: twinkle 2.8s ease-in-out infinite alternate; }
@keyframes twinkle { to { opacity: .2; } }
@media (prefers-reduced-motion: reduce) {
  .twinkle { animation: none; }
  .waddling {
    animation: none;
  }
}
</style>
