const products = [
  { id: 1, name: "Notebook", price: 120, category: "Stationery", image: "📓" },
  { id: 2, name: "Pen pack", price: 80, category: "Stationery", image: "🖊️" },
  { id: 3, name: "Desk lamp", price: 650, category: "Desk", image: "💡" },
  { id: 4, name: "Backpack", price: 899, category: "Bags", image: "🎒" },
  { id: 5, name: "Water bottle", price: 250, category: "Accessories", image: "🍶" },
  { id: 6, name: "Headphones", price: 1200, category: "Electronics", image: "🎧" },
  { id: 7, name: "Coffee mug", price: 199, category: "Desk", image: "☕" },
  { id: 8, name: "Scissors", price: 60, category: "Stationery", image: "✂️" }
];

const money = n => n.toLocaleString("en-IN", { style: "currency", currency: "INR" });

let cart = JSON.parse(localStorage.getItem("cart")) || {};

// Show the products
document.getElementById("products").innerHTML = products.map(p => `
  <article class="card">
    <div class="pic">${p.image}</div>
    <h3>${p.name}</h3>
    <p>${p.category}</p>
    <p>${money(p.price)}</p>
    <button data-action="add" data-id="${p.id}">Add to cart</button>
  </article>
`).join("");

// Cart actions
function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  save();
}

function removeItem(id) {
  delete cart[id];
  save();
}

function save() {
  localStorage.setItem("cart", JSON.stringify(cart));
  render();
}

// Totals
function getLines() {
  return Object.entries(cart).map(([id, qty]) => {
    const p = products.find(x => x.id === Number(id));
    return { ...p, qty, lineTotal: p.price * qty };
  });
}

function getTotals(lines) {
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

// Show the cart
function render() {
  const lines = getLines();
  const t = getTotals(lines);

  document.getElementById("count").textContent = t.count;
  document.getElementById("checkoutBtn").disabled = lines.length === 0;
  document.getElementById("cart").innerHTML = lines.length === 0
    ? "<p>Your cart is empty. Add something you like!</p>"
    : `<table>
        ${lines.map(l => `
          <tr>
            <td>${l.name}</td>
            <td>
              <button data-action="minus" data-id="${l.id}">−</button>
              ${l.qty}
              <button data-action="add" data-id="${l.id}">+</button>
            </td>
            <td>${money(l.lineTotal)}</td>
            <td><button data-action="remove" data-id="${l.id}">Remove</button></td>
          </tr>`).join("")}
      </table>
      <p>Subtotal: ${money(t.subtotal)}</p>
      <p>Delivery: ${money(t.delivery)}</p>
      <p><strong>Total: ${money(t.total)}</strong></p>`;
}

// Buttons
document.addEventListener("click", e => {
  const { action, id } = e.target.dataset;
  if (action === "add") changeQuantity(id, 1);
  if (action === "minus") changeQuantity(id, -1);
  if (action === "remove") removeItem(id);
});

// Checkout preview
document.getElementById("checkoutBtn").addEventListener("click", () => {
  const lines = getLines();
  const t = getTotals(lines);
  document.getElementById("summary").innerHTML =
    lines.map(l => `<p>${l.name} × ${l.qty} = ${money(l.lineTotal)}</p>`).join("") +
    `<p>Delivery: ${money(t.delivery)}</p>
     <p><strong>Total: ${money(t.total)}</strong></p>`;
  document.getElementById("preview").showModal();
});

render();