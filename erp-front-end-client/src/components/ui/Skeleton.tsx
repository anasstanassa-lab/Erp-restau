import React from 'react'

const Skeleton: React.FC<{ className?: string; count?: number }> = ({
  className = 'h-12 w-full',
  count = 1,
}) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className={`animate-pulse rounded bg-muted ${className} ${i > 0 ? 'mt-4' : ''}`}
      />
    ))}
  </>
)

export { Skeleton }
