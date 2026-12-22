<template>
  <footer class="site-footer">
    <div class="container footer-wrap">
      <div>© 2026 济医论坛 · 小型校园交流社区</div>
      <nav class="footer-links">
        <RouterLink :to="{ name: 'forum' }">版块</RouterLink>
        <RouterLink :to="{ name: 'new-thread' }">发帖</RouterLink>
        <RouterLink :to="{ name: 'members' }">会员</RouterLink>
        <RouterLink :to="{ name: 'about' }">关于</RouterLink>
        <RouterLink :to="{ name: 'profile' }">个人主页</RouterLink>
      </nav>
    </div>
  </footer>
</template>
