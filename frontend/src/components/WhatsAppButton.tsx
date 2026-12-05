import type { ReactNode } from 'react'
import { whatsappLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

/** Lien « Discuter sur WhatsApp » avec message pré-rempli. */
export function WhatsAppButton({
  number,
  message,
  children = 'Discuter sur WhatsApp',
  variant = 'solid',
  className = '',
}: {
  number: string
  message: string
  children?: ReactNode
  variant?: 'solid' | 'outline'
  className?: string
}) {
  const style =
    variant === 'solid'
      ? 'bg-[#1f9d55] text-white hover:bg-[#178246]'
      : 'text-[#178246] ring-1 ring-inset ring-[#1f9d55]/40 hover:bg-emerald-50'
  return (
    <a
      href={whatsappLink(number, message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${style} ${className}`}
    >
      <WhatsAppIcon className="size-5" />
      {children}
      <span className="sr-only">(ouvre WhatsApp dans un nouvel onglet)</span>
    </a>
  )
}
