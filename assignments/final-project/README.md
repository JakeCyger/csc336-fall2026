Render Link = https://final-project-f12h.onrender.com/

Song Board
This is a website where people can upload songs in the forms of mp3s or look at songs already uploaded. They can make annotations at certain points in the song as well as looking at other people's annotations.

I did two areas: React Router and More MongoDB.

React Router
- A shared layout with a nav bar around every page using <Outlet> (client/src/Layout.jsx).
- Pages for the song list (/), uploading a song (/add), and one song (/songs/:id) set up in client/src/App.jsx.
- The song page uses useParams to get the id from the URL and loads that one song from the server with findOne (client/src/SongPage.jsx, GET /api/songs/:id in server/server.js).
- After uploading, useNavigate sends you to the new song's page (client/src/AddSong.jsx). Deleting a song sends you back to the list.
- A 404 page for any path that doesn't exist (path="*"), which also shows if a song id isn't found (client/src/NotFound.jsx).
- All server routes start with /api/, and the server has the catch-all route so refreshing on any page works.

More MongoDB
- Notes are an array inside each song document. Adding a note uses $push, removing one uses $pull.
- The mp3 files are saved in MongoDB with GridFS (GridFSBucket), which splits each file into chunks. Uploads come in through multer and are capped at 10 MB (since there is limited space on the free DB) and mp3 only. The audio route streams the file back and handles Range requests so you can skip around in the song (GET /api/audio/:id in server/server.js).