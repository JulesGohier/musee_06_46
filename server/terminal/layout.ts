// Outils pour dessiner des écrans texte de 80 colonnes, avec des couleurs ANSI.

export const WIDTH = 80
const ANSI = /\x1b\[[0-9;]*m/g

export function palette(enabled: boolean) {
  const style = (code: string) => (text: string | number) =>
    enabled ? `\x1b[${code}m${text}\x1b[0m` : String(text)
  return {
    bold: style('1'),
    dim: style('2'),
    cyan: style('36'),
    blue: style('94'),
    magenta: style('95'),
    yellow: style('93'),
    green: style('92'),
    red: style('91'),
    white: style('1;97'),
    title: style('1;96'),
    accent: style('1;93'),
    heart: style('1;91'),
    ok: style('1;92'),
    command: style('96'),
  }
}
export type Colors = ReturnType<typeof palette>

/** Le texte sans les codes couleur. */
export const plain = (text: string) => text.replace(ANSI, '')

/** Largeur affichée (en colonnes) d'un texte, couleurs ignorées. */
export const width = (text: string) => [...plain(text)].length

export function pad(text: string, size: number, align: 'left' | 'right' | 'center' = 'left') {
  const gap = Math.max(0, size - width(text))
  if (align === 'right') return ' '.repeat(gap) + text
  if (align === 'center') return ' '.repeat(Math.floor(gap / 2)) + text + ' '.repeat(Math.ceil(gap / 2))
  return text + ' '.repeat(gap)
}

/** Coupe un texte sans couleur à `size` colonnes, avec « … » si besoin. */
export function cut(text: string, size: number) {
  const chars = [...text]
  return chars.length <= size ? text : chars.slice(0, size - 1).join('') + '…'
}

/** Découpe un texte sans couleur en lignes de `size` colonnes au plus. */
export function wrap(text: string, size: number): string[] {
  // Espaces insécables : « ? », « : » et les guillemets ne se retrouvent pas seuls en début de ligne.
  const words = text
    .replace(/ ([?!:;»])/g, ' $1')
    .replace(/« /g, '« ')
    .split(/[ \t\n]+/)
    .filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    let rest = [...word]
    // Mot plus long qu'une ligne (une adresse web, par exemple) : on le coupe.
    while (rest.length > size) {
      if (line) lines.push(line)
      line = ''
      lines.push(rest.slice(0, size).join(''))
      rest = rest.slice(size)
    }
    const piece = rest.join('')
    if (!piece) continue
    if (!line) line = piece
    else if ([...line].length + 1 + rest.length <= size) line += ' ' + piece
    else {
      lines.push(line)
      line = piece
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Un cadre arrondi de 80 colonnes autour de lignes déjà mises en forme. */
export function box(lines: string[], tone: (text: string) => string) {
  const inner = WIDTH - 4
  return [
    tone('╭' + '─'.repeat(WIDTH - 2) + '╮'),
    ...lines.map(line => tone('│') + ' ' + pad(line, inner) + ' ' + tone('│')),
    tone('╰' + '─'.repeat(WIDTH - 2) + '╯'),
  ]
}

/** Un titre de partie : « ── TITRE ────────── » sur toute la largeur. */
export function section(c: Colors, title: string) {
  const head = `── ${title} `
  return c.cyan('── ') + c.bold(title) + c.cyan(' ' + '─'.repeat(Math.max(0, WIDTH - width(head))))
}

/** Une commande à copier : ce qu'elle fait, puis la commande (coupée avec « \ » si l'adresse est très longue). */
export function command(c: Colors, label: string, line: string) {
  const head = '  ' + c.bold(label)
  const size = [...line].length
  if (6 + size <= WIDTH) return [head, '    ' + c.dim('$ ') + c.command(line)]
  if (2 + size <= WIDTH) return [head, '  ' + c.command(line)]
  const at = line.lastIndexOf(' http')
  return [head, '    ' + c.dim('$ ') + c.command(line.slice(0, at) + ' \\'), '      ' + c.command(line.slice(at + 1))]
}

/** Assemble l'écran. Filet de sécurité : aucune ligne ne dépasse 80 colonnes. */
export function screen(lines: string[]) {
  return lines
    .flatMap(line => line.split('\n'))
    .map((line) => {
      if (width(line) <= WIDTH) return line
      console.warn(`[terminal] ligne de ${width(line)} colonnes coupée : ${plain(line).slice(0, 40)}…`)
      return cut(plain(line), WIDTH)
    })
    .join('\n') + '\n'
}
