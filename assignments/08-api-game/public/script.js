let startButton = document.querySelector(".startGame");

async function getGames(num) { // function that gets n number of games
    let games = [];
    for (let i = 0; i < num; i++) {
        let response = await fetch("/api/randomgame"); // GET the game data from the server
        let game = await response.json()
        games.push(game);
    };

    return games;
};

score = 0;

function compareGames(game_chosen, game_not) { // compare the user's chosen game to the other game
    if (game_chosen.currentPlayers > game_not.currentPlayers) {
        console.log("Correct! +1 score");
        score += 1;
    } else {
        console.log("Incorrect");
    }
};

async function renderCards() { // setup and render the cards with unique game data
    let games = await getGames(2);
    let answered = false;
    let cards = document.querySelectorAll(".card");
    cards.forEach((card, index) => {
        let game = games[index];

        card.style.backgroundImage = `url("${game.photo}")`; // loop through cards and use the photo for the card
        // create the rest of the card programatically
        let name = document.createElement("p");
        name.classList.add("card-name");
        name.textContent = game.name;

        card.innerHTML = "";
        card.appendChild(name);

        card.addEventListener("click", () => { // add listener so the client knows when the user clicks one
            if (answered) return;
            answered = true;

            let game_chosen = game;
            let game_not = games[0] == game_chosen ? games[1] : games[0]; // ternary operator to figure out which card WASN'T chosen
            compareGames(game_chosen, game_not);
            showResults(games);
            roundTimer = setTimeout(destroyCards, 2000); // delay 2 seconds
        });
    });
};

function showResults(games) {
    document.querySelectorAll(".card").forEach((card, index) => { // loop through cards to show results
        let mine = games[index];
        let other = games[1 - index];
        let won = mine.currentPlayers > other.currentPlayers;

        card.classList.add(won ? "winner" : "loser"); // ternary to change the CSS with class tags

        let count = document.createElement("p");
        count.classList.add("card-count");
        count.textContent = mine.currentPlayers.toString(); // add the player count for each
        card.appendChild(count);
    });
};

function destroyCards() { // destroy!
    document.querySelectorAll(".card").forEach(card => {
        let fresh = document.createElement("div");
        fresh.className = "card";
        card.replaceWith(fresh);
    });
    renderCards();
}

startButton.addEventListener("click", () => { // listen for the player starting the game on the menu

    console.log("clicked");
    let buttonWrapper = document.querySelector(".button-wrapper");
    console.log(buttonWrapper);
    buttonWrapper.style.display = "none";

    let gameArea = document.querySelector(".game-area");
    gameArea.style.display = "flex";

    renderCards();

});

let roundTimer = null;
let endButton = document.querySelector(".endGame"); // gather the submit score and name elements
let overlay = document.querySelector(".modal-overlay");
let nameForm = document.getElementById("nameForm");
let nameInput = document.getElementById("playerName");
let cancelButton = document.querySelector(".cancelName");

function openNameForm() {
    document.getElementById("finalScore").textContent = score;
    overlay.hidden = false;
    nameInput.focus();
};

function closeNameForm() {
    overlay.hidden = true;
    nameForm.reset();
};

function returnToStart() {
    clearTimeout(roundTimer); // reset all the elements and hide the actual game
    score = 0;
    document.querySelector(".game-area").style.display = "none";
    document.querySelector(".button-wrapper").style.display = "";
    loadLeaderboard();
};

async function loadLeaderboard() {
    let list = document.querySelector(".leaderboard-list");
    list.innerHTML = "";

    let response = await fetch("/api/leaderboard"); // get from the leaderboard!
    let scores = await response.json();

    if (scores.length === 0) { // edge case for if there are no scores saved
        let empty = document.createElement("li");
        empty.classList.add("leaderboard-empty");
        empty.textContent = "No scores yet. Be the first!";
        list.appendChild(empty);
        return;
    }

    scores.forEach(entry => { // create an item element for each element
        let item = document.createElement("li");

        let name = document.createElement("span");
        name.classList.add("player-name"); // add CSS via classlist
        name.textContent = entry.name;

        let points = document.createElement("span");
        points.classList.add("player-score"); // add CSS via classlist
        points.textContent = entry.score;

        item.append(name, points);
        list.appendChild(item);
    });
};

loadLeaderboard();

endButton.addEventListener("click", openNameForm);

cancelButton.addEventListener("click", closeNameForm);

nameForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    let name = nameInput.value.trim();
    if (!name) return;

    let response = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, score }),
    });

    closeNameForm();
    returnToStart();
    
});


