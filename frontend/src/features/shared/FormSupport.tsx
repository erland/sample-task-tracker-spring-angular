import type { ReactNode } from 'react'

export function FormCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <article className="card form-card">
      <div className="card-heading-row">
        <div>
          <h3>{title}</h3>
          {description ? <p className="muted-text">{description}</p> : null}
        </div>
      </div>
      {children}
    </article>
  )
}

export function FormActions({ children }: { children: ReactNode }) {
  return <div className="form-actions">{children}</div>
}
