<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import zhTw from 'element-plus/es/locale/lang/zh-tw'
</script>

<template>
  <el-config-provider :locale="zhTw">
    <header class="app-header">
      <h1 class="app-title">ReportHub</h1>
      <nav class="app-nav">
        <RouterLink to="/">總覽</RouterLink>
        <RouterLink to="/orders">訂單明細</RouterLink>
      </nav>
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

.app-nav {
  display: flex;
  gap: 20px;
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
</style>
