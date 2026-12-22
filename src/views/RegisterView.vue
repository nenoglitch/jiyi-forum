<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { register } from '@/stores/auth'

const router = useRouter()

const form = reactive({ name: '', username: '', password: '', confirm: '' })
const errors = reactive({ name: '', username: '', password: '', confirm: '' })
const banner = ref('')
const loading = ref(false)

function validate() {
  errors.name = form.name.trim().length >= 2 ? '' : '称呼至少 2 个字'
  errors.username = form.username.trim().length >= 3 ? '' : '用户名至少 3 个字符'
  errors.password = form.password.length >= 6 ? '' : '密码至少 6 位'
  errors.confirm = form.confirm === form.password ? '' : '两次输入的密码不一致'
  return !errors.name && !errors.username && !errors.password && !errors.confirm
}

async function submit() {
  banner.value = ''
  if (!validate()) return
  loading.value = true
  const result = await register({
    name: form.name,
    username: form.username,
    password: form.password,
  })
  loading.value = false
  if (!result.ok) {
    banner.value = result.message
    errors.username = result.message
    return
  }
  router.replace({ name: 'profile' })
}
</script>

<template>
  <section class="auth-page">
    <div class="container">
      <div class="auth-layout">
        <aside class="auth-side">
          <h2>创建账号，<br />加入这个小型交流社区</h2>
          <p>注册仅用于前端演示，账号信息保存在本机浏览器，不会上传到服务器。</p>
          <ul class="side-points">
            <li>填写称呼与用户名即可完成注册</li>
            <li>密码至少 6 位，需两次输入一致</li>
            <li>注册成功后自动登录并进入个人主页</li>
          </ul>
        </aside>

        <section class="auth-main">
          <h1 class="auth-title">注册</h1>
          <p class="auth-sub">
            已有账号？<RouterLink :to="{ name: 'login' }">直接登录</RouterLink>
          </p>

          <div class="auth-error-banner" :class="{ show: banner }">{{ banner }}</div>

          <form class="auth-form" novalidate @submit.prevent="submit">
            <div class="form-row" :class="{ invalid: errors.name }">
              <label for="reg-name">称呼</label>
              <input id="reg-name" v-model="form.name" type="text" placeholder="怎么称呼你" />
              <p class="error-msg">{{ errors.name }}</p>
            </div>

            <div class="form-row" :class="{ invalid: errors.username }">
              <label for="reg-username">用户名</label>
              <input
                id="reg-username"
                v-model="form.username"
                type="text"
                autocomplete="username"
                placeholder="至少 3 个字符"
              />
              <p class="error-msg">{{ errors.username }}</p>
            </div>

            <div class="form-row" :class="{ invalid: errors.password }">
              <label for="reg-password">密码</label>
              <input
                id="reg-password"
                v-model="form.password"
                type="password"
                autocomplete="new-password"
                placeholder="至少 6 位"
              />
              <p class="error-msg">{{ errors.password }}</p>
            </div>

            <div class="form-row" :class="{ invalid: errors.confirm }">
              <label for="reg-confirm">确认密码</label>
              <input
                id="reg-confirm"
                v-model="form.confirm"
                type="password"
                autocomplete="new-password"
                placeholder="再次输入密码"
              />
              <p class="error-msg">{{ errors.confirm }}</p>
            </div>

            <button type="submit" class="btn btn-primary" :disabled="loading">
              {{ loading ? '注册中…' : '注册并登录' }}
            </button>
          </form>

          <p class="auth-switch">密码摘要保存在本机，仅用于演示，请不要使用真实密码。</p>
        </section>
      </div>
    </div>
  </section>
</template>
