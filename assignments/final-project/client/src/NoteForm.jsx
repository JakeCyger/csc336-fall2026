import { useState } from 'react'
import { formatTime, parseTime } from './time.js'

function NoteForm({ currentTime, onAdd }) { // form for adding a note to the song

  const [text, setText] = useState("")
  const [time, setTime] = useState("")
  const [message, setMessage] = useState("")

  async function submitted(e) {
    e.preventDefault();

    if (text.trim() == "") {
      setMessage("Write something first");
      return;
    }

    let seconds = currentTime; // use the current spot in the song unless a time was typed in
    if (time.trim() != "") {
      seconds = parseTime(time);
    }
    if (isNaN(seconds) || seconds < 0) {
      setMessage("Type the time like 1:23");
      return;
    }

    await onAdd(text, seconds); // send the note up to SongPage
    setText(""); // clear the form
    setTime("");
    setMessage("");
  }

  return (
    <form className="note-form" onSubmit={submitted}>
      <input
        className="note-input"
        placeholder="Add a note at this spot..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <input
        className="time-input"
        placeholder={formatTime(currentTime)}
        value={time}
        onChange={(e) => setTime(e.target.value)}
      />
      <button type="submit">Add note</button>
      <p className="message">{message}</p>
    </form>
  )
}

export default NoteForm
