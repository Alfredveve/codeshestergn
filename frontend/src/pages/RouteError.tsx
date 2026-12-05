import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

export default function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} — ${error.statusText}` : 'Une erreur inattendue est survenue.'
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-bold">Oups…</h1>
      <p className="text-slate-600">{message}</p>
      <Link to="/" className="rounded-lg bg-ink-900 px-5 py-3 font-semibold text-white">Retour à l'accueil</Link>
    </div>
  )
}
