import { Link } from 'react-router-dom'
import { PageHeader } from '../../app/components/PageHeader'

const quickLinks = [
  {
    title: 'Teams',
    description: 'Inspect seeded delivery teams and their activity footprint.',
    to: '/teams',
  },
  {
    title: 'Users',
    description: 'Browse users, profiles, team ownership, and project membership.',
    to: '/users',
  },
  {
    title: 'Projects',
    description: 'Review projects, details, members, and associated tasks.',
    to: '/projects',
  },
  {
    title: 'Tasks',
    description: 'Look across the work backlog with project and assignee context.',
    to: '/tasks',
  },
]

export function OverviewPage() {
  return (
    <section>
      <PageHeader
        title="Application overview"
        description="This shell gives the sample project a stable frontend frame before richer editing and detail flows arrive in later steps."
      />
      <div className="hero-panel">
        <div>
          <p className="eyebrow">Current scope</p>
          <h3>Navigation, shared API wiring, and route-level placeholders are now in place.</h3>
          <p>
            The frontend can already call the backend and present baseline data lists, while still keeping the app small and easy to inspect for architecture exploration.
          </p>
        </div>
      </div>
      <section className="section-stack">
        <h3>Browse the sample domain</h3>
        <div className="card-grid">
          {quickLinks.map((item) => (
            <article key={item.title} className="card nav-card">
              <h4>{item.title}</h4>
              <p>{item.description}</p>
              <Link to={item.to} className="text-link">
                Open {item.title}
              </Link>
            </article>
          ))}
        </div>
      </section>
    </section>
  )
}
