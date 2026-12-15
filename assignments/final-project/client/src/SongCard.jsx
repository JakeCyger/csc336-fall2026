import { Link } from 'react-router'

function SongCard({ song }) { // card for each song on the home page, links to the song page

  return (
    <Link to={`/songs/${song._id}`} className="song-card">
      <h2>{song.title}</h2>
      <p className="artist">{song.artist}</p>
      <div className="card-stats">
        <span>{song.notes.length} notes</span>
        <span>{song.audioId ? "▶ has audio" : "no audio"}</span>
      </div>
    </Link>
  )
}

export default SongCard
