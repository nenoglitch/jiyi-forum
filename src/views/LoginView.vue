<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login } from '@/stores/auth'

const route = useRoute()
const router = useRouter()

const form = reactive({ username: '', password: '' })
const errors = reactive({ username: '', password: '' })
const banner = ref('')
const loading = ref(false)

function validate() {
  errors.username = form.username.trim() ? '' : '请输入用户名'
  errors.password = form.password ? '' : '请输入密码'
  return !errors.username && !errors.password
}

async function submit() {
  banner.value = ''
  if (!validate()) return
  loading.value = true
  const result = await login({ username: form.username, password: form.password })
  loading.value = false
  if (!result.ok) {
    banner.value = result.message
    return
  }
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.replace(redirect)
}
</script>

<template>
  <section class="auth-page">
    <div class="container">
      <div class="auth-layout">
        <aside class="auth-side">
          <h2>欢迎回来，<br />继续参与版块讨论</h2>
          <p>登录后可以发表主题、回复帖子，同步你在论坛里的身份。</p>
          <ul class="side-points">
            <li>按版块浏览学习与技术讨论</li>
            <li>在帖子下回复交流、交换经验</li>
            <li>发布自己的新主题</li>
          </ul>
        </aside>

        <section class="auth-main">
          <h1 class="auth-title">登录</h1>
          <p class="auth-sub">
            还没有账号？<RouterLink :to="{ name: 'register' }">立即注册</RouterLink>
          </p>

          <div class="auth-error-banner" :class="{ show: banner }">{{ banner }}</div>

          <form class="auth-form" novalidate @submit.prevent="submit">
            <div class="form-row" :class="{ invalid: errors.username }">
              <label for="login-username">用户名</label>
              <input
                id="login-username"
                v-model="form.username"
                type="text"
                autocomplete="username"
                placeholder="输入用户名"
              />
              <p class="error-msg">{{ errors.username }}</p>
            </div>

            <div class="form-row" :class="{ invalid: errors.password }">
              <label for="login-password">密码</label>
              <input
                id="login-password"
                v-model="form.password"
                type="password"
                autocomplete="current-password"
                placeholder="输入密码"
              />
              <p class="error-msg">{{ errors.password }}</p>
            </div>

            <button type="submit" class="btn btn-primary" :disabled="loading">
              {{ loading ? '登录中…' : '登录' }}
            </button>
          </form>

          <p class="auth-switch">
            账号仅保存在本机浏览器（前端演示），换个浏览器需要重新注册。
          </p>
        </section>
      </div>
    </div>
  </section>
</template>
