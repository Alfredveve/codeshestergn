import { ArrowLeft, Check } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ServiceIcon } from '../components/ServiceIcon'
import { WhatsAppButton } from '../components/WhatsAppButton'
import { Container, ErrorState, Loading } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
import { messages } from '../lib/whatsapp'
import NotFound from './NotFound'

export default function ServiceDetail() {
  const { slug = '' } = useParams()
  const service = useApi((s) => api.service(slug, s), [slug])
  const profile = useApi((s) => api.profile(s))

  if (service.status === 'loading') return <Loading />
  if (service.status === 'error') {
    return service.error.status === 404 ? <NotFound /> : <ErrorState error={service.error} onRetry={service.retry} />
  }
  const s = service.data
  return (
    <Container className="py-16">
      <Link to="/services" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-500">
        <ArrowLeft className="size-4" aria-hidden /> Tous les services
      </Link>
      <div className="mt-8 grid gap-12 lg:grid-cols-[2fr_1fr]">
        <div>
          <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <ServiceIcon name={s.icon} className="size-7" />
          </div>
          <h1 className="mt-6 text-4xl font-bold">{s.title}</h1>
          <p className="mt-4 text-xl text-slate-600">{s.summary}</p>
          <p className="mt-6 leading-relaxed">{s.description}</p>
          {s.brands && s.brands.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold">Marques prises en charge</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {s.brands.map((b) => (
                  <li key={b} className="rounded-lg bg-white px-4 py-2 font-display font-semibold text-ink-900 ring-1 ring-slate-200">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Ce qui est inclus</h2>
          <ul className="mt-4 space-y-3">
            {s.features.map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="mt-0.5 size-5 shrink-0 text-flag-green" aria-hidden /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-6 space-y-3">
            {profile.data && (
              <WhatsAppButton number={profile.data.contact.whatsapp} message={messages.service(s.title)} className="w-full" />
            )}
            <Link
              to={`/contact?sujet=${encodeURIComponent(`Demande : ${s.title}`)}`}
              className="block rounded-lg bg-brand-500 px-4 py-2.5 text-center text-sm font-semibold text-ink-950 hover:bg-brand-400"
            >
              Demander un devis par e-mail
            </Link>
            {profile.data && (
              <WhatsAppButton number={profile.data.contact.whatsapp} message={messages.quote(s.title)} variant="outline" className="w-full">
                Devis rapide sur WhatsApp
              </WhatsAppButton>
            )}
          </div>
        </aside>
      </div>
    </Container>
  )
}
