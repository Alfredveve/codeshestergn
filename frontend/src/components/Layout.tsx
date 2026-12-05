import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useNavigation } from 'react-router'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
import { ContactInfo } from './ContactInfo'
import { WhatsAppChat } from './WhatsAppChat'
import { Container, FlagStripe } from './ui'

const YEAR = new Date().getFullYear()

const NAV = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/services', label: 'Services' },
  { to: '/formations', label: 'Formations' },
  { to: '/realisations', label: 'Réalisations' },
  { to: '/a-propos', label: 'À propos' },
]

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-white">
      <span className="flex size-8 items-center justify-center rounded-lg bg-brand-500 text-ink-950">{'</>'}</span>
      Codeshestergn
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${isActive ? 'text-brand-400' : 'text-slate-300 hover:text-white'}`

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/95 backdrop-blur">
      <FlagStripe />
      <Container className="flex h-16 items-center justify-between">
        <Logo />
        <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkClass} onClick={() => setOpen(false)}>
              {n.label}
            </NavLink>
          ))}
          <Link to="/contact" className="ml-3 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-brand-400">
            Nous contacter
          </Link>
        </nav>
        <button
          type="button"
          className="rounded-md p-2 text-slate-300 hover:text-white md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
          <span className="sr-only">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
        </button>
      </Container>
      {open && (
        <nav id="menu-mobile" aria-label="Navigation mobile" className="border-t border-white/10 md:hidden">
          <Container className="flex flex-col py-3">
            {[...NAV, { to: '/contact', label: 'Contact', end: false }].map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={linkClass} onClick={() => setOpen(false)}>
                {n.label}
              </NavLink>
            ))}
          </Container>
        </nav>
      )}
    </header>
  )
}

function Footer() {
  const profile = useApi((s) => api.profile(s))
  return (
    <footer className="bg-ink-950 text-slate-400">
      <Container className="grid gap-8 py-12 sm:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 text-sm">Conseil et services informatiques à Conakry, Guinée.</p>
          {profile.data && <div className="mt-5"><ContactInfo profile={profile.data} tone="dark" /></div>}
        </div>
        <nav aria-label="Liens du pied de page">
          <h2 className="font-display text-sm font-semibold text-white">Navigation</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV.slice(1).map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:text-white">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-sm font-semibold text-white">Retrouvez-nous</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a className="hover:text-white" href="https://github.com/Alfredveve" target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a className="hover:text-white" href="https://www.facebook.com/albredveve.beavogui" target="_blank" rel="noopener noreferrer">Facebook</a></li>
            <li><a className="hover:text-white" href="https://www.google.com/search?q=Codeshestergn" target="_blank" rel="noopener noreferrer">Fiche Google</a></li>
            <li><a className="hover:text-white" href="https://www.google.com/maps/search/?api=1&query=Codeshestergn%20Kagb%C3%A9len%20Conakry" target="_blank" rel="noopener noreferrer">Google Maps</a></li>
          </ul>
        </div>
      </Container>
      {/* Espace en bas pour ne pas masquer le texte sous le bouton WhatsApp flottant */}
      <div className="border-t border-white/10 pt-5 pb-24 text-center text-xs sm:pb-5">
        © {YEAR} Codeshestergn — Kagbélen, Conakry
      </div>
    </footer>
  )
}

export function Layout() {
  const navigation = useNavigation()
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Aller au contenu
      </a>
      {navigation.state !== 'idle' && (
        <div role="progressbar" aria-label="Chargement de la page" className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-brand-500" />
      )}
      <Header />
      <main id="contenu" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppChat />
      <ScrollRestoration />
    </div>
  )
}
