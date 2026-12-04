<script setup lang="ts">
import { salonNavigation, salons } from '~/utils/salons'
import { p2Exhibits as exhibits, exhibitArt, type VisitState } from '~/utils/visit'
import { PIO_SPEED, pioScale, spotInFrontOf, walkAroundPlinths, type PlinthSize } from '~/utils/pio'
import { useMascot } from '~/composables/useMascot'

const props = defineProps<{ tour?: VisitState }>()
const emit = defineEmits<{ inspect: [index: number], select: [index: number], discovered: [index: number] }>()
const focusExhibit = computed(() => props.tour ? exhibits[props.tour.index] : undefined)
const artId = (item: Exhibit) => exhibitArt('p2', exhibits.indexOf(item))

if (!props.tour) useHead({
  title: 'Salon 2014–2022 · Le monde en sept objets',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600&display=swap' },
  ],
})

const roomLinks = salonNavigation('p2')
const futureSalon = salons.find(salon => salon.wing === 'future' && salon.available)
const lastExhibit = exhibits.at(-1)



type Point = { x: number, y: number }
type Exhibit = typeof exhibits[number]
const position = ref<Point>({ x: 535, y: 426 })
const destination = ref<Point>()
const selected = shallowRef<Exhibit>()
const scene = ref<SVGSVGElement>()
const notice = shallowRef<Exhibit>()
const seen = ref<number[]>([])
const plays = reactive<Record<number, number>>({})
const windows = ref(0)
const creatureFound = ref(false)
const animations = ref(true)
const facing = ref(1)
const walking = ref(false)
// Taille de Pio dans ce salon : il grandit d'un salon à l'autre (voir utils/pio.ts).
const scale = pioScale('p2')
const PLINTH: PlinthSize = { rx: 49, ry: 15 }
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

function nearest(point: Point) {
  let exhibit: Exhibit | undefined
  let range = 62
  for (const item of exhibits) {
    const gap = distance(point, item)
    if (gap < range) {
      exhibit = item
      range = gap
    }
  }
  return exhibit
}

const nearby = shallowRef(nearest(position.value))
const current = computed(() => props.tour ? focusExhibit.value : walking.value || destination.value ? undefined : selected.value && distance(position.value, selected.value) < 90 ? selected.value : nearby.value)
const lookingForCreature = computed(() => current.value?.year === 2016 && !!plays[2016] && !creatureFound.value)

const directions: Record<string, Point> = {
  arrowleft: { x: -1, y: 0 }, q: { x: -1, y: 0 },
  arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
  arrowup: { x: 0, y: -1 }, z: { x: 0, y: -1 },
  arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
}
const held = new Set<string>()
let frame = 0
let previous = 0
let trip: { onArrival?: () => void } | undefined
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function floorPoint({ x, y }: Point): Point {
  const depth = clamp(y, 201, 446)
  const left = 213 - (depth - 195) * .53
  return { x: clamp(x, left + 13, left + 668), y: depth }
}

function place(point: Point) {
  const dx = point.x - position.value.x
  const moved = distance(point, position.value) > .001
  walking.value = moved
  if (!moved) return
  if (Math.abs(dx) > .1) facing.value = Math.sign(dx)
  position.value = point
  nearby.value = nearest(point)
}

function startFrame() {
  if (frame) return
  previous = performance.now()
  frame = requestAnimationFrame(tick)
}

function travel(point: Point, onArrival?: () => void) {
  held.clear()
  const target = floorPoint(point)
  if (!animations.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    clearMovement()
    place(target)
    walking.value = false
    onArrival?.()
    return
  }
  destination.value = target
  trip = { onArrival }
  startFrame()
}

function moveTo(event: MouseEvent) {
  if (notice.value) return
  const matrix = scene.value?.getScreenCTM()
  if (!matrix) return
  selected.value = undefined
  travel(new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()))
}

function select(item: Exhibit, onArrival?: () => void) {
  if (props.tour) {
    emit('select', exhibits.indexOf(item))
    return
  }
  selected.value = item
  travel(spotInFrontOf(item, exhibits, PLINTH, floorPoint), onArrival)
}

function tick(now: number) {
  frame = 0
  const elapsed = clamp(now - previous, 0, 40)
  previous = now
  const target = destination.value
  if (target && trip) {
    const before = position.value
    const left = distance(before, target)
    const stride = Math.min(elapsed * PIO_SPEED, left)
    if (left > .001) {
      place(walkAroundPlinths(before, (target.x - before.x) * stride / left, (target.y - before.y) * stride / left, exhibits, PLINTH, floorPoint))
    }
    // Arrivé, ou bloqué contre un socle : Pio s'arrête là.
    const arrived = distance(position.value, target) < .5
    const blocked = stride > .01 && distance(before, position.value) < .01
    if (arrived || blocked) {
      // Bloqué en chemin vers une œuvre : Pio la rejoint directement, comme en P3.
      if (blocked && selected.value) place(target)
      else if (blocked) mascot.bump()
      const onArrival = trip.onArrival
      destination.value = undefined
      trip = undefined
      onArrival?.()
    }
  } else {
    let dx = 0
    let dy = 0
    for (const key of held) {
      const direction = directions[key]!
      dx += direction.x
      dy += direction.y
    }
    const length = Math.hypot(dx, dy)
    if (length) {
      const step = elapsed * PIO_SPEED / length
      place(walkAroundPlinths(position.value, dx * step, dy * step, exhibits, PLINTH, floorPoint))
      if (!walking.value) mascot.bump()
    } else {
      walking.value = false
    }
  }
  if (destination.value || held.size) frame = requestAnimationFrame(tick)
  else walking.value = false
}

function discover(item: Exhibit) {
  if (seen.value.includes(item.year)) return
  seen.value.push(item.year)
  if (props.tour) emit('discovered', exhibits.indexOf(item))
}

function play(item: Exhibit) {
  if (item.year === 2020) windows.value = windows.value % 12 + 1
  if (item.year === 2016) creatureFound.value = false
  else discover(item)
  plays[item.year] = (plays[item.year] ?? 0) + 1
}

function runAction(item: Exhibit) {
  if (lookingForCreature.value) findCreature()
  else play(item)
}

function findCreature() {
  const item = exhibits[1]!
  if (!plays[item.year] || creatureFound.value) return
  creatureFound.value = true
  discover(item)
}

function readStory(item: Exhibit) {
  if (props.tour) {
    emit('inspect', exhibits.indexOf(item))
    return
  }
  clearMovement()
  discover(item)
  notice.value = item
}

function inspectFromObject(item: Exhibit, event: Event) {
  if (event.currentTarget instanceof SVGElement) {
    event.currentTarget.focus({ preventScroll: true })
  }
  if (!props.tour && event.type === 'click') select(item, () => readStory(item))
  else readStory(item)
}

function markSeen(index: number) {
  const item = exhibits[index]
  if (item) discover(item)
}

function replay(index: number) {
  const item = exhibits[index]
  if (item) play(item)
}

defineExpose({ markSeen, replay })

function clearMovement() {
  cancelAnimationFrame(frame)
  frame = 0
  held.clear()
  destination.value = undefined
  trip = undefined
  walking.value = false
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
  if (notice.value || event.altKey || event.ctrlKey || event.metaKey) return
  const key = event.key.toLowerCase()
  const activatesControl = event.target instanceof Element && event.target.closest('button, a, [role="button"]')
  if (!props.tour && !event.repeat && current.value && (key === 'e' || (key === 'enter' && !activatesControl))) {
    event.preventDefault()
    readStory(current.value)
  } else if (Object.hasOwn(directions, key)) {
    event.preventDefault()
    selected.value = undefined
    destination.value = undefined
    trip = undefined
    held.add(key)
    startFrame()
  }
}

watch(() => [props.tour?.active, props.tour?.reading], ([active, reading]) => {
  if (active === false || reading) clearMovement()
})

function keyUp(event: KeyboardEvent) {
  held.delete(event.key.toLowerCase())
  if (!held.size && !destination.value) clearMovement()
}

// Pio, la mascotte, suit la visite : objet proche, fiche ouverte, salle terminée.
const mascot = useMascot()
watch(nearby, item => mascot.near(item ? `${item.year} · ${item.title}` : undefined))
watch(notice, item => mascot.reading(!!item))
watch(() => seen.value.length, count => mascot.progress('p2', count, exhibits.length))

onMounted(() => {
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  window.addEventListener('blur', clearMovement)
})
onBeforeUnmount(() => {
  clearMovement()
  window.removeEventListener('keydown', keyDown)
  window.removeEventListener('keyup', keyUp)
  window.removeEventListener('blur', clearMovement)
})
</script>

<template>
  <component :is="tour ? 'section' : 'main'" class="stage" :class="{ embedded: tour }">
    <article class="salon" :class="{ 'no-motion': !animations }">
      <header v-if="!tour">
        <h1><span>Salon 2014–2022</span><span class="separator"> · </span>Le monde en sept objets</h1>
        <div class="header-meta">
          <p>{{ seen.length }} / 7 objets découverts</p>
          <nav class="room-links" aria-label="Navigation des salons">
            <NuxtLink v-if="roomLinks.previous" :to="roomLinks.previous.path" :prefetch="false">← Salon précédent</NuxtLink>
            <span v-else class="nav-placeholder" aria-hidden="true"></span>
            <NuxtLink to="/experience" :prefetch="false">Retour aux portes</NuxtLink>
            <NuxtLink v-if="futureSalon" :to="futureSalon.path" :prefetch="false">Vers le futur →</NuxtLink>
          </nav>
        </div>
      </header>

      <div class="frame">
        <svg ref="scene" class="scene" viewBox="45 28 880 450" aria-label="Salle du musée en trois quarts. Touchez le sol pour déplacer Pio." @click="moveTo">
          <defs>
            <linearGradient id="p2-wall" x2="0" y2="1">
              <stop stop-color="#13385c" /><stop offset="1" stop-color="#091d38" />
            </linearGradient>
            <linearGradient id="p2-floor" x2=".2" y2="1">
              <stop stop-color="#133754" /><stop offset="1" stop-color="#07152b" />
            </linearGradient>
            <linearGradient id="p2-sky" x2="0" y2="1">
              <stop stop-color="#030a18" />
              <stop offset=".7" stop-color="#0b2546" />
              <stop offset="1" stop-color="#134e6f" />
            </linearGradient>
            <linearGradient id="p2-ring" x2=".15" y2="1">
              <stop stop-color="#9d321a" /><stop offset=".55" stop-color="#ff7027" /><stop offset="1" stop-color="#ffe4a0" />
            </linearGradient>
            <radialGradient id="p2-earth" cx=".35" cy=".28" r=".78">
              <stop stop-color="#3184b4" /><stop offset="1" stop-color="#082042" />
            </radialGradient>
            <pattern id="p2-tiles" width="68" height="51" patternUnits="userSpaceOnUse">
              <path d="M68 0H0V51" fill="none" stroke="#5bbbdf" stroke-opacity=".22" />
            </pattern>
            <g id="p2-plinth">
              <path d="M-50 -14 -37 -30H51L40 -14V4L-50 13Z" fill="#102b46" stroke="#3b7796" />
              <path d="M-50 -14 -37 -30H51L40 -14Z" fill="#1e4863" stroke="#78cce6" />
              <path d="M40 -14 51 -30V-11L40 4Z" fill="#0b1c34" />
              <path d="M-42 -9H-27M20 -9H33" stroke="#58d8ff" />
            </g>
          </defs>

          <path d="M78 454 213 195H893L758 454Z" fill="url(#p2-floor)" stroke="#3989af" />
          <path d="M78 454H758L893 195V211L760 466H78Z" fill="#071125" stroke="#2d789b" />
          <path d="M78 454H758L893 195" fill="none" stroke="#68e0ff" stroke-width="2" class="cyan-glow" />
          <rect width="680" height="259" transform="matrix(1 0 -.5212 1 213 195)" fill="url(#p2-tiles)" />

          <path d="M213 195V45H893V195Z" fill="url(#p2-wall)" stroke="#4aa5ce" />
          <path d="M78 454V304L213 45V195Z" fill="#0b2643" stroke="#4aa5ce" />
          <g aria-hidden="true">
            <rect x="234" y="62" width="638" height="114" rx="4" fill="url(#p2-sky)" stroke="#55c7eb" stroke-width="1.5" />
            <clipPath id="p2-window-clip">
              <rect x="234" y="62" width="638" height="114" rx="4" />
            </clipPath>
            <g clip-path="url(#p2-window-clip)">
              <circle cx="806" cy="170" r="52" fill="url(#p2-earth)" />
              <path d="M764 148Q787 138 807 153T850 160" fill="none" stroke="#6ee7b7" stroke-width="5" stroke-linecap="round" opacity=".55" />
              <circle cx="290" cy="84" r="1.4" fill="#fff" />
              <circle cx="380" cy="96" r="1" fill="#8be9ff" />
              <circle cx="490" cy="78" r="1" fill="#fff" />
              <circle cx="615" cy="92" r="1.2" fill="#fde68a" />
              <circle cx="710" cy="80" r="1.5" fill="#fff" />
              <path d="M395 62V176M555 62V176M715 62V176" stroke="#38bdf8" stroke-opacity=".28" />
              <text x="862" y="77" text-anchor="end" font-size="8" fill="#7dd3fc" opacity=".75">ARCHIVES 2014–2022 · SALLE 02</text>
            </g>
          </g>

          <path d="M92 404V312L197 111V201Z" fill="none" stroke="#599ec0" opacity=".48" />
          <path d="M78 304 213 45H893M91 319 224 61H878" fill="none" stroke="#62deff" class="cyan-glow" />
          <path d="M97 373 191 194" stroke="#133b5e" stroke-width="8" />
          <path d="M111 350 145 285M153 268 187 203" stroke="#42a7cc" opacity=".7" />

          <g v-for="item in exhibits" :key="artId(item)"
            :transform="`translate(${item.x} ${item.y})`"
            :class="{ active: current?.year === item.year, seen: seen.includes(item.year), played: plays[item.year] }"
            class="exhibit" role="button" tabindex="0" :aria-label="`${item.year} · ${item.title}`"
            @click.stop="inspectFromObject(item, $event)"
            @keydown.enter.stop.prevent="inspectFromObject(item, $event)"
            @keydown.space.stop.prevent="inspectFromObject(item, $event)">
            <rect x="-55" :y="item.year === 2015 ? -125 : -115" width="110" height="130" fill="transparent" />
            <g v-if="item.year === 2016 && plays[2016]" class="hidden-creature" :class="{ found: creatureFound }" @click.stop="findCreature">
              <rect x="34" y="-59" width="47" height="47" fill="transparent" />
              <path d="M37 -39Q34 -54 41 -52L47 -43L53 -51Q63 -52 59 -39Q68 -24 51 -24Q37 -24 37 -39Z" fill="#bcfff0" />
              <circle cx="45" cy="-37" r="2" fill="#112940" /><circle cx="54" cy="-37" r="2" fill="#112940" />
              <path d="M46 -32Q51 -28 55 -32" fill="none" stroke="#112940" />
            </g>
            <ellipse cy="3" rx="59" ry="15" fill="#020b1d" opacity=".6" />
            <use href="#p2-plinth" />
            <path class="pedestal-light" d="M-46 -14H37" stroke="#4292ae" stroke-width="2" />

            <g :id="artId(item)" :class="{ played: plays[item.year] }">
            <g v-if="item.year === 2015" class="rocket-display">
              <ellipse cy="-24" rx="25" ry="5" fill="#0b2338" stroke="#73bad4" stroke-dasharray="4 2" />
              <g :key="plays[2015]" class="rocket">
              <path d="M-8 -31V-102Q-8 -113 0 -120Q8 -113 8 -102V-31Z" fill="#dbeaf3" stroke="#fff" />
              <path d="M1 -110V-34H8V-102Z" fill="#82a2b7" />
              <path class="landing-legs" d="M-8 -43 -23 -25H-17L-5 -32M8 -43 23 -25H17L5 -32" fill="#aac7d6" stroke="#e8fbff" />
              <path d="M-8 -94H8M-8 -54H8" stroke="#344b64" stroke-width="4" />
              <path d="M-5 -31H5L7 -25H-7Z" fill="#6ba6c1" />
              </g>
            </g>

            <g v-else-if="item.year === 2016">
              <rect x="-25" y="-109" width="50" height="83" rx="8" fill="#08182f" stroke="#8be9ff" stroke-width="2" />
              <rect x="-20" y="-101" width="40" height="66" rx="3" fill="#1e615f" />
              <path d="M-20 -87 20 -56M-20 -53 20 -83M-10 -101 7 -35" stroke="#69ad89" opacity=".7" />
              <g :key="plays[2016]" class="creature">
                <path d="M-12 -64Q-19 -80 -12 -83L-5 -73H5L12 -83Q19 -80 12 -64Q16 -54 0 -52Q-16 -54 -12 -64Z" fill="#bcfff0" />
                <circle cx="-5" cy="-64" r="2" fill="#112940" /><circle cx="5" cy="-64" r="2" fill="#112940" />
                <path d="M-3 -59Q0 -56 3 -59" fill="none" stroke="#112940" />
              </g>
              <path d="M-5 -30H5" stroke="#8be9ff" />
            </g>

            <g v-else-if="item.year === 2017">
              <rect x="-31" y="-111" width="62" height="87" rx="9" fill="#08182f" stroke="#a9eaff" stroke-width="2" />
              <rect x="-26" y="-106" width="52" height="77" rx="5" fill="#123d66" />
              <path d="M-11 -106H11V-101H-11Z" fill="#08182f" />
              <path d="M-17 -81V-90H-8M8 -90H17V-81M17 -70V-61H8M-8 -61H-17V-70" fill="none" stroke="#75eaff" />
              <g transform="translate(-6 -28) scale(1.2)"><PioMascot /></g>
              <g :key="plays[2017]">
                <path class="scan" d="M-20 -88H20" stroke="#acfff1" stroke-width="2" />
                <g transform="translate(0 -51)" stroke="#bafbf5" fill="none">
                  <rect x="-4" y="0" width="8" height="6" rx="1" />
                  <path class="shackle" d="M-3 0V-2a3 3 0 0 1 6 0V0" />
                </g>
                <text class="greeting" y="-34" font-size="7.5" text-anchor="middle" fill="#efffff">Bonjour, Pio !</text>
              </g>
            </g>

            <g v-else-if="item.year === 2019">
              <ellipse cy="-63" rx="63" ry="54" fill="none" stroke="#e78b52" stroke-opacity=".48" stroke-dasharray="3 7" />
              <g :key="plays[2019]">
                <circle v-for="dot in 8" :key="dot" class="observatory" cx="0" cy="-114" r="3"
                  :transform="`rotate(${(dot - 1) * 45} 0 -63)`"
                  :style="{ animationDelay: (dot - 1) * 55 + 'ms' }" />
                <g class="ring">
                  <circle cy="-63" r="38" fill="#080a18" />
              <circle class="black-hole" cy="-63" r="37" fill="none" stroke="url(#p2-ring)" stroke-width="9" />
              <path d="M-36 -60A37 37 0 0 0 35 -50" stroke="#fff0bc" stroke-width="3" fill="none" />
                </g>
              </g>
            </g>

            <g v-else-if="item.year === 2020 || item.year === 2021">
              <path v-if="item.year === 2020" d="M-61 -24H211" pointer-events="none" stroke="#66849c" stroke-width="8" />
              <path v-if="item.year === 2020" d="M-61 -24H211" pointer-events="none" stroke="#e6bb72" stroke-dasharray="9 7" />
              <g v-if="item.year === 2020">
                <g v-for="(height, index) in [46, 61, 43]" :key="index" :transform="`translate(${index * 29 - 42} -31)`">
                  <rect :y="-height" width="26" :height="height" fill="#274561" stroke="#79a1ba" />
                  <path :d="`M0 ${-height}l13 -9 13 9Z`" fill="#44647d" />
                  <rect v-for="pane in 4" :key="pane" class="window" :class="{ lit: windows >= index * 4 + pane }"
                    :x="5 + (pane - 1) % 2 * 10" :y="-height + 9 + Math.floor((pane - 1) / 2) * 16" width="6" height="9" />
                </g>
              </g>
              <g v-else>
                <path d="M-43 -31V-75L-30 -86H44V-31Z" fill="#24506d" stroke="#81bbd0" />
                <path d="M-46 -73H47L38 -64H-49Z" fill="#9ad7e6" />
                <text x="0" y="-76" font-size="8" fill="#eaffff" text-anchor="middle">VACCINATION</text>
                <path d="M-13 -32V-60H13V-32Z" fill="#ccffe9" />
                <g :key="plays[2021]" fill="#15344c" stroke="#77b5c8">
                  <path class="door left" d="M-13 -32V-60H0V-32Z" />
                  <path class="door right" d="M0 -32V-60H13V-32Z" />
                </g>
                <path d="M-33 -49H-21M-27 -55V-43" stroke="#a5ffde" stroke-width="3" />
              </g>
            </g>

            <g v-else>
              <circle class="earth" cy="-65" r="38" fill="url(#p2-earth)" stroke="#82ddff" />
              <ellipse cy="-65" rx="19" ry="38" fill="none" stroke="#7ee3ec" opacity=".5" />
              <path d="M-34 -80Q0 -66 34 -80M-34 -51Q0 -65 34 -51M-38 -65H38" stroke="#7ee3ec" opacity=".5" fill="none" />
              <path d="M-31 -81 -20 -84 -14 -76 -4 -73 -9 -63 -20 -62 -22 -54 -31 -66ZM-14 -59 -3 -59 5 -51 1 -40 -8 -34 -12 -47ZM5 -84 19 -91 32 -80 29 -69 17 -71 13 -59 6 -51 -1 -63 6 -70Z" fill="#65c7ae" />
              <g :key="plays[2022]">
              <g class="earth-lights" fill="#f3ffc1">
                <circle cx="-23" cy="-76" r="2" /><circle cx="-14" cy="-67" r="2" /><circle cx="-6" cy="-51" r="2" />
                <circle cx="9" cy="-79" r="2" /><circle cx="13" cy="-73" r="2" /><circle cx="23" cy="-78" r="2" />
                <circle v-for="dot in 20" :key="dot" :cx="(dot % 5 - 2) * 9 + dot % 3" :cy="-81 + Math.floor(dot / 5) * 10 + dot % 4" r="1.3" />
              </g>
              </g>
            </g>

            </g>
            <text v-if="item.year === 2022" class="population" y="-113" text-anchor="middle">8 000 000 000</text>
            <text class="year" x="-4" y="2" text-anchor="middle">{{ item.year }}</text>
          </g>

          <circle v-if="destination" :cx="destination.x" :cy="destination.y" r="8" class="target" />
          <g class="pio" pointer-events="none" :transform="`translate(${position.x} ${position.y})`">
            <ellipse :rx="15 * scale" :ry="4.5 * scale" fill="#020b1d" opacity=".8" />
            <g :transform="`scale(${(tour?.scale ?? scale) * facing} ${tour?.scale ?? scale})`">
              <g :class="{ waddling: walking }">
                <PioMascot />
              </g>
            </g>
          </g>
        </svg>
      </div>

      <section v-if="!tour || current" class="guide" aria-label="Objet à explorer">
        <div aria-live="polite">
          <template v-if="current">
            <h2 v-if="!tour"><span>{{ current.year }}</span> {{ current.title }}</h2>
            <p v-if="!tour">{{ current.question }}</p>
            <p v-if="current.year === 2016 && creatureFound">Créature découverte !</p>
            <p v-if="current.year === 2017 && plays[2017]" :key="plays[2017]" class="face-message">Bonjour, Pio !</p>
            <p v-if="current.year === 2020 && windows">{{ windows }} / 12 fenêtres allumées</p>
            <div v-if="current.year === 2022 && plays[2022]" :key="plays[2022]" class="earth-message">
              <strong>8 000 000 000</strong>
              <p>Et toi, tu fais partie de cette histoire.</p>
            </div>
          </template>
          <p v-else>Approchez Pio d’un objet ou choisissez une année.</p>
        </div>
        <div v-if="current" class="actions">
          <button type="button" @click="runAction(current)">{{ lookingForCreature ? 'Découvrir la créature' : current.action }}</button>
          <button v-if="!tour" type="button" @click="readStory(current)">Lire l’histoire <kbd>E</kbd></button>
        </div>
      </section>
      <nav class="years" aria-label="Aller à un objet par année">
        <button v-for="item in exhibits" :key="item.year" type="button"
          :aria-label="`${item.year} · ${item.title}`" :aria-pressed="current?.year === item.year"
          @click="select(item)">{{ item.year }}</button>
      </nav>
      <footer class="controls">
        <p><span>Flèches ou ZQSD pour marcher · </span>Cliquez sur un objet pour ouvrir sa fiche ou sur le sol pour déplacer le pingouin.</p>
        <label><input v-model="animations" type="checkbox"> Animations</label>
      </footer>

      <VisitNotice v-if="!tour && notice" :event="notice" :art-id="artId(notice)"
        :can-previous="exhibits.indexOf(notice) > 0" :can-next="exhibits.indexOf(notice) < exhibits.length - 1"
        :motion="animations" @close="notice = undefined" @replay="play(notice)"
        @step="delta => readStory(exhibits[exhibits.indexOf(notice!) + delta]!)">
        <p v-if="notice === lastExhibit && futureSalon">
          <NuxtLink class="continue-link" :to="futureSalon.path" :prefetch="false">Continuer vers le futur →</NuxtLink>
        </p>
      </VisitNotice>
    </article>
  </component>
</template>

<style scoped>
.stage {
  --night: #020b1d;
  --cyan: #2fd0ff;
  --ice: #8be9ff;
  --text-main: #e8fbff;
  --text-body: #c6e6f4;
  --text-muted: #b6d6e8;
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
:global(body:has(.salon)) { margin: 0; background: #020b1d; }
.salon { width: min(100%, 1060px); }
header { display: flex; justify-content: space-between; align-items: end; gap: 12px; margin: 0 0 16px; }
h1 { margin: 0; font-size: clamp(1.45rem, 3.2vw, 2.45rem); line-height: 1.12; text-shadow: 0 0 18px #2fd0ff65; }
h1 span, header p, h2 span { color: var(--ice); }
.header-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
header p { margin: 0; white-space: nowrap; font-size: .85rem; }
.room-links { display: flex; flex-wrap: wrap; gap: 8px; }
.room-links a { padding: 2px 8px; border: 1px solid #3abce766; color: var(--ice); background: #07162b; font-size: .78rem; text-decoration: none; }
.room-links a:hover, .room-links a:focus-visible { border-color: var(--cyan); background: #113850; }
.frame, .guide { position: relative; isolation: isolate; filter: drop-shadow(0 0 12px #2fd0ff4d); }
.frame::before, .frame::after, .guide::before, .guide::after {
  content: '';
  position: absolute;
  inset: 0;
  clip-path: var(--cut);
  background: #3abce7;
  z-index: -2;
}
.frame::after, .guide::after { inset: 1px; background: #07162b; z-index: -1; }
.scene { width: 100%; display: block; cursor: crosshair; touch-action: manipulation; }
.cyan-glow { filter: drop-shadow(0 0 5px #2fd0ffc0); }
.year { fill: #b6e4f6; font-size: 15px; font-weight: 600; }
.active .year, .seen .year { fill: #fff; filter: drop-shadow(0 0 4px var(--cyan)); }

.black-hole { filter: drop-shadow(0 0 12px #fb923c); }
.target { fill: #8be9ff29; stroke: var(--ice); stroke-dasharray: 3 3; }
.waddling { animation: waddle .25s ease-in-out infinite alternate; }
@keyframes waddle { to { transform: translateY(-2px) rotate(4deg); } }
.exhibit { cursor: pointer; }
.years { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; margin: 12px 0 0; }
.years button { padding: 8px 0; border-color: #3abce766; background: #07162b; color: var(--text-body); font-size: clamp(.72rem, 2.4vw, 1rem); }
.years button:hover { background: #113850; color: #f0fcff; border-color: var(--cyan); }
.years button[aria-pressed="true"] { background: #1a5270; color: #fff; border-color: var(--ice); }
.years button:focus-visible, .years button[aria-pressed="true"]:focus-visible { outline: 2px solid var(--ice); outline-offset: 3px; }
.scene > g:nth-of-type(1) .pedestal-light { stroke: #fb923c; }
.scene > g:nth-of-type(1) .landing-legs { fill: #fbbf24; stroke: #fbbf24; }
.scene > g:nth-of-type(1) .rocket-display > ellipse { stroke: #fb923c; }
.scene > g:nth-of-type(2) .pedestal-light { stroke: #6ee7b7; }
.scene > g:nth-of-type(2) rect:nth-of-type(2) { fill: #16866c; stroke: #6ee7b7; }
.scene > g:nth-of-type(2) .creature > path:first-child { fill: #6ee7b7; }
.scene > g:nth-of-type(3) .pedestal-light { stroke: #38bdf8; }
.scene > g:nth-of-type(3) rect { stroke: #38bdf8; }
.scene > g:nth-of-type(3) rect:nth-of-type(2) { fill: #164f83; }
.scene > g:nth-of-type(3) .scan { stroke: #8be9ff; }
.scene > g:nth-of-type(4) .pedestal-light { stroke: #fb923c; }
.scene > g:nth-of-type(4) .black-hole { stroke: #fb923c; }
.scene > g:nth-of-type(4) .ring > path { stroke: #fbbf24; }
.scene > g:nth-of-type(4) .black-hole ~ ellipse { stroke: #fb923c; opacity: .72; }
.scene > g:nth-of-type(4) .observatory { fill: #fb923c; }
.scene > g:nth-of-type(5) .pedestal-light { stroke: #818cf8; }
.scene > g:nth-of-type(5) > g > g > g > rect:first-of-type { fill: #424a9b; stroke: #818cf8; }
.scene > g:nth-of-type(5) > g > g > g > g > rect:not(.window) { fill: #34366f; stroke: #818cf8; }
.scene > g:nth-of-type(5) > g > g > g > g > path:first-of-type { fill: #424a9b; stroke: #a5b4fc; }
.scene > g:nth-of-type(5) .window.lit { fill: #fbbf24; }
.scene > g:nth-of-type(6) .pedestal-light { stroke: #6ee7b7; }
.scene > g:nth-of-type(6) > g > g > path:first-of-type { fill: #176b70; stroke: #6ee7b7; }
.scene > g:nth-of-type(6) > g > g > path:nth-of-type(2) { fill: #2fd0ff; }
.scene > g:nth-of-type(6) .door { fill: #6ee7b7; stroke: #2fd0ff; }
.scene > g:nth-of-type(7) .pedestal-light { stroke: #38bdf8; }
.scene > g:nth-of-type(7) .earth { stroke: #38bdf8; }
.scene > g:nth-of-type(7) > g > g > path:nth-of-type(2) { fill: #6ee7b7; }
.scene > g:nth-of-type(7) .earth-lights { fill: #fbbf24; }
.scene > .active .pedestal-light { stroke: #b6fbff; stroke-width: 3; filter: drop-shadow(0 0 5px var(--cyan)); }
.scene > g:nth-of-type(1):not(.active) .year { fill: #fb923c; }
.scene > g:nth-of-type(2):not(.active) .year { fill: #6ee7b7; }
.scene > g:nth-of-type(3):not(.active) .year { fill: #38bdf8; }
.scene > g:nth-of-type(4):not(.active) .year { fill: #fb923c; }
.scene > g:nth-of-type(5):not(.active) .year { fill: #a5b4fc; }
.scene > g:nth-of-type(6):not(.active) .year { fill: #6ee7b7; }
.scene > g:nth-of-type(7):not(.active) .year { fill: #38bdf8; }
.creature, .greeting, .scan, .ring, .population { opacity: 0; }
.rocket { transform: translateY(-17px); }
.landing-legs { transform: scaleX(.24); }
.played .rocket { transform: none; animation: landing .65s ease-out both; }
.played .landing-legs { transform: none; animation: legs .24s .31s both; }
@keyframes landing { from { transform: translateY(-50px); } }
@keyframes legs { from { transform: scaleX(.24); } }
.played .creature { opacity: 1; animation: peek .35s ease-out both; }
.hidden-creature { cursor: pointer; }
.hidden-creature.found { filter: drop-shadow(0 0 6px #6ee7b7); }
@keyframes peek { from { transform: translate(-13px, 10px); opacity: 0; } }
.played .scan { opacity: 1; animation: scan .58s both; }
.played .greeting { opacity: 1; animation: reveal .25s .3s both; }
.face-message { animation: reveal .3s both; }
@keyframes reveal { from { opacity: 0; } }
@keyframes scan {
  0% { transform: translateY(-24px); opacity: 0; }
  20%, 80% { opacity: 1; }
  100% { transform: translateY(28px); opacity: 0; }
}
.observatory { fill: #375875; }
.played .observatory { fill: #abf7ff; animation: observatory .18s both; }
@keyframes observatory { from { fill: #375875; } }
.played .ring { opacity: 1; animation: reveal .35s .44s both; }
.window { fill: #183044; transition: fill .2s; }
.window.lit { fill: #ffd887; }
.played .door.left { transform: translateX(-11px); animation: open-door .45s both; }
.played .door.right { transform: translateX(11px); animation: open-door .45s both; }
@keyframes open-door { from { transform: none; } }
.earth-lights { opacity: var(--earth-lights, .16); }
.played .earth-lights { opacity: 1; animation: reveal .3s both; }
.played .earth { filter: drop-shadow(0 0 7px #38bdf8); }
.population { font-size: 15px; fill: #d7fbff; }
.played .population, .earth-message strong { opacity: 1; animation: reveal .25s .25s both; }
.earth-message p { animation: reveal .25s .65s both; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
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
h2 { margin: 0 0 6px; font-size: clamp(1rem, 2vw, 1.35rem); }
h2 span { margin-right: .4em; }
.guide p { margin: 0; line-height: 1.5; color: var(--text-body); }
button, .continue-link {
  border: 1px solid var(--ice);
  border-radius: 0;
  background: #113850;
  color: #f0fcff;
  font: inherit;
  padding: 9px 13px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .18s ease, border-color .18s ease;
}
button:hover, .continue-link:hover { background: #1a5270; }
button:focus-visible, .continue-link:focus-visible { outline: 2px solid var(--cyan); outline-offset: 3px; }
.continue-link { display: inline-block; font-size: .88rem; text-decoration: none; }
kbd { margin-left: .3em; font: inherit; font-size: .75em; color: var(--ice); }
.controls { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin: 12px 0 0; color: var(--text-muted); font-size: .85rem; }
.controls p { margin: 0; }
.controls label { display: inline-flex; gap: 5px; align-items: center; cursor: pointer; }
.controls input { accent-color: var(--cyan); }
.no-motion *, .no-motion *::before, .no-motion *::after { animation: none !important; transition: none !important; }
@media (max-width: 650px) {
  header { align-items: start; flex-direction: column; }
  .header-meta { align-items: start; }
  h1 span:first-child { display: block; margin-bottom: 4px; font-size: .75em; }
  .separator { display: none; }
  .guide { flex-wrap: wrap; padding: 14px; }
  .year { font-size: 18px; }
}
@media (pointer: coarse) { .controls span, kbd { display: none; } }
@media (prefers-reduced-motion: reduce) {
  .salon *, .salon *::before, .salon *::after { animation: none !important; transition: none !important; }
}
</style>
