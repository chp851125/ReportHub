<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DataTable from '../components/DataTable.vue'
import FilterBar from '../components/FilterBar.vue'
import { ORDER_STATUSES, STATUS_LABELS } from '../data/constants'
import type { Order, OrderStatus } from '../data/types'
import { useFilters } from '../composables/useFilters'
import { useOrders } from '../composables/useOrders'
import { formatCurrency } from '../utils/format'
import { csvFilename, filterOrdersByStatus, orderSearchText } from '../utils/orderTable'
import type { TableColumn } from '../utils/table'

const { filteredOrders } = useFilters()
const { today } = useOrders()
const route = useRoute()
const router = useRouter()

/** 從其他頁下鑽帶入的搜尋關鍵字（網址 query `keyword`）：只在進入時讀取一次，讀完即從網址移除 */
const keyword = ref(typeof route.query.keyword === 'string' ? route.query.keyword : '')
onMounted(() => {
  if (route.query.keyword === undefined) return
  void router.replace({ query: { ...route.query, keyword: undefined } })
})

const statuses = ref<OrderStatus[]>([])

const STATUS_TAG_TYPE: Record<OrderStatus, 'success' | 'primary' | 'warning' | 'info' | 'danger'> = {
  Cancelled: 'info',
  Paid: 'warning',
  Shipped: 'primary',
  Completed: 'success',
  Returned: 'danger',
}

/** 全域篩選＋狀態篩選後的資料；關鍵字搜尋、排序、分頁與匯出由 DataTable 處理 */
const rows = computed(() => filterOrdersByStatus(filteredOrders.value, statuses.value))

function formatDateTime(s: string): string {
  return s.replace('T', ' ').slice(0, 16)
}

const columns: TableColumn<Order>[] = [
  { prop: 'id', label: '訂單編號', minWidth: 120, value: (o) => o.id },
  { prop: 'orderedAt', label: '日期時間', minWidth: 150, value: (o) => o.orderedAt, display: (o) => formatDateTime(o.orderedAt), csv: (o) => formatDateTime(o.orderedAt) },
  { prop: 'region', label: '區域', minWidth: 80, value: (o) => o.region },
  { prop: 'category', label: '類別', minWidth: 100, value: (o) => o.category },
  { prop: 'product', label: '產品', minWidth: 120, value: (o) => o.product },
  { prop: 'salesRep', label: '業務員', minWidth: 100, value: (o) => o.salesRep },
  { prop: 'quantity', label: '數量', minWidth: 80, align: 'right', value: (o) => o.quantity },
  { prop: 'unitPrice', label: '單價', minWidth: 110, align: 'right', value: (o) => o.unitPrice, display: (o) => formatCurrency(o.unitPrice) },
  { prop: 'amount', label: '金額', minWidth: 120, align: 'right', value: (o) => o.amount, display: (o) => formatCurrency(o.amount) },
  { prop: 'status', label: '狀態', minWidth: 90, value: (o) => o.status, csv: (o) => STATUS_LABELS[o.status] },
]

const drawerVisible = ref(false)
const selected = ref<Order | null>(null)
function openDetail(row: Order): void {
  selected.value = row
  drawerVisible.value = true
}
</script>

<template>
  <section>
    <h2>訂單明細</h2>
    <FilterBar />
    <DataTable
      v-model:keyword="keyword"
      :rows="rows"
      :columns="columns"
      :row-id="(o: Order) => o.id"
      :default-sort="{ prop: 'orderedAt', order: 'desc' }"
      :csv-name="csvFilename(today)"
      unit="訂單"
      :search-text="orderSearchText"
      search-placeholder="搜尋訂單編號、產品、業務員"
      clickable
      @row-click="openDetail"
    >
      <template #toolbar>
        <el-select v-model="statuses" multiple collapse-tags placeholder="全部狀態" class="status-select">
          <el-option v-for="s in ORDER_STATUSES" :key="s" :label="STATUS_LABELS[s]" :value="s" />
        </el-select>
      </template>
      <template #cell-status="{ row }">
        <el-tag :type="STATUS_TAG_TYPE[(row as Order).status]">{{ STATUS_LABELS[(row as Order).status] }}</el-tag>
      </template>
    </DataTable>

    <el-drawer v-model="drawerVisible" title="訂單詳細" size="min(380px, 100%)">
      <el-descriptions v-if="selected" :column="1" border>
        <el-descriptions-item label="訂單編號">{{ selected.id }}</el-descriptions-item>
        <el-descriptions-item label="日期時間">{{ formatDateTime(selected.orderedAt) }}</el-descriptions-item>
        <el-descriptions-item label="區域">{{ selected.region }}</el-descriptions-item>
        <el-descriptions-item label="類別">{{ selected.category }}</el-descriptions-item>
        <el-descriptions-item label="產品">{{ selected.product }}</el-descriptions-item>
        <el-descriptions-item label="業務員">{{ selected.salesRep }}</el-descriptions-item>
        <el-descriptions-item label="數量">{{ selected.quantity }}</el-descriptions-item>
        <el-descriptions-item label="單價">{{ formatCurrency(selected.unitPrice) }}</el-descriptions-item>
        <el-descriptions-item label="金額">{{ formatCurrency(selected.amount) }}</el-descriptions-item>
        <el-descriptions-item label="狀態">
          <el-tag :type="STATUS_TAG_TYPE[selected.status]">{{ STATUS_LABELS[selected.status] }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </section>
</template>

<style scoped>
.status-select {
  width: 200px;
}
</style>
