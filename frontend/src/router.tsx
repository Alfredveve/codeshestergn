import { createBrowserRouter } from 'react-router'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import RouteError from './pages/RouteError'

/** Charge une page à la demande (code splitting). */
const lazyPage = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({
  Component: (await load()).default,
})

export const router = createBrowserRouter([
  {
    Component: Layout,
    errorElement: <RouteError />,
    children: [
      { index: true, Component: Home },
      { path: 'services', lazy: lazyPage(() => import('./pages/Services')) },
      { path: 'services/:slug', lazy: lazyPage(() => import('./pages/ServiceDetail')) },
      { path: 'formations', lazy: lazyPage(() => import('./pages/Formations')) },
      { path: 'formations/:slug', lazy: lazyPage(() => import('./pages/FormationDetail')) },
      { path: 'realisations', lazy: lazyPage(() => import('./pages/Projects')) },
      { path: 'a-propos', lazy: lazyPage(() => import('./pages/About')) },
      { path: 'contact', lazy: lazyPage(() => import('./pages/Contact')) },
      { path: '*', Component: NotFound },
    ],
  },
])
