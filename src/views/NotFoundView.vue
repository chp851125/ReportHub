<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="not-found">
    <el-result icon="warning" title="404" sub-title="找不到這個頁面，網址可能有誤或頁面已移除">
      <template #extra>
        <RouterLink to="/"><el-button type="primary">回到總覽</el-button></RouterLink>
      </template>
    </el-result>
  </section>
</template>
