# DefendIt Web (V1)

文字版 AI 答辩系统 — 登录、BYOK 大模型、文件上传、多轮追问、Dashboard。

## 本地运行

```bash
cd defendit-web
cp .env.example .env.local
# 填写 Supabase 与 LLM 配置
npm install
npm run dev
```

打开 http://localhost:3000

## 功能（V1）

- 邮箱登录 / 注册（Supabase Auth）
- 设置页：OpenAI 兼容 API Base URL、Model、API Key（加密存储）
- 中英双语界面切换
- 创建 Defense Session：上传 TXT / MD / PDF
- Pre-defense 分析 → 6–8 道答辩题 → 动态追问 → 答辩报告
- Dashboard：历史 session、Readiness、Weak Spots、推荐练习

## Supabase 配置

1. **Authentication → Providers → Email**：开启 Email，开发阶段建议关闭「Confirm email」以便即时登录。
2. 数据库 migration 见 `supabase/migrations/`（V1 扩展已应用到你的项目）。
3. Storage bucket `documents` 已存在。

## 环境变量

见 `.env.example`

## 技术栈

Next.js 16 · Supabase · Tailwind · Framer Motion · DeepSeek（OpenAI 兼容）
