import { computed, watch } from 'vue'
import { useRoute, useRouter, type LocationQuery, type LocationQueryRaw } from 'vue-router'
import { CATEGORIES, REGIONS } from '../data/constants'
import type { Category, Order, Region } from '../data/types'
import { isValidDateString, previousRange, quickRange, type DateRange } from '../utils/date'
import { useOrders } from './useOrders'

export interface Filters extends DateRange {
  regions: Region[]
  categories: Category[]
}

/** 帶有篩選列的頁面（路由名稱） */
const FILTER_ROUTES: readonly string[] = ['overview', 'orders', 'sales-reps', 'costs', 'expenses', 'pnl']
const FILTER_KEYS = ['from', 'to', 'regions', 'categories'] as const

function defaultFilters(today: string): Filters {
  return { ...quickRange('last90', today), regions: [], categories: [] }
}

function firstString(value: LocationQuery[string] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value
  return typeof v === 'string' ? v : null
}

/** 解析逗號分隔清單；任何一項不合法、或有重複，整個參數視為不合法（回傳 null） */
function parseList<T extends string>(raw: string | null, allowed: readonly T[]): T[] | null {
  if (raw === null || raw === '') return null
  const items = raw.split(',')
  if (new Set(items).size !== items.length) return null
  if (!items.every((item) => (allowed as readonly string[]).includes(item))) return null
  return items as T[]
}

/** 網址 query → 篩選條件；不合法的參數各自退回預設（日期兩個一組） */
export function parseFilters(query: LocationQuery, today: string): Filters {
  const result = defaultFilters(today)
  const from = firstString(query.from)
  const to = firstString(query.to)
  if (from && to && isValidDateString(from) && isValidDateString(to) && from <= to) {
    result.from = from
    result.to = to
  }
  result.regions = parseList(firstString(query.regions), REGIONS) ?? []
  result.categories = parseList(firstString(query.categories), CATEGORIES) ?? []
  return result
}

/** 篩選條件 → 網址 query（日期一律寫出；多選為空則省略） */
export function serializeFilters(filters: Filters): Record<(typeof FILTER_KEYS)[number], string | undefined> {
  return {
    from: filters.from,
    to: filters.to,
    regions: filters.regions.length ? filters.regions.join(',') : undefined,
    categories: filters.categories.length ? filters.categories.join(',') : undefined,
  }
}

function queryDiffers(query: LocationQuery, target: ReturnType<typeof serializeFilters>): boolean {
  return FILTER_KEYS.some((key) => (firstString(query[key]) ?? undefined) !== target[key])
}

/**
 * 篩選狀態以網址 query 為唯一來源：讀取時解析網址，修改時寫回網址。
 * 重新整理、貼上網址、上一頁/下一頁都能還原。
 */
export function useFilters() {
  const route = useRoute()
  const router = useRouter()
  const { orders, today } = useOrders()

  const filters = computed(() => parseFilters(route.query, today.value))

  function update(next: Partial<Filters>): Promise<unknown> {
    const merged: Filters = { ...filters.value, ...next }
    return router.replace({ query: { ...route.query, ...serializeFilters(merged) } as LocationQueryRaw })
  }

  const dateRange = computed<[string, string]>({
    get: (): [string, string] => [filters.value.from, filters.value.to],
    set: (value: [string, string]) => void update({ from: value[0], to: value[1] }),
  })
  const regions = computed<Region[]>({
    get: () => filters.value.regions,
    set: (value) => void update({ regions: value }),
  })
  const categories = computed<Category[]>({
    get: () => filters.value.categories,
    set: (value) => void update({ categories: value }),
  })

  function clearFilters(): void {
    void update(defaultFilters(today.value))
  }

  const isDefault = computed(() => !queryDiffers(route.query, serializeFilters(defaultFilters(today.value))))

  /** 套用區域／類別篩選與指定日期區間（含頭含尾，以 orderDate 字串比較） */
  function selectOrders(range: DateRange, ignoreCategory = false): Order[] {
    const { regions: rs, categories } = filters.value
    const cs = ignoreCategory ? [] : categories
    return orders.value.filter(
      (o) =>
        o.orderDate >= range.from &&
        o.orderDate <= range.to &&
        (rs.length === 0 || rs.includes(o.region)) &&
        (cs.length === 0 || cs.includes(o.category)),
    )
  }

  const filteredOrders = computed<Order[]>(() => selectOrders(filters.value))
  /** 前期（R4：緊接在前、長度相同）套用相同區域／類別篩選後的訂單 */
  const previousOrders = computed<Order[]>(() => selectOrders(previousRange(filters.value)))
  /** 只套用日期與區域（不分類別）的訂單；營運費用不分類別，損益頁以此對照 */
  const regionOrders = computed<Order[]>(() => selectOrders(filters.value, true))
  const previousRegionOrders = computed<Order[]>(() => selectOrders(previousRange(filters.value), true))
  const matchedCount = computed(() => filteredOrders.value.length)

  /** 切換頁面時帶著篩選條件的 query（供 RouterLink 使用） */
  const filterQuery = computed(() => {
    const s = serializeFilters(filters.value)
    return Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)) as Record<string, string>
  })

  return {
    filters,
    dateRange,
    regions,
    categories,
    clearFilters,
    isDefault,
    filteredOrders,
    previousOrders,
    regionOrders,
    previousRegionOrders,
    matchedCount,
    filterQuery,
    update,
  }
}

/** 只需在 App 呼叫一次：網址缺漏或不合法時，把正規化後的篩選條件寫回網址 */
export function useFilterQuerySync(): void {
  const route = useRoute()
  const router = useRouter()
  const { today } = useOrders()

  watch(
    () => [route.name, route.query, today.value] as const,
    ([name, query]) => {
      if (!FILTER_ROUTES.includes(name as string)) return
      const target = serializeFilters(parseFilters(query, today.value))
      if (queryDiffers(query, target)) {
        void router.replace({ query: { ...query, ...target } as LocationQueryRaw })
      }
    },
    { immediate: true },
  )
}
