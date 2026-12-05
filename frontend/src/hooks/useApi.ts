import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../lib/api'

type Result<T> =
  | { status: 'loading'; data?: undefined; error?: undefined }
  | { status: 'success'; data: T; error?: undefined }
  | { status: 'error'; data?: undefined; error: ApiError }

type Settled<T> = { key: string } & ({ ok: true; data: T } | { ok: false; error: ApiError })

/**
 * Charge une ressource de l'API et annule la requête au démontage
 * ou quand les dépendances changent. L'état « chargement » est dérivé :
 * tant que la réponse ne correspond pas aux dépendances courantes, on charge.
 */
export function useApi<T>(fetcher: (signal: AbortSignal) => Promise<T>, deps: readonly unknown[] = []) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const key = JSON.stringify([...deps, attempt])

  useEffect(() => {
    const controller = new AbortController()
    fetcher(controller.signal)
      .then((data) => setSettled({ key, ok: true, data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const error = err instanceof ApiError ? err : new ApiError(0, 'Erreur inattendue.')
        setSettled({ key, ok: false, error })
      })
    return () => controller.abort()
    // `fetcher` est recréé à chaque rendu : seules les dépendances déclarées comptent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  let result: Result<T> = { status: 'loading' }
  if (settled?.key === key) {
    result = settled.ok ? { status: 'success', data: settled.data } : { status: 'error', error: settled.error }
  }
  return { ...result, retry }
}
