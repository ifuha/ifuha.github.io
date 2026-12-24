import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { Layout } from './Layout.tsx'
import { About } from './pages/About.tsx'
import { Home } from './pages/Home.tsx'
import { NotFound } from './pages/NotFound.tsx'
import { Works } from './pages/Works.tsx'

const root = createRootRoute({ component: Layout, notFoundComponent: NotFound })

const routeTree = root.addChildren([
  createRoute({ getParentRoute: () => root, path: '/', component: Home }),
  createRoute({ getParentRoute: () => root, path: '/works', component: Works }),
  createRoute({ getParentRoute: () => root, path: '/about', component: About }),
])

export const router = createRouter({
  routeTree,
  scrollRestoration: true,
  scrollRestorationBehavior: 'instant',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
