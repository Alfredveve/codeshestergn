import { ArrowRight, BookOpen, Check, ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { enrollLink, LEVEL_STYLES } from '../lib/formations'
import type { Formation, Project, Service } from '../lib/types'
import { messages, whatsappLink } from '../lib/whatsapp'
import { ServiceIcon } from './ServiceIcon'
import { WhatsAppIcon } from './WhatsAppIcon'
import { Tag } from './ui'

export function ServiceCard({ service, whatsapp }: { service: Service; whatsapp?: string }) {
  return (
    <article className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md">
      <div className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
        <ServiceIcon name={service.icon} className="size-6" />
      </div>
      <h3 className="mt-5 text-lg font-semibold">
        <Link to={`/services/${service.slug}`} className="after:absolute after:inset-0">
          {service.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-slate-600">{service.summary}</p>
      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
          En savoir plus <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden />
        </span>
        {whatsapp && (
          <a
            href={whatsappLink(whatsapp, messages.service(service.title))}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#178246] ring-1 ring-[#1f9d55]/30 hover:bg-emerald-100"
          >
            <WhatsAppIcon className="size-4" /> WhatsApp
            <span className="sr-only">: discuter du service {service.title}</span>
          </a>
        )}
      </div>
    </article>
  )
}

export function LevelBadge({ level }: { level: string }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${LEVEL_STYLES[level] ?? 'bg-slate-50 text-slate-700 ring-slate-200'}`}>
      {level}
    </span>
  )
}

export function FormationCard({ formation }: { formation: Formation }) {
  const detail = `/formations/${formation.slug}`
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link to={detail} tabIndex={-1} aria-hidden className="block overflow-hidden bg-ink-900">
        <img
          src={formation.image}
          alt=""
          width={1200}
          height={675}
          loading="lazy"
          decoding="async"
          className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge level={formation.level} />
          <Tag>{formation.format}</Tag>
        </div>
        <h3 className="mt-4 text-lg font-semibold">
          <Link to={detail} className="hover:text-brand-600">{formation.title}</Link>
        </h3>
        <p className="mt-2 text-slate-600">{formation.summary}</p>
        <ul className="mt-4 flex-1 space-y-2 text-sm">
          {formation.modules.map((m) => (
            <li key={m} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-flag-green" aria-hidden />
              {m}
            </li>
          ))}
        </ul>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link
            to={detail}
            className="inline-flex items-center justify-center gap-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-ink-900 ring-1 ring-slate-300 ring-inset hover:bg-slate-50"
          >
            Détails <ArrowRight className="size-4" aria-hidden />
            <span className="sr-only">de la formation {formation.title}</span>
          </Link>
          <Link
            to={enrollLink(formation.title)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-700"
          >
            <BookOpen className="size-4" aria-hidden /> S'inscrire
          </Link>
        </div>
      </div>
    </article>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold">{project.title}</h3>
      <p className="mt-2 flex-1 text-slate-600">{project.summary}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {project.stack.map((s) => (
          <Tag key={s}>{s}</Tag>
        ))}
      </div>
      <a
        href={project.repo_url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-500"
      >
        Voir le code <ExternalLink className="size-4" aria-hidden />
        <span className="sr-only">(ouvre un nouvel onglet)</span>
      </a>
    </article>
  )
}
