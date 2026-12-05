import { ExternalLink } from 'lucide-react'
import { ContactInfo } from '../components/ContactInfo'
import { Container, ErrorState, Loading, PageHeader, Tag } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'

export default function About() {
  const profile = useApi((s) => api.profile(s))
  return (
    <>
      <PageHeader eyebrow="À propos" title="Qui sommes-nous ?" intro="Votre partenaire de confiance en Guinée pour le conseil et les services informatiques." />
      <Container className="py-16">
        {profile.status === 'loading' && <Loading />}
        {profile.status === 'error' && <ErrorState error={profile.error} onRetry={profile.retry} />}
        {profile.status === 'success' && (
          <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-6 text-lg leading-relaxed">
              <p>{profile.data.summary}</p>
              <p>{profile.data.mission}</p>
              <p>
                Codeshestergn a été fondée par <strong className="text-ink-900">{profile.data.founder}</strong>.
              </p>
              <div>
                <h2 className="text-2xl font-bold">Compétences techniques</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.data.skills.map((s) => <Tag key={s}>{s}</Tag>)}
                </div>
              </div>
            </div>
            <aside className="h-fit space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="text-lg font-semibold">Nous trouver</h2>
                <p className="mt-1 text-sm text-slate-500">{profile.data.category}</p>
                <div className="mt-4"><ContactInfo profile={profile.data} /></div>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Liens</h2>
                <ul className="mt-2 space-y-2">
                  {profile.data.links.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-500">
                        {l.label} <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </>
  )
}
