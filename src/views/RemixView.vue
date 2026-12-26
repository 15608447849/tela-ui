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
  num('seconds', s.remixSeconds)
  num('steps', s.remixSteps, true)
  num('seed', s.remixSeed, true)
  return 'POST /v1/videos/' + encodeURIComponent(s.selectedJob || '{id}') + '/remix\n' + JSON.stringify(payload, null, 2)
})
</script>

<template>
        <header class='page-head'><div><h1>Remix 重新生成</h1><p>选择一个已完成的视频任务作为源视频，填写新的提示词提交 Remix 任务，提交后自动跳转到任务管理查看进度。</p><div class='endpoints'><code>POST /v1/videos/{id}/remix</code></div><details style='margin-top:12px;max-width:920px'><summary style='cursor:pointer;color:#2563eb;font-weight:700'>API 说明：Remix 参数</summary><ul class='muted' style='margin:10px 0 0;padding-left:20px;line-height:1.7'><li>源任务必须已完成（completed）；服务端会附加源 MP4 并设置 <code>remixed_from_video_id</code>。</li><li>必填只有 <code>prompt</code>；<code>size</code>、<code>seconds</code>、<code>steps</code>、<code>seed</code> 留空时使用服务端或源任务默认值（尺寸、时长、预览方式等会继承源任务）。</li><li>Remix 不能与 <code>shots</code> 分镜组合提交。</li></ul></details></div><button class='primary' :disabled='s.jobsLoading' @click='s.loadJobs'>{{ s.jobsLoading ? '刷新中…' : '刷新' }}</button></header>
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
              <p v-if='s.remixError' class='error'>{{ s.remixError }}</p>
              <pre v-if='s.remixResult'>{{ JSON.stringify(s.remixResult, null, 2) }}</pre>
              <details open style='border:1px solid #dbe3ee;border-radius:14px;background:#ffffff;padding:14px 16px'><summary style='cursor:pointer;color:#000000;font-weight:700'>请求参数 Body / JSON 预览（提交前实时更新）</summary><pre style='margin:12px 0 0;color:#000000;font-size:12px;line-height:1.6;white-space:pre-wrap;word-break:break-word;max-height:360px;overflow:auto'>{{ requestJson }}</pre></details>
              <div><button class='primary' type='button' :disabled='s.remixing || !s.jobDone' @click='s.remixJob'>{{ s.remixing ? '提交 Remix 中…' : '提交 Remix（异步）' }}</button></div>
            </template>
            <p v-else class='muted'>点击左侧已完成任务作为 Remix 源视频。</p>
          </section>
        </div>
</template>
