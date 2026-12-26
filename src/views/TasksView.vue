<script setup>
import { useAppState } from '../composables/useAppState.js'

const s = useAppState()
</script>

<template>
        <header class='page-head'><div><h1>任务管理</h1><p>视频任务列表、进度、预览、下载与删除。每 5 秒自动刷新。</p><div class='endpoints'><code>GET /v1/videos</code><code>GET /v1/videos/{id}</code><code>DELETE /v1/videos/{id}</code><code>POST /v1/videos/{id}/remix</code></div></div><button class='primary' :disabled='s.jobsLoading' @click='s.loadJobs'>{{ s.jobsLoading ? '刷新中…' : '刷新' }}</button></header>
        <p v-if='s.jobsError' class='error'>{{ s.jobsError }}</p>
        <p v-if='s.jobError' class='error'>{{ s.jobError }}</p>
        <div class='task-layout'>
          <section class='cards one-col'>
            <article v-for='j in s.jobs' :key='s.jobId(j)' class='card' :class='{ selected: s.selectedJob === s.jobId(j) }' @click='s.openJob(s.jobId(j))'>
              <div class='card-top'><h2>{{ s.jobId(j) }}</h2><span class='badge'>{{ s.jobStatus(j) }}</span></div>
              <p class='muted'>{{ j.prompt || '' }}</p>
              <p v-if='j.progress !== undefined' class='muted'>progress {{ j.progress }}%</p>
            </article>
            <div v-if='!s.jobs.length && !s.jobsLoading' class='empty'>暂无任务。先到“视频生成”提交一个任务。</div>
          </section>
          <section class='panel'>
            <template v-if='s.selectedJob'>
              <div class='card-top'><h2>{{ s.selectedJob }}</h2><span class='badge'>{{ s.jobStatus(s.jobDetail) }}</span></div>
              <video v-if='s.jobDone' class='job-video' controls playsinline :src='"/v1/videos/" + encodeURIComponent(s.selectedJob) + "/content"'></video>
              <img v-else-if='s.jobRunning' class='job-video' alt='preview' :src='"/v1/videos/" + encodeURIComponent(s.selectedJob) + "/preview?t=" + Date.now()' />
              <div class='row'>
                <button class='secondary' @click='s.openJob(s.selectedJob)'>刷新详情</button>
                <a v-if='s.jobDone' class='secondary link' :href='"/v1/videos/" + encodeURIComponent(s.selectedJob) + "/content"' download>下载 MP4</a>
                <button class='danger' @click='s.deleteJob(s.selectedJob)'>删除任务</button>
              </div>
              <div v-if='s.jobDone' style='display:grid;gap:12px;border-top:1px solid #dbe3ee;padding-top:16px;margin-top:12px'>
                <div><h2>Remix 重新生成</h2><p class='muted'>基于当前已完成视频提交新任务，服务端会附加源 MP4 并设置 remixed_from_video_id。留空的可选参数使用服务端或源任务默认值。</p><div class='endpoints'><code>POST /v1/videos/{id}/remix</code></div></div>
                <label class='field'><span>Remix Prompt 提示词 *</span><textarea v-model='s.remixPrompt' rows='4' placeholder='描述希望如何修改这段视频'></textarea></label>
                <div class='grid3'>
                  <label class='field'><span>画面尺寸 size（可选）</span><input v-model='s.remixSize' placeholder='例如 736x1280 或 0.92mp' /></label>
                  <label class='field'><span>时长 seconds（可选）</span><input v-model='s.remixSeconds' type='number' min='0.1' step='0.1' placeholder='留空使用默认值' /></label>
                  <label class='field'><span>质量 steps（可选）</span><input v-model='s.remixSteps' type='number' min='1' step='1' placeholder='留空使用默认值' /></label>
                </div>
                <label class='field'><span>Seed 随机种子（可选，留空使用默认值）</span><input v-model='s.remixSeed' type='number' placeholder='例如 42' /></label>
                <p v-if='s.remixError' class='error'>{{ s.remixError }}</p>
                <pre v-if='s.remixResult'>{{ JSON.stringify(s.remixResult, null, 2) }}</pre>
                <div><button class='primary' type='button' :disabled='s.remixing' @click='s.remixJob'>{{ s.remixing ? '提交 Remix 中…' : '提交 Remix（异步）' }}</button></div>
              </div>
              <pre>{{ s.jobJson }}</pre>
            </template>
            <p v-else class='muted'>点击左侧任务查看详情。</p>
          </section>
        </div>
</template>
