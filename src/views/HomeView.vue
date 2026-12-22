<script setup>
import { computed } from 'vue'
import ThreadCard from '@/components/ThreadCard.vue'
import { CATEGORIES, CATEGORY_DESC } from '@/data/forum'
import { hotThreads, memberCount, replyCount, threadCount, threadsOf } from '@/stores/forum'
import { currentUser } from '@/stores/auth'

const categories = CATEGORIES.filter((category) => category !== '全部')

const latestThreads = computed(() =>
  threadsOf('全部')
    .filter((thread) => !thread.pinned)
    .slice(0, 3),
)
</script>

<template>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">校园 · 交流 · 记录</span>
      <h1>在济医，找到一个<br />可以慢慢聊的地方</h1>
      <p class="lead">
        学习上的疑问、折腾环境的踩坑、食堂的新窗口、最近在读的书 —— 都可以在这里放下。
        发帖、回复、翻帖，都是轻松的事。
      </p>
      <div class="hero-actions">
        <RouterLink class="btn btn-primary" :to="{ name: 'forum' }">进入版块</RouterLink>
        <RouterLink class="btn btn-ghost" :to="{ name: 'new-thread' }">发布新主题</RouterLink>
        <RouterLink v-if="!currentUser" class="btn btn-ghost" :to="{ name: 'register' }">
          注册账号
        </RouterLink>
      </div>

      <div class="stats">
        <div class="stat-card">
          <div class="num">{{ threadCount }}</div>
          <div class="label">讨论主题</div>
        </div>
        <div class="stat-card">
          <div class="num">{{ memberCount }}</div>
          <div class="label">注册会员</div>
        </div>
        <div class="stat-card">
          <div class="num">{{ replyCount }}</div>
          <div class="label">总回复数</div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <h2>按版块逛</h2>
        <RouterLink class="more" :to="{ name: 'forum' }">查看全部主题 →</RouterLink>
      </div>
      <div class="cat-tiles">
        <RouterLink
          v-for="category in categories"
          :key="category"
          class="cat-tile"
          :to="{ name: 'forum', query: { cat: category } }"
        >
          <b>{{ category }}</b>
          <span>{{ CATEGORY_DESC[category] }}</span>
        </RouterLink>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <h2>热门讨论</h2>
        <RouterLink class="more" :to="{ name: 'forum' }">更多 →</RouterLink>
      </div>
      <div class="thread-list">
        <ThreadCard v-for="thread in hotThreads" :key="thread.id" :thread="thread" />
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <h2>最新主题</h2>
        <RouterLink class="more" :to="{ name: 'new-thread' }">＋ 我要发帖</RouterLink>
      </div>
      <div class="thread-list">
        <ThreadCard v-for="thread in latestThreads" :key="thread.id" :thread="thread" />
      </div>
    </div>
  </section>
</template>
