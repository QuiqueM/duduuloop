import { createRouter, createWebHistory } from 'vue-router'
import { isSignedIn, sessionReady } from '@/composables/useSession'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'inicio', component: () => import('@/views/InicioView.vue') },
    { path: '/nuevo', name: 'nuevo', component: () => import('@/views/NuevoGastoView.vue') },
    { path: '/reporte', name: 'reporte', component: () => import('@/views/ReporteView.vue') },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { publico: true },
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'inicio' } },
  ],
})

router.beforeEach(async (to) => {
  await sessionReady

  if (to.meta.publico) {
    return isSignedIn.value ? { name: 'inicio' } : true
  }
  return isSignedIn.value ? true : { name: 'login' }
})
