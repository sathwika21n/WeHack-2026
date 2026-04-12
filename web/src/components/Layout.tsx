import { Link, Outlet, useLocation } from 'react-router-dom'

const nav = [
  { to: '/', label: 'Home' },
  { to: '/welcome', label: 'Welcome tour' },
  { to: '/check-in', label: 'Check-in' },
  { to: '/summary', label: 'Summary' },
  { to: '/insights', label: 'Insights' },
  { to: '/care', label: 'Find care' },
  { to: '/about', label: 'About' },
]

export function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="layout">
      <div className="layout__backdrop" aria-hidden="true">
        <span className="layout__orb layout__orb--one" />
        <span className="layout__orb layout__orb--two" />
        <span className="layout__orb layout__orb--three" />
      </div>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="logo">
            Endometriosis Analyser
          </Link>
          <nav className="nav" aria-label="Main">
            {nav.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={pathname === to ? 'nav__link nav__link--active' : 'nav__link'}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>
          Not a clinical diagnosis. If you have severe pain or heavy bleeding, seek urgent care.
        </p>
      </footer>
    </div>
  )
}
