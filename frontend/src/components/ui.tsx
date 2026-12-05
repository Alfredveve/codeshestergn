import { LoaderCircle, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ApiError } from '../lib/api'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = 'left',
}: {
  eyebrow: string
  title: string
  intro?: string
  align?: 'left' | 'center'
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-lg text-slate-600">{intro}</p>}
    </div>
  )
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <header className="relative overflow-hidden bg-ink-900 py-16 text-slate-300 sm:py-20">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(240,138,16,0.18),transparent_60%)]" />
      <Container className="relative">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">{eyebrow}</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-bold text-white sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg">{intro}</p>
      </Container>
    </header>
  )
}

export function Loading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-slate-500">
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: ApiError; onRetry?: () => void }) {
  return (
    <div role="alert" className="mx-auto my-12 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
      <TriangleAlert className="size-8 text-red-600" aria-hidden />
      <p className="text-red-800">{error.message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
          Réessayer
        </button>
      )}
    </div>
  )
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 ring-inset">
      {children}
    </span>
  )
}

/** Fine bande aux couleurs du drapeau guinéen. */
export function FlagStripe({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`flex h-1 ${className}`}>
      <span className="flex-1 bg-flag-red" />
      <span className="flex-1 bg-flag-yellow" />
      <span className="flex-1 bg-flag-green" />
    </div>
  )
}
