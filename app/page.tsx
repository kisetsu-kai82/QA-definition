'use client'

import Link from 'next/link'
import { useStore } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import { ProjectCard } from '@/components/project-card'

export default function DashboardPage() {
  const projects = useStore((s) => s.projects)

  return (
    <main className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">QA テスト分析ツール</h1>
          <p className="text-muted-foreground mt-1">
            AIがテスト観点を自動生成します
          </p>
        </div>
        <Link href="/projects/new" className={buttonVariants()}>
          新規プロジェクト
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-16 border rounded-lg">
          <p className="text-muted-foreground mb-4">プロジェクトがまだありません</p>
          <Link href="/projects/new" className={buttonVariants({ variant: 'outline' })}>
            最初のプロジェクトを作成
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...projects]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
        </div>
      )}
    </main>
  )
}
