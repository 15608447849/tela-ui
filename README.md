# tela-ui

`tela serve` 的 Web 控制台，基于 Vue 3 + Vite。用于查看服务与模型状态，并通过浏览器完成图片生成、图片编辑、视频生成、任务管理、Remix 重新生成和素材库管理。

![tela-ui 界面截图](screenshot.png)

> 截图为本地运行界面：左侧为服务状态与功能菜单，右侧为服务健康信息、GPU/显存占用及模型列表。

## 功能

- **服务状态**：查看健康状态、GPU、模型驻留、就绪状态、任务队列、版本和显存占用；支持释放显存（`POST /free`）。
- **模型查询**：查询 `.safetensors` 检查点、能力、放大模型信息和 `refmods` 参考模块包，并可查看单个模型详情。
- **图片生成**：填写提示词与生成参数，支持参考素材 `@` 引用、请求 JSON 预览和结果预览。
- **图片编辑**：上传待编辑图片及参考图，支持蒙版等编辑参数。
- **视频生成**：填写提示词与视频参数，支持参考图片/视频/音频、首尾帧、高级参数和请求 JSON 预览。
- **任务管理**：查看视频任务状态与详情，预览或下载已完成视频，删除任务。
- **Remix 重新生成**：基于已完成视频任务修改提示词和参数后重新生成。
- **素材库**：通过 OSS 管理图片、视频和音频素材，支持上传、预览、复制 URL 和删除。
- **移动端适配**：窄屏下使用顶部标题栏与底部导航，并优化表单、卡片和弹窗布局。

## 运行环境

- Node.js 与 npm
- 已启动的 `tela serve`，默认地址：`http://127.0.0.1:8765`
- 如需使用素材库，还需配置阿里云 OSS

## 快速开始

```bash
npm install
npm run dev
```

浏览器访问 `http://localhost:5173/`。构建并预览生产版本：

```bash
npm run build
npm run preview
```

预览服务默认地址为 `http://127.0.0.1:4173/`。

## 后端连接

开发与预览服务器会将 `/health`、`/free` 和 `/v1` 请求代理到 `http://127.0.0.1:8765`。主要接口包括模型查询、图片生成与编辑、视频任务创建/查询/下载/删除及 Remix。更完整的说明见 [`serve.md`](serve.md)。

## 素材库 OSS 配置

素材库接口由 Vite Node 进程提供，前端只调用 `/api/materials*`。在项目根目录 `.env` 中配置以下变量，修改后重启 Vite；请勿将包含真实密钥的 `.env` 提交到版本库。

```dotenv
OSS_ENDPOINT=
OSS_REGION=
OSS_BUCKET=
OSS_ACCESS_KEY_ID=
OSS_ACCESS_KEY_SECRET=
OSS_CDN_BASE=
OSS_PREFIX=cus-ui/refs/
```

其中 `OSS_ENDPOINT`、`OSS_BUCKET`、`OSS_ACCESS_KEY_ID`、`OSS_ACCESS_KEY_SECRET` 和 `OSS_CDN_BASE` 为必填项。

## 项目结构

```text
.
├── public/favicon.svg
├── src/
│   ├── App.vue
│   ├── main.js
│   ├── style.css
│   ├── composables/useAppState.js
│   └── views/
├── index.html
├── package.json
├── screenshot.png
├── serve.md
└── vite.config.js
```

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器（`127.0.0.1:5173`） |
| `npm run build` | 构建生产版本到 `dist/` |
| `npm run preview` | 预览生产构建（`127.0.0.1:4173`） |
