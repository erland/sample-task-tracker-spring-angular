import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createUser, fetchTeams, fetchUser, updateUser } from '../../api/client'
import { Breadcrumbs } from '../../app/components/Breadcrumbs'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import type { UserRequest } from '../../types/api'
import { FormActions, FormCard } from '../shared/FormSupport'
import { useAsyncData } from '../shared/useAsyncData'
import { useSubmitState } from '../shared/useSubmitState'

const userStatuses = ['ACTIVE', 'INVITED', 'SUSPENDED']

const emptyForm: UserRequest = {
  username: '',
  email: '',
  displayName: '',
  status: 'ACTIVE',
  teamId: 0,
  profile: {
    jobTitle: '',
    location: '',
    phoneNumber: '',
    bio: '',
    avatarReference: '',
  },
}

export function UserEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isCreate = id === 'new'
  const userId = Number(id)
  const invalidId = !isCreate && Number.isNaN(userId)
  const { data, loading, error } = useAsyncData(async () => {
    const teams = await fetchTeams()
    const user = isCreate ? null : await fetchUser(userId)
    return { teams, user }
  }, [id])
  const [form, setForm] = useState<UserRequest>(emptyForm)
  const { submitting, error: submitError, submit } = useSubmitState()

  useEffect(() => {
    if (!data) return
    if (data.user) {
      setForm({
        username: data.user.username,
        email: data.user.email,
        displayName: data.user.displayName,
        status: data.user.status,
        teamId: data.user.team.id,
        profile: {
          jobTitle: data.user.profile.jobTitle ?? '',
          location: data.user.profile.location ?? '',
          phoneNumber: data.user.profile.phoneNumber ?? '',
          bio: data.user.profile.bio ?? '',
          avatarReference: data.user.profile.avatarReference ?? '',
        },
      })
    } else if (isCreate) {
      setForm((current) => ({
        ...emptyForm,
        teamId: data.teams[0]?.id ?? 0,
        status: 'ACTIVE',
        profile: { ...emptyForm.profile },
      }))
    }
  }, [data, isCreate])

  const breadcrumbs = useMemo(
    () => [{ label: 'Users', to: '/users' }, { label: isCreate ? 'Create user' : `Edit ${data?.user?.displayName ?? 'user'}` }],
    [isCreate, data],
  )

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const request: UserRequest = {
      ...form,
      profile: {
        jobTitle: form.profile.jobTitle?.trim() || null,
        location: form.profile.location?.trim() || null,
        phoneNumber: form.profile.phoneNumber?.trim() || null,
        bio: form.profile.bio?.trim() || null,
        avatarReference: form.profile.avatarReference?.trim() || null,
      },
    }
    const response = await submit(() => (isCreate ? createUser(request) : updateUser(userId, request)))
    if (response) {
      navigate(`/users/${response.id}`)
    }
  }

  if (invalidId) {
    return <StatusMessage title="Invalid user" message="The selected user id is not valid." tone="error" />
  }

  return (
    <section>
      <Breadcrumbs items={breadcrumbs} />
      <PageHeader
        title={isCreate ? 'Create user' : `Edit ${data?.user?.displayName ?? 'user'}`}
        description="Manage baseline user records, team ownership, and profile data."
      />
      {loading ? <LoadingState message="Loading editor data…" /> : null}
      {error ? <StatusMessage title="Could not load editor data" message={error} tone="error" /> : null}
      {!loading && !error && data ? (
        <FormCard title="User details" description="Users must belong to a team before they can be assigned to projects and tasks.">
          <form className="entity-form" onSubmit={onSubmit}>
            <div className="two-column-grid form-grid">
              <label>
                <span>Display name</span>
                <input value={form.displayName} onChange={(event) => setForm({ ...form, displayName: event.target.value })} required />
              </label>
              <label>
                <span>Username</span>
                <input value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} required />
              </label>
              <label>
                <span>Email</span>
                <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
              </label>
              <label>
                <span>Status</span>
                <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  {userStatuses.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Team</span>
                <select value={form.teamId} onChange={(event) => setForm({ ...form, teamId: Number(event.target.value) })}>
                  {data.teams.map((team) => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Job title</span>
                <input value={form.profile.jobTitle ?? ''} onChange={(event) => setForm({ ...form, profile: { ...form.profile, jobTitle: event.target.value } })} />
              </label>
              <label>
                <span>Location</span>
                <input value={form.profile.location ?? ''} onChange={(event) => setForm({ ...form, profile: { ...form.profile, location: event.target.value } })} />
              </label>
              <label>
                <span>Phone number</span>
                <input value={form.profile.phoneNumber ?? ''} onChange={(event) => setForm({ ...form, profile: { ...form.profile, phoneNumber: event.target.value } })} />
              </label>
              <label className="full-width-field">
                <span>Avatar reference</span>
                <input value={form.profile.avatarReference ?? ''} onChange={(event) => setForm({ ...form, profile: { ...form.profile, avatarReference: event.target.value } })} />
              </label>
              <label className="full-width-field">
                <span>Biography</span>
                <textarea value={form.profile.bio ?? ''} onChange={(event) => setForm({ ...form, profile: { ...form.profile, bio: event.target.value } })} rows={5} />
              </label>
            </div>
            {submitError ? <StatusMessage title="Could not save user" message={submitError} tone="error" /> : null}
            <FormActions>
              <button type="submit" disabled={submitting}>{submitting ? 'Saving…' : isCreate ? 'Create user' : 'Save user'}</button>
            </FormActions>
          </form>
        </FormCard>
      ) : null}
    </section>
  )
}
