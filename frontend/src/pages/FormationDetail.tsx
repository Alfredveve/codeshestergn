import { ArrowLeft, BookOpen, MonitorSmartphone, Phone, Signal } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { FormationCard, LevelBadge } from '../components/cards'
import { Container, ErrorState, Loading, SectionHeading, Tag } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
import { messages } from '../lib/whatsapp'
import { WhatsAppButton } from '../components/WhatsAppButton'
import { enrollLink } from '../lib/formations'
import NotFound from './NotFound'

export default function FormationDetail() {
  const { slug = '' } = useParams()
  const formation = useApi((s) => api.formation(slug, s), [slug])
  const all = useApi((s) => api.formations(s))
  const profile = useApi((s) => api.profile(s))

  if (formation.status === 'loading') return <Loading />
  if (formation.status === 'error') {
    return formation.error.status === 404 ? <NotFound /> : <ErrorState error={formation.error} onRetry={formation.retry} />
  }
  const f = formation.data
  const others = all.data?.filter((o) => o.slug !== f.slug).slice(0, 3) ?? []

  return (
    <>
      <header className="relative overflow-hidden bg-ink-900 text-slate-300">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(240,138,16,0.18),transparent_60%)]" />
        <Container className="relative grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            <Link to="/formations" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-400 hover:text-brand-300">
              <ArrowLeft className="size-4" aria-hidden /> Toutes les formations
            </Link>
            <div className="mt-6 flex flex-wrap gap-2">
              <LevelBadge level={f.level} />
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-200">{f.format}</span>
            </div>
            <h1 className="mt-4 text-4xl font-bold text-white sm:text-5xl">{f.title}</h1>
            <p className="mt-4 text-lg">{f.summary}</p>
            <Link
              to={enrollLink(f.title)}
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-3 font-semibold text-ink-950 hover:bg-brand-400"
            >
              <BookOpen className="size-4" aria-hidden /> S'inscrire à cette formation
            </Link>
          </div>
          <img
            src={f.image}
            alt={f.image_alt}
            width={1200}
            height={675}
            className="aspect-video w-full rounded-2xl object-cover shadow-2xl ring-1 ring-white/10"
          />
        </Container>
      </header>

      <Container className="grid gap-12 py-16 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="programme">
          <h2 id="programme" className="text-2xl font-bold">Programme</h2>
          <ol className="mt-6 space-y-4">
            {f.modules.map((m, i) => (
              <li key={m} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 font-display font-bold text-brand-600 ring-1 ring-brand-100">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-sm text-slate-500">Module {i + 1}</p>
                  <h3 className="text-lg font-semibold">{m}</h3>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <aside className="h-fit space-y-6 rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">En bref</h2>
          <dl className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Signal className="size-5 text-brand-500" aria-hidden />
              <div><dt className="text-slate-500">Niveau</dt><dd className="font-semibold text-ink-900">{f.level}</dd></div>
            </div>
            <div className="flex items-center gap-3">
              <MonitorSmartphone className="size-5 text-brand-500" aria-hidden />
              <div><dt className="text-slate-500">Format</dt><dd className="font-semibold text-ink-900">{f.format}</dd></div>
            </div>
            <div className="flex items-center gap-3">
              <BookOpen className="size-5 text-brand-500" aria-hidden />
              <div><dt className="text-slate-500">Programme</dt><dd className="font-semibold text-ink-900">{f.modules.length} modules</dd></div>
            </div>
          </dl>
          <Link to={enrollLink(f.title)} className="block rounded-lg bg-ink-900 px-4 py-2.5 text-center font-semibold text-white hover:bg-ink-700">
            S'inscrire
          </Link>
          {profile.data && (
            <WhatsAppButton number={profile.data.contact.whatsapp} message={messages.formation(f.title)} variant="outline" className="w-full">
              S'inscrire sur WhatsApp
            </WhatsAppButton>
          )}
          {profile.data && (
            <a href={`tel:${profile.data.contact.phone}`} className="flex items-center justify-center gap-2 text-sm font-semibold text-ink-900 hover:text-brand-600">
              <Phone className="size-4" aria-hidden /> {profile.data.contact.phone_display}
            </a>
          )}
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <Tag>Kagbélen, Conakry</Tag>
          </div>
        </aside>
      </Container>

      {others.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-16">
          <Container>
            <SectionHeading eyebrow="À découvrir" title="Autres formations" />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {others.map((o) => <FormationCard key={o.slug} formation={o} />)}
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
