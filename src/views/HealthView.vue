<script setup>
import { useAppState } from '../composables/useAppState.js'
import ModelsView from './ModelsView.vue'

const s = useAppState()
</script>

<template>
        <header class='page-head'><div><h1>服务状态</h1><p>tela serve 健康状态、GPU 与显存占用。</p><div class='endpoints'><code>GET /health</code><code>POST /free</code></div></div><button class='primary' @click='s.loadHealth'>刷新</button></header>
        <section class='panel'>
          <template v-if='s.health'>
            <dl class='meta'>
              <div><dt>状态</dt><dd>{{ s.online ? '服务器正常' : '服务器离线' }}</dd></div><div><dt>GPU</dt><dd>{{ s.health.gpu || '-' }}</dd></div>
              <div><dt>就绪</dt><dd>{{ s.health.ready ? 'ready' : 'not ready' }}</dd></div><div><dt>模型驻留</dt><dd>{{ s.health.vram_loaded ? '已加载到显存' : '未驻留显存' }}</dd></div>
              <div><dt>队列 / 进行中</dt><dd>{{ s.health.jobs_queued }} / {{ s.health.jobs_in_progress }}</dd></div><div><dt>版本 / 渲染</dt><dd>v{{ s.health.version }} · {{ s.health.renders }}</dd></div>
              <div><dt>显存占用</dt><dd>{{ s.vramPct }}%</dd></div><div><dt>空闲 / 总量</dt><dd>{{ s.formatMb(s.health.vram_free_mb) }} / {{ s.formatMb(s.health.vram_total_mb) }}</dd></div>
            </dl>
            <div class='vram-bar'><i :style='{ width: s.vramPct + "%" }'></i></div>
            <div class='row'><button class='secondary' @click='s.freeVram'>释放显存（POST /free）</button></div>
            <pre>{{ s.healthJson }}</pre>
          </template>
          <p v-else class='error'>{{ s.healthError || '正在连接 http://127.0.0.1:8765 …' }}</p>
        </section>
        <div style='margin-top:28px'><ModelsView /></div>
</template>
