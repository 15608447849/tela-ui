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
function timestampName(item, idx = 0) {
  const d = new Date()
  const base = '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds())
  const format = (item && item.format) || s.editFormat
  const ext = format === 'jpeg' ? 'jpg' : format
  return base + (idx ? '-' + (idx + 1) : '') + '.' + ext
}
function downloadImage(item, idx = 0) {
  if (!item || !item.src) return
  const a = document.createElement('a')
  a.href = item.src
  a.download = timestampName(item, idx)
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
        <header class='page-head'><div><h1>图片编辑</h1><p>上传待编辑图片（image）与可选参考图（ref）、蒙版（mask），同步编辑生成图片。以 multipart/form-data 文件上传方式提交。</p><div class='endpoints'><code>POST /v1/images/edits</code></div><details style='margin-top:12px;max-width:920px'><summary style='cursor:pointer;color:#2563eb;font-weight:700'>API 说明：图片编辑参数</summary><ul class='muted' style='margin:10px 0 0;padding-left:20px;line-height:1.7'><li>无 mask 时为参考图条件编辑；有 mask 时自动将 image 作为 canvas 进行局部重绘（inpaint），白色区域为编辑区域。</li><li><code>mask_invert</code> / <code>mask_grow</code> / <code>mask_feather</code>（0~256）仅在上传 mask 时发送，否则后端会报 orphan mask modifier。</li><li><code>denoise</code>（0~1）通过 <code>options</code> 以 <code>denoise=值</code> 发送，越高改动越大；<code>options</code> 为逗号分隔的 <code>key=value</code> 列表，逐项发送。</li><li><code>output_compression</code> 是可选参数，范围 0~100，语义更接近 quality：留空不发送（后端默认 -1）；JPEG 留空为最高质量档，WebP 留空质量为 95，PNG 不受影响。减小体积可填 80~90，最高质量填 95~100。</li></ul></details></div></header>
        <section class='panel image-gen-panel'>
          <div class='image-gen-main'>
            <label class='field'><span>Prompt 编辑提示词 *</span><textarea v-model='s.editPrompt' rows='8' placeholder='把背景换成海边日落，保持人物不变'></textarea></label>
            <label class='field'><span>Negative prompt 负面提示词（可选）</span><input v-model='s.editPromptNeg' placeholder='可选，如 blurry, deformed, low quality' /></label>
            <label class='field'><span>Image 待编辑图片 *（可多选，多张时以 image[] 提交）</span><input type='file' accept='image/*' multiple @change='s.onEditImageFiles' /></label>
            <div v-if='s.editImageFiles.length' class='image-ref-list'>
              <article v-for='(f, i) in s.editImageFiles' :key='f.name + i'>
                <img :src='f.data' :alt='f.name' />
                <div :title='f.name'>{{ f.name }}</div>
                <button class='link-btn image-ref-remove' @click='s.editImageFiles.splice(i, 1)'>移除</button>
              </article>
            </div>
            <label class='field'><span>Ref 参考图片（可选，可多选）</span><input type='file' accept='image/*' multiple @change='s.onEditRefFiles' /></label>
            <div v-if='s.editRefFiles.length' class='image-ref-list'>
              <article v-for='(f, i) in s.editRefFiles' :key='f.name + i'>
                <img :src='f.data' :alt='f.name' />
                <div :title='f.name'>{{ f.name }}</div>
                <button class='link-btn image-ref-remove' @click='s.editRefFiles.splice(i, 1)'>移除</button>
              </article>
            </div>
            <label class='field'><span>Mask 蒙版图片（可选，白色区域为编辑区域）</span><input type='file' accept='image/*' @change='s.onEditMaskFile' /></label>
            <div v-if='s.editMaskFile' class='image-ref-list'>
              <article>
                <img :src='s.editMaskFile.data' :alt='s.editMaskFile.name' />
                <div :title='s.editMaskFile.name'>{{ s.editMaskFile.name }}</div>
                <button class='link-btn image-ref-remove' @click='s.editMaskFile = null'>移除</button>
              </article>
            </div>
            <details open style='border:1px solid #dbe3ee;border-radius:14px;background:#ffffff;padding:14px 16px'>
              <summary style='cursor:pointer;color:#000000;font-weight:700'>请求参数 Body / JSON 预览（编辑前实时更新）</summary>
              <p style='color:#94a3b8;margin:10px 0;font-size:13px;line-height:1.6'>文件以 multipart/form-data 二进制上传，预览中仅显示文件名。</p>
              <pre style='margin:0;max-height:420px;overflow:auto;white-space:pre-wrap;word-break:break-all;background:#020617;border:1px solid #1e293b;border-radius:10px;padding:14px;color:#f8fafc;font-size:13px;line-height:1.6'>{{ s.editRequestJson }}</pre>
              <template v-if='s.editLastRequestJson && s.editLastRequestJson !== s.editRequestJson'><p style='color:#94a3b8;margin:14px 0 8px;font-size:13px'>上次实际发送的请求 Body：</p><pre style='margin:0;max-height:420px;overflow:auto;white-space:pre-wrap;word-break:break-all;background:#020617;border:1px solid #1e293b;border-radius:10px;padding:14px;color:#f8fafc;font-size:13px;line-height:1.6'>{{ s.editLastRequestJson }}</pre></template>
            </details>
            <p v-if='s.editError' class='error'>{{ s.editError }}</p>
            <button class='primary image-gen-submit' :disabled='s.editGenerating' @click='s.editImage'>{{ s.editGenerating ? '编辑中…' : '编辑图片' }}</button>
          </div>
          <aside class='image-gen-side'>
            <h2>编辑参数</h2>
            <label class='field'><span>画面尺寸（可下拉选择或手输，如 1216x1664）</span><input v-model='s.editSize' list='edit-size-options' placeholder='1216x1664' pattern='[0-9]+x[0-9]+' /><small class='muted'>宽和高都必须是 32 的倍数</small><datalist id='edit-size-options'><option value='1024x1024' label='方形 1024x1024'></option><option value='1216x1664' label='竖屏 1216x1664'></option><option value='1664x1216' label='横屏 1664x1216'></option><option value='736x1280' label='竖屏 736x1280'></option><option value='1280x736' label='横屏 1280x736'></option><option value='544x960' label='竖屏 544x960'></option><option value='960x544' label='横屏 960x544'></option></datalist></label>
            <div class='grid2'>
              <label class='field'><span>生成数量</span><select v-model.number='s.editCount'><option v-for='n in 10' :key='n' :value='n'>{{ n }} 张</option></select></label>
              <label class='field'><span>质量（步数，可选）</span><select v-model.number='s.editSteps'><option value=''>留空（服务端默认）</option><option :value='12'>快速 12</option><option :value='20'>标准 20</option><option :value='30'>精细 30</option></select></label>
            </div>
            <div class='grid2'>
              <label class='field'><span>CFG（可选）</span><input v-model='s.editCfg' type='number' step='0.1' placeholder='留空使用默认值' /><small class='muted'>越高越贴合提示词，过高易失真</small></label>
              <label class='field'><span>Seed 随机种子</span><input v-model='s.editSeed' type='number' placeholder='留空随机' /><small class='muted'>留空随机</small></label>
            </div>
            <div class='grid2'>
              <label class='field'><span>输出格式</span><select v-model='s.editFormat'><option value='png'>PNG</option><option value='jpeg'>JPEG</option><option value='webp'>WebP</option></select></label>
              <label class='field'><span>output_compression（可选，0~100）</span><input v-model='s.editCompression' type='number' min='0' max='100' step='1' placeholder='留空使用默认值' /></label>
            </div>
            <div class='grid2'>
              <label class='field'><span>mask_invert 反转蒙版</span><select v-model='s.editMaskInvert' :disabled='!s.editMaskFile'><option :value='false'>否</option><option :value='true'>是</option></select><small class='muted'>需先上传 mask</small></label>
              <label class='field'><span>denoise 去噪强度（可选，0~1）</span><input v-model='s.editDenoise' type='number' min='0' max='1' step='0.05' placeholder='留空使用默认值' /><small class='muted'>越高改动越大</small></label>
            </div>
            <div class='grid2'>
              <label class='field'><span>mask_grow 蒙版扩张（可选，0~256）</span><input v-model='s.editMaskGrow' type='number' min='0' max='256' step='1' placeholder='留空使用默认值' :disabled='!s.editMaskFile' /></label>
              <label class='field'><span>mask_feather 蒙版羽化（可选，0~256）</span><input v-model='s.editMaskFeather' type='number' min='0' max='256' step='1' placeholder='留空使用默认值' :disabled='!s.editMaskFile' /></label>
            </div>
            <label class='field'><span>options 附加选项（可选）</span><input v-model='s.editOptions' placeholder='如 key=value,key2=value2' /><small class='muted'>逗号分隔，逐项以 options 发送</small></label>
          </aside>
        </section>
        <section v-if='s.editResults.length' class='cards' style='margin-top:18px'>
          <article v-for='(item, idx) in s.editResults' :key='item.id' class='card'>
            <img :src='item.src' alt='edited image' title='点击预览原图' @click='openPreview(item)' style='width:100%;max-height:560px;object-fit:contain;border-radius:12px;background:#f1f5f9;cursor:zoom-in' />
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
            <img :src='previewItem.src' alt='edited image preview' draggable='false' :style="{ transform: 'translate(' + previewX + 'px,' + previewY + 'px) scale(' + previewScale + ')', maxWidth: '94vw', maxHeight: 'calc(100vh - 96px)', objectFit: 'contain', userSelect: 'none' }" />
          </div>
        </div>
</template>
