<script setup lang="ts">
import { computed, ref } from 'vue'
import { CATEGORIES, REGIONS } from '../data/constants'
import { useFilters } from '../composables/useFilters'
import { useOrders } from '../composables/useOrders'
import { parseLocalDate, quickRange, QUICK_RANGE_LABELS, type QuickRangeKey } from '../utils/date'

defineProps<{ hideCategory?: boolean }>()

const { dateRange, regions, categories, clearFilters, isDefault } = useFilters()
const { today } = useOrders()

// 手機寬度（< 768px）預設收合篩選條件；桌面版不受影響（切換鈕以 CSS 隱藏）
const collapsed = ref(typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)

const shortcuts = computed(() =>
  (Object.keys(QUICK_RANGE_LABELS) as QuickRangeKey[]).map((key) => ({
    text: QUICK_RANGE_LABELS[key],
    value: () => {
      const { from, to } = quickRange(key, today.value)
      return [parseLocalDate(from), parseLocalDate(to)]
    },
  })),
)

function disabledDate(d: Date): boolean {
  return d.getTime() > parseLocalDate(today.value).getTime()
}

function onDateChange(value: [string, string] | null): void {
  if (value) dateRange.value = value
}
</script>

<template>
  <div class="filter-bar" :class="{ 'is-collapsed': collapsed }">
    <el-button class="filter-toggle" @click="collapsed = !collapsed">
      {{ collapsed ? '展開篩選條件' : '收合篩選條件' }}
    </el-button>
    <el-date-picker
      class="filter-date"
      :model-value="dateRange"
      type="daterange"
      value-format="YYYY-MM-DD"
      format="YYYY-MM-DD"
      range-separator="至"
      start-placeholder="開始日期"
      end-placeholder="結束日期"
      :shortcuts="shortcuts"
      :disabled-date="disabledDate"
      :clearable="false"
      @update:model-value="onDateChange"
    />
    <el-select v-model="regions" multiple collapse-tags placeholder="全部區域" class="filter-select">
      <el-option v-for="r in REGIONS" :key="r" :label="r" :value="r" />
    </el-select>
    <el-select v-if="!hideCategory" v-model="categories" multiple collapse-tags placeholder="全部類別" class="filter-select">
      <el-option v-for="c in CATEGORIES" :key="c" :label="c" :value="c" />
    </el-select>
    <el-button class="filter-clear" :disabled="isDefault" @click="clearFilters">清除篩選</el-button>
  </div>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
  background: #fff;
  border-radius: 4px;
}

.filter-select {
  width: 200px;
}

.filter-toggle {
  display: none;
}

@media (max-width: 767px) {
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-toggle {
    display: inline-flex;
  }

  .filter-bar.is-collapsed > :not(.filter-toggle) {
    display: none;
  }

  .filter-bar :deep(.el-date-editor),
  .filter-select {
    width: 100%;
    box-sizing: border-box;
  }

  .filter-bar :deep(.el-button + .el-button),
  .filter-bar .el-button {
    margin-left: 0;
  }
}
</style>
