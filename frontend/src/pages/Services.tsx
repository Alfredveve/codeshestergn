import { ServiceCard } from '../components/cards'
import { Container, ErrorState, Loading, PageHeader } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'

export default function Services() {
  const services = useApi((s) => api.services(s))
  const profile = useApi((s) => api.profile(s))
  return (
    <>
      <PageHeader eyebrow="Services" title="Conseil et services informatiques" intro="Réparation d’ordinateurs et de smartphones, création de sites web, applications mobiles et services sur mesure." />
      <Container className="py-16">
        {services.status === 'loading' && <Loading />}
        {services.status === 'error' && <ErrorState error={services.error} onRetry={services.retry} />}
        {services.status === 'success' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.data.map((s) => <ServiceCard key={s.slug} service={s} whatsapp={profile.data?.contact.whatsapp} />)}
          </div>
        )}
      </Container>
    </>
  )
}
