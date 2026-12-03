<script setup lang="ts">
useHead({
  title: 'Salon 2014–2022 · Le monde en sept objets',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;600&display=swap' },
  ],
})

const exhibits = [
  { year: 2015, x: 254, y: 223, title: 'Le retour de Falcon 9', question: 'Pourquoi récupérer le premier étage d’une fusée ?', note: 'En décembre 2015, le premier étage de Falcon 9 revient se poser debout après un lancement orbital. Le récupérer permet de le préparer pour un autre vol.' },
  { year: 2016, x: 445, y: 223, title: 'Pokémon GO', question: 'Comment un jeu peut-il transformer une rue en terrain d’exploration ?', note: 'Pokémon GO associe la carte du monde réel à une chasse aux créatures virtuelles. Dans ce salon, le téléphone révèle une créature inventée aux oreilles lumineuses.' },
  { year: 2017, x: 634, y: 223, title: 'Face ID sur l’iPhone X', question: 'Quelle forme le téléphone reconnaît-il pour se déverrouiller ?', note: 'L’iPhone X introduit Face ID, qui s’appuie sur une carte de profondeur du visage. Cette animation du musée simule la reconnaissance de Pio.' },
  { year: 2019, x: 480, y: 328, title: 'Première image d’un trou noir', question: 'Que voit-on briller autour de l’ombre du trou noir ?', note: 'En 2019, l’Event Horizon Telescope publie une image de l’ombre du trou noir de la galaxie M87. L’anneau lumineux provient de la matière chaude qui l’entoure.' },
  { year: 2020, x: 185, y: 389, title: 'Pandémie de Covid-19', question: 'Comment témoigner son soutien quand chacun reste chez soi ?', note: 'Pendant les confinements, des habitants se retrouvent à leurs fenêtres pour soutenir les soignants. Dans cette rue miniature, les fenêtres s’illuminent en signe de solidarité.' },
  { year: 2021, x: 345, y: 389, title: 'Vaccination contre le Covid-19', question: 'Comment organiser l’accueil de nombreuses personnes dans un quartier ?', note: 'En 2021, des campagnes de vaccination se déploient à grande échelle. Dans la même rue miniature, un centre ouvre ses portes pour accueillir les habitants.' },
  { year: 2022, x: 733, y: 365, title: 'Huit milliards d’habitants', question: 'Que représente un point lumineux à l’échelle de la planète ?', note: 'Selon les estimations de l’ONU, la population mondiale atteint huit milliards de personnes en novembre 2022. Les points du globe évoquent les habitants de la planète.' },
]

type Point = { x: number, y: number }
type Exhibit = typeof exhibits[number]
const position = ref<Point>({ x: 535, y: 426 })
const destination = ref<Point>()
const scene = ref<SVGSVGElement>()
const dialog = ref<HTMLDialogElement>()
const notice = ref<Exhibit>()
const seen = ref<number[]>([])
const facing = ref(1)
const walking = ref(false)
const scale = computed(() => 1 + .085 * Math.max(0, ...seen.value.map(year => exhibits.findIndex(item => item.year === year) + 1)))
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const nearby = computed(() => {
  let nearest: Exhibit | undefined
  let range = 60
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
  const left = 213 - (depth - 195) * .53
  return { x: clamp(x, left + 13, left + 668), y: depth }
}

function moveTo(event: MouseEvent) {
  const matrix = scene.value?.getScreenCTM()
  if (!matrix) return
  destination.value = floorPoint(new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()))
}

function tick(now: number) {
  const step = Math.min(now - previous, 40) * .21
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
    if (Math.abs(dx) > .1) facing.value = Math.sign(dx)
  }
  if (target && length <= step) destination.value = undefined
  frame = requestAnimationFrame(tick)
}

async function explore() {
  const exhibit = nearby.value
  if (!exhibit || notice.value) return
  notice.value = exhibit
  if (!seen.value.includes(exhibit.year)) seen.value.push(exhibit.year)
  clearMovement()
  await nextTick()
  dialog.value?.showModal()
}

function clearMovement() {
  held.clear()
  destination.value = undefined
}

function keyDown(event: KeyboardEvent) {
  if (notice.value || event.altKey || event.ctrlKey || event.metaKey) return
  const key = event.key.toLowerCase()
  if (key === 'e' && !event.repeat && nearby.value) {
    event.preventDefault()
    void explore()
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
        <h1><span>Salon 2014–2022</span><span class="separator"> · </span>Le monde en sept objets</h1>
        <p>{{ seen.length }} / 7 objets découverts</p>
      </header>

      <div class="frame">
        <svg ref="scene" class="scene" viewBox="45 28 880 450" aria-label="Salle du musée en trois quarts. Touchez le sol pour déplacer Pio." @click="moveTo">
          <defs>
            <linearGradient id="p2-wall" x2="0" y2="1">
              <stop stop-color="#153d63" /><stop offset="1" stop-color="#0a213f" />
            </linearGradient>
            <linearGradient id="p2-floor" x2=".2" y2="1">
              <stop stop-color="#143a57" /><stop offset="1" stop-color="#08172f" />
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
          <path d="M92 404V312L197 111V201ZM228 60H878V181H228Z" fill="none" stroke="#599ec0" opacity=".48" />
          <path d="M78 304 213 45H893M91 319 224 61H878" fill="none" stroke="#62deff" class="cyan-glow" />
          <path d="M365 61V181M542 61V181M727 61V181" stroke="#347493" />
          <path d="M259 76H340M397 76H511M571 76H696M748 76H857" stroke="#91eaff" stroke-width="2" class="cyan-glow" />
          <path d="M97 373 191 194M240 180H877" stroke="#133b5e" stroke-width="8" />
          <path d="M111 350 145 285M153 268 187 203" stroke="#42a7cc" opacity=".55" />

          <g v-for="item in exhibits" :key="item.year" :transform="`translate(${item.x} ${item.y})`"
            :class="{ active: nearby?.year === item.year, seen: seen.includes(item.year) }">
            <ellipse cy="3" rx="59" ry="15" fill="#020b1d" opacity=".6" />
            <use href="#p2-plinth" />
            <path class="pedestal-light" d="M-46 -14H37" stroke="#4292ae" stroke-width="2" />

            <g v-if="item.year === 2015" class="rocket">
              <path d="M-8 -31V-102Q-8 -113 0 -120Q8 -113 8 -102V-31Z" fill="#dbeaf3" stroke="#fff" />
              <path d="M1 -110V-34H8V-102Z" fill="#82a2b7" />
              <path d="M-8 -43 -23 -25H-17L-5 -32M8 -43 23 -25H17L5 -32" fill="#aac7d6" stroke="#e8fbff" />
              <path d="M-8 -94H8M-8 -54H8" stroke="#344b64" stroke-width="4" />
              <path d="M-5 -31H5L7 -25H-7Z" fill="#6ba6c1" />
            </g>

            <g v-else-if="item.year === 2016">
              <rect x="-25" y="-109" width="50" height="83" rx="8" fill="#08182f" stroke="#8be9ff" stroke-width="2" />
              <rect x="-20" y="-101" width="40" height="66" rx="3" fill="#1e615f" />
              <path d="M-20 -87 20 -56M-20 -53 20 -83M-10 -101 7 -35" stroke="#69ad89" opacity=".7" />
              <g class="creature">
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
              <path class="scan" d="M-20 -88H20" stroke="#acfff1" stroke-width="2" />
              <text class="greeting" y="-44" font-size="8" text-anchor="middle" fill="#efffff">Bonjour, Pio !</text>
            </g>

            <g v-else-if="item.year === 2019">
              <ellipse cy="-63" rx="63" ry="54" fill="none" stroke="#e78b52" stroke-opacity=".48" stroke-dasharray="3 7" />
              <circle cy="-63" r="38" fill="#080a18" />
              <circle class="black-hole" cy="-63" r="37" fill="none" stroke="url(#p2-ring)" stroke-width="9" />
              <path d="M-36 -60A37 37 0 0 0 35 -50" stroke="#fff0bc" stroke-width="3" fill="none" />
            </g>

            <g v-else-if="item.year === 2020 || item.year === 2021">
              <path v-if="item.year === 2020" d="M-61 -24H211" stroke="#66849c" stroke-width="8" />
              <path v-if="item.year === 2020" d="M-61 -24H211" stroke="#e6bb72" stroke-dasharray="9 7" />
              <g v-if="item.year === 2020">
                <g v-for="(height, index) in [46, 61, 43]" :key="index" :transform="`translate(${index * 29 - 42} -31)`">
                  <rect :y="-height" width="26" :height="height" fill="#274561" stroke="#79a1ba" />
                  <path :d="`M0 ${-height}l13 -9 13 9Z`" fill="#44647d" />
                  <path class="windows" :style="{ animationDelay: index * .2 + 's' }" :d="`M5 ${-height + 9}h6v9H5Zm10 0h6v9h-6ZM5 ${-height + 25}h6v9H5Zm10 0h6v9h-6Z`" />
                </g>
              </g>
              <g v-else>
                <path d="M-43 -31V-75L-30 -86H44V-31Z" fill="#24506d" stroke="#81bbd0" />
                <path d="M-46 -73H47L38 -64H-49Z" fill="#9ad7e6" />
                <text x="0" y="-76" font-size="8" fill="#eaffff" text-anchor="middle">VACCINATION</text>
                <path d="M-13 -32V-60H13V-32Z" fill="#ccffe9" />
                <path class="doors" d="M-13 -32V-60H13V-32ZM0 -60V-32" fill="#15344c" stroke="#77b5c8" />
                <path d="M-33 -49H-21M-27 -55V-43" stroke="#a5ffde" stroke-width="3" />
              </g>
            </g>

            <g v-else>
              <circle class="earth" cy="-65" r="38" fill="url(#p2-earth)" stroke="#82ddff" />
              <ellipse cy="-65" rx="19" ry="38" fill="none" stroke="#7ee3ec" opacity=".5" />
              <path d="M-34 -80Q0 -66 34 -80M-34 -51Q0 -65 34 -51M-38 -65H38" stroke="#7ee3ec" opacity=".5" fill="none" />
              <path d="M-31 -81 -20 -84 -14 -76 -4 -73 -9 -63 -20 -62 -22 -54 -31 -66ZM-14 -59 -3 -59 5 -51 1 -40 -8 -34 -12 -47ZM5 -84 19 -91 32 -80 29 -69 17 -71 13 -59 6 -51 -1 -63 6 -70Z" fill="#65c7ae" />
              <g class="earth-lights" fill="#f3ffc1">
                <circle cx="-23" cy="-76" r="2" /><circle cx="-14" cy="-67" r="2" /><circle cx="-6" cy="-51" r="2" />
                <circle cx="9" cy="-79" r="2" /><circle cx="13" cy="-73" r="2" /><circle cx="23" cy="-78" r="2" />
              </g>
            </g>

            <text class="year" x="-4" y="2" text-anchor="middle">{{ item.year }}</text>
          </g>

          <circle v-if="destination" :cx="destination.x" :cy="destination.y" r="8" class="target" />
          <g :transform="`translate(${position.x} ${position.y})`">
            <ellipse :rx="14 * scale" :ry="4 * scale" fill="#020b1d" opacity=".8" />
            <g :transform="`scale(${scale * facing} ${scale})`">
              <g :class="{ waddling: walking }">
                <ellipse cx="-6" cy="-2" rx="6" ry="2.8" fill="#ffb751" />
                <ellipse cx="9" cy="-2" rx="6" ry="2.8" fill="#ffb751" />
                <path d="M-13 -12Q-15 -25 -8 -32Q-1 -39 8 -34Q17 -30 16 -18Q17 -4 5 -3Q-9 -1 -13 -12Z" fill="#0b1325" stroke="#7296ac" />
                <ellipse cx="4" cy="-15" rx="10" ry="11" fill="#eefaff" />
                <path d="M2 -32Q14 -34 15 -24Q5 -21 0 -25Q-2 -29 2 -32Z" fill="#eefaff" />
                <circle cx="10" cy="-28" r="2" fill="#0a1626" />
                <path d="M13 -27 22 -24 14 -21Z" fill="#ffba58" />
                <path d="M-10 -20Q0 -16 13 -21L13 -15Q2 -11 -9 -15L-11 -8 -18 -11 -15 -19Z" fill="#ff4c59" />
                <path d="M-8 -17Q1 -14 10 -17" fill="none" stroke="#ff98a0" />
              </g>
            </g>
          </g>
        </svg>
      </div>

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

      <dialog ref="dialog" aria-labelledby="p2-notice-title" @close="notice = undefined">
        <div v-if="notice" class="notice">
          <span class="notice-year">{{ notice.year }}</span>
          <h2 id="p2-notice-title">{{ notice.title }}</h2>
          <p>{{ notice.note }}</p>
          <form method="dialog"><button autofocus>Fermer <kbd>Échap</kbd></button></form>
        </div>
      </dialog>
    </article>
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
:global(body:has(.salon)) { margin: 0; background: #020b1d; }
.salon { width: min(100%, 1060px); }
header { display: flex; justify-content: space-between; align-items: end; gap: 12px; margin: 0 0 16px; }
h1 { margin: 0; font-size: clamp(1.45rem, 3.2vw, 2.45rem); line-height: 1.12; text-shadow: 0 0 18px #2fd0ff65; }
h1 span, header p, h2 span, .notice-year { color: var(--ice); }
header p { margin: 0; white-space: nowrap; font-size: .85rem; }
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
.active .pedestal-light { stroke: #b6fbff; filter: drop-shadow(0 0 4px var(--cyan)); }
.black-hole { filter: drop-shadow(0 0 12px #ff692e); }
.target { fill: #8be9ff29; stroke: var(--ice); stroke-dasharray: 3 3; }
.waddling { animation: waddle .25s ease-in-out infinite alternate; }
@keyframes waddle { to { transform: translateY(-2px) rotate(4deg); } }
.creature, .greeting, .scan { opacity: 0; }
.active .creature, .seen .creature { opacity: 1; animation: reveal .6s both; }
.active .greeting, .seen .greeting { opacity: 1; animation: reveal .35s .7s both; }
.active .scan, .seen .scan { animation: scan 1s both; }
@keyframes reveal { from { opacity: 0; } }
@keyframes scan {
  0% { opacity: 0; }
  20%, 72% { opacity: 1; }
  100% { opacity: 0; transform: translateY(28px); }
}
.windows { fill: #183044; transition: fill .45s; }
.active .windows, .seen .windows { fill: #ffd887; filter: drop-shadow(0 0 4px #ffbf60); animation: reveal .55s both; }
.doors { transition: transform .5s; }
.active .doors, .seen .doors { transform: scaleX(.24); }
.earth-lights { opacity: .16; transition: opacity .55s; }
.active .earth-lights, .seen .earth-lights { opacity: 1; filter: drop-shadow(0 0 4px #e6ff83); }
.active .earth, .seen .earth { filter: drop-shadow(0 0 9px #55dbff); }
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
.guide p, .notice p { margin: 0; line-height: 1.45; color: #c6e6f4; }
button {
  border: 1px solid var(--ice);
  border-radius: 0;
  background: #113850;
  color: #f0fcff;
  font: inherit;
  padding: 9px 13px;
  white-space: nowrap;
  cursor: pointer;
}
button:hover, button:focus-visible { background: #1a5270; outline: 2px solid var(--cyan); outline-offset: 3px; }
kbd { margin-left: .3em; font: inherit; font-size: .75em; color: var(--ice); }
.controls { margin: 12px 0 0; color: #b6d6e8; font-size: .85rem; text-align: center; }
dialog {
  width: min(410px, calc(100% - 32px));
  box-sizing: border-box;
  clip-path: var(--cut);
  border: 0;
  padding: 1px;
  color: inherit;
  background: var(--cyan);
}
dialog::backdrop { background: #010818bf; }
.notice { clip-path: var(--cut); background: #091d35; padding: 22px; }
.notice-year { display: block; margin-bottom: 8px; }
.notice form { margin-top: 18px; }
@media (max-width: 650px) {
  header { align-items: start; flex-direction: column; }
  h1 span:first-child { display: block; margin-bottom: 4px; font-size: .75em; }
  .separator { display: none; }
  .guide { flex-wrap: wrap; padding: 14px; }
  .year { font-size: 18px; }
}
@media (pointer: coarse) { .controls span, kbd { display: none; } }
@media (prefers-reduced-motion: reduce) {
  .waddling, .active .creature, .seen .creature, .active .greeting, .seen .greeting,
  .active .scan, .seen .scan, .active .windows, .seen .windows { animation: none; }
  .windows, .doors, .earth-lights { transition: none; }
}
</style>
