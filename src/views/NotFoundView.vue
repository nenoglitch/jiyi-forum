<template>
  <section class="not-found">
    <div class="container">
      <div class="code">404</div>
      <h1>这个页面走丢了</h1>
      <p>链接可能已经失效，或者被版主移到了别的版块。</p>
      <div class="hero-actions">
        <RouterLink class="btn btn-primary" :to="{ name: 'home' }">回到首页</RouterLink>
        <RouterLink class="btn btn-ghost" :to="{ name: 'forum' }">浏览版块</RouterLink>
      </div>
    </div>
  </section>
</template>
