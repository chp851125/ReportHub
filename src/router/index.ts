import { createRouter, createWebHashHistory } from 'vue-router'
import OverviewView from '../views/OverviewView.vue'
import OrdersView from '../views/OrdersView.vue'
import CostsView from '../views/CostsView.vue'
import ExpensesView from '../views/ExpensesView.vue'
import PnlView from '../views/PnlView.vue'
import SalesRepsView from '../views/SalesRepsView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'overview', component: OverviewView },
    { path: '/orders', name: 'orders', component: OrdersView },
    { path: '/sales-reps', name: 'sales-reps', component: SalesRepsView },
    { path: '/costs', name: 'costs', component: CostsView },
    { path: '/expenses', name: 'expenses', component: ExpensesView },
    { path: '/pnl', name: 'pnl', component: PnlView },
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
