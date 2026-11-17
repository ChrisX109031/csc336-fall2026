let creatures = [];
let startNames = ["pikachu", "charizard", "blastoise", "snorlax", "mewtwo", "jigglypuff"];

class Creature {
    constructor(x, y, data, img) {
        this.x = x;
        this.y = y;
        this.data = data;
        this.image = img;
        // Pull specific stats out of the API data
        this.attack = getStat(data, "attack");
        this.speedStat = getStat(data, "speed");
        // bigger sprite and the sqrt keeps heavy ones from getting huge
        this.size = constrain(40 + sqrt(data.weight) * 2.5, 60, 170);
        // Higher speed stat which means faster movement in a random direction
        let speed = map(this.speedStat, 0, 150, 0.5, 4);
        let angle = random(TWO_PI);
        this.velX = cos(angle) * speed;
        this.velY = sin(angle) * speed;
        // Low attack = blue and the high attack will be red (hue 0)
        this.hue = map(this.attack, 0, 150, 220, 0, true);
    }

    // move and bounce off the canvas edges
    update() {
        this.x += this.velX;
        this.y += this.velY;
        let half = this.size / 2;
        if (this.x < half || this.x > width - half) this.velX *= -1;
        if (this.y < half || this.y > height - half) this.velY *= -1;
    }

    isHovered() {
        return dist(mouseX, mouseY, this.x, this.y) < this.size / 2;
    }

    display() {
        // Glow circle colored by attack
        noStroke();
        fill(this.hue, 70, 100, 0.35);
        ellipse(this.x, this.y, this.size * 1.1);
        // The sprite itself
        image(this.image, this.x, this.y, this.size, this.size);
        // Show the numbers when the mouse is over it
        if (this.isHovered()) {
            fill(0, 0, 100);
            textAlign(CENTER);
            textSize(14);
            text(this.data.name, this.x, this.y - this.size / 2 - 32);
            textSize(11);
            text("weight " + this.data.weight + "  attack " + this.attack + "  speed " + this.speedStat,
                this.x, this.y - this.size / 2 - 16);
        }
    }
}

// Find one stat in the stats array
function getStat(data, statName) {
    let found = data.stats.find((s) => s.stat.name === statName);
    return found.base_stat;
}

// Ask the API for one Pokemon but will returns null if the pokemon is not found.
async function getPokemon(id) {
    let response = await fetch("https://pokeapi.co/api/v2/pokemon/" + id);
    if (!response.ok) {
        return null;
    }
    let json = await response.json();
    return json;
}

// Get the Pokemon data and load its picture which then adds a new Creature to the sketch
async function addCreature(id) {
    let data = await getPokemon(id);
    if (data === null) {
        document.getElementById("message").textContent = "Couldn't find \"" + id + "\"";
        return;
    }
    document.getElementById("message").textContent = "";
    let img = await loadImage(data.sprites.front_default);
    creatures.push(new Creature(random(80, width - 80), random(80, height - 80), data, img));
}

async function setup() {
    createCanvas(700, 450);
    colorMode(HSB, 360, 100, 100, 1);
    imageMode(CENTER);
    // Hooks up the controls that make these new requests without reloading the page
    document.getElementById("addBtn").addEventListener("click", () => {
        let input = document.getElementById("nameInput");
        let value = input.value.trim().toLowerCase();
        if (value !== "") { addCreature(value); input.value = ""; }
    });
    document.getElementById("clearBtn").addEventListener("click", () => { creatures = []; });
    // Load the starting pokemon one at a time
    for (let name of startNames) {
        await addCreature(name);
    }
}

function draw() {
    background(230, 40, 15);
    for (let creature of creatures) { creature.update(); creature.display(); }
    // Legend explaining what the visuals mean
    fill(0, 0, 70);
    textAlign(LEFT);
    textSize(12);
    text("size = weight | speed = speed stat | glow = attack (blue low, red high) | hover for numbers", 10, height - 10);
}
