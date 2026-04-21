import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  actionTo?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionTo,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-card-foreground">
      <Icon className="mx-auto mb-4 h-12 w-12 text-muted-foreground/60" />
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      {actionLabel && (onAction || actionTo) ? (
        <div className="mt-6">
          {actionTo ? (
            <Link to={actionTo}>
              <Button type="button">{actionLabel}</Button>
            </Link>
          ) : (
            <Button type="button" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  )
}
