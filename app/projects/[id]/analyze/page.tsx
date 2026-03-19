'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useStore } from '@/lib/store'
import { AnalysisInput } from '@/components/analysis-input'
import { PerspectivesView } from '@/components/perspectives-view'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import type { InputType, TestPerspective } from '@/lib/types'

export default function AnalyzePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const project = useStore((s) => s.getProject(id))
  const addAnalysis = useStore((s) => s.addAnalysis)

  const [perspectives, setPerspectives] = useState<TestPerspective[] | null>(null)
  const [pendingInput, setPendingInput] = useState<{
    inputType: InputType
    inputText: string
  } | null>(null)
  const [saved, setSaved] = useState(false)

  if (!project) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <p className="text-muted-foreground">プロジェクトが見つかりません</p>
        <Link href="/" className={buttonVariants({ variant: 'link' }) + ' px-0 mt-2'}>
          ダッシュボードに戻る
        </Link>
      </main>
    )
  }

  const handleAnalyze = (
    inputType: InputType,
    inputText: string,
    result: TestPerspective[]
  ) => {
    setPerspectives(result)
    setPendingInput({ inputType, inputText })
    setSaved(false)
  }

  const handleToggle = (perspectiveId: string, checked: boolean) => {
    if (!perspectives) return
    setPerspectives((prev) =>
      prev!.map((p) => (p.id === perspectiveId ? { ...p, checked } : p))
    )
  }

  const handleSave = () => {
    if (!perspectives || !pendingInput) return
    addAnalysis(id, {
      projectId: id,
      inputType: pendingInput.inputType,
      inputText: pendingInput.inputText,
      perspectives,
    })
    setSaved(true)
    setTimeout(() => router.push(`/projects/${id}`), 500)
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-6">
        <Link
          href={`/projects/${id}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← {project.name} に戻る
        </Link>
      </div>

      <h1 className="text-xl font-bold mb-6">テスト分析</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">入力</CardTitle>
          </CardHeader>
          <CardContent>
            <AnalysisInput onAnalyze={handleAnalyze} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">生成されたテスト観点</CardTitle>
            {perspectives && perspectives.length > 0 && !saved && (
              <Button size="sm" onClick={handleSave}>
                保存
              </Button>
            )}
            {saved && (
              <span className="text-sm text-green-600">保存しました</span>
            )}
          </CardHeader>
          <CardContent>
            {perspectives === null ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                左のフォームから分析を実行すると<br />テスト観点がここに表示されます
              </div>
            ) : (
              <PerspectivesView
                perspectives={perspectives}
                onToggle={handleToggle}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
