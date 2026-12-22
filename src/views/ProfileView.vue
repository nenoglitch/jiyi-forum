<script setup>
import { computed, ref } from 'vue'
import ThreadCard from '@/components/ThreadCard.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { currentUser, updateBio } from '@/stores/auth'
import { colorOfName, repliesByUser, threadsByUser } from '@/stores/forum'

const activeTab = ref('threads')
const editing = ref(false)
const bioDraft = ref('')
const bioMessage = ref('')

const me = computed(() => currentUser.value)
const myThreads = computed(() => threadsByUser(me.value?.username))
const myReplies = computed(() => repliesByUser(me.value?.name))

function startEdit() {
  bioDraft.value = me.value?.bio || ''
  bioMessage.value = ''
  editing.value = true
}

function saveBio() {
  if (!me.value) return
  const result = updateBio(me.value.username, bioDraft.value)
  bioMessage.value = result.message
  if (result.ok) editing.value = false
}
</script>

<template>
  <div v-if="me">
    <section class="hero">
      <div class="container">
        <div class="profile-hero">
          <span class="avatar profile-avatar" :style="{ background: colorOfName(me.name) }">
            {{ me.name.charAt(0).toUpperCase() }}
          </span>
          <div class="profile-hero-text">
            <span class="eyebrow">会员主页 · 友好交流</span>
            <h1>{{ me.name }}</h1>
            <div class="profile-sub">
              <span class="badge role-user">会员</span>
              <span>@{{ me.username }}</span>
              <span>{{ me.joined }} 加入</span>
            </div>
            <p class="lead">{{ me.bio }}</p>
          </div>
        </div>

        <div class="hero-actions">
          <RouterLink class="btn btn-primary" :to="{ name: 'forum' }">浏览版块</RouterLink>
          <RouterLink class="btn btn-ghost" :to="{ name: 'new-thread' }">发布新主题</RouterLink>
          <button type="button" class="btn btn-ghost" @click="startEdit">编辑简介</button>
        </div>

        <div class="stats">
          <div class="stat-card">
            <div class="num">{{ myThreads.length }}</div>
            <div class="label">我的主题</div>
          </div>
          <div class="stat-card">
            <div class="num">{{ myReplies.length }}</div>
            <div class="label">我的回复</div>
          </div>
          <div class="stat-card">
            <div class="num">{{ me.joined }}</div>
            <div class="label">加入时间</div>
          </div>
        </div>

        <form v-if="editing" class="form-card bio-form" @submit.prevent="saveBio">
          <div class="form-row">
            <label for="profile-bio">个人简介</label>
            <textarea id="profile-bio" v-model="bioDraft" rows="3" maxlength="80"></textarea>
            <p class="form-hint">{{ bioDraft.length }} / 80</p>
            <p v-if="bioMessage" class="form-hint" style="color: var(--green)">{{ bioMessage }}</p>
          </div>
          <div class="hero-actions" style="margin-top: 0">
            <button type="submit" class="btn btn-primary">保存</button>
            <button type="button" class="btn btn-ghost" @click="editing = false">取消</button>
          </div>
        </form>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="tabs" role="tablist">
          <button
            type="button"
            class="tab-btn"
            :class="{ active: activeTab === 'threads' }"
            role="tab"
            :aria-selected="activeTab === 'threads'"
            @click="activeTab = 'threads'"
          >
            我的主题（{{ myThreads.length }}）
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: activeTab === 'replies' }"
            role="tab"
            :aria-selected="activeTab === 'replies'"
            @click="activeTab = 'replies'"
          >
            我的回复（{{ myReplies.length }}）
          </button>
        </div>

        <div v-if="activeTab === 'threads'">
          <div v-if="myThreads.length" class="thread-list">
            <ThreadCard v-for="thread in myThreads" :key="thread.id" :thread="thread" />
          </div>
          <p v-else class="empty-state">
            <b>还没有发过主题</b>
            学习上的疑问、食堂测评、最近在读的书，都可以开一个帖。
            <RouterLink :to="{ name: 'new-thread' }">去发第一篇 →</RouterLink>
          </p>
        </div>

        <div v-else>
          <div v-if="myReplies.length" class="thread-list">
            <article v-for="reply in myReplies" :key="reply.id" class="thread-card">
              <UserAvatar :name="reply.name" :color="reply.color" :size="40" />
              <div class="thread-main">
                <div class="thread-meta" style="margin-bottom: 6px">
                  <RouterLink :to="{ name: 'thread', params: { id: reply.threadId } }">
                    {{ reply.threadTitle }}
                  </RouterLink>
                  <span>{{ reply.time }}</span>
                </div>
                <p class="thread-excerpt" style="margin-bottom: 0">{{ reply.content }}</p>
              </div>
            </article>
          </div>
          <p v-else class="empty-state">
            <b>还没有回复记录</b>
            去版块里挑一个感兴趣的主题聊聊。
            <RouterLink :to="{ name: 'forum' }">去逛逛 →</RouterLink>
          </p>
        </div>
      </div>
    </section>
  </div>

  <section v-else class="section">
    <div class="container">
      <div class="guest-card">
        <div class="guest-icon">🔒</div>
        <h1>登录后查看个人主页</h1>
        <p class="result-hint">个人资料、我的主题与回复记录，需要登录后才会显示。</p>
        <div class="hero-actions">
          <RouterLink class="btn btn-primary" :to="{ name: 'login', query: { redirect: '/profile' } }">
            登录
          </RouterLink>
          <RouterLink class="btn btn-ghost" :to="{ name: 'register' }">注册新账号</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
