import { Clock, MapPin, Navigation, Phone, Star } from 'lucide-react'
import type { Profile } from '../lib/types'
import { messages, whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

/** Coordonnées issues de la fiche Google : téléphone, horaires, adresse, avis. */
export function ContactInfo({ profile, tone = 'light' }: { profile: Profile; tone?: 'light' | 'dark' }) {
  const link = tone === 'dark' ? 'text-slate-200 hover:text-white' : 'text-ink-900 hover:text-brand-600'
  const icon = tone === 'dark' ? 'text-brand-400' : 'text-brand-500'
  const { contact, location, google } = profile
  return (
    <ul className="space-y-3 text-sm">
      <li className="flex items-start gap-3">
        <Phone className={`mt-0.5 size-4 shrink-0 ${icon}`} aria-hidden />
        <a href={`tel:${contact.phone}`} className={`font-semibold ${link}`}>{contact.phone_display}</a>
      </li>
      <li className="flex items-start gap-3">
        <WhatsAppIcon className={`mt-0.5 size-4 shrink-0 ${icon}`} />
        <a href={whatsappLink(contact.whatsapp, messages.general())} target="_blank" rel="noopener noreferrer" className={`font-semibold ${link}`}>
          WhatsApp : {contact.whatsapp_display}
        </a>
      </li>
      <li className="flex items-start gap-3">
        <Clock className={`mt-0.5 size-4 shrink-0 ${icon}`} aria-hidden />
        <span>{contact.hours}</span>
      </li>
      <li className="flex items-start gap-3">
        <MapPin className={`mt-0.5 size-4 shrink-0 ${icon}`} aria-hidden />
        <span>
          {location.district}, {location.city}, {location.country}
          <br />
          <a href={google.maps_url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 font-medium ${link}`}>
            <Navigation className="size-3.5" aria-hidden /> Itinéraire
          </a>
        </span>
      </li>
      <li className="flex items-start gap-3">
        <Star className={`mt-0.5 size-4 shrink-0 ${icon}`} aria-hidden />
        <a href={google.listing_url} target="_blank" rel="noopener noreferrer" className={link}>
          {google.reviews_count} avis sur Google — donner le vôtre
        </a>
      </li>
    </ul>
  )
}
