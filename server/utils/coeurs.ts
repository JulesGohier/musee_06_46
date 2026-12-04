// Les coups de cœur du public : un seul compteur, partagé par le site et le terminal.
// Ils sont gardés dans la mémoire du serveur : ils repartent à zéro quand le serveur redémarre.

const memory = new Map<string, number>()

/** Ajoute un coup de cœur et renvoie le nouveau total de cet objet. */
export async function addHeart(key: string): Promise<number> {
  const count = (memory.get(key) ?? 0) + 1
  memory.set(key, count)
  return count
}

/** Tous les compteurs, par clé d'objet. */
export async function readHearts(): Promise<Record<string, number>> {
  return Object.fromEntries(memory)
}
