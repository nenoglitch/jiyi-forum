<script setup>
import { computed } from 'vue'

const props = defineProps({
  category: { type: String, required: true },
})

const CLASS_MAP = {
  学习交流: 'cat-study',
  技术分享: 'cat-tech',
  校园生活: 'cat-life',
  灌水闲聊: 'cat-chat',
}

const badgeClass = computed(() => CLASS_MAP[props.category] || 'cat-chat')
</script>

<template>
  <span class="badge" :class="badgeClass">{{ category }}</span>
</template>
