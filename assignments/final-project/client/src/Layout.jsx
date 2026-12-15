import { Link, Outlet } from 'react-router'

function Layout() { // nav bar on top, current page shows up in the Outlet

  return (
    <div className="layout">
      <nav className="nav">
        <Link to="/" className="logo">Song Board</Link>
        <div className="nav-links">
          <Link to="/">All songs</Link>
          <Link to="/add">Upload a song</Link>
        </div>
      </nav>

      <main className="page">
        <Outlet />
      </main>

    </div>
  )
}

export default Layout
