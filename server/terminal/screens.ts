// Les écrans de la version terminal du musée (ce que reçoit curl).
// Ils lisent les mêmes données que le site : catalog.ts et les coups de cœur partagés.
import { allExhibits, PIO_HEIGHT, PIO_STAGE, rooms, type Exhibit, type Room } from '../utils/catalog'
import { box, command, cut, pad, section, width, wrap, WIDTH, type Colors } from './layout'

export type Context = { c: Colors, origin: string, hearts: Record<string, number> }

const heartsOf = (ctx: Context, item: Exhibit) => ctx.hearts[item.key] ?? 0
const totalHearts = (ctx: Context) => allExhibits.reduce((sum, item) => sum + heartsOf(ctx, item), 0)
const plural = (count: number, one: string, many: string) => `${count} ${count > 1 ? many : one}`

// ─── Pio en ASCII, à quatre âges ──────────────────────────────────────────────

const PIO_ART: Record<string, string[]> = {
  bébé: [
    ' .-. ',
    '(o >)',
    ' \\_/ ',
    ' " " ',
  ],
  enfant: [
    '  .-.  ',
    ' (o  > ',
    ' /| |\\ ',
    '  \\_/  ',
    '  " "  ',
  ],
  ado: [
    '   .--.  ',
    '  ( o  > ',
    ' /|    |\\',
    '  |    | ',
    '   \\__/  ',
    '   "  "  ',
  ],
  adulte: [
    '    .---.   ',
    '   ( o   >  ',
    '  /|     |\\ ',
    ' / |     | \\',
    '   |     |  ',
    '    \\___/   ',
    '    "   "   ',
  ],
}

function pioArt(c: Colors, stage: string) {
  const art = PIO_ART[stage] ?? PIO_ART.adulte!
  const size = Math.max(...art.map(line => line.length))
  return art.map(line => [...line.padEnd(size)].map((char) => {
    if (char === ' ') return ' '
    if (char === '>' || char === '"') return c.yellow(char)
    if (char === 'o') return c.white(char)
    return c.cyan(char)
  }).join(''))
}

/** Plusieurs dessins côte à côte, alignés en bas, chacun centré dans sa colonne. */
function sideBySide(columns: string[][], columnWidth: number, indent: number) {
  const height = Math.max(...columns.map(column => column.length))
  const rows: string[] = []
  for (let row = 0; row < height; row++) {
    rows.push(' '.repeat(indent) + columns.map((column) => {
      const line = column[row - (height - column.length)] ?? ''
      return pad(line, columnWidth, 'center')
    }).join(''))
  }
  return rows
}

function bullet(text: string) {
  return wrap(text, WIDTH - 6).map((line, i) => (i ? '    ' : '  • ') + line)
}

function link(c: Colors, label: string, url: string) {
  return ['  ' + c.bold(label), '    ' + c.command(url)]
}

function mainCommands(ctx: Context) {
  const o = ctx.origin
  const list: [string, string][] = [
    ['Les 5 salles du musée et la frise 2006 → 2046', `curl -sL ${o}/salles`],
    ['Une salle et ses objets (de p1 à p5)', `curl -sL ${o}/p1`],
    ['La fiche d’un objet', `curl -sL ${o}/p1/1`],
    ['Donner un coup de cœur à cet objet', `curl -sL -d "coeur=1" ${o}/p1/1`],
    ['Le classement des coups de cœur', `curl -sL ${o}/coeurs`],
    ['Pio, la mascotte, salle par salle', `curl -sL ${o}/pio`],
    ['Le voyage de 2006 à 2046 (animation, 6 secondes)', `curl -sL ${o}/voyage`],
  ]
  return list.flatMap(([label, line]) => [...command(ctx.c, label, line), ''])
}

// ─── Accueil ─────────────────────────────────────────────────────────────────

export function home(ctx: Context) {
  const { c } = ctx
  const name = 'MUSÉE 06–46'
  const about = [
    '',
    c.bold('Un musée virtuel qui se visite comme un jeu, de 2006 à 2046.'),
    `Cinq salles, ${allExhibits.length} événements : le passé vécu, le futur imaginé.`,
    'Pio, notre pingouin guide, grandit au fil des années.',
    '',
    c.heart(`♥ ${plural(totalHearts(ctx), 'coup de cœur donné', 'coups de cœur donnés')} par le public`),
    '',
  ]
  const art = pioArt(c, 'adulte')
  return [
    '',
    ...box([
      c.title(name) + pad(c.dim('version terminal · 80 colonnes'), WIDTH - 4 - width(name), 'right'),
      'Voyage dans le temps, de 2006 à 2046',
    ], c.cyan),
    '',
    ...art.map((line, i) => '  ' + line + '   ' + (about[i] ?? '')),
    '',
    section(c, 'COMMANDES'),
    '',
    ...mainCommands(ctx),
    c.dim('  Sans couleurs : ajoutez ?couleur=non à la fin de l’adresse.'),
    c.dim('  Dans un navigateur, la même adresse affiche le site du musée.'),
    '',
  ]
}

// ─── Le hall : les deux portes, la frise et les salles ──────────────────────

function door(c: Colors, label: string, years: string, knobLeft: boolean, tone: (text: string) => string) {
  return [
    tone('┌───────────┐'),
    tone('│') + pad(c.bold(label), 11, 'center') + tone('│'),
    tone('│') + pad(c.dim(years), 11, 'center') + tone('│'),
    tone('│           │'),
    tone(knobLeft ? '│ ●         │' : '│         ● │'),
    tone('│           │'),
    tone('└───────────┘'),
  ]
}

function timeline(c: Colors) {
  const left = 3
  const span = 72
  const col = (year: number) => left + Math.round((year - 2006) / 40 * span)
  const bounds = [2006, 2014, 2022, 2030, 2038, 2046]
  const years = Array<string>(WIDTH).fill(' ')
  const line = Array<string>(WIDTH).fill(' ')
  for (const year of bounds) [...String(year)].forEach((char, i) => { years[col(year) - 2 + i] = char })
  for (let x = col(2006); x <= col(2046); x++) line[x] = '─'
  bounds.forEach((year, i) => { line[col(year)] = i === 0 ? '├' : i === bounds.length - 1 ? '┤' : '┼' })
  rooms.forEach((room, i) => {
    const label = ` ${room.id.toUpperCase()} `
    const middle = Math.round((col(bounds[i]!) + col(bounds[i + 1]!)) / 2) - 2
    ;[...label].forEach((char, j) => { line[middle + j] = char })
  })
  const now = col(2026)
  return [
    c.dim(years.join('').trimEnd()),
    c.blue(line.slice(0, now).join('')) + c.magenta(line.slice(now).join('').trimEnd()),
    ' '.repeat(now) + c.accent('▲ 2026 · vous êtes ici'),
  ]
}

export function hall(ctx: Context) {
  const { c, origin } = ctx
  return [
    '',
    ...box([
      c.title('LE HALL DU MUSÉE'),
      ...wrap('Deux portes : à gauche le passé, à droite le futur. Pio vous attend entre les deux.', WIDTH - 4),
    ], c.cyan),
    '',
    pad(c.accent('2026 · VOUS ÊTES ICI'), WIDTH, 'center'),
    '',
    ...sideBySide([
      door(c, 'PASSÉ', '2006–2026', false, c.blue),
      pioArt(c, 'ado'),
      door(c, 'FUTUR', '2026–2046', true, c.magenta),
    ], 17, 13),
    '',
    section(c, 'LA FRISE'),
    '',
    ...timeline(c),
    '',
    section(c, 'LES SALLES'),
    '',
    c.dim('  ' + pad('SALLE', 7) + pad('PÉRIODE', 12) + pad('THÈME', 33) + pad('OBJETS', 7, 'right') + pad('♥', 6, 'right')),
    ...rooms.map(room => '  '
      + pad(c.accent(room.id.toUpperCase()), 7)
      + pad(room.period, 12)
      + pad(cut(room.title, 31), 33)
      + pad(String(room.exhibits.length), 7, 'right')
      + pad(c.heart(String(room.exhibits.reduce((sum, item) => sum + heartsOf(ctx, item), 0))), 6, 'right')),
    '',
    section(c, 'ET MAINTENANT ?'),
    '',
    ...command(c, 'Passer la porte du passé (salle 1)', `curl -sL ${origin}/p1`),
    '',
    ...command(c, 'Passer la porte du futur (salle 3)', `curl -sL ${origin}/p3`),
    '',
  ]
}

// ─── Une salle ───────────────────────────────────────────────────────────────

export function room(ctx: Context, salle: Room) {
  const { c, origin } = ctx
  const index = rooms.indexOf(salle)
  const previous = rooms[index - 1]
  const next = rooms[index + 1]
  const lines = [
    '',
    ...box([
      c.accent(`SALLE ${salle.number}`) + c.dim('  ·  ') + c.bold(salle.period),
      c.title(salle.title),
      c.dim(`${salle.exhibits.length} objets · Pio ici : ${PIO_STAGE[salle.id]} (taille ${PIO_HEIGHT[salle.id]})`),
    ], c.cyan),
    '',
    c.dim('  ' + pad('N°', 4) + pad('ANNÉE', 7) + pad('ÉVÉNEMENT', 59) + pad('♥', 4, 'right')),
    ...salle.exhibits.map((item) => {
      const count = heartsOf(ctx, item)
      return '  '
        + pad(c.accent(String(item.number)), 4)
        + pad(String(item.year), 7)
        + pad(cut(item.title, 57), 59)
        + pad(count ? c.heart(String(count)) : c.dim('·'), 4, 'right')
    }),
    '',
    section(c, 'ET MAINTENANT ?'),
    '',
    ...command(c, 'Lire la fiche du premier objet', `curl -sL ${origin}/${salle.id}/1`),
    '',
  ]
  if (next) lines.push(...command(c, `Salle suivante : ${next.period}`, `curl -sL ${origin}/${next.id}`), '')
  if (previous) lines.push(...command(c, `Salle précédente : ${previous.period}`, `curl -sL ${origin}/${previous.id}`), '')
  lines.push(...command(c, 'Toutes les salles', `curl -sL ${origin}/salles`), '')
  return lines
}

// ─── La fiche d'un objet ─────────────────────────────────────────────────────

export function exhibit(ctx: Context, salle: Room, item: Exhibit) {
  const { c, origin } = ctx
  const count = heartsOf(ctx, item)
  const previous = salle.exhibits[item.number - 2]
  const next = salle.exhibits[item.number]
  const nextRoom = rooms[rooms.indexOf(salle) + 1]
  const where = `SALLE ${salle.number} · ${salle.period} · ${cut(salle.title, 40)}`
  const position = `objet ${item.number} / ${salle.exhibits.length}`
  const lines = [
    '',
    '  ' + c.dim(where) + pad(c.dim(position), WIDTH - 2 - width(where), 'right'),
    ...box([
      c.accent(item.date ?? String(item.year)) + (item.badge ? '   ' + c.magenta(item.badge) : ''),
      ...wrap(item.title, WIDTH - 4).map(line => c.white(line)),
    ], c.cyan),
    '',
    ...wrap(item.question, WIDTH - 6).map((line, i) => (i ? '    ' : '  ' + c.yellow('? ')) + c.yellow(line)),
    '',
    ...wrap(item.note, WIDTH - 4).map(line => '  ' + line),
  ]
  if (item.impact) {
    lines.push('', '  ' + c.bold('Ce que ça a changé'), ...wrap(item.impact, WIDTH - 4).map(line => '  ' + c.green(line)))
  }
  if (item.metric) {
    lines.push('', ...wrap(`Chiffre clé : ${item.metric}`, WIDTH - 4).map(line => '  ' + line.replace('Chiffre clé :', c.bold('Chiffre clé :'))))
  }
  if (item.source || item.url) {
    lines.push('', '  ' + c.bold('Source : ') + (item.source ?? ''))
    if (item.url) lines.push(...wrap(item.url, WIDTH - 4).map(line => '  ' + c.dim(line)))
  }
  lines.push(
    '',
    '  ' + c.heart(`♥ ${plural(count, 'coup de cœur', 'coups de cœur')}`),
    '',
    section(c, 'ET MAINTENANT ?'),
    '',
    ...command(c, 'Donner un coup de cœur à cet objet', `curl -sL -d "coeur=1" ${origin}/${salle.id}/${item.number}`),
    '',
  )
  if (next) lines.push(...command(c, 'Objet suivant', `curl -sL ${origin}/${salle.id}/${next.number}`), '')
  else if (nextRoom) lines.push(...command(c, `Salle suivante : ${nextRoom.period}`, `curl -sL ${origin}/${nextRoom.id}`), '')
  if (previous) lines.push(...command(c, 'Objet précédent', `curl -sL ${origin}/${salle.id}/${previous.number}`), '')
  lines.push(...command(c, 'Retour à la salle', `curl -sL ${origin}/${salle.id}`), '')
  return lines
}

// ─── Les coups de cœur ───────────────────────────────────────────────────────

function ranking(ctx: Context, limit: number) {
  const { c } = ctx
  const ranked = allExhibits
    .map(item => ({ item, count: heartsOf(ctx, item) }))
    .filter(entry => entry.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
  const max = ranked[0]?.count ?? 1
  return ranked.map(({ item, count }, i) => {
    const bar = Math.max(1, Math.round(count / max * 12))
    return '  '
      + pad(c.accent(String(i + 1)), 3, 'right') + '  '
      + pad(String(item.year), 6)
      + pad(cut(item.title, 36), 38)
      + pad(c.dim(item.room.toUpperCase()), 5)
      + c.heart('█'.repeat(bar)) + c.dim('░'.repeat(12 - bar))
      + pad(String(count), 5, 'right')
  })
}

export function hearts(ctx: Context) {
  const { c, origin } = ctx
  const total = totalHearts(ctx)
  const rows = ranking(ctx, 10)
  return [
    '',
    ...box([
      c.heart('♥ COUPS DE CŒUR DU PUBLIC'),
      `${plural(total, 'coup de cœur donné', 'coups de cœur donnés')}, sur le site et dans le terminal.`,
    ], c.red),
    '',
    ...(rows.length
      ? [c.dim('  ' + pad('#', 5) + pad('ANNÉE', 6) + pad('ÉVÉNEMENT', 38) + pad('SALLE', 5) + pad('', 12) + pad('♥', 5, 'right')), ...rows]
      : ['  Aucun coup de cœur pour l’instant. Soyez le premier !']),
    '',
    section(c, 'À VOUS'),
    '',
    ...command(c, 'Donner un coup de cœur (ici : le premier iPhone, 2007)', `curl -sL -d "coeur=1" ${origin}/p1/1`),
    '',
    ...link(c, 'Le même classement sur le site, dans un navigateur', `${origin}/coeurs`),
    '',
  ]
}

export function thanks(ctx: Context, salle: Room, item: Exhibit, count: number) {
  const { c, origin } = ctx
  return [
    '',
    ...box([
      c.ok('♥ Merci ! Votre coup de cœur est enregistré.'),
      '',
      ...wrap(`${item.year} · ${item.title}`, WIDTH - 4).map(line => c.bold(line)),
      c.heart(`Cet objet a maintenant ${plural(count, 'coup de cœur', 'coups de cœur')}.`),
    ], c.green),
    '',
    section(c, 'LE TOP 3 DU PUBLIC'),
    '',
    ...ranking(ctx, 3),
    '',
    '  ' + c.dim('Le même compteur s’affiche sur le site, page « Coups de cœur » :'),
    '    ' + c.command(`${origin}/coeurs`),
    '',
    ...command(c, 'Voir tout le classement', `curl -sL ${origin}/coeurs`),
    '',
    ...command(c, 'Revoir la fiche', `curl -sL ${origin}/${salle.id}/${item.number}`),
    '',
  ]
}

// ─── Pio ─────────────────────────────────────────────────────────────────────

export function pio(ctx: Context) {
  const { c, origin } = ctx
  return [
    '',
    ...box([
      c.title('PIO, LE PINGOUIN GUIDE'),
      'Il grandit avec les années : bébé en 2006, adulte à partir de 2030.',
    ], c.cyan),
    '',
    ...sideBySide(rooms.map(salle => pioArt(c, PIO_STAGE[salle.id])), 15, 2),
    '  ' + rooms.map(salle => pad(c.accent(salle.id.toUpperCase()) + ' ' + c.dim(salle.period), 15, 'center')).join(''),
    '  ' + rooms.map(salle => pad(`${PIO_STAGE[salle.id]} · ${PIO_HEIGHT[salle.id]}`, 15, 'center')).join(''),
    '',
    section(c, 'CE QUE FAIT PIO SUR LE SITE'),
    '',
    ...bullet('Il marche dans chaque salle : flèches, ZQSD ou clic sur le sol. Il ne traverse pas les socles.'),
    ...bullet('Il parle dans une bulle : il aide au bon moment, prévient quand il est bloqué et relance le visiteur après 30 secondes sans activité.'),
    ...bullet('On règle combien il intervient (discret, normal, bavard), on le réduit ou on le coupe. Le site s’en souvient.'),
    '',
    ...command(c, 'Voyager avec Pio de 2006 à 2046', `curl -sL ${origin}/voyage`),
    '',
  ]
}

// ─── Le voyage (animation) ───────────────────────────────────────────────────

/** Les morceaux de l'animation : chaque morceau s'affiche, puis on attend `wait` ms. */
export function voyage(ctx: Context): { lines: string[], wait: number }[] {
  const { c, origin } = ctx
  const parts: { lines: string[], wait: number }[] = [{
    lines: ['', ...box([
      c.title('VOYAGE DANS LE TEMPS'),
      `De 2006 à 2046 avec Pio · ${allExhibits.length} événements`,
    ], c.cyan)],
    wait: 400,
  }]
  for (const salle of rooms) {
    const end = Number(salle.period.slice(-4))
    const done = Math.round((end - 2006) / 40 * 30)
    parts.push({
      lines: [
        '',
        section(c, `SALLE ${salle.number} · ${salle.period} · ${salle.title}`),
        '  ' + c.cyan('▕' + '█'.repeat(done)) + c.dim('░'.repeat(30 - done)) + c.cyan('▏')
          + ' ' + c.accent(String(end)) + c.dim('   Pio : ') + PIO_STAGE[salle.id],
      ],
      wait: 250,
    })
    for (const item of salle.exhibits) {
      parts.push({ lines: ['  ' + c.accent(String(item.year)) + '  ' + c.dim('▸') + ' ' + cut(item.title, 70)], wait: 110 })
    }
  }
  parts.push({
    lines: ['', ...box([
      c.ok('Arrivée en 2046 !') + ' Pio est adulte. Merci d’avoir voyagé avec nous.',
    ], c.green), '', ...command(c, 'Retour au présent', `curl -sL ${origin}/`), ''],
    wait: 0,
  })
  return parts
}

// ─── Erreurs ─────────────────────────────────────────────────────────────────

export function notFound(ctx: Context, path: string) {
  const { c } = ctx
  return [
    '',
    ...box([
      c.red(`Salle introuvable : ${cut(path, 50)}`),
      'Pio a cherché partout : cette page n’existe pas dans le musée.',
    ], c.red),
    '',
    section(c, 'LES COMMANDES DU MUSÉE'),
    '',
    ...mainCommands(ctx),
  ]
}

export function heartHelp(ctx: Context, salle?: Room, item?: Exhibit) {
  const { c, origin } = ctx
  const target = salle && item ? `${salle.id}/${item.number}` : 'p1/1'
  return [
    '',
    ...box([
      c.yellow('Pour donner un coup de cœur, envoyez « coeur=1 » sur la fiche d’un objet.'),
    ], c.yellow),
    '',
    ...command(c, 'Exemple', `curl -sL -d "coeur=1" ${origin}/${target}`),
    '',
  ]
}

export function unavailable(ctx: Context) {
  const { c } = ctx
  return [
    '',
    ...box([
      c.red('Le compteur de coups de cœur ne répond pas.'),
      'Réessayez dans quelques secondes.',
    ], c.red),
    '',
  ]
}
