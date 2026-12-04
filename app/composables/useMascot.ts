// Pio, la mascotte qui guide le visiteur.
// Il donne des conseils, réagit aux erreurs et relance le visiteur inactif.
// Ses réglages (niveau d'intrusion, réduit, coupé) sont gardés dans le navigateur.

export type MascotLevel = 'discret' | 'normal' | 'bavard'

// help : conseil utile (une seule fois par visite, sauf en mode bavard)
// tip : petit conseil en plus, seulement en mode bavard
// error : erreur ou blocage, toujours affiché (sauf si Pio est coupé)
// idle : relance après une période d'inactivité
// info : réponse à une action sur Pio lui-même (réglage, rappel)
export type MascotKind = 'help' | 'tip' | 'error' | 'idle' | 'info'

type MascotState = {
  level: MascotLevel
  off: boolean
  minimized: boolean
  unread: boolean
  message?: { kind: MascotKind, text: string, id: number }
  near?: string
  reading: boolean
}

export const MASCOT_LEVELS: { value: MascotLevel, label: string, hint: string }[] = [
  { value: 'discret', label: 'Discret', hint: 'seulement les erreurs' },
  { value: 'normal', label: 'Normal', hint: 'conseils + erreurs + relance' },
  { value: 'bavard', label: 'Bavard', hint: 'un conseil à chaque objet' },
]

const STORAGE_KEY = 'musee-06-46:pio'
const BUMP_COOLDOWN = 5000

// Conseils déjà donnés pendant cette visite (côté navigateur uniquement).
const alreadySaid = new Set<string>()
let lastBump = 0
let messageId = 0

export function useMascot() {
  const state = useState<MascotState>('mascot', () => ({
    level: 'normal',
    off: false,
    minimized: false,
    unread: false,
    reading: false,
  }))

  function allowed(kind: MascotKind) {
    const { level, off } = state.value
    if (off) return false
    if (kind === 'error' || kind === 'info') return true
    if (level === 'discret') return false
    if (kind === 'tip') return level === 'bavard'
    return true
  }

  /** Fait parler Pio. `once` : clé pour ne donner ce conseil qu'une fois par visite. */
  function say(kind: MascotKind, text: string, once?: string) {
    if (!allowed(kind)) return
    if (once) {
      if (alreadySaid.has(once)) return
      alreadySaid.add(once)
    }
    state.value.message = { kind, text, id: ++messageId }
    if (state.value.minimized) state.value.unread = true
  }

  /** Pio est bloqué (socle ou mur). */
  function bump() {
    const now = Date.now()
    if (now - lastBump < BUMP_COOLDOWN) return
    lastBump = now
    say('error', 'Aïe, je suis bloqué ! Il y a un obstacle devant moi : contourne-le.')
  }

  /** Pio s'approche d'un objet (ou s'en éloigne, avec `undefined`). */
  function near(label?: string) {
    state.value.near = label
    if (!label) return
    const text = `Appuie sur E pour lire la fiche « ${label} ».`
    if (state.value.level === 'bavard') say('tip', text)
    else say('help', text, 'near')
  }

  /** Une fiche s'ouvre ou se ferme. */
  function reading(open: boolean) {
    state.value.reading = open
    if (open) say('help', 'Les boutons de la fiche te permettent de passer à l’objet suivant ou de la fermer.', 'reading')
  }

  /** Avancement dans une salle : bravo quand tous les objets ont été vus. */
  function progress(room: string, seen: number, total: number) {
    if (!total || seen < total) return
    const text = room === 'p5'
      ? 'Bravo, tu as vu tous les objets de la dernière salle ! Retourne aux portes pour explorer l’autre époque.'
      : 'Bravo, tu as vu tous les objets de cette salle ! Clique sur « Salon suivant → » pour continuer.'
    say('help', text, `done:${room}`)
  }

  function save() {
    try {
      const { level, off, minimized } = state.value
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ level, off, minimized }))
    } catch {
      // Stockage indisponible (navigation privée…) : les réglages durent jusqu'au rechargement.
    }
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
      if (!saved) return
      if (MASCOT_LEVELS.some(level => level.value === saved.level)) state.value.level = saved.level
      state.value.off = saved.off === true
      state.value.minimized = saved.minimized === true
    } catch {
      // Réglages illisibles : on garde ceux par défaut.
    }
  }

  function setLevel(level: MascotLevel) {
    state.value.level = level
    save()
    const label = MASCOT_LEVELS.find(item => item.value === level)!
    say('info', `D’accord, je passe en mode ${label.label.toLowerCase()} : ${label.hint}.`)
  }

  function minimize(minimized: boolean) {
    state.value.minimized = minimized
    if (!minimized) state.value.unread = false
    save()
  }

  function cut() {
    state.value.off = true
    save()
  }

  function recall() {
    state.value.off = false
    state.value.minimized = false
    state.value.unread = false
    save()
    say('info', 'Me revoilà ! Clique sur moi si tu as besoin d’aide.')
  }

  return { state, say, bump, near, reading, progress, load, setLevel, minimize, cut, recall }
}
