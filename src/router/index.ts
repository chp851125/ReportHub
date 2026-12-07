import { createRouter, createWebHashHistory } from 'vue-router'
import OverviewView from '../views/OverviewView.vue'
import OrdersView from '../views/OrdersView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'overview', component: OverviewView },
    { path: '/orders', name: 'orders', component: OrdersView },
    // 404：放在最後，攔截所有未知路徑
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
})

// 僅開發環境註冊的資料檢查頁
if (import.meta.env.DEV) {
  router.addRoute({
    path: '/dev/check',
    name: 'dev-check',
    component: () => import('../views/DevCheckView.vue'),
  })
}

export default router
