import "dotenv/config";
import express from "express";
import { MongoClient, ObjectId } from "mongodb";

let app = express();
let port = process.env.PORT || 3000

app.use(express.static("public"));
app.use(express.json());

let client = new MongoClient(process.env.MONGODB_URI)
await client.connect();
console.log("Connected to MongoDB");

let database = client.db("APIGame") // create a new DB for the scores
let data = database.collection("data")
let leaderboard = database.collection("leaderboard")

async function getRandomGame() { // have the function that pulls the games from the steam API

    let chartRes = await fetch(
        "https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/"
    ); // fetch the actual data
    let chartData = await chartRes.json();
    let ranks = chartData.response?.ranks;
    let length = ranks.length;
    let randomNumber = Math.floor(Math.random() * (length));
    let game = ranks[randomNumber]
    
    let [storeRes, playersRes] = await Promise.all([
        fetch(`https://store.steampowered.com/api/appdetails?appids=${game.appid}`),
        fetch(`https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${game.appid}`)
    ]); // starts these together so they only return when both have returned for consistency

    let gameData = await storeRes.json();
    let playersData = await playersRes.json();
    let details = gameData[game.appid]?.data;

    return {
        appid: game.appid,
        rank: game.rank,
        name: details?.name || `App ${game.appid}`,
        currentPlayers: playersData.response?.player_count ?? game.peak_in_game,
        photo:
        details?.header_image ||
        `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${game.appid}/header.jpg`,
    }; // return all the data to client | the "?" are for returning undefined instead of throwing an error since i had some errors

};

app.get("/api/randomgame", async (req, res) => {

    let game_one = await getRandomGame();

    res.json(game_one);

});

app.get("/api/leaderboard", async (req, res) => {

    let scores = await leaderboard
        .find({}, { projection: { _id: 0, name: 1, score: 1 } }) // find the entries
        .sort({ score: -1, createdAt: 1 }) // order from highest to lowest
        .limit(10) // only 10 entries
        .toArray(); // return the results as a JS array

    res.json(scores); // send off

});

app.post("/api/leaderboard", async (req, res) => {

    let name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    let score = Number(req.body.score);

    if (!name || name.length > 20 || !Number.isInteger(score) || score < 0) {
        return res.status(400).json({ error: "Invalid name or score" });
    }

    let result = await leaderboard.insertOne({
        name,
        score,
        createdAt: new Date(),
    });

    res.status(201).json({ id: result.insertedId, name, score }); // return back to the client otherwise the save modal doesn't close

});

app.listen(port, async () => {
    console.log("Server running at http://localhost:" + port);
});