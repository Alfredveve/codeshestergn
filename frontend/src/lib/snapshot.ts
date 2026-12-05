/**
 * Copie du contenu du site intégrée au build (même fichier que l'API :
 * backend/data/content.json).
 *
 * Sur un hébergement gratuit, l'API se met en veille et met ~1 minute à se
 * réveiller. Pendant ce temps, le site affiche cette copie au lieu d'attendre.
 */
import content from '../../../backend/data/content.json'

const bySlug = <T extends { slug: string }>(items: T[], prefix: string) =>
  Object.fromEntries(items.map((item) => [`${prefix}/${item.slug}`, item]))

const SNAPSHOT: Record<string, unknown> = {
  '/profile': content.profile,
  '/services': content.services,
  '/formations': content.formations,
  '/projects': content.projects,
  ...bySlug(content.services, '/services'),
  ...bySlug(content.formations, '/formations'),
}

export function snapshotFor(path: string): unknown {
  return SNAPSHOT[path]
}
