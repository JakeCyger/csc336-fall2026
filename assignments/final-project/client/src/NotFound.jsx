import { Link } from 'react-router'

function NotFound() { // shows when the url or song doesn't exist

  return (
    <div className="not-found">
      <h1>404</h1>
      <p>That page doesn't exist.</p>
      <Link to="/">Back to all songs</Link>
    </div>
  )
}

export default NotFound
