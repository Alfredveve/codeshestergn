import { ProjectCard } from '../components/cards'
import { Container, ErrorState, Loading, PageHeader } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'

export default function Projects() {
  const projects = useApi((s) => api.projects(s))
  return (
    <>
      <PageHeader eyebrow="Réalisations" title="Nos projets" intro="Une sélection d'applications développées par Codeshestergn, dont le code est disponible sur GitHub." />
      <Container className="py-16">
        {projects.status === 'loading' && <Loading />}
        {projects.status === 'error' && <ErrorState error={projects.error} onRetry={projects.retry} />}
        {projects.status === 'success' && (
          <div className="grid gap-6 md:grid-cols-2">
            {projects.data.map((p) => <ProjectCard key={p.slug} project={p} />)}
          </div>
        )}
      </Container>
    </>
  )
}
