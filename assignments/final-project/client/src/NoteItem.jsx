import { formatTime } from './time.js'

function NoteItem({ note, active, onRemove, onJump }) { // one note in the list

  function removeClicked() {
    onRemove(note._id);
  }

  function timeClicked() { // clicking the time jumps the song to that spot
    onJump(note.time);
  }

  return (
    <li className={active ? "note active" : "note"}>
      <button className="note-time" onClick={timeClicked}>{formatTime(note.time)}</button>
      <span className="note-text">{note.text}</span>
      <button className="remove" onClick={removeClicked}>remove</button>
    </li>
  )
}

export default NoteItem
