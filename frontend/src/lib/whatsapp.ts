/** Construction des liens de conversation WhatsApp (https://wa.me). */

const GREETING = 'Bonjour Codeshestergn,'

/** Lien qui ouvre une conversation avec un message pré-rempli. */
export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}

export const messages = {
  general: () => `${GREETING} je souhaite avoir des informations sur vos services.`,
  service: (title: string) => `${GREETING} je suis intéressé(e) par votre service « ${title} ». Pouvez-vous me renseigner ?`,
  quote: (title: string) => `${GREETING} je souhaite un devis pour : ${title}.`,
  formation: (title: string) => `${GREETING} je souhaite m'inscrire à la formation « ${title} ».`,
  custom: (text: string) => `${GREETING} ${text.trim()}`,
}
