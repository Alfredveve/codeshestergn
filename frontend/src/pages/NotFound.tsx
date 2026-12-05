import { Link } from 'react-router'
import { Container } from '../components/ui'

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-display text-6xl font-bold text-brand-500">404</p>
      <h1 className="mt-4 text-3xl font-bold">Page introuvable</h1>
      <p className="mt-2 text-slate-600">La page que vous cherchez n'existe pas ou a été déplacée.</p>
      <Link to="/" className="mt-8 inline-block rounded-lg bg-ink-900 px-5 py-3 font-semibold text-white hover:bg-ink-700">
        Retour à l'accueil
      </Link>
    </Container>
  )
}
