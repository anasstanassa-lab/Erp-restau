import React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, type = 'text', ...props }, ref) => (
    <div className="w-full">
      {label ? (
        <label className="mb-2 block text-sm font-medium text-foreground">{label}</label>
      ) : null}
      <input
        type={type}
        ref={ref}
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-destructive' : '',
          className
        )}
        {...props}
      />
      {error ? <p className="mt-1 text-sm text-destructive">{error}</p> : null}
      {helperText && !error ? (
        <p className="mt-1 text-sm text-muted-foreground">{helperText}</p>
      ) : null}
    </div>
  )
)

Input.displayName = 'Input'

export { Input }
