// Donner un coup de cœur depuis le site (le terminal passe par curl -d "coeur=1" sur une fiche).
import { findExhibit } from '../utils/catalog'
import { addHeart } from '../utils/coeurs'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ key?: unknown }>(event)
  const item = typeof body?.key === 'string' ? findExhibit(body.key) : undefined
  if (!item) throw createError({ statusCode: 400, statusMessage: 'Objet inconnu' })
  return { key: item.key, count: await addHeart(item.key) }
})
