<script setup lang="ts">
useHead({
  title: 'Salon 2030–2038 · Le Bureau du Futur',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600;700&display=swap' },
  ],
})

const exhibits = [
  {
    id: 'ai',
    year: 2030,
    x: 260,
    y: 228,
    badge: 'INTELLIGENCE ARTIFICIELLE',
    metric: 'Agents autonomes 24/7',
    title: 'Explosion de l’IA',
    question: 'Que se passe-t-il quand des essaims d’IA autonomes accélèrent la recherche ?',
    note: 'En 2030, les modèles multimodaux et agents autonomes franchissent un seuil critique : ils conçoivent des logiciels complets, pilotent des simulations scientifiques en continu et tournent localement sur des puces basse consommation.',
    impact: 'Compression de plusieurs décennies de R&D en quelques années seulement, orientant le rôle humain vers la supervision stratégique et la création.',
  },
  {
    id: 'quantum',
    year: 2031,
    x: 455,
    y: 228,
    badge: 'INFORMATIQUE QUANTIQUE',
    metric: '> 1 000 000 Qubits',
    title: 'PC quantique',
    question: 'Comment refroidir et stabiliser des milliers de qubits logiques ?',
    note: 'Grâce à la correction d’erreurs quantiques à grande échelle, les cryostats dépassent le million de qubits physiques. Ils résolvent en quelques minutes des simulations moléculaires impossibles pour les supercalculateurs classiques.',
    impact: 'Migration mondiale obligatoire vers la cryptographie post-quantique (PQC) et découverte accélérée de nouveaux matériaux supraconducteurs.',
  },
  {
    id: 'cancer',
    year: 2033,
    x: 650,
    y: 228,
    badge: 'MÉDECINE & BIOTECH',
    metric: 'Vaccin ARNm en 48h',
    title: 'Guérison du cancer',
    question: 'Comment l’IA et l’ARNm ciblent-ils uniquement les cellules tumorales ?',
    note: 'La combinaison du séquençage génomique instantané, des vaccins thérapeutiques à ARNm sur mesure conçus en 48 heures et des nanorobots ciblés permet d’éliminer les tumeurs sans détruire les tissus sains.',
    impact: 'Fin des chimiothérapies lourdes généralisées et hausse historique de l’espérance de vie en bonne santé.',
  },
  {
    id: 'fusion',
    year: 2034,
    x: 520,
    y: 318,
    badge: 'ÉNERGIE & CLIMAT',
    metric: 'Gain net Q > 15 · 0 CO₂',
    title: '1ère centrale à fusion nucléaire',
    question: 'Comment reproduire l’énergie des étoiles sur le réseau électrique ?',
    note: 'Équipé d’aimants supraconducteurs à haute température, le premier réacteur commercial à confinement magnétique injecte de l’électricité nette en continu grâce à la fusion deutérium-tritium.',
    impact: 'Production d’énergie abondante, pilotable, sans émissions de gaz à effet de serre et sans déchets radioactifs à vie longue.',
  },
  {
    id: 'gov-ai',
    year: 2035,
    x: 195,
    y: 385,
    badge: 'GOUVERNANCE & SOCIÉTÉ',
    metric: '100 % Auditable & Open-Source',
    title: '1er pays avec une IA au gouvernement',
    question: 'Une intelligence artificielle auditée peut-elle piloter un ministère ?',
    note: 'Un État pionnier intègre officiellement une IA souveraine au sein de son gouvernement pour simuler l’impact budgétaire, écologique et social de chaque projet de loi avant son vote.',
    impact: 'Transparence algorithmique totale contrôlée par des assemblées citoyennes, réduisant drastiquement les gaspillages publics.',
  },
  {
    id: 'mars',
    year: 2036,
    x: 365,
    y: 385,
    badge: 'EXPLORATION SPATIALE',
    metric: 'Base Arcadia Planitia',
    title: '1ère mission vers Mars avec sa base',
    question: 'Comment survivre et produire son carburant sur la planète rouge ?',
    note: 'Après six mois de transit, un équipage international installe les premiers dômes pressurisés imprimés en 3D à partir du régolithe martien et produit localement oxygène et méthane grâce à la glace souterraine.',
    impact: 'L’humanité devient une espèce multiplanétaire et valide les technologies de recyclage en circuit fermé.',
  },
  {
    id: 'y2k38',
    year: 2038,
    x: 720,
    y: 362,
    badge: 'SYSTÈMES CRITIQUES 32-BITS',
    metric: '19 Janv. 2038 · 03:14:07 UTC',
    title: 'Bug de l’an 2038 (PC 32-bits)',
    question: 'Pourquoi les systèmes 32-bits reviennent-ils brutalement en 1901 ?',
    note: 'Le 19 janvier 2038 à 03:14:07 UTC, le compteur de temps Unix stocké sur un entier signé de 32 bits atteint 2 147 483 647 secondes et bascule en négatif (-2 147 483 648), renvoyant les machines non patchées au 13 décembre 1901.',
    impact: 'Remplacement critique des anciens équipements embarqués 32-bits (automates, routeurs, avionique) au profit d’horloges 64-bits.',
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

const scale = computed(() => 1 + 0.085 * Math.max(0, ...seen.value.map(year => exhibits.findIndex(item => item.year === year) + 1)))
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
    const stride = target ? Math.min(step, length) : step
    position.value = floorPoint({ x: position.value.x + stride * dx / length, y: position.value.y + stride * dy / length })
    if (Math.abs(dx) > 0.1) facing.value = Math.sign(dx)
  }
  if (target && length <= step) destination.value = undefined
  frame = requestAnimationFrame(tick)
}

function movePioToExhibit(exhibit: Exhibit) {
  const approach = floorPoint({ x: exhibit.x, y: exhibit.y + 32 })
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
        <h1><span>Salon 2030–2038</span><span class="separator"> · </span>Le Bureau du Futur</h1>
        <div class="header-meta">
          <p>{{ seen.length }} / 7 prédictions explorées</p>
          <nav class="room-links" aria-label="Navigation des salles">
            <NuxtLink to="/p3" :prefetch="false">← P3</NuxtLink>
            <NuxtLink to="/" :prefetch="false">Accueil</NuxtLink>
            <NuxtLink to="/p5" :prefetch="false">P5 →</NuxtLink>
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

          <!-- Baie vitrée panoramique sur l'espace et Mars -->
          <g aria-hidden="true">
            <rect x="234" y="62" width="638" height="114" rx="4" fill="url(#p4-space)" stroke="#55c7eb" stroke-width="1.5" />
            <clipPath id="p4-window-clip">
              <rect x="234" y="62" width="638" height="114" rx="4" />
            </clipPath>
            <g clip-path="url(#p4-window-clip)">
              <circle cx="812" cy="154" r="46" fill="url(#p4-mars-glow)" />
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
            :key="item.year"
            :transform="`translate(${item.x} ${item.y})`"
            class="exhibit-group"
            :class="{ active: nearby?.year === item.year || notice?.year === item.year, seen: seen.includes(item.year) }"
            role="button"
            tabindex="0"
            :aria-label="`${item.year} : ${item.title}. Cliquer pour afficher la prédiction.`"
            @click.stop="inspectFromClick(item)"
            @keydown.enter.stop="inspectFromClick(item)"
          >
            <ellipse cy="3" rx="59" ry="15" fill="#020b1d" opacity=".62" />
            <use href="#p4-plinth" />
            <path class="pedestal-light" d="M-46 -14H37" stroke="#4292ae" stroke-width="2" />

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

            <text class="year" x="-4" y="2" text-anchor="middle">{{ item.year }}</text>
          </g>

          <!-- Cible de déplacement au sol -->
          <circle v-if="destination" :cx="destination.x" :cy="destination.y" r="8" class="target" />

          <!-- Pingouin Low-Poly Couronné -->
          <g :transform="`translate(${position.x} ${position.y})`" style="pointer-events: none;">
            <ellipse :rx="15 * scale" :ry="4.5 * scale" fill="#020b1d" opacity=".8" />
            <g :transform="`scale(${scale * facing} ${scale})`">
              <g :class="{ waddling: walking }">
                <g
                  transform="scale(0.028) translate(-615 -3377)"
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
      <section class="guide" aria-label="Prédiction sélectionnée ou à proximité">
        <div aria-live="polite">
          <template v-if="nearby">
            <h2><span>{{ nearby.year }}</span> {{ nearby.title }}</h2>
            <p>{{ nearby.question }}</p>
          </template>
          <p v-else>Cliquez directement sur un objet du bureau du futur ou approchez le pingouin pour explorer les prédictions 2030–2038.</p>
        </div>
        <button v-if="nearby" type="button" @click="explore">Explorer <kbd>E</kbd></button>
      </section>
      <p class="controls"><span>Flèches ou ZQSD pour marcher · </span>Cliquez sur un objet pour ouvrir sa prédiction ou sur le sol pour déplacer le pingouin.</p>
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