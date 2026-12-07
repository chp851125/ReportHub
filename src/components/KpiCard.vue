<script setup lang="ts">
import { computed } from 'vue'
import type { KpiItem } from '../composables/useKpi'
import { formatCurrency, formatPercent } from '../utils/format'

const props = defineProps<{ item: KpiItem }>()

const valueText = computed(() => {
  const { value, format } = props.item
  if (value === null) return '-'
  if (format === 'currency') return formatCurrency(value)
  if (format === 'percent') return formatPercent(value)
  if (format === 'ratio') return `${value.toFixed(1)} 倍`
  return value.toLocaleString('en-US')
})

interface DeltaView {
  text: string
  tone: 'good' | 'bad' | 'neutral'
  showHint: boolean
}

const deltaView = computed<DeltaView | null>(() => {
  const { delta, lowerIsBetter } = props.item
  if (delta.kind === 'none') return null
  if (delta.kind === 'noPrevious') return { text: '無前期資料', tone: 'neutral', showHint: false }
  if (delta.kind === 'flat') return { text: '與前期持平', tone: 'neutral', showHint: false }
  const isGood = (delta.direction === 'up') !== lowerIsBetter
  return {
    text: `${delta.direction === 'up' ? '▲' : '▼'} ${delta.percent.toFixed(1)}%`,
    tone: isGood ? 'good' : 'bad',
    showHint: true,
  }
})
</script>

<template>
  <el-card shadow="never" class="kpi-card">
    <div class="kpi-title">{{ item.title }}</div>
    <div class="kpi-value">{{ valueText }}</div>
    <div class="kpi-delta" :class="deltaView ? `is-${deltaView.tone}` : ''">
      <template v-if="deltaView">
        {{ deltaView.text }}<span v-if="deltaView.showHint" class="kpi-hint"> vs 前期</span>
      </template>
      <template v-else>&nbsp;</template>
    </div>
  </el-card>
</template>

<style scoped>
.kpi-title {
  color: #909399;
  font-size: 14px;
}

.kpi-value {
  margin: 8px 0 4px;
  font-size: 26px;
  font-weight: bold;
  word-break: break-all;
}

.kpi-delta {
  min-height: 20px;
  font-size: 14px;
}

.kpi-hint {
  color: #909399;
}

.is-good {
  color: #67c23a;
}

.is-bad {
  color: #f56c6c;
}

.is-neutral {
  color: #909399;
}
</style>
