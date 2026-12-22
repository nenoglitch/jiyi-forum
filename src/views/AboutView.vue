<script setup>
import { ref } from 'vue'
import { RULES } from '@/data/forum'

const openIndex = ref(0)

function toggle(index) {
  openIndex.value = openIndex.value === index ? -1 : index
}
</script>

<template>
  <section class="section">
    <div class="container container-narrow">
      <div class="section-head"><h2>关于济医论坛</h2></div>
      <p class="result-hint" style="margin-bottom: 28px">
        济医论坛是一个基于 Vue 3 + Vite 构建的小型校园交流社区，用来展示版块列表、主题详情、回复互动、
        发帖表单、会员展示与个人主页等论坛基础功能。所有帖子和会员均为示例数据，账号与登录态只保存在本机浏览器，
        没有真实后端。
      </p>

      <div class="section-head"><h2 style="font-size: 19px">论坛规则</h2></div>
      <div>
        <div v-for="(rule, index) in RULES" :key="rule.title" class="rule-group" :class="{ open: openIndex === index }">
          <button
            type="button"
            class="rule-toggle"
            :aria-expanded="openIndex === index"
            @click="toggle(index)"
          >
            <span>{{ rule.title }}</span>
            <span class="arrow">▶</span>
          </button>
          <div class="rule-body">
            <ul>
              <li v-for="item in rule.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="section-head" style="margin-top: 36px"><h2 style="font-size: 19px">技术说明</h2></div>
      <div class="cat-tiles">
        <div class="cat-tile">
          <b>Vue 3 + Vite</b>
          <span>组合式 API、单文件组件，按路由懒加载</span>
        </div>
        <div class="cat-tile">
          <b>Vue Router</b>
          <span>History 模式，带登录路由守卫</span>
        </div>
        <div class="cat-tile">
          <b>纯前端状态</b>
          <span>示例数据在内存中流转，账号存于 localStorage</span>
        </div>
        <div class="cat-tile">
          <b>Python 托管</b>
          <span>构建产物 dist 由 python 静态服务器托管</span>
        </div>
      </div>
    </div>
  </section>
</template>
