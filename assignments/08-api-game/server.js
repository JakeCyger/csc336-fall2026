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

let database = client.db("APIGame")
let data = database.collection("data")

async function getRandomGame() {

    let chartRes = await fetch(
        "https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/"
    );
    let chartData = await chartRes.json();
    let ranks = chartData.response?.ranks;
    let length = ranks.length;
    let randomNumber = Math.floor(Math.random() * (length));
    let game = ranks[randomNumber]
    
    let [storeRes, playersRes] = await Promise.all([
    fetch(`https://store.steampowered.com/api/appdetails?appids=${game.appid}`),
    fetch(`https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${game.appid}`)
    ]);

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
    };

};

app.listen(port, async () => {
    console.log("Server running at http://localhost:" + port);
    console.log(await getRandomGame());
});