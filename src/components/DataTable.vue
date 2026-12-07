<script setup lang="ts" generic="T">
import { computed, ref, watch } from 'vue'
import { downloadCsv, toCsv } from '../utils/csv'
import { searchRows, sortRows, type SortOrder, type TableColumn } from '../utils/table'

/**
 * 共用明細表：搜尋、排序（作用於全部資料）、分頁（20/50/100）、CSV 匯出（順序同目前排序）。
 * 傳入的 rows 是已套用全域與頁面篩選的資料；搜尋框只在傳入 searchText 時出現。
 * 儲存格可用具名插槽 `cell-<prop>` 自訂；toolbar 插槽放頁面專屬的額外篩選。
 */
const props = defineProps<{
  rows: readonly T[]
  columns: readonly TableColumn<T>[]
  /** 每列唯一識別，同時是排序同值時的次要排序鍵 */
  rowId: (row: T) => string
  defaultSort: { prop: string; order: SortOrder }
  /** CSV 檔名（含副檔名） */
  csvName: string
  /** 摘要與空狀態用語，例如「訂單」→「符合 N 筆訂單」 */
  unit: string
  searchText?: (row: T) => string
  searchPlaceholder?: string
  /** 列可點擊（觸發 row-click） */
  clickable?: boolean
  /** 分頁（預設 true）；匯總表傳 false 一次列出全部 */
  paged?: boolean
  /** 合計列：以欄位 prop 為鍵的顯示文字，第一欄固定顯示「合計」 */
  totals?: Record<string, string>
}>()

const emit = defineEmits<{ 'row-click': [row: T] }>()

/** 搜尋關鍵字；父層可用 v-model:keyword 預填（例如匯總表下鑽） */
const keyword = defineModel<string>('keyword', { default: '' })
const sortProp = ref(props.defaultSort.prop)
const sortOrder = ref<SortOrder>(props.defaultSort.order)
const page = ref(1)
const pageSize = ref(20)

const matched = computed(() =>
  props.searchText ? searchRows(props.rows, keyword.value, props.searchText) : [...props.rows],
)
const sorted = computed(() => {
  const col = props.columns.find((c) => c.prop === sortProp.value)
  return col ? sortRows(matched.value, col.value, sortOrder.value, props.rowId) : matched.value
})
const pageRows = computed(() => {
  if (props.paged === false) return sorted.value
  const start = (page.value - 1) * pageSize.value
  return sorted.value.slice(start, start + pageSize.value)
})

// el-table 的 data 型別為 Record<string, any>[]，泛型 T 需轉型
const tableData = computed(() => pageRows.value as unknown as Record<string, unknown>[])

// 篩選、搜尋或每頁筆數改變時回到第 1 頁
watch([matched, pageSize], () => {
  page.value = 1
})

function onSortChange(e: { prop: string | null; order: 'ascending' | 'descending' | null }): void {
  if (e.order === null || e.prop === null) {
    sortProp.value = props.defaultSort.prop
    sortOrder.value = props.defaultSort.order
  } else {
    sortProp.value = e.prop
    sortOrder.value = e.order === 'ascending' ? 'asc' : 'desc'
  }
  page.value = 1
}

function summaryMethod(param: { columns: { property: string }[] }): string[] {
  return param.columns.map((c, i) => (i === 0 ? '合計' : (props.totals?.[c.property] ?? '')))
}

function show(col: TableColumn<T>, row: T): string {
  return col.display ? col.display(row) : String(col.value(row))
}

function exportCsv(): void {
  if (matched.value.length === 0) return
  const headers = props.columns.map((c) => c.label)
  const body = sorted.value.map((r) => props.columns.map((c) => (c.csv ?? c.value)(r)))
  downloadCsv(props.csvName, toCsv(headers, body))
}
</script>

<template>
  <div class="data-table">
    <div class="bar">
      <slot name="toolbar" />
      <el-input
        v-if="searchText"
        v-model="keyword"
        clearable
        :placeholder="searchPlaceholder ?? '搜尋'"
        class="keyword-input"
      />
      <el-button type="primary" :disabled="matched.length === 0" @click="exportCsv">匯出 CSV</el-button>
    </div>

    <p v-if="matched.length > 0" class="summary">符合 {{ matched.length }} 筆{{ unit }}</p>
    <el-empty v-if="matched.length === 0" :description="`沒有符合條件的${unit}，請調整篩選條件`" />

    <template v-else>
      <el-table
        :data="tableData"
        :row-key="(row: Record<string, unknown>) => rowId(row as T)"
        :class="['table', { clickable }]"
        :show-summary="totals !== undefined"
        :summary-method="summaryMethod"
        :default-sort="{ prop: defaultSort.prop, order: defaultSort.order === 'asc' ? 'ascending' : 'descending' }"
        @sort-change="onSortChange"
        @row-click="(row: Record<string, unknown>) => clickable && emit('row-click', row as T)"
      >
        <el-table-column
          v-for="col in columns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          sortable="custom"
          :align="col.align"
          :min-width="col.minWidth ?? 100"
        >
          <template #default="{ row }">
            <slot :name="`cell-${col.prop}`" :row="row as T">{{ show(col, row as T) }}</slot>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-if="paged !== false"
        v-model:current-page="page"
        v-model:page-size="pageSize"
        class="pager"
        background
        layout="total, sizes, prev, pager, next"
        :page-sizes="[20, 50, 100]"
        :total="matched.length"
      />
    </template>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin: 12px 0;
}
.keyword-input {
  width: 260px;
}
.summary {
  margin: 0 0 8px;
  font-size: 16px;
}
.table {
  width: 100%;
}
.table.clickable :deep(.el-table__row) {
  cursor: pointer;
}
.pager {
  margin-top: 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
}
@media (max-width: 767px) {
  .bar :deep(.el-select),
  .keyword-input {
    width: 100%;
  }
  .pager {
    justify-content: flex-start;
  }
}
</style>
