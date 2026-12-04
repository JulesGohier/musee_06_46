export type Salon = {
  id: 'p1' | 'p2' | 'p3' | 'p4' | 'p5'
  path: string
  period: string
  title: string
  wing: 'past' | 'future'
  available: boolean
}

export const salons: Salon[] = [
  { id: 'p1', path: '/p1', period: '2006–2014', title: 'L’ère des ruptures', wing: 'past', available: true },
  { id: 'p2', path: '/p2', period: '2014–2022', title: 'Le monde en sept objets', wing: 'past', available: true },
  { id: 'p3', path: '/p3', period: '2022–2030', title: 'Aux portes du futur', wing: 'future', available: true },
  { id: 'p4', path: '/p4', period: '2030–2038', title: 'Le Bureau du Futur', wing: 'future', available: true },
  { id: 'p5', path: '/p5', period: '2038–2047', title: 'L’horizon interstellaire', wing: 'future', available: true },
]

export function salonNavigation(id: Salon['id']) {
  const index = salons.findIndex((salon) => salon.id === id)
  const next = salons[index + 1]
  return {
    previous: salons[index - 1]?.available ? salons[index - 1] : undefined,
    next: next?.available ? next : undefined,
    exploreFuture: id === 'p2' && !next?.available,
  }
}
