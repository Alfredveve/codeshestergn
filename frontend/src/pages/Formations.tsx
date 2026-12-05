import { useMemo, useState } from 'react'
import { FormationCard } from '../components/cards'
import { Container, ErrorState, Loading, PageHeader } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'

const ALL = 'Tous'

export default function Formations() {
  const formations = useApi((s) => api.formations(s))
  const [level, setLevel] = useState(ALL)

  const levels = useMemo(
    () => [ALL, ...new Set(formations.data?.map((f) => f.level) ?? [])],
    [formations.data],
  )
  const visible = formations.data?.filter((f) => level === ALL || f.level === level) ?? []

  return (
    <>
      <PageHeader eyebrow="Formations" title="Montez en compétences" intro="Des formations pratiques en petits groupes, en présentiel à Conakry ou en ligne." />
      <Container className="py-16">
        {formations.status === 'loading' && <Loading />}
        {formations.status === 'error' && <ErrorState error={formations.error} onRetry={formations.retry} />}
        {formations.status === 'success' && (
          <>
            <div role="group" aria-label="Filtrer par niveau" className="flex flex-wrap gap-2">
              {levels.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={level === l}
                  onClick={() => setLevel(l)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium ring-1 ring-inset transition ${
                    level === l ? 'bg-ink-900 text-white ring-ink-900' : 'bg-white text-slate-700 ring-slate-200 hover:ring-slate-300'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((f) => <FormationCard key={f.slug} formation={f} />)}
            </div>
          </>
        )}
      </Container>
    </>
  )
}
