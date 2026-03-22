import { NavLink, Outlet } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Overview', end: true },
  { to: '/teams', label: 'Teams' },
  { to: '/users', label: 'Users' },
  { to: '/projects', label: 'Projects' },
  { to: '/tasks', label: 'Tasks' },
  { to: '/runtime', label: 'Runtime' },
]

export function AppLayout() {
  return (
    <div className="layout-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Sample application</p>
          <h1>Team Project Tracker</h1>
          <p className="sidebar-copy">
            Frontend editing flows for the architecture-browser sample project.
          </p>
        </div>
        <nav className="sidebar-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="content-shell">
        <header className="topbar">
          <div>
            <p className="eyebrow">Step 10</p>
            <h2 className="topbar-title">Frontend editing flows</h2>
          </div>
          <div className="topbar-meta">
            <span>React + TypeScript + Vite</span>
            <span>Create/edit flows + task collaboration</span>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
