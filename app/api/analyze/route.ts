import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { z } from 'zod'
import { SYSTEM_PROMPT, buildUserPrompt } from '@/lib/prompts'
import type { InputType } from '@/lib/types'

const client = new Anthropic()

// Zod schema for structured output
const TestPerspectiveSchema = z.object({
  perspectives: z.array(
    z.object({
      id: z.string(),
      category: z.enum(['functional', 'edge-case', 'error', 'non-functional']),
      title: z.string(),
      description: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
      checked: z.boolean(),
    })
  ),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { inputType, inputText } = body as {
      inputType: InputType
      inputText: string
    }

    if (!inputType || !inputText?.trim()) {
      return Response.json(
        { error: 'inputType と inputText は必須です' },
        { status: 400 }
      )
    }

    const userPrompt = buildUserPrompt(inputType, inputText)

    const response = await client.messages.parse({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
      output_config: {
        format: zodOutputFormat(TestPerspectiveSchema),
      },
    })

    const parsed = response.parsed_output
    if (!parsed) {
      return Response.json(
        { error: 'AIからの応答の解析に失敗しました' },
        { status: 500 }
      )
    }

    // Ensure each perspective has a unique id
    const perspectives = parsed.perspectives.map((p, i) => ({
      ...p,
      id: p.id || crypto.randomUUID(),
      checked: false,
    }))

    return Response.json({ perspectives })
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return Response.json(
        { error: 'ANTHROPIC_API_KEY が無効です' },
        { status: 401 }
      )
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json(
        { error: 'APIレート制限に達しました。しばらく待ってから再試行してください' },
        { status: 429 }
      )
    }
    if (error instanceof Anthropic.APIError) {
      return Response.json(
        { error: `APIエラー (${error.status}): ${error.message}` },
        { status: 500 }
      )
    }
    console.error('Unexpected error:', error)
    return Response.json(
      { error: '予期しないエラーが発生しました' },
      { status: 500 }
    )
  }
}
