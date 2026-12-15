import { Routes, Route } from 'react-router'
import Layout from './Layout.jsx'
import SongList from './SongList.jsx'
import AddSong from './AddSong.jsx'
import SongPage from './SongPage.jsx'
import NotFound from './NotFound.jsx'
import './App.css'

function App() { // sets up all the pages and their urls

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<SongList />} />
        <Route path="/add" element={<AddSong />} />
        <Route path="/songs/:id" element={<SongPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
