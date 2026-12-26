<script setup>
import { useAppState } from '../composables/useAppState.js'

const s = useAppState()
</script>

<template>
        <header class='page-head'>
          <div><h1>模型查询</h1><p>活动模型目录中的 .safetensors 检查点、能力与放大模型信息，以及 refmods 参考模块包。</p><div class='endpoints'><code>GET /v1/models</code><code>GET /v1/models/{id}</code><code>GET /v1/refmods</code></div></div>
          <button class='primary' :disabled='s.loading' @click='s.refreshAll'>{{ s.loading ? '刷新中…' : '刷新' }}</button>
        </header>
        <div class='tabs'>
          <button :class='{ active: s.tab === "models" }' @click='s.tab = "models"'>模型列表 <b>{{ s.models.length }}</b></button>
          <button :class='{ active: s.tab === "refmods" }' @click='s.tab = "refmods"'>参考模块 refmods <b>{{ s.refmods.length }}</b></button>
          <input v-if='s.tab === "models"' v-model='s.query' placeholder='搜索模型 id / family / format / 能力…' />
        </div>
        <div v-if='s.error' class='error'>查询失败：{{ s.error }} <button @click='s.refreshAll'>重试</button></div>
        <div v-else-if='s.loading && !s.models.length' class='empty'>正在查询模型…</div>
        <section v-else-if='s.tab === "models"' class='cards'>
          <article v-for='m in s.filteredModels' :key='m.id' class='card' @click='s.openDetail(m)'>
            <div class='card-top'><h2 :title='m.id'>{{ m.id }}</h2><span class='badge'>{{ m.format || '-' }}</span></div>
            <dl class='meta'>
              <div><dt>family</dt><dd>{{ m.family || '-' }}</dd></div><div><dt>大小</dt><dd>{{ s.formatBytes(m.bytes) }}</dd></div>
              <div><dt>default_fps</dt><dd>{{ m.default_fps ?? '-' }}</dd></div><div><dt>upscaler</dt><dd>{{ m.upscaler ? '是' : '否' }}</dd></div>
              <div><dt>source</dt><dd>{{ m.source || '-' }}</dd></div><div><dt>owned_by</dt><dd>{{ m.owned_by || '-' }}</dd></div>
            </dl>
            <div class='tags'><span v-for='c in s.capList(m)' :key='c'>{{ c }}</span><span v-if='!s.capList(m).length' class='muted'>无能力标记</span></div>
            <footer>created {{ s.formatDate(m.created) }} · 点击查看详情 →</footer>
          </article>
          <div v-if='!s.filteredModels.length' class='empty'>没有匹配的模型。</div>
        </section>
        <section v-else class='cards'>
          <article v-for='r in s.refmods' :key='r.id || r.name' class='card'><div class='card-top'><h2>{{ r.id || r.name || 'refmod' }}</h2><span class='badge'>refmod</span></div><pre>{{ JSON.stringify(r, null, 2) }}</pre></article>
          <div v-if='!s.refmods.length' class='empty'>暂无参考模块包（refmods/*.safetensors 为空）。</div>
        </section>
</template>
