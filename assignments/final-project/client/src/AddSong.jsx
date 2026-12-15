import { useState } from 'react'
import { useNavigate } from 'react-router'

function AddSong() {

  const [title, setTitle] = useState("")
  const [artist, setArtist] = useState("")
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState("")
  const [uploading, setUploading] = useState(false)
  const navigate = useNavigate() // used to go to the song page after uploading

  async function submitted(e) {
    e.preventDefault(); // stop the page from reloading

    if (!file) { // check the file before sending it to the server
      setMessage("Pick an mp3 file first");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".mp3")) {
      setMessage("Only mp3 files work");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMessage("That file is over 10 MB");
      return;
    }

    let formData = new FormData(); // FormData so the file can be sent with the title and artist
    formData.append("title", title);
    formData.append("artist", artist);
    formData.append("audio", file);

    setUploading(true);
    setMessage("Uploading...");
    let response = await fetch("/api/songs", { method: "POST", body: formData }); // upload the song
    let data = await response.json();
    setUploading(false);

    if (response.ok) { // go to the new song if it worked, otherwise show the error
      navigate(`/songs/${data._id}`);
    } else {
      setMessage(data.error);
    }
  }

  return (
    <div className="add-song">
      <h1>Upload a song</h1>
      <form className="add-form" onSubmit={submitted}>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Artist
          <input value={artist} onChange={(e) => setArtist(e.target.value)} required />
        </label>
        <label>
          MP3 file (10 MB max)
          <input type="file" accept=".mp3,audio/mpeg" onChange={(e) => setFile(e.target.files[0])} />
        </label>
        <button type="submit" disabled={uploading}>Upload</button>
        <p className="message">{message}</p>
      </form>
    </div>
  )
}

export default AddSong
