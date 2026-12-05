import type {
  ContactPayload,
  ContactResponse,
  FieldErrors,
  Formation,
  Profile,
  Project,
  Service,
} from './types'
import { snapshotFor } from './snapshot'

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly fields?: FieldErrors

  constructor(status: number, message: string, fields?: FieldErrors) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

/** Réponses GET déjà reçues : le contenu est statique pendant la visite. */
const cache = new Map<string, unknown>()

/** Au-delà de ce délai, une lecture bascule sur la copie intégrée au site. */
const READ_TIMEOUT_MS = 6000

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const isRead = !init?.method || init.method === 'GET'
  if (isRead && cache.has(path)) return cache.get(path) as T

  try {
    const body = await send<T>(path, init, isRead)
    if (isRead) cache.set(path, body)
    return body
  } catch (err) {
    // API en veille, lente ou injoignable : on affiche la copie intégrée.
    const fallback = isRead ? snapshotFor(path) : undefined
    const recoverable = err instanceof ApiError && (err.status === 0 || err.status >= 500)
    if (fallback !== undefined && recoverable && !init?.signal?.aborted) return fallback as T
    throw err
  }
}

async function send<T>(path: string, init: RequestInit | undefined, isRead: boolean): Promise<T> {
  const signals = [init?.signal, isRead ? AbortSignal.timeout(READ_TIMEOUT_MS) : undefined].filter(
    (s): s is AbortSignal => Boolean(s),
  )

  let res: Response
  try {
    res = await fetch(`${BASE_URL}/api${path}`, {
      ...init,
      signal: signals.length ? AbortSignal.any(signals) : undefined,
      headers: { Accept: 'application/json', ...init?.headers },
    })
  } catch (err) {
    if (init?.signal?.aborted) throw err
    throw new ApiError(0, 'Impossible de joindre le serveur. Vérifiez votre connexion.')
  }

  const body = await res.json().catch(() => null)
  if (!res.ok) {
    const fallback =
      res.status >= 500
        ? 'Le serveur est momentanément indisponible. Réessayez dans un instant.'
        : `Erreur ${res.status}`
    throw new ApiError(res.status, body?.message ?? fallback, body?.fields)
  }
  return body as T
}

/** Réveille l'API dès l'ouverture du site, pour que le formulaire réponde vite. */
export function wakeApi(): void {
  fetch(`${BASE_URL}/api/health`, { cache: 'no-store' }).catch(() => {})
}

export const api = {
  profile: (signal?: AbortSignal) => request<Profile>('/profile', { signal }),
  services: (signal?: AbortSignal) => request<Service[]>('/services', { signal }),
  service: (slug: string, signal?: AbortSignal) =>
    request<Service>(`/services/${encodeURIComponent(slug)}`, { signal }),
  formations: (signal?: AbortSignal) => request<Formation[]>('/formations', { signal }),
  formation: (slug: string, signal?: AbortSignal) =>
    request<Formation>(`/formations/${encodeURIComponent(slug)}`, { signal }),
  projects: (signal?: AbortSignal) => request<Project[]>('/projects', { signal }),
  contact: (payload: ContactPayload) =>
    request<ContactResponse>('/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
}
