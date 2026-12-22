<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { currentUser, logout } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)

const links = [
  { name: 'home', label: '首页' },
  { name: 'forum', label: '版块' },
  { name: 'new-thread', label: '发帖' },
  { name: 'members', label: '会员' },
  { name: 'about', label: '关于' },
  { name: 'profile', label: '个人主页' },
]

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

function isActive(name) {
  if (name === 'home') return route.name === 'home'
  if (name === 'forum') return route.name === 'forum' || route.name === 'thread'
  return route.name === name
}

function handleLogout() {
  logout()
  if (route.meta.requiresAuth) router.push({ name: 'home' })
}
</script>

<template>
  <header class="site-header">
    <div class="container nav-wrap">
      <RouterLink class="logo" :to="{ name: 'home' }">济医<span>·</span>论坛</RouterLink>

      <button
        class="nav-toggle"
        type="button"
        aria-label="打开菜单"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        ☰
      </button>

      <ul class="nav-menu" :class="{ open: menuOpen }">
        <li v-for="link in links" :key="link.name">
          <RouterLink :to="{ name: link.name }" :class="{ active: isActive(link.name) }">
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>

      <div class="nav-auth">
        <template v-if="currentUser">
          <span class="nav-user">
            <RouterLink :to="{ name: 'profile' }" class="dot">{{ currentUser.name.charAt(0) }}</RouterLink>
            <RouterLink :to="{ name: 'profile' }">{{ currentUser.name }}</RouterLink>
            <button class="logout" type="button" @click="handleLogout">退出</button>
          </span>
        </template>
        <template v-else>
          <RouterLink class="auth-link" :to="{ name: 'login' }">登录</RouterLink>
          <RouterLink class="btn btn-sm btn-primary" :to="{ name: 'register' }">注册</RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>
