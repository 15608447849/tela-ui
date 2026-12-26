<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const collapsed = ref(false)
const activeMenu = ref('models')
const tab = ref('models')
const online = ref(false)
const health = ref(null)
const healthError = ref('')
const lastCheck = ref('')
const models = ref([])
const refmods = ref([])
const loading = ref(false)
const error = ref('')
const query = ref('')
const selected = ref(null)
const detail = ref(null)
const detailLoading = ref(false)
const prompt = ref('')
const promptNeg = ref('')
const size = ref('736x1280')
const seconds = ref(5)
const steps = ref(20)
const seed = ref('')
const videoModel = ref('')
const videoCfg = ref('')
const videoFrames = ref('')
const videoSampler = ref('')
const videoAudio = ref('')
const videoPreview = ref('')
const videoCrf = ref('')
const videoPixFmt = ref('')
const videoCodec = ref('')
const videoPreset = ref('')
const videoWindowFrames = ref('')
const videoWindowOverlap = ref('')
const videoWindowBlend = ref('')
const videoWindowRope = ref('')
const videoFirstFrame = ref('')
const videoLastFrame = ref('')
const videoFirstFrameName = ref('')
const videoLastFrameName = ref('')
const videoFirstFrameFile = ref(null)
const videoLastFrameFile = ref(null)
const videoFirstFrameOssUrl = ref('')
const videoLastFrameOssUrl = ref('')
const videoRefMode = ref('refs')
const videoUploadOss = ref(true)
function setVideoRefMode(mode) { videoRefMode.value = mode; if (mode === 'frames') showVideoAdvanced.value = true }
function onFrameFile(ev, which) {
  const file = Array.from(ev.target.files || [])[0]
  if (!file) return
  videoRefMode.value = 'frames'
  const reader = new FileReader()
  reader.onload = () => {
    const data = String(reader.result || '')
    if (which === 'first') { videoFirstFrame.value = data; videoFirstFrameName.value = file.name; videoFirstFrameFile.value = file; videoFirstFrameOssUrl.value = '' }
    else { videoLastFrame.value = data; videoLastFrameName.value = file.name; videoLastFrameFile.value = file; videoLastFrameOssUrl.value = '' }
  }
  reader.readAsDataURL(file)
  ev.target.value = ''
}
function clearFrame(which) {
  if (which === 'first') { videoFirstFrame.value = ''; videoFirstFrameName.value = ''; videoFirstFrameFile.value = null; videoFirstFrameOssUrl.value = '' }
  else { videoLastFrame.value = ''; videoLastFrameName.value = ''; videoLastFrameFile.value = null; videoLastFrameOssUrl.value = '' }
}
const videoKeyframeUntil = ref('')
const videoOptions = ref('')
const videoShots = ref('')
const videoPins = ref('')
const videoCustomJson = ref('')
const showVideoAdvanced = ref(false)
const refFiles = ref([])
const promptTextarea = ref(null)
const mentionOpen = ref(false)
const mentionQuery = ref('')
const mentionStart = ref(-1)
const mentionIndex = ref(0)
const promptResources = computed(() => [
  ...refFiles.value.map((f, i) => ({ id: 'ref-' + i, label: f.name, kind: refKind(f), detail: 'Ref 参考文件', thumb: refKind(f) === 'image' ? f.data : '' })),
  ...materials.value.map(m => ({ id: 'material-' + m.key, label: m.name, kind: materialKind(m), detail: '素材库', thumb: materialKind(m) === 'image' ? m.url : '' }))
])
const filteredMentionResources = computed(() => {
  const q = mentionQuery.value.trim().toLowerCase()
  return promptResources.value.filter(r => !q || r.label.toLowerCase().includes(q)).slice(0, 8)
})
const mentionedResources = computed(() => promptResources.value.filter(r => prompt.value.includes('@' + r.label)))
function updateMention() {
  const el = promptTextarea.value
  if (!el) return
  const caret = el.selectionStart ?? prompt.value.length
  const before = prompt.value.slice(0, caret)
  const m = before.match(/(^|\s)@([^\s@]*)$/)
  if (!m) { mentionOpen.value = false; return }
  mentionStart.value = caret - m[0].length + (m[1] ? m[1].length : 0)
  mentionQuery.value = m[2]
  mentionIndex.value = 0
  mentionOpen.value = true
}
function selectMention(resource) {
  if (!resource) return
  const el = promptTextarea.value
  const caret = el?.selectionStart ?? prompt.value.length
  const insert = '@' + resource.label + ' '
  prompt.value = prompt.value.slice(0, mentionStart.value) + insert + prompt.value.slice(caret)
  mentionOpen.value = false
  requestAnimationFrame(() => {
    el?.focus()
    const pos = mentionStart.value + insert.length
    el?.setSelectionRange(pos, pos)
  })
}
function onPromptKeydown(ev) {
  if (!mentionOpen.value || !filteredMentionResources.value.length) return
  if (ev.key === 'ArrowDown') { ev.preventDefault(); mentionIndex.value = (mentionIndex.value + 1) % filteredMentionResources.value.length }
  else if (ev.key === 'ArrowUp') { ev.preventDefault(); mentionIndex.value = (mentionIndex.value - 1 + filteredMentionResources.value.length) % filteredMentionResources.value.length }
  else if (ev.key === 'Enter' || ev.key === 'Tab') { ev.preventDefault(); selectMention(filteredMentionResources.value[mentionIndex.value]) }
  else if (ev.key === 'Escape') { mentionOpen.value = false }
}
function removeMention(resource) {
  prompt.value = prompt.value.split('@' + resource.label).join('').replace(/[ \t]{2,}/g, ' ')
}
const submitting = ref(false)
const submitError = ref('')
const submitResult = ref(null)
const jobs = ref([])
const jobsLoading = ref(false)
const jobsError = ref('')
const selectedJob = ref(null)
const jobDetail = ref(null)
const jobError = ref('')
const actionMsg = ref('')
const remixPrompt = ref('')
const remixSize = ref('')
const remixSeconds = ref('')
const remixSteps = ref('')
const remixSeed = ref('')
const remixing = ref(false)
const remixError = ref('')
const remixResult = ref(null)
const materials = ref([])
const materialsLoading = ref(false)
const materialsError = ref('')
const materialConfig = ref(null)
const materialQuery = ref('')
const materialUploading = ref(false)
const materialType = ref('all')
const imagePrompt = ref('')
const imageSize = ref('1024x1024')
const imageCount = ref(1)
const imageSteps = ref(20)
const imageCfg = ref('')
const imageSeed = ref('')
const imageFormat = ref('png')
const imageCompression = ref('')
const imageRefFiles = ref([])
const imageGenerating = ref(false)
const imageError = ref('')
const imageResults = ref([])
const editPrompt = ref('')
const editSize = ref('1216x1664')
const editCount = ref(1)
const editSteps = ref(20)
const editCfg = ref('')
const editSeed = ref('')
const editModel = ref('')
const editFormat = ref('png')
const editCompression = ref('')
const editMode = ref('multipart')
const editImageFiles = ref([])
const editRefFiles = ref([])
const editMaskFile = ref(null)
const editMaskInvert = ref(false)
const editMaskGrow = ref('')
const editMaskFeather = ref('')
const editDenoise = ref('')
const editOptions = ref('')
const editGenerating = ref(false)
const editError = ref('')
const editResults = ref([])
let timer = null

const menus = [
  { key: 'models', label: '模型查询', icon: '◈' },
  { key: 'generate', label: '视频生成', icon: '▶' },
  { key: 'image', label: '图片生成', icon: '▣' },
  { key: 'image-edit', label: '图片编辑', icon: '✎' },
  { key: 'materials', label: '素材库', icon: '▦' },
  { key: 'tasks', label: '任务管理', icon: '☰' },
  { key: 'health', label: '服务状态', icon: '●' }
]

async function api(path, opts) {
  const r = await fetch(path, opts || {})
  const t = await r.text()
  let d
  try { d = JSON.parse(t) } catch { d = t }
  if (!r.ok) throw new Error((d && d.error && d.error.message) || ('HTTP ' + r.status))
  return d
}

async function uploadFileToOss(file) {
  try {
    const d = await api('/api/materials/upload?name=' + encodeURIComponent(file.name) + '&type=' + encodeURIComponent(file.type || 'application/octet-stream'), { method: 'POST', body: file })
    const url = (d.data && d.data.url) || d.url || ''
    if (!url) throw new Error('OSS 上传未返回文件地址')
    return url
  } catch (e) { throw new Error('OSS 上传失败（' + file.name + '）：' + e.message) }
}

async function loadHealth() {
  try {
    health.value = await api('/health')
    online.value = !!health.value.ok
    healthError.value = ''
  } catch (e) {
    online.value = false
    healthError.value = e.message
  }
  lastCheck.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
}

async function loadModels() {
  loading.value = true
  error.value = ''
  try {
    const pair = await Promise.all([api('/v1/models'), api('/v1/refmods')])
    models.value = pair[0].data || []
    refmods.value = pair[1].data || []
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function loadJobs() {
  jobsLoading.value = true
  jobsError.value = ''
  try {
    const d = await api('/v1/videos?limit=100&order=desc')
    jobs.value = d.data || d.jobs || []
  } catch (e) {
    jobsError.value = e.message
  } finally {
    jobsLoading.value = false
  }
}

function selectMenu(key) {
  activeMenu.value = key
  actionMsg.value = ''
  if (key === 'models') loadModels()
  if (key === 'materials') loadMaterials()
  if (key === 'tasks') loadJobs()
  if (key === 'health') loadHealth()
}

async function refreshAll() {
  await Promise.all([loadHealth(), loadModels()])
  if (activeMenu.value === 'tasks') await loadJobs()
}

async function openDetail(m) {
  selected.value = m
  detail.value = null
  detailLoading.value = true
  try {
    detail.value = await api('/v1/models/' + encodeURIComponent(m.id))
  } catch (e) {
    detail.value = { error: e.message }
  } finally {
    detailLoading.value = false
  }
}

function onRefFiles(ev) {
  const files = Array.from(ev.target.files || [])
  if (files.length) videoRefMode.value = 'refs'
  files.forEach(file => {
    const reader = new FileReader()
    reader.onload = () => refFiles.value.push({ name: file.name, file, type: file.type, size: file.size, data: String(reader.result || ''), ossUrl: '', playing: false })
    reader.readAsDataURL(file)
  })
  ev.target.value = ''
}

function refKind(f) {
  const t = String((f && (f.type || (f.file && f.file.type))) || '').toLowerCase()
  if (t.startsWith('image/')) return 'image'
  if (t.startsWith('video/')) return 'video'
  if (t.startsWith('audio/')) return 'audio'
  const d = String((f && f.data) || '')
  if (d.startsWith('data:image')) return 'image'
  if (d.startsWith('data:video')) return 'video'
  if (d.startsWith('data:audio')) return 'audio'
  const n = String((f && f.name) || '').toLowerCase()
  if (/\.(png|jpe?g|webp|gif|bmp|avif)$/.test(n)) return 'image'
  if (/\.(mp4|mov|webm|mkv|avi)$/.test(n)) return 'video'
  if (/\.(mp3|wav|m4a|aac|ogg|flac)$/.test(n)) return 'audio'
  return 'other'
}
function toggleRefAudio(ev, f) {
  const audio = ev.currentTarget.closest('article') && ev.currentTarget.closest('article').querySelector('audio[data-ref-audio]')
  if (!audio) return
  if (audio.paused) {
    document.querySelectorAll('audio[data-ref-audio]').forEach(a => { if (a !== audio) a.pause() })
    audio.play()
  } else {
    audio.pause()
  }
}

async function submitVideo() {
  submitError.value = ''
  submitResult.value = null
  if (!prompt.value.trim()) { submitError.value = '请填写 Prompt 提示词'; return }
  const payload = { prompt: prompt.value.trim(), size: size.value, seconds: Number(seconds.value), steps: Number(steps.value) }
  try {
    if (promptNeg.value.trim()) payload.prompt_neg = promptNeg.value.trim()
    if (seed.value !== '' && seed.value !== null) payload.seed = Number(seed.value)
    const num = (key, val, integer) => {
      if (val === '' || val === null || val === undefined) return
      const n = Number(val)
      if (!Number.isFinite(n)) throw new Error(key + ' 必须是数字')
      payload[key] = integer ? Math.trunc(n) : n
    }
    const str = (key, val) => { if (String(val || '').trim()) payload[key] = String(val).trim() }
    str('model', videoModel.value)
    num('cfg', videoCfg.value)
    num('frames', videoFrames.value, true)
    if (payload.frames !== undefined) delete payload.seconds
    str('sampler', videoSampler.value)
    str('audio', videoAudio.value)
    if (String(videoPreview.value).trim()) {
      const p = String(videoPreview.value).trim()
      payload.preview = p === 'true' ? true : p === 'false' ? false : p
    }
    num('crf', videoCrf.value, true)
    str('pix_fmt', videoPixFmt.value)
    str('video_codec', videoCodec.value)
    str('video_preset', videoPreset.value)
    num('window_frames', videoWindowFrames.value, true)
    num('window_overlap', videoWindowOverlap.value, true)
    num('window_blend', videoWindowBlend.value)
    if (String(videoWindowRope.value).trim()) {
      const r = String(videoWindowRope.value).trim()
      payload.window_rope = Number.isFinite(Number(r)) ? Number(r) : r
    }
    if (videoRefMode.value === 'frames') { str('first_frame', videoFirstFrame.value); str('last_frame', videoLastFrame.value) } else { delete payload.first_frame; delete payload.last_frame }
    num('keyframe_until', videoKeyframeUntil.value)
    const opts = videoOptions.value.split(/\n+/).map(s => s.trim()).filter(Boolean)
    if (opts.length) payload.options = opts
    if (videoShots.value.trim()) {
      const shots = JSON.parse(videoShots.value)
      if (!Array.isArray(shots)) throw new Error('shots 必须是 JSON 数组')
      payload.shots = shots
    }
    if (videoPins.value.trim()) payload.pins = JSON.parse(videoPins.value)
    if (videoCustomJson.value.trim()) {
      const custom = JSON.parse(videoCustomJson.value)
      if (!custom || Array.isArray(custom) || typeof custom !== 'object') throw new Error('自定义 JSON 必须是对象')
      Object.assign(payload, custom)
    }
    const refs = videoRefMode.value === 'refs' ? refFiles.value.map(f => f.data) : []
    if (refs.length) payload.refs = refs
    else if (videoRefMode.value === 'frames') delete payload.refs
  } catch (e) {
    submitError.value = '参数格式错误：' + e.message
    return
  }
  submitting.value = true
  try {
    const refFileItems = videoRefMode.value === 'refs' ? refFiles.value.filter(f => f.file) : []
    const frameFiles = videoRefMode.value === 'frames' ? [['first_frame', videoFirstFrameFile.value, videoFirstFrameOssUrl], ['last_frame', videoLastFrameFile.value, videoLastFrameOssUrl]] : []
    const hasLocalFiles = refFileItems.length > 0 || frameFiles.some(item => item[1])
    const kindOf = (type, name, data) => {
      const t = String(type || '').toLowerCase()
      if (t.startsWith('video/')) return 'video'
      if (t.startsWith('audio/')) return 'audio'
      if (t.startsWith('image/')) return 'image'
      const m = String(data || '').match(/^data:([^;,]+)/i)
      if (m) return kindOf(m[1], '', '')
      const x = String(name || data || '').toLowerCase()
      if (/\.(mp4|mov|webm|mkv|avi)(\?|:|$)/.test(x)) return 'video'
      if (/\.(mp3|wav|m4a|aac|ogg|flac)(\?|:|$)/.test(x)) return 'audio'
      if (/\.(png|jpe?g|webp|gif|bmp|avif)(\?|:|$)/.test(x)) return 'image'
      return 'other'
    }
    let videoCount = Array.isArray(payload.videos) ? payload.videos.length : 0
    let audioCount = Array.isArray(payload.audios) ? payload.audios.length : 0
    if (videoRefMode.value === 'refs') {
      const kinds = []
      refFiles.value.forEach(f => kinds.push(kindOf(f.type || (f.file && f.file.type), f.name, f.data)))
      if (!refFiles.value.length && Array.isArray(payload.refs)) payload.refs.forEach(v => kinds.push(kindOf('', '', typeof v === 'string' ? v : (v && v.data) || '')))
      videoCount += kinds.filter(k => k === 'video').length
      audioCount += kinds.filter(k => k === 'audio').length
    }
    if (videoCount > 16) throw new Error('客户端校验：视频引用最多 16 个，当前 ' + videoCount + ' 个')
    if (audioCount > 16) throw new Error('客户端校验：独立音频引用最多 16 个，当前 ' + audioCount + ' 个')
    const MAX_BODY = 256 * 1024 * 1024
    let estimatedBytes
    if (!hasLocalFiles) {
      estimatedBytes = new Blob([JSON.stringify(payload)]).size
    } else {
      estimatedBytes = 4096
      Object.entries(payload).forEach(([k, v]) => {
        if (['refs', 'videos', 'first_frame', 'last_frame'].includes(k) || v === undefined || v === null) return
        estimatedBytes += k.length + 128 + (typeof v === 'string' ? v.length : JSON.stringify(v).length)
      })
      if (Array.isArray(payload.videos)) payload.videos.forEach(v => { estimatedBytes += 128 + (typeof v === 'string' ? v.length : JSON.stringify(v).length) })
      if (videoRefMode.value === 'refs') {
        refFileItems.forEach(f => { estimatedBytes += f.file.size + f.name.length + 256 })
        refFiles.value.filter(f => !f.file && f.data).forEach(f => { estimatedBytes += f.data.length + 128 })
        if (!refFiles.value.length && Array.isArray(payload.refs)) payload.refs.forEach(v => { estimatedBytes += 128 + (typeof v === 'string' ? v.length : JSON.stringify(v).length) })
      }
      frameFiles.forEach(([k, file]) => { estimatedBytes += file ? file.size + file.name.length + 256 : (payload[k] ? String(payload[k]).length + 128 : 0) })
    }
    if (estimatedBytes > MAX_BODY) throw new Error('客户端校验：请求体估算 ' + (estimatedBytes / 1024 / 1024).toFixed(1) + ' MiB，超过默认上限 256 MiB；请减少引用文件或压缩后再提交')
    let d
    if (hasLocalFiles) {
      if (videoUploadOss.value) {
        for (const f of refFileItems) if (!f.ossUrl) f.ossUrl = await uploadFileToOss(f.file)
        for (const item of frameFiles) if (item[1] && !item[2].value) item[2].value = await uploadFileToOss(item[1])
      }
      const form = new FormData()
      Object.entries(payload).forEach(([k, v]) => {
        if (['refs', 'videos', 'first_frame', 'last_frame'].includes(k) || v === undefined || v === null) return
        if (k === 'options' && Array.isArray(v)) v.forEach(o => form.append('options', o))
        else form.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v))
      })
      if (Array.isArray(payload.videos)) payload.videos.forEach(v => form.append('video', typeof v === 'string' ? v : JSON.stringify(v)))
      refFileItems.forEach(f => form.append('ref', f.file, f.name))
      if (videoRefMode.value === 'refs') {
        refFiles.value.filter(f => !f.file && f.data).forEach(f => form.append('ref', f.data))
        if (!refFiles.value.length && Array.isArray(payload.refs)) payload.refs.forEach(v => form.append('ref', typeof v === 'string' ? v : JSON.stringify(v)))
      }
      frameFiles.forEach(([k, file]) => { if (file) form.append(k, file, file.name); else if (payload[k]) form.append(k, payload[k]) })
      d = await api('/v1/videos', { method: 'POST', body: form })
    } else {
      d = await api('/v1/videos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    }
    submitResult.value = d
    actionMsg.value = '任务已提交：' + (d.id || d.job_id || '')
    await loadJobs()
    selectMenu('tasks')
    if (d.id || d.job_id) openJob(d.id || d.job_id)
  } catch (e) {
    submitError.value = e.message
  } finally {
    submitting.value = false
  }
}

function jobId(j) { return j && (j.id || j.job_id) }
function jobStatus(j) { return (j && (j.status || j.state)) || '-' }

async function openJob(id) {
  if (!id) return
  const changed = selectedJob.value !== id
  selectedJob.value = id
  jobError.value = ''
  try {
    jobDetail.value = await api('/v1/videos/' + encodeURIComponent(id))
    if (changed) {
      remixPrompt.value = jobDetail.value?.prompt || ''
      remixSize.value = jobDetail.value?.size || ''
      remixSeconds.value = jobDetail.value?.seconds ?? ''
      remixSteps.value = jobDetail.value?.steps ?? ''
      remixSeed.value = jobDetail.value?.seed ?? ''
      remixError.value = ''
      remixResult.value = null
    }
  } catch (e) {
    jobError.value = e.message
  }
}

async function deleteJob(id) {
  if (!id) return
  jobError.value = ''
  try {
    await api('/v1/videos/' + encodeURIComponent(id), { method: 'DELETE' })
    actionMsg.value = '已删除任务 ' + id
    if (selectedJob.value === id) { selectedJob.value = null; jobDetail.value = null }
    await loadJobs()
  } catch (e) {
    jobError.value = e.message
  }
}

async function remixJob() {
  if (!selectedJob.value || remixing.value) return
  remixError.value = ''
  remixResult.value = null
  if (!remixPrompt.value.trim()) { remixError.value = '请填写 Remix Prompt 提示词'; return }
  const payload = { prompt: remixPrompt.value.trim() }
  if (String(remixSize.value).trim()) payload.size = String(remixSize.value).trim()
  const num = (key, val, integer) => {
    if (val === '' || val === null || val === undefined) return
    const n = Number(val)
    if (!Number.isFinite(n)) throw new Error(key + ' 必须是数字')
    payload[key] = integer ? Math.trunc(n) : n
  }
  remixing.value = true
  try {
    num('seconds', remixSeconds.value)
    num('steps', remixSteps.value, true)
    num('seed', remixSeed.value, true)
    const sourceId = selectedJob.value
    const d = await api('/v1/videos/' + encodeURIComponent(sourceId) + '/remix', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    remixResult.value = d
    actionMsg.value = 'Remix 任务已提交：' + (d.id || d.job_id || '')
    await loadJobs()
    if (d.id || d.job_id) await openJob(d.id || d.job_id)
  } catch (e) {
    remixError.value = e.message
  } finally {
    remixing.value = false
  }
}

async function freeVram() {
  actionMsg.value = ''
  try {
    const d = await api('/free', { method: 'POST' })
    actionMsg.value = '已请求释放显存：' + JSON.stringify(d)
    await loadHealth()
  } catch (e) {
    actionMsg.value = e.message
  }
}

async function loadMaterials() {
  materialsLoading.value = true
  materialsError.value = ''
  try {
    materialConfig.value = await api('/api/materials/config')
    const d = await api('/api/materials')
    materials.value = d.data || []
    materialConfig.value = d
  } catch (e) {
    materialsError.value = e.message
  } finally {
    materialsLoading.value = false
  }
}

async function uploadMaterials(ev) {
  const files = Array.from(ev.target.files || [])
  ev.target.value = ''
  if (!files.length) return
  materialUploading.value = true
  materialsError.value = ''
  try {
    for (const file of files) {
      await api('/api/materials/upload?name=' + encodeURIComponent(file.name) + '&type=' + encodeURIComponent(file.type || 'application/octet-stream'), { method: 'POST', body: file })
    }
    actionMsg.value = '已上传 ' + files.length + ' 个素材到 OSS 素材库'
    await loadMaterials()
  } catch (e) {
    materialsError.value = e.message
  } finally {
    materialUploading.value = false
  }
}

async function deleteMaterial(m) {
  if (!window.confirm('确定从 OSS 素材库删除「' + m.name + '」吗？此操作不可恢复。')) return
  materialsError.value = ''
  try {
    await api('/api/materials?key=' + encodeURIComponent(m.key), { method: 'DELETE' })
    actionMsg.value = '已删除素材：' + m.name
    await loadMaterials()
  } catch (e) {
    materialsError.value = e.message
  }
}

async function copyMaterialUrl(m) {
  try {
    await navigator.clipboard.writeText(m.url)
    actionMsg.value = '已复制素材地址：' + m.name
  } catch (e) {
    window.prompt('复制素材地址', m.url)
  }
}

async function useMaterialAsRef(m) {
  materialsError.value = ''
  try {
    const r = await fetch(m.url)
    if (!r.ok) throw new Error('下载素材失败：HTTP ' + r.status)
    const blob = await r.blob()
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('读取素材失败'))
      reader.readAsDataURL(blob)
    })
    videoRefMode.value = 'refs'
    refFiles.value.push({ name: m.name, type: m.type, size: m.size, data, ossUrl: m.url, playing: false })
    selectMenu('generate')
    actionMsg.value = '已将素材加入 Ref 参考文件：' + m.name
  } catch (e) {
    materialsError.value = '无法将该素材转为 Ref（可能是 CDN 跨域限制）：' + e.message
  }
}

function onImageRefFiles(ev) {
  const files = Array.from(ev.target.files || [])
  files.forEach(file => {
    const reader = new FileReader()
    reader.onload = () => imageRefFiles.value.push({ name: file.name, data: String(reader.result || '') })
    reader.readAsDataURL(file)
  })
  ev.target.value = ''
}

async function generateImage() {
  imageError.value = ''
  if (!imagePrompt.value.trim()) { imageError.value = '请填写图片 Prompt 提示词'; return }
  if (!/^\d+x\d+$/.test(String(imageSize.value).trim())) { imageError.value = '画面尺寸格式应为 1216x1664（宽x高）'; return }
  imageSize.value = String(imageSize.value).trim()
  imageCount.value = Math.min(10, Math.max(1, Number(imageCount.value) || 1))
  const payload = {
    prompt: imagePrompt.value.trim(),
    size: imageSize.value,
    n: Number(imageCount.value),
    steps: Number(imageSteps.value),
    output_format: imageFormat.value,
    response_format: 'b64_json'
  }
  if (imageCfg.value !== '' && imageCfg.value !== null) payload.cfg = Number(imageCfg.value)
  if (imageSeed.value !== '' && imageSeed.value !== null) payload.seed = Number(imageSeed.value)
  if (imageCompression.value !== '' && imageCompression.value !== null) payload.output_compression = Math.min(100, Math.max(0, Number(imageCompression.value)))
  if (imageRefFiles.value.length) payload.refs = imageRefFiles.value.map(f => f.data)
  imageGenerating.value = true
  try {
    const d = await api('/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const items = d.data || d.images || []
    imageResults.value = items.map((item, i) => ({
      id: Date.now() + '-' + i,
      src: item.url || (item.b64_json ? 'data:image/' + imageFormat.value + ';base64,' + item.b64_json : ''),
      revisedPrompt: item.revised_prompt || ''
    })).filter(item => item.src)
    if (!imageResults.value.length) throw new Error('接口未返回图片数据：' + JSON.stringify(d).slice(0, 300))
    actionMsg.value = '图片生成完成：' + imageResults.value.length + ' 张'
  } catch (e) {
    imageError.value = e.message
  } finally {
    imageGenerating.value = false
  }
}

function readEditFiles(ev, target) {
  const files = Array.from(ev.target.files || [])
  files.forEach(file => {
    const reader = new FileReader()
    reader.onload = () => target.value.push({ name: file.name, file, data: String(reader.result || '') })
    reader.readAsDataURL(file)
  })
  ev.target.value = ''
}
function onEditImageFiles(ev) { readEditFiles(ev, editImageFiles) }
function onEditRefFiles(ev) { readEditFiles(ev, editRefFiles) }
function onEditMaskFile(ev) {
  const file = (ev.target.files || [])[0]
  ev.target.value = ''
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => { editMaskFile.value = { name: file.name, file, data: String(reader.result || '') } }
  reader.readAsDataURL(file)
}
async function editImage() {
  editError.value = ''
  if (!editPrompt.value.trim()) { editError.value = '请填写图片编辑 Prompt 提示词'; return }
  if (!editImageFiles.value.length && !editRefFiles.value.length) { editError.value = '请至少上传一张 image 待编辑图片（或 ref 参考图）'; return }
  if (!/^\d+x\d+$/.test(String(editSize.value).trim())) { editError.value = '画面尺寸格式应为 1216x1664（宽x高）'; return }
  editSize.value = String(editSize.value).trim()
  editCount.value = Math.min(10, Math.max(1, Number(editCount.value) || 1))
  const optionsParts = []
  if (editOptions.value.trim()) optionsParts.push(editOptions.value.trim())
  if (editDenoise.value !== '' && editDenoise.value !== null) optionsParts.push('denoise=' + Number(editDenoise.value))
  const options = optionsParts.join(',')
  editGenerating.value = true
  try {
    let d
    if (editMode.value === 'multipart') {
      const form = new FormData()
      editImageFiles.value.forEach(f => form.append(editImageFiles.value.length > 1 ? 'image[]' : 'image', f.file, f.name))
      editRefFiles.value.forEach(f => form.append(editRefFiles.value.length > 1 ? 'ref[]' : 'ref', f.file, f.name))
      if (editMaskFile.value) form.append('mask', editMaskFile.value.file, editMaskFile.value.name)
      form.append('prompt', editPrompt.value.trim())
      form.append('size', editSize.value)
      form.append('n', String(Number(editCount.value)))
      form.append('steps', String(Number(editSteps.value)))
      form.append('output_format', editFormat.value)
      form.append('response_format', 'b64_json')
      if (editModel.value.trim()) form.append('model', editModel.value.trim())
      if (editCfg.value !== '' && editCfg.value !== null) form.append('cfg', String(Number(editCfg.value)))
      if (editSeed.value !== '' && editSeed.value !== null) form.append('seed', String(Number(editSeed.value)))
      if (editCompression.value !== '' && editCompression.value !== null) form.append('output_compression', String(Math.min(100, Math.max(0, Number(editCompression.value)))))
      if (editMaskFile.value && editMaskInvert.value) form.append('mask_invert', 'true')
      if (editMaskGrow.value !== '' && editMaskGrow.value !== null) form.append('mask_grow', String(Math.min(256, Math.max(0, Number(editMaskGrow.value)))))
      if (editMaskFeather.value !== '' && editMaskFeather.value !== null) form.append('mask_feather', String(Math.min(256, Math.max(0, Number(editMaskFeather.value)))))
      if (options) form.append('options', options)
      d = await api('/v1/images/edits', { method: 'POST', body: form })
    } else {
      const payload = { prompt: editPrompt.value.trim(), size: editSize.value, n: Number(editCount.value), steps: Number(editSteps.value), output_format: editFormat.value, response_format: 'b64_json' }
      if (editImageFiles.value.length === 1) payload.image = editImageFiles.value[0].data
      else if (editImageFiles.value.length > 1) payload.images = editImageFiles.value.map(f => f.data)
      if (editRefFiles.value.length) payload.refs = editRefFiles.value.map(f => f.data)
      if (editMaskFile.value) payload.mask = editMaskFile.value.data
      if (editMaskFile.value && editMaskInvert.value) payload.mask_invert = true
      if (editMaskGrow.value !== '' && editMaskGrow.value !== null) payload.mask_grow = Math.min(256, Math.max(0, Number(editMaskGrow.value)))
      if (editMaskFeather.value !== '' && editMaskFeather.value !== null) payload.mask_feather = Math.min(256, Math.max(0, Number(editMaskFeather.value)))
      if (editModel.value.trim()) payload.model = editModel.value.trim()
      if (editCfg.value !== '' && editCfg.value !== null) payload.cfg = Number(editCfg.value)
      if (editSeed.value !== '' && editSeed.value !== null) payload.seed = Number(editSeed.value)
      if (editCompression.value !== '' && editCompression.value !== null) payload.output_compression = Math.min(100, Math.max(0, Number(editCompression.value)))
      if (options) payload.options = options
      d = await api('/v1/images/edits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    }
    const items = d.data || d.images || []
    editResults.value = items.map((item, i) => ({ id: Date.now() + '-' + i, src: item.url || (item.b64_json ? 'data:image/' + editFormat.value + ';base64,' + item.b64_json : ''), revisedPrompt: item.revised_prompt || '' })).filter(item => item.src)
    if (!editResults.value.length) throw new Error('接口未返回图片数据：' + JSON.stringify(d).slice(0, 300))
    actionMsg.value = '图片编辑完成：' + editResults.value.length + ' 张'
  } catch (e) {
    editError.value = e.message
  } finally {
    editGenerating.value = false
  }
}

async function uploadImageResultToOss(item) {
  if (!item || !item.src || item.uploading) return
  item.uploading = true
  item.ossError = ''
  try {
    const blob = await (await fetch(item.src)).blob()
    const ext = imageFormat.value === 'jpeg' ? 'jpg' : imageFormat.value
    const name = 'generated-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + item.id + '.' + ext
    const type = blob.type || ('image/' + imageFormat.value)
    const d = await api('/api/materials/upload?name=' + encodeURIComponent(name) + '&type=' + encodeURIComponent(type), { method: 'POST', body: blob })
    item.ossUrl = (d.data && d.data.url) || d.url || ''
    if (!item.ossUrl) throw new Error('OSS 上传未返回图片地址')
    actionMsg.value = '已上传生成图片到 OSS 素材库：' + name
  } catch (e) {
    item.ossError = e.message
  } finally {
    item.uploading = false
  }
}

async function copyImageOssUrl(item) {
  if (!item || !item.ossUrl) return
  try {
    await navigator.clipboard.writeText(item.ossUrl)
    actionMsg.value = '已复制 OSS 图片地址'
  } catch (e) {
    window.prompt('复制 OSS 图片地址', item.ossUrl)
  }
}

function materialKind(m) {
  const t = String(m.type || '')
  if (t.startsWith('image/')) return 'image'
  if (t.startsWith('video/')) return 'video'
  if (t.startsWith('audio/')) return 'audio'
  return 'other'
}

function formatMaterialDate(s) {
  return s ? new Date(s).toLocaleString('zh-CN', { hour12: false }) : '-'
}

const filteredMaterials = computed(() => {
  const q = materialQuery.value.trim().toLowerCase()
  return materials.value.filter(m => {
    if (materialType.value !== 'all' && materialKind(m) !== materialType.value) return false
    return !q || JSON.stringify(m).toLowerCase().includes(q)
  })
})

const filteredModels = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return models.value
  return models.value.filter(m => JSON.stringify(m).toLowerCase().includes(q))
})
const vramPct = computed(() => {
  if (!health.value || !health.value.vram_total_mb) return 0
  return Math.round((1 - health.value.vram_free_mb / health.value.vram_total_mb) * 100)
})
const loadedModel = computed(() => (models.value[0] && models.value[0].id) || '未探测到模型')
const detailJson = computed(() => JSON.stringify(detail.value || selected.value || {}, null, 2))
const healthJson = computed(() => JSON.stringify(health.value || {}, null, 2))
const jobJson = computed(() => JSON.stringify(jobDetail.value || {}, null, 2))
const jobDone = computed(() => ['completed', 'succeeded', 'success'].includes(String(jobStatus(jobDetail.value)).toLowerCase()))
const jobRunning = computed(() => ['in_progress', 'running', 'queued'].includes(String(jobStatus(jobDetail.value)).toLowerCase()))

function formatBytes(n) {
  if (!n && n !== 0) return '-'
  const u = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++ }
  return n.toFixed(i ? 2 : 0) + ' ' + u[i]
}
function formatMb(n) { return n == null ? '-' : (n / 1024).toFixed(1) + ' GB' }
function formatDate(sec) { return sec ? new Date(sec * 1000).toLocaleString('zh-CN', { hour12: false }) : '-' }
function capList(m) { return Object.entries(m.capabilities || {}).filter(pair => pair[1]).map(pair => pair[0]) }

onMounted(() => {
  refreshAll()
  timer = setInterval(() => {
    loadHealth()
    if (activeMenu.value === 'tasks') loadJobs()
    if (activeMenu.value === 'tasks' && selectedJob.value) openJob(selectedJob.value)
  }, 5000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class='layout'>
    <aside class='drawer' :class='{ collapsed }'>
      <div class='brand-row'>
        <div class='brand hide'>tela-ui</div>
        <span class='dot' :class='{ on: online, off: !online }' :title='online ? "服务器可正常访问" : "服务器不可访问"'></span>
        <button class='icon-btn hide' @click='collapsed = true' title='收起抽屉'>‹</button>
        <button v-if='collapsed' class='icon-btn' @click='collapsed = false' title='展开抽屉'>›</button>
      </div>
      <section class='server-status hide'>
        <div class='status-head'><span>{{ online ? '服务器正常' : '服务器离线' }}</span><small v-if='lastCheck'>{{ lastCheck }}</small></div>
        <template v-if='health'>
          <p class='model-id' :title='loadedModel'>{{ loadedModel }}</p>
          <dl>
            <div><dt>GPU</dt><dd>{{ health.gpu || '-' }}</dd></div>
            <div><dt>模型驻留</dt><dd>{{ health.vram_loaded ? '已加载到显存' : '未驻留显存' }}</dd></div>
            <div><dt>就绪</dt><dd>{{ health.ready ? 'ready' : 'not ready' }}</dd></div>
            <div><dt>队列 / 进行中</dt><dd>{{ health.jobs_queued }} / {{ health.jobs_in_progress }}</dd></div>
            <div><dt>版本 / 渲染</dt><dd>v{{ health.version }} · {{ health.renders }}</dd></div>
          </dl>
          <div class='vram-label'><span>显存占用 {{ vramPct }}%</span><span>空闲 {{ formatMb(health.vram_free_mb) }} / {{ formatMb(health.vram_total_mb) }}</span></div>
          <div class='vram-bar'><i :style='{ width: vramPct + "%" }'></i></div>
        </template>
        <p v-else class='muted'>{{ healthError || '正在连接 http://127.0.0.1:8765 …' }}</p>
      </section>
      <nav class='menu'>
        <button v-for='item in menus' :key='item.key' :class='{ active: activeMenu === item.key }' @click='selectMenu(item.key)'>
          <span class='menu-icon'>{{ item.icon }}</span><span class='hide'>{{ item.label }}</span>
        </button>
      </nav>
      <div class='drawer-foot hide'>tela · http://127.0.0.1:8765</div>
    </aside>

    <main class='main'>
      <p v-if='actionMsg' class='notice'>{{ actionMsg }}</p>

      <template v-if='activeMenu === "models"'>
        <header class='page-head'>
          <div><h1>模型查询</h1><p>活动模型目录中的 .safetensors 检查点、能力与放大模型信息，以及 refmods 参考模块包。</p><div class='endpoints'><code>GET /v1/models</code><code>GET /v1/models/{id}</code><code>GET /v1/refmods</code></div></div>
          <button class='primary' :disabled='loading' @click='refreshAll'>{{ loading ? '刷新中…' : '刷新' }}</button>
        </header>
        <div class='tabs'>
          <button :class='{ active: tab === "models" }' @click='tab = "models"'>模型列表 <b>{{ models.length }}</b></button>
          <button :class='{ active: tab === "refmods" }' @click='tab = "refmods"'>参考模块 refmods <b>{{ refmods.length }}</b></button>
          <input v-if='tab === "models"' v-model='query' placeholder='搜索模型 id / family / format / 能力…' />
        </div>
        <div v-if='error' class='error'>查询失败：{{ error }} <button @click='refreshAll'>重试</button></div>
        <div v-else-if='loading && !models.length' class='empty'>正在查询模型…</div>
        <section v-else-if='tab === "models"' class='cards'>
          <article v-for='m in filteredModels' :key='m.id' class='card' @click='openDetail(m)'>
            <div class='card-top'><h2 :title='m.id'>{{ m.id }}</h2><span class='badge'>{{ m.format || '-' }}</span></div>
            <dl class='meta'>
              <div><dt>family</dt><dd>{{ m.family || '-' }}</dd></div><div><dt>大小</dt><dd>{{ formatBytes(m.bytes) }}</dd></div>
              <div><dt>default_fps</dt><dd>{{ m.default_fps ?? '-' }}</dd></div><div><dt>upscaler</dt><dd>{{ m.upscaler ? '是' : '否' }}</dd></div>
              <div><dt>source</dt><dd>{{ m.source || '-' }}</dd></div><div><dt>owned_by</dt><dd>{{ m.owned_by || '-' }}</dd></div>
            </dl>
            <div class='tags'><span v-for='c in capList(m)' :key='c'>{{ c }}</span><span v-if='!capList(m).length' class='muted'>无能力标记</span></div>
            <footer>created {{ formatDate(m.created) }} · 点击查看详情 →</footer>
          </article>
          <div v-if='!filteredModels.length' class='empty'>没有匹配的模型。</div>
        </section>
        <section v-else class='cards'>
          <article v-for='r in refmods' :key='r.id || r.name' class='card'><div class='card-top'><h2>{{ r.id || r.name || 'refmod' }}</h2><span class='badge'>refmod</span></div><pre>{{ JSON.stringify(r, null, 2) }}</pre></article>
          <div v-if='!refmods.length' class='empty'>暂无参考模块包（refmods/*.safetensors 为空）。</div>
        </section>
      </template>

      <template v-else-if='activeMenu === "generate"'>
        <header class='page-head'><div><h1>视频生成</h1><p>提交异步视频任务，提交后自动跳转到任务管理查看进度。</p><div class='endpoints'><code>POST /v1/videos</code></div></div></header>
        <section class='panel'>
          <div class='field'><span>Prompt 提示词 * <small class='muted'>输入 @ 可引用 Ref 参考文件 / 素材库资源，↑↓ 选择，Enter 确认</small></span><div style='position:relative'><textarea ref='promptTextarea' v-model='prompt' rows='5' placeholder='A red panda walks through a bamboo forest, cinematic light（输入 @ 引用资源）' @input='updateMention' @click='updateMention' @keyup='updateMention' @keydown='onPromptKeydown' @blur='mentionOpen = false'></textarea><div v-if='mentionOpen' style='position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:30;background:#fff;border:1px solid #dbe3ee;border-radius:12px;box-shadow:0 16px 40px rgba(15,23,42,.16);overflow:hidden;max-height:320px;overflow-y:auto'><button v-for='(r, i) in filteredMentionResources' :key='r.id' type='button' :style="{ display:'flex', alignItems:'center', gap:'10px', width:'100%', padding:'9px 12px', border:'0', textAlign:'left', cursor:'pointer', background:i === mentionIndex ? '#eff6ff' : '#fff' }" @mouseenter='mentionIndex = i' @mousedown.prevent='selectMention(r)'><img v-if='r.thumb' :src='r.thumb' :alt='r.label' style='width:38px;height:38px;object-fit:cover;border-radius:8px;background:#f1f5f9;flex:0 0 auto' /><span v-else style='width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#eff6ff;color:#2563eb;font-size:19px;flex:0 0 auto'>{{ r.kind === 'video' ? '▶' : r.kind === 'audio' ? '♪' : r.kind === 'image' ? '▣' : '▦' }}</span><span style='min-width:0;flex:1'><span style='display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#0f172a;font-size:14px'>@{{ r.label }}</span><small style='color:#64748b'>{{ r.detail }} · {{ r.kind }}</small></span></button><div v-if='!filteredMentionResources.length' style='padding:14px;color:#64748b;font-size:14px'>暂无匹配资源。请先在下方上传 Ref 参考文件，或到素材库添加素材后再输入 @ 引用。</div></div></div><div v-if='mentionedResources.length' style='display:flex;flex-wrap:wrap;gap:8px;margin-top:2px'><span v-for='r in mentionedResources' :key='r.id' style='display:inline-flex;align-items:center;gap:7px;max-width:100%;padding:5px 8px 5px 5px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;border-radius:99px;font-size:13px'><img v-if='r.thumb' :src='r.thumb' :alt='r.label' style='width:24px;height:24px;object-fit:cover;border-radius:50%;background:#fff' /><span v-else>{{ r.kind === 'video' ? '▶' : r.kind === 'audio' ? '♪' : r.kind === 'image' ? '▣' : '▦' }}</span><span style='white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>@{{ r.label }}</span><button type='button' title='移除引用' style='border:0;background:transparent;color:#2563eb;cursor:pointer;padding:0 2px;font-size:15px;line-height:1' @click='removeMention(r)'>×</button></span></div></div>
          <label class='field'><span>Negative prompt 负面提示词（可选）</span><input v-model='promptNeg' placeholder='可选' /></label>
          <div class='grid3'>
            <label class='field'><span>画面尺寸（可下拉选择或手输，如 544x960 或 0.92mp）</span><input v-model='size' list='video-size-options' placeholder='544x960' /><datalist id='video-size-options'><option value='544x960' label='竖屏 544x960'></option><option value='960x544' label='横屏 960x544'></option><option value='736x736' label='方形 736x736'></option><option value='736x1312' label='竖屏 736x1312'></option><option value='1312x736' label='横屏 1312x736'></option><option value='0.92mp' label='0.92mp'></option></datalist></label>
            <label class='field'><span>时长 seconds（秒，可自定义；填写 frames 时以 frames 为准）</span><input v-model.number='seconds' type='number' min='0.1' step='0.1' list='video-seconds-options' placeholder='例如 5' /><datalist id='video-seconds-options'><option value='3' label='3 秒'></option><option value='5' label='5 秒'></option><option value='8' label='8 秒'></option><option value='10' label='10 秒'></option><option value='15' label='15 秒'></option></datalist></label>
            <label class='field'><span>质量 steps（步数，可自定义）</span><input v-model.number='steps' type='number' min='1' step='1' list='video-steps-options' placeholder='例如 20' /><datalist id='video-steps-options'><option value='12' label='快速 12'></option><option value='20' label='标准 20'></option><option value='30' label='精细 30'></option></datalist></label>
          </div>
          <label class='field'><span>Seed 随机种子（可选，留空随机）</span><input v-model='seed' type='number' placeholder='例如 42' /></label>
          <div class='row' style='align-items:center;gap:8px;flex-wrap:wrap'><span>参考模式（互斥）：</span><button class='secondary' type='button' :style="videoRefMode === 'refs' ? 'border-color:#2563eb;color:#2563eb;font-weight:700' : ''" @click="setVideoRefMode('refs')">普通引用 refs</button><button class='secondary' type='button' :style="videoRefMode === 'frames' ? 'border-color:#2563eb;color:#2563eb;font-weight:700' : ''" @click="setVideoRefMode('frames')">首尾帧 first/last_frame</button><label style='display:flex;align-items:center;gap:6px;font-size:14px'><input type='checkbox' v-model='videoUploadOss' />提交前上传文件到 OSS 素材库</label><span class='muted'>本地文件以 multipart/form-data 提交到 /v1/videos；客户端校验：图片无明确固定张数上限、视频最多 16、独立音频最多 16、默认请求体最多 256 MiB</span></div>
          <div class='row'><button class='secondary' type='button' @click='showVideoAdvanced = !showVideoAdvanced'>{{ showVideoAdvanced ? '收起高级参数' : '展开高级参数（serve.md 自定义参数）' }}</button></div>
          <template v-if='showVideoAdvanced'>
            <p class='muted'>以下均为可选，留空使用服务端默认值。frames 填写后将替代 seconds；options 每行一个 key=value；shots/pins/自定义 JSON 需为合法 JSON。</p>
            <div class='grid3'>
              <label class='field'><span>model 模型（可选）</span><input v-model='videoModel' placeholder='留空使用默认模型' /></label>
              <label class='field'><span>cfg（可选）</span><input v-model='videoCfg' type='number' step='0.1' placeholder='留空默认' /></label>
              <label class='field'><span>frames 帧数（可选，替代 seconds）</span><input v-model='videoFrames' type='number' step='1' placeholder='例如 73' /></label>
            </div>
            <div class='grid3'>
              <label class='field'><span>sampler 采样器（可选）</span><input v-model='videoSampler' placeholder='留空默认' /></label>
              <label class='field'><span>audio 音频（可选）</span><select v-model='videoAudio'><option value=''>默认（不指定）</option><option value='generate'>generate（生成音频）</option><option value='none'>none（无音频）</option><option value='forced'>forced（强制音频）</option></select></label>
              <label class='field'><span>preview 预览（可选）</span><input v-model='videoPreview' placeholder='true / false / auto / linear / vae' /></label>
            </div>
            <div class='grid3'>
              <label class='field'><span>crf（0~51，可选）</span><input v-model='videoCrf' type='number' min='0' max='51' step='1' placeholder='留空默认' /></label>
              <label class='field'><span>pix_fmt（可选）</span><select v-model='videoPixFmt'><option value=''>留空默认</option><option value='yuv420p'>yuv420p</option><option value='yuv444p'>yuv444p</option></select></label>
              <label class='field'><span>video_codec（可选）</span><input v-model='videoCodec' placeholder='留空默认' /></label>
            </div>
            <div class='grid3'>
              <label class='field'><span>video_preset（可选）</span><input v-model='videoPreset' placeholder='留空默认' /></label>
              <label class='field'><span>window_frames（可选）</span><input v-model='videoWindowFrames' type='number' step='1' placeholder='留空默认' /></label>
              <label class='field'><span>window_overlap（可选）</span><input v-model='videoWindowOverlap' type='number' step='1' placeholder='留空默认' /></label>
            </div>
            <div class='grid3'>
              <label class='field'><span>window_blend（可选）</span><input v-model='videoWindowBlend' type='number' step='0.01' placeholder='留空默认' /></label>
              <label class='field'><span>window_rope（可选）</span><input v-model='videoWindowRope' placeholder='数字或字符串' /></label>
              <label class='field'><span>keyframe_until（可选）</span><input v-model='videoKeyframeUntil' type='number' step='0.1' placeholder='留空默认' /></label>
            </div>
            <div v-if="videoRefMode === 'frames'" class='grid3'>
              <div class='field'><span>first_frame 首帧（可选，上传图片）</span><input type='file' accept='image/*' @change="onFrameFile($event, 'first')" /><div v-if='videoFirstFrame' style='display:flex;align-items:center;gap:8px;margin-top:6px'><img v-if='videoFirstFrame.startsWith("data:image")' :src='videoFirstFrame' alt='first_frame' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9' /><span :title='videoFirstFrameName' style='font-size:12px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ videoFirstFrameName || '已设置首帧' }}</span><button class='link-btn' type='button' @click="clearFrame('first')">移除</button></div><input v-model='videoFirstFrame' placeholder='或粘贴 data URI/路径' style='margin-top:6px' /></div>
              <div class='field'><span>last_frame 尾帧（可选，上传图片）</span><input type='file' accept='image/*' @change="onFrameFile($event, 'last')" /><div v-if='videoLastFrame' style='display:flex;align-items:center;gap:8px;margin-top:6px'><img v-if='videoLastFrame.startsWith("data:image")' :src='videoLastFrame' alt='last_frame' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9' /><span :title='videoLastFrameName' style='font-size:12px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ videoLastFrameName || '已设置尾帧' }}</span><button class='link-btn' type='button' @click="clearFrame('last')">移除</button></div><input v-model='videoLastFrame' placeholder='或粘贴 data URI/路径' style='margin-top:6px' /></div>
            </div>
            <label class='field'><span>options 附加选项（可选，每行一个 key=value，如 lora=none）</span><textarea v-model='videoOptions' rows='3' placeholder='lora=none'></textarea></label>
            <label class='field'><span>shots 分镜（可选，JSON 数组）</span><textarea v-model='videoShots' rows='3' placeholder='[{&quot;prompt&quot;:&quot;...&quot;}]'></textarea></label>
            <label class='field'><span>pins（可选，JSON）</span><textarea v-model='videoPins' rows='3' placeholder='可选 JSON'></textarea></label>
            <label class='field'><span>自定义 JSON 参数（可选，对象，将合并覆盖到请求体，如 remake/mask 等）</span><textarea v-model='videoCustomJson' rows='4' placeholder='{&quot;remake&quot;: true}'></textarea></label>
          </template>
          <label v-if="videoRefMode === 'refs'" class='field'><span>Ref 参考图/视频/音频文件（multipart 文件上传提交，可选同步 OSS）</span><input type='file' accept='image/*,video/*,audio/*' multiple @change='onRefFiles' /></label>
          <div v-if="videoRefMode === 'refs' && refFiles.length" style='display:flex;flex-wrap:wrap;gap:10px'>
            <article v-for='(f, i) in refFiles' :key='i' style='width:160px;padding:8px;border:1px solid #dbe3ee;border-radius:12px;background:#fff;text-align:center;box-shadow:0 2px 8px rgba(15,23,42,.05)'>
              <img v-if="refKind(f) === 'image'" :src='f.data' :alt='f.name' style='width:100%;height:96px;object-fit:cover;border-radius:8px;background:#f1f5f9;display:block' />
              <video v-else-if="refKind(f) === 'video'" :src='f.data' muted preload='metadata' style='width:100%;height:96px;object-fit:cover;border-radius:8px;background:#000;display:block'></video>
              <div v-else-if="refKind(f) === 'audio'" style='height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:8px;background:#eff6ff;color:#2563eb'>
                <span style='font-size:34px;line-height:1'>♪</span>
                <audio data-ref-audio :src='f.data' preload='metadata' @play='f.playing = true' @pause='f.playing = false' @ended='f.playing = false'></audio>
                <button class='secondary' type='button' style='padding:6px 14px' @click='toggleRefAudio($event, f)'>{{ f.playing ? '暂停' : '播放' }}</button>
              </div>
              <div v-else style='height:96px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#f1f5f9;color:#64748b;font-size:34px'>▦</div>
              <div :title='f.name' style='margin-top:7px;font-size:12px;line-height:1.3;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ f.name }}</div>
              <div style='font-size:11px;color:#94a3b8'>{{ refKind(f) }}<span v-if='f.size'> · {{ formatBytes(f.size) }}</span><a v-if='f.ossUrl' :href='f.ossUrl' target='_blank' rel='noreferrer' style='margin-left:6px'>OSS</a></div>
              <button class='link-btn' type='button' style='font-size:11px;padding:2px 0 0' @click='refFiles.splice(i, 1)'>移除</button>
            </article>
          </div>
          <p v-if='submitError' class='error'>{{ submitError }}</p>
          <pre v-if='submitResult'>{{ JSON.stringify(submitResult, null, 2) }}</pre>
          <button class='primary' :disabled='submitting' @click='submitVideo'>{{ submitting ? '提交中…' : '提交生成（异步）' }}</button>
        </section>
      </template>

      <template v-else-if='activeMenu === "image"'>
        <header class='page-head'><div><h1>图片生成</h1><p>同步生成图片，可选上传参考图以 data URI 形式提交。</p><div class='endpoints'><code>POST /v1/images/generations</code></div></div></header>
        <section class='panel'>
          <label class='field'><span>Prompt 提示词 *</span><textarea v-model='imagePrompt' rows='5' placeholder='A cinematic portrait, soft window light'></textarea></label>
          <div class='grid3'>
            <label class='field'><span>画面尺寸（可下拉选择或手输，如 1216x1664）</span><input v-model='imageSize' list='image-size-options' placeholder='1216x1664' pattern='[0-9]+x[0-9]+' /><datalist id='image-size-options'><option value='1024x1024' label='方形 1024x1024'></option><option value='1216x1664' label='竖屏 1216x1664'></option><option value='1664x1216' label='横屏 1664x1216'></option><option value='544x960' label='竖屏 544x960'></option><option value='960x544' label='横屏 960x544'></option></datalist></label>
            <label class='field'><span>生成数量</span><select v-model.number='imageCount'><option v-for='n in 10' :key='n' :value='n'>{{ n }} 张</option></select></label>
            <label class='field'><span>质量（步数）</span><select v-model.number='imageSteps'><option :value='12'>快速 12</option><option :value='20'>标准 20</option><option :value='30'>精细 30</option></select></label>
          </div>
          <div class='grid3'>
            <label class='field'><span>CFG（可选，越高越贴合提示词，过高易失真）</span><input v-model='imageCfg' type='number' step='0.1' placeholder='留空使用默认值' /></label>
            <label class='field'><span>Seed 随机种子（可选）</span><input v-model='imageSeed' type='number' placeholder='留空随机' /></label>
            <label class='field'><span>输出格式</span><select v-model='imageFormat'><option value='png'>PNG</option><option value='jpeg'>JPEG</option><option value='webp'>WebP</option></select></label>
            <label class='field'><span>output_compression 压缩率（可选，0~100）</span><input v-model='imageCompression' type='number' min='0' max='100' step='1' placeholder='留空使用默认值' /></label>
          </div>
          <label class='field'><span>Ref 参考图片（可选，可多选）</span><input type='file' accept='image/*' multiple @change='onImageRefFiles' /></label>
          <div v-if='imageRefFiles.length' style='display:flex;flex-wrap:wrap;gap:8px'>
            <article v-for='(f, i) in imageRefFiles' :key='i' style='width:92px;padding:6px;border:1px solid #dbe3ee;border-radius:10px;background:#fff;text-align:center;box-shadow:0 2px 8px rgba(15,23,42,.05)'>
              <img :src='f.data' :alt='f.name' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9;display:block;margin:0 auto 5px' />
              <div :title='f.name' style='font-size:11px;line-height:1.25;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ f.name }}</div>
              <button class='link-btn' style='font-size:11px;padding:2px 0 0' @click='imageRefFiles.splice(i, 1)'>移除</button>
            </article>
          </div>
          <p v-if='imageError' class='error'>{{ imageError }}</p>
          <button class='primary' :disabled='imageGenerating' @click='generateImage'>{{ imageGenerating ? '生成中…' : '生成图片' }}</button>
        </section>
        <section v-if='imageResults.length' class='cards' style='margin-top:18px'>
          <article v-for='item in imageResults' :key='item.id' class='card'>
            <img :src='item.src' alt='generated image' style='width:100%;max-height:560px;object-fit:contain;border-radius:12px;background:#f1f5f9' />
            <p v-if='item.revisedPrompt' class='muted'>{{ item.revisedPrompt }}</p>
            <div class='row'><a class='secondary link' :href='item.src' :download='"generated." + imageFormat'>下载图片</a><a class='secondary link' :href='item.src' target='_blank' rel='noreferrer'>打开原图</a><button class='secondary' :disabled='item.uploading || item.ossUrl' @click='uploadImageResultToOss(item)'>{{ item.uploading ? '上传 OSS 中…' : (item.ossUrl ? '已上传 OSS' : '上传到 OSS 素材库') }}</button><button v-if='item.ossUrl' class='secondary' @click='copyImageOssUrl(item)'>复制 OSS 地址</button><a v-if='item.ossUrl' class='secondary link' :href='item.ossUrl' target='_blank' rel='noreferrer'>打开 OSS 图片</a></div>
            <p v-if='item.ossUrl' class='muted' style='word-break:break-all'>OSS：{{ item.ossUrl }}</p>
            <p v-if='item.ossError' class='error'>OSS 上传失败：{{ item.ossError }}</p>
          </article>
        </section>
      </template>

      <template v-else-if='activeMenu === "image-edit"'>
        <header class='page-head'><div><h1>图片编辑</h1><p>上传待编辑图片（image）与可选参考图（ref）、蒙版（mask），同步编辑生成图片。支持 multipart/form-data 文件上传与 JSON data URI 两种提交方式。</p><div class='endpoints'><code>POST /v1/images/edits</code></div></div></header>
        <section class='panel'>
          <label class='field'><span>Prompt 编辑提示词 *</span><textarea v-model='editPrompt' rows='5' placeholder='把背景换成海边日落，保持人物不变'></textarea></label>
          <div class='grid3'>
            <label class='field'><span>画面尺寸（可下拉选择或手输，如 1216x1664）</span><input v-model='editSize' list='edit-size-options' placeholder='1216x1664' pattern='[0-9]+x[0-9]+' /><datalist id='edit-size-options'><option value='1024x1024' label='方形 1024x1024'></option><option value='1216x1664' label='竖屏 1216x1664'></option><option value='1664x1216' label='横屏 1664x1216'></option><option value='544x960' label='竖屏 544x960'></option><option value='960x544' label='横屏 960x544'></option></datalist></label>
            <label class='field'><span>生成数量</span><select v-model.number='editCount'><option v-for='n in 10' :key='n' :value='n'>{{ n }} 张</option></select></label>
            <label class='field'><span>质量（步数）</span><select v-model.number='editSteps'><option :value='12'>快速 12</option><option :value='20'>标准 20</option><option :value='30'>精细 30</option></select></label>
          </div>
          <div class='grid3'>
            <label class='field'><span>提交方式</span><select v-model='editMode'><option value='multipart'>multipart/form-data 文件上传</option><option value='json'>JSON（data URI）</option></select></label>
            <label class='field'><span>Model 模型（可选，留空使用默认）</span><input v-model='editModel' placeholder='留空使用默认模型' /></label>
            <label class='field'><span>输出格式</span><select v-model='editFormat'><option value='png'>PNG</option><option value='jpeg'>JPEG</option><option value='webp'>WebP</option></select></label>
          </div>
          <div class='grid3'>
            <label class='field'><span>CFG（可选，越高越贴合提示词，过高易失真）</span><input v-model='editCfg' type='number' step='0.1' placeholder='留空使用默认值' /></label>
            <label class='field'><span>Seed 随机种子（可选）</span><input v-model='editSeed' type='number' placeholder='留空随机' /></label>
            <label class='field'><span>output_compression 压缩率（可选，0~100）</span><input v-model='editCompression' type='number' min='0' max='100' step='1' placeholder='留空使用默认值' /></label>
          </div>
          <label class='field'><span>Image 待编辑图片 *（可多选，多张时以 image[] / images 提交）</span><input type='file' accept='image/*' multiple @change='onEditImageFiles' /></label>
          <div v-if='editImageFiles.length' style='display:flex;flex-wrap:wrap;gap:8px'>
            <article v-for='(f, i) in editImageFiles' :key='i' style='width:92px;padding:6px;border:1px solid #dbe3ee;border-radius:10px;background:#fff;text-align:center;box-shadow:0 2px 8px rgba(15,23,42,.05)'>
              <img :src='f.data' :alt='f.name' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9;display:block;margin:0 auto 5px' />
              <div :title='f.name' style='font-size:11px;line-height:1.25;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ f.name }}</div>
              <button class='link-btn' style='font-size:11px;padding:2px 0 0' @click='editImageFiles.splice(i, 1)'>移除</button>
            </article>
          </div>
          <label class='field'><span>Ref 参考图片（可选，可多选）</span><input type='file' accept='image/*' multiple @change='onEditRefFiles' /></label>
          <div v-if='editRefFiles.length' style='display:flex;flex-wrap:wrap;gap:8px'>
            <article v-for='(f, i) in editRefFiles' :key='i' style='width:92px;padding:6px;border:1px solid #dbe3ee;border-radius:10px;background:#fff;text-align:center;box-shadow:0 2px 8px rgba(15,23,42,.05)'>
              <img :src='f.data' :alt='f.name' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9;display:block;margin:0 auto 5px' />
              <div :title='f.name' style='font-size:11px;line-height:1.25;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ f.name }}</div>
              <button class='link-btn' style='font-size:11px;padding:2px 0 0' @click='editRefFiles.splice(i, 1)'>移除</button>
            </article>
          </div>
          <label class='field'><span>Mask 蒙版图片（可选，白色区域为编辑区域）</span><input type='file' accept='image/*' @change='onEditMaskFile' /></label>
          <div v-if='editMaskFile' style='display:flex;flex-wrap:wrap;gap:8px'>
            <article style='width:92px;padding:6px;border:1px solid #dbe3ee;border-radius:10px;background:#fff;text-align:center;box-shadow:0 2px 8px rgba(15,23,42,.05)'>
              <img :src='editMaskFile.data' :alt='editMaskFile.name' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9;display:block;margin:0 auto 5px' />
              <div :title='editMaskFile.name' style='font-size:11px;line-height:1.25;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ editMaskFile.name }}</div>
              <button class='link-btn' style='font-size:11px;padding:2px 0 0' @click='editMaskFile = null'>移除</button>
            </article>
          </div>
          <div class='grid3'>
            <label class='field'><span>mask_invert 反转蒙版</span><select v-model='editMaskInvert'><option :value='false'>否</option><option :value='true'>是</option></select></label>
            <label class='field'><span>mask_grow 蒙版扩张（可选，0~256）</span><input v-model='editMaskGrow' type='number' min='0' max='256' step='1' placeholder='留空使用默认值' /></label>
            <label class='field'><span>mask_feather 蒙版羽化（可选，0~256）</span><input v-model='editMaskFeather' type='number' min='0' max='256' step='1' placeholder='留空使用默认值' /></label>
          </div>
          <div class='grid3'>
            <label class='field'><span>denoise 去噪强度（可选，0~1，越高改动越大）</span><input v-model='editDenoise' type='number' min='0' max='1' step='0.05' placeholder='留空使用默认值' /></label>
            <label class='field'><span>options 附加选项（可选，如 key=value,key2=value2）</span><input v-model='editOptions' placeholder='可选' /></label>
          </div>
          <p v-if='editError' class='error'>{{ editError }}</p>
          <button class='primary' :disabled='editGenerating' @click='editImage'>{{ editGenerating ? '编辑中…' : '编辑图片' }}</button>
        </section>
        <section v-if='editResults.length' class='cards' style='margin-top:18px'>
          <article v-for='item in editResults' :key='item.id' class='card'>
            <img :src='item.src' alt='edited image' style='width:100%;max-height:560px;object-fit:contain;border-radius:12px;background:#f1f5f9' />
            <p v-if='item.revisedPrompt' class='muted'>{{ item.revisedPrompt }}</p>
            <div class='row'><a class='secondary link' :href='item.src' :download='"edited." + editFormat'>下载图片</a><a class='secondary link' :href='item.src' target='_blank' rel='noreferrer'>打开原图</a><button class='secondary' :disabled='item.uploading || item.ossUrl' @click='uploadImageResultToOss(item)'>{{ item.uploading ? '上传 OSS 中…' : (item.ossUrl ? '已上传 OSS' : '上传到 OSS 素材库') }}</button><button v-if='item.ossUrl' class='secondary' @click='copyImageOssUrl(item)'>复制 OSS 地址</button><a v-if='item.ossUrl' class='secondary link' :href='item.ossUrl' target='_blank' rel='noreferrer'>打开 OSS 图片</a></div>
            <p v-if='item.ossUrl' class='muted' style='word-break:break-all'>OSS：{{ item.ossUrl }}</p>
            <p v-if='item.ossError' class='error'>OSS 上传失败：{{ item.ossError }}</p>
          </article>
        </section>
      </template>

      <template v-else-if='activeMenu === "materials"'>
        <header class='page-head'><div><h1>素材库</h1><p>OSS 素材管理：上传、预览、复制 CDN 地址、用作 Ref 参考文件或删除。密钥只保存在 Vite 服务端 .env 中，不进入浏览器。</p><div class='endpoints'><code>GET /api/materials</code><code>POST /api/materials/upload</code><code>DELETE /api/materials</code></div></div><button class='primary' :disabled='materialsLoading' @click='loadMaterials'>{{ materialsLoading ? '刷新中…' : '刷新' }}</button></header>
        <section class='panel'>
          <p v-if='materialConfig' class='muted'>Bucket：{{ materialConfig.bucket || '-' }} · 前缀：{{ materialConfig.prefix || '-' }} · CDN：{{ materialConfig.cdn || '-' }}<span v-if='materialConfig.missing && materialConfig.missing.length'> · 缺少配置：{{ materialConfig.missing.join(', ') }}</span></p>
          <label class='field'><span>上传素材到 OSS（图片 / 视频 / 音频，可多选）</span><input type='file' accept='image/*,video/*,audio/*' multiple :disabled='materialUploading' @change='uploadMaterials' /></label>
          <p v-if='materialUploading' class='muted'>上传中…</p>
          <p v-if='materialsError' class='error'>{{ materialsError }}</p>
          <div class='tabs'>
            <button :class='{ active: materialType === "all" }' @click='materialType = "all"'>全部 <b>{{ materials.length }}</b></button>
            <button :class='{ active: materialType === "image" }' @click='materialType = "image"'>图片</button>
            <button :class='{ active: materialType === "video" }' @click='materialType = "video"'>视频</button>
            <button :class='{ active: materialType === "audio" }' @click='materialType = "audio"'>音频</button>
            <button :class='{ active: materialType === "other" }' @click='materialType = "other"'>其他</button>
            <input v-model='materialQuery' placeholder='搜索文件名 / key / 类型…' />
          </div>
        </section>
        <div v-if='materialsLoading && !materials.length' class='empty' style='margin-top:18px'>正在加载素材库…</div>
        <section v-else class='cards' style='margin-top:18px'>
          <article v-for='m in filteredMaterials' :key='m.key' class='card'>
            <img v-if='materialKind(m) === "image"' :src='m.url' :alt='m.name' loading='lazy' style='width:100%;height:190px;object-fit:cover;border-radius:12px;background:#f1f5f9' />
            <video v-else-if='materialKind(m) === "video"' :src='m.url' controls preload='metadata' style='width:100%;height:190px;object-fit:cover;border-radius:12px;background:#000'></video>
            <audio v-else-if='materialKind(m) === "audio"' :src='m.url' controls style='width:100%'></audio>
            <div v-else class='empty'>{{ m.type || '未知类型' }}</div>
            <div class='card-top' style='margin-top:14px'><h2 :title='m.key'>{{ m.name }}</h2><span class='badge'>{{ materialKind(m) }}</span></div>
            <dl class='meta'>
              <div><dt>大小</dt><dd>{{ formatBytes(m.size) }}</dd></div>
              <div><dt>类型</dt><dd>{{ m.type || '-' }}</dd></div>
              <div><dt>更新时间</dt><dd>{{ formatMaterialDate(m.lastModified) }}</dd></div>
              <div><dt>Key</dt><dd style='word-break:break-all'>{{ m.key }}</dd></div>
            </dl>
            <div class='row'>
              <button class='secondary' @click='useMaterialAsRef(m)'>用作 Ref</button>
              <button class='secondary' @click='copyMaterialUrl(m)'>复制地址</button>
              <a class='secondary link' :href='m.url' target='_blank' rel='noreferrer'>打开</a>
              <button class='danger' @click='deleteMaterial(m)'>删除</button>
            </div>
          </article>
          <div v-if='!filteredMaterials.length' class='empty'>暂无匹配素材。上传文件后会显示在这里。</div>
        </section>
      </template>

      <template v-else-if='activeMenu === "tasks"'>
        <header class='page-head'><div><h1>任务管理</h1><p>视频任务列表、进度、预览、下载与删除。每 5 秒自动刷新。</p><div class='endpoints'><code>GET /v1/videos</code><code>GET /v1/videos/{id}</code><code>DELETE /v1/videos/{id}</code><code>POST /v1/videos/{id}/remix</code></div></div><button class='primary' :disabled='jobsLoading' @click='loadJobs'>{{ jobsLoading ? '刷新中…' : '刷新' }}</button></header>
        <p v-if='jobsError' class='error'>{{ jobsError }}</p>
        <p v-if='jobError' class='error'>{{ jobError }}</p>
        <div class='task-layout'>
          <section class='cards one-col'>
            <article v-for='j in jobs' :key='jobId(j)' class='card' :class='{ selected: selectedJob === jobId(j) }' @click='openJob(jobId(j))'>
              <div class='card-top'><h2>{{ jobId(j) }}</h2><span class='badge'>{{ jobStatus(j) }}</span></div>
              <p class='muted'>{{ j.prompt || '' }}</p>
              <p v-if='j.progress !== undefined' class='muted'>progress {{ j.progress }}%</p>
            </article>
            <div v-if='!jobs.length && !jobsLoading' class='empty'>暂无任务。先到“视频生成”提交一个任务。</div>
          </section>
          <section class='panel'>
            <template v-if='selectedJob'>
              <div class='card-top'><h2>{{ selectedJob }}</h2><span class='badge'>{{ jobStatus(jobDetail) }}</span></div>
              <video v-if='jobDone' class='job-video' controls playsinline :src='"/v1/videos/" + encodeURIComponent(selectedJob) + "/content"'></video>
              <img v-else-if='jobRunning' class='job-video' alt='preview' :src='"/v1/videos/" + encodeURIComponent(selectedJob) + "/preview?t=" + Date.now()' />
              <div class='row'>
                <button class='secondary' @click='openJob(selectedJob)'>刷新详情</button>
                <a v-if='jobDone' class='secondary link' :href='"/v1/videos/" + encodeURIComponent(selectedJob) + "/content"' download>下载 MP4</a>
                <button class='danger' @click='deleteJob(selectedJob)'>删除任务</button>
              </div>
              <div v-if='jobDone' style='display:grid;gap:12px;border-top:1px solid #dbe3ee;padding-top:16px;margin-top:12px'>
                <div><h2>Remix 重新生成</h2><p class='muted'>基于当前已完成视频提交新任务，服务端会附加源 MP4 并设置 remixed_from_video_id。留空的可选参数使用服务端或源任务默认值。</p><div class='endpoints'><code>POST /v1/videos/{id}/remix</code></div></div>
                <label class='field'><span>Remix Prompt 提示词 *</span><textarea v-model='remixPrompt' rows='4' placeholder='描述希望如何修改这段视频'></textarea></label>
                <div class='grid3'>
                  <label class='field'><span>画面尺寸 size（可选）</span><input v-model='remixSize' placeholder='例如 736x1280 或 0.92mp' /></label>
                  <label class='field'><span>时长 seconds（可选）</span><input v-model='remixSeconds' type='number' min='0.1' step='0.1' placeholder='留空使用默认值' /></label>
                  <label class='field'><span>质量 steps（可选）</span><input v-model='remixSteps' type='number' min='1' step='1' placeholder='留空使用默认值' /></label>
                </div>
                <label class='field'><span>Seed 随机种子（可选，留空使用默认值）</span><input v-model='remixSeed' type='number' placeholder='例如 42' /></label>
                <p v-if='remixError' class='error'>{{ remixError }}</p>
                <pre v-if='remixResult'>{{ JSON.stringify(remixResult, null, 2) }}</pre>
                <div><button class='primary' type='button' :disabled='remixing' @click='remixJob'>{{ remixing ? '提交 Remix 中…' : '提交 Remix（异步）' }}</button></div>
              </div>
              <pre>{{ jobJson }}</pre>
            </template>
            <p v-else class='muted'>点击左侧任务查看详情。</p>
          </section>
        </div>
      </template>

      <template v-else>
        <header class='page-head'><div><h1>服务状态</h1><p>tela serve 健康状态、GPU 与显存占用。</p><div class='endpoints'><code>GET /health</code><code>POST /free</code></div></div><button class='primary' @click='loadHealth'>刷新</button></header>
        <section class='panel'>
          <template v-if='health'>
            <dl class='meta'>
              <div><dt>状态</dt><dd>{{ online ? '服务器正常' : '服务器离线' }}</dd></div><div><dt>GPU</dt><dd>{{ health.gpu || '-' }}</dd></div>
              <div><dt>就绪</dt><dd>{{ health.ready ? 'ready' : 'not ready' }}</dd></div><div><dt>模型驻留</dt><dd>{{ health.vram_loaded ? '已加载到显存' : '未驻留显存' }}</dd></div>
              <div><dt>队列 / 进行中</dt><dd>{{ health.jobs_queued }} / {{ health.jobs_in_progress }}</dd></div><div><dt>版本 / 渲染</dt><dd>v{{ health.version }} · {{ health.renders }}</dd></div>
              <div><dt>显存占用</dt><dd>{{ vramPct }}%</dd></div><div><dt>空闲 / 总量</dt><dd>{{ formatMb(health.vram_free_mb) }} / {{ formatMb(health.vram_total_mb) }}</dd></div>
            </dl>
            <div class='vram-bar'><i :style='{ width: vramPct + "%" }'></i></div>
            <div class='row'><button class='secondary' @click='freeVram'>释放显存（POST /free）</button></div>
            <pre>{{ healthJson }}</pre>
          </template>
          <p v-else class='error'>{{ healthError || '正在连接 http://127.0.0.1:8765 …' }}</p>
        </section>
      </template>
    </main>

    <div v-if='selected' class='overlay' @click.self='selected = null'>
      <aside class='detail'>
        <div class='detail-head'><div><small>GET /v1/models/{id}</small><h2>{{ selected.id }}</h2></div><button class='icon-btn' @click='selected = null'>✕</button></div>
        <p v-if='detailLoading' class='muted'>正在查询单个检查点详情…</p>
        <template v-else><div class='tags'><span v-for='c in capList(detail || selected)' :key='c'>{{ c }}</span></div><pre>{{ detailJson }}</pre></template>
      </aside>
    </div>
  </div>
</template>

<style scoped>
* { box-sizing: border-box; }
.layout { display: flex; width: 100vw; height: 100dvh; overflow: hidden; background: #eef1f6; background-image: linear-gradient(rgba(37,99,235,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,.045) 1px, transparent 1px); background-size: 28px 28px; color: #1e293b; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
.drawer { width: clamp(240px, 15vw, 300px); flex: 0 0 auto; display: flex; flex-direction: column; gap: 18px; padding: 22px 18px; background: rgba(255,255,255,.92); border-right: 1px solid #dbe3ee; box-shadow: 4px 0 24px rgba(15,23,42,.05); transition: width .2s; overflow-y: auto; }
.drawer.collapsed { width: 72px; padding-inline: 12px; align-items: center; }
.drawer.collapsed .hide { display: none; }
.brand-row { display: flex; align-items: center; gap: 10px; min-height: 40px; }
.brand { font-size: 28px; font-weight: 800; letter-spacing: -.5px; color: #0f172a; }
.dot { width: 12px; height: 12px; border-radius: 50%; flex: 0 0 auto; }
.dot.on { background: #16a34a; box-shadow: 0 0 0 4px rgba(22,163,74,.15), 0 0 12px rgba(22,163,74,.55); }
.dot.off { background: #ef4444; box-shadow: 0 0 0 4px rgba(239,68,68,.14), 0 0 12px rgba(239,68,68,.5); }
.icon-btn { margin-left: auto; border: 1px solid #d7e0ec; background: #f8fafc; color: #334155; border-radius: 8px; width: 32px; height: 32px; cursor: pointer; font-size: 18px; }
.server-status { border: 1px solid #dbe3ee; background: linear-gradient(180deg,#ffffff,#f6f8fb); border-radius: 14px; padding: 14px; box-shadow: 0 6px 18px rgba(15,23,42,.05); }
.status-head { display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 8px; color: #0f172a; }
.status-head small, .muted { color: #64748b; }
.model-id { margin: 0 0 12px; color: #2563eb; word-break: break-all; font-size: 13px; line-height: 1.45; font-family: ui-monospace, monospace; }
dl { margin: 0; display: grid; gap: 8px; }
dl div { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; }
dt { color: #64748b; } dd { margin: 0; text-align: right; color: #1e293b; font-weight: 600; }
.vram-label { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: #64748b; margin: 14px 0 6px; }
.vram-bar { height: 8px; border-radius: 99px; background: #e2e8f0; overflow: hidden; margin: 12px 0; }
.vram-bar i { display: block; height: 100%; background: linear-gradient(90deg, #0ea5e9, #2563eb, #6366f1); border-radius: 99px; }
.menu { display: grid; gap: 6px; }
.menu button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 13px 14px; border: 1px solid transparent; border-radius: 12px; background: transparent; color: #475569; font-size: 16px; text-align: left; cursor: pointer; }
.menu button:hover { background: #f1f5f9; color: #0f172a; }
.menu button.active { background: linear-gradient(90deg,#2563eb,#0ea5e9); color: #fff; box-shadow: 0 8px 20px rgba(37,99,235,.28); }
.drawer-foot { margin-top: auto; color: #94a3b8; font-size: 12px; word-break: break-all; font-family: ui-monospace, monospace; }
.main { flex: 1; min-width: 0; overflow-y: auto; padding: clamp(20px, 2.5vw, 44px); }
.page-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; margin-bottom: 24px; }
h1 { margin: 0 0 8px; font-size: clamp(30px, 2.2vw, 44px); color: #0f172a; }
.page-head p { margin: 0; color: #64748b; }
.endpoints { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
code { background: #fff; border: 1px solid #dbe3ee; color: #2563eb; padding: 5px 9px; border-radius: 8px; font-size: 13px; }
.primary { border: 0; border-radius: 11px; padding: 12px 22px; background: linear-gradient(90deg,#2563eb,#0ea5e9); color: #fff; font-size: 16px; cursor: pointer; box-shadow: 0 8px 20px rgba(37,99,235,.28); }
.primary:disabled { opacity: .6; }
.secondary, .danger { border: 1px solid #d7e0ec; background: #fff; color: #334155; border-radius: 10px; padding: 10px 16px; cursor: pointer; font-size: 14px; text-decoration: none; display: inline-block; }
.danger { color: #b91c1c; border-color: #fca5a5; background: #fef2f2; }
.tabs { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 20px; }
.tabs button { border: 1px solid #d7e0ec; background: #fff; color: #475569; border-radius: 99px; padding: 10px 16px; cursor: pointer; font-size: 15px; }
.tabs button.active { background: #0f172a; color: #fff; border-color: #0f172a; }
.tabs input { margin-left: auto; width: min(420px, 100%); padding: 11px 14px; border-radius: 11px; border: 1px solid #d7e0ec; background: #fff; color: #1e293b; font-size: 15px; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(380px, 100%), 1fr)); gap: 18px; }
.cards.one-col { grid-template-columns: 1fr; align-content: start; }
.card { border: 1px solid #dbe3ee; background: rgba(255,255,255,.96); border-radius: 18px; padding: 20px; cursor: pointer; box-shadow: 0 8px 24px rgba(15,23,42,.05); }
.card:hover, .card.selected { border-color: #93c5fd; }
.card-top { display: flex; justify-content: space-between; gap: 14px; align-items: flex-start; }
.card h2, .panel h2 { margin: 0; font-size: 19px; line-height: 1.35; word-break: break-all; color: #0f172a; }
.badge { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; border-radius: 99px; padding: 4px 10px; font-size: 12px; white-space: nowrap; font-weight: 700; }
.meta { grid-template-columns: 1fr 1fr; margin: 18px 0; }
.meta div { display: block; }
.meta dd { text-align: left; margin-top: 3px; font-size: 15px; }
.tags { display: flex; flex-wrap: wrap; gap: 7px; margin: 10px 0; }
.tags span { background: #eff6ff; color: #1d4ed8; border: 1px solid #dbeafe; padding: 5px 9px; border-radius: 99px; font-size: 12px; }
.card footer { margin-top: 16px; color: #94a3b8; font-size: 13px; }
.empty, .error, .notice { border: 1px dashed #cbd5e1; background: rgba(255,255,255,.7); border-radius: 16px; padding: 24px; text-align: center; color: #64748b; }
.error { color: #b91c1c; border-color: #fca5a5; background: #fef2f2; text-align: left; }
.notice { color: #166534; border-color: #86efac; background: #f0fdf4; text-align: left; margin: 0 0 18px; }
.panel { border: 1px solid #dbe3ee; background: rgba(255,255,255,.96); border-radius: 18px; padding: 24px; box-shadow: 0 8px 24px rgba(15,23,42,.05); display: grid; gap: 16px; align-content: start; }
.field { display: grid; gap: 7px; font-weight: 600; color: #334155; }
.field input, .field textarea, .field select { width: 100%; padding: 11px 14px; border-radius: 11px; border: 1px solid #d7e0ec; background: #fff; color: #1e293b; font-size: 15px; font-family: inherit; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.task-layout { display: grid; grid-template-columns: minmax(300px, 5fr) 7fr; gap: 18px; align-items: start; }
.row { display: flex; flex-wrap: wrap; gap: 10px; margin: 12px 0; }
.job-video { width: 100%; max-height: 560px; background: #000; border-radius: 14px; }
.link-btn { border: 0; background: transparent; color: #b91c1c; cursor: pointer; }
.overlay { position: fixed; inset: 0; background: rgba(15,23,42,.38); z-index: 20; }
.detail { position: absolute; right: 0; top: 0; height: 100%; width: min(560px, 94vw); overflow-y: auto; background: #fff; padding: 24px; }
.detail-head { display: flex; justify-content: space-between; gap: 16px; }
.detail-head small { color: #64748b; }
pre { white-space: pre-wrap; word-break: break-word; background: #f8fafc; border: 1px solid #e2e8f0; color: #334155; border-radius: 14px; padding: 16px; font-size: 13px; line-height: 1.6; overflow-x: auto; }
@media (max-width: 900px) { .task-layout, .grid3 { grid-template-columns: 1fr; } }
@media (max-width: 820px) { .drawer { width: 72px; padding-inline: 12px; align-items: center; } .drawer .hide { display: none; } .page-head { flex-direction: column; } .tabs input { margin-left: 0; } }
</style>
