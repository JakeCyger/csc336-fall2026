import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import SongCard from './SongCard.jsx'

function SongList() {

  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState("newest") // how the songs are sorted

  useEffect(() => { // get all the songs once when the page loads
    async function loadSongs() {
      let response = await fetch("/api/songs");
      let data = await response.json();
      setSongs(data);
      setLoading(false);
    }
    loadSongs();
  }, []);

  let sortedSongs = [...songs]; // copy the array so we don't change the state
  if (sortBy == "notes") {
    sortedSongs.sort((a, b) => b.notes.length - a.notes.length);
  }

  if (loading) {
    return <p>Loading songs...</p>
  }

  return (
    <div>
      <div className="list-header">
        <h1>All songs</h1>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="notes">Most notes</option>
        </select>
      </div>

      {songs.length == 0 && (
        <p>No songs yet. <Link to="/add">Upload the first one!</Link></p>
      )}

      <div className="song-grid">
        {sortedSongs.map((song) => (
          <SongCard key={song._id} song={song} />
        ))}
      </div>
    </div>
  )
}

export default SongList
