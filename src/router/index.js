import { createRouter, createWebHistory } from 'vue-router'

// BO
import BoLoginView     from '@/views/bo/BoLoginView.vue'
import BoDashboardView from '@/views/bo/BoDashboardView.vue'
import BoImportView    from '@/views/bo/BoImportView.vue'
import BoResetView     from '@/views/bo/BoResetView.vue'
import BoTicketsView   from '@/views/bo/BoTicketsView.vue'
import BoAssetsView    from '@/views/bo/BoAssetsView.vue'
import BoSettingsView  from '@/views/bo/BoSettingsView.vue'

// FO
import FoHomeView      from '@/views/fo/FoHomeView.vue'
import FoTicketsView   from '@/views/fo/FoTicketsView.vue'
import FoDashboardView from '@/views/fo/FoDashboardView.vue'
import FoProfilView    from '@/views/fo/FoProfilView.vue'
import FoAssetsView    from '@/views/fo/FoAssetsView.vue'
import FoKanbanView    from '@/views/fo/FoKanbanView.vue'
// import FoKanbanView    from '@/views/fo/AfficheCosts.vue'
import AfficheCosts from '@/views/fo/AfficheCosts.vue'
import NewImportPage from '@/views/fo/NewImportPage.vue'
import pageModifCost from '@/views/fo/pageModifCost.vue'
import pageLearnModifCost from '@/views/fo/pageLearnModifCost.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Racine
    { path: '/', redirect: '/fo' },

    // ── FRONT-OFFICE ──────────────────────────
    { path: '/fo',           name: 'fo-home',      component: FoHomeView      },
    { path: '/fo/tickets',   name: 'fo-tickets',   component: FoTicketsView   },
    { path: '/fo/dashboard', name: 'fo-dashboard', component: FoDashboardView },
    { path: '/fo/profil',    name: 'fo-profil',    component: FoProfilView    },
    { path: '/fo/assets',    name: 'fo-assets',    component: FoAssetsView    },
    { path: '/fo/kanban',     name: 'fo-kanban',     component: FoKanbanView   },
    { path: '/bo/settings',   name: 'bo-settings',   component: BoSettingsView },
    { path: '/fo/AfficheCosts',   name: 'fo-aff',   component: AfficheCosts },
    { path: '/fo/NewImportPage',   name: 'fo-newImp',   component: NewImportPage },
    { path: '/fo/pageModifCost',   name: 'fo-modifCost',   component: pageModifCost },
    { path: '/fo/pageLearnModifCost',   name: 'fo-learnModifCost',   component: pageLearnModifCost },

    // ── BACK-OFFICE ───────────────────────────
    { path: '/bo',           name: 'bo-login',     component: BoLoginView     },
    { path: '/bo/dashboard', name: 'bo-dashboard', component: BoDashboardView },
    { path: '/bo/import',    name: 'bo-import',    component: BoImportView    },
    { path: '/bo/tickets',   name: 'bo-tickets',   component: BoTicketsView   },
    { path: '/bo/assets',    name: 'bo-assets',    component: BoAssetsView    },
    { path: '/bo/reset',     name: 'bo-reset',     component: BoResetView     },
  ]
})

router.beforeEach((to) => {
  const boAccess = sessionStorage.getItem('bo_access')
  if (to.path.startsWith('/bo') && to.path !== '/bo' && !boAccess) return '/bo'
  if (to.path === '/bo' && boAccess) return '/bo/dashboard'
  return true
})

export default router