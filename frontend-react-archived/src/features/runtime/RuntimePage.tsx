import { useEffect, useState } from 'react'
import { fetchHealth } from '../../api/client'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import type { HealthResponse } from '../../types/api'

export function RuntimePage() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHealth()
      .then((data) => setHealth(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section>
      <PageHeader
        title="Runtime check"
        description="A lightweight backend connectivity check for the shell and local docker setup."
      />

      {loading ? <LoadingState message="Checking backend runtime status…" /> : null}
      {error ? <StatusMessage title="Runtime check failed" message={error} tone="error" /> : null}

      {health ? (
        <section className="card detail-card">
          <dl className="definition-grid">
            <dt>Status</dt>
            <dd>{health.status}</dd>
            <dt>Application</dt>
            <dd>{health.application}</dd>
            <dt>Timestamp</dt>
            <dd>{health.timestamp}</dd>
          </dl>
        </section>
      ) : null}
    </section>
  )
}
