<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ThreadCard from '@/components/ThreadCard.vue'
import { CATEGORIES } from '@/data/forum'
import { threadsOf } from '@/stores/forum'

const route = useRoute()
const router = useRouter()

const keyword = ref('')
const activeCategory = ref(typeof route.query.cat === 'string' ? route.query.cat : '全部')
const sortBy = ref('latest')

watch(
  () => route.query.cat,
  (value) => {
    activeCategory.value = typeof value === 'string' ? value : '全部'
  },
)

const list = computed(() => {
  let result = threadsOf(activeCategory.value)
  const word = keyword.value.trim().toLowerCase()
  if (word) {
    result = result.filter((thread) => {
      const haystack = [thread.title, thread.excerpt, thread.authorName, ...thread.tags]
        .join(' ')
        .toLowerCase()
      return haystack.includes(word)
    })
  }
  if (sortBy.value === 'hot') {
    result = [...result].sort((a, b) => b.views - a.views)
  } else if (sortBy.value === 'replies') {
    result = [...result].sort((a, b) => b.replies.length - a.replies.length)
  }
  return result
})

function selectCategory(category) {
  activeCategory.value = category
  const query = category === '全部' ? {} : { cat: category }
  router.replace({ name: 'forum', query })
}
</script>

<template>
  <section class="section">
    <div class="container">
      <div class="section-head">
        <h2>全部主题</h2>
        <RouterLink class="more" :to="{ name: 'new-thread' }">＋ 发布新主题</RouterLink>
      </div>

      <div class="filter-bar" role="tablist" aria-label="版块分类筛选">
        <button
          v-for="category in CATEGORIES"
          :key="category"
          type="button"
          class="filter-btn"
          :class="{ active: activeCategory === category }"
          role="tab"
          :aria-selected="activeCategory === category"
          @click="selectCategory(category)"
        >
          {{ category }}
        </button>
      </div>

      <div class="toolbar">
        <div class="search-box">
          <span class="icon">🔍</span>
          <input v-model="keyword" type="search" placeholder="搜索标题、摘要、作者或标签" />
        </div>
        <select v-model="sortBy" class="sort-select" aria-label="排序方式">
          <option value="latest">最新回复优先</option>
          <option value="hot">阅读最多</option>
          <option value="replies">回复最多</option>
        </select>
      </div>

      <p class="result-hint">共 {{ list.length }} 个主题</p>

      <div v-if="list.length" class="thread-list">
        <ThreadCard v-for="thread in list" :key="thread.id" :thread="thread" />
      </div>
      <p v-else class="empty-state">
        <b>没有匹配的主题</b>
        换个关键词，或者去「灌水闲聊」随便聊聊。
      </p>
    </div>
  </section>
</template>
