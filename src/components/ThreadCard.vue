<script setup>
import { RouterLink } from 'vue-router'
import CategoryBadge from './CategoryBadge.vue'
import UserAvatar from './UserAvatar.vue'

defineProps({
  thread: { type: Object, required: true },
})
</script>

<template>
  <article class="thread-card">
    <UserAvatar :name="thread.authorName" :color="thread.authorColor" :size="44" />
    <div class="thread-main">
      <h3 class="thread-title">
        <span v-if="thread.pinned" class="pin">置顶</span>
        <RouterLink :to="{ name: 'thread', params: { id: thread.id } }">
          {{ thread.title }}
        </RouterLink>
      </h3>
      <p class="thread-excerpt">{{ thread.excerpt }}</p>
      <div class="thread-meta">
        <CategoryBadge :category="thread.category" />
        <span>{{ thread.authorName }}</span>
        <span>{{ thread.time }}</span>
        <span>回复 {{ thread.replies.length }}</span>
        <span>阅读 {{ thread.views }}</span>
      </div>
    </div>
  </article>
</template>
