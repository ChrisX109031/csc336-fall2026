let categories = ["Electronics", "Books", "Clothing", "Home"];

let starterProducts = [
    { name: "Bluetooth Headphones", price: 228, description: "Over-ear Bluetooth headphones.", category: "Electronics", image: "images/HP.avif" },
    { name: "Phone Charger", price: 14.99, description: "Fast USB-C charger.", category: "Electronics", image: "images/Charger.avif" },
    { name: "Hyperion by Dan Simmons", price: 15.50, description: "Tales of a group of pilgrims sent to Hyperion's Time Tombs, to make a request of the Shrike, a metallic creature that is said to grant a wish to one pilgrim in the group", category: "Books", image: "images/hyperion.jpeg" },
    { name: "Blood Meridian by Cormac McCarthy First Edition", price: 4000, description: "Story tracks the harrowing descent of a 14-year-old runaway into a brutal world of scalp hunting, violence, and philosophical nihilism.", category: "Books", image: "images/bloodmeridian.jpeg" },
    { name: "Hal Jordarn Lantern Ring Replica", price: 70, description: "Infamous Ring of Hal Jordan. Dont be afraid to be afraid.", category: "Clothing", image: "images/lanternring.webp" },
    { name: "Charging Lantern(Green)", price: 18.25, description: "Green Lantern Corp Charging Lantern.", category: "Home", image: "images/lantern.jpeg" }
];

let catalogDiv = document.querySelector("#catalog");
let cartDiv = document.querySelector("#cart");
let controlsDiv = document.querySelector("#controls");
let categoryDiv = document.querySelector("#categoryDiv");
let errorDiv = document.querySelector("#errorDiv");
let nameInput = document.querySelector("#nameInput");
let priceInput = document.querySelector("#priceInput");
let descriptionInput = document.querySelector("#descriptionInput");
let imageInput = document.querySelector("#imageInput");
let addButton = document.querySelector("#addButton");
let resetButton = document.querySelector("#resetButton");
let addSelectedButton = document.querySelector("#addSelectedButton");


function ProductLoader() {
    let saved = localStorage.getItem("products");
    return saved === null ? structuredClone(starterProducts) : JSON.parse(saved);
}
function SavingProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}
let products = ProductLoader();
let cart = [];
let selected = new Set();
function Elementconjure(parent, tag, text = "") {
    let element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
}
function Dropdownfactory(parent, options) {
    let select = document.createElement("select");
    select.append(...options.map(option => new Option(option)));
    parent.append(select);
    return select;
}
let categorySelect = Dropdownfactory(categoryDiv, categories);
let filterSelect = Dropdownfactory(controlsDiv, ["All", ...categories]);
let sortSelect = Dropdownfactory(controlsDiv, ["Default", "Price: low to high", "Price: high to low"]);
function Cartconjure() {
    cartDiv.innerHTML = "";
    let total = 0;
    cart.forEach(item => {
        Elementconjure(cartDiv, "p", item.name + " - $" + item.price.toFixed(2));
        total += item.price;
    });

    let totalP = Elementconjure(cartDiv, "p", "Total: $" + total.toFixed(2) + " (" + cart.length + " items)");
    totalP.classList.add("total");
}
function UpdatedASButton() {
    addSelectedButton.disabled = selected.size === 0;
    addSelectedButton.textContent = selected.size === 0
        ? "Add Selected to Cart"
        : "Add " + selected.size + " Items to Cart";
}
addSelectedButton.addEventListener("click", () => {
    cart.push(...selected);
    Catalogconjure();
    Cartconjure();
});
function Productconjure(product) {
    let card = Elementconjure(catalogDiv, "div");
    card.classList.add("product");
    let checkbox = Elementconjure(card, "input");
    checkbox.type = "checkbox";
    checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
            selected.add(product);
        } else {
            selected.delete(product);
        }
        card.classList.toggle("selected", checkbox.checked);
        UpdatedASButton();
    });

    let img = Elementconjure(card, "img");
    img.src = product.image;
    let info = Elementconjure(card, "div");
    Elementconjure(info, "h3", product.name);
    Elementconjure(info, "p", "$" + product.price.toFixed(2));
    Elementconjure(info, "p", product.description);
    let button = Elementconjure(card, "button", "Add to Cart");
    button.addEventListener("click", () => {
        cart.push(product);
        Cartconjure();
    });
}

function Catalogconjure() {
    catalogDiv.innerHTML = "";
    selected.clear();
    let visible = products.filter(product => {
        return filterSelect.value === "All" || product.category === filterSelect.value;
    });
    if (sortSelect.value === "Price: low to high") {
        visible.sort((a, b) => a.price - b.price);
    } else if (sortSelect.value === "Price: high to low") {
        visible.sort((a, b) => b.price - a.price);
    }
    visible.forEach(Productconjure);
    UpdatedASButton();
}

filterSelect.addEventListener("change", Catalogconjure);
sortSelect.addEventListener("change", Catalogconjure);

addButton.addEventListener("click", () => {
    let inputs = [nameInput, priceInput, descriptionInput, imageInput];
    let name = nameInput.value.trim();
    let price = Number(priceInput.value);
    if (inputs.some(input => input.value.trim() === "")) {
        errorDiv.textContent = "Please fill in every field.";
        return;
    }
    if (isNaN(price) || price <= 0) {
        errorDiv.textContent = "Price must be a number greater than 0.";
        return;
    }
    if (products.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        errorDiv.textContent = "A product with that name already exists.";
        return;
    }
    errorDiv.textContent = "";
    products.push({
        name: name,
        price: price,
        description: descriptionInput.value.trim(),
        category: categorySelect.value,
        image: imageInput.value.trim()
    });
    SavingProducts();
    inputs.forEach(input => input.value = "");
    Catalogconjure();
});
resetButton.addEventListener("click", () => {
    localStorage.removeItem("products");
    products = structuredClone(starterProducts);
    cart = [];
    errorDiv.textContent = "";
    Catalogconjure();
    Cartconjure();
});
Catalogconjure();
Cartconjure();