// Le contenu du musée vu par le serveur : exactement les mêmes données que les pages du site.
import { salons, type Salon } from '../../app/utils/salons'
import { p1Exhibits, p2Exhibits, p3Exhibits, p4Exhibits, p5Exhibits, type VisitEvent } from '../../app/utils/visit'
import { PIO_HEIGHT } from '../../app/utils/pio'

export type RoomId = Salon['id']
export type Exhibit = VisitEvent & { room: RoomId, number: number, key: string }
export type Room = Salon & { number: number, exhibits: Exhibit[] }

const exhibitsByRoom: Record<RoomId, readonly VisitEvent[]> = {
  p1: p1Exhibits,
  p2: p2Exhibits,
  p3: p3Exhibits,
  p4: p4Exhibits,
  p5: p5Exhibits,
}

// Étape de vie de Pio dans chaque salle (sa taille vient de PIO_HEIGHT, comme sur le site).
export const PIO_STAGE: Record<RoomId, string> = {
  p1: 'bébé',
  p2: 'enfant',
  p3: 'ado',
  p4: 'adulte',
  p5: 'adulte',
}

export { PIO_HEIGHT }

export const rooms: Room[] = salons.map((salon, index) => ({
  ...salon,
  number: index + 1,
  exhibits: exhibitsByRoom[salon.id].map((item, i) => ({
    ...item,
    room: salon.id,
    number: i + 1,
    key: `${salon.id}:${item.id ?? item.year}`,
  })),
}))

export const allExhibits = rooms.flatMap(room => room.exhibits)

export const findRoom = (id: string) => rooms.find(room => room.id === id)

export const findExhibit = (key: string) => allExhibits.find(item => item.key === key)
