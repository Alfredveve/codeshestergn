import { CheckCircle2, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { ContactInfo } from '../components/ContactInfo'
import { Container, PageHeader } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api, ApiError } from '../lib/api'
import type { ContactPayload } from '../lib/types'

type Errors = Partial<Record<keyof ContactPayload, string>>
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; message: string } | { kind: 'error'; message: string }

function validate(p: ContactPayload): Errors {
  const e: Errors = {}
  if (p.name.trim().length < 2) e.name = 'Indiquez votre nom (2 caractères minimum).'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) e.email = 'Adresse e-mail invalide.'
  if (p.subject.trim().length < 2) e.subject = 'Précisez le sujet.'
  if (p.message.trim().length < 10) e.message = 'Votre message doit contenir au moins 10 caractères.'
  return e
}

const inputClass =
  'mt-1 block w-full rounded-lg border-0 bg-white px-3.5 py-2.5 text-ink-900 ring-1 ring-slate-300 ring-inset placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 aria-[invalid=true]:ring-red-500'

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink-900">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
}

export default function Contact() {
  const [params] = useSearchParams()
  const profile = useApi((s) => api.profile(s))
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const payload: ContactPayload = {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      phone: String(data.get('phone') ?? '') || undefined,
      subject: String(data.get('subject') ?? ''),
      message: String(data.get('message') ?? ''),
      website: String(data.get('website') ?? ''),
    }
    const local = validate(payload)
    setErrors(local)
    if (Object.keys(local).length > 0) return

    setStatus({ kind: 'sending' })
    try {
      const res = await api.contact(payload)
      form.reset()
      setStatus({ kind: 'sent', message: res.message })
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        const server: Errors = {}
        for (const [k, v] of Object.entries(err.fields)) server[k as keyof ContactPayload] = v[0]?.message ?? 'Valeur invalide.'
        setErrors(server)
      }
      setStatus({ kind: 'error', message: err instanceof ApiError ? err.message : 'Une erreur est survenue.' })
    }
  }

  const aria = (k: keyof ContactPayload) => ({
    'aria-invalid': Boolean(errors[k]),
    'aria-describedby': errors[k] ? `${k}-error` : undefined,
  })

  return (
    <>
      <PageHeader eyebrow="Contact" title="Parlons de votre besoin" intro="Appelez-nous à toute heure, 24h/24, ou décrivez votre demande ci-dessous : nous revenons vers vous rapidement." />
      <Container className="py-16">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_2fr]">
          <aside className="h-fit rounded-2xl bg-ink-900 p-6 text-slate-300">
            <h2 className="text-lg font-semibold text-white">Coordonnées</h2>
            <div className="mt-4">
              {profile.data ? <ContactInfo profile={profile.data} tone="dark" /> : <p className="text-sm">Kagbélen, Conakry, Guinée</p>}
            </div>
          </aside>
          <div>
          {status.kind === 'sent' ? (
            <div role="status" className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center">
              <CheckCircle2 className="size-10 text-flag-green" aria-hidden />
              <p className="text-lg text-emerald-900">{status.message}</p>
              <button type="button" onClick={() => setStatus({ kind: 'idle' })} className="text-sm font-semibold text-emerald-800 underline">
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={onSubmit}
              onChange={(e) => {
                const target = e.target
                if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return
                const name = target.name as keyof ContactPayload
                if (errors[name])setErrors(({ [name]: _removed, ...rest }) => rest)
              }}
className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <Field id="name" label="Nom complet *" error={errors.name}>
                  <input id="name" name="name" autoComplete="name" required className={inputClass} {...aria('name')} />
                </Field>
                <Field id="email" label="E-mail *" error={errors.email}>
                  <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} {...aria('email')} />
                </Field>
              </div>
              <Field id="phone" label="Téléphone (facultatif)" error={errors.phone}>
                <input id="phone" name="phone" type="tel" autoComplete="tel" className={inputClass} {...aria('phone')} />
              </Field>
              <Field id="subject" label="Sujet *" error={errors.subject}>
                <input id="subject" name="subject" required defaultValue={params.get('sujet') ?? ''} className={inputClass} {...aria('subject')} />
              </Field>
              <Field id="message" label="Message *" error={errors.message}>
                <textarea id="message" name="message" rows={6} required className={inputClass} {...aria('message')} />
              </Field>
              {/* Champ piège pour les robots, invisible pour les humains */}
              <div aria-hidden className="absolute -left-[9999px]">
                <label htmlFor="website">Site web</label>
                <input id="website" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              {status.kind === 'error' && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{status.message}</p>
              )}
              <button
                type="submit"
                disabled={status.kind === 'sending'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 py-3 font-semibold text-ink-950 hover:bg-brand-400 disabled:opacity-60 sm:w-auto"
              >
                <Send className="size-4" aria-hidden />
                {status.kind === 'sending' ? 'Envoi en cours…' : 'Envoyer le message'}
              </button>
            </form>
          )}
          </div>
        </div>
      </Container>
    </>
  )
}
