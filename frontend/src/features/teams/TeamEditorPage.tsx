import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createTeam, fetchTeam, updateTeam } from '../../api/client'
import { Breadcrumbs } from '../../app/components/Breadcrumbs'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import type { TeamRequest } from '../../types/api'
import { FormActions, FormCard } from '../shared/FormSupport'
import { useAsyncData } from '../shared/useAsyncData'
import { useSubmitState } from '../shared/useSubmitState'

const teamTypes = ['PLATFORM', 'PRODUCT', 'ENABLING', 'OPERATIONS']

const emptyForm: TeamRequest = {
  name: '',
  code: '',
  description: '',
  type: 'PRODUCT',
}

export function TeamEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isCreate = id === 'new'
  const teamId = Number(id)
  const invalidId = !isCreate && Number.isNaN(teamId)
  const { data: team, loading, error } = useAsyncData(
    () => (isCreate ? Promise.resolve(null) : fetchTeam(teamId)),
    [id],
  )
  const [form, setForm] = useState<TeamRequest>(emptyForm)
  const { submitting, error: submitError, submit } = useSubmitState()

  useEffect(() => {
    if (team) {
      setForm({
        name: team.name,
        code: team.code,
        description: team.description ?? '',
        type: team.type,
      })
    }
    if (isCreate) {
      setForm(emptyForm)
    }
  }, [team, isCreate])

  const breadcrumbs = useMemo(
    () => [
      { label: 'Teams', to: '/teams' },
      { label: isCreate ? 'Create team' : `Edit ${team?.name ?? 'team'}` },
    ],
    [isCreate, team],
  )

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const request: TeamRequest = {
      ...form,
      description: form.description?.trim() ? form.description.trim() : null,
    }
    const response = await submit(() => (isCreate ? createTeam(request) : updateTeam(teamId, request)))
    if (response) {
      navigate(`/teams/${response.id}`)
    }
  }

  if (invalidId) {
    return <StatusMessage title="Invalid team" message="The selected team id is not valid." tone="error" />
  }

  return (
    <section>
      <Breadcrumbs items={breadcrumbs} />
      <PageHeader
        title={isCreate ? 'Create team' : `Edit ${team?.name ?? 'team'}`}
        description="Add or update baseline team data before working with users and projects."
      />
      {!isCreate && loading ? <LoadingState message="Loading team…" /> : null}
      {error ? <StatusMessage title="Could not load team" message={error} tone="error" /> : null}
      {(isCreate || team) && !error ? (
        <FormCard title="Team details" description="This form edits the baseline team record used across the sample application.">
          <form className="entity-form" onSubmit={onSubmit}>
            <label>
              <span>Name</span>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
            <label>
              <span>Code</span>
              <input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} required />
            </label>
            <label>
              <span>Type</span>
              <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                {teamTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Description</span>
              <textarea value={form.description ?? ''} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={5} />
            </label>
            {submitError ? <StatusMessage title="Could not save team" message={submitError} tone="error" /> : null}
            <FormActions>
              <button type="submit" disabled={submitting}>{submitting ? 'Saving…' : isCreate ? 'Create team' : 'Save team'}</button>
            </FormActions>
          </form>
        </FormCard>
      ) : null}
    </section>
  )
}
