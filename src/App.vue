<script setup>
import VideoGenerateView from './views/VideoGenerateView.vue'
import ImageGenerateView from './views/ImageGenerateView.vue'
import ImageEditView from './views/ImageEditView.vue'
import MaterialsView from './views/MaterialsView.vue'
import RemixView from './views/RemixView.vue'
import TasksView from './views/TasksView.vue'
import HealthView from './views/HealthView.vue'
import { useAppState } from './composables/useAppState.js'

const s = useAppState()
</script>

<template>
  <div class='layout'>
    <aside class='drawer' :class='{ collapsed: s.collapsed }'>
      <div class='brand-row' title='服务状态' @click='s.selectMenu("health")'>
        <div class='brand hide'>tela-ui</div>
        <span class='dot' :class='{ on: s.online, off: !s.online }' :title='s.online ? "服务器可正常访问" : "服务器不可访问"'></span>
        <button class='icon-btn hide' @click='s.collapsed = true' title='收起抽屉'>‹</button>
        <button v-if='s.collapsed' class='icon-btn' @click='s.collapsed = false' title='展开抽屉'>›</button>
      </div>
      <section class='server-status hide' :class='{ active: s.activeMenu === "health" }' role='button' tabindex='0' title='查看服务状态' @click='s.selectMenu("health")' @keydown.enter='s.selectMenu("health")' @keydown.space.prevent='s.selectMenu("health")'>
        <div class='status-head'><span>{{ s.online ? '服务器正常' : '服务器离线' }}</span><small v-if='s.lastCheck'>{{ s.lastCheck }}</small></div>
        <template v-if='s.health'>
          <p class='model-id' :title='s.loadedModel'>{{ s.loadedModel }}</p>
          <dl>
            <div><dt>GPU</dt><dd>{{ s.health.gpu || '-' }}</dd></div>
            <div><dt>模型驻留</dt><dd>{{ s.health.vram_loaded ? '已加载到显存' : '未驻留显存' }}</dd></div>
            <div><dt>就绪</dt><dd>{{ s.health.ready ? 'ready' : 'not ready' }}</dd></div>
            <div><dt>队列 / 进行中</dt><dd>{{ s.health.jobs_queued }} / {{ s.health.jobs_in_progress }}</dd></div>
            <div><dt>版本 / 渲染</dt><dd>v{{ s.health.version }} · {{ s.health.renders }}</dd></div>
          </dl>
          <div class='vram-label'><span>显存占用 {{ s.vramPct }}%</span><span>空闲 {{ s.formatMb(s.health.vram_free_mb) }} / {{ s.formatMb(s.health.vram_total_mb) }}</span></div>
          <div class='vram-bar'><i :style='{ width: s.vramPct + "%" }'></i></div>
        </template>
        <p v-else class='muted'>{{ s.healthError || '正在连接 http://127.0.0.1:8765 …' }}</p>
      </section>
      <nav class='menu'>
        <button v-for='item in s.menus' :key='item.key' :class='{ active: s.activeMenu === item.key, "menu-push": item.key === "materials" }' @click='s.selectMenu(item.key)'>
          <span class='menu-icon'>{{ item.icon }}</span><span class='hide'>{{ item.label }}</span>
        </button>
      </nav>
      <div class='drawer-foot hide'>tela · http://127.0.0.1:8765</div>
    </aside>

    <main class='main'>
      <p v-if='s.actionMsg' class='notice'>{{ s.actionMsg }}</p>
      <VideoGenerateView v-if="s.activeMenu === 'generate'" />
      <ImageGenerateView v-else-if="s.activeMenu === 'image'" />
      <ImageEditView v-else-if="s.activeMenu === 'image-edit'" />
      <MaterialsView v-else-if="s.activeMenu === 'materials'" />
      <RemixView v-else-if="s.activeMenu === 'remix'" />
      <TasksView v-else-if="s.activeMenu === 'tasks'" />
      <HealthView v-else />
    </main>

    <div v-if='s.selected' class='overlay' @click.self='s.selected = null'>
      <aside class='detail'>
        <div class='detail-head'><div><small>GET /v1/models/{id}</small><h2>{{ s.selected.id }}</h2></div><button class='icon-btn' @click='s.selected = null'>✕</button></div>
        <p v-if='s.detailLoading' class='muted'>正在查询单个检查点详情…</p>
        <template v-else><div class='tags'><span v-for='c in s.capList(s.detail || s.selected)' :key='c'>{{ c }}</span></div><pre>{{ s.detailJson }}</pre></template>
      </aside>
    </div>
  </div>
</template>
