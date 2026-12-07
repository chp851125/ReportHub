<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import FilterBar from '../components/FilterBar.vue'
import { ORDER_STATUSES, STATUS_LABELS } from '../data/constants'
import type { Order, OrderStatus } from '../data/types'
import { useFilters } from '../composables/useFilters'
import { useOrders } from '../composables/useOrders'
import { downloadCsv, toCsv } from '../utils/csv'
import { formatCurrency } from '../utils/format'
import {
  CSV_HEADERS,
  csvFilename,
  filterOrdersExtra,
  orderToCsvRow,
  sortOrders,
  type SortKey,
  type SortOrder,
} from '../utils/orderTable'

const { filteredOrders } = useFilters()
const { today } = useOrders()

const statuses = ref<OrderStatus[]>([])
const keyword = ref('')
const sortKey = ref<SortKey>('orderedAt')
const sortOrder = ref<SortOrder>('desc')
const page = ref(1)
const pageSize = ref(20)

const STATUS_TAG_TYPE: Record<OrderStatus, 'success' | 'primary' | 'warning' | 'info' | 'danger'> = {
  Cancelled: 'info',
  Paid: 'warning',
  Shipped: 'primary',
  Completed: 'success',
  Returned: 'danger',
}

/** 全域篩選＋本頁額外篩選後的全部資料（匯出與表格共用） */
const rows = computed(() => filterOrdersExtra(filteredOrders.value, statuses.value, keyword.value))
const sortedRows = computed(() => sortOrders(rows.value, sortKey.value, sortOrder.value))
const pageRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return sortedRows.value.slice(start, start + pageSize.value)
})

// 篩選或每頁筆數改變時回到第 1 頁
watch([rows, pageSize], () => {
  page.value = 1
})

function onSortChange(e: { prop: string | null; order: 'ascending' | 'descending' | null }): void {
  if (e.order === null || e.prop === null) {
    sortKey.value = 'orderedAt'
    sortOrder.value = 'desc'
  } else {
    sortKey.value = e.prop as SortKey
    sortOrder.value = e.order === 'ascending' ? 'asc' : 'desc'
  }
  page.value = 1
}

function formatDateTime(s: string): string {
  return s.replace('T', ' ').slice(0, 16)
}

function exportCsv(): void {
  if (rows.value.length === 0) return
  // 匯出順序同目前排序
  downloadCsv(csvFilename(today.value), toCsv(CSV_HEADERS, sortedRows.value.map(orderToCsvRow)))
}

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
    <div class="extra-bar">
      <el-select v-model="statuses" multiple collapse-tags placeholder="全部狀態" class="status-select">
        <el-option v-for="s in ORDER_STATUSES" :key="s" :label="STATUS_LABELS[s]" :value="s" />
      </el-select>
      <el-input
        v-model="keyword"
        clearable
        placeholder="搜尋訂單編號、產品、業務員"
        class="keyword-input"
      />
      <el-button type="primary" :disabled="rows.length === 0" @click="exportCsv">匯出 CSV</el-button>
    </div>

    <p v-if="rows.length > 0" class="summary">符合 {{ rows.length }} 筆訂單</p>
    <el-empty v-if="rows.length === 0" description="沒有符合條件的訂單，請調整篩選條件" />

    <template v-else>
      <el-table
        :data="pageRows"
        row-key="id"
        class="orders-table"
        :default-sort="{ prop: 'orderedAt', order: 'descending' }"
        @sort-change="onSortChange"
        @row-click="openDetail"
      >
        <el-table-column prop="id" label="訂單編號" sortable="custom" min-width="120" />
        <el-table-column prop="orderedAt" label="日期時間" sortable="custom" min-width="150">
          <template #default="{ row }">{{ formatDateTime(row.orderedAt) }}</template>
        </el-table-column>
        <el-table-column prop="region" label="區域" sortable="custom" min-width="80" />
        <el-table-column prop="category" label="類別" sortable="custom" min-width="100" />
        <el-table-column prop="product" label="產品" sortable="custom" min-width="120" />
        <el-table-column prop="salesRep" label="業務員" sortable="custom" min-width="100" />
        <el-table-column prop="quantity" label="數量" sortable="custom" align="right" min-width="80" />
        <el-table-column prop="unitPrice" label="單價" sortable="custom" align="right" min-width="110">
          <template #default="{ row }">{{ formatCurrency(row.unitPrice) }}</template>
        </el-table-column>
        <el-table-column prop="amount" label="金額" sortable="custom" align="right" min-width="120">
          <template #default="{ row }">{{ formatCurrency(row.amount) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="狀態" sortable="custom" min-width="90">
          <template #default="{ row }">
            <el-tag :type="STATUS_TAG_TYPE[row.status as OrderStatus]">{{ STATUS_LABELS[row.status as OrderStatus] }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        class="pager"
        background
        layout="total, sizes, prev, pager, next"
        :page-sizes="[20, 50, 100]"
        :total="rows.length"
      />
    </template>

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
.extra-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin: 12px 0;
}
.status-select {
  width: 200px;
}
.keyword-input {
  width: 260px;
}
.summary {
  margin: 0 0 8px;
  font-size: 16px;
}
.orders-table {
  width: 100%;
}
.orders-table :deep(.el-table__row) {
  cursor: pointer;
}
@media (max-width: 767px) {
  .status-select,
  .keyword-input {
    width: 100%;
  }
  .pager {
    justify-content: flex-start;
  }
}
.pager {
  margin-top: 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
}
</style>
