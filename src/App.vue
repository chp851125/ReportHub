<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import zhTw from 'element-plus/es/locale/lang/zh-tw'
import { ElMessageBox } from 'element-plus/es/components/message-box/index'
import 'element-plus/es/components/message-box/style/css'
import { useFilterQuerySync, useFilters } from './composables/useFilters'
import { useOrders } from './composables/useOrders'

const { regenerate } = useOrders()
const { filterQuery } = useFilters()
useFilterQuerySync()

async function onRegenerate(): Promise<void> {
  try {
    await ElMessageBox.confirm('將以新的亂數種子重新產生全部模擬訂單，目前資料會被取代。確定要繼續嗎？', '重新產生資料', {
      confirmButtonText: '重新產生',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    return // 使用者取消
  }
  regenerate()
}
</script>

<template>
  <el-config-provider :locale="zhTw">
    <header class="app-header">
      <h1 class="app-title">ReportHub</h1>
      <nav class="app-nav">
        <RouterLink :to="{ path: '/', query: filterQuery }">總覽</RouterLink>
        <div class="nav-group">
          <span class="nav-group-label">銷售</span>
          <RouterLink :to="{ path: '/orders', query: filterQuery }">訂單明細</RouterLink>
          <RouterLink :to="{ path: '/sales-reps', query: filterQuery }">業務績效</RouterLink>
        </div>
        <div class="nav-group">
          <span class="nav-group-label">財務</span>
          <RouterLink :to="{ path: '/costs', query: filterQuery }">成本與毛利</RouterLink>
          <RouterLink :to="{ path: '/expenses', query: filterQuery }">營運費用與淨利</RouterLink>
          <RouterLink :to="{ path: '/pnl', query: filterQuery }">損益表</RouterLink>
        </div>
      </nav>
      <el-button class="regenerate" @click="onRegenerate">重新產生資料</el-button>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </el-config-provider>
</template>

<style scoped>
.app-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 32px;
  padding: 12px 24px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.app-title {
  margin: 0;
  font-size: 20px;
}

.regenerate {
  margin-left: auto;
}

.app-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
}

.nav-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 20px;
}

.nav-group-label {
  padding: 1px 8px;
  border-radius: 10px;
  background: #f0f2f5;
  color: #909399;
  font-size: 12px;
}

.app-nav a {
  color: #606266;
  text-decoration: none;
}

.app-nav a.router-link-exact-active {
  color: #409eff;
  font-weight: bold;
}

.app-main {
  padding: 16px 24px;
}

@media (max-width: 767px) {
  .app-header {
    gap: 8px 16px;
    padding: 10px 12px;
  }

  .app-title {
    font-size: 18px;
  }

  .app-nav {
    order: 3;
    width: 100%;
    gap: 8px 16px;
  }

  .nav-group {
    gap: 8px 16px;
  }

  .app-main {
    padding: 12px;
  }
}
</style>
