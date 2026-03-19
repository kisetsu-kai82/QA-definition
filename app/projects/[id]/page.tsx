'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useStore } from '@/lib/store'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PerspectivesView } from '@/components/perspectives-view'
import type { InputType } from '@/lib/types'

const INPUT_TYPE_LABELS: Record<InputType, string> = {
  requirements: '要件書',
  'user-story': 'ユーザーストーリー',
  bug: 'バグ報告',
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const project = useStore((s) => s.getProject(id))
  const deleteProject = useStore((s) => s.deleteProject)
  const updatePerspective = useStore((s) => s.updatePerspective)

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

  const handleDelete = () => {
    if (confirm(`「${project.name}」を削除しますか？`)) {
      deleteProject(id)
      router.push('/')
    }
  }

  const sortedAnalyses = [...project.analyses].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  return (
    <main className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-6">
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← ダッシュボードに戻る
        </Link>
      </div>

      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.description && (
            <p className="text-muted-foreground mt-1">{project.description}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            作成日: {new Date(project.createdAt).toLocaleDateString('ja-JP')}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Link href={`/projects/${id}/analyze`} className={buttonVariants()}>
            新しい分析
          </Link>
          <Button variant="outline" onClick={handleDelete}>
            削除
          </Button>
        </div>
      </div>

      {sortedAnalyses.length === 0 ? (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground mb-4">分析がまだありません</p>
          <Link href={`/projects/${id}/analyze`} className={buttonVariants()}>
            最初の分析を開始
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedAnalyses.map((analysis) => {
            const checkedCount = analysis.perspectives.filter((p) => p.checked).length
            return (
              <Card key={analysis.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <CardTitle className="text-base">
                      <Badge variant="outline" className="mr-2">
                        {INPUT_TYPE_LABELS[analysis.inputType]}
                      </Badge>
                      {new Date(analysis.createdAt).toLocaleString('ja-JP')}
                    </CardTitle>
                    <span className="text-sm text-muted-foreground">
                      {checkedCount}/{analysis.perspectives.length} 確認済み
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                    {analysis.inputText}
                  </p>
                </CardHeader>
                <CardContent>
                  <PerspectivesView
                    perspectives={analysis.perspectives}
                    onToggle={(perspectiveId, checked) =>
                      updatePerspective(id, analysis.id, perspectiveId, { checked })
                    }
                  />
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </main>
  )
}
