import { ArrowRight, Clock, GraduationCap, MapPin, Phone, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { FormationCard, ServiceCard } from '../components/cards'
import { Container, ErrorState, Loading, SectionHeading } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
import { messages } from '../lib/whatsapp'
import { WhatsAppButton } from '../components/WhatsAppButton'

const STRENGTHS = [
  { icon: Clock, title: 'Ouvert 24h/24', text: 'Une panne ne prévient pas : nous sommes joignables jour et nuit, 7 jours sur 7.' },
  { icon: ShieldCheck, title: 'Solutions sécurisées', text: 'Les dernières technologies pour des solutions efficaces et sécurisées.' },
  { icon: GraduationCap, title: 'Transmission', text: 'Nous formons aussi vos équipes pour gagner en autonomie.' },
]

function Hero() {
  const profile = useApi((s) => api.profile(s))
  return (
    <section className="relative overflow-hidden bg-ink-900 text-slate-300">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(240,138,16,0.22),transparent_45%),radial-gradient(circle_at_10%_90%,rgba(0,148,96,0.18),transparent_40%)]" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <Container className="relative py-20 sm:py-28">
        <div className="flex flex-wrap gap-2 text-sm">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <MapPin className="size-4 text-brand-400" aria-hidden />
            {profile.data ? `${profile.data.location.district}, ${profile.data.location.city} — ${profile.data.location.country}` : 'Conakry — Guinée'}
          </p>
          <p className="inline-flex items-center gap-2 rounded-full border border-flag-green/40 bg-flag-green/10 px-3 py-1 text-emerald-200">
            <span className="size-2 rounded-full bg-flag-green" aria-hidden />
            {profile.data?.contact.hours ?? 'Ouvert 24h/24'}
          </p>
        </div>
        <h1 className="mt-6 max-w-3xl text-4xl font-bold text-white sm:text-6xl">
          Votre informatique entre de <span className="text-brand-400">bonnes mains</span>.
        </h1>
        <p className="mt-6 max-w-2xl text-lg sm:text-xl">
          {profile.data?.summary ??
            'Conseil et services informatiques, réparation, sites web et applications mobiles en Guinée.'}
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link to="/services" className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-3 font-semibold text-ink-950 hover:bg-brand-400">
            Découvrir nos services <ArrowRight className="size-4" aria-hidden />
          </Link>
          {profile.data && (
            <WhatsAppButton number={profile.data.contact.whatsapp} message={messages.general()} className="px-5 py-3 text-base">
              WhatsApp
            </WhatsAppButton>
          )}
          {profile.data ? (
            <a href={`tel:${profile.data.contact.phone}`} className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-3 font-semibold text-white hover:bg-white/10">
              <Phone className="size-4" aria-hidden /> {profile.data.contact.phone_display}
            </a>
          ) : (
            <Link to="/formations" className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-3 font-semibold text-white hover:bg-white/10">
              <Sparkles className="size-4" aria-hidden /> Nos formations
            </Link>
          )}
        </div>
      </Container>
    </section>
  )
}

export default function Home() {
  const profile = useApi((s) => api.profile(s))
  const services = useApi((s) => api.services(s))
  const formations = useApi((s) => api.formations(s))

  return (
    <>
      <Hero />

      <section className="py-20">
        <Container>
          <SectionHeading eyebrow="Services" title="Ce que nous faisons pour vous" intro="Réparation d’ordinateurs et de smartphones, sites web, applications mobiles et conseil : un interlocuteur unique pour votre informatique." />
          {services.status === 'loading' && <Loading />}
          {services.status === 'error' && <ErrorState error={services.error} onRetry={services.retry} />}
          {services.status === 'success' && (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.data.map((s) => <ServiceCard key={s.slug} service={s} whatsapp={profile.data?.contact.whatsapp} />)}
            </div>
          )}
        </Container>
      </section>

      <section className="border-y border-slate-200 bg-white py-20">
        <Container className="grid gap-10 md:grid-cols-3">
          {STRENGTHS.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="size-8 text-brand-500" aria-hidden />
              <h3 className="mt-4 text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-slate-600">{text}</p>
            </div>
          ))}
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Formations" title="Apprenez avec nous" intro="Des parcours pratiques, du premier clic au développement d'applications." />
            <Link to="/formations" className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-500">
              Toutes les formations <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {formations.status === 'loading' && <Loading />}
          {formations.status === 'error' && <ErrorState error={formations.error} onRetry={formations.retry} />}
          {formations.status === 'success' && (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {formations.data.slice(0, 3).map((f) => <FormationCard key={f.slug} formation={f} />)}
            </div>
          )}
        </Container>
      </section>

      <section className="pb-20">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-500 p-10 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-ink-950 sm:text-3xl">Un projet, une panne, une question ?</h2>
              <p className="mt-2 text-ink-800">Appelez-nous à toute heure ou écrivez-nous, nous vous répondons rapidement.</p>
            </div>
            <Link to="/contact" className="rounded-lg bg-ink-900 px-5 py-3 font-semibold text-white hover:bg-ink-700">
              Nous contacter
            </Link>
          </div>
        </Container>
      </section>
    </>
  )
}
