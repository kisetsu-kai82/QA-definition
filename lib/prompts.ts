import type { InputType } from './types'

export const SYSTEM_PROMPT = `You are a senior QA engineer with extensive expertise in test design and quality assurance.
Analyze the provided input and generate comprehensive test perspectives covering all relevant quality dimensions.

For each test perspective, identify:
- The appropriate category (functional, edge-case, error, non-functional)
- A concise Japanese title
- A detailed Japanese description of what to test and how
- The priority level (high, medium, low) based on risk and impact

Categories:
- functional: 正常系の機能テスト（コア機能が期待通り動作するか）
- edge-case: 境界値・特殊な入力・限界条件のテスト
- error: エラーハンドリング・無効入力・障害シナリオのテスト
- non-functional: パフォーマンス・セキュリティ・ユーザビリティ・アクセシビリティのテスト

Generate 8-15 test perspectives that comprehensively cover all relevant test scenarios.`

export function buildUserPrompt(inputType: InputType, inputText: string): string {
  const templates: Record<InputType, string> = {
    requirements: `以下の要件書・仕様書を分析して、テスト観点を生成してください。

要件書・仕様書:
${inputText}

各機能・制約・条件に対して、機能テスト・エッジケース・エラーハンドリング・非機能要件の観点から網羅的なテスト観点を洗い出してください。`,

    'user-story': `以下のユーザーストーリーを分析して、テスト観点を生成してください。

ユーザーストーリー:
${inputText}

受け入れ条件を満たすためのテスト観点と、ユーザーが遭遇しうるエッジケースやエラーシナリオも含めて洗い出してください。`,

    bug: `以下のバグ報告を分析して、関連するテスト観点を生成してください。

バグ報告:
${inputText}

このバグの再現確認テストだけでなく、関連機能への影響・類似バグの予防・リグレッションテストの観点も含めてください。`,
  }

  return templates[inputType]
}
