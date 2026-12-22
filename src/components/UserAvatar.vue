<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, default: '匿名会员' },
  color: { type: String, default: '' },
  size: { type: Number, default: 44 },
})

const initial = computed(() => props.name.trim().charAt(0).toUpperCase() || '?')
</script>

<template>
  <span
    class="avatar"
    :style="{
      width: size + 'px',
      height: size + 'px',
      fontSize: Math.round(size * 0.4) + 'px',
      background: color || 'linear-gradient(135deg,#2563eb,#7c3aed)',
    }"
    :title="name"
    >{{ initial }}</span
  >
</template>
