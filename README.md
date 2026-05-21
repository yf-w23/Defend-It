# Defend-It

Defend-It 是一个文字版 AI 答辩系统。它不替你写作业，而是像一位严格的答辩官一样，围绕你已经完成的作业、报告、代码或论文持续追问，检查你是否真的能解释、辩护和改进自己的作品。

> AI examiner for your coursework. It does not give you answers. It finds out whether you can defend your own.

## 项目定位

AI 工具让学生更容易产出作业和报告，但也带来了一个关键问题：提交出来的内容，不一定真的能讲清楚。Defend-It 的目标不是生成答案，也不是检测 AI 痕迹，而是帮助用户验证自己是否理解作品本身。

系统会根据用户上传的材料生成答辩问题，并在用户回答后继续追问，最后给出准备度、薄弱点和练习建议。

## 核心功能

- 邮箱登录 / 注册，基于 Supabase Auth
- BYOK 模式，可在设置页配置 OpenAI 兼容 API 的 Base URL、Model 和 API Key
- API Key 加密存储
- 中英双语界面切换
- 上传 TXT、MD、PDF 材料创建 Defense Session
- Pre-defense 分析，生成 6 到 8 道贴合作业的答辩题
- 多轮追问，识别用户是否真正理解作品
- 答辩报告，包含 Readiness、Weak Spots 和推荐练习
- Dashboard 查看历史 session 和准备度变化

## Defense Pack

一次答辩围绕一个 Defense Pack 展开。用户可以上传：

| 材料 | 是否必需 | 用途 |
| --- | --- | --- |
| Student Work | 必需 | 用户自己的作业、报告、代码说明或论文 |
| Assignment Prompt | 推荐 | 帮助系统理解作业目标 |
| Rubric | 推荐 | 让问题和评分标准对齐 |
| Course Materials | 可选 | 提供课程语境，让追问更贴近课堂内容 |

上传内容越完整，系统越能生成贴合作业要求和课程语境的问题。

## 技术栈

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Supabase Auth / Database / Storage
- OpenAI-compatible LLM API
- Framer Motion

## 项目结构

```text
.
├── defendit-web/              # Next.js Web 应用
│   ├── src/app/               # App Router 页面和 API Routes
│   ├── src/components/        # UI、布局、主题和动效组件
│   ├── src/lib/               # Supabase、LLM、答辩逻辑、类型和工具函数
│   ├── scripts/               # 本地脚本
│   ├── supabase/migrations/   # 数据库迁移 SQL
│   ├── .env.example           # 环境变量模板
│   └── package.json
├── defendit-project.md        # 项目产品设计说明
├── homework1.pdf              # 示例/课程材料
└── report1.pdf                # 示例/课程材料
```

## 本地运行

进入 Web 应用目录：

```bash
cd defendit-web
```

安装依赖：

```bash
npm install
```

创建本地环境变量文件：

```bash
cp .env.example .env.local
```

填写 Supabase 和 LLM 配置后启动开发服务器：

```bash
npm run dev
```

打开：

```text
http://localhost:3000
```

## 环境变量

环境变量模板见 `defendit-web/.env.example`。

主要变量包括：

| 变量 | 说明 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | 服务端使用的 Supabase service role key |
| `ENCRYPTION_KEY` | 用于加密用户 API Key 的 64 位十六进制密钥 |
| `DEFAULT_LLM_BASE_URL` | 默认 OpenAI 兼容 API 地址 |
| `DEFAULT_LLM_API_KEY` | 默认 LLM API Key，可留空并让用户在设置页配置 |
| `DEFAULT_LLM_MODEL` | 默认模型名 |
| `NEXT_PUBLIC_APP_URL` | 应用访问地址 |

不要提交 `.env.local` 或真实密钥。

## Supabase 配置

1. 在 Supabase Authentication 中开启 Email 登录。
2. 开发阶段可以关闭 Confirm email，方便本地即时注册和登录。
3. 按顺序执行 `defendit-web/supabase/migrations/` 中的 SQL。
4. 确认存在用于上传材料的 Storage bucket：`documents`。

## 常用命令

在 `defendit-web` 目录下运行：

```bash
npm run dev      # 启动开发服务器
npm run build    # 生产构建
npm run start    # 启动生产服务
npm run lint     # 运行 ESLint
```

## 产品原则

- 不代写作业：用户必须先有自己的作品。
- 不做作弊检测：重点是理解能力，而不是判断文本来源。
- 先做好文字答辩：V1 不做语音口试。
- 窄而强：优先打磨问题质量、追问能力和评估协议。

## 许可证

当前仓库尚未声明开源许可证。如需公开分发或商业使用，请先补充许可证说明。
