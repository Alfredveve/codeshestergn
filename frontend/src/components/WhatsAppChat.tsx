import { Send, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
import { messages, whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

/**
 * Bouton flottant présent sur toutes les pages : ouvre un panneau qui démarre
 * une conversation WhatsApp, soit sur un service précis, soit avec un message libre.
 */
export function WhatsAppChat() {
  const profile = useApi((s) => api.profile(s))
  const services = useApi((s) => api.services(s))
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const panelId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector<HTMLElement>('a, textarea')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!profile.data) return null
  const { whatsapp, whatsapp_display, hours } = profile.data.contact

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const message = text.trim() ? messages.custom(text) : messages.general()
    window.open(whatsappLink(whatsapp, message), '_blank', 'noopener,noreferrer')
    setText('')
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label="Discuter avec Codeshestergn sur WhatsApp"
          className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        >
          <div className="flex items-start justify-between gap-3 bg-[#1f9d55] p-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-white/20">
                <WhatsAppIcon className="size-6" />
              </span>
              <div>
                <p className="font-display font-semibold">Codeshestergn</p>
                <p className="text-xs text-emerald-50">{hours} · {whatsapp_display}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-emerald-50 hover:bg-white/10 hover:text-white"
            >
              <X className="size-5" aria-hidden />
              <span className="sr-only">Fermer</span>
            </button>
          </div>

          <div className="space-y-3 bg-[#efeae2] p-4">
            <p className="max-w-[85%] rounded-xl rounded-tl-none bg-white px-3 py-2 text-sm text-slate-700 shadow-sm">
              Bonjour 👋 Pour quel service pouvons-nous vous aider ?
            </p>
            <ul className="flex flex-wrap gap-2" aria-label="Choisir un service">
              {services.data?.map((s) => (
                <li key={s.slug}>
                  <a
                    href={whatsappLink(whatsapp, messages.service(s.title))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#178246] ring-1 ring-[#1f9d55]/30 hover:bg-emerald-50"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-slate-100 p-3">
            <label htmlFor={`${panelId}-msg`} className="sr-only">Votre message</label>
            <textarea
              id={`${panelId}-msg`}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ou écrivez votre message…"
              className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border-0 bg-slate-100 px-3 py-2 text-sm ring-0 focus:ring-2 focus:ring-[#1f9d55]"
            />
            <button type="submit" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1f9d55] text-white hover:bg-[#178246]">
              <Send className="size-4" aria-hidden />
              <span className="sr-only">Envoyer sur WhatsApp</span>
            </button>
          </form>
        </div>
      )}

      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((o) => !o)}
        className="flex size-14 items-center justify-center rounded-full bg-[#1f9d55] text-white shadow-lg ring-4 ring-white/70 transition hover:scale-105 hover:bg-[#178246]"
      >
        {open ? <X className="size-6" aria-hidden /> : <WhatsAppIcon className="size-7" />}
        <span className="sr-only">{open ? 'Fermer la discussion WhatsApp' : 'Discuter sur WhatsApp'}</span>
      </button>
    </div>
  )
}
