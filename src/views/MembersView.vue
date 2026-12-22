<script setup>
import { computed, ref } from 'vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { USERS } from '@/data/forum'

const roles = ['全部', '版主', '会员']
const activeRole = ref('全部')

const members = computed(() =>
  activeRole.value === '全部' ? USERS : USERS.filter((user) => user.role === activeRole.value),
)
</script>

<template>
  <section class="section">
    <div class="container">
      <div class="section-head">
        <h2>论坛会员</h2>
        <span class="more">共 {{ members.length }} 位</span>
      </div>

      <div class="tabs" role="tablist">
        <button
          v-for="role in roles"
          :key="role"
          type="button"
          class="tab-btn"
          :class="{ active: activeRole === role }"
          role="tab"
          :aria-selected="activeRole === role"
          @click="activeRole = role"
        >
          {{ role }}
        </button>
      </div>

      <div class="member-grid">
        <article v-for="member in members" :key="member.id" class="member-card">
          <UserAvatar :name="member.name" :color="member.color" :size="64" />
          <h3>{{ member.name }}</h3>
          <div class="role">
            <span class="badge" :class="member.role === '版主' ? 'role-mod' : 'role-user'">
              {{ member.role }}
            </span>
          </div>
          <p>{{ member.bio }}</p>
          <div class="stats-row">
            <span><b>{{ member.posts }}</b>主题</span>
            <span><b>{{ member.joined }}</b>加入</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
