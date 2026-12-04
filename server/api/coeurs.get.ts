// Classement des coups de cœur, pour la page « Coups de cœur » du site.
import { allExhibits } from '../utils/catalog'
import { readHearts } from '../utils/coeurs'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'cache-control', 'no-store')
  const counts = await readHearts()
  const items = allExhibits
    .map(item => ({
      key: item.key,
      room: item.room,
      number: item.number,
      year: item.year,
      title: item.title,
      count: counts[item.key] ?? 0,
    }))
    .sort((a, b) => b.count - a.count)
  return {
    total: items.reduce((sum, item) => sum + item.count, 0),
    items,
  }
})
