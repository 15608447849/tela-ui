<script setup>
import { useAppState } from '../composables/useAppState.js'

const s = useAppState()
</script>

<template>
        <header class='page-head'><div><h1>视频生成</h1><p>提交异步视频任务，提交后自动跳转到任务管理查看进度。</p><div class='endpoints'><code>POST /v1/videos</code></div></div></header>
        <section class='panel'>
          <div class='field'><span>Prompt 提示词 * <small class='muted'>输入 @ 可引用 Ref 参考文件 / 素材库资源，↑↓ 选择，Enter 确认</small></span><div style='position:relative'><textarea :ref='el => s.promptTextarea = el' v-model='s.prompt' rows='5' placeholder='A red panda walks through a bamboo forest, cinematic light（输入 @ 引用资源）' @input='s.updateMention' @click='s.updateMention' @keyup='s.updateMention' @keydown='s.onPromptKeydown' @blur='s.mentionOpen = false'></textarea><div v-if='s.mentionOpen' style='position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:30;background:#fff;border:1px solid #dbe3ee;border-radius:12px;box-shadow:0 16px 40px rgba(15,23,42,.16);overflow:hidden;max-height:320px;overflow-y:auto'><button v-for='(r, i) in s.filteredMentionResources' :key='r.id' type='button' :style="{ display:'flex', alignItems:'center', gap:'10px', width:'100%', padding:'9px 12px', border:'0', textAlign:'left', cursor:'pointer', background:i === s.mentionIndex ? '#eff6ff' : '#fff' }" @mouseenter='s.mentionIndex = i' @mousedown.prevent='s.selectMention(r)'><img v-if='r.thumb' :src='r.thumb' :alt='r.label' style='width:38px;height:38px;object-fit:cover;border-radius:8px;background:#f1f5f9;flex:0 0 auto' /><span v-else style='width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#eff6ff;color:#2563eb;font-size:19px;flex:0 0 auto'>{{ r.kind === 'video' ? '▶' : r.kind === 'audio' ? '♪' : r.kind === 'image' ? '▣' : '▦' }}</span><span style='min-width:0;flex:1'><span style='display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#0f172a;font-size:14px'>@{{ r.label }}</span><small style='color:#64748b'>{{ r.detail }} · {{ r.kind }}</small></span></button><div v-if='!s.filteredMentionResources.length' style='padding:14px;color:#64748b;font-size:14px'>暂无匹配资源。请先在下方上传 Ref 参考文件，或到素材库添加素材后再输入 @ 引用。</div></div></div><div v-if='s.mentionedResources.length' style='display:flex;flex-wrap:wrap;gap:8px;margin-top:2px'><span v-for='r in s.mentionedResources' :key='r.id' style='display:inline-flex;align-items:center;gap:7px;max-width:100%;padding:5px 8px 5px 5px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;border-radius:99px;font-size:13px'><img v-if='r.thumb' :src='r.thumb' :alt='r.label' style='width:24px;height:24px;object-fit:cover;border-radius:50%;background:#fff' /><span v-else>{{ r.kind === 'video' ? '▶' : r.kind === 'audio' ? '♪' : r.kind === 'image' ? '▣' : '▦' }}</span><span style='white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>@{{ r.label }}</span><button type='button' title='移除引用' style='border:0;background:transparent;color:#2563eb;cursor:pointer;padding:0 2px;font-size:15px;line-height:1' @click='s.removeMention(r)'>×</button></span></div></div>
          <label class='field'><span>Negative prompt 负面提示词（可选）</span><input v-model='s.promptNeg' placeholder='可选' /></label>
          <div class='grid3'>
            <label class='field'><span>画面尺寸（可下拉选择或手输，如 544x960 或 0.92mp）</span><input v-model='s.size' list='video-size-options' placeholder='544x960' /><datalist id='video-size-options'><option value='544x960' label='竖屏 544x960'></option><option value='960x544' label='横屏 960x544'></option><option value='736x736' label='方形 736x736'></option><option value='736x1312' label='竖屏 736x1312'></option><option value='1312x736' label='横屏 1312x736'></option><option value='0.92mp' label='0.92mp'></option></datalist></label>
            <label class='field'><span>时长 seconds（秒，可自定义；填写 frames 时以 frames 为准）</span><input v-model.number='s.seconds' type='number' min='0.1' step='0.1' list='video-seconds-options' placeholder='例如 5' /><datalist id='video-seconds-options'><option value='3' label='3 秒'></option><option value='5' label='5 秒'></option><option value='8' label='8 秒'></option><option value='10' label='10 秒'></option><option value='15' label='15 秒'></option></datalist></label>
            <label class='field'><span>质量 steps（步数，可自定义）</span><input v-model.number='s.steps' type='number' min='1' step='1' list='video-steps-options' placeholder='例如 20' /><datalist id='video-steps-options'><option value='12' label='快速 12'></option><option value='20' label='标准 20'></option><option value='30' label='精细 30'></option></datalist></label>
          </div>
          <label class='field'><span>Seed 随机种子（可选，留空随机）</span><input v-model='s.seed' type='number' placeholder='例如 42' /></label>
          <div class='row' style='align-items:center;gap:8px;flex-wrap:wrap'><span>参考模式（互斥）：</span><button class='secondary' type='button' :style="s.videoRefMode === 'refs' ? 'border-color:#2563eb;color:#2563eb;font-weight:700' : ''" @click="s.setVideoRefMode('refs')">普通引用 refs</button><button class='secondary' type='button' :style="s.videoRefMode === 'frames' ? 'border-color:#2563eb;color:#2563eb;font-weight:700' : ''" @click="s.setVideoRefMode('frames')">首尾帧 first/last_frame</button><label style='display:flex;align-items:center;gap:6px;font-size:14px'><input type='checkbox' v-model='s.videoUploadOss' />提交前上传文件到 OSS 素材库</label><span class='muted'>本地文件以 multipart/form-data 提交到 /v1/videos；客户端校验：图片无明确固定张数上限、视频最多 16、独立音频最多 16、默认请求体最多 256 MiB</span></div>
          <div class='row'><button class='secondary' type='button' @click='s.showVideoAdvanced = !s.showVideoAdvanced'>{{ s.showVideoAdvanced ? '收起高级参数' : '展开高级参数（serve.md 自定义参数）' }}</button></div>
          <template v-if='s.showVideoAdvanced'>
            <p class='muted'>以下均为可选，留空使用服务端默认值。frames 填写后将替代 seconds；options 每行一个 key=value；shots/pins/自定义 JSON 需为合法 JSON。</p>
            <div class='grid3'>
              <label class='field'><span>model 模型（可选）</span><input v-model='s.videoModel' placeholder='留空使用默认模型' /></label>
              <label class='field'><span>cfg（可选）</span><input v-model='s.videoCfg' type='number' step='0.1' placeholder='留空默认' /></label>
              <label class='field'><span>frames 帧数（可选，替代 seconds）</span><input v-model='s.videoFrames' type='number' step='1' placeholder='例如 73' /></label>
            </div>
            <div class='grid3'>
              <label class='field'><span>sampler 采样器（可选）</span><input v-model='s.videoSampler' placeholder='留空默认' /></label>
              <label class='field'><span>audio 音频（可选）</span><select v-model='s.videoAudio'><option value=''>默认（不指定）</option><option value='generate'>generate（生成音频）</option><option value='none'>none（无音频）</option><option value='forced'>forced（强制音频）</option></select></label>
              <label class='field'><span>preview 预览（可选）</span><input v-model='s.videoPreview' placeholder='true / false / auto / linear / vae' /></label>
            </div>
            <div class='grid3'>
              <label class='field'><span>crf（0~51，可选）</span><input v-model='s.videoCrf' type='number' min='0' max='51' step='1' placeholder='留空默认' /></label>
              <label class='field'><span>pix_fmt（可选）</span><select v-model='s.videoPixFmt'><option value=''>留空默认</option><option value='yuv420p'>yuv420p</option><option value='yuv444p'>yuv444p</option></select></label>
              <label class='field'><span>video_codec（可选）</span><input v-model='s.videoCodec' placeholder='留空默认' /></label>
            </div>
            <div class='grid3'>
              <label class='field'><span>video_preset（可选）</span><input v-model='s.videoPreset' placeholder='留空默认' /></label>
              <label class='field'><span>window_frames（可选）</span><input v-model='s.videoWindowFrames' type='number' step='1' placeholder='留空默认' /></label>
              <label class='field'><span>window_overlap（可选）</span><input v-model='s.videoWindowOverlap' type='number' step='1' placeholder='留空默认' /></label>
            </div>
            <div class='grid3'>
              <label class='field'><span>window_blend（可选）</span><input v-model='s.videoWindowBlend' type='number' step='0.01' placeholder='留空默认' /></label>
              <label class='field'><span>window_rope（可选）</span><input v-model='s.videoWindowRope' placeholder='数字或字符串' /></label>
              <label class='field'><span>keyframe_until（可选）</span><input v-model='s.videoKeyframeUntil' type='number' step='0.1' placeholder='留空默认' /></label>
            </div>
            <div v-if="s.videoRefMode === 'frames'" class='grid3'>
              <div class='field'><span>first_frame 首帧（可选，上传图片）</span><input type='file' accept='image/*' @change="s.onFrameFile($event, 'first')" /><div v-if='s.videoFirstFrame' style='display:flex;align-items:center;gap:8px;margin-top:6px'><img v-if='s.videoFirstFrame.startsWith("data:image")' :src='s.videoFirstFrame' alt='first_frame' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9' /><span :title='s.videoFirstFrameName' style='font-size:12px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ s.videoFirstFrameName || '已设置首帧' }}</span><button class='link-btn' type='button' @click="s.clearFrame('first')">移除</button></div><input v-model='s.videoFirstFrame' placeholder='或粘贴 data URI/路径' style='margin-top:6px' /></div>
              <div class='field'><span>last_frame 尾帧（可选，上传图片）</span><input type='file' accept='image/*' @change="s.onFrameFile($event, 'last')" /><div v-if='s.videoLastFrame' style='display:flex;align-items:center;gap:8px;margin-top:6px'><img v-if='s.videoLastFrame.startsWith("data:image")' :src='s.videoLastFrame' alt='last_frame' style='width:56px;height:56px;object-fit:cover;border-radius:7px;background:#f1f5f9' /><span :title='s.videoLastFrameName' style='font-size:12px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ s.videoLastFrameName || '已设置尾帧' }}</span><button class='link-btn' type='button' @click="s.clearFrame('last')">移除</button></div><input v-model='s.videoLastFrame' placeholder='或粘贴 data URI/路径' style='margin-top:6px' /></div>
            </div>
            <label class='field'><span>options 附加选项（可选，每行一个 key=value，如 lora=none）</span><textarea v-model='s.videoOptions' rows='3' placeholder='lora=none'></textarea></label>
            <label class='field'><span>shots 分镜（可选，JSON 数组）</span><textarea v-model='s.videoShots' rows='3' placeholder='[{&quot;prompt&quot;:&quot;...&quot;}]'></textarea></label>
            <label class='field'><span>pins（可选，JSON）</span><textarea v-model='s.videoPins' rows='3' placeholder='可选 JSON'></textarea></label>
            <label class='field'><span>自定义 JSON 参数（可选，对象，将合并覆盖到请求体，如 remake/mask 等）</span><textarea v-model='s.videoCustomJson' rows='4' placeholder='{&quot;remake&quot;: true}'></textarea></label>
          </template>
          <label v-if="s.videoRefMode === 'refs'" class='field'><span>Ref 参考图/视频/音频文件（multipart 文件上传提交，可选同步 OSS）</span><input type='file' accept='image/*,video/*,audio/*' multiple @change='s.onRefFiles' /></label>
          <div v-if="s.videoRefMode === 'refs' && s.refFiles.length" style='display:flex;flex-wrap:wrap;gap:10px'>
            <article v-for='(f, i) in s.refFiles' :key='i' style='width:160px;padding:8px;border:1px solid #dbe3ee;border-radius:12px;background:#fff;text-align:center;box-shadow:0 2px 8px rgba(15,23,42,.05)'>
              <img v-if="s.refKind(f) === 'image'" :src='f.data || f.ossUrl' :alt='f.name' style='width:100%;height:96px;object-fit:cover;border-radius:8px;background:#f1f5f9;display:block' />
              <video v-else-if="s.refKind(f) === 'video'" :src='f.data || f.ossUrl' muted preload='metadata' style='width:100%;height:96px;object-fit:cover;border-radius:8px;background:#000;display:block'></video>
              <div v-else-if="s.refKind(f) === 'audio'" style='height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:8px;background:#eff6ff;color:#2563eb'>
                <span style='font-size:34px;line-height:1'>♪</span>
                <audio data-ref-audio :src='f.data || f.ossUrl' preload='metadata' @play='f.playing = true' @pause='f.playing = false' @ended='f.playing = false'></audio>
                <button class='secondary' type='button' style='padding:6px 14px' @click='s.toggleRefAudio($event, f)'>{{ f.playing ? '暂停' : '播放' }}</button>
              </div>
              <div v-else style='height:96px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#f1f5f9;color:#64748b;font-size:34px'>▦</div>
              <div :title='f.name' style='margin-top:7px;font-size:12px;line-height:1.3;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>{{ f.name }}</div>
              <div style='font-size:11px;color:#94a3b8'>{{ s.refKind(f) }}<span v-if='f.size'> · {{ s.formatBytes(f.size) }}</span><a v-if='f.ossUrl' :href='f.ossUrl' target='_blank' rel='noreferrer' style='margin-left:6px'>OSS</a></div>
              <button class='link-btn' type='button' style='font-size:11px;padding:2px 0 0' @click='s.refFiles.splice(i, 1)'>移除</button>
            </article>
          </div>
          <p v-if='s.submitError' class='error'>{{ s.submitError }}</p>
          <pre v-if='s.submitResult'>{{ JSON.stringify(s.submitResult, null, 2) }}</pre>
          <button class='primary' :disabled='s.submitting' @click='s.submitVideo'>{{ s.submitting ? '提交中…' : '提交生成（异步）' }}</button>
        </section>
</template>
