import { computed, reactive } from 'vue'

const ACCOUNTS_KEY = 'jiyi_forum_accounts'
const SESSION_KEY = 'jiyi_forum_session'

function readAccounts() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}')
    return raw && typeof raw === 'object' ? raw : {}
  } catch {
    return {}
  }
}

function readSession() {
  try {
    return localStorage.getItem(SESSION_KEY) || ''
  } catch {
    return ''
  }
}

/** 本地演示账号表：{ [username]: { name, password, bio, joined } } */
export const auth = reactive({
  accounts: readAccounts(),
  username: readSession(),
})

export const currentUser = computed(() => {
  if (!auth.username) return null
  const account = auth.accounts[auth.username]
  if (!account) return null
  return { username: auth.username, ...account }
})

export const isLoggedIn = computed(() => Boolean(currentUser.value))

function persistAccounts() {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(auth.accounts))
}

function persistSession(username) {
  if (username) localStorage.setItem(SESSION_KEY, username)
  else localStorage.removeItem(SESSION_KEY)
}

/**
 * 口令摘要。优先用 Web Crypto（localhost / https 下可用），
 * 退化为简单的同步散列，保证非安全上下文也能演示。
 */
async function digest(text) {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(`jiyi-forum::${text}`)
    const buffer = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  let h1 = 0x811c9dc5
  let h2 = 0x1000193
  const source = `jiyi-forum::${text}`
  for (let i = 0; i < source.length; i += 1) {
    const code = source.charCodeAt(i)
    h1 = (h1 ^ code) * 0x01000193
    h2 = (h2 + code * (i + 7)) * 31
  }
  return `fallback-${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`
}

/** 注册，返回 { ok, message } */
export async function register({ name, username, password }) {
  const key = username.trim()
  if (auth.accounts[key]) {
    return { ok: false, message: '该用户名已被注册，换一个试试。' }
  }
  auth.accounts[key] = {
    name: name.trim(),
    password: await digest(password),
    bio: '这个人很懒，还没有写简介。',
    joined: new Date().toISOString().slice(0, 7),
  }
  persistAccounts()
  auth.username = key
  persistSession(key)
  return { ok: true, message: '注册成功，已自动登录。' }
}

/** 登录，返回 { ok, message } */
export async function login({ username, password }) {
  const key = username.trim()
  const account = auth.accounts[key]
  if (!account) {
    return { ok: false, message: '用户名或密码不正确；还没有账号？先去注册页创建一个。' }
  }
  if (account.password !== (await digest(password))) {
    return { ok: false, message: '用户名或密码不正确；还没有账号？先去注册页创建一个。' }
  }
  auth.username = key
  persistSession(key)
  return { ok: true, message: '登录成功。' }
}

export function logout() {
  auth.username = ''
  persistSession('')
}

/** 更新个人简介 */
export function updateBio(username, bio) {
  const account = auth.accounts[username]
  if (!account) return { ok: false, message: '请先登录。' }
  account.bio = bio.trim()
  persistAccounts()
  return { ok: true, message: '简介已保存。' }
}
