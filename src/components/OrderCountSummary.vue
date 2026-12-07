<script setup lang="ts">
import { useFilters } from '../composables/useFilters'

const { matchedCount } = useFilters()
</script>

<template>
  <p v-if="matchedCount > 0" class="summary">符合 {{ matchedCount }} 筆訂單</p>
  <el-empty v-else description="沒有符合條件的訂單，請調整篩選條件" />
</template>

<style scoped>
.summary {
  margin: 0;
  font-size: 16px;
}
</style>
