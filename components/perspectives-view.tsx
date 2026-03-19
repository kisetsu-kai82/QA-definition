'use client'

import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import type { Category, Priority, TestPerspective } from '@/lib/types'

const CATEGORY_LABELS: Record<Category, string> = {
  functional: '機能',
  'edge-case': 'エッジケース',
  error: 'エラー',
  'non-functional': '非機能',
}

const CATEGORY_COLORS: Record<Category, string> = {
  functional: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  'edge-case': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  error: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  'non-functional': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
}

const PRIORITY_LABELS: Record<Priority, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

const PRIORITY_COLORS: Record<Priority, string> = {
  high: 'destructive',
  medium: 'secondary',
  low: 'outline',
}

type Props = {
  perspectives: TestPerspective[]
  onToggle: (id: string, checked: boolean) => void
}

export function PerspectivesView({ perspectives, onToggle }: Props) {
  if (perspectives.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        テスト観点がありません
      </div>
    )
  }

  const checkedCount = perspectives.filter((p) => p.checked).length

  // Group by category
  const grouped = perspectives.reduce<Partial<Record<Category, TestPerspective[]>>>(
    (acc, p) => {
      if (!acc[p.category]) acc[p.category] = []
      acc[p.category]!.push(p)
      return acc
    },
    {}
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>全 {perspectives.length} 件</span>
        <span>確認済み: {checkedCount}/{perspectives.length}</span>
      </div>

      {(Object.keys(CATEGORY_LABELS) as Category[]).map((category) => {
        const items = grouped[category]
        if (!items || items.length === 0) return null

        return (
          <div key={category} className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[category]}`}
              >
                {CATEGORY_LABELS[category]}
              </span>
              <span className="text-xs text-muted-foreground">{items.length}件</span>
            </div>

            <div className="space-y-2 pl-1">
              {items.map((perspective) => (
                <div
                  key={perspective.id}
                  className={`flex gap-3 p-3 rounded-lg border transition-colors ${
                    perspective.checked
                      ? 'bg-muted/50 border-muted'
                      : 'bg-background border-border hover:border-primary/50'
                  }`}
                >
                  <Checkbox
                    id={perspective.id}
                    checked={perspective.checked}
                    onCheckedChange={(checked) =>
                      onToggle(perspective.id, checked as boolean)
                    }
                    className="mt-0.5 shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start gap-2 flex-wrap">
                      <label
                        htmlFor={perspective.id}
                        className={`text-sm font-medium cursor-pointer flex-1 ${
                          perspective.checked ? 'line-through text-muted-foreground' : ''
                        }`}
                      >
                        {perspective.title}
                      </label>
                      <Badge
                        variant={PRIORITY_COLORS[perspective.priority] as 'destructive' | 'secondary' | 'outline'}
                        className="shrink-0 text-xs"
                      >
                        優先度: {PRIORITY_LABELS[perspective.priority]}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {perspective.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Separator />
          </div>
        )
      })}
    </div>
  )
}
