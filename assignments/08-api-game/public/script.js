let streak = 0;        // how many right answers in a row
let round = null;      // the current round the server sent us
let answered = false;  // stops double-clicks from counting twice
let finalscore = 0;    // the streak we show and save when the game ends
const streakEl = document.getElementById("streak");
const questionEl = document.getElementById("question");
const feedbackEl = document.getElementById("feedback");
const gameSection = document.getElementById("game");
const gameOverSection = document.getElementById("gameover");
const finalscoreEl = document.getElementById("final-score");
const scoreForm = document.getElementById("score-form");
const nameInput = document.getElementById("name-input");
const saveBtn = document.getElementById("save-btn");
const saveMessage = document.getElementById("save-message");
const leaderboardList = document.getElementById("leaderboard-list");

// Each side of the screen has a card, image, name, value, and button
const sides = [0, 1].map((i) => ({
  card: document.getElementById(`card-${i}`),
  img: document.getElementById(`img-${i}`),
  name: document.getElementById(`name-${i}`),
  value: document.getElementById(`value-${i}`),
  button: document.getElementById(`btn-${i}`)
}));

// "special-attack" -> "special attack"
function fixname(text) {
  return text.replace(/-/g, " ");
}

// start a round 
async function bringoutpokemon() {
  answered = false;
  feedbackEl.textContent = "";
  questionEl.textContent = "Loading…";

  // Reset both cards to their "unanswered" look
  for (const side of sides) {
    side.card.classList.remove("correct", "wrong");
    side.value.textContent = "?";
    side.button.disabled = true;
  }

  try {
    // ask server for a round.
    const response = await fetch("/api/round");
    if (!response.ok) throw new Error("Server error");
    round = await response.json();
  } catch (error) {
    questionEl.textContent = "Couldn't load Pokémon. Trying again…";
    setTimeout(bringoutpokemon, 2000);
    return;
  }

  // Put the new Pokémon on the page
  questionEl.textContent = `Which has more ${fixname(round.stat)}?`;
  round.pokemon.forEach((pokemon, i) => {
    sides[i].img.src = pokemon.image;
    sides[i].img.alt = fixname(pokemon.name);
    sides[i].name.textContent = fixname(pokemon.name);
    sides[i].button.disabled = false;
  });
}


function pickpokemon(index) {
  if (answered) return;
  answered = true;
  // we compare numbers, not strings
  const picked = Number(round.pokemon[index].value);
  const other = Number(round.pokemon[1 - index].value);
  //  player has chosen it will reveal both values and lock the buttons
  round.pokemon.forEach((pokemon, i) => {
    sides[i].value.textContent = pokemon.value;
    sides[i].button.disabled = true;
    // Whoever has the higher value is marked correct
    if (Number(pokemon.value) >= Math.max(picked, other)) {
      sides[i].card.classList.add("correct");
    }
  });
  // tie counts as right so only a smaller pick loses
  if (picked >= other) {
    streak++;
    streakEl.textContent = streak;
    feedbackEl.textContent = picked === other ? "A tie, so it counts!" : "Correct!";
    setTimeout(bringoutpokemon, 1400);
  } else {
    sides[index].card.classList.add("wrong");
    feedbackEl.textContent = "Wrong!";
    setTimeout(youfainted, 1400);
  }
}
sides[0].button.addEventListener("click", () => pickpokemon(0));
sides[1].button.addEventListener("click", () => pickpokemon(1));

// Game over and saving
function youfainted() {
  finalscore = streak;
  finalscoreEl.textContent = finalscore;
  saveMessage.textContent = "";
  saveBtn.disabled = false;
  gameSection.hidden = true;
  gameOverSection.hidden = false;
  nameInput.focus();
}

scoreForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the form from reloading the page
  saveBtn.disabled = true; // so the same score can't be saved twice

  try {
    // post name and score to server as JSON
    const response = await fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nameInput.value, score: finalscore })
    });
    if (!response.ok) throw new Error("Server error");
    saveMessage.textContent = "Score saved!";
    showhighscores(); // refresh the list so the new score shows up
  } catch (error) {
    saveMessage.textContent = "Couldn't save your score. Try again.";
    saveBtn.disabled = false;
  }
});

document.getElementById("play-again").addEventListener("click", () => {
  streak = 0;
  streakEl.textContent = 0;
  gameOverSection.hidden = true;
  gameSection.hidden = false;
  bringoutpokemon();
});

// leaderboard
async function showhighscores() {
  try {
    const response = await fetch("/api/leaderboard");
    if (!response.ok) throw new Error("Server error");
    const scores = await response.json();

    leaderboardList.innerHTML = "";
    if (scores.length === 0) {
      leaderboardList.textContent = "No scores yet. Set the first one.";
      return;
    }

    for (const entry of scores) {
      const li = document.createElement("li");
      // textContent (not innerHTML) so a player can't sneak HTML in through their name
      li.textContent = entry.name;
      const score = document.createElement("span");
      score.className = "score";
      score.textContent = entry.score;
      li.appendChild(score);
      leaderboardList.appendChild(li);
    }
  } catch (error) {
    leaderboardList.textContent = "Couldn't load the leaderboard.";
  }
}

// run on page load 
bringoutpokemon();
showhighscores();