/** Couleurs des badges de niveau. */
export const LEVEL_STYLES: Record<string, string> = {
  Débutant: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Intermédiaire: 'bg-sky-50 text-sky-700 ring-sky-200',
  Avancé: 'bg-violet-50 text-violet-700 ring-violet-200',
}

/** Lien vers le formulaire de contact avec le sujet d'inscription pré-rempli. */
export const enrollLink = (title: string) => `/contact?sujet=${encodeURIComponent(`Inscription : ${title}`)}`
