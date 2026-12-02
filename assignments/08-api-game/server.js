import express from "express";
import "dotenv/config";
import { MongoClient } from "mongodb";
let app = express();
// lets POST routes read a JSON body as req.body
app.use(express.json());
// serve index.html, style.css and script.js from the public folder
app.use(express.static("public"));
// Connects to MongoDB once, with the connection string kept safe in .env.
let client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
// database holds collections and a collection holds documents.
let database = client.db("pokemonGame");
let scores = database.collection("scores");
//six stats a round can ask about 
let stats = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"];
// random whole number from 1 to 1025 its just how many Pokémon we pick from
function randomId() {
    return Math.floor(Math.random() * 1025) + 1;
}

// Fetches one Pokémon from PokeAPI and keeps only what the page needs.
async function getPokemon(id, statName) {
    let response = await fetch("https://pokeapi.co/api/v2/pokemon/" + id);
    if (!response.ok) {
        throw new Error("PokeAPI answered " + response.status + " for Pokémon " + id);
    }
    let data = await response.json();
    let entry = data.stats.find(s => s.stat.name === statName);
    return {
        name: data.name,
        image: data.sprites.front_default || data.sprites.other?.["official-artwork"]?.front_default,
        value: entry.base_stat
    };
}

//two random Pokémon plus the stat to compare
app.get("/api/round", async (req, res) => {
    try {
        // Pick two different Pokémon
        let idA = randomId();
        let idB = randomId();
        while (idB === idA) {
            idB = randomId();
        }
        let stat = stats[Math.floor(Math.random() * stats.length)];
        let pokemon = await Promise.all([getPokemon(idA, stat), getPokemon(idB, stat)]);
        res.json({ stat: stat, pokemon: pokemon });
    } catch (error) {
        console.log("Round failed: " + error.message);
        res.status(500).json({ error: "Could not load a round" });
    }
});

//cleans up and saves the name and score from the request body.
app.post("/api/scores", async (req, res) => {
    let name = String(req.body.name || "").trim().slice(0, 20);
    let score = Number(req.body.score); 

    if (!name || !Number.isInteger(score) || score < 0) {
        res.status(400).json({ error: "Send a name and a whole-number score" });
        return;
    }

    let document = {
        name: name,
        score: score,
        createdAt: new Date()
    };

    await scores.insertOne(document);
    res.json({ success: true });
});

//leaderboard so the 10 best scores it will fitler,sort, and only keep the first 10 and turn the results into a normal array
app.get("/api/leaderboard", async (req, res) => {
    let topScores = await scores
        .find({ score: { $gt: 0 } })        
        .sort({ score: -1, createdAt: 1 })  
        .limit(10)                          
        .toArray();                        
    res.json(topScores);
});

// Render tells us which port to use through process.env.PORT. On our laptop it's 3000.
app.listen(process.env.PORT || 3000);
