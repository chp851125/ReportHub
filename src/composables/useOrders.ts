import { computed, ref } from 'vue'
import { generateOrders } from '../data/generator'
import { todayString } from '../utils/date'

const SEED_STORAGE_KEY = 'reporthub:seed'

function newSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff) + 1
}

function loadSeed(): number {
  try {
    const raw = localStorage.getItem(SEED_STORAGE_KEY)
    const parsed = raw === null ? NaN : Number(raw)
    if (Number.isInteger(parsed) && parsed > 0) return parsed
  } catch {
    // localStorage 無法使用時，退回本次載入有效的隨機種子
  }
  const seed = newSeed()
  saveSeed(seed)
  return seed
}

function saveSeed(seed: number): void {
  try {
    localStorage.setItem(SEED_STORAGE_KEY, String(seed))
  } catch {
    // 忽略：無法持久化時，重新整理後資料會改變
  }
}

// 模組層級狀態：所有元件共用同一份資料
const seed = ref(loadSeed())
const today = ref(todayString())
const orders = computed(() => generateOrders(seed.value, today.value))

export function useOrders() {
  function regenerate(): void {
    seed.value = newSeed()
    today.value = todayString()
    saveSeed(seed.value)
  }

  return {
    orders,
    seed: computed(() => seed.value),
    today: computed(() => today.value),
    regenerate,
  }
}
