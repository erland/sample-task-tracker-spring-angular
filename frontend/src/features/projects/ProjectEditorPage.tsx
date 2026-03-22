import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createProject, fetchProject, fetchTeams, fetchUsers, updateProject } from '../../api/client'
import { Breadcrumbs } from '../../app/components/Breadcrumbs'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import type { ProjectRequest, UserResponse } from '../../types/api'
import { FormActions, FormCard } from '../shared/FormSupport'
import { useAsyncData } from '../shared/useAsyncData'
import { useSubmitState } from '../shared/useSubmitState'

const projectStatuses = ['DISCOVERY', 'PLANNED', 'ACTIVE', 'AT_RISK', 'COMPLETED', 'ARCHIVED']
const riskLevels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

function getSelectableMembers(users: UserResponse[], teamId: number) {
  return users.filter((user) => user.team.id === teamId)
}

const emptyForm: ProjectRequest = {
  projectKey: '',
  name: '',
  summary: '',
  status: 'PLANNED',
  teamId: 0,
  memberIds: [],
  details: {
    businessGoal: '',
    budgetCode: '',
    riskClassification: 'MEDIUM',
    notes: '',
  },
}

export function ProjectEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isCreate = id === 'new'
  const projectId = Number(id)
  const invalidId = !isCreate && Number.isNaN(projectId)
  const { data, loading, error } = useAsyncData(async () => {
    const [teams, users, project] = await Promise.all([fetchTeams(), fetchUsers(), isCreate ? Promise.resolve(null) : fetchProject(projectId)])
    return { teams, users, project }
  }, [id])
  const [form, setForm] = useState<ProjectRequest>(emptyForm)
  const { submitting, error: submitError, submit } = useSubmitState()

  useEffect(() => {
    if (!data) return
    if (data.project) {
      setForm({
        projectKey: data.project.projectKey,
        name: data.project.name,
        summary: data.project.summary ?? '',
        status: data.project.status,
        teamId: data.project.team.id,
        memberIds: data.project.members.map((member) => member.id),
        details: {
          businessGoal: data.project.details.businessGoal,
          budgetCode: data.project.details.budgetCode,
          riskClassification: data.project.details.riskClassification,
          notes: data.project.details.notes ?? '',
        },
      })
    } else if (isCreate) {
      setForm((current) => ({ ...current, teamId: data.teams[0]?.id ?? 0 }))
    }
  }, [data, isCreate])

  const memberOptions = data ? getSelectableMembers(data.users, form.teamId) : []
  const breadcrumbs = useMemo(
    () => [{ label: 'Projects', to: '/projects' }, { label: isCreate ? 'Create project' : `Edit ${data?.project?.name ?? 'project'}` }],
    [isCreate, data],
  )

  function toggleMember(memberId: number) {
    setForm((current) => ({
      ...current,
      memberIds: current.memberIds.includes(memberId)
        ? current.memberIds.filter((id) => id !== memberId)
        : [...current.memberIds, memberId],
    }))
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const request: ProjectRequest = {
      ...form,
      summary: form.summary?.trim() || null,
      details: {
        businessGoal: form.details.businessGoal.trim(),
        budgetCode: form.details.budgetCode.trim(),
        riskClassification: form.details.riskClassification,
        notes: form.details.notes?.trim() || null,
      },
    }
    const response = await submit(() => (isCreate ? createProject(request) : updateProject(projectId, request)))
    if (response) navigate(`/projects/${response.id}`)
  }

  if (invalidId) {
    return <StatusMessage title="Invalid project" message="The selected project id is not valid." tone="error" />
  }

  return (
    <section>
      <Breadcrumbs items={breadcrumbs} />
      <PageHeader title={isCreate ? 'Create project' : `Edit ${data?.project?.name ?? 'project'}`} description="Manage project ownership, members, and baseline detail records." />
      {loading ? <LoadingState message="Loading project editor…" /> : null}
      {error ? <StatusMessage title="Could not load project editor" message={error} tone="error" /> : null}
      {!loading && !error && data ? (
        <FormCard title="Project details" description="Project members must belong to the owning team.">
          <form className="entity-form" onSubmit={onSubmit}>
            <div className="two-column-grid form-grid">
              <label>
                <span>Name</span>
                <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
              </label>
              <label>
                <span>Project key</span>
                <input value={form.projectKey} onChange={(event) => setForm({ ...form, projectKey: event.target.value })} required />
              </label>
              <label>
                <span>Status</span>
                <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  {projectStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              <label>
                <span>Owning team</span>
                <select
                  value={form.teamId}
                  onChange={(event) => setForm({ ...form, teamId: Number(event.target.value), memberIds: [] })}
                >
                  {data.teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
                </select>
              </label>
              <label className="full-width-field">
                <span>Summary</span>
                <textarea value={form.summary ?? ''} onChange={(event) => setForm({ ...form, summary: event.target.value })} rows={4} />
              </label>
              <label>
                <span>Business goal</span>
                <input value={form.details.businessGoal} onChange={(event) => setForm({ ...form, details: { ...form.details, businessGoal: event.target.value } })} required />
              </label>
              <label>
                <span>Budget code</span>
                <input value={form.details.budgetCode} onChange={(event) => setForm({ ...form, details: { ...form.details, budgetCode: event.target.value } })} required />
              </label>
              <label>
                <span>Risk classification</span>
                <select value={form.details.riskClassification} onChange={(event) => setForm({ ...form, details: { ...form.details, riskClassification: event.target.value } })}>
                  {riskLevels.map((level) => <option key={level} value={level}>{level}</option>)}
                </select>
              </label>
              <label className="full-width-field">
                <span>Notes</span>
                <textarea value={form.details.notes ?? ''} onChange={(event) => setForm({ ...form, details: { ...form.details, notes: event.target.value } })} rows={4} />
              </label>
            </div>
            <div className="stack-block">
              <h4>Project members</h4>
              <div className="checkbox-grid">
                {memberOptions.map((member) => (
                  <label key={member.id} className="checkbox-row">
                    <input type="checkbox" checked={form.memberIds.includes(member.id)} onChange={() => toggleMember(member.id)} />
                    <span>{member.displayName}</span>
                  </label>
                ))}
              </div>
              {!memberOptions.length ? <p className="muted-text">No users are available in the selected team yet.</p> : null}
            </div>
            {submitError ? <StatusMessage title="Could not save project" message={submitError} tone="error" /> : null}
            <FormActions>
              <button type="submit" disabled={submitting}>{submitting ? 'Saving…' : isCreate ? 'Create project' : 'Save project'}</button>
            </FormActions>
          </form>
        </FormCard>
      ) : null}
    </section>
  )
}
