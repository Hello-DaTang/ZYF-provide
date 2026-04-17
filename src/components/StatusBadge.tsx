import type { ReactNode } from 'react'

interface StatusBadgeProps {
  children: ReactNode
  prefix?: string
  tone: string
}

export function StatusBadge({ children, prefix, tone }: StatusBadgeProps) {
  return (
    <span className={`status-badge tone-${tone}`}>
      {prefix ? <span className="status-badge__prefix">{prefix}</span> : null}
      <span>{children}</span>
    </span>
  )
}
