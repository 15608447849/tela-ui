import { ref, computed, reactive, onMounted, onBeforeUnmount } from 'vue'

let cached = null

export function useAppState() {
  if (cached) return cached
  cached = createAppState()
  return cached
}

function createAppState() {
  const collapsed = ref(false)
  const activeMenu = ref('health')
  const tab = ref('health')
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
  const steps = ref('')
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
  const promptResources = computed(() => {
    const seen = new Set()
    const all = [
      ...refFiles.value.map((f, i) => ({ id: 'ref-' + i, label: f.name, kind: refKind(f), detail: 'Ref 参考文件', thumb: refKind(f) === 'image' ? (f.data || f.ossUrl || '') : '' })),
      ...materials.value.map(m => ({ id: 'material-' + m.key, label: m.name, kind: materialKind(m), detail: '素材库', material: m, thumb: materialKind(m) === 'image' ? m.url : '' }))
    ]
    return all.filter(r => !seen.has(r.label) && seen.add(r.label))
  })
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
  const remixPromptNeg = ref('')
  const remixModel = ref('')
  const remixCfg = ref('')
  const remixFrames = ref('')
  const remixSampler = ref('')
  const remixAudio = ref('')
  const remixPreview = ref('')
  const remixCrf = ref('')
  const remixPixFmt = ref('')
  const remixCodec = ref('')
  const remixPreset = ref('')
  const remixWindowFrames = ref('')
  const remixWindowOverlap = ref('')
  const remixWindowBlend = ref('')
  const remixWindowRope = ref('')
  const remixKeyframeUntil = ref('')
  const remixPins = ref('')
  const remixOptions = ref('')
  const remixCustomJson = ref('')
  const showRemixAdvanced = ref(false)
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
  const imageSize = ref('736x1280')
  const imageCount = ref(4)
  const imageSteps = ref('')
  const imageCfg = ref('')
  const imageSeed = ref('')
  const imageFormat = ref('png')
  const imageCompression = ref('')
  const imageRefFiles = ref([])
  const imageGenerating = ref(false)
  const imageError = ref('')
  const imageResults = ref([])
  const imageLastRequestJson = ref('')
  const imagePromptNeg = ref('')
  const imagePromptTextarea = ref(null)
  const imageMentionOpen = ref(false)
  const imageMentionQuery = ref('')
  const imageMentionStart = ref(-1)
  const imageMentionIndex = ref(0)
  const imageMaterialCategory = ref('all')
  const imageSelectedMaterialKeys = ref([])
  const imageMaterialCategories = computed(() => [...new Set(materials.value.filter(m => materialKind(m) === 'image').map(m => imageMaterialCategoryOf(m)))])
  const filteredImageMaterials = computed(() => materials.value.filter(m => materialKind(m) === 'image' && (imageMaterialCategory.value === 'all' || imageMaterialCategoryOf(m) === imageMaterialCategory.value)))
  const imagePromptResources = computed(() => {
    const seen = new Set()
    const all = [
      ...imageRefFiles.value.map((f, i) => ({ id: 'image-ref-' + i, label: f.name, kind: 'image', detail: f.ossUrl ? '素材库 / Ref 参考图片' : '本地 Ref 参考图片', thumb: f.data || f.ossUrl || '' })),
      ...materials.value.filter(m => materialKind(m) === 'image').map(m => ({ id: 'image-material-' + m.key, label: m.name, kind: 'image', detail: '素材库 · ' + imageMaterialCategoryOf(m), material: m, thumb: m.url }))
    ]
    return all.filter(r => !seen.has(r.label) && seen.add(r.label))
  })
  const filteredImageMentionResources = computed(() => {
    const q = imageMentionQuery.value.trim().toLowerCase()
    return imagePromptResources.value.filter(r => !q || r.label.toLowerCase().includes(q)).slice(0, 8)
  })
  const mentionedImageResources = computed(() => imagePromptResources.value.filter(r => imagePrompt.value.includes('@' + r.label)))
  function stringifyImageRequest(payload) {
    return JSON.stringify(payload, (key, value) => typeof value === 'string' && value.startsWith('data:') && value.length > 160 ? value.slice(0, 120) + '... [data URI 已截断显示，实际发送完整内容，长度 ' + value.length + ']' : value, 2)
  }
  const imageRequestJson = computed(() => {
    const refs = [...imageRefFiles.value]
    mentionedImageResources.value.forEach(r => {
      if (r.material && !refs.some(f => f.ossUrl === r.material.url || f.name === r.label)) refs.push({ name: r.material.name, data: '', ossUrl: r.material.url })
    })
    const placeholderByLabel = new Map()
    refs.forEach((f, i) => { if (!placeholderByLabel.has(f.name)) placeholderByLabel.set(f.name, '<Picture ' + (i + 1) + '>') })
    let prompt = imagePrompt.value.trim()
    ;[...placeholderByLabel.entries()].sort((a, b) => b[0].length - a[0].length).forEach(([label, placeholder]) => { prompt = prompt.split('@' + label).join(placeholder) })
    const payload = {
      prompt,
      ...(imagePromptNeg.value.trim() ? { prompt_neg: imagePromptNeg.value.trim() } : {}),
      size: String(imageSize.value).trim(),
      n: Math.min(10, Math.max(1, Number(imageCount.value) || 1)),
      ...(imageSteps.value !== '' && imageSteps.value !== null ? { steps: Number(imageSteps.value) } : {}),
      output_format: imageFormat.value,
      response_format: 'b64_json'
    }
    if (imageCfg.value !== '' && imageCfg.value !== null) payload.cfg = Number(imageCfg.value)
    if (imageSeed.value !== '' && imageSeed.value !== null) payload.seed = Number(imageSeed.value)
    if (imageCompression.value !== '' && imageCompression.value !== null) payload.output_compression = Math.min(100, Math.max(0, Number(imageCompression.value)))
    if (refs.length) payload.refs = refs.map(f => f.data || (f.ossUrl ? 'data:image/*;base64,... [素材库图片提交时下载并转换为 data URI：' + f.ossUrl + ']' : '')).filter(Boolean)
    return stringifyImageRequest(payload)
  })
  function imageMaterialCategoryOf(m) {
    const parts = String(m.key || '').split('/').filter(Boolean)
    return parts.length > 1 ? parts.slice(0, -1).join('/') : '未分类'
  }
  const editPrompt = ref('')
  const editPromptNeg = ref('')
  const editSize = ref('1216x1664')
  const editCount = ref(1)
  const editSteps = ref('')
  const editCfg = ref('')
  const editSeed = ref('')
  const editFormat = ref('png')
  const editCompression = ref('')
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
  const editLastRequestJson = ref('')
  const editRequestJson = computed(() => {
    const optionsParts = []
    if (editOptions.value.trim()) optionsParts.push(...editOptions.value.split(',').map(v => v.trim()).filter(Boolean))
    if (editDenoise.value !== '' && editDenoise.value !== null) optionsParts.push('denoise=' + Number(editDenoise.value))
    const payload = { prompt: editPrompt.value.trim(), ...(editPromptNeg.value.trim() ? { prompt_neg: editPromptNeg.value.trim() } : {}), size: String(editSize.value).trim(), n: Math.min(10, Math.max(1, Number(editCount.value) || 1)), ...(editSteps.value !== '' && editSteps.value !== null ? { steps: Number(editSteps.value) } : {}), output_format: editFormat.value, response_format: 'b64_json' }
    if (editCfg.value !== '' && editCfg.value !== null) payload.cfg = Number(editCfg.value)
    if (editSeed.value !== '' && editSeed.value !== null) payload.seed = Number(editSeed.value)
    if (editCompression.value !== '' && editCompression.value !== null) payload.output_compression = Math.min(100, Math.max(0, Number(editCompression.value)))
    if (editMaskFile.value && editMaskInvert.value) payload.mask_invert = true
    if (editMaskFile.value && editMaskGrow.value !== '' && editMaskGrow.value !== null) payload.mask_grow = Math.min(256, Math.max(0, Number(editMaskGrow.value)))
    if (editMaskFile.value && editMaskFeather.value !== '' && editMaskFeather.value !== null) payload.mask_feather = Math.min(256, Math.max(0, Number(editMaskFeather.value)))
    if (optionsParts.length) payload.options = optionsParts
    {
      const fields = { ...payload }
      if (editImageFiles.value.length) fields[editImageFiles.value.length > 1 ? 'image[]' : 'image'] = editImageFiles.value.map(f => f.name)
      if (editRefFiles.value.length) fields[editRefFiles.value.length > 1 ? 'ref[]' : 'ref'] = editRefFiles.value.map(f => f.name)
      if (editMaskFile.value) fields.mask = editMaskFile.value.name
      return 'POST /v1/images/edits · Content-Type: multipart/form-data\n' + stringifyImageRequest(fields)
    }
  })
  let timer = null

  const menus = [
    { key: 'image', label: '图片生成', icon: '▣' },
    { key: 'image-edit', label: '图片编辑', icon: '✎' },
    { key: 'generate', label: '视频生成', icon: '▶' },
    { key: 'tasks', label: '任务管理', icon: '☰' },
    { key: 'remix', label: 'Remix 重新生成', icon: '↻' },
    { key: 'materials', label: '素材库', icon: '▦' },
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
      if (activeMenu.value === 'remix' && !selectedJob.value) { const first = jobs.value.find(j => jobStatus(j) === 'completed'); if (first) await openJob(jobId(first)) }
    } catch (e) {
      jobsError.value = e.message
    } finally {
      jobsLoading.value = false
    }
  }

  function selectMenu(key) {
    activeMenu.value = key
    actionMsg.value = ''
    if (key === 'materials' || key === 'generate' || key === 'image') loadMaterials()
    if (key === 'tasks' || key === 'remix') loadJobs()
    if (key === 'health') { loadHealth(); loadModels() }
  }

  async function refreshAll() {
    await Promise.all([loadHealth(), loadModels(), loadMaterials()])
    if (activeMenu.value === 'tasks' || activeMenu.value === 'remix') await loadJobs()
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
      reader.onload = () => refFiles.value.push({ name: file.name, file, type: file.type, size: file.size, data: String(reader.result || ''), ossUrl: '', playing: false, uploading: false, ossError: '' })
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

  function prepareMentionedPrompt() {
    mentionedResources.value.forEach(r => {
      if (r.material && !refFiles.value.some(f => f.ossUrl === r.material.url || f.name === r.label)) {
        refFiles.value.push({ name: r.material.name, type: r.material.type, size: r.material.size, data: '', ossUrl: r.material.url, playing: false, uploading: false, ossError: '' })
      }
    })
    const counters = {}
    const placeholderByLabel = new Map()
    refFiles.value.forEach(f => {
      const kind = refKind(f)
      counters[kind] = (counters[kind] || 0) + 1
      const name = kind === 'image' ? 'Picture' : kind === 'video' ? 'Video' : kind === 'audio' ? 'Audio' : 'Ref'
      if (!placeholderByLabel.has(f.name)) placeholderByLabel.set(f.name, '<' + name + ' ' + counters[kind] + '>')
    })
    let text = prompt.value.trim()
    ;[...placeholderByLabel.entries()].sort((a, b) => b[0].length - a[0].length).forEach(([label, placeholder]) => {
      text = text.split('@' + label).join(placeholder)
    })
    return text
  }

  async function ensureVideoRefData(f) {
    if (!f || f.file || f.data) return
    if (!f.ossUrl) return
    const r = await fetch(f.ossUrl)
    if (!r.ok) throw new Error('下载素材失败：HTTP ' + r.status + '（' + f.name + '）')
    const blob = await r.blob()
    if (!f.type && blob.type) f.type = blob.type
    if (!f.size && blob.size) f.size = blob.size
    try { f.file = new File([blob], f.name || 'ref', { type: f.type || blob.type || 'application/octet-stream' }) }
    catch { f.data = await blobToDataUrl(blob) }
  }

  async function submitVideo() {
    submitError.value = ''
    submitResult.value = null
    if (!prompt.value.trim()) { submitError.value = '请填写 Prompt 提示词'; return }
    if (videoRefMode.value === 'frames' && mentionedResources.value.length) { submitError.value = 'Prompt 中 @ 引用的资源需要使用“普通引用 refs”模式，首尾帧模式不会提交这些引用'; return }
    const payload = { prompt: videoRefMode.value === 'refs' ? prepareMentionedPrompt() : prompt.value.trim(), size: size.value, seconds: Number(seconds.value), ...(steps.value !== '' && steps.value !== null ? { steps: Number(steps.value) } : {}) }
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
      const refs = videoRefMode.value === 'refs' ? refFiles.value.map(f => f.data).filter(Boolean) : []
      if (refs.length) payload.refs = refs
      else if (videoRefMode.value === 'frames') delete payload.refs
    } catch (e) {
      submitError.value = '参数格式错误：' + e.message
      return
    }
    submitting.value = true
    try {
      if (videoRefMode.value === 'refs') {
        try { await Promise.all(refFiles.value.map(f => ensureVideoRefData(f))) }
        catch (e) { throw new Error('素材库 Ref 转换失败：' + e.message + '。后端 refs 不接受 OSS URL（会报 local file paths are not allowed over HTTP for refs），请确认素材可跨域下载，或改为本地上传该文件。') }
        const dataRefs = refFiles.value.filter(f => !f.file).map(f => f.data).filter(Boolean)
        if (dataRefs.length) payload.refs = dataRefs; else delete payload.refs
      }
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
        remixPromptNeg.value = jobDetail.value?.prompt_neg ?? ''
        remixModel.value = jobDetail.value?.model ?? ''
        remixCfg.value = jobDetail.value?.cfg ?? ''
        remixFrames.value = jobDetail.value?.frames ?? ''
        remixSampler.value = jobDetail.value?.sampler ?? ''
        remixAudio.value = jobDetail.value?.audio ?? ''
        remixPreview.value = jobDetail.value?.preview === undefined || jobDetail.value?.preview === null ? '' : String(jobDetail.value.preview)
        remixCrf.value = jobDetail.value?.crf ?? ''
        remixPixFmt.value = jobDetail.value?.pix_fmt ?? ''
        remixCodec.value = jobDetail.value?.video_codec ?? ''
        remixPreset.value = jobDetail.value?.video_preset ?? ''
        remixWindowFrames.value = jobDetail.value?.window_frames ?? ''
        remixWindowOverlap.value = jobDetail.value?.window_overlap ?? ''
        remixWindowBlend.value = jobDetail.value?.window_blend ?? ''
        remixWindowRope.value = jobDetail.value?.window_rope ?? ''
        remixKeyframeUntil.value = jobDetail.value?.keyframe_until ?? ''
        remixPins.value = jobDetail.value?.pins ? JSON.stringify(jobDetail.value.pins) : ''
        remixOptions.value = Array.isArray(jobDetail.value?.options) ? jobDetail.value.options.join(String.fromCharCode(10)) : (jobDetail.value?.options || '')
        remixCustomJson.value = ''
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
    const str = (key, val) => { if (String(val || '').trim()) payload[key] = String(val).trim() }
    remixing.value = true
    try {
      num('seconds', remixSeconds.value)
      num('steps', remixSteps.value, true)
      num('seed', remixSeed.value, true)
      str('prompt_neg', remixPromptNeg.value)
      str('model', remixModel.value)
      num('cfg', remixCfg.value)
      num('frames', remixFrames.value, true)
      str('sampler', remixSampler.value)
      str('audio', remixAudio.value)
      if (String(remixPreview.value).trim()) { const p = String(remixPreview.value).trim(); payload.preview = p === 'true' ? true : p === 'false' ? false : p }
      num('crf', remixCrf.value, true)
      str('pix_fmt', remixPixFmt.value)
      str('video_codec', remixCodec.value)
      str('video_preset', remixPreset.value)
      num('window_frames', remixWindowFrames.value, true)
      num('window_overlap', remixWindowOverlap.value, true)
      num('window_blend', remixWindowBlend.value)
      if (String(remixWindowRope.value).trim()) { const rv = String(remixWindowRope.value).trim(); payload.window_rope = Number.isFinite(Number(rv)) ? Number(rv) : rv }
      num('keyframe_until', remixKeyframeUntil.value)
      if (String(remixPins.value).trim()) payload.pins = JSON.parse(remixPins.value)
      const opts = String(remixOptions.value || '').split(String.fromCharCode(10)).map(x => x.trim()).filter(Boolean); if (opts.length) payload.options = opts
      if (String(remixCustomJson.value).trim()) { const custom = JSON.parse(remixCustomJson.value); if (!custom || Array.isArray(custom) || typeof custom !== 'object') throw new Error('自定义 JSON 必须是对象'); Object.assign(payload, custom) }
      if (payload.frames !== undefined) delete payload.seconds
      const sourceId = selectedJob.value
      const d = await api('/v1/videos/' + encodeURIComponent(sourceId) + '/remix', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      remixResult.value = d
      await loadJobs()
      const newId = d.id || d.job_id
      if (newId) { selectMenu('tasks'); actionMsg.value = 'Remix 任务已提交：' + newId; await openJob(newId) } else actionMsg.value = 'Remix 任务已提交'
    } catch (e) {
      remixError.value = e.message
    } finally {
      remixing.value = false
    }
  }

  async function goRemix(id) {
    if (id) await openJob(id)
    if (!remixPrompt.value) remixPrompt.value = jobDetail.value?.prompt || ''
    if (remixSize.value === '') remixSize.value = jobDetail.value?.size || ''
    if (remixSeconds.value === '') remixSeconds.value = jobDetail.value?.seconds ?? ''
    if (remixSteps.value === '') remixSteps.value = jobDetail.value?.steps ?? ''
    if (remixSeed.value === '') remixSeed.value = jobDetail.value?.seed ?? ''
    if (remixPromptNeg.value === '') remixPromptNeg.value = jobDetail.value?.prompt_neg ?? ''
    if (remixModel.value === '') remixModel.value = jobDetail.value?.model ?? ''
    if (remixCfg.value === '') remixCfg.value = jobDetail.value?.cfg ?? ''
    if (remixFrames.value === '') remixFrames.value = jobDetail.value?.frames ?? ''
    if (remixSampler.value === '') remixSampler.value = jobDetail.value?.sampler ?? ''
    if (remixAudio.value === '') remixAudio.value = jobDetail.value?.audio ?? ''
    if (remixPreview.value === '') remixPreview.value = jobDetail.value?.preview === undefined || jobDetail.value?.preview === null ? '' : String(jobDetail.value.preview)
    if (remixCrf.value === '') remixCrf.value = jobDetail.value?.crf ?? ''
    if (remixPixFmt.value === '') remixPixFmt.value = jobDetail.value?.pix_fmt ?? ''
    if (remixCodec.value === '') remixCodec.value = jobDetail.value?.video_codec ?? ''
    if (remixPreset.value === '') remixPreset.value = jobDetail.value?.video_preset ?? ''
    if (remixWindowFrames.value === '') remixWindowFrames.value = jobDetail.value?.window_frames ?? ''
    if (remixWindowOverlap.value === '') remixWindowOverlap.value = jobDetail.value?.window_overlap ?? ''
    if (remixWindowBlend.value === '') remixWindowBlend.value = jobDetail.value?.window_blend ?? ''
    if (remixWindowRope.value === '') remixWindowRope.value = jobDetail.value?.window_rope ?? ''
    if (remixKeyframeUntil.value === '') remixKeyframeUntil.value = jobDetail.value?.keyframe_until ?? ''
    if (remixPins.value === '') remixPins.value = jobDetail.value?.pins ? JSON.stringify(jobDetail.value.pins) : ''
    if (remixOptions.value === '') remixOptions.value = Array.isArray(jobDetail.value?.options) ? jobDetail.value.options.join(String.fromCharCode(10)) : (jobDetail.value?.options || '')
    selectMenu('remix')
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
      refFiles.value.push({ name: m.name, type: m.type, size: m.size, data, ossUrl: m.url, playing: false, uploading: false, ossError: '' })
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
      reader.onload = () => imageRefFiles.value.push({ name: file.name, type: file.type, size: file.size, file, data: String(reader.result || ''), ossUrl: '', uploading: false, ossError: '' })
      reader.readAsDataURL(file)
    })
    ev.target.value = ''
  }

  function updateImageMention() {
    const el = imagePromptTextarea.value
    if (!el) return
    const caret = el.selectionStart ?? imagePrompt.value.length
    const before = imagePrompt.value.slice(0, caret)
    const m = before.match(/(^|\s)@([^\s@]*)$/)
    if (!m) { imageMentionOpen.value = false; return }
    imageMentionStart.value = caret - m[0].length + (m[1] ? m[1].length : 0)
    imageMentionQuery.value = m[2]
    imageMentionIndex.value = 0
    imageMentionOpen.value = true
  }
  function selectImageMention(resource) {
    if (!resource) return
    const el = imagePromptTextarea.value
    const caret = el?.selectionStart ?? imagePrompt.value.length
    const insert = '@' + resource.label + ' '
    imagePrompt.value = imagePrompt.value.slice(0, imageMentionStart.value) + insert + imagePrompt.value.slice(caret)
    imageMentionOpen.value = false
    requestAnimationFrame(() => { el?.focus(); const pos = imageMentionStart.value + insert.length; el?.setSelectionRange(pos, pos) })
  }
  function onImagePromptKeydown(ev) {
    if (!imageMentionOpen.value || !filteredImageMentionResources.value.length) return
    if (ev.key === 'ArrowDown') { ev.preventDefault(); imageMentionIndex.value = (imageMentionIndex.value + 1) % filteredImageMentionResources.value.length }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); imageMentionIndex.value = (imageMentionIndex.value - 1 + filteredImageMentionResources.value.length) % filteredImageMentionResources.value.length }
    else if (ev.key === 'Enter' || ev.key === 'Tab') { ev.preventDefault(); selectImageMention(filteredImageMentionResources.value[imageMentionIndex.value]) }
    else if (ev.key === 'Escape') imageMentionOpen.value = false
  }
  function removeImageMention(resource) {
    imagePrompt.value = imagePrompt.value.split('@' + resource.label).join('').replace(/[ 	]{2,}/g, ' ')
  }
  function insertImageMention(label, material) {
    if (!label) return
    if (material && !imageRefFiles.value.some(f => f.ossUrl === material.url || f.name === material.name)) imageRefFiles.value.push({ name: material.name, type: material.type, size: material.size, data: '', ossUrl: material.url, uploading: false, ossError: '' })
    const mention = '@' + label
    if (!imagePrompt.value.includes(mention)) imagePrompt.value = (imagePrompt.value.trim() ? imagePrompt.value.replace(/\s+$/, '') + ' ' : '') + mention + ' '
    requestAnimationFrame(() => imagePromptTextarea.value?.focus())
  }
  function removeImageRef(index) {
    const f = imageRefFiles.value[index]
    if (f) imagePrompt.value = imagePrompt.value.split('@' + f.name).join('').replace(/[ 	]{2,}/g, ' ')
    imageRefFiles.value.splice(index, 1)
  }
  async function addImageRefToMaterials(f) {
    if (!f || !f.file || f.ossUrl || f.uploading) return
    f.uploading = true; f.ossError = ''
    try { f.ossUrl = await uploadFileToOss(f.file); actionMsg.value = '已添加参考图片到素材库：' + f.name; loadMaterials() }
    catch (e) { f.ossError = e.message }
    finally { f.uploading = false }
  }
  async function addVideoRefToMaterials(f) {
    if (!f || !f.file || f.ossUrl || f.uploading) return
    f.uploading = true; f.ossError = ''
    try { f.ossUrl = await uploadFileToOss(f.file); actionMsg.value = '已上传 Ref 文件到 OSS 素材库：' + f.name; loadMaterials() }
    catch (e) { f.ossError = e.message }
    finally { f.uploading = false }
  }
  function addSelectedImageMaterials() {
    const selected = filteredImageMaterials.value.filter(m => imageSelectedMaterialKeys.value.includes(m.key))
    selected.forEach(m => {
      if (!imageRefFiles.value.some(f => f.ossUrl === m.url || f.name === m.name)) imageRefFiles.value.push({ name: m.name, type: m.type, size: m.size, data: '', ossUrl: m.url, uploading: false, ossError: '' })
    })
    imageSelectedMaterialKeys.value = []
  }
  function prepareImageMentionedPrompt() {
    mentionedImageResources.value.forEach(r => {
      if (r.material && !imageRefFiles.value.some(f => f.ossUrl === r.material.url || f.name === r.label)) imageRefFiles.value.push({ name: r.material.name, type: r.material.type, size: r.material.size, data: '', ossUrl: r.material.url, uploading: false, ossError: '' })
    })
    const placeholderByLabel = new Map()
    imageRefFiles.value.forEach((f, i) => { if (!placeholderByLabel.has(f.name)) placeholderByLabel.set(f.name, '<Picture ' + (i + 1) + '>') })
    let text = imagePrompt.value.trim()
    ;[...placeholderByLabel.entries()].sort((a, b) => b[0].length - a[0].length).forEach(([label, placeholder]) => { text = text.split('@' + label).join(placeholder) })
    return text
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('读取素材图片失败'))
      reader.readAsDataURL(blob)
    })
  }
  async function ensureImageRefData(f) {
    if (!f || f.data) return f ? f.data : ''
    if (!f.ossUrl) return ''
    const r = await fetch(f.ossUrl)
    if (!r.ok) throw new Error('下载素材图片失败：HTTP ' + r.status + '（' + f.name + '）')
    const blob = await r.blob()
    f.data = await blobToDataUrl(blob)
    if (!f.type && blob.type) f.type = blob.type
    if (!f.size && blob.size) f.size = blob.size
    return f.data
  }

  async function generateImage() {
    imageError.value = ''
    if (!imagePrompt.value.trim()) { imageError.value = '请填写图片 Prompt 提示词'; return }
    const sizeMatch = String(imageSize.value).trim().match(/^(\d+)x(\d+)$/)
    if (!sizeMatch) { imageError.value = '画面尺寸格式应为 1216x1664（宽x高）'; return }
    if (Number(sizeMatch[1]) % 32 !== 0 || Number(sizeMatch[2]) % 32 !== 0) { imageError.value = '画面尺寸的宽和高都必须是 32 的倍数'; return }
    imageSize.value = String(imageSize.value).trim()
    imageCount.value = Math.min(10, Math.max(1, Number(imageCount.value) || 1))
    const preparedPrompt = prepareImageMentionedPrompt()
    try {
      await Promise.all(imageRefFiles.value.map(f => ensureImageRefData(f)))
    } catch (e) {
      imageError.value = '素材库 Ref 图片转换失败：' + e.message + '。后端 refs 只接受 data URI / base64，不接受 OSS URL（会报 local file paths are not allowed over HTTP for refs），请确认素材图片可跨域下载，或改为本地上传该图片。'
      return
    }
    const payload = {
      prompt: preparedPrompt,
      ...(imagePromptNeg.value.trim() ? { prompt_neg: imagePromptNeg.value.trim() } : {}),
      size: imageSize.value,
      n: Number(imageCount.value),
      ...(imageSteps.value !== '' && imageSteps.value !== null ? { steps: Number(imageSteps.value) } : {}),
      output_format: imageFormat.value,
      response_format: 'b64_json'
    }
    if (imageCfg.value !== '' && imageCfg.value !== null) payload.cfg = Number(imageCfg.value)
    if (imageSeed.value !== '' && imageSeed.value !== null) payload.seed = Number(imageSeed.value)
    if (imageCompression.value !== '' && imageCompression.value !== null) payload.output_compression = Math.min(100, Math.max(0, Number(imageCompression.value)))
    if (imageRefFiles.value.length) payload.refs = imageRefFiles.value.map(f => f.data).filter(Boolean)
    imageLastRequestJson.value = stringifyImageRequest(payload)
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
    const [editW, editH] = String(editSize.value).trim().split('x').map(Number)
    if (editW % 32 !== 0 || editH % 32 !== 0) { editError.value = '画面尺寸的宽和高都必须是 32 的倍数'; return }
    editSize.value = String(editSize.value).trim()
    editCount.value = Math.min(10, Math.max(1, Number(editCount.value) || 1))
    const optionsParts = []
    if (editOptions.value.trim()) optionsParts.push(...editOptions.value.split(',').map(v => v.trim()).filter(Boolean))
    if (editDenoise.value !== '' && editDenoise.value !== null) optionsParts.push('denoise=' + Number(editDenoise.value))
    editLastRequestJson.value = editRequestJson.value
    editGenerating.value = true
    try {
      let d
      {
        const form = new FormData()
        editImageFiles.value.forEach(f => form.append(editImageFiles.value.length > 1 ? 'image[]' : 'image', f.file, f.name))
        editRefFiles.value.forEach(f => form.append(editRefFiles.value.length > 1 ? 'ref[]' : 'ref', f.file, f.name))
        if (editMaskFile.value) form.append('mask', editMaskFile.value.file, editMaskFile.value.name)
        form.append('prompt', editPrompt.value.trim())
        if (editPromptNeg.value.trim()) form.append('prompt_neg', editPromptNeg.value.trim())
        form.append('size', editSize.value)
        form.append('n', String(Number(editCount.value)))
        if (editSteps.value !== '' && editSteps.value !== null) form.append('steps', String(Number(editSteps.value)))
        form.append('output_format', editFormat.value)
        form.append('response_format', 'b64_json')
        if (editCfg.value !== '' && editCfg.value !== null) form.append('cfg', String(Number(editCfg.value)))
        if (editSeed.value !== '' && editSeed.value !== null) form.append('seed', String(Number(editSeed.value)))
        if (editCompression.value !== '' && editCompression.value !== null) form.append('output_compression', String(Math.min(100, Math.max(0, Number(editCompression.value)))))
        if (editMaskFile.value && editMaskInvert.value) form.append('mask_invert', 'true')
        if (editMaskFile.value && editMaskGrow.value !== '' && editMaskGrow.value !== null) form.append('mask_grow', String(Math.min(256, Math.max(0, Number(editMaskGrow.value)))))
        if (editMaskFile.value && editMaskFeather.value !== '' && editMaskFeather.value !== null) form.append('mask_feather', String(Math.min(256, Math.max(0, Number(editMaskFeather.value)))))
        optionsParts.forEach(v => form.append('options', v))
        d = await api('/v1/images/edits', { method: 'POST', body: form })
      }
      const items = d.data || d.images || []
      editResults.value = items.map((item, i) => ({ id: Date.now() + '-' + i, src: item.url || (item.b64_json ? 'data:image/' + editFormat.value + ';base64,' + item.b64_json : ''), revisedPrompt: item.revised_prompt || '', format: editFormat.value, kind: 'edited' })).filter(item => item.src)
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
      const format = item.format || imageFormat.value
      const ext = format === 'jpeg' ? 'jpg' : format
      const name = (item.kind || 'generated') + '-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + item.id + '.' + ext
      const type = blob.type || ('image/' + format)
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
  function formatDurationSeconds(sec) {
    const n = Number(sec)
    if (!Number.isFinite(n) || n < 0) return '-'
    if (n < 60) return (n < 10 ? n.toFixed(1) : String(Math.round(n))) + '秒'
    const total = Math.round(n)
    const h = Math.floor(total / 3600)
    const m = Math.floor((total % 3600) / 60)
    const r = total % 60
    if (h) return h + '小时' + (m ? m + '分' : '') + (r ? r + '秒' : '')
    return m + '分' + (r ? r + '秒' : '')
  }
  function jobElapsedSeconds(j) {
    if (!j) return null
    if (j.elapsed_s !== undefined && j.elapsed_s !== null) return Number(j.elapsed_s)
    if (j.tela && j.tela.wall_ms !== undefined && j.tela.wall_ms !== null) return Number(j.tela.wall_ms) / 1000
    if (j.created_at && j.completed_at) return Number(j.completed_at) - Number(j.created_at)
    if (j.created_at && ['in_progress', 'running', 'queued'].includes(String(jobStatus(j)).toLowerCase())) return Math.max(0, Date.now() / 1000 - Number(j.created_at))
    return null
  }
  function formatJobElapsed(j) { return formatDurationSeconds(jobElapsedSeconds(j)) }
  function formatStageDurationSeconds(sec) {
    const n = Number(sec)
    if (!Number.isFinite(n) || n < 0) return '-'
    if (n < 60) return n.toFixed(1).replace(/\.0$/, '') + '秒'
    return formatDurationSeconds(n)
  }
  function formatJobStage(j, key) {
    if (!j) return '-'
    const ms = j.tela && j.tela[key] !== undefined && j.tela[key] !== null ? j.tela[key] : j[key]
    if (ms === undefined || ms === null) return '-'
    return formatStageDurationSeconds(Number(ms) / 1000)
  }
  function jobActualFrames(j) {
    if (!j) return '-'
    const frames = j.frames !== undefined && j.frames !== null ? j.frames : (j.actual_frames !== undefined && j.actual_frames !== null ? j.actual_frames : (j.tela ? j.tela.frames : null))
    return frames === undefined || frames === null || frames === '' ? '-' : frames + ' 帧'
  }
  function capList(m) { return Object.entries(m.capabilities || {}).filter(pair => pair[1]).map(pair => pair[0]) }

  onMounted(() => {
    refreshAll()
    timer = setInterval(() => {
      loadHealth()
      if (activeMenu.value === 'tasks' || activeMenu.value === 'remix') loadJobs()
      if ((activeMenu.value === 'tasks' || activeMenu.value === 'remix') && selectedJob.value) openJob(selectedJob.value)
    }, 30000)
  })
  onBeforeUnmount(() => clearInterval(timer))
  const videoRequestJson = computed(() => {
    const payload = { prompt: prompt.value.trim(), size: size.value, seconds: Number(seconds.value), ...(steps.value !== '' && steps.value !== null ? { steps: Number(steps.value) } : {}) }
    if (promptNeg.value.trim()) payload.prompt_neg = promptNeg.value.trim()
    const add = (k, v, num) => { if (v !== '' && v !== null && String(v).trim()) payload[k] = num ? Number(v) : String(v).trim() }
    add('seed', seed.value, true); add('model', videoModel.value); add('cfg', videoCfg.value, true)
    add('frames', videoFrames.value, true); if (payload.frames !== undefined) delete payload.seconds
    add('sampler', videoSampler.value); add('audio', videoAudio.value); add('preview', videoPreview.value)
    add('crf', videoCrf.value, true); add('pix_fmt', videoPixFmt.value); add('video_codec', videoCodec.value)
    add('video_preset', videoPreset.value); add('window_frames', videoWindowFrames.value, true)
    add('window_overlap', videoWindowOverlap.value, true); add('window_blend', videoWindowBlend.value, true)
    add('window_rope', videoWindowRope.value); add('keyframe_until', videoKeyframeUntil.value, true)
    const opts = videoOptions.value.split(/\n+/).map(s => s.trim()).filter(Boolean)
    if (opts.length) payload.options = opts
    for (const [k, v] of [['shots', videoShots.value], ['pins', videoPins.value]]) {
      if (v.trim()) { try { payload[k] = JSON.parse(v) } catch { payload[k] = v.trim() } }
    }
    if (videoCustomJson.value.trim()) { try { Object.assign(payload, JSON.parse(videoCustomJson.value)) } catch { payload._custom_json = videoCustomJson.value.trim() } }
    payload.ref_mode = videoRefMode.value
    if (videoRefMode.value === 'refs') payload.refs = refFiles.value.map(f => f.name)
    else { if (videoFirstFrameName.value || videoFirstFrame.value) payload.first_frame = videoFirstFrameName.value || '(data URI)'; if (videoLastFrameName.value || videoLastFrame.value) payload.last_frame = videoLastFrameName.value || '(data URI)' }
    return JSON.stringify(payload, null, 2)
  })
  return reactive({ collapsed, activeMenu, tab, online, health, healthError, lastCheck, models, refmods, loading, error, query, selected, detail, detailLoading, prompt, promptNeg, size, seconds, steps, seed, videoModel, videoCfg, videoFrames, videoSampler, videoAudio, videoPreview, videoCrf, videoPixFmt, videoCodec, videoPreset, videoWindowFrames, videoWindowOverlap, videoWindowBlend, videoWindowRope, videoFirstFrame, videoLastFrame, videoFirstFrameName, videoLastFrameName, videoFirstFrameFile, videoLastFrameFile, videoFirstFrameOssUrl, videoLastFrameOssUrl, videoRefMode, setVideoRefMode, onFrameFile, clearFrame, videoKeyframeUntil, videoOptions, videoShots, videoPins, videoCustomJson, showVideoAdvanced, videoRequestJson, refFiles, promptTextarea, mentionOpen, mentionQuery, mentionStart, mentionIndex, promptResources, filteredMentionResources, mentionedResources, updateMention, selectMention, onPromptKeydown, removeMention, submitting, submitError, submitResult, jobs, jobsLoading, jobsError, selectedJob, jobDetail, jobError, actionMsg, remixPrompt, remixSize, remixSeconds, remixSteps, remixSeed, remixPromptNeg, remixModel, remixCfg, remixFrames, remixSampler, remixAudio, remixPreview, remixCrf, remixPixFmt, remixCodec, remixPreset, remixWindowFrames, remixWindowOverlap, remixWindowBlend, remixWindowRope, remixKeyframeUntil, remixPins, remixOptions, remixCustomJson, showRemixAdvanced, remixing, remixError, remixResult, materials, materialsLoading, materialsError, materialConfig, materialQuery, materialUploading, materialType, imagePrompt, imagePromptNeg, imagePromptTextarea, imageMentionOpen, imageMentionQuery, imageMentionStart, imageMentionIndex, imageMaterialCategory, imageSelectedMaterialKeys, imageMaterialCategories, filteredImageMaterials, imagePromptResources, filteredImageMentionResources, mentionedImageResources, updateImageMention, selectImageMention, onImagePromptKeydown, removeImageMention, insertImageMention, removeImageRef, addImageRefToMaterials, addSelectedImageMaterials, prepareImageMentionedPrompt, imageSize, imageCount, imageSteps, imageCfg, imageSeed, imageFormat, imageCompression, imageRefFiles, imageGenerating, imageError, imageResults, imageRequestJson, imageLastRequestJson, editPrompt, editPromptNeg, editSize, editCount, editSteps, editCfg, editSeed, editFormat, editCompression, editImageFiles, editRefFiles, editMaskFile, editMaskInvert, editMaskGrow, editMaskFeather, editDenoise, editOptions, editGenerating, editError, editResults, editRequestJson, editLastRequestJson, menus, api, uploadFileToOss, loadHealth, loadModels, loadJobs, selectMenu, refreshAll, openDetail, onRefFiles, addVideoRefToMaterials, refKind, toggleRefAudio, prepareMentionedPrompt, submitVideo, jobId, jobStatus, openJob, deleteJob, remixJob, goRemix, freeVram, loadMaterials, uploadMaterials, deleteMaterial, copyMaterialUrl, useMaterialAsRef, onImageRefFiles, generateImage, readEditFiles, onEditImageFiles, onEditRefFiles, onEditMaskFile, editImage, uploadImageResultToOss, copyImageOssUrl, materialKind, formatMaterialDate, filteredMaterials, filteredModels, vramPct, loadedModel, detailJson, healthJson, jobJson, jobDone, jobRunning, formatBytes, formatMb, formatDate, formatDurationSeconds, jobElapsedSeconds, formatJobElapsed, formatJobStage, jobActualFrames, capList })
}
