// Version terminal du musée (défi Niort Tech).
// À la même adresse, un navigateur reçoit le site, et curl reçoit du texte sur 80 colonnes.
import { defineEventHandler, getQuery, getRequestHeader, getRequestURL, readRawBody, sendStream, setResponseHeaders, setResponseStatus, type H3Event } from 'h3'
import { findRoom } from '../utils/catalog'
import { addHeart, readHearts } from '../utils/coeurs'
import { palette, screen } from '../terminal/layout'
import * as screens from '../terminal/screens'

/** Vrai pour curl et les clients qui ne demandent pas de HTML. `?format=texte` force le texte. */
function wantsText(event: H3Event) {
  const format = getQuery(event).format
  if (format === 'texte' || format === 'terminal') return true
  if (format === 'html') return false
  const accept = getRequestHeader(event, 'accept') ?? ''
  if (accept.includes('text/html')) return false
  const agent = getRequestHeader(event, 'user-agent') ?? ''
  return !/mozilla/i.test(agent) || /powershell/i.test(agent)
}

// Fichiers du site (scripts, images…) et API : jamais en version terminal.
const isAsset = (path: string) =>
  path.startsWith('/_nuxt') || path.startsWith('/api/') || path.startsWith('/__') || /\.[a-z0-9]+$/i.test(path)

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event, { xForwardedHost: true, xForwardedProto: true })
  const path = url.pathname.replace(/\/+$/, '') || '/'
  if (isAsset(path) || !wantsText(event)) return

  setResponseHeaders(event, {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'no-store',
    'vary': 'Accept, User-Agent',
  })
  const ctx: screens.Context = {
    c: palette(getQuery(event).couleur !== 'non'),
    origin: url.origin,
    hearts: await readHearts(),
  }

  const ficheMatch = path.match(/^\/(p[1-5])\/(\d+)$/)
  const salle = findRoom(ficheMatch?.[1] ?? path.slice(1))
  const item = ficheMatch && salle ? salle.exhibits[Number(ficheMatch[2]) - 1] : undefined

  // L'interaction : un coup de cœur, envoyé avec curl -d "coeur=1" sur une fiche.
  if (event.method === 'POST') {
    const body = new URLSearchParams((await readRawBody(event)) ?? '')
    if (!salle || !item || !['coeur', 'like', 'vote'].some(name => body.has(name))) {
      setResponseStatus(event, 400)
      return screen(screens.heartHelp(ctx, salle, item))
    }
    try {
      const count = await addHeart(item.key)
      ctx.hearts = { ...(await readHearts()), [item.key]: count }
      return screen(screens.thanks(ctx, salle, item, count))
    } catch (error) {
      console.error('[terminal] coup de cœur impossible', error)
      setResponseStatus(event, 503)
      return screen(screens.unavailable(ctx))
    }
  }

  if (event.method !== 'GET' && event.method !== 'HEAD') {
    setResponseStatus(event, 405)
    return screen(screens.heartHelp(ctx))
  }

  if (path === '/') return screen(screens.home(ctx))
  if (path === '/salles' || path === '/experience') return screen(screens.hall(ctx))
  if (path === '/coeurs') return screen(screens.hearts(ctx))
  if (path === '/pio') return screen(screens.pio(ctx))
  if (salle && !ficheMatch) return screen(screens.room(ctx, salle))
  if (salle && item) return screen(screens.exhibit(ctx, salle, item))

  if (path === '/voyage') {
    // Animation : les lignes arrivent petit à petit (environ 6 secondes en tout).
    const encoder = new TextEncoder()
    const parts = screens.voyage(ctx)
    return sendStream(event, new ReadableStream({
      async start(controller) {
        for (const part of parts) {
          controller.enqueue(encoder.encode(screen(part.lines)))
          if (part.wait) await sleep(part.wait)
        }
        controller.close()
      },
    }))
  }

  setResponseStatus(event, 404)
  return screen(screens.notFound(ctx, path))
})
