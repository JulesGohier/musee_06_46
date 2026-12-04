// Déplacements de Pio communs à tous les salons :
// Pio ne traverse pas les socles et s'arrête devant l'œuvre choisie.

type Spot = { x: number, y: number }

/**
 * Taille de Pio à l'écran dans chaque salon (en unités du décor).
 * Il grandit avec les années : bébé en P1, puis plus grand à chaque salon,
 * jusqu'à sa taille adulte en P4, qu'il garde en P5.
 * Dans un même salon, sa taille ne change pas.
 */
export const PIO_HEIGHT = { p1: 40, p2: 52, p3: 64, p4: 76, p5: 76 } as const

// Hauteur du dessin PioMascot quand on ne l'agrandit pas (scale = 1).
const PIO_MASCOT_HEIGHT = 47.5

/** Agrandissement à appliquer au dessin de Pio pour obtenir sa taille dans ce salon. */
export function pioScale(room: keyof typeof PIO_HEIGHT, drawingHeight = PIO_MASCOT_HEIGHT) {
  return PIO_HEIGHT[room] / drawingHeight
}

/** Vitesse de marche de Pio, en unités du décor par milliseconde. */
export const PIO_SPEED = 0.21

/** Demi-largeur (rx) et demi-profondeur (ry) d'un socle, vu du dessus. */
export type PlinthSize = { rx: number, ry: number }

// Largeur de Pio et marge gardée entre Pio et un socle.
const PIO_RADIUS = 12
const COLLISION_PADDING = 5

// Pio avance par petits pas pour ne jamais sauter par-dessus un socle.
const MAX_STEP = 8

function blockedZone(size: PlinthSize) {
  return {
    rx: size.rx + PIO_RADIUS + COLLISION_PADDING,
    ry: size.ry + PIO_RADIUS + COLLISION_PADDING,
  }
}

/** Vrai si Pio, placé en `point`, toucherait un des socles. */
export function touchesPlinth(point: Spot, plinths: readonly Spot[], size: PlinthSize) {
  const { rx, ry } = blockedZone(size)
  return plinths.some(plinth =>
    ((point.x - plinth.x) / rx) ** 2 + ((point.y - plinth.y) / ry) ** 2 < 1)
}

/**
 * Avance Pio de (dx, dy) sans entrer dans un socle.
 * Les deux axes sont testés séparément : bloqué sur un axe, Pio glisse le long du socle.
 * Si Pio se trouve déjà dans un socle, il peut en sortir librement.
 */
export function walkAroundPlinths(
  from: Spot,
  dx: number,
  dy: number,
  plinths: readonly Spot[],
  size: PlinthSize,
  floor: (point: Spot) => Spot,
): Spot {
  const free = (point: Spot) => !touchesPlinth(point, plinths, size)
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / MAX_STEP))
  let point = from
  for (let i = 0; i < steps; i++) {
    const alongX = floor({ x: point.x + dx / steps, y: point.y })
    if (free(alongX) || !free(point)) point = alongX
    const alongY = floor({ x: point.x, y: point.y + dy / steps })
    if (free(alongY) || !free(point)) point = alongY
  }
  return point
}

/** Endroit où Pio s'arrête pour regarder un socle : devant, sinon à gauche, sinon à droite. */
export function spotInFrontOf(
  plinth: Spot,
  plinths: readonly Spot[],
  size: PlinthSize,
  floor: (point: Spot) => Spot,
): Spot {
  const { rx, ry } = blockedZone(size)
  const spots = [
    { x: plinth.x, y: plinth.y + ry + 4 },
    { x: plinth.x - rx - 4, y: plinth.y },
    { x: plinth.x + rx + 4, y: plinth.y },
  ].map(floor)
  return spots.find(spot => !touchesPlinth(spot, plinths, size)) ?? spots[0]!
}
