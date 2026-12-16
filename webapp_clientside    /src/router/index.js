import { createRouter, createWebHistory } from 'vue-router'

import Home from '../components/HelloWord.vue'
import Animals from '../views/AnimalList.vue'
import Zones from '../views/ZoneList.vue'
import Foods from '../views/FoodList.vue'
import Tickets from '../views/TicketsPage.vue'
import ZooMap from '../views/ZooMapPage.vue'
import EntityShow from '../views/EntityShow.vue'
import EntityForm from '../views/EntityForm.vue'
import AuthView from '../views/AuthView.vue'
import AccountView from '../views/AccountView.vue'
import AnimalStatistics from '../views/AnimalStatistics.vue'
import { authState, restoreSession } from '../services/auth'

// Les 4 routes CRUD d'une entité :
//   /animals          liste
//   /animals/new      formulaire vide (ADD)   <- doit rester AVANT /:id
//   /animals/:id      fiche (SHOW)
//   /animals/:id/edit formulaire pré-rempli (EDIT)
function crud(key, name, List) {
  return [
    { path: `/${key}`, name, component: List },
    { path: `/${key}/new`, name: name + 'New', component: EntityForm, props: { entity: key }, meta: { requiresEmployee: true } },
    { path: `/${key}/:id`, name: name + 'Show', component: EntityShow, props: { entity: key } },
    { path: `/${key}/:id/edit`, name: name + 'Edit', component: EntityForm, props: { entity: key }, meta: { requiresEmployee: true } }
  ]
}

const routes = [
  { path: '/', name: 'Home', component: Home },
  ...crud('animals', 'Animals', Animals),
  ...crud('zones', 'Zones', Zones),
  ...crud('foods', 'Foods', Foods),
  { path: '/purchases', name: 'Purchases', component: AccountView, meta: { requiresAuth: true, requiresClient: true } },
  { path: '/tickets', name: 'Tickets', component: Tickets, meta: { clientOrGuest: true } },
  { path: '/map', name: 'ZooMap', component: ZooMap },
  { path: '/animal-statistics', name: 'AnimalStatistics', component: AnimalStatistics },
  { path: '/login', name: 'Login', component: AuthView, props: { mode: 'login' } },
  { path: '/register', name: 'Register', component: AuthView, props: { mode: 'register' } },
  { path: '/account', name: 'Account', component: AccountView, meta: { requiresAuth: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Retour arrière du navigateur : on retrouve la position précédente
    if (savedPosition) return savedPosition
    // Liens du type /#ancre : on défile jusqu'à la section
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    // Simple changement de filtre sur la même page : on ne bouge pas
    if (to.path === from.path) return false
    return { top: 0 }
  }
})

router.beforeEach(async to => {
  const user = await restoreSession()

  if ((to.name === 'Login' || to.name === 'Register') && user) return { name: 'Account' }
  if ((to.meta.requiresAuth || to.meta.requiresEmployee || to.meta.requiresClient) && !user) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresEmployee && user.function_user !== 'Employee') return { name: 'Account' }
  if ((to.meta.requiresClient || to.meta.clientOrGuest) && user && user.function_user !== 'Client') return { name: 'Account' }

  // Keep the shared reactive state available to the navigation and page views.
  authState.loading = false
  return true
})

export default router
