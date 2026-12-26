<script setup>
import { useAppState } from '../composables/useAppState.js'

const s = useAppState()
</script>

<template>
        <header class='page-head'><div><h1>图片生成</h1><p>同步生成图片，可选上传参考图以 data URI 形式提交。</p><div class='endpoints'><code>POST /v1/images/generations</code></div></div></header>
        <section class='panel'>
          <label class='field'><span>Prompt 提示词 *</span><textarea v-model='s.imagePrompt' rows='5' placeholder='A cinematic portrait, soft window light'></textarea></label>
          <div class='grid3'>
            <label class='field'><span>画面尺寸（可下拉选择或手输，如 1216x1664）</span><input v-model='s.imageSize' list='image-size-options' placeholder='1216x1664' pattern='[0-9]+x[0-9]+' /><datalist id='image-size-options'><option value='1024x1024' label='方形 1024x1024'></option><option value='1216x1664' label='竖屏 1216x1664'></option><option value='1664x1216' label='横屏 1664x1216'></option><option value='544x960' label='竖屏 544x960'></option><option value='960x544' label='横屏 960x544'></option></datalist></label>
            <label class='field'><span>生成数量</span><select v-model.number='s.imageCount'><option v-for='n in 10' :key='n' :value='n'>{{ n }} 张</option></select></label>
            <label class='field'><span>质量（步数）</span><select v-model.number='s.imageSteps'><option :value='12'>快速 12</option><option :value='20'>标准 20</option><option :value='30'>精细 30</option></select></label>
          </div>
          <div class='grid3'>
            <label class='field'><span>CFG（可选，越高越贴合提示词，过高易失真）</span><input v-model='s.imageCfg' type='number' step='0.1' placeholder='留空使用默认值' /></label>
            <label class='field'><span>Seed 随机种子（可选）</span><input v-model='s.imageSeed' type='number' placeholder='留空随机' /></label>
            <label class='field'><span>输出格式</span><select v-model='s.imageFormat'><option value='png'>PNG</option><option value='jpeg'>JPEG</option><option value='webp'>WebP</option></select></label>
            <label class='field'><span>output_compression 压缩率（可选，0~100）</span><input v-model='s.imageCompression' type='number' min='0' max='100' step='1' placeholder='留空使用默认值' /></label>
          </div>
          <label class='field'><span>Ref 参考图片（可选，可多选）</span><input type='file' accept='image/*' multiple @change='s.onImageRefFiles' /></label>
          <div v-if='s.imageRefFiles.length' style='display:flex;flex-wrap:wrap;gap:8px'>
            <article v-for='(f, i) in s.imageRefFiles' :key='i' style='width:92px;padding:6px;border:1px solid #dbe3ee;border-radius:10px;background:#fff;text-align:center;box-shadow:0 2px 8px rgba(15,23,42,.05)'>
              <img :src='f.data' :alt='f.name' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9;display:block;margin:0 auto 5px' />
              <div :title='f.name' style='font-size:11px;line-height:1.25;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ f.name }}</div>
              <button class='link-btn' style='font-size:11px;padding:2px 0 0' @click='s.imageRefFiles.splice(i, 1)'>移除</button>
            </article>
          </div>
          <p v-if='s.imageError' class='error'>{{ s.imageError }}</p>
          <button class='primary' :disabled='s.imageGenerating' @click='s.generateImage'>{{ s.imageGenerating ? '生成中…' : '生成图片' }}</button>
        </section>
        <section v-if='s.imageResults.length' class='cards' style='margin-top:18px'>
          <article v-for='item in s.imageResults' :key='item.id' class='card'>
            <img :src='item.src' alt='generated image' style='width:100%;max-height:560px;object-fit:contain;border-radius:12px;background:#f1f5f9' />
            <p v-if='item.revisedPrompt' class='muted'>{{ item.revisedPrompt }}</p>
            <div class='row'><a class='secondary link' :href='item.src' :download='"generated." + s.imageFormat'>下载图片</a><a class='secondary link' :href='item.src' target='_blank' rel='noreferrer'>打开原图</a><button class='secondary' :disabled='item.uploading || item.ossUrl' @click='s.uploadImageResultToOss(item)'>{{ item.uploading ? '上传 OSS 中…' : (item.ossUrl ? '已上传 OSS' : '上传到 OSS 素材库') }}</button><button v-if='item.ossUrl' class='secondary' @click='s.copyImageOssUrl(item)'>复制 OSS 地址</button><a v-if='item.ossUrl' class='secondary link' :href='item.ossUrl' target='_blank' rel='noreferrer'>打开 OSS 图片</a></div>
            <p v-if='item.ossUrl' class='muted' style='word-break:break-all'>OSS：{{ item.ossUrl }}</p>
            <p v-if='item.ossError' class='error'>OSS 上传失败：{{ item.ossError }}</p>
          </article>
        </section>
</template>
