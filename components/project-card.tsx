'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Project } from '@/lib/types'

type Props = {
  project: Project
}

export function ProjectCard({ project }: Props) {
  const totalPerspectives = project.analyses.reduce(
    (sum, a) => sum + a.perspectives.length,
    0
  )
  const checkedPerspectives = project.analyses.reduce(
    (sum, a) => sum + a.perspectives.filter((p) => p.checked).length,
    0
  )

  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardHeader className="pb-2">
          <CardTitle className="text-base line-clamp-1">{project.name}</CardTitle>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {project.description || '説明なし'}
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary">{project.analyses.length} 分析</Badge>
            {totalPerspectives > 0 && (
              <Badge variant="outline">
                {checkedPerspectives}/{totalPerspectives} 観点
              </Badge>
            )}
            <span className="text-xs text-muted-foreground ml-auto">
              {new Date(project.createdAt).toLocaleDateString('ja-JP')}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
