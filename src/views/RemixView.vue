<script setup>
import { computed } from 'vue'
import { useAppState } from '../composables/useAppState.js'

const s = useAppState()
const completedJobs = computed(() => s.jobs.filter(j => s.jobStatus(j) === 'completed'))
const requestJson = computed(() => {
  const payload = { prompt: s.remixPrompt.trim() }
  if (String(s.remixSize).trim()) payload.size = String(s.remixSize).trim()
  const num = (key, val, integer) => {
    if (val === '' || val === null || val === undefined) return
    const n = Number(val)
    payload[key] = Number.isFinite(n) ? (integer ? Math.trunc(n) : n) : val
  }
  const str = (key, val) => { if (String(val || '').trim()) payload[key] = String(val).trim() }
  num('seconds', s.remixSeconds)
  num('steps', s.remixSteps, true)
  num('seed', s.remixSeed, true)
  str('prompt_neg', s.remixPromptNeg)
  str('model', s.remixModel)
  num('cfg', s.remixCfg)
  num('frames', s.remixFrames, true)
  str('sampler', s.remixSampler)
  str('audio', s.remixAudio)
  if (String(s.remixPreview).trim()) { const p = String(s.remixPreview).trim(); payload.preview = p === 'true' ? true : p === 'false' ? false : p }
  num('crf', s.remixCrf, true)
  str('pix_fmt', s.remixPixFmt)
  str('video_codec', s.remixCodec)
  str('video_preset', s.remixPreset)
  num('window_frames', s.remixWindowFrames, true)
  num('window_overlap', s.remixWindowOverlap, true)
  num('window_blend', s.remixWindowBlend)
  if (String(s.remixWindowRope).trim()) { const rv = String(s.remixWindowRope).trim(); payload.window_rope = Number.isFinite(Number(rv)) ? Number(rv) : rv }
  num('keyframe_until', s.remixKeyframeUntil)
  try { if (String(s.remixPins).trim()) payload.pins = JSON.parse(s.remixPins) } catch { payload.pins = String(s.remixPins).trim() }
  const opts = String(s.remixOptions || '').split(String.fromCharCode(10)).map(x => x.trim()).filter(Boolean); if (opts.length) payload.options = opts
  try { if (String(s.remixCustomJson).trim()) Object.assign(payload, JSON.parse(s.remixCustomJson)) } catch { payload._custom_json = String(s.remixCustomJson).trim() }
  if (payload.frames !== undefined) delete payload.seconds
  return 'POST /v1/videos/' + encodeURIComponent(s.selectedJob || '{id}') + '/remix' + String.fromCharCode(10) + JSON.stringify(payload, null, 2)
})
</script>

<template>
        <header class='page-head'><div><h1>Remix 重新生成</h1><p>选择一个已完成的视频任务作为源视频，填写新的提示词提交 Remix 任务，提交后自动跳转到任务管理查看进度。</p><div class='endpoints'><code>POST /v1/videos/{id}/remix</code></div><details style='margin-top:12px;max-width:920px'><summary style='cursor:pointer;color:#2563eb;font-weight:700'>API 说明：Remix 参数</summary><ul class='muted' style='margin:10px 0 0;padding-left:20px;line-height:1.7'><li>源任务必须已完成（completed）；服务端会附加源 MP4 并设置 <code>remixed_from_video_id</code>。</li><li>必填只有 <code>prompt</code>；<code>size</code>、<code>seconds</code>、<code>steps</code>、<code>seed</code> 及高级参数留空时使用服务端或源任务默认值；高级参数与视频生成一致（Remix 不支持 shots、refs 与首尾帧）。</li><li>Remix 不能与 <code>shots</code> 分镜组合提交。</li></ul></details></div><button class='primary' :disabled='s.jobsLoading' @click='s.loadJobs'>{{ s.jobsLoading ? '刷新中…' : '刷新' }}</button></header>
        <p v-if='s.jobsError' class='error'>{{ s.jobsError }}</p>
        <p v-if='s.jobError' class='error'>{{ s.jobError }}</p>
        <div class='task-layout'>
          <section class='cards one-col'>
            <article v-for='j in completedJobs' :key='s.jobId(j)' class='card' :class='{ selected: s.selectedJob === s.jobId(j) }' @click='s.openJob(s.jobId(j))'>
              <div class='card-top'><h2>{{ s.jobId(j) }}</h2><span class='badge'>{{ s.jobStatus(j) }}</span></div>
              <p class='muted'>{{ j.prompt || '' }}</p>
            </article>
            <div v-if='!completedJobs.length && !s.jobsLoading' class='empty'>暂无已完成任务。先到“视频生成”提交任务，等任务完成后再来 Remix。</div>
          </section>
          <section class='panel'>
            <template v-if='s.selectedJob'>
              <div class='card-top'><h2>源任务 {{ s.selectedJob }}</h2><span class='badge'>{{ s.jobStatus(s.jobDetail) }}</span></div>
              <video v-if='s.jobDone' class='job-video' controls playsinline :src='"/v1/videos/" + encodeURIComponent(s.selectedJob) + "/content"'></video>
              <p v-else class='error'>源任务尚未完成，Remix 只能基于已完成（completed）的视频任务提交。请在左侧选择已完成任务。</p>
              <label class='field'><span>Remix Prompt 提示词 *</span><textarea v-model='s.remixPrompt' rows='4' placeholder='描述希望如何修改这段视频'></textarea><small class='muted'>打开源任务时已自动填入源任务的 Prompt，可直接修改。</small></label>
              <div class='grid3'>
                <label class='field'><span>画面尺寸 size（可选）</span><input v-model='s.remixSize' placeholder='例如 736x1280 或 0.92mp' /><small class='muted'>留空继承源任务尺寸</small></label>
                <label class='field'><span>时长 seconds（可选）</span><input v-model='s.remixSeconds' type='number' min='0.1' step='0.1' placeholder='留空使用默认值' /><small class='muted'>留空继承源任务时长</small></label>
                <label class='field'><span>质量 steps（可选）</span><input v-model='s.remixSteps' type='number' min='1' step='1' placeholder='留空使用默认值' /><small class='muted'>步数越高越精细也越慢</small></label>
              </div>
              <label class='field'><span>Seed 随机种子（可选，留空使用默认值）</span><input v-model='s.remixSeed' type='number' placeholder='例如 42' /><small class='muted'>相同 seed 可复现相近结果</small></label>
              <label class='field'><span>Negative prompt 负面提示词（可选）</span><input v-model='s.remixPromptNeg' placeholder='可选' /><small class='muted'>留空不发送</small></label>
              <div class='row'><button class='secondary' type='button' @click='s.showRemixAdvanced = !s.showRemixAdvanced'>展开/收起高级参数（与视频生成一致，shots 除外）</button></div>
              <template v-if='s.showRemixAdvanced'>
              <p class='muted'>以下均为可选，留空继承源任务或使用服务端默认值。frames 填写后将替代 seconds；options 每行一个 key=value；pins/自定义 JSON 需为合法 JSON。</p>
              <div class='grid3'>
              <label class='field'><span>model 模型（可选）</span><input v-model='s.remixModel' type='text' placeholder='留空默认/继承源任务' /><small class='muted'>留空继承源任务或服务端默认模型</small></label>
              <label class='field'><span>cfg（可选）</span><input v-model='s.remixCfg' type='number' step='any' placeholder='留空默认/继承源任务' /><small class='muted'>越高越贴合提示词，过高易失真</small></label>
              <label class='field'><span>frames 帧数（可选，替代 seconds）</span><input v-model='s.remixFrames' type='number' step='1' placeholder='留空默认/继承源任务' /><small class='muted'>填写后替代 seconds，按帧数控制时长</small></label>
              </div>
              <div class='grid3'>
              <label class='field'><span>sampler 采样器（可选）</span><input v-model='s.remixSampler' type='text' placeholder='留空默认/继承源任务' /><small class='muted'>留空使用模型默认采样器</small></label>
              <label class='field'><span>audio 音频（可选）</span><input v-model='s.remixAudio' type='text' placeholder='留空默认/继承源任务' /><small class='muted'>generate 生成音频，none 无音频，forced 强制音频</small></label>
              <label class='field'><span>preview 预览（可选）</span><input v-model='s.remixPreview' type='text' placeholder='留空默认/继承源任务' /><small class='muted'>true/false/auto/linear/vae，可加 :fps=N</small></label>
              </div>
              <div class='grid3'>
              <label class='field'><span>crf（0~51，可选）</span><input v-model='s.remixCrf' type='number' step='1' placeholder='留空默认/继承源任务' /><small class='muted'>越小画质越高、文件越大</small></label>
              <label class='field'><span>pix_fmt（可选）</span><input v-model='s.remixPixFmt' type='text' placeholder='留空默认/继承源任务' /><small class='muted'>yuv420p 兼容性最好，yuv444p 保留更多颜色细节</small></label>
              <label class='field'><span>video_codec（可选）</span><input v-model='s.remixCodec' type='text' placeholder='留空默认/继承源任务' /><small class='muted'>不确定服务端支持的准确名称时留空</small></label>
              </div>
              <div class='grid3'>
              <label class='field'><span>video_preset（可选）</span><input v-model='s.remixPreset' type='text' placeholder='留空默认/继承源任务' /><small class='muted'>编码速度与压缩效率的取舍，留空默认</small></label>
              <label class='field'><span>window_frames（可选）</span><input v-model='s.remixWindowFrames' type='number' step='1' placeholder='留空默认/继承源任务' /><small class='muted'>长视频分段生成时每个窗口的帧数，留空默认</small></label>
              <label class='field'><span>window_overlap（可选）</span><input v-model='s.remixWindowOverlap' type='number' step='1' placeholder='留空默认/继承源任务' /><small class='muted'>相邻窗口重叠帧数，留空默认</small></label>
              </div>
              <div class='grid3'>
              <label class='field'><span>window_blend（可选）</span><input v-model='s.remixWindowBlend' type='number' step='any' placeholder='留空默认/继承源任务' /><small class='muted'>分段衔接融合强度，留空默认</small></label>
              <label class='field'><span>window_rope（可选）</span><input v-model='s.remixWindowRope' type='text' placeholder='留空默认/继承源任务' /><small class='muted'>数字或字符串，普通使用留空默认</small></label>
              <label class='field'><span>keyframe_until（可选）</span><input v-model='s.remixKeyframeUntil' type='number' step='any' placeholder='留空默认/继承源任务' /><small class='muted'>关键帧约束持续到的时间点，留空默认</small></label>
              </div>
              <label class='field'><span>pins 钉住帧/区域（可选，JSON）</span><textarea v-model='s.remixPins' rows='3' placeholder='可选 JSON（具体字段格式以 serve.md 为准）'></textarea><small class='muted'>具体字段格式以 serve.md 为准，留空不发送</small></label>
              <label class='field'><span>options 附加选项（可选，每行 key=value）</span><textarea v-model='s.remixOptions' rows='3' placeholder='lora=none'></textarea><small class='muted'>如 lora=none，留空不发送</small></label>
              <label class='field'><span>自定义 JSON 参数（可选，对象）</span><textarea v-model='s.remixCustomJson' rows='3' placeholder='可选 JSON 对象'></textarea><small class='muted'>将合并覆盖到请求体，留空不发送</small></label>
              </template>
              <p v-if='s.remixError' class='error'>{{ s.remixError }}</p>
              <pre v-if='s.remixResult'>{{ JSON.stringify(s.remixResult, null, 2) }}</pre>
              <details open style='border:1px solid #dbe3ee;border-radius:14px;background:#ffffff;padding:14px 16px'><summary style='cursor:pointer;color:#000000;font-weight:700'>请求参数 Body / JSON 预览（提交前实时更新）</summary><pre style='margin:12px 0 0;color:#000000;font-size:12px;line-height:1.6;white-space:pre-wrap;word-break:break-word;max-height:360px;overflow:auto'>{{ requestJson }}</pre></details>
              <div><button class='primary' type='button' :disabled='s.remixing || !s.jobDone' @click='s.remixJob'>{{ s.remixing ? '提交 Remix 中…' : '提交 Remix（异步）' }}</button></div>
            </template>
            <p v-else class='muted'>点击左侧已完成任务作为 Remix 源视频。</p>
          </section>
        </div>
</template>
