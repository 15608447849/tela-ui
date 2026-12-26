<script setup>
import { ref } from 'vue'
import { useAppState } from '../composables/useAppState.js'

const s = useAppState()
const promptDialog = ref(null)
const fullPrompt = ref('')

function openPromptDialog(prompt) {
  fullPrompt.value = prompt || ''
  promptDialog.value?.showModal()
}
</script>

<template>
        <header class='page-head'><div><h1>任务管理</h1><p>视频任务列表、进度、预览、下载与删除。每 30 秒自动刷新。</p><div class='endpoints'><code>GET /v1/videos</code><code>GET /v1/videos/{id}</code><code>DELETE /v1/videos/{id}</code></div></div><button class='primary' :disabled='s.jobsLoading' @click='s.loadJobs'>{{ s.jobsLoading ? '刷新中…' : '刷新' }}</button></header>
        <p v-if='s.jobsError' class='error'>{{ s.jobsError }}</p>
        <p v-if='s.jobError' class='error'>{{ s.jobError }}</p>
        <div class='task-layout'>
          <section class='cards one-col'>
            <article v-for='j in s.jobs' :key='s.jobId(j)' class='card' :class='{ selected: s.selectedJob === s.jobId(j) }' @click='s.openJob(s.jobId(j))'>
              <div class='card-top'><h2>{{ s.jobId(j) }}</h2><span class='badge'>{{ s.jobStatus(j) }}</span></div>
              <p class='muted' :title='j.prompt || ""' style='white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer' @click.stop='openPromptDialog(j.prompt)'>{{ j.prompt || '' }}</p>
              <p v-if='j.progress !== undefined' class='muted'>progress {{ j.progress }}%</p>
              <p class='muted'>生成用时 {{ s.formatJobElapsed(j) }}<span v-if='j.created_at'> · 创建 {{ s.formatDate(j.created_at) }}</span><span v-if='j.completed_at'> · 完成 {{ s.formatDate(j.completed_at) }}</span></p>
              <p class='muted' style='font-size:12px'>墙钟时间 {{ s.formatJobStage(j, 'wall_ms') }} · DiT 采样阶段 {{ s.formatJobStage(j, 'dit_ms') }} · 解码阶段 {{ s.formatJobStage(j, 'decode_ms') }} · 编码阶段 {{ s.formatJobStage(j, 'encode_ms') }} · 实际帧数量 {{ s.jobActualFrames(j) }}</p>
            </article>
            <div v-if='!s.jobs.length && !s.jobsLoading' class='empty'>暂无任务。先到“视频生成”提交一个任务。</div>
          </section>
          <section class='panel'>
            <template v-if='s.selectedJob'>
              <div class='card-top'><h2>{{ s.selectedJob }}</h2><span class='badge'>{{ s.jobStatus(s.jobDetail) }}</span></div>
              <p v-if='s.jobDetail' class='muted'>生成用时 {{ s.formatJobElapsed(s.jobDetail) }}<span v-if='s.jobDetail.created_at'> · 创建 {{ s.formatDate(s.jobDetail.created_at) }}</span><span v-if='s.jobDetail.completed_at'> · 完成 {{ s.formatDate(s.jobDetail.completed_at) }}</span></p>
              <video v-if='s.jobDone' class='job-video' controls playsinline :src='"/v1/videos/" + encodeURIComponent(s.selectedJob) + "/content"'></video>
              <img v-else-if='s.jobRunning' class='job-video' alt='preview' :src='"/v1/videos/" + encodeURIComponent(s.selectedJob) + "/preview?t=" + Date.now()' />
              <div class='row'>
                <button class='secondary' @click='s.openJob(s.selectedJob)'>刷新详情</button>
                <a v-if='s.jobDone' class='secondary link' :href='"/v1/videos/" + encodeURIComponent(s.selectedJob) + "/content"' download>下载 MP4</a>
                <button class='danger' @click='s.deleteJob(s.selectedJob)'>删除任务</button>
              </div>
              <div v-if='s.jobDone' style='display:grid;gap:12px;border-top:1px solid #dbe3ee;padding-top:16px;margin-top:12px'>
                <div><h2>Remix 重新生成</h2><p class='muted'>基于当前已完成视频提交新任务。Remix 已移到独立页面，可在那里选择源任务、填写参数并预览请求。</p></div>
                <div><button class='primary' type='button' @click='s.goRemix(s.selectedJob)'>打开 Remix 页面</button></div>
              </div>
              <pre>{{ s.jobJson }}</pre>
            </template>
            <p v-else class='muted'>点击左侧任务查看详情。</p>
          </section>
        </div>
        <dialog ref='promptDialog' style='width:min(720px,calc(100vw - 32px));max-height:calc(100vh - 32px);border:1px solid #dbe3ee;border-radius:16px;padding:20px;box-shadow:0 24px 60px rgba(15,23,42,.25)' @click.self='promptDialog.close()'>
          <div class='card-top'><h2>完整提示词</h2><button class='secondary' type='button' @click='promptDialog.close()'>关闭</button></div>
          <pre style='margin:16px 0 0;white-space:pre-wrap;word-break:break-word;overflow:auto;max-height:calc(100vh - 160px);line-height:1.7'>{{ fullPrompt || '（无提示词）' }}</pre>
        </dialog>
</template>
