import "dotenv/config";
import express from "express";
import multer from "multer"; // need multer for the song file uploads
import { finished } from "node:stream/promises";
import { MongoClient, ObjectId, GridFSBucket } from "mongodb"; // using GridFSBucket for the song files and streaming

let app = express();
let port = process.env.PORT || 3000;

app.use(express.static("public"));
app.use(express.json());

let client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
console.log("Connected to MongoDB");

let database = client.db("final");
let songs = database.collection("songs");
let audioBucket = new GridFSBucket(database, { bucketName: "audio" }); // create the bucket

let upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // limit to 10 MB (1024 * 1024 = 1,048,576 or 1mb)
    fileFilter: (req, file, cb) => {
        let isMp3 = file.originalname.toLowerCase().endsWith(".mp3");
        cb(null, isMp3); // save the file if the file is an mp3 otherwise ignore
    }
});

app.get("/api/songs", async (req, res) => {

    let allSongs = await songs.find({}).sort({ createdAt: -1 }).toArray(); // get all songs from DB

    res.json(allSongs);

});

app.get("/api/songs/:id", async (req, res) => { // get a specific song

    if (!ObjectId.isValid(req.params.id)) { // check if the id is valid. if not, return error
        return res.status(404).json({ error: "Song not found" });
    }

    let song = await songs.findOne({ _id: new ObjectId(req.params.id) });

    if (!song) {
        return res.status(404).json({ error: "Song not found" });
    }

    res.json(song);

});

app.post("/api/songs", upload.single("audio"), async (req, res) => { // handles song uploading

    let title = (req.body.title || "").trim(); // get the title from the form
    let artist = (req.body.artist || "").trim(); // and the artist name

    // handle if there are missing fields in the form
    if (!title || !artist) {
        return res.status(400).json({ error: "Title and artist are required" });
    }
    if (!req.file) {
        return res.status(400).json({ error: "Pick an mp3 file" });
    }

    let uploadStream = audioBucket.openUploadStream(req.file.originalname);
    uploadStream.end(req.file.buffer); // writes all data
    await finished(uploadStream); // use finished from the import at the top to await the song being uploaded in chunks

    let newSong = {
        title: title,
        artist: artist,
        audioId: uploadStream.id,
        notes: [],
        createdAt: new Date()
    };

    let result = await songs.insertOne(newSong); // result is the id of the item in the db rather than the array itself

    res.status(201).json({ _id: result.insertedId });

});

app.delete("/api/songs/:id", async (req, res) => {

    let id = new ObjectId(req.params.id);
    let song = await songs.findOne({ _id: id });

    if (!song) {
        return res.status(404).json({ error: "Song not found" });
    }

    if (song.audioId) {
        await audioBucket.delete(song.audioId);
    }
    await songs.deleteOne({ _id: id });

    res.json({ deleted: true });

});

app.get("/api/audio/:id", async (req, res) => { // send audio back to suer

    if (!ObjectId.isValid(req.params.id)) {
        return res.status(404).json({ error: "Audio not found" });
    }

    let id = new ObjectId(req.params.id);
    let files = await audioBucket.find({ _id: id }).toArray(); // get all the chunks from the song file

    if (files.length == 0) {
        return res.status(404).json({ error: "Audio not found" });
    }

    let size = files[0].length; // from the very start to the end
    let range = req.headers.range; // get the range at which we get the audio

    res.set("Content-Type", "audio/mpeg");
    res.set("Accept-Ranges", "bytes"); // yes, we want to have ranges so we can ask for certain parts

    if (range) { // get the range that we want to listen to. this is used for skipping, starting from middle, etc
        let parts = range.replace("bytes=", "").split("-");
        let start = parseInt(parts[0]) || 0;
        let end = parts[1] ? parseInt(parts[1]) : size - 1;
        if (end > size - 1) {
            end = size - 1;
        }

        res.status(206);
        res.set("Content-Range", `bytes ${start}-${end}/${size}`);
        res.set("Content-Length", end - start + 1); // exlusive so we have to add one byte extra
        audioBucket.openDownloadStream(id, { start: start, end: end + 1 }).pipe(res); // read just those bytes from GridFSBucket
    } else {
        res.set("Content-Length", size); // otherwise, whole song
        audioBucket.openDownloadStream(id).pipe(res);
    }

});

app.post("/api/songs/:id/notes", async (req, res) => {

    let id = new ObjectId(req.params.id); // get note id
    let text = (req.body.text || "").trim(); // get note text
    let time = Number(req.body.time); // get note timestamp

    if (!text || isNaN(time) || time < 0) {
        return res.status(400).json({ error: "A note needs text and a time" });
    }

    let note = { // create note object
        _id: new ObjectId(),
        time: time,
        text: text
    };

    await songs.updateOne({ _id: id }, { $push: { notes: note } }); // push note to songs db

    let song = await songs.findOne({ _id: id }); 
    res.status(201).json(song);

});

app.delete("/api/songs/:id/notes/:noteId", async (req, res) => {

    let id = new ObjectId(req.params.id);
    let noteId = new ObjectId(req.params.noteId);

    await songs.updateOne({ _id: id }, { $pull: { notes: { _id: noteId } } }); // pull the specific note

    let song = await songs.findOne({ _id: id });
    res.json(song);

});

app.use("/api", (err, req, res, next) => {
    console.log(err.message);
    if (err.code == "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "That file is over 10 MB" });
    }
    res.status(500).json({ error: "Something went wrong" });
});

app.listen(port, () => {
    console.log("Server running at http://localhost:" + port);
});
