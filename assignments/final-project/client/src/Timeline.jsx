import { useRef } from 'react'
import { formatTime } from './time.js'

function Timeline({ notes, length, currentTime, activeId, onSeek }) {

  const barRef = useRef(null) // the bar so we can get its size

  function barClicked(e) { // clicking the bar skips to that spot
    let box = barRef.current.getBoundingClientRect();
    let fraction = (e.clientX - box.left) / box.width; // how far across the bar the click was
    onSeek(fraction * length);
  }

  function markerClicked(e, note) {
    e.stopPropagation(); // so the bar click doesn't run too
    onSeek(note.time);
  }

  let playedPercent = Math.min(currentTime / length * 100, 100); // how much of the bar to fill in

  return (
    <div className="timeline">
      <div className="timeline-bar" ref={barRef} onClick={barClicked}>
        <div className="timeline-played" style={{ width: `${playedPercent}%` }}></div>
        {notes.map((note) => {
          return (
            <button
              key={note._id}
              className={note._id == activeId ? "marker active" : "marker"}
              style={{ left: `${note.time / length * 100}%` }}
              title={`${formatTime(note.time)} ${note.text}`}
              onClick={(e) => markerClicked(e, note)}
            ></button>
          )
        })}
      </div>
      <div className="timeline-labels">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(length)}</span>
      </div>
    </div>
  )
}

export default Timeline
