<script setup lang="ts">
import { computed } from 'vue'
import { useOrders } from '../composables/useOrders'
import { useFinanceData } from '../composables/useFinanceData'
import { validateFinance, validateOrders } from '../data/validate'

const { orders, seed, today, regenerate } = useOrders()

const { orderCosts, expenses } = useFinanceData()
const results = computed(() => [
  ...validateOrders(orders.value, today.value, seed.value),
  ...validateFinance(orders.value, orderCosts.value, expenses.value, today.value),
])
const passedCount = computed(() => results.value.filter((r) => r.passed).length)
</script>

<template>
  <section>
    <h2>資料驗證（Development 限定）</h2>
    <p>
      今天：{{ today }}｜種子：{{ seed }}｜訂單數：{{ orders.length }}｜通過 {{ passedCount }} /
      {{ results.length }}
    </p>
    <el-button @click="regenerate">重新產生資料</el-button>
    <el-table :data="results" style="margin-top: 12px" row-key="name">
      <el-table-column prop="name" label="檢查項目" min-width="260" />
      <el-table-column label="結果" width="90">
        <template #default="{ row }">
          <el-tag :type="row.passed ? 'success' : 'danger'">{{
            row.passed ? '通過' : '失敗'
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="detail" label="說明" min-width="360" />
    </el-table>
  </section>
</template>
