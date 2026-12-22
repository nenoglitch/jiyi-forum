<script setup>
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
</script>

<template>
  <SiteHeader />
  <main class="app-main">
    <RouterView />
  </main>
  <SiteFooter />
</template>

<style scoped>
.app-main {
  min-height: calc(100vh - var(--header-h) - 120px);
}
</style>
