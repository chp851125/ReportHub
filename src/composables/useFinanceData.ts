import { computed } from 'vue'
import { generateExpenses, generateOrderCosts } from '../data/financeGenerator'
import { useOrders } from './useOrders'

// 模組層級：成本與費用跟著訂單（同一個種子與今天）一起重新產生
const { orders, seed, today } = useOrders()
const orderCosts = computed(() => generateOrderCosts(seed.value, orders.value))
const costMap = computed(() => new Map(orderCosts.value.map((c) => [c.orderId, c])))
const expenses = computed(() => generateExpenses(seed.value, today.value, orders.value))

/** 與訂單串接的兩份資料：訂單成本（以 orderId 串接）、營運費用（以月份＋區域串接） */
export function useFinanceData() {
  return { orderCosts, costMap, expenses }
}
