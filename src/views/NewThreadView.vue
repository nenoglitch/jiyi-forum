<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { CATEGORIES, CATEGORY_DESC } from '@/data/forum'
import { addThread, colorOfName } from '@/stores/forum'
import { currentUser } from '@/stores/auth'

const router = useRouter()
const categories = CATEGORIES.filter((category) => category !== '全部')

const form = reactive({
  title: '',
  category: categories[0],
  tags: '',
  content: '',
})

const errors = reactive({ title: '', content: '' })
const submitting = ref(false)

function validate() {
  errors.title = ''
  errors.content = ''
  if (form.title.trim().length < 5) {
    errors.title = '标题至少 5 个字，写清问题或主题。'
  }
  if (form.content.trim().length < 10) {
    errors.content = '内容至少写 10 个字，说明背景更容易得到回复。'
  }
  return !errors.title && !errors.content
}

function submit() {
  if (!validate()) return
  submitting.value = true
  const author = currentUser.value
    ? {
        name: currentUser.value.name,
        username: currentUser.value.username,
        color: colorOfName(currentUser.value.name),
      }
    : { name: '访客', username: '', color: 'linear-gradient(135deg,#94a3b8,#64748b)' }

  const thread = addThread({
    title: form.title,
    category: form.category,
    content: form.content,
    tags: form.tags
      .split(/[,，\s]+/)
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 5),
    author,
  })
  router.push({ name: 'thread', params: { id: thread.id } })
}
</script>

<template>
  <section class="section">
    <div class="container">
      <div class="section-head">
        <h2>发布新主题</h2>
        <RouterLink class="more" :to="{ name: 'about' }">发帖前看看论坛规则 →</RouterLink>
      </div>

      <form class="form-card" novalidate @submit.prevent="submit">
        <div class="form-row" :class="{ invalid: errors.title }">
          <label for="new-title">标题</label>
          <input
            id="new-title"
            v-model="form.title"
            type="text"
            maxlength="60"
            placeholder="一句话说清问题或主题，至少 5 个字"
          />
          <p class="error-msg">{{ errors.title }}</p>
          <p class="form-hint">{{ form.title.trim().length }} / 60</p>
        </div>

        <div class="form-row">
          <label for="new-category">版块</label>
          <select id="new-category" v-model="form.category">
            <option v-for="category in categories" :key="category" :value="category">
              {{ category }} · {{ CATEGORY_DESC[category] }}
            </option>
          </select>
        </div>

        <div class="form-row">
          <label for="new-tags">标签（选填）</label>
          <input
            id="new-tags"
            v-model="form.tags"
            type="text"
            placeholder="用逗号分隔，最多 5 个，例如：Python, 环境配置"
          />
        </div>

        <div class="form-row" :class="{ invalid: errors.content }">
          <label for="new-content">正文</label>
          <textarea
            id="new-content"
            v-model="form.content"
            rows="8"
            placeholder="补充背景、已尝试的方法或想讨论的点，至少 10 个字。空行会被拆成段落。"
          ></textarea>
          <p class="error-msg">{{ errors.content }}</p>
          <p class="form-hint">{{ form.content.trim().length }} 字</p>
        </div>

        <p v-if="!currentUser" class="form-hint" style="margin-bottom: 16px">
          当前未登录，帖子将以「访客」名义发布；
          <RouterLink :to="{ name: 'login', query: { redirect: '/new' } }">登录</RouterLink>
          后可以使用你的昵称。
        </p>

        <div class="hero-actions" style="margin-top: 0">
          <button type="submit" class="btn btn-primary" :disabled="submitting">发布主题</button>
          <RouterLink class="btn btn-ghost" :to="{ name: 'forum' }">取消</RouterLink>
        </div>
      </form>
    </div>
  </section>
</template>
