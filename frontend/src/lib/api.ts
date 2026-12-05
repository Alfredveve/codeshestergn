import type {
  ContactPayload,
  ContactResponse,
  FieldErrors,
  Formation,
  Profile,
  Project,
  Service,
} from './types'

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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const cacheable = !init?.method || init.method === 'GET'
  if (cacheable && cache.has(path)) return cache.get(path) as T

  let res: Response
  try {
    res = await fetch(`${BASE_URL}/api${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...init?.headers },
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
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
  if (cacheable) cache.set(path, body)
  return body as T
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
