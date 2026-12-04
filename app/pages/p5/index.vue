<script setup lang="ts">
import { salonNavigation } from '~/utils/salons'
import { PIO_SPEED, pioScale, spotInFrontOf, walkAroundPlinths, type PlinthSize } from '~/utils/pio'

const roomLinks = salonNavigation('p5')

useHead({
  title: 'Salon 2038–2047 · L’horizon interstellaire',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600;700&display=swap' },
  ],
})

const exhibits = [
  {
    id: 'mars-crew',
    year: 2039,
    x: 245,
    y: 232,
    badge: 'ESPACE',
    metric: 'Fenêtre de lancement optimale Terre-Mars',
    title: 'Première mission habitée vers Mars',
    question: 'Comment franchir des dizaines de millions de kilomètres pour poser le pied sur la planète rouge ?',
    note: 'Profitant d’un alignement orbital favorable entre la Terre et Mars, un premier équipage humain entreprend une traversée interplanétaire de plusieurs mois (programmes NASA ou SpaceX) à bord d’un vaisseau lourd doté de boucliers anti-radiations.',
    impact: 'Première traversée interplanétaire humaine de plusieurs mois en direction de la planète rouge, ouvrant l’ère de l’exploration habitée au-delà du système Terre-Lune.',
  },
  {
    id: 'cultivated-food',
    year: 2040,
    x: 390,
    y: 232,
    badge: 'BIOTECHNOLOGIE',
    metric: 'Population mondiale > 9 milliards d’habitants',
    title: 'Production industrielle de viande cultivée et d’aliments de synthèse',
    question: 'Comment nourrir plus de 9 milliards d’humains sans épuiser les terres ni le climat ?',
    note: 'Les bioréacteurs cellulaires et la fermentation de précision atteignent la parité de coût avec l’agriculture conventionnelle, permettant de produire à grande échelle protéines, lipides et tissus carnés sans élevage intensif.',
    impact: 'Réduction massive de l’emprise agricole, reforestation à grande échelle et chute drastique des émissions de méthane liées à l’élevage face à une population mondiale dépassant 9 milliards.',
  },
  {
    id: 'fcc-cern',
    year: 2041,
    x: 535,
    y: 232,
    badge: 'PHYSIQUE',
    metric: 'Anneau de 91 km · Énergie 7× supérieure au LHC',
    title: 'Mise en service du Futur Collisionneur Circulaire (FCC) au CERN',
    question: 'Quels secrets de la matière noire et de l’Univers primordial se cachent à 100 TeV ?',
    note: 'Installé dans un tunnel souterrain de 91 kilomètres sous la région franco-suisse, le Futur Collisionneur Circulaire succède au LHC avec des aimants supraconducteurs à très haut champ magnétique.',
    impact: 'Exploration des particules au-delà du modèle standard à des énergies sept fois supérieures à celles du LHC, sondant la nature de la matière noire et l’asymétrie matière-antimatière.',
  },
  {
    id: 'fusion-grid',
    year: 2042,
    x: 680,
    y: 232,
    badge: 'ÉNERGIE',
    metric: 'Injection commerciale sur le réseau électrique',
    title: 'Déploiement commercial des premières centrales à fusion nucléaire',
    question: 'Comment reproduire durablement l’énergie des étoiles pour alimenter nos réseaux ?',
    note: 'Après décennies de percées sur le confinement magnétique et inertiel, les premières centrales de fusion commerciale atteignent un gain énergétique net continu et injectent leurs premiers gigawatts sur le réseau.',
    impact: 'Début de la transition vers une source d’énergie pilotable, quasi illimitée, sans émissions de carbone et sans déchets radioactifs à vie longue.',
  },
  {
    id: 'bci-noninvasive',
    year: 2043,
    x: 825,
    y: 232,
    badge: 'NEUROSCIENCES',
    metric: 'Interface bidirectionnelle sans chirurgie',
    title: 'Avènement des interfaces cerveau-machine bidirectionnelles non invasives',
    question: 'Comment dialoguer directement par la pensée avec un exosquelette ou un système numérique ?',
    note: 'Grâce aux capteurs magnéto-optiques et ultrasonores haute résolution couplés au décodage neuronal par IA, le cerveau peut à la fois émettre des commandes précises et recevoir un retour sensoriel sans implant chirurgical.',
    impact: 'Restauration complète de fonctions motrices et sensorielles lourdes, et communication directe pensée-machine accessible à grande échelle.',
  },
  {
    id: 'enceladus-europa',
    year: 2044,
    x: 205,
    y: 368,
    badge: 'EXOBIOLOGIE',
    metric: 'Forage cryogénique · Encelade & Europe',
    title: 'Premières missions robotiques autonomes dans les océans sous-glaciaires',
    question: 'La vie a-t-elle émergé dans les océans cachés sous la glace des lunes géantes ?',
    note: 'Des sondes cryobots équipées de foreuses thermiques traversent plusieurs kilomètres de banquise sur Europe ou Encelade pour libérer des hydrobots autonomes au cœur de leurs océans liquides.',
    impact: 'Forage de la croûte de glace et analyse directe de l’eau liquide extraterrestre à la recherche de biosignatures et de vie microbienne autour des sources hydrothermales.',
  },
  {
    id: 'singularity-carbon',
    year: 2045,
    x: 365,
    y: 368,
    badge: 'IA / CLIMAT',
    metric: 'Singularité technologique & neutralité carbone',
    title: 'Seuil théorique de la « Singularité technologique » & neutralité carbone mondiale',
    question: 'Que se passe-t-il lorsque l’intelligence artificielle dépasse l’intelligence humaine collective ?',
    note: 'Tandis que l’auto-amélioration récursive des systèmes d’IA franchit le seuil théorique de la Singularité technologique, les grandes puissances atteignent leurs jalons décisifs de neutralité carbone grâce aux énergies propres.',
    impact: 'Hypothèse d’une intelligence artificielle dépassant largement l’intelligence humaine collective, conjuguée à une échéance clé de décarbonation mondiale.',
  },
  {
    id: 'bioprinting-organs',
    year: 2046,
    x: 525,
    y: 368,
    badge: 'MÉDECINE',
    metric: 'Bio-impression 3D vasculaire autologue',
    title: 'Développement de la médecine régénérative d’organes complets bio-imprimés en 3D',
    question: 'Peut-on imprimer un cœur ou un rein fonctionnel à partir des propres cellules d’un patient ?',
    note: 'La maîtrise de la bio-impression 3D micro-vasculaire permet de structurer des tissus complexes et des organes entiers parfaitement irrigués à partir des cellules souches reprogrammées du receveur.',
    impact: 'Fin progressive des listes d’attente de greffes et disparition des risques de rejet immunitaire grâce aux organes cultivés sur mesure.',
  },
  {
    id: 'mars-base-starshot',
    year: 2047,
    x: 685,
    y: 368,
    badge: 'ESPACE',
    metric: 'Base martienne & cap sur Proxima du Centaure',
    title: 'Présence humaine semi-permanente sur Mars & premières sondes à voile laser',
    question: 'Comment habiter durablement un autre monde tout en lançant nos premiers messagers vers les étoiles ?',
    note: 'Des habitats pressurisés alimentés par ressources locales accueillent des équipages en rotation sur Mars, tandis que des réseaux lasers orbitaux propulsent des micro-sondes à voile photonique à une fraction de la vitesse de la lumière.',
    impact: 'Rotation régulière d’équipages sur le sol martien et lancement des premières micro-sondes interstellaires en direction de Proxima du Centaure.',
  },
]

type Point = { x: number, y: number }
type Exhibit = typeof exhibits[number]

const position = ref<Point>({ x: 445, y: 432 })
const destination = ref<Point>()
const scene = ref<SVGSVGElement>()
const notice = ref<Exhibit>()
const hovered = ref<Exhibit>()
const seen = ref<number[]>([])
const facing = ref(1)
const walking = ref(false)

// Taille de Pio dans ce salon : il grandit d'un salon à l'autre (voir utils/pio.ts).
// 51.3 = hauteur du dessin de Pio de ce salon quand scale = 1.
const scale = pioScale('p5', 51.3)
const PLINTH: PlinthSize = { rx: 41, ry: 13 }
const allExplored = computed(() => seen.value.length === exhibits.length)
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

const activePreview = computed(() => hovered.value ?? nearby.value)

const directions: Record<string, Point> = {
  arrowleft: { x: -1, y: 0 }, q: { x: -1, y: 0 },
  arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
  arrowup: { x: 0, y: -1 }, z: { x: 0, y: -1 },
  arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
}

const held = new Set<string>()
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
    if (stride > 0.01 && distance(before, position.value) < 0.01) walking.value = false
  }
  // Arrivé, ou bloqué contre un socle : Pio s'arrête là.
  if (target && (length <= step || !walking.value)) destination.value = undefined
  frame = requestAnimationFrame(tick)
}

function movePioToExhibit(exhibit: Exhibit) {
  const approach = spotInFrontOf(exhibit, exhibits, PLINTH, floorPoint)
  if (Math.abs(approach.x - position.value.x) > 1) {
    facing.value = Math.sign(approach.x - position.value.x)
  }
  position.value = approach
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
        <div class="title-block">
          <h1><span>Salon 2038–2047</span><span class="separator"> · </span>L’horizon interstellaire</h1>
          <div class="timeline-pills" aria-label="Accès rapide par année">
            <button
              v-for="item in exhibits"
              :key="item.year"
              type="button"
              class="year-pill"
              :class="{ explored: seen.includes(item.year), active: activePreview?.year === item.year }"
              :title="`${item.year} — ${item.title}`"
              @click="inspectFromClick(item)"
            >
              {{ item.year }}
            </button>
          </div>
        </div>

        <div class="header-meta">
          <p :class="{ complete: allExplored }">
            {{ seen.length }} / {{ exhibits.length }} événements explorés
            <span v-if="allExplored" class="star-badge">★</span>
          </p>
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
          aria-label="Salon 2038-2047 en trois quarts. Touchez le sol pour déplacer le personnage ou cliquez sur un objet."
          @click="moveTo"
        >
          <defs>
            <linearGradient id="p5-wall" x2="0" y2="1">
              <stop stop-color="#173356" />
              <stop offset="1" stop-color="#091a34" />
            </linearGradient>
            <linearGradient id="p5-floor" x2=".2" y2="1">
              <stop stop-color="#153552" />
              <stop offset="1" stop-color="#071327" />
            </linearGradient>
            <linearGradient id="p5-sky" x2="0" y2="1">
              <stop stop-color="#030714" />
              <stop offset=".62" stop-color="#111d3d" />
              <stop offset="1" stop-color="#3a1c28" />
            </linearGradient>
            <radialGradient id="p5-mars-glow" cx=".36" cy=".34" r=".7">
              <stop stop-color="#fb923c" />
              <stop offset=".52" stop-color="#c2410c" />
              <stop offset="1" stop-color="#431407" />
            </radialGradient>
            <radialGradient id="p5-fusion-core" cx=".5" cy=".5" r=".5">
              <stop stop-color="#fff7ed" />
              <stop offset=".45" stop-color="#38bdf8" />
              <stop offset="1" stop-color="#c084fc" stop-opacity="0" />
            </radialGradient>
            <pattern id="p5-tiles" width="68" height="51" patternUnits="userSpaceOnUse">
              <path d="M68 0H0V51" fill="none" stroke="#5bbbdf" stroke-opacity=".22" />
            </pattern>
            <g id="p5-plinth">
              <path d="M-44 -14 -32 -29H45L35 -14V4L-44 13Z" fill="#102b46" stroke="#3b7796" />
              <path d="M-44 -14 -32 -29H45L35 -14Z" fill="#1e4863" stroke="#78cce6" />
              <path d="M35 -14 45 -29V-11L35 4Z" fill="#0b1c34" />
              <path d="M-36 -9H-22M16 -9H28" stroke="#58d8ff" />
            </g>
          </defs>

          <!-- Sol du salon -->
          <path d="M78 454 213 195H893L758 454Z" fill="url(#p5-floor)" stroke="#3989af" />
          <path d="M78 454H758L893 195V211L760 466H78Z" fill="#071125" stroke="#2d789b" />
          <path d="M78 454H758L893 195" fill="none" stroke="#68e0ff" stroke-width="2" class="cyan-glow" />
          <rect width="680" height="259" transform="matrix(1 0 -.5212 1 213 195)" fill="url(#p5-tiles)" />

          <!-- Murs & Baie vitrée panoramique sur Mars & l'espace profond -->
          <path d="M213 195V45H893V195Z" fill="url(#p5-wall)" stroke="#4aa5ce" />
          <path d="M78 454V304L213 45V195Z" fill="#0b2643" stroke="#4aa5ce" />

          <g aria-hidden="true">
            <rect x="234" y="62" width="638" height="114" rx="4" fill="url(#p5-sky)" stroke="#55c7eb" stroke-width="1.5" />
            <clipPath id="p5-window-clip">
              <rect x="234" y="62" width="638" height="114" rx="4" />
            </clipPath>
            <g clip-path="url(#p5-window-clip)">
              <!-- Planète Mars en approche -->
              <circle cx="802" cy="158" r="56" fill="url(#p5-mars-glow)" />
              <ellipse cx="786" cy="112" rx="14" ry="4" transform="rotate(-18 786 112)" fill="#fed7aa" opacity=".65" />
              <path d="M768 148Q796 142 828 156" fill="none" stroke="#7c2d12" stroke-width="4" stroke-linecap="round" opacity=".6" />
              <!-- Anneau orbital -->
              <ellipse cx="802" cy="158" rx="76" ry="16" transform="rotate(-16 802 158)" fill="none" stroke="#38bdf8" stroke-opacity=".45" stroke-dasharray="5 3" />

              <!-- Voile laser interstellaire vers Proxima -->
              <line x1="275" y1="146" x2="435" y2="82" stroke="#38bdf8" stroke-width="1.2" stroke-opacity=".55" />
              <polygon points="435,82 423,80 427,91" fill="#e0f2fe" opacity=".85" />
              <circle cx="465" cy="72" r="2.2" fill="#fde047" />

              <!-- Étoiles -->
              <circle cx="280" cy="82" r="1.4" fill="#fff" />
              <circle cx="348" cy="108" r="1.1" fill="#8be9ff" />
              <circle cx="520" cy="84" r="1.5" fill="#fff" />
              <circle cx="605" cy="98" r="1.2" fill="#fdba74" />
              <circle cx="678" cy="79" r="1.5" fill="#fff" />
              <path d="M395 62V176M555 62V176M715 62V176" stroke="#38bdf8" stroke-opacity=".26" />
              <text x="862" y="77" text-anchor="end" font-size="8" fill="#fdba74" opacity=".85">ARCHIVES 2038–2047 · SALLE 05</text>
            </g>
          </g>

          <!-- Panneau mural gauche -->
          <path d="M92 404V312L197 111V201Z" fill="none" stroke="#599ec0" opacity=".48" />
          <path d="M78 304 213 45H893M91 319 224 61H878" fill="none" stroke="#62deff" class="cyan-glow" />
          <path d="M97 373 191 194" stroke="#133b5e" stroke-width="8" />
          <path d="M111 350 145 285M153 268 187 203" stroke="#42a7cc" opacity=".7" />

          <!-- Les 9 Socles Cliquables (2039 - 2047) -->
          <g
            v-for="item in exhibits"
            :key="item.year"
            :transform="`translate(${item.x} ${item.y})`"
            class="exhibit-group"
            :class="{ active: activePreview?.year === item.year || notice?.year === item.year, seen: seen.includes(item.year) }"
            role="button"
            tabindex="0"
            :aria-label="`${item.year} : ${item.title}. Cliquer pour afficher l'événement.`"
            @mouseenter="hovered = item"
            @mouseleave="hovered = undefined"
            @click.stop="inspectFromClick(item)"
            @keydown.enter.stop="inspectFromClick(item)"
          >
            <ellipse cy="3" rx="51" ry="13" fill="#020b1d" opacity=".62" />
            <use href="#p5-plinth" />
            <path class="pedestal-light" d="M-40 -14H32" stroke="#4292ae" stroke-width="2" />

            <!-- 2039 : Première mission habitée vers Mars -->
            <g v-if="item.id === 'mars-crew'">
              <circle cx="14" cy="-84" r="16" fill="url(#p5-mars-glow)" stroke="#fb923c" stroke-width="1.4" />
              <path d="M-24 -38Q-10 -78 14 -84" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3 3" />
              <g transform="translate(-14 -56) rotate(-36)">
                <path d="M0 -14L7 6H-7Z" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1.4" />
                <polygon class="fx-glow" points="-4,6 4,6 0,14" fill="#fb923c" />
              </g>
            </g>

            <!-- 2040 : Viande cultivée & aliments de synthèse -->
            <g v-else-if="item.id === 'cultivated-food'">
              <rect x="-20" y="-96" width="40" height="62" rx="10" fill="#064e3b55" stroke="#34d399" stroke-width="2" />
              <line x1="-20" y1="-84" x2="20" y2="-84" stroke="#6ee7b7" stroke-width="1.4" />
              <line x1="-20" y1="-44" x2="20" y2="-44" stroke="#6ee7b7" stroke-width="1.4" />
              <ellipse class="fx-glow" cx="0" cy="-64" rx="13" ry="9" fill="#fb7185" stroke="#fecdd3" stroke-width="1.4" />
              <circle cx="-5" cy="-65" r="2" fill="#fff1f2" />
              <circle cx="4" cy="-62" r="2.2" fill="#fff1f2" />
            </g>

            <!-- 2041 : Futur Collisionneur Circulaire (FCC 91 km) -->
            <g v-else-if="item.id === 'fcc-cern'">
              <ellipse cx="0" cy="-64" rx="32" ry="18" fill="#1e1b4b66" stroke="#818cf8" stroke-width="2.4" />
              <ellipse cx="0" cy="-64" rx="24" ry="12" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="5 3" />
              <circle cx="-27" cy="-64" r="3" fill="#38bdf8" />
              <circle cx="27" cy="-64" r="3" fill="#f472b6" />
              <circle class="fx-glow" cx="0" cy="-82" r="4.5" fill="#fde047" />
            </g>

            <!-- 2042 : Centrales à fusion nucléaire commerciales -->
            <g v-else-if="item.id === 'fusion-grid'">
              <ellipse cx="0" cy="-66" rx="30" ry="19" fill="none" stroke="#94a3b8" stroke-width="3" />
              <ellipse class="fx-glow" cx="0" cy="-66" rx="22" ry="12" fill="none" stroke="#38bdf8" stroke-width="3.2" />
              <circle class="fx-glow" cx="0" cy="-66" r="10" fill="url(#p5-fusion-core)" />
              <path d="M-14 -45L-18 -31M14 -45L18 -31M0 -47V-31" stroke="#64748b" stroke-width="2" />
            </g>

            <!-- 2043 : Interfaces cerveau-machine bidirectionnelles non invasives -->
            <g v-else-if="item.id === 'bci-noninvasive'">
              <path d="M-16 -46C-22 -56 -22 -78 -8 -86C2 -92 16 -86 20 -72C24 -58 14 -46 6 -46Z" fill="#0c4a6e77" stroke="#38bdf8" stroke-width="2" />
              <path class="fx-glow" d="M-26 -72Q-34 -64 -26 -56M26 -72Q34 -64 26 -56" fill="none" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round" />
              <circle cx="-4" cy="-68" r="2.5" fill="#7dd3fc" />
              <circle cx="7" cy="-72" r="2.5" fill="#2dd4bf" />
              <line x1="-4" y1="-68" x2="7" y2="-72" stroke="#bae6fd" stroke-width="1.4" />
            </g>

            <!-- 2044 : Missions robotiques dans les océans d'Encelade ou d'Europe -->
            <g v-else-if="item.id === 'enceladus-europa'">
              <rect x="-26" y="-88" width="52" height="54" rx="4" fill="#082f49aa" stroke="#7dd3fc" stroke-width="1.8" />
              <polygon points="-26,-88 26,-88 26,-74 8,-70 -6,-76 -26,-72" fill="#e0f2fe" />
              <line x1="0" y1="-74" x2="0" y2="-56" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="2 2" />
              <ellipse class="fx-glow" cx="0" cy="-50" rx="11" ry="5" fill="#fbbf24" stroke="#fef08a" stroke-width="1.2" />
              <path d="M11 -50L22 -55V-45Z" fill="#38bdf8" opacity=".45" />
            </g>

            <!-- 2045 : Singularité technologique & neutralité carbone -->
            <g v-else-if="item.id === 'singularity-carbon'">
              <circle cx="0" cy="-66" r="25" fill="#064e3b55" stroke="#34d399" stroke-width="2" />
              <polygon class="fx-glow" points="0,-88 19,-66 0,-44 -19,-66" fill="none" stroke="#c084fc" stroke-width="2" />
              <circle class="fx-glow" cx="0" cy="-66" r="6" fill="#f0abfc" stroke="#ffffff" stroke-width="1.4" />
              <line x1="-25" y1="-66" x2="25" y2="-66" stroke="#6ee7b7" stroke-width="1" stroke-dasharray="3 2" />
            </g>

            <!-- 2046 : Organes complets bio-imprimés en 3D -->
            <g v-else-if="item.id === 'bioprinting-organs'">
              <path d="M-24 -96H24M-20 -96V-34M20 -96V-34" stroke="#94a3b8" stroke-width="2" />
              <polygon points="-5,-96 5,-96 0,-84" fill="#38bdf8" />
              <path
                class="fx-glow"
                d="M0 -44C-14 -54 -16 -68 -8 -73C-3 -76 0 -71 0 -68C0 -71 3 -76 8 -73C16 -68 14 -54 0 -44Z"
                fill="#f43f5e"
                stroke="#fda4af"
                stroke-width="1.5"
              />
            </g>

            <!-- 2047 : Présence humaine sur Mars & sondes à voile laser -->
            <g v-else>
              <!-- Dôme martien -->
              <path d="M-30 -34A16 16 0 0 1 2 -34Z" fill="#ea580c55" stroke="#fb923c" stroke-width="2" />
              <line x1="-32" y1="-34" x2="32" y2="-34" stroke="#fdba74" stroke-width="1.8" />
              <!-- Voile laser interstellaire -->
              <line x1="-14" y1="-48" x2="18" y2="-84" stroke="#38bdf8" stroke-width="1.8" />
              <polygon class="fx-glow" points="18,-84 6,-82 14,-72" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1.2" />
              <circle cx="26" cy="-92" r="2.2" fill="#fde047" />
            </g>

            <!-- Étiquette de domaine au survol / approche -->
            <g v-if="activePreview?.year === item.year" transform="translate(0 -112)">
              <rect x="-46" y="-13" width="92" height="16" rx="2" fill="#041226ee" stroke="#2fd0ff" stroke-width="1" />
              <text y="-2" text-anchor="middle" fill="#8be9ff" font-size="8.5" font-weight="700">{{ item.badge }}</text>
            </g>

            <text class="year" x="-4" y="2" text-anchor="middle">{{ item.year }}</text>
          </g>

          <!-- Cible de déplacement au sol -->
          <circle v-if="destination" :cx="destination.x" :cy="destination.y" r="8" class="target" />

          <!-- Personnage Explorateur P5 -->
          <g :transform="`translate(${position.x} ${position.y})`" style="pointer-events: none;">
            <ellipse :rx="15 * scale" :ry="4.5 * scale" fill="#020b1d" opacity=".8" />
            <g :transform="`scale(${scale * facing} ${scale})`">
              <g :class="{ waddling: walking }">
                <g transform="scale(0.030) translate(-1025 -1880)">
                  <path d="M906,224l5,1l14,11l10,8l19,14l16,13l13,10l14,11l13,10l10,8l13,10l17,13l7,5l4-1l7-11l18-27l15-23l11-17l10-14l12-18l2-2l4,1l8,26l12,42l7,23l14,49l9,29l-1,5l-12,8l2,4l16,15l8,7l14,12l11,10l8,7l11,10l4,1l13-2l62-9l16-3l39-6l4,0l1,3l-11,17l-17,26l-15,23l-17,26l-10,15l-11,17l-3,5l1,4l9,9l7,8l10,10l7,8l16,17l11,12l-1,4l-7,1l-41,0l-46,1l-2,5l-8,42l-9,44l-4,17l-4,11l0,7l6,17l4,3l5,3l5,10l7,18l1,33l14,25l12,21l15,27l13,23l42,75l10,18l16,29l14,25l12,21l15,28l14,24l15,27l14,24l15,28l13,23l9,71l13,105l6,49l-1,4l-4-2l-10-9l-12-11l-13-12l-7-7l-8-7l-8-8l-8-7l-7-7l-8-7l-16-15l-10-9l-13-12l-24-22l-6-4l-2,3l-12,48l-8,29l-15,57l-12,45l-7,28l-13,49l-16,61l-10,39l0,5l21,13l22,14l20,13l7,3l49,8l43,9l34,9l22,8l16,8l10,7l7,8l2,4l0,7l-3,6l-5,6l-14,9l-23,10l-29,9l-29,7l-36,7l-44,7l-49,6l-53,5l-73,5l-48,2l-34,1l-58,1l-49,0l-68-1l-60-2l-56-3l-76-6l-55-6l-42-6l-51-9l-34-8l-26-8l-20-8l-15-8l-10-9l-4-8l1-7l4-6l10-9l21-11l16-6l41-11l44-9l38-6l55-7l19-2l0-3l-89,1l-116,0l0-4l7-8l12-13l15-15l7-8l8-8l7-8l15-15l7-8l12-12l7-8l11-11l7-8l13-13l14-16l0-235l-4,0l-19,14l-21,16l-17,12l-18,13l-16,12l-19,14l-18,13l-21,16l-17,12l-10,7l-3,0l1-7l18-64l15-53l10-35l15-53l5-15l16-33l13-28l14-28l11-23l14-29l16-33l13-28l14-28l11-24l14-28l13-28l14-29l8-16l9-19l1-11l0-116l5-6l15-8l26-12l2-2l10-36l14-49l14-48l7-26l12-40l1-7l-4-1l-12,4l-6-1l-7-10l-11-19l-15-26l-10-17l-12-19l-14-26l-9-15l-9-14l-4-8l-12-22l-4-7l1-4l9,3l30,13l48,21l20,8l30,14l20,8l4-2l10-43l16-74l3-11l2-10l7-30l9-39Z" fill="#B7A05E" />
                  <path d="M721,909l13,1l43,9l40,9l42,9l36,8l33,7l12,1l55,2l2,4l-6,27l-7,33l-6,26l-16,78l-6,26l-4,19l-5,24l-5,23l-6,28l-5,22l-9,43l-7,31l-5,26l-11,51l-4,21l5-3l17-16l7-7l8-7l11-11l8-7l17-17l8-7l7-7l8-7l13-13l8-7l7-7l8-7l11-11l8-7l15-14l10-10l8-7l8-8l3,1l1,36l1,1l9,1l10,0l1-1l1-10l2-45l1-9l12-12l2-1l17,0l2,2l2,76l22,1l2-68l1-11l5-3l9-1l1,1l-1,14l-2,18l-2,10l-2,19l-2,11l-4,30l-3,29l-3,18l-2,20l-1,3l-1,13l-2,11l-4,38l-1,2l-1,13l-2,11l-2,20l-1,3l-1,12l-2,11l-4,36l-2,11l-2,21l-2,11l-1,13l-3,9l-4-1l-19-14l-18-13l-16-12l-19-14l-13-10l-19-14l-21-16l-19-14l-21-16l-19-14l-17-13l-20-15l-17-13l-2,0l2,17l14,95l22,147l9,61l1,5l4-1l18-13l19-14l18-13l17-13l28-21l18-13l16-12l14-10l38-28l3,1l-10,16l-10,15l-13,19l-30,45l-29,43l-14,21l-7,10l1,5l9,9l7,8l12,13l7,8l10,11l9,11l7,7l7,8l3,4l-1,2l-201,1l-100,0l-5-8l-10-20l-10-19l-8-17l-9-16l-12-26l-4-6l-28,0l-76,1l-116,0l0-4l7-8l12-13l15-15l7-8l8-8l7-8l15-15l7-8l12-12l7-8l11-11l7-8l13-13l14-16l0-235l-4,0l-19,14l-21,16l-17,12l-18,13l-16,12l-19,14l-18,13l-21,16l-17,12l-10,7l-3,0l1-7l18-64l15-53l10-35l15-53l5-15l16-33l13-28l14-28l11-23l14-29l16-33l13-28l14-28l11-24l14-28l13-28l14-29l8-16l9-19Z" fill="#154B58" />
                  <path d="M1238,1211l8,0l9,10l11,15l1,2l3,39l1,1l12,0l4-2l0-9l4,0l22,28l12,15l13,17l8,10l13,17l13,16l2,5l3,1l-3,5l-12,48l-8,29l-15,57l-12,45l-7,28l-13,49l-16,61l-10,39l0,5l21,13l22,14l20,13l7,3l49,8l43,9l34,9l22,8l16,8l10,7l7,8l2,4l0,7l-3,6l-5,6l-14,9l-23,10l-29,9l-29,7l-36,7l-44,7l-49,6l-53,5l-73,5l-48,2l-34,1l-58,1l-49,0l-68-1l-60-2l-56-3l-76-6l-55-6l-42-6l-51-9l-34-8l-26-8l-20-8l-15-8l-10-9l-4-8l1-7l4-6l10-9l21-11l16-6l41-11l44-9l38-6l55-7l19-2l0-4l15,0l6,9l13,28l12,22l11,23l12,23l4,7l301,0l-1-4l-8-8l-7-8l-9-10l-7-8l-18-20l-7-8l-14-15l-1-5l14-20l29-44l14-20l11-17l12-18l13-19l19-29l1-2l-5,2l-17,13l-36,26l-16,12l-14,10l-13,10l-16,12l-21,16l-17,12l-19,14l-15,11l-4-1l-6-39l-18-120l-11-74l-13-88l1-5l4,2l19,14l13,10l16,12l21,16l19,14l96,72l19,14l18,13l16,12l3,0l2-8l2-21l1-3l3-29l2-11l4-36l1-3l1-12l2-11l2-20l1-3l1-13l2-10l4-38l1-3l1-13l2-10l2-21l2-10l5-45l3-22l2-10l2-19l1-3l3-25l2-7l1-1l5,0l2,5l7,66l1,1l21,0l1-1l3-43l2-27Z" fill="#83A6BE" />
                  <path d="M1189,1214l2,1l-1,14l-2,18l-2,10l-2,19l-2,11l-4,30l-3,29l-3,18l-2,20l-1,3l-1,13l-2,11l-4,38l-1,2l-1,13l-2,11l-2,20l-1,3l-1,12l-2,11l-4,36l-2,11l-2,21l-2,11l-1,13l-3,9l-4-1l-19-14l-18-13l-16-12l-19-14l-13-10l-19-14l-21-16l-19-14l-21-16l-19-14l-17-13l-20-15l-17-13l-2,0l2,17l14,95l22,147l9,61l1,5l4-1l18-13l19-14l18-13l17-13l28-21l18-13l16-12l14-10l38-28l3,1l-10,16l-10,15l-13,19l-30,45l-29,43l-14,21l-7,10l1,5l9,9l7,8l12,13l7,8l10,11l9,11l7,7l7,8l3,4l-1,2l-201,1l-100,0l-5-8l-10-20l-10-19l-8-17l-9-16l-12-26l-4-6l-28,0l-76,1l-116,0l0-4l7-8l12-13l15-15l7-8l8-8l7-8l15-15l7-8l12-12l7-8l11-11l7-8l13-13l14-16l0-235l-2-3l4,0l1,235l4-1l15-12l11-8l36-28l16-12l17-13l13-10l18-14l19-14l18-14l34-26l26-20l6-5l2-5l5-1l7-7l8-7l10-10l8-7l11-11l8-7l17-17l8-7l7-7l8-7l13-13l8-7l7-7l8-7l11-11l8-7l15-14l10-10l8-7l8-8l3,1l1,36l1,1l9,1l10,0l1-1l1-10l2-45l1-9l12-12l2-1l17,0l2,2l2,76l22,1l2-68l1-11l5-3Z" fill="#326C75" />
                  <path d="M906,224l5,1l14,11l10,8l19,14l16,13l13,10l14,11l13,10l10,8l13,10l17,13l7,5l4-1l7-11l18-27l15-23l11-17l10-14l12-18l2-2l4,1l8,26l12,42l7,23l14,49l9,29l-1,5l-12,8l2,4l16,15l8,7l14,12l11,10l8,7l11,10l4,1l13-2l62-9l16-3l39-6l4,0l1,3l-11,17l-17,26l-15,23l-17,26l-10,15l-11,17l-3,5l1,4l9,9l7,8l10,10l7,8l16,17l11,12l-1,4l-7,1l-41,0l-46,1l-2,5l-1,0l0-7l-4-2l-7-7l-7-5l-7-8l-26-26l0-2l-4-2l-18-18l-11-6l-16-9l-12-6l-19-10l-20-10l-14-8l-38-19l-19-10l-20-11l-4-2l-6,1l-9,12l-14,17l-9,11l-11,13l-9,12l-2,0l-2,4l-11,13l-9,11l-11,13l-8,10l-5,6l0,7l26,36l10,14l12,17l28,38l10,14l11,15l13,19l4,6l1,5l-5,3l-25,9l-23,9l-55,0l-30-1l-13-5l-18-6l-9-4l-18-6l-12-5l-24-8l-26-10l-4-4l2-11l8-29l14-49l14-48l7-26l12-40l1-7l-4-1l-12,4l-6-1l-7-10l-11-19l-15-26l-10-17l-12-19l-14-26l-9-15l-9-14l-4-8l-12-22l-4-7l1-4l9,3l30,13l48,21l20,8l30,14l20,8l4-2l10-43l16-74l3-11l2-10l7-30l9-39Z" fill="#326C75" />
                  <path d="M1238,1211l8,0l9,10l11,15l1,2l3,39l1,1l12,0l4-2l0-9l4,0l22,28l12,15l13,17l8,10l13,17l13,16l2,5l3,1l-3,5l-1,5l-1,0l0-8l-5,3l-12,13l-7,7l-7,8l-16,17l-15,16l-7,8l-14,14l-7,8l-14,15l-8,8l-7,8l-11,12l-14,15l-15,16l-7,8l-8,8l-7,8l-15,16l-10,10l-7,8l-11,12l-7,8l6,7l11,9l28,24l11,9l14,12l11,9l13,11l11,9l14,12l11,9l4,3l0,4l-33,8l-31,7l-50,12l-21,5l-12,3l-34,8l-12,3l-56,13l-2,0l1-7l10-14l29-44l14-20l11-17l12-18l13-19l19-29l1-2l-5,2l-17,13l-36,26l-16,12l-14,10l-13,10l-16,12l-21,16l-17,12l-19,14l-15,11l-4-1l-6-39l-18-120l-11-74l-13-88l1-5l4,2l19,14l13,10l16,12l21,16l19,14l96,72l19,14l18,13l16,12l3,0l2-8l2-21l1-3l3-29l2-11l4-36l1-3l1-12l2-11l2-20l1-3l1-13l2-10l4-38l1-3l1-13l2-10l2-21l2-10l5-45l3-22l2-10l2-19l1-3l3-25l2-7l1-1l5,0l2,5l7,66l1,1l21,0l1-1l3-43l2-27Z" fill="#86B1B7" />
                  <path d="M906,224l5,1l14,11l10,8l19,14l16,13l13,10l14,11l13,10l10,8l13,10l17,13l7,5l4-1l7-11l18-27l15-23l11-17l10-14l12-18l2-2l4,1l8,26l12,42l7,23l14,49l9,29l-1,5l-12,8l0,3l-7-2l-39,19l-41,20l-48,24l-23,11l-23,12l-12,5l-18,5l-16,5l-14,5l-13,4l-31,10l-13,4l-22,7l-18,5l-10,4l-3,6l-3-3l-9,2l-6,2l-6-1l-7-10l-11-19l-15-26l-10-17l-12-19l-14-26l-9-15l-9-14l-4-8l-12-22l-4-7l1-4l9,3l30,13l48,21l20,8l30,14l20,8l4-2l10-43l16-74l3-11l2-10l7-30l9-39Z" fill="#B7A160" />
                  <path d="M1266,872l5,1l12,22l12,21l15,27l13,23l42,75l10,18l16,29l14,25l12,21l15,28l14,24l15,27l14,24l15,28l13,23l9,71l13,105l6,49l-1,4l-4-2l-10-9l-12-11l-13-12l-7-7l-8-7l-8-8l-8-7l-7-7l-8-7l-16-15l-10-9l-13-12l-24-22l-5-4l-8-10l-22-28l-10-13l-11-14l-14-18l-8-10l-11-14l-6-8l-8-121l-13-181l-2-37l-1-13Z" fill="#164C59" />
                  <path d="M1016,496l4,1l14,7l22,12l38,19l22,12l22,11l19,10l24,13l11,6l5,4l7,8l48,48l8,7l5,4l0,13l-11,56l-8,38l-5,14l-3,4l-18-1l-11-1l-7-6l-6-1l-5,3l-3-2l-10,1l-86,19l-12,0l-36-3l-14,0l-1,10l0,11l-3,1l-51,0l-35-1l0-1l35-1l34-13l17-6l1-3l-4-8l-13-18l-9-13l-10-13l-6-9l-28-38l-12-17l-13-18l-12-17l-8-11l0-7l12-14l8-10l12-14l8-10l7-9l2,0l2-4l9-11l11-13l11-14l11-13l8-11Z" fill="#3F7780" />
                  <path d="M1189,1214l2,1l-1,14l-2,18l-2,10l-2,19l-2,11l-4,30l-3,29l-3,18l-2,20l-1,3l-1,13l-2,11l-4,38l-1,2l-1,13l-2,11l-2,20l-1,3l-1,12l-2,11l-4,36l-2,11l-2,21l-2,11l-1,13l-3,9l-4-1l-19-14l-18-13l-16-12l-19-14l-13-10l-19-14l-21-16l-19-14l-21-16l-19-14l-17-13l-20-15l-17-13l-3,0l1-7l5-1l7-7l8-7l10-10l8-7l11-11l8-7l17-17l8-7l7-7l8-7l13-13l8-7l7-7l8-7l11-11l8-7l15-14l10-10l8-7l8-8l3,1l1,36l1,1l9,1l10,0l1-1l1-10l2-45l1-9l12-12l2-1l17,0l2,2l2,76l22,1l2-68l1-11l5-3Z" fill="#438B97" />
                  <path d="M892,1445l2,2l13,88l19,127l15,101l1,5l4-1l18-13l19-14l18-13l17-13l28-21l18-13l16-12l14-10l38-28l3,1l-10,16l-10,15l-13,19l-30,45l-29,43l-14,21l-7,10l1,5l9,9l7,8l12,13l7,8l10,11l9,11l7,7l7,8l3,4l-1,2l-201,1l-100,0l-3-5l4-2l7-30l12-54l9-39l14-63l10-43l13-57l21-92l11-50Z" fill="#3E8894" />
                  <path d="M999,955l60,1l19,2l25,2l3,3l0,18l-9,133l-6,100l-1,41l-17,17l-8,7l-13,13l-8,7l-15,14l-8,8l-8,7l-7,7l-8,7l-13,13l-8,7l-7,7l-8,7l-17,17l-8,7l-11,11l-8,7l-10,10l-8,7l-2,2l-3,0l1-12l9-42l7-34l7-32l12-56l7-33l4-16l5-25l7-33l6-28l8-36l5-25l7-34l4-17l6-28l6-27Z" fill="#A6CAD0" />
                  <path d="M1369,1378l3,0l0,12l-9,35l-11,41l-22,83l-10,39l-13,49l-16,61l-10,39l0,5l21,13l22,14l20,13l9,7l12,7l25,16l26,18l7,4l13,9l2,1l-1,3l-90,0l-199-1l-5-5l-12-14l-10-13l-13-16l-9-11l1-4l15-4l23-5l15-4l50-12l30-7l39-9l3,0l-1-4l-22-18l-14-12l-13-11l-11-9l-13-11l-11-9l-28-24l-11-9l-11-10l6-8l9-9l7-8l11-12l11-11l7-8l30-32l7-8l8-8l7-8l15-16l7-8l11-11l7-8l14-15l11-11l7-8l12-13l16-17l12-13l7-7Z" fill="#448B97" />
                  <path d="M724,909l16,2l77,17l42,9l36,8l33,7l2,2l-3,3l-14,22l-11,17l-15,24l-13,20l-12,19l-14,22l-12,19l-11,17l-16,25l-24,38l-16,25l-11,17l-36,57l-14,22l-12,19l-10,16l-16,26l-9,14l-3,0l1-12l10-75l25-180l7-48l8-57l10-63l4-26Z" fill="#226F7B" />
                  <path d="M1238,1211l8,0l9,10l11,15l1,2l3,39l1,1l12,0l4-2l0-9l4,0l22,28l12,15l13,17l8,10l13,17l13,16l2,5l3,1l-3,5l-1,5l-1,0l0-8l-5,3l-12,13l-7,7l-7,8l-16,17l-15,16l-7,8l-14,14l-7,8l-14,15l-8,8l-7,8l-11,12l-14,15l-15,16l-7,8l-8,8l-7,8l-15,16l-10,10l-7,8l-11,12l-5,5l-3,0l1-21l2-11l3-29l2-11l4-36l1-3l1-12l2-11l2-20l1-3l1-13l2-10l4-38l1-3l1-13l2-10l2-21l2-10l5-45l3-22l2-10l2-19l1-3l3-25l2-7l1-1l5,0l2,5l7,66l1,1l21,0l1-1l3-43l2-27Z" fill="#A6CAD0" />
                  <path d="M766,759l1,4l0,2l5,2l44,16l15,5l8,3l11,4l15,6l20,7l5,2l30,1l0,1l-24,1l13,12l11,9l11,10l11,9l12,11l11,9l11,10l11,9l10,9l11,9l10,9l11,9l10,9l10,8l10,9l4,3l-64-1l-4,0l-55-2l-17-2l-56-12l-44-10l-42-9l-41-9l-12-2l-7,0l-3,3l0-126l5-6l15-8l26-12Z" fill="#BAA463" />
                  <path d="M1170,408l5,2l5,3l15,14l8,7l14,12l11,10l8,7l11,10l4,1l13-2l62-9l16-3l39-6l4,0l1,3l-11,17l-17,26l-15,23l-17,26l-10,15l-11,17l-3,5l1,4l9,9l7,8l10,10l7,8l16,17l11,12l-1,4l-7,1l-41,0l-46,1l-2,5l-1,0l0-7l-4-2l-7-7l-7-5l-7-8l-26-26l0-2l-4-2l-13-13l-4-5l3-3l-3-9l-14-71l-8-42l-5-25l-4-23l-2,0l0-2Z" fill="#407880" />
                  <path d="M1196,773l6,1l5,4l22,51l17,41l11,25l3,7l0,7l-2,2l-8,1l0,2l-3,1l-2-1l2,8l-3,4l0,5l5,4l-6,5l-5,5l0-2l-7,0l-1,2l-4,0l-2,4l9-3l4,3l-5,3l-4,3l-1-2l1-3l-10,1l-1,8l-4,1l-5-2l1-3l3-3l-5,0l-2,1l-5-1l0,3l-2,8l-7-2l0-2l-5,1l-4-1l-1-7l-6-1l-1-6l-3,0l-6-1l-2-1l0,4l7,0l0,3l-1,2l-5,1l-9-1l0,7l-1,2l-2,0l-1,7l-1,5l-3-6l-3-2l-1,1l-5-2l-5-4l-7-1l-2-5l-4,0l0-4l-1-1l-2,4l-1-2l-2,6l-3,5l-4-4l-1-3l-2-1l-21-60l-16-45l-10-28l-3-5l-26-1l-1-2l2,0l-1-2l0-9l2-10l2-1l12,0l36,3l12,0l68-15l22-5l6,0l4,2Z" fill="#BAA362" />
                  <path d="M1017,497l6,1l22,12l33,17l19,10l16,8l19,10l17,9l12,6l20,11l11,6l2,2l-1,5l-11,13l-8,10l-2,0l-2,5l-6,7l-2,0l-2,5l-12,14l-9,11l-28,34l-8,10l-14,17l-9,11l-9,10l-8,10l-12,14l-18,22l-3,0l-1-25l-1-3l-1-33l-2-35l-1-4l-1-35l-2-37l-1-7l-2-36l-1-35l-1-4l0-35Z" fill="#A6CAD0" />
                  <path d="M1272,1742l7,0l10,5l21,13l34,22l9,7l12,7l25,16l26,18l7,4l13,9l2,1l-1,3l-90,0l-199-1l-5-5l-12-14l-10-13l-13-16l-9-11l1-4l15-4l23-5l15-4l50-12l30-7Z" fill="#326C75" />
                  <path d="M909,626l4,1l26,36l10,14l12,17l28,38l10,14l11,15l13,19l4,6l1,5l-5,3l-25,9l-23,9l-55,0l-30-1l-13-5l-18-6l-9-4l-18-6l-12-5l-10-3l-2-5l14-20l9-14l11-17l32-48l7-10l22-34Z" fill="#154B58" />
                  <path d="M696,368l9,3l30,13l48,21l20,8l30,14l15,6l2,5l10,1l20,9l31,14l64,28l12,5l6-2l16-8l13-6l3,1l-22,11l-8,5l-11,4l-18,5l-16,5l-14,5l-13,4l-31,10l-13,4l-22,7l-18,5l-10,4l-3,6l-3-3l-9,2l-6,2l-6-1l-7-10l-11-19l-15-26l-10-17l-12-19l-14-26l-9-15l-9-14l-4-8l-12-22l-4-7Z" fill="#B6A161" />
                  <path d="M940,1772l7,0l65,26l8,4l12,12l7,8l12,13l7,8l10,11l9,11l7,7l7,8l3,4l-1,2l-201,1l-96,0l0-4l15-12l17-13l18-14l21-16l20-15l18-14l17-13l13-10Z" fill="#326C75" />
                  <path d="M657,1623l4,2l16,33l14,27l8,17l8,15l8,16l18,37l-1,3l-102,3l-116,0l0-4l7-8l12-13l15-15l7-8l8-8l7-8l15-15l7-8l12-12l7-8l11-11l7-8l13-13l4-5l5-3Z" fill="#174C59" />
                  <path d="M1016,496l3,1l-2,1l0,35l1,4l1,35l2,36l1,7l2,37l1,35l1,4l2,35l1,33l1,3l0,25l3,1l2,3l-5,1l-1,10l0,11l-3,1l-51,0l-35-1l0-1l35-1l34-13l17-6l1-3l-4-8l-13-18l-9-13l-10-13l-6-9l-28-38l-12-17l-13-18l-12-17l-8-11l0-7l12-14l8-10l12-14l8-10l7-9l2,0l2-4l9-11l11-13l11-14l11-13l8-11Z" fill="#3E8894" />
                  <path d="M845,542l4,0l4,7l10,13l16,21l13,17l10,13l6,8l4,0l0,5l-5,3l-10,16l-48,72l-13,20l-20,30l-7,10l0,4l-10-3l-29-11l-4-4l2-11l8-29l14-49l14-48l7-26l12-40l4-10l3-3Z" fill="#336C75" />
                  <path d="M906,224l5,1l9,7l0,1l-5,0l-3-3l-4-1l9,28l9,31l9,29l15,49l14,46l15,49l10,32l-3,3l-31-14l-30-13l-27-12l-20-9l-18-8l-10-2l-2-4l7,1l2-2l10-43l16-74l3-11l2-10l7-30l9-39Z" fill="#C9B277" />
                  <path d="M894,812l46,0l35,1l52,0l1,1l26,1l4,6l18,51l17,48l13,37l0,4l-40-3l-7-3l-7-7l-14-11l-11-10l-11-9l-30-26l-28-24l-10-9l-11-9l-11-10l-11-9l-11-10l-10-8Z" fill="#A18A49" />
                  <path d="M1266,951l2,2l13,51l18,71l16,64l9,35l17,66l15,60l11,42l6,26l-1,4l-10-13l-11-14l-10-13l-22-28l-8-10l-10-13l-13-16l-1-2l-8-121l-13-181Z" fill="#336D75" />
                  <path d="M1194,590l3,1l7,8l48,48l4,3l3,5l3,3l-2,4l-22,12l-23,13l-27,15l-14,8l-23,13l-27,15l-23,13l-36,20l-17,10l-8,4l-6,1l2-4l13-15l9-11l11-13l9-11l9-10l11-14l11-13l11-14l11-13l11-14l9-10l10-13l7-8l4-6l5-5l12-14l4-5Z" fill="#418995" />
                  <path d="M1380,459l2,0l-2,7l-12,19l-10,15l-15,23l-17,26l-10,15l-11,17l-3,5l1,4l9,9l7,8l10,10l7,8l16,17l7,8l1,4l-7-1l-27-11l-5-5l-9-10l-8-7l-12-11l-14-10l-11-5l-13-1l-54-2l0-4l8-7l16-11l18-13l28-20l20-14l18-13l18-12l20-14l18-13Z" fill="#5F1D15" />
                  <path d="M1008,490l5,3l1,4l-10,13l-14,17l-9,11l-11,13l-9,12l-2,0l-2,4l-11,13l-9,11l-11,13l-8,10l-7,8l-4-1l-14-18l-15-20l-14-18l-15-20l0-4l20-6l18-6l21-6l23-8l14-4l16-5l18-6l11-3l10-5Z" fill="#154B58" />
                  <path d="M1381,454l4,0l1,3l-4,6l-1-2l1-2l-12,8l-34,24l-20,14l-15,10l-18,13l-17,12l-14,10l-17,12l-18,13l-14,10l-3,0l1-5l17-36l12-25l12-26l5-11l0-8l17-2l62-9l16-3Z" fill="#B6A161" />
                  <path d="M1268,1743l6,0l0,3l-16,13l-13,10l-32,26l-14,11l-13,11l-17,13l-14,11l-5,4l-5-1l-13-16l-11-14l-13-16l-9-11l1-4l15-4l23-5l15-4l50-12l30-7Z" fill="#154B58" />
                  <path d="M1202,591l22,0l30,1l13,1l14,7l13,10l15,14l9,8l6,8l21,9l10,4l4,0l1-2l3,3l-1,4l-7,1l-41,0l-46,1l-2,5l-1,0l-2-9l-61-61Z" fill="#B6A264" />
                  <path d="M1209,607l5,1l7,8l31,31l4,3l3,5l3,3l-2,4l-22,12l-23,13l-27,15l-12,7l-2-1l2-6l1-12l3-5l5-1l2-7l3,0l-1,2l2,0l1,2l6-2l-2-7l-9-1l-2-1l-2-10l0-7l2-10l2,0l1-5l3-2l3,5l2,4l7,1l-4-6l-4-4l1-7l0-4l-2-1l-1-6l2-4l2,0l1-2l3-1l3-3Z" fill="#3E8894" />
                  <path d="M1189,1214l2,1l-1,14l-2,18l-2,10l-2,19l-2,11l-3,17l-3,5l-6,1l-6,0l-7-2l-6-2l-3-6l-2-2l-5-13l-1-4l2-4l-2-4l-3-1l0-3l-3,0l-1,3l-5,2l-1-4l1-2l-2-1l0,3l-7,4l-3,1l0,16l-2,6l-2,2l-14,0l-5-1l0-2l18,0l1-1l1-10l2-45l1-9l12-12l2-1l17,0l2,2l2,76l22,1l2-68l1-11l5-3Z" fill="#438790" />
                  <path d="M1208,780l24,2l6,0l2-2l2,9l5,14l4,3l5,3l5,10l7,18l1,35l-3,0l0,16l-2,23l-2,0l-4-11l-10-23l-19-45l-13-31l-8-18Z" fill="#A28D4F" />
                  <path d="M1106,960l2,4l0,16l-2,17l-2,37l-5,81l-1,8l-2,40l-2,27l-2,35l1,67l1,1l16,1l3-54l2-20l4-4l29,0l3,3l1,18l1,56l1,1l16,0l1-1l0-20l2-45l1-10l3-4l8-2l13,0l3,3l2,13l1,17l2,18l3,21l19,1l1-8l4-62l3-5l2-1l25-1l4,2l1,2l2,40l2,23l4,2l9-1l-1-23l-5-80l-6-86l-1-21l-1-8l-1-20l2-1l2,21l8,114l6,91l1,3l-1,1l0,9l-5,3l-12,0l-2-2l-3-39l-6-9l-11-14l-3-3l-8,0l-2,3l-3,41l-2,29l-2,2l-21,0l-2-2l-7-66l-1-4l-8,0l-12,2l-1,1l-1,11l-2,66l-3,3l-18-1l-3-3l-2-74l-1-1l-17,0l-8,7l-5,5l-2,28l-1,26l-1,10l-2,2l-10,0l-9-1l-2-2l-1-39l1-41l8-130l7-103l0-18l-1-2Z" fill="#ADA575" />
                  <path d="M1194,590l3,1l7,8l8,8l-3,1l-7,1l-1,3l-6,3l-1,9l3,1l0,9l-1,4l4,2l3,4l0,2l-8,0l-2-5l-2-4l-3,3l-1,3l-2,0l-1,10l-9,46l-1,6l-3,0l-4-19l0-3l-3-1l-2-10l-2-3l-3-1l0-3l-8-2l-2,0l0-3l-2-3l-6,4l-2,1l2-4l12-14l10-13l7-8l4-6l5-5l12-14l4-5Z" fill="#448B96" />
                  <path d="M1060,569l5,2l17,11l23,14l3,2l10-1l39-8l16-3l6,0l0,2l-25,11l-32,14l-18,8l-5-2l-8-7l-12-11l-8-7l-9-7l-16,8l-17,9l-3,0l2-4l30-30Z" fill="#6EA1AA" />
                  <path d="M1025,691l1,0l2,35l1,33l1,3l0,25l3,1l2,3l-5,1l-1,10l0,11l-3,1l-51,0l-35-1l0-1l35-1l34-13l17-6l1-3l-4-8l-13-18l-9-13l-5-6l0-5l5-4l2,0l0-2l3-3l2,0l1-4l5-1l0,2l8-3l3,2Z" fill="#448A96" />
                  <path d="M880,680l5,5l4,5l9,12l22,28l7,9l38,19l23,11l32,16l0,2l-16-4l-16-5l-25-7l-46-13l-4-5l-9-19l-5-11l-13-28l-6-11Z" fill="#699DA6" />
                  <path d="M1202,591l22,0l30,1l13,1l14,7l13,10l15,14l9,8l5,6l0,2l-5-1l-28-11l-50-20l-34-14Z" fill="#C33E3A" />
                  <path d="M1189,1214l2,1l-1,14l-2,18l-2,10l-2,19l-2,11l-3,17l-3,5l-6,1l-6,0l-7-2l-6-2l-3-6l-1-7l2,0l-2-27l0-45l-1-1l-16-1l0-1l17,0l2,2l2,76l22,1l2-68l1-11l5-3Z" fill="#4C878C" />
                  <path d="M1191,603l2,0l-1,10l-16,80l-2,12l-3,0l-5-25l-4-21l0-6l15-26Z" fill="#83AFB6" />
                  <path d="M1271,1037l1,0l2,21l8,114l6,91l1,3l-1,1l0,9l-5,3l-12,0l-2-2l-3-39l-6-9l-11-14l-3-3l-8,0l-2,3l-2,0l2-5l2-1l25-1l4,2l1,2l2,40l2,23l4,2l9-1l-1-23l-5-80l-6-86l-1-21l-1-8l-1-20Z" fill="#909671" />
                  <path d="M1074,740l7,1l3,7l4,4l6,2l-5,4l-19,10l-15,9l-15,8l-6,1l2-4l13-15l9-11l7-8l8-7Z" fill="#3F8894" />
                  <path d="M1128,1219l18,0l2,2l0,19l-1,17l-2,3l-1-6l-3-1l0-2l-3-1l0-2l-2,0l-1,3l-2,0l0-2l-6-2l0,2l-2,0l-4-12l-3-1l-1-7l10-9Z" fill="#448B96" />
                  <path d="M1106,960l2,4l0,16l-2,17l-2,37l-5,81l-1,8l-2,40l-2,27l-2,35l1,67l1,1l16,1l3-53l2-1l0,19l-1,26l-1,10l-2,2l-10,0l-9-1l-2-2l-1-39l1-41l8-130l7-103l0-18l-1-2Z" fill="#AEA36F" />
                  <path d="M719,904l9,3l18,3l36,8l22,5l18,4l38,8l26,6l43,9l26,1l12,1l28,0l17,1l47,1l4,3l-64-1l-4,0l-55-2l-17-2l-56-12l-44-10l-42-9l-41-9l-12-2l-7,0l-2,1Z" fill="#AAA16E" />
                  <path d="M1032,791l12,0l36,3l0,4l-20,4l-4,2l-1,8l-2,2l-23,0l-2-3l0-9l2-10Z" fill="#9ABFC3" />
                  <path d="M1025,782l3,3l2,4l-1,22l0,2l-3,1l-51,0l-35-1l0-1l35-1l34-13l17-6l1-3Z" fill="#3B7075" />
                  <path d="M1189,1214l2,1l-1,14l-2,18l-2,10l-2,19l-1,0l-1-7l-4,2l-2,3l0-56l5-3Z" fill="#448893" />
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <!-- Barre d'information inférieure -->
      <section class="guide" aria-label="Événement sélectionné ou à proximité">
        <div aria-live="polite">
          <template v-if="activePreview">
            <h2><span>{{ activePreview.year }}</span> {{ activePreview.title }}</h2>
            <p>{{ activePreview.question }}</p>
          </template>
          <p v-else>Cliquez directement sur un objet, utilisez la frise chronologique ou approchez l’explorateur pour découvrir 2039 à 2047.</p>
        </div>
        <button v-if="nearby" type="button" @click="explore">Explorer <kbd>E</kbd></button>
      </section>
      <p class="controls"><span>Flèches ou ZQSD pour marcher · </span>Cliquez sur un objet ou une année pour ouvrir sa fiche.</p>
    </article>

    <!-- Fenêtre modale holographique sombre -->
    <div
      v-if="notice"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="p5-notice-title"
      @click.self="closeNotice"
    >
      <div class="modal-shell">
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

          <h2 id="p5-notice-title" class="modal-title">{{ notice.title }}</h2>

          <div class="modal-metric-banner">
            <span class="metric-dot"></span>
            <span>Repère prospectif : <strong>{{ notice.metric }}</strong></span>
          </div>

          <div class="modal-card-block">
            <h3>Scénario & avancée clé</h3>
            <p>{{ notice.note }}</p>
          </div>

          <div class="modal-card-block impact-block">
            <h3>Impact civilisationnel</h3>
            <p>{{ notice.impact }}</p>
          </div>

          <div class="modal-actions">
            <button type="button" class="step-btn" @click="stepNotice(-1)">← Précédent</button>
            <span class="step-counter">{{ currentNoticeIndex + 1 }} / {{ exhibits.length }}</span>
            <button type="button" class="step-btn" @click="stepNotice(1)">Suivant →</button>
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
  --gold: #fbbf24;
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
    radial-gradient(ellipse at 50% 45%, #0c2b52 0%, var(--night) 73%);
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
  margin: 0 0 14px;
}

.title-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

h1 {
  margin: 0;
  font-size: clamp(1.4rem, 3.1vw, 2.35rem);
  line-height: 1.12;
  text-shadow: 0 0 18px #2fd0ff65;
}

h1 span,
header p,
h2 span {
  color: var(--ice);
}

.timeline-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.year-pill {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 7px;
  background: #07162b;
  border: 1px solid #3abce744;
  color: #8bbad0;
}

.year-pill.explored {
  border-color: var(--cyan);
  color: #ffffff;
  background: #0f3652;
}

.year-pill.active {
  border-color: var(--gold);
  color: #fef08a;
  box-shadow: 0 0 8px rgba(251, 191, 36, 0.35);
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

header p.complete {
  color: #fde047;
  text-shadow: 0 0 10px rgba(250, 204, 21, 0.45);
}

.star-badge {
  margin-left: 4px;
  color: #fde047;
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
  font-size: 13.5px;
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

.exhibit-group:hover .fx-glow,
.active .fx-glow,
.seen .fx-glow {
  filter: drop-shadow(0 0 7px #38bdf8);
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

.modal-badge {
  color: var(--ice);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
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
    font-size: 16px;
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