import React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'success' | 'danger' | 'warning' | 'gray' | 'info'
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className = '', variant = 'primary', ...props }, ref) => {
    const variantClasses = {
      primary: 'bg-primary/15 text-primary',
      success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
      danger: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
      warning: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
      gray: 'bg-muted text-muted-foreground',
      info: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    }

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium',
          variantClasses[variant],
          className
        )}
        {...props}
      />
    )
  }
)

Badge.displayName = 'Badge'

export { Badge }
