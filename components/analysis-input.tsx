'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { InputType, TestPerspective } from '@/lib/types'

type Props = {
  onAnalyze: (inputType: InputType, inputText: string, perspectives: TestPerspective[]) => void
}

const TAB_CONFIG: { value: InputType; label: string; placeholder: string }[] = [
  {
    value: 'requirements',
    label: '要件書',
    placeholder: '例）\nユーザーはメールアドレスとパスワードでログインできる。\nパスワードは8文字以上で英数字を含む必要がある。\nログイン失敗が5回続いた場合、アカウントをロックする。',
  },
  {
    value: 'user-story',
    label: 'ユーザーストーリー',
    placeholder: '例）\nAs a registered user,\nI want to reset my password via email,\nSo that I can regain access to my account.\n\n受け入れ条件:\n- メールアドレス入力フォームが表示される\n- 登録済みメールにリセットリンクが送信される\n- リンクは24時間で失効する',
  },
  {
    value: 'bug',
    label: 'バグ報告',
    placeholder: '例）\n【概要】決済完了後に確認メールが送信されない\n【再現手順】\n1. 商品をカートに追加する\n2. チェックアウトを完了する\n3. 決済が成功する\n4. 確認メールが届かない\n【期待動作】決済完了後5分以内に確認メールが届く\n【環境】Chrome 120, macOS',
  },
]

export function AnalysisInput({ onAnalyze }: Props) {
  const [activeTab, setActiveTab] = useState<InputType>('requirements')
  const [texts, setTexts] = useState<Record<InputType, string>>({
    requirements: '',
    'user-story': '',
    bug: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    const inputText = texts[activeTab].trim()
    if (!inputText) {
      setError('テキストを入力してください')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputType: activeTab, inputText }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'エラーが発生しました')
        return
      }

      onAnalyze(activeTab, inputText, data.perspectives)
    } catch {
      setError('ネットワークエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as InputType)}>
        <TabsList className="grid w-full grid-cols-3">
          {TAB_CONFIG.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {TAB_CONFIG.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="space-y-2">
            <Label htmlFor={`input-${tab.value}`}>{tab.label}の内容</Label>
            <Textarea
              id={`input-${tab.value}`}
              placeholder={tab.placeholder}
              value={texts[tab.value]}
              onChange={(e) =>
                setTexts((prev) => ({ ...prev, [tab.value]: e.target.value }))
              }
              rows={12}
              className="resize-none font-mono text-sm"
            />
          </TabsContent>
        ))}
      </Tabs>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <Button
        onClick={handleAnalyze}
        disabled={loading || !texts[activeTab].trim()}
        className="w-full"
      >
        {loading ? 'AI分析中...' : 'テスト観点を生成'}
      </Button>
    </div>
  )
}
