<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useAppState } from '../composables/useAppState.js'

const s = useAppState()
const previewItem = ref(null)
const previewScale = ref(1)
const previewX = ref(0)
const previewY = ref(0)
let dragging = false
let dragStartX = 0, dragStartY = 0, startX = 0, startY = 0

function pad(n) { return String(n).padStart(2, '0') }
function timestampName(idx = 0) {
  const d = new Date()
  const base = '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds())
  const ext = s.imageFormat === 'jpeg' ? 'jpg' : s.imageFormat
  return base + (idx ? '-' + (idx + 1) : '') + '.' + ext
}
function downloadImage(item, idx = 0) {
  if (!item || !item.src) return
  const a = document.createElement('a')
  a.href = item.src
  a.download = timestampName(idx)
  document.body.appendChild(a)
  a.click()
  a.remove()
}
function resetPreviewTransform() { previewScale.value = 1; previewX.value = 0; previewY.value = 0 }
function openPreview(item) { previewItem.value = item; resetPreviewTransform() }
function closePreview() { previewItem.value = null; resetPreviewTransform() }
function setScale(v) {
  previewScale.value = Math.min(5, Math.max(0.2, Number(v.toFixed(2))))
  if (previewScale.value <= 1) { previewX.value = 0; previewY.value = 0 }
}
function zoomIn() { setScale(previewScale.value * 1.25) }
function zoomOut() { setScale(previewScale.value / 1.25) }
function toggleZoom() { previewScale.value > 1 ? resetPreviewTransform() : setScale(2) }
function onPreviewWheel(ev) { setScale(previewScale.value * (ev.deltaY < 0 ? 1.1 : 0.9)) }
function startDrag(ev) {
  if (previewScale.value <= 1) return
  dragging = true; dragStartX = ev.clientX; dragStartY = ev.clientY; startX = previewX.value; startY = previewY.value
  if (ev.currentTarget.setPointerCapture) ev.currentTarget.setPointerCapture(ev.pointerId)
}
function onDrag(ev) { if (dragging) { previewX.value = startX + ev.clientX - dragStartX; previewY.value = startY + ev.clientY - dragStartY } }
function endDrag() { dragging = false }
function onKeydown(ev) { if (ev.key === 'Escape' && previewItem.value) closePreview() }
onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
        <header class='page-head'><div><h1>图片生成</h1><p>同步生成图片，可选上传参考图，或在 Prompt 中输入 @ 从素材库引用图片。</p><div class='endpoints'><code>POST /v1/images/generations</code></div><details style='margin-top:12px;max-width:920px'><summary style='cursor:pointer;color:#2563eb;font-weight:700'>API 说明：output_compression</summary><ul class='muted' style='margin:10px 0 0;padding-left:20px;line-height:1.7'><li><code>output_compression</code> 是可选参数，范围 0~100。前端留空时不会发送该字段，后端默认值是 -1，表示使用内置默认质量。</li><li>JPEG：留空时 ffmpeg 使用 <code>-q:v 2</code>，即最高质量档；填写数值时，数值越大质量越高、文件越大，100 对应 <code>-q:v 2</code>，0 对应 <code>-q:v 31</code>。</li><li>WebP：留空时质量为 95；填写数值时直接作为 libwebp 的 quality，数值越大质量越高。</li><li>PNG：无损格式，不受 <code>output_compression</code> 影响。</li><li>虽然参数名叫 compression，但实际语义更接近 quality：例如 10 生成的 JPEG 会明显小于 95。日常建议留空；需要减小体积时可填 80~90，追求最高质量填 95~100。</li></ul></details></div></header>
        <section class='panel image-gen-panel'>
          <div class='image-gen-main'>
            <div class='field'><span>Prompt 提示词 * <small class='muted'>输入 @ 可引用 Ref 参考图片 / 素材库图片，↑↓ 选择，Enter 确认</small></span><div style='position:relative'><textarea :ref='el => s.imagePromptTextarea = el' v-model='s.imagePrompt' rows='10' placeholder='A cinematic portrait, soft window light（输入 @ 引用图片）' @input='s.updateImageMention' @click='s.updateImageMention' @keyup='s.updateImageMention' @keydown='s.onImagePromptKeydown' @blur='s.imageMentionOpen = false'></textarea><div v-if='s.imageMentionOpen' class='mention-menu'><button v-for='(r, i) in s.filteredImageMentionResources' :key='r.id' type='button' :class='{ active: i === s.imageMentionIndex }' @mouseenter='s.imageMentionIndex = i' @mousedown.prevent='s.selectImageMention(r)'><img v-if='r.thumb' :src='r.thumb' :alt='r.label' /><span v-else class='mention-icon'>▣</span><span class='mention-text'><span>@{{ r.label }}</span><small>{{ r.detail }} · {{ r.kind }}</small></span></button><div v-if='!s.filteredImageMentionResources.length' class='mention-empty'>暂无匹配图片。请先上传 Ref 参考图片，或确认素材库中已有图片后再输入 @ 引用。</div></div></div><div v-if='s.mentionedImageResources.length' class='mention-chips'><span v-for='r in s.mentionedImageResources' :key='r.id'><img v-if='r.thumb' :src='r.thumb' :alt='r.label' /><span v-else>▣</span><span class='mention-chip-label'>@{{ r.label }}</span><button type='button' title='移除引用' @click='s.removeImageMention(r)'>×</button></span></div></div>
            <label class='field'><span>Negative prompt 负面提示词（可选）</span><input v-model='s.imagePromptNeg' placeholder='可选，如 blurry, deformed, low quality' /></label>
            <label class='field'><span>Ref 参考图片（可选，可多选）</span><input type='file' accept='image/*' multiple @change='s.onImageRefFiles' /></label>
            <div v-if='s.imageRefFiles.length' class='image-ref-list'>
              <article v-for='(f, i) in s.imageRefFiles' :key='f.ossUrl || f.name + i'>
                <img :src='f.data || f.ossUrl' :alt='f.name' />
                <div :title='f.name'>{{ f.name }}</div><button class='link-btn image-ref-action' @click='s.insertImageMention(f.name)'>@ 引用到 Prompt</button>
                <button v-if='f.file && !f.ossUrl' class='link-btn image-ref-action' :disabled='f.uploading' @click='s.addImageRefToMaterials(f)'>{{ f.uploading ? '添加中…' : '添加到素材库' }}</button>
                <span v-else-if='f.ossUrl' class='image-ref-added'>已在素材库</span>
                <button class='link-btn image-ref-remove' @click='s.removeImageRef(i)'>移除</button>
                <p v-if='f.ossError' class='error'>{{ f.ossError }}</p>
              </article>
            </div>
            <details open style='border:1px solid #dbe3ee;border-radius:14px;background:#ffffff;padding:14px 16px'>
              <summary style='cursor:pointer;color:#000000;font-weight:700'>请求参数 Body / JSON 预览（生成前实时更新）</summary>
              <p style='color:#94a3b8;margin:10px 0;font-size:13px;line-height:1.6'>POST /v1/images/generations · Content-Type: application/json。Prompt 中的 @引用会按实际发送内容转换为 &lt;Picture N&gt;；Ref（包括素材库图片）实际以 data URI 发送，界面中仅截断显示；不会直接发送 OSS URL，因为后端会将其误判为本地文件路径并拒绝（local file paths are not allowed over HTTP for refs）。</p>
              <pre style='margin:0;max-height:420px;overflow:auto;white-space:pre-wrap;word-break:break-all;background:#020617;border:1px solid #1e293b;border-radius:10px;padding:14px;color:#f8fafc;font-size:13px;line-height:1.6'>{{ s.imageRequestJson }}</pre>
              <template v-if='s.imageLastRequestJson && s.imageLastRequestJson !== s.imageRequestJson'><p style='color:#94a3b8;margin:14px 0 8px;font-size:13px'>上次实际发送的请求 Body：</p><pre style='margin:0;max-height:420px;overflow:auto;white-space:pre-wrap;word-break:break-all;background:#020617;border:1px solid #1e293b;border-radius:10px;padding:14px;color:#f8fafc;font-size:13px;line-height:1.6'>{{ s.imageLastRequestJson }}</pre></template>
            </details>
            <p v-if='s.imageError' class='error'>{{ s.imageError }}</p>
            <button class='primary image-gen-submit' :disabled='s.imageGenerating' @click='s.generateImage'>{{ s.imageGenerating ? '生成中…' : '生成图片' }}</button>
          </div>
          <aside class='image-gen-side'>
            <h2>生成参数</h2>
            <label class='field'><span>画面尺寸（可下拉选择或手输，如 1216x1664）</span><input v-model='s.imageSize' list='image-size-options' placeholder='1216x1664' pattern='[0-9]+x[0-9]+' /><small class='muted'>宽和高都必须是 32 的倍数</small><datalist id='image-size-options'><option value='1024x1024' label='方形 1024x1024'></option><option value='1216x1664' label='竖屏 1216x1664'></option><option value='1664x1216' label='横屏 1664x1216'></option><option value='736x1280' label='竖屏 736x1280'></option><option value='1280x736' label='横屏 1280x736'></option><option value='544x960' label='竖屏 544x960'></option><option value='960x544' label='横屏 960x544'></option></datalist></label>
            <div class='grid2'>
              <label class='field'><span>生成数量</span><select v-model.number='s.imageCount'><option v-for='n in 10' :key='n' :value='n'>{{ n }} 张</option></select></label>
              <label class='field'><span>质量（步数，可选）</span><select v-model.number='s.imageSteps'><option value=''>留空（服务端默认）</option><option :value='12'>快速 12</option><option :value='20'>标准 20</option><option :value='30'>精细 30</option></select></label>
            </div>
            <div class='grid2'>
              <label class='field'><span>CFG（可选）</span><input v-model='s.imageCfg' type='number' step='0.1' placeholder='留空使用默认值' /><small class='muted'>越高越贴合提示词，过高易失真</small></label>
              <label class='field'><span>Seed 随机种子</span><input v-model='s.imageSeed' type='number' placeholder='留空随机' /><small class='muted'>留空随机</small></label>
            </div>
            <div class='grid2'>
              <label class='field'><span>输出格式</span><select v-model='s.imageFormat'><option value='png'>PNG</option><option value='jpeg'>JPEG</option><option value='webp'>WebP</option></select></label>
              <label class='field'><span>output_compression（可选，0~100）</span><input v-model='s.imageCompression' type='number' min='0' max='100' step='1' placeholder='留空使用默认值' /></label>
            </div>
          </aside>
        </section>
        <section v-if='s.imageResults.length' class='cards' style='margin-top:18px'>
          <article v-for='(item, idx) in s.imageResults' :key='item.id' class='card'>
            <img :src='item.src' alt='generated image' title='点击预览原图' @click='openPreview(item)' style='width:100%;max-height:560px;object-fit:contain;border-radius:12px;background:#f1f5f9;cursor:zoom-in' />
            <p v-if='item.revisedPrompt' class='muted'>{{ item.revisedPrompt }}</p>
            <div class='row'><button class='secondary' @click='downloadImage(item, idx)'>下载图片</button><button class='secondary' @click='openPreview(item)'>打开原图</button><button class='secondary' :disabled='item.uploading || item.ossUrl' @click='s.uploadImageResultToOss(item)'>{{ item.uploading ? '上传 OSS 中…' : (item.ossUrl ? '已上传 OSS' : '上传到 OSS 素材库') }}</button><button v-if='item.ossUrl' class='secondary' @click='s.copyImageOssUrl(item)'>复制 OSS 地址</button><a v-if='item.ossUrl' class='secondary link' :href='item.ossUrl' target='_blank' rel='noreferrer'>打开 OSS 图片</a></div>
            <p v-if='item.ossUrl' class='muted' style='word-break:break-all'>OSS：{{ item.ossUrl }}</p>
            <p v-if='item.ossError' class='error'>OSS 上传失败：{{ item.ossError }}</p>
          </article>
        </section>
        <div v-if='previewItem' role='dialog' aria-modal='true' aria-label='图片预览' style='position:fixed;inset:0;z-index:1000;background:rgba(2,6,23,.9);display:flex;flex-direction:column' @click.self='closePreview'>
          <div style='display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:14px;color:#e2e8f0'>
            <button class='secondary' @click='zoomOut'>缩小 −</button>
            <span style='min-width:64px;text-align:center'>{{ Math.round(previewScale * 100) }}%</span>
            <button class='secondary' @click='zoomIn'>放大 +</button>
            <button class='secondary' @click='resetPreviewTransform'>重置</button>
            <button class='secondary' @click='downloadImage(previewItem)'>下载图片</button>
            <button class='secondary' @click='closePreview'>关闭 ✕</button>
            <span style='color:#94a3b8;font-size:13px'>滚轮缩放 · 双击放大/重置 · 放大后可拖动 · Esc 关闭</span>
          </div>
          <div style='flex:1;min-height:0;display:grid;place-items:center;overflow:hidden;padding:0 18px 18px;cursor:grab;touch-action:none' @click.self='closePreview' @wheel.prevent='onPreviewWheel' @pointerdown='startDrag' @pointermove='onDrag' @pointerup='endDrag' @pointercancel='endDrag' @dblclick='toggleZoom'>
            <img :src='previewItem.src' alt='generated image preview' draggable='false' :style="{ transform: 'translate(' + previewX + 'px,' + previewY + 'px) scale(' + previewScale + ')', maxWidth: '94vw', maxHeight: 'calc(100vh - 96px)', objectFit: 'contain', userSelect: 'none' }" />
          </div>
        </div>

</template>
