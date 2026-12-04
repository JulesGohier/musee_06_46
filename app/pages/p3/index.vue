<script setup lang="ts">
import { salonNavigation } from '~/utils/salons'

const roomLinks = salonNavigation('p3')

useHead({
  title: 'Salon 2022–2030 · le parck',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600;700&display=swap' },
  ],
})


const exhibits = [
  {
    id: 'population',
    year: 2022,
    date: 'NOVEMBRE 2022',
    x: 260,
    y: 228,
    badge: 'DÉMOGRAPHIE MONDIALE',
    metric: '8 milliards d’habitants',
    title: 'La population mondiale atteint 8 milliards',
    question: 'Comment la planète accueille-t-elle 8 milliards d’humains ?',
    note: 'En novembre 2022, la population mondiale franchit officiellement le seuil des 8 milliards d’habitants. Cette étape marque un tournant démographique majeur dans l’histoire de l’humanité.',
    impact: 'Urbanisation croissante, pression sur les ressources naturelles, besoins énergétiques et alimentaires plus importants et nouveaux défis pour les sociétés.',
  },
  {
    id: 'paris-2024',
    year: 2024,
    date: 'JUILLET – AOÛT 2024',
    x: 455,
    y: 228,
    badge: 'SPORT & CULTURE',
    metric: 'Jeux olympiques de Paris',
    title: 'Paris accueille les Jeux olympiques',
    question: 'Comment Paris transforme-t-elle la ville en capitale mondiale du sport ?',
    note: 'Du 26 juillet au 11 août 2024, Paris accueille les Jeux olympiques d’été. Les compétitions investissent des lieux emblématiques de la capitale et de ses environs, avec notamment des épreuves organisées dans des sites historiques.',
    impact: 'Un événement sportif international qui met en avant la France, son patrimoine, ses infrastructures et l’importance du sport dans la société.',
  },
  {
    id: 'artemis-ii',
    year: 2026,
    date: 'AVRIL 2026',
    x: 195,
    y: 385,
    badge: 'EXPLORATION SPATIALE',
    metric: 'Retour d’astronautes vers la Lune',
    title: 'Artemis II : retour vers l’environnement lunaire',
    question: 'Comment l’humanité prépare-t-elle son retour sur la Lune ?',
    note: 'La mission Artemis II est conçue pour envoyer quatre astronautes autour de la Lune à bord du vaisseau Orion. Cette mission habitée constitue une étape majeure du programme spatial Artemis et prépare les futures missions lunaires.',
    impact: 'Validation des systèmes nécessaires aux voyages habités dans l’espace lointain et préparation d’une présence humaine durable autour de la Lune.',
  },
  {
    id: 'gta-vi',
    year: 2026,
    date: 'NOVEMBRE 2026',
    x: 540,
    y: 338,
    badge: 'JEUX VIDÉO & TECHNOLOGIE',
    metric: '35,7 millions de joueurs quotidiens annoncés',
    title: 'GTA VI : un lancement historique',
    question: 'Comment un jeu vidéo peut-il devenir un phénomène culturel mondial ?',
    note: 'Grand Theft Auto VI marque une nouvelle étape dans l’industrie vidéoludique. Son lancement attire une attention mondiale et illustre l’évolution des mondes ouverts, de la narration interactive et des expériences multijoueurs. Le chiffre de 35,7 millions de joueurs quotidiens au quatrième jour est à considérer comme une donnée à vérifier, attribuée à Newzoo.',
    impact: 'Une industrie vidéoludique qui rivalise avec les plus grands secteurs du divertissement et influence la culture, les technologies graphiques et les usages numériques.',
  },
  {
    id: 'oslo-electric',
    year: 2028,
    date: '2028',
    x: 650,
    y: 228,
    badge: 'ÉCOLOGIE & MOBILITÉ',
    metric: 'Objectif de 99 % de transports électriques',
    title: 'Oslo accélère sa transition électrique',
    question: 'À quoi pourrait ressembler une ville presque entièrement électrique ?',
    note: 'Oslo, en Norvège, poursuit sa transformation vers une mobilité à faibles émissions. Les véhicules électriques, les transports publics électrifiés et les infrastructures de recharge occupent une place centrale dans cette transition. Le chiffre de 99 % doit être précisé selon le type de transport concerné.',
    impact: 'Réduction de la pollution atmosphérique et sonore, diminution des émissions locales et transformation des infrastructures urbaines.',
  },
  {
    id: 'canicule-marseille',
    year: 2029,
    date: 'JUILLET 2029',
    x: 350,
    y: 365,
    badge: 'CLIMAT & TEMPÉRATURE EXTRÊME',
    metric: '50 °C · Marseille, France',
    title: 'La plus forte canicule jamais enregistrée à Marseille',
    question: 'Comment une ville méditerranéenne survit-elle à une température de 50 °C ?',
    note: 'Dans ce scénario futuriste, Marseille subit une canicule historique avec une température atteignant 50 °C. Les infrastructures, les transports et les bâtiments sont mis à rude épreuve. Les habitants doivent s’adapter à une chaleur extrême.',
    impact: 'Transformation de l’urbanisme : végétalisation massive, bâtiments adaptés à la chaleur, refuges climatiques et nouvelles stratégies de gestion de l’eau.',
  },
  {
    id: 'china-moon',
    year: 2030,
    date: 'MARS 2030',
    x: 720,
    y: 362,
    badge: 'EXPLORATION LUNAIRE',
    metric: '2 astronautes et une équipe de robots',
    title: 'La Chine prépare une mission habitée sur la Lune',
    question: 'Comment les astronautes et les robots pourraient-ils collaborer sur la Lune ?',
    note: 'Ce scénario présente une mission lunaire chinoise prévue autour de 2030. Deux astronautes pourraient rejoindre la surface lunaire et travailler avec des robots chargés d’assister les opérations, d’explorer le terrain et de préparer de futures installations.',
    impact: 'Une nouvelle étape dans l’exploration spatiale internationale et dans le développement de technologies robotiques destinées à soutenir une présence humaine durable sur la Lune.',
  },
]


type Point = { x: number, y: number }
type Exhibit = typeof exhibits[number]

const position = ref<Point>({ x: 535, y: 426 })
const destination = ref<Point>()
const scene = ref<SVGSVGElement>()
const notice = ref<Exhibit>()
const seen = ref<number[]>([])
const facing = ref(1)
const walking = ref(false)
const y2k38Overflow = ref(false)
const rearExhibits = computed(() => exhibits.filter(item => position.value.y < item.y))
const frontExhibits = computed(() => exhibits.filter(item => position.value.y >= item.y))


const scale = computed(() => 1.5 + 0.085 * Math.max(0, ...seen.value.map(year => exhibits.findIndex(item => item.year === year) + 1)))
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

const PIO_RADIUS = 12

// Dimensions de collision des socles
const PLINTH_RADIUS_X = 49
const PLINTH_RADIUS_Y = 15

// Distance minimale entre Pio et les socles
const COLLISION_PADDING = 5

function collidesWithExhibit(point: Point): boolean {
  return exhibits.some((exhibit) => {
    const dx = point.x - exhibit.x
    const dy = point.y - exhibit.y

    const rx = PLINTH_RADIUS_X + PIO_RADIUS + COLLISION_PADDING
    const ry = PLINTH_RADIUS_Y + PIO_RADIUS + COLLISION_PADDING

    return (
      (dx * dx) / (rx * rx) +
      (dy * dy) / (ry * ry) < 1
    )
  })
}

function moveWithCollision(dx: number, dy: number) {
  // On teste séparément les deux axes pour
  // permettre à Pio de glisser le long des socles.
  const nextX = floorPoint({
    x: position.value.x + dx,
    y: position.value.y,
  })

  if (!collidesWithExhibit(nextX)) {
    position.value = nextX
  }

  const nextY = floorPoint({
    x: position.value.x,
    y: position.value.y + dy,
  })

  if (!collidesWithExhibit(nextY)) {
    position.value = nextY
  }
}
let frame = 0
let previous = 0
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
  destination.value = floorPoint(new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()))
}


function tick(now: number) {
  const step = Math.min(now - previous, 40) * 0.21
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
    const stride = target
      ? Math.min(step, length)
      : step

    const moveX = stride * dx / length
    const moveY = stride * dy / length

    const oldPosition = { ...position.value }

    moveWithCollision(moveX, moveY)

    // Si Pio est bloqué contre un socle,
    // on annule sa destination pour éviter
    // qu'il essaie continuellement de le traverser.
    if (
      target &&
      Math.hypot(
        position.value.x - oldPosition.x,
        position.value.y - oldPosition.y
      ) < 0.01
    ) {
      destination.value = undefined
    }

    if (Math.abs(dx) > 0.1) {
      facing.value = Math.sign(dx)
    }
  }

  if (target && length <= step) {
    destination.value = undefined
  }

  frame = requestAnimationFrame(tick)
}

function movePioToExhibit(exhibit: Exhibit) {
  // Pio se positionne devant le socle,
  // sans entrer dans sa zone de collision.
  const candidates: Point[] = [
    { x: exhibit.x, y: exhibit.y + 38 },
    { x: exhibit.x - 65, y: exhibit.y },
    { x: exhibit.x + 65, y: exhibit.y },
  ]

  const approach = candidates
    .map(floorPoint)
    .find(point => !collidesWithExhibit(point))

  if (approach) {
    const direction = approach.x - position.value.x
    if (Math.abs(direction) > 1) {
        facing.value = Math.sign(direction)
    }
    position.value = approach
  }
}

function openExhibit(exhibit: Exhibit) {
  notice.value = exhibit
  if (!seen.value.includes(exhibit.year)) seen.value.push(exhibit.year)
  clearMovement()
}

function closeNotice() {
  notice.value = undefined
}

function explore() {
  if (!nearby.value) return
  openExhibit(nearby.value)
}

function inspectFromClick(exhibit: Exhibit) {
  movePioToExhibit(exhibit)
  openExhibit(exhibit)
}

function stepNotice(delta: number) {
  if (currentNoticeIndex.value === -1) return
  const nextIndex = (currentNoticeIndex.value + delta + exhibits.length) % exhibits.length
  const nextExhibit = exhibits[nextIndex]!
  movePioToExhibit(nextExhibit)
  openExhibit(nextExhibit)
}

function clearMovement() {
  held.clear()
  destination.value = undefined
}

function keyDown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return

  if (notice.value) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeNotice()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      stepNotice(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      stepNotice(-1)
    }
    return
  }

  const key = event.key.toLowerCase()
  if (key === 'e' && !event.repeat && nearby.value) {
    event.preventDefault()
    explore()
  } else if (Object.hasOwn(directions, key)) {
    event.preventDefault()
    destination.value = undefined
    held.add(key)
  }
}

function keyUp(event: KeyboardEvent) {
  held.delete(event.key.toLowerCase())
}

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
  <main class="stage">
    <article class="salon">
      <header>
        <h1><span>Salon 2022–2030</span><span class="separator"> · </span></h1>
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
          aria-label="Bureau du futur en trois quarts. Touchez le sol pour déplacer Pio ou cliquez sur un objet."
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
            <radialGradient id="p4-mars-glow" cx=".4" cy=".35" r=".7">
              <stop stop-color="#ff9955" />
              <stop offset=".65" stop-color="#b93e18" />
              <stop offset="1" stop-color="#4e1608" />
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

          <!-- Baie vitrée panoramique sur la ville -->
            <g aria-hidden="true">
            <rect x="234" y="62" width="638" height="114" rx="4"
                fill="#172554" stroke="#55c7eb" stroke-width="1.5"/>

            <clipPath id="p4-window-clip">
                <rect x="234" y="62" width="638" height="114" rx="4"/>
            </clipPath>

                <g clip-path="url(#p4-window-clip)">

                    <!-- Ciel parisien au coucher du soleil -->
                    <rect x="234" y="62" width="638" height="114" fill="#172554"/>
                    <rect x="234" y="115" width="638" height="61" fill="#7c2d50" opacity=".45"/>

                    <!-- Soleil radiant -->
                    <circle cx="650" cy="105" r="48" fill="#fb923c" opacity=".15"/>
                    <circle cx="650" cy="105" r="34" fill="#f97316" opacity=".3"/>
                    <circle cx="650" cy="105" r="23" fill="#fbbf24"/>
                    <circle cx="650" cy="105" r="16" fill="#fff7c2"/>

                    <!-- Rayons -->
                    <g stroke="#fde68a" stroke-width="2" opacity=".8">
                    <path d="M650 65V55 M650 155V145"/>
                    <path d="M610 105H600 M700 105H690"/>
                    <path d="M622 77L614 69 M678 133L686 141"/>
                    <path d="M678 77L686 69 M622 133L614 141"/>
                    </g>

                    <!-- Nuages -->
                    <g fill="#fda4af" opacity=".25">
                    <path d="M250 94Q270 79 290 94Q310 83 327 96H250Z"/>
                    <path d="M730 82Q750 69 768 84Q785 74 802 88H730Z"/>
                    </g>

                    <!-- Skyline arrière -->
                    <g fill="#102746" stroke="#38bdf8" stroke-opacity=".4">
                    <path d="M234 176V125L255 114L276 125V176Z"/>
                    <path d="M280 176V99H310V176Z"/>
                    <path d="M315 176V119L334 108L353 119V176Z"/>
                    <path d="M720 176V116H750V176Z"/>
                    <path d="M755 176V94L780 81L805 94V176Z"/>
                    <path d="M810 176V120H840V176Z"/>
                    <path d="M845 176V105L862 95V176Z"/>
                    </g>

                    <!-- Tour Eiffel -->
                    <g stroke="#fbbf24" stroke-width="1.7" fill="none">
                    <path d="M370 176L386 127L402 176"/>
                    <path d="M376 146H396 M380 126H392 M383 110H389"/>
                    <path d="M386 101L378 176 M386 101L394 176"/>
                    <path d="M381 145L392 158 M380 158L392 145"/>
                    <path d="M386 101V88"/>
                    <path d="M379 176L386 165L394 176"/>
                    </g>
                    <circle cx="386" cy="88" r="2" fill="#fde68a"/>

                    <!-- Arc de Triomphe -->
                    <g>
                    <path d="M458 176V132Q458 115 478 115Q498 115 498 132V176Z"
                        fill="#d6a76c" stroke="#fde68a" stroke-width="1.5"/>
                    <path d="M472 176V139Q472 126 478 126Q484 126 484 139V176Z"
                        fill="#172554" stroke="#fbbf24"/>
                    <path d="M454 132H502V137H454Z" fill="#fbbf24"/>
                    <path d="M478 115V107" stroke="#fde68a" stroke-width="2"/>
                    </g>

                    <!-- Notre-Dame de Paris -->
                    <g stroke="#cbd5e1" stroke-width="1" fill="#334155">
                    <path d="M530 176V133H541V176Z"/>
                    <path d="M557 176V133H568V176Z"/>
                    <path d="M530 133L535 115L541 133Z"/>
                    <path d="M557 133L562 115L568 133Z"/>
                    <path d="M541 176V143Q548 130 557 143V176Z"/>
                    <path d="M548 143V176" fill="none" stroke="#fbbf24"/>
                    <circle cx="549" cy="136" r="5" fill="#fbbf24"/>
                    <path d="M535 115V103 M562 115V103" stroke="#fbbf24"/>
                    </g>

                    <!-- Pyramide du Louvre -->
                    <g>
                    <path d="M690 176L710 130L730 176Z"
                        fill="#67e8f9" fill-opacity=".25"
                        stroke="#7dd3fc" stroke-width="1.5"/>
                    <path d="M710 130V176 M700 153H720"
                        stroke="#bae6fd" stroke-width="1"/>
                    <path d="M690 176H730" stroke="#fbbf24" stroke-width="2"/>
                    </g>

                    <!-- Gratte-ciel futuristes centraux -->
                    <g fill="#0b2545" stroke="#38bdf8" stroke-width="1">
                    <path d="M325 176V78L348 65L371 78V176Z"/>
                    <path d="M407 176V105H438V176Z"/>
                    <path d="M510 176V100L530 89L550 100V176Z"/>
                    <path d="M580 176V93H610V176Z"/>
                    <path d="M755 176V110H780V176Z"/>
                    </g>

                    <!-- Grande tour futuriste -->
                    <path d="M615 176V83L635 57L655 83V176Z"
                    fill="#102c50" stroke="#7dd3fc" stroke-width="1.5"/>
                    <path d="M635 57V176" stroke="#fbbf24" stroke-width="1.5"/>

                    <!-- Fenêtres lumineuses -->
                    <g fill="#67e8f9" opacity=".9">
                    <path d="M334 91H340V98H334Z M352 91H358V98H352Z"/>
                    <path d="M334 111H340V118H334Z M352 111H358V118H352Z"/>
                    <path d="M518 110H525V117H518Z M535 110H542V117H535Z"/>
                    <path d="M518 130H525V137H518Z M535 130H542V137H535Z"/>
                    <path d="M588 106H595V113H588Z M601 106H608V113H601Z"/>
                    <path d="M588 126H595V133H588Z M601 126H608V133H601Z"/>
                    <path d="M765 122H772V129H765Z M765 142H772V149H765Z"/>
                    </g>

                    <!-- Reflets du soleil -->
                    <path d="M234 168H872V176H234Z"
                    fill="#f59e0b" opacity=".2"/>

                    <!-- Horizon -->
                    <path d="M234 176H872"
                    stroke="#fbbf24" stroke-width="1.5"/>

                    <!-- Titre -->
                    <text x="862" y="77" text-anchor="end"
                    font-size="8" fill="#fde68a" opacity=".95">
                    ARCHIVES 2022–2030 · SKYLINE PARISIENNE
                    </text>

                </g>
            </g>

          <!-- Console murale gauche du bureau -->
          <path d="M92 404V312L197 111V201Z" fill="none" stroke="#599ec0" opacity=".48" />
          <path d="M78 304 213 45H893M91 319 224 61H878" fill="none" stroke="#62deff" class="cyan-glow" />
          <path d="M97 373 191 194" stroke="#133b5e" stroke-width="8" />
          <path d="M111 350 145 285M153 268 187 203" stroke="#42a7cc" opacity=".7" />

          
        <!-- Les 7 Socles Cliquables : 2022–2030 -->

        <g
            v-for="item in exhibits"
            :key="item.id"
            :transform="`translate(${item.x} ${item.y})`"
            class="exhibit-group"
            :class="{
                active: nearby?.id === item.id || notice?.id === item.id,
                seen: seen.includes(item.year)
            }"
            role="button"
            tabindex="0"
            :aria-label="`${item.date} : ${item.title}`"
            @click.stop="inspectFromClick(item)"
            @keydown.enter.stop="inspectFromClick(item)"
        >
        <!-- Ombre -->
        <ellipse cy="3" rx="59" ry="15" fill="#020b1d" opacity=".7"/>

        <!-- Socle -->
        <use href="#p4-plinth"/>
        <path class="pedestal-light" d="M-46 -14H37"
            stroke="#4292ae" stroke-width="2"/>

        <!-- 2022 : Population mondiale -->
        <g v-if="item.id === 'population'">
            <circle cy="-72" r="29" fill="#0ea5e922"
            stroke="#38bdf8" stroke-width="2"/>
            <path d="M-22 -80L-12 -91L0 -87L9 -93L20 -79L15 -68L22 -59L8 -49L-5 -54L-13 -65L-23 -66Z"
            fill="#34d399" stroke="#6ee7b7" stroke-width="1.5"/>
            <path d="M-29 -72H29M0 -101V-43"
            stroke="#7dd3fc" opacity=".5"/>
            <ellipse cy="-72" rx="35" ry="12"
            fill="none" stroke="#38bdf8" stroke-dasharray="3 4"
            transform="rotate(-25 0 -72)"/>
            <text y="-111" text-anchor="middle" fill="#7dd3fc"
            font-size="9" font-weight="700">8 MILLIARDS</text>
        </g>

        <!-- 2024 : Jeux olympiques de Paris -->
        <g v-else-if="item.id === 'paris-2024'">
            <path d="M0 -112L-7 -94L-19 -78L-17 -57L0 -46L17 -57L19 -78L7 -94Z"
            fill="#f97316" stroke="#fdba74" stroke-width="2"/>
            <path d="M0 -103L-5 -83L0 -72L5 -83Z"
            fill="#fde68a"/>
            <path d="M-24 -43H24" stroke="#fbbf24" stroke-width="3"/>
            <g fill="none" stroke-width="3">
            <circle cx="-16" cy="-31" r="8" stroke="#38bdf8"/>
            <circle cx="0" cy="-31" r="8" stroke="#fbbf24"/>
            <circle cx="16" cy="-31" r="8" stroke="#34d399"/>
            </g>
            <path d="M-8 -31H8" stroke="#e2e8f0" stroke-width="2"/>
        </g>

        <!-- 2026 : Artemis II -->
        <g v-else-if="item.id === 'artemis-ii'">
            <circle cx="25" cy="-92" r="20"
            fill="#64748b" stroke="#cbd5e1" stroke-width="2"/>
            <circle cx="17" cy="-99" r="5" fill="#475569"/>
            <circle cx="31" cy="-86" r="7" fill="#475569"/>
            <path d="M-7 -113L8 -72L-7 -78L-20 -72Z"
            fill="#e2e8f0" stroke="#7dd3fc" stroke-width="2"/>
            <path d="M-7 -113L-12 -124L-3 -124Z" fill="#fb923c"/>
            <path d="M-17 -78L-27 -62L-10 -69M-2 -78L9 -62L-7 -69"
            fill="#38bdf8" stroke="#7dd3fc"/>
            <path d="M-7 -62L-7 -49" stroke="#f97316" stroke-width="4"/>
            <circle cy="-91" r="35" fill="none"
            stroke="#38bdf8" stroke-dasharray="3 5"/>
        </g>

        <!-- 2026 : GTA VI -->
        <g v-else-if="item.id === 'gta-vi'">
            <rect x="-35" y="-108" width="70" height="62"
            rx="5" fill="#111827" stroke="#f472b6" stroke-width="2"/>
            <rect x="-29" y="-102" width="58" height="48"
            fill="#451a3d"/>
            <circle cx="0" cy="-81" r="17" fill="#fb923c" opacity=".7"/>
            <path d="M-29 -62L-10 -91L3 -72L17 -94L29 -61Z"
            fill="#f97316"/>
            <path d="M-23 -97L-15 -104L-7 -97L0 -104L8 -97L16 -104L23 -97"
            fill="none" stroke="#f9a8d4" stroke-width="2"/>
            <text x="0" y="-37" fill="#f9a8d4"
            text-anchor="middle" font-size="12" font-weight="700">GTA VI</text>
        </g>

        <!-- 2028 : Oslo électrique -->
        <g v-else-if="item.id === 'oslo-electric'">
            <path d="M-30 -72L-18 -89H15L29 -72V-50H-30Z"
            fill="#0f766e" stroke="#5eead4" stroke-width="2"/>
            <path d="M-17 -85H12L21 -72H-25Z"
            fill="#a5f3fc" opacity=".8"/>
            <circle cx="-18" cy="-49" r="7"
            fill="#0f172a" stroke="#5eead4" stroke-width="2"/>
            <circle cx="18" cy="-49" r="7"
            fill="#0f172a" stroke="#5eead4" stroke-width="2"/>
            <path d="M0 -112L-12 -89H-2L-9 -69L12 -96H2L8 -112Z"
            fill="#fde047" stroke="#fbbf24"/>
            <path d="M-34 -40H34" stroke="#5eead4" stroke-width="2"/>
        </g>

        <!-- 2029 : Canicule extrême à Marseille -->
        <g v-else-if="item.id === 'canicule-marseille'">

            <!-- Halo solaire -->
            <circle cy="-82" r="43"
                fill="#f97316" opacity=".12"
                stroke="#fb923c" stroke-width="2"/>

            <!-- Rayons du soleil -->
            <g stroke="#facc15" stroke-width="4"
                stroke-linecap="round">
                <path d="M0 -139V-126"/>
                <path d="M0 -38V-25"/>
                <path d="M-57 -82H-44"/>
                <path d="M44 -82H57"/>
                <path d="M-40 -122L-31 -113"/>
                <path d="M40 -122L31 -113"/>
                <path d="M-40 -42L-31 -51"/>
                <path d="M40 -42L31 -51"/>
            </g>

            <!-- Soleil brûlant -->
            <circle cy="-82" r="29"
                fill="#f97316"
                stroke="#facc15"
                stroke-width="3"/>

            <circle cy="-82" r="20"
                fill="#fbbf24"/>

            <path d="M-11 -87Q-5 -94 0 -87Q6 -80 12 -87"
                fill="none" stroke="#fff7ae"
                stroke-width="3"/>

            <!-- Thermomètre -->
            <rect x="28" y="-112" width="12" height="48"
                rx="6" fill="#e2e8f0"
                stroke="#38bdf8" stroke-width="2"/>

            <circle cx="34" cy="-57" r="11"
                fill="#ef4444" stroke="#fca5a5"
                stroke-width="2"/>

            <rect x="31" y="-96" width="6" height="37"
                rx="3" fill="#ef4444"/>

        </g>
        
        <!-- 2029 : SR-1 Freedom -->
        <g v-else-if="item.id === 'sr1-freedom'">
            <ellipse cy="-75" rx="37" ry="23"
            fill="#9333ea22" stroke="#c084fc" stroke-width="3"/>
            <ellipse class="plasma-ring" cy="-75" rx="25" ry="14"
            fill="#e879f944" stroke="#f0abfc" stroke-width="4"/>
            <ellipse cy="-75" rx="11" ry="7" fill="#f5d0fe"/>
            <path d="M-26 -91L-36 -103M26 -91L36 -103M-26 -59L-36 -47M26 -59L36 -47"
            stroke="#c084fc" stroke-width="3"/>
            <path d="M0 -115V-99M0 -51V-35"
            stroke="#38bdf8" stroke-width="2"/>
            <circle cy="-75" r="43" fill="none"
            stroke="#a78bfa" stroke-dasharray="3 5"/>
        </g>

        <!-- 2030 : Mission lunaire chinoise -->
        <g v-else-if="item.id === 'china-moon'">
            <circle cy="-76" r="29"
            fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/>
            <circle cx="-10" cy="-85" r="6" fill="#64748b"/>
            <circle cx="13" cy="-67" r="8" fill="#64748b"/>
            <circle cx="-13" cy="-64" r="4" fill="#64748b"/>

            <!-- Astronaute -->
            <circle cx="-19" cy="-119" r="8"
            fill="#e2e8f0" stroke="#38bdf8" stroke-width="2"/>
            <path d="M-27 -109H-11L-9 -91H-29Z"
            fill="#cbd5e1" stroke="#38bdf8"/>
            <path d="M-27 -105L-34 -96M-11 -105L-5 -96"
            stroke="#e2e8f0" stroke-width="3"/>

            <!-- Robot -->
            <rect x="17" y="-114" width="21" height="18"
            rx="3" fill="#facc15" stroke="#fde68a"/>
            <circle cx="27" cy="-105" r="3" fill="#0f172a"/>
            <path d="M21 -96L17 -87M34 -96L38 -87M27 -114V-122"
            stroke="#facc15" stroke-width="2"/>
            <circle cx="27" cy="-124" r="2" fill="#38bdf8"/>
        </g>

        <!-- Année sous chaque exposition -->
        <text class="year" x="-4" y="2" text-anchor="middle">
            {{ item.year }}
        </text>
        </g>


          <!-- Cible de déplacement au sol -->
          <circle v-if="destination" :cx="destination.x" :cy="destination.y" r="8" class="target" />

           <!-- Pingouin Low-Poly Couronné -->
          <g :transform="`translate(${position.x} ${position.y})`" style="pointer-events: none;">
            <ellipse :rx="15 * scale * 1.5" :ry="4.5 * scale" fill="#020b1d" opacity=".8" />
            <g :transform="`scale(${facing} 1)`">
              <g :class="{ waddling: walking }">
                <g
                  transform="scale(0.05) translate(-615 -3377)"
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  stroke-linejoin="round"
                  stroke-miterlimit="2"
                >
                  <g id="BDE">
                    <g id="Penguin">
                      <path d="M109.746,3260.899l230.723,-0.83l-78.39,-158.365l-152.332,159.194Z" style="fill:#073f4c;" />
                      <path d="M397.943,3376.177l155.077,-118.023l-49.405,-341.719l-105.672,459.742Z" style="fill:#2c808b;" />
                      <path d="M904.345,1966.759l189.386,57.639l-193.503,83.714l-86.459,-64.501l90.576,-76.852" style="fill:#b9a163;" />
                      <path d="M775.343,1850.108l129.002,116.651l-90.576,76.852l-38.426,-193.503" style="fill:#256068;" />
                      <path d="M628.5,1950.291l146.843,-100.183l38.426,193.503l-185.269,-93.321" style="fill:#0a3f4d;" />
                      <path d="M565.371,1852.853l209.972,-2.745l-146.843,100.183l-188.014,27.447l124.885,-124.885Z" style="fill:#235d68;" />
                      <path d="M628.5,1950.291l15.096,299.175l170.173,-205.855l-185.269,-93.321" style="fill:#86adb2;" />
                      <path d="M643.596,2249.466l170.173,-205.855l86.459,64.501l-256.632,141.354" style="fill:#30808b;" />
                      <path d="M643.596,2249.466l211.344,15.096l45.288,-156.45l-256.632,141.354" style="fill:#215f68;" />
                      <path d="M643.596,2249.466l211.344,15.096l-34.309,356.815l-177.035,-371.911" style="fill:#2e808b;" />
                      <path d="M1001.783,2846.445l156.45,146.843l-28.82,-231.93l-274.473,-496.796l146.843,581.883Z" style="fill:#073f4c;" />
                      <path d="M1001.783,2846.445l-101.555,380.145l-142.726,-120.768l244.281,-259.377Z" style="fill:#2d7f8b;" />
                      <path d="M900.228,3226.59l170.173,109.789l-304.665,-1.372l134.492,-108.417" style="fill:#235f69;" />
                      <path d="M900.228,3226.59l-186.534,44.23l52.042,64.187l134.492,-108.417" style="fill:#0b3f4d;" />
                      <path d="M633.989,3289.719l76.852,86.459l-312.899,0l155.077,-118.023l80.97,31.564" style="fill:#215e69;" />
                      <path d="M553.02,3258.154l204.482,-152.332l-123.513,183.897l-80.97,-31.564" style="fill:#2f7f8a;" />
                      <path d="M900.228,3226.59l-142.726,-120.768l-123.513,183.897l266.239,-63.129" style="fill:#86afb4;" />
                      <path d="M399.315,3376.177l153.705,-118.023" style="fill:none;" />
                      <path d="M553.02,3258.154l204.482,-152.332l-253.887,-189.386l49.405,341.719" style="fill:#85b1b4;" />
                      <path d="M854.94,2264.562l-34.309,356.815l181.152,225.068l-146.843,-581.883" style="fill:#1f5e67;" />
                      <path d="M820.631,2621.377l181.152,225.068l-244.281,259.377l63.129,-484.445" style="fill:#89b0b5;" />
                      <path d="M757.502,3105.822l63.129,-484.445l-317.016,295.058l253.887,189.386Z" style="fill:#2e808c;" />
                      <path d="M820.631,2621.377l-177.035,-371.911l-139.981,666.969l317.016,-295.058Z" style="fill:#86afb3;" />
                      <path d="M520.083,2080.665l108.417,-130.375l15.096,299.175l-123.513,-168.801" style="fill:#2f808b;" />
                      <path d="M520.083,2080.665l108.417,-130.375l-188.014,27.447l79.597,102.927" style="fill:#093e4c;" />
                      <path d="M440.486,1977.738l79.597,102.927l-189.386,281.335l109.789,-384.262Z" style="fill:#225e68;" />
                      <path d="M520.083,2080.665l123.513,168.801l-312.899,112.534l189.386,-281.335" style="fill:#08404d;" />
                      <path d="M643.596,2249.466l-381.517,605.213l68.618,-492.679l312.899,-112.534" style="fill:#176a7a;" />
                      <path d="M262.078,2854.679l381.517,-605.213l-139.981,666.969l-241.536,185.269l0,-247.026" style="fill:#08404d;" />
                      <path d="M262.078,3101.705l241.536,-185.269l-105.672,459.742l-135.864,-274.473" style="fill:#205f68;" />
                      <path d="M71.32,2994.66l190.759,-139.981l68.618,-492.679l-190.759,395.241l-68.618,237.419Z" style="fill:#094351;" />
                    </g>
                    <g>
                      <path d="M812.87,1858.725l-201.067,100.533l-83.299,-278.621l153.689,120.64l78.974,-120.64l51.703,178.088" style="fill:#b9a461;" />
                      <path d="M611.803,1959.259l-83.299,-278.621l-49.352,219.379l132.651,59.242" style="fill:#cdb77e;" />
                      <path d="M425.098,2019.579l186.705,-60.32l-295.856,-132.13l109.151,192.45" style="fill:#bba461;" />
                    </g>
                    <g>
                      <path d="M361.967,2228.424l137.412,47.077l176.565,149.148l-139.2,0l-211.644,-45.578l0,-127.109l36.866,-23.539" style="fill:#bfaa6c;" />
                      <path d="M500.523,2276.468l168.34,-0l7.081,148.182l-175.422,-148.182" style="fill:#a4904b;" />
                      <path d="M675.945,2424.65l47.077,0l-54.159,-148.182l7.081,148.182" style="fill:#957d41;" />
                      <path d="M664.209,2263.732l157.92,-40.016l63.31,153.001l25.893,371.911l-21.185,0l-2.354,-70.616l-30.6,2.354l-4.708,77.678l-25.893,0l-7.062,-72.97l-23.539,2.354l-2.354,82.385l-25.893,0l0,-80.031l-32.954,0l-4.708,80.031l-23.539,0l0,-84.739l16.477,-260.425l-58.813,-160.917Z" style="fill:#baa566;" />
                      <path d="M861.9,2228.424l-34.224,8.698l57.763,139.596l23.539,-18.831l-47.077,-129.463Z" style="fill:#948041;" />
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <!-- Barre d'information inférieure -->
      <section class="guide" aria-label="Objet à proximité">
        <div aria-live="polite">
          <template v-if="nearby">
            <h2><span>{{ nearby.year }}</span> {{ nearby.title }}</h2>
            <p>{{ nearby.question }}</p>
          </template>
          <p v-else>Approchez Pio d’un objet pour l’explorer.</p>
        </div>
        <button v-if="nearby" type="button" @click="explore">Explorer <kbd>E</kbd></button>
      </section>
      <p class="controls"><span>Flèches ou ZQSD pour marcher · </span>Cliquez ou touchez le sol pour rejoindre un objet.</p>
    </article>

    <!-- Fenêtre modale holographique sombre -->
    <div
      v-if="notice"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="p4-notice-title"
      @click.self="closeNotice"
    >
      <div class="modal-shell" :class="{ 'modal-danger': notice.id === 'y2k38' }">
        <div class="modal-inner">
          <div class="modal-top">
            <div class="modal-tags">
              <span class="modal-year-pill">AN {{ notice.year }}</span>
              <span class="modal-badge">{{ notice.badge }}</span>
            </div>
            <button type="button" class="close-icon" aria-label="Fermer la fenêtre" @click="closeNotice">
              ✕
            </button>
          </div>

          <h2 id="p4-notice-title" class="modal-title">{{ notice.title }}</h2>

          <div class="modal-metric-banner">
            <span class="metric-dot"></span>
            <span>Repère clé : <strong>{{ notice.metric }}</strong></span>
          </div>

          <div class="modal-card-block">
            <h3>Ce qui va se passer</h3>
            <p>{{ notice.note }}</p>
          </div>

          <div class="modal-card-block impact-block">
            <h3>Impact historique</h3>
            <p>{{ notice.impact }}</p>
          </div>

          <!-- Mini-simulateur interactif exclusif pour le Bug de l'an 2038 -->
          <div v-if="notice.id === 'y2k38'" class="y2k-box">
            <div class="y2k-title">Simulateur d’horloge système 32-bits</div>
            <div class="y2k-row">
              <span>Timestamp Unix (int32) :</span>
              <code>{{ y2k38Overflow ? '-2 147 483 648' : '2 147 483 647' }}</code>
            </div>
            <div class="y2k-row">
              <span>Date lue par la machine :</span>
              <code :class="{ 'err-text': y2k38Overflow }">
                {{ y2k38Overflow ? '13 déc. 1901 · 20:45:52 UTC' : '19 janv. 2038 · 03:14:07 UTC' }}
              </code>
            </div>
            <button type="button" class="y2k-btn" @click="y2k38Overflow = !y2k38Overflow">
              {{ y2k38Overflow ? '↺ Revenir à 03:14:07 UTC' : '⚡ Ajouter +1 seconde (Simuler le bug)' }}
            </button>
          </div>

          <div class="modal-actions">
            <button type="button" class="step-btn" @click="stepNotice(-1)">← Précédente</button>
            <span class="step-counter">{{ currentNoticeIndex + 1 }} / {{ exhibits.length }}</span>
            <button type="button" class="step-btn" @click="stepNotice(1)">Suivante →</button>
          </div>
        </div>
      </div>
    </div>
  </main>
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

/* --- Modale Holographique Sombre --- */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 16px;
  background-color: rgba(2, 8, 22, 0.84);
  backdrop-filter: blur(6px);
  animation: fade-in 0.18s ease-out;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-shell {
  width: min(560px, 100%);
  padding: 2px;
  background: linear-gradient(135deg, #5ce1ff 0%, #1d6f96 50%, #5ce1ff 100%);
  clip-path: var(--cut);
  filter: drop-shadow(0 0 28px rgba(47, 208, 255, 0.42));
  animation: pop-in 0.2s ease-out;
}

.modal-shell.modal-danger {
  background: linear-gradient(135deg, #fb7185 0%, #881337 50%, #fb7185 100%);
  filter: drop-shadow(0 0 28px rgba(244, 63, 94, 0.42));
}

@keyframes pop-in {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-inner {
  background:
    linear-gradient(rgba(47, 208, 255, 0.04) 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(90deg, rgba(47, 208, 255, 0.04) 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(170deg, #0b223f 0%, #061326 100%);
  color: #e8fbff;
  clip-path: var(--cut);
  padding: 22px 24px;
  max-height: 88dvh;
  overflow-y: auto;
}

.modal-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.modal-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.modal-year-pill {
  background: #134466;
  border: 1px solid var(--cyan);
  color: #ffffff;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 3px 9px;
  letter-spacing: 0.06em;
}

.modal-danger .modal-year-pill {
  background: #4c1124;
  border-color: #fb7185;
}

.modal-badge {
  color: var(--ice);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.modal-danger .modal-badge {
  color: #fda4af;
}

.close-icon {
  padding: 5px 10px;
  font-size: 0.9rem;
  background: #0c2742;
  border-color: #3abce788;
}

.close-icon:hover {
  background: #7f1d1d;
  border-color: #f87171;
}

.modal-title {
  margin: 0 0 12px;
  font-size: clamp(1.25rem, 2.5vw, 1.65rem);
  color: #ffffff;
  text-shadow: 0 0 14px rgba(47, 208, 255, 0.35);
}

.modal-metric-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin-bottom: 14px;
  background: rgba(17, 56, 80, 0.55);
  border: 1px solid rgba(139, 233, 255, 0.35);
  font-size: 0.88rem;
  color: #bfeaff;
}

.modal-metric-banner strong {
  color: #ffffff;
}

.metric-dot {
  width: 8px;
  height: 8px;
  background: var(--cyan);
  box-shadow: 0 0 8px var(--cyan);
  flex-shrink: 0;
}

.modal-danger .metric-dot {
  background: #fb7185;
  box-shadow: 0 0 8px #fb7185;
}

.modal-card-block {
  background: rgba(4, 15, 31, 0.78);
  border: 1px solid rgba(58, 188, 231, 0.25);
  padding: 12px 14px;
  margin-bottom: 12px;
}

.modal-card-block h3 {
  margin: 0 0 6px;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ice);
}

.modal-card-block p {
  margin: 0;
  font-size: 0.94rem;
  line-height: 1.55;
  color: #dcf3ff;
}

.impact-block {
  border-left: 3px solid var(--cyan);
}

.modal-danger .impact-block {
  border-left-color: #fb7185;
}

/* Simulateur Y2K38 */
.y2k-box {
  margin: 14px 0;
  padding: 12px 14px;
  background: #030a17;
  border: 1px solid rgba(251, 113, 133, 0.55);
}

.y2k-title {
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #fda4af;
  margin-bottom: 8px;
  font-weight: 700;
}

.y2k-row {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.84rem;
  margin-bottom: 6px;
  color: #cbd5e1;
}

.y2k-row code {
  color: #6ee7b7;
  font-family: monospace;
  font-size: 0.88rem;
}

.y2k-row code.err-text {
  color: #fb7185;
  font-weight: 700;
}

.y2k-btn {
  width: 100%;
  margin-top: 6px;
  font-size: 0.84rem;
  border-color: #fb7185;
  background: #4c1124;
}

.y2k-btn:hover {
  background: #701a35;
}

.modal-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(58, 188, 231, 0.25);
}

.step-btn {
  font-size: 0.85rem;
  padding: 8px 12px;
}

.step-counter {
  font-size: 0.85rem;
  color: var(--ice);
  font-weight: 600;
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

  .modal-inner {
    padding: 16px;
  }
}

@media (pointer: coarse) {
  .controls span,
  kbd {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .waddling,
  .modal-backdrop,
  .modal-shell {
    animation: none;
  }
}
</style>