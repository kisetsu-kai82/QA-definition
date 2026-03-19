@AGENTS.md

# QA テスト分析・観点作成ツール

## プロジェクト概要
QAエンジニアが仕様書・ユーザーストーリー・既存バグを入力すると、Claude APIが自動的にテスト観点を生成するWebアプリ。

## Tech Stack
- **Next.js 16** (App Router, TypeScript) — `AGENTS.md` の規約に従うこと
- **Tailwind CSS v4 + shadcn/ui v4** — UIコンポーネント
- **@anthropic-ai/sdk ^0.80** — Claude API (`claude-sonnet-4-6` モデル固定)
- **Zustand v5 + localStorage** — クライアント状態管理・永続化

## ディレクトリ規約
```
app/
  layout.tsx          # ルートレイアウト
  page.tsx            # Dashboard (Server Component)
  projects/
    new/page.tsx      # 新規プロジェクト作成 (Client Component)
    [id]/
      page.tsx        # プロジェクト詳細 (Client Component)
      analyze/page.tsx # テスト分析 (Client Component)
  api/
    analyze/route.ts  # POST /api/analyze — Claude API呼び出し
components/
  ui/                 # shadcn/ui (編集禁止)
  project-card.tsx
  analysis-input.tsx  # 入力フォーム (3タブ: 要件書/ユーザーストーリー/バグ)
  perspectives-view.tsx
lib/
  types.ts            # 型定義 (Project / Analysis / TestPerspective)
  store.ts            # Zustand store + localStorage永続化
  prompts.ts          # Claude プロンプトテンプレート
```

## データモデル (`lib/types.ts`)
- `InputType`: `'requirements' | 'user-story' | 'bug'`
- `Category`: `'functional' | 'edge-case' | 'error' | 'non-functional'`
- `Priority`: `'high' | 'medium' | 'low'`
- `Project { id, name, description, createdAt, analyses[] }`
- `Analysis { id, projectId, inputType, inputText, perspectives[], createdAt }`
- `TestPerspective { id, category, title, description, priority, checked }`

## コーディング規約

### Server / Client Components
- データ取得が不要なインタラクティブUI → `'use client'`
- localStorage / Zustand を使うコンポーネント → 必ず `'use client'`
- API Route (`app/api/**/route.ts`) はサーバーサイドのみ — `ANTHROPIC_API_KEY` はここで使用

### Next.js 15+ 注意事項
- Dynamic Route の `params` は **Promise** → `const { id } = await params` で解決
- Route Handler は Web API (`Request` / `Response.json()`) を使用
- `context.params` 型: `{ params: Promise<{ id: string }> }`

### shadcn/ui v4 注意事項
- `@base-ui/react` ベースのため `asChild` プロパティは **非対応**
- Link をボタンスタイルにする場合は `buttonVariants` を直接使用:
  ```tsx
  import { buttonVariants } from '@/components/ui/button'
  <Link href="..." className={buttonVariants({ variant: 'outline' })}>text</Link>
  ```

### Anthropic SDK 使用パターン
```typescript
import Anthropic from '@anthropic-ai/sdk'
const client = new Anthropic() // ANTHROPIC_API_KEY は自動読み込み
const message = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 4096,
  system: SYSTEM_PROMPT,
  messages: [{ role: 'user', content: userPrompt }],
})
```

### API レスポンス形式
`POST /api/analyze` → `{ perspectives: TestPerspective[] }`
エラー時 → `{ error: string }` (HTTP 4xx/5xx)

### 環境変数
- `ANTHROPIC_API_KEY` — `.env.local` に設定 (必須)

## 起動
```bash
npm run dev   # http://localhost:3000
```
