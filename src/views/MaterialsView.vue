<script setup>
import { useAppState } from '../composables/useAppState.js'

const s = useAppState()
</script>

<template>
        <header class='page-head'><div><h1>素材库</h1><p>OSS 素材管理：上传、预览、复制 CDN 地址、用作 Ref 参考文件或删除。密钥只保存在 Vite 服务端 .env 中，不进入浏览器。</p><div class='endpoints'><code>GET /api/materials</code><code>POST /api/materials/upload</code><code>DELETE /api/materials</code></div></div><button class='primary' :disabled='s.materialsLoading' @click='s.loadMaterials'>{{ s.materialsLoading ? '刷新中…' : '刷新' }}</button></header>
        <section class='panel'>
          <p v-if='s.materialConfig' class='muted'>Bucket：{{ s.materialConfig.bucket || '-' }} · 前缀：{{ s.materialConfig.prefix || '-' }} · CDN：{{ s.materialConfig.cdn || '-' }}<span v-if='s.materialConfig.missing && s.materialConfig.missing.length'> · 缺少配置：{{ s.materialConfig.missing.join(', ') }}</span></p>
          <label class='field'><span>上传素材到 OSS（图片 / 视频 / 音频，可多选）</span><input type='file' accept='image/*,video/*,audio/*' multiple :disabled='s.materialUploading' @change='s.uploadMaterials' /></label>
          <p v-if='s.materialUploading' class='muted'>上传中…</p>
          <p v-if='s.materialsError' class='error'>{{ s.materialsError }}</p>
          <div class='tabs'>
            <button :class='{ active: s.materialType === "all" }' @click='s.materialType = "all"'>全部 <b>{{ s.materials.length }}</b></button>
            <button :class='{ active: s.materialType === "image" }' @click='s.materialType = "image"'>图片</button>
            <button :class='{ active: s.materialType === "video" }' @click='s.materialType = "video"'>视频</button>
            <button :class='{ active: s.materialType === "audio" }' @click='s.materialType = "audio"'>音频</button>
            <button :class='{ active: s.materialType === "other" }' @click='s.materialType = "other"'>其他</button>
            <input v-model='s.materialQuery' placeholder='搜索文件名 / key / 类型…' />
          </div>
        </section>
        <div v-if='s.materialsLoading && !s.materials.length' class='empty' style='margin-top:18px'>正在加载素材库…</div>
        <section v-else class='cards' style='margin-top:18px'>
          <article v-for='m in s.filteredMaterials' :key='m.key' class='card'>
            <img v-if='s.materialKind(m) === "image"' :src='m.url' :alt='m.name' loading='lazy' style='width:100%;height:190px;object-fit:cover;border-radius:12px;background:#f1f5f9' />
            <video v-else-if='s.materialKind(m) === "video"' :src='m.url' controls preload='metadata' style='width:100%;height:190px;object-fit:cover;border-radius:12px;background:#000'></video>
            <audio v-else-if='s.materialKind(m) === "audio"' :src='m.url' controls style='width:100%'></audio>
            <div v-else class='empty'>{{ m.type || '未知类型' }}</div>
            <div class='card-top' style='margin-top:14px'><h2 :title='m.key'>{{ m.name }}</h2><span class='badge'>{{ s.materialKind(m) }}</span></div>
            <dl class='meta'>
              <div><dt>大小</dt><dd>{{ s.formatBytes(m.size) }}</dd></div>
              <div><dt>类型</dt><dd>{{ m.type || '-' }}</dd></div>
              <div><dt>更新时间</dt><dd>{{ s.formatMaterialDate(m.lastModified) }}</dd></div>
              <div><dt>Key</dt><dd style='word-break:break-all'>{{ m.key }}</dd></div>
            </dl>
            <div class='row'>
              <button class='secondary' @click='s.useMaterialAsRef(m)'>用作 Ref</button>
              <button class='secondary' @click='s.copyMaterialUrl(m)'>复制地址</button>
              <a class='secondary link' :href='m.url' target='_blank' rel='noreferrer'>打开</a>
              <button class='danger' @click='s.deleteMaterial(m)'>删除</button>
            </div>
          </article>
          <div v-if='!s.filteredMaterials.length' class='empty'>暂无匹配素材。上传文件后会显示在这里。</div>
        </section>
</template>
