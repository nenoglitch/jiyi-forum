<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import CategoryBadge from '@/components/CategoryBadge.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { addReply, colorOfName, findThread, increaseViews, neighborsOf } from '@/stores/forum'
import { currentUser } from '@/stores/auth'

const route = useRoute()

const thread = computed(() => findThread(route.params.id))
const links = computed(() => (thread.value ? neighborsOf(thread.value.id) : { prev: null, next: null }))

const content = ref('')
const error = ref('')
const posted = ref(false)

onMounted(() => {
  if (thread.value) increaseViews(thread.value.id)
})

function submitReply() {
  error.value = ''
  posted.value = false
  const text = content.value.trim()
  if (!thread.value) return
  if (text.length < 5) {
    error.value = '回复至少写 5 个字，说说你的想法吧。'
    return
  }
  const author = currentUser.value
    ? { name: currentUser.value.name, color: colorOfName(currentUser.value.name) }
    : { name: '访客', color: 'linear-gradient(135deg,#94a3b8,#64748b)' }
  addReply(thread.value.id, text, author)
  content.value = ''
  posted.value = true
}
</script>

<template>
  <section class="section">
    <div class="container container-narrow">
      <template v-if="thread">
        <article class="post-block">
          <div class="post-head">
            <UserAvatar :name="thread.authorName" :color="thread.authorColor" :size="48" />
            <div class="who">
              <b>{{ thread.authorName }}</b>
              <span>{{ thread.time }} 发布 · 阅读 {{ thread.views }}</span>
            </div>
          </div>

          <h1>{{ thread.title }}</h1>
          <div class="thread-meta" style="margin-bottom: 16px">
            <CategoryBadge :category="thread.category" />
            <span v-if="thread.pinned">置顶</span>
            <span>回复 {{ thread.replies.length }}</span>
          </div>

          <div class="post-content">
            <p v-for="(paragraph, index) in thread.content" :key="index">{{ paragraph }}</p>
            <div v-if="thread.tags.length" class="post-tags">
              <span v-for="tag in thread.tags" :key="tag" class="tag"># {{ tag }}</span>
            </div>
          </div>
        </article>

        <section class="post-block">
          <h2 class="post-subtitle">全部回复（{{ thread.replies.length }}）</h2>
          <div v-if="thread.replies.length">
            <div v-for="reply in thread.replies" :key="reply.id" class="reply-item">
              <UserAvatar :name="reply.name" :color="reply.color" :size="40" />
              <div class="reply-body">
                <div class="reply-meta"><b>{{ reply.name }}</b> · {{ reply.time }}</div>
                <div>{{ reply.content }}</div>
              </div>
            </div>
          </div>
          <p v-else class="result-hint" style="margin: 0">还没有回复，来抢沙发。</p>
        </section>

        <section class="post-block">
          <h2 class="post-subtitle">写下回复</h2>
          <form novalidate @submit.prevent="submitReply">
            <div class="form-row" :class="{ invalid: error }">
              <label for="reply-content">回复内容</label>
              <textarea
                id="reply-content"
                v-model="content"
                rows="4"
                placeholder="友好交流，至少写 5 个字"
              ></textarea>
              <p class="error-msg">{{ error }}</p>
              <p v-if="!currentUser" class="form-hint">
                当前未登录，将以「访客」身份回复；
                <RouterLink :to="{ name: 'login', query: { redirect: route.fullPath } }">
                  登录
                </RouterLink>
                后会显示你的昵称。
              </p>
            </div>
            <button type="submit" class="btn btn-primary">发表回复</button>
            <div class="form-success" :class="{ show: posted }">
              回复已发布（前端演示，刷新页面后还原为示例数据）。
            </div>
          </form>
        </section>

        <nav class="detail-nav" aria-label="主题翻页">
          <div>
            <RouterLink v-if="links.prev" :to="{ name: 'thread', params: { id: links.prev.id } }">
              ← {{ links.prev.title }}
            </RouterLink>
          </div>
          <div style="text-align: right">
            <RouterLink v-if="links.next" :to="{ name: 'thread', params: { id: links.next.id } }">
              {{ links.next.title }} →
            </RouterLink>
          </div>
        </nav>
      </template>

      <div v-else class="empty-state">
        <b>没有找到这个主题</b>
        它可能已被删除，或者链接输错了。
        <div class="hero-actions" style="justify-content: center">
          <RouterLink class="btn btn-primary" :to="{ name: 'forum' }">返回版块列表</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
