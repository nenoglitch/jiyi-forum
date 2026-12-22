import { computed, reactive } from 'vue'
import { THREADS, USERS } from '@/data/forum'

/** 游客 / 新注册用户的头像配色池 */
const AVATAR_COLORS = [
  'linear-gradient(135deg,#2563eb,#7c3aed)',
  'linear-gradient(135deg,#0891b2,#22d3ee)',
  'linear-gradient(135deg,#059669,#10b981)',
  'linear-gradient(135deg,#d97706,#f59e0b)',
  'linear-gradient(135deg,#dc2626,#f97316)',
  'linear-gradient(135deg,#7c3aed,#c026d3)',
]

/** 根据名字稳定地挑一个头像配色，保证同一个人每次颜色一致 */
export function colorOfName(name = '') {
  let sum = 0
  for (const ch of String(name)) sum += ch.codePointAt(0)
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]
}

function normalizeThread(thread, index) {
  const author = USERS.find((u) => u.id === thread.author) || {
    name: thread.authorName || '匿名会员',
    color: colorOfName(thread.authorName),
  }
  return {
    ...thread,
    authorId: author.id || '',
    authorName: thread.authorName || author.name,
    authorColor: thread.authorColor || author.color,
    replies: (thread.replies || []).map((reply, i) => {
      const replyUser = USERS.find((u) => u.id === reply.author)
      const name = reply.name || replyUser?.name || '匿名会员'
      return {
        id: reply.id || `r-${index}-${i}`,
        name,
        color: reply.color || replyUser?.color || colorOfName(name),
        time: reply.time || '',
        content: reply.content,
      }
    }),
  }
}

/**
 * 论坛数据仓库：以示例数据为种子，运行时的新主题 / 新回复都写在这里。
 * 纯前端演示，刷新页面后还原为种子数据。
 */
export const forum = reactive({
  threads: THREADS.map(normalizeThread),
})

/* ---------- 查询 ---------- */
export const threadCount = computed(() => forum.threads.length)

export const replyCount = computed(() =>
  forum.threads.reduce((sum, thread) => sum + thread.replies.length, 0),
)

export const memberCount = computed(() => USERS.length)

export function findThread(id) {
  return forum.threads.find((thread) => thread.id === id)
}

/** 热门主题：按阅读量排序 */
export const hotThreads = computed(() =>
  [...forum.threads].sort((a, b) => b.views - a.views).slice(0, 4),
)

/** 版块列表：置顶优先，其次按时间倒序 */
export function threadsOf(category = '全部') {
  const list =
    category === '全部' ? [...forum.threads] : forum.threads.filter((t) => t.category === category)
  return list.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return a.time < b.time ? 1 : -1
  })
}

/** 上一篇 / 下一篇，按种子顺序遍历，便于详情页翻页 */
export function neighborsOf(id) {
  const index = forum.threads.findIndex((thread) => thread.id === id)
  return {
    prev: index > 0 ? forum.threads[index - 1] : null,
    next: index > -1 && index < forum.threads.length - 1 ? forum.threads[index + 1] : null,
  }
}

/* ---------- 写入 ---------- */
export function increaseViews(id) {
  const thread = findThread(id)
  if (thread) thread.views += 1
}

/**
 * 新增回复，author 形如 { name, color }，未登录时使用访客身份。
 */
export function addReply(threadId, content, author) {
  const thread = findThread(threadId)
  if (!thread) return null
  const reply = {
    id: `r-${threadId}-${Date.now()}`,
    name: author.name,
    color: author.color || colorOfName(author.name),
    time: new Date().toISOString().slice(0, 10),
    content: content.trim(),
  }
  thread.replies.push(reply)
  return reply
}

/** 新增主题，返回创建好的主题对象 */
export function addThread({ title, category, content, tags, author }) {
  const thread = {
    id: `t-${Date.now()}`,
    title: title.trim(),
    category,
    authorId: author.id || '',
    authorName: author.name,
    authorColor: author.color || colorOfName(author.name),
    authorUsername: author.username || '',
    pinned: false,
    time: new Date().toISOString().slice(0, 10),
    views: 1,
    excerpt: content.trim().slice(0, 60) + (content.trim().length > 60 ? '…' : ''),
    tags: tags.filter(Boolean),
    content: content
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean),
    replies: [],
  }
  forum.threads.unshift(thread)
  return thread
}

/** 当前登录者发过的主题 */
export function threadsByUser(username) {
  if (!username) return []
  return forum.threads.filter((thread) => thread.authorUsername === username)
}

/** 当前登录者发过的回复（带上所属主题，方便跳转） */
export function repliesByUser(name) {
  if (!name) return []
  return forum.threads.flatMap((thread) =>
    thread.replies
      .filter((reply) => reply.name === name)
      .map((reply) => ({ ...reply, threadId: thread.id, threadTitle: thread.title })),
  )
}
