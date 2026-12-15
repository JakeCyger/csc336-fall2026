import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router'
import Timeline from './Timeline.jsx'
import NoteItem from './NoteItem.jsx'
import NoteForm from './NoteForm.jsx'
import NotFound from './NotFound.jsx'

function SongPage() {

  const { id } = useParams() // song id from the url
  const navigate = useNavigate()
  const audioRef = useRef(null) // points to the audio element so we can skip around
  const [song, setSong] = useState(null)
  const [missing, setMissing] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => { // load the song when the page opens or the id changes
    async function loadSong() {
      let response = await fetch(`/api/songs/${id}`);
      if (!response.ok) { // song doesn't exist, show the 404
        setMissing(true);
        return;
      }
      let data = await response.json();
      setSong(data);
      setDuration(data.duration || 0);
    }
    loadSong();
  }, [id]);

  function seekTo(time) { // jump to a time in the song
    setCurrentTime(time);
    if (song.audioId) {
      audioRef.current.currentTime = time;
      audioRef.current.play();
    }
  }

  async function addNote(text, time) { // add a note then update the song with what the server sends back
    let response = await fetch(`/api/songs/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, time: time })
    });
    setSong(await response.json());
  }

  async function removeNote(noteId) { // delete a note
    let response = await fetch(`/api/songs/${id}/notes/${noteId}`, { method: "DELETE" });
    setSong(await response.json());
  }

  async function deleteSong() { // delete the whole song after asking first
    if (!confirm(`Delete "${song.title}" and all its notes?`)) {
      return;
    }
    await fetch(`/api/songs/${id}`, { method: "DELETE" });
    navigate("/");
  }

  if (missing) {
    return <NotFound />
  }
  if (!song) {
    return <p>Loading song...</p>
  }

  let sortedNotes = [...song.notes].sort((a, b) => a.time - b.time); // notes in order of time

  let length = duration;
  if (!length) { // no audio so make the timeline a little longer than the last note
    let lastTime = 0;
    for (let note of sortedNotes) {
      lastTime = Math.max(lastTime, note.time);
    }
    length = lastTime + 10;
  }

  let activeId = null; // the active note is the last one we've passed
  for (let note of sortedNotes) {
    if (note.time <= currentTime) {
      activeId = note._id;
    }
  }

  return (
    <div className="song-page">
      <h1>{song.title}</h1>
      <p className="artist">{song.artist}</p>

      {song.audioId ? (
        <audio
          ref={audioRef}
          className="player"
          src={`/api/audio/${song.audioId}`}
          controls
          onTimeUpdate={() => setCurrentTime(audioRef.current.currentTime)}
          onLoadedMetadata={() => setDuration(audioRef.current.duration)}
        ></audio>
      ) : (
        <p className="no-audio">This song has no audio file. Click the timeline to pick a spot for a note.</p>
      )}

      <Timeline
        notes={sortedNotes}
        length={length}
        currentTime={currentTime}
        activeId={activeId}
        onSeek={seekTo}
      />

      <NoteForm currentTime={currentTime} onAdd={addNote} />

      <ul className="note-list">
        {sortedNotes.map((note) => (
          <NoteItem
            key={note._id}
            note={note}
            active={note._id == activeId}
            onRemove={removeNote}
            onJump={seekTo}
          />
        ))}
      </ul>
      {sortedNotes.length == 0 && <p>No notes yet. Play the song and add one!</p>}

      <button className="delete-song" onClick={deleteSong}>Delete this song</button>
    </div>
  )
}

export default SongPage
