const INVENTORY = [
  { id: 1, name: "Amoxicilina 500mg (Caja x 12)", pharmacy: "Botica Salud Total", distance: 250, stock: 6, brandPrice: 18.5, genericPrice: 6.0 },
  { id: 2, name: "Amoxicilina 500mg (Caja x 12)", pharmacy: "Botica San José", distance: 400, stock: 4, brandPrice: 19.0, genericPrice: 5.5 },
  { id: 3, name: "Paracetamol 500mg (Blíster x 10)", pharmacy: "Botica Salud Total", distance: 250, stock: 15, brandPrice: 8.0, genericPrice: 2.0 },
  { id: 4, name: "Ibuprofeno 400mg (Caja x 10)", pharmacy: "Botica VidaFarma", distance: 650, stock: 8, brandPrice: 12.0, genericPrice: 3.5 }
];

let orders = JSON.parse(localStorage.getItem("medistock_pedidos")) || [];
let selectedSelection = null;

const hamburgerBtn = document.getElementById("hamburger-btn");
const navMenu = document.getElementById("main-nav");
hamburgerBtn.addEventListener("click", () => {
  const open = navMenu.classList.toggle("open");
  hamburgerBtn.setAttribute("aria-expanded", open);
});

function renderResults() {
  const query = document.getElementById("med-query").value.trim().toLowerCase();
  const sortBy = document.getElementById("sort-filter").value;

  let list = INVENTORY.filter(item => item.name.toLowerCase().includes(query));
  list.sort((a, b) => sortBy === "distance" ? a.distance - b.distance : a.genericPrice - b.genericPrice);

  const container = document.getElementById("results-list");
  if (list.length === 0) {
    container.innerHTML = `<p class="card">No se encontraron medicamentos con "${query}". Prueba con Amoxicilina o Paracetamol.</p>`;
    return;
  }

  container.innerHTML = list.map(item => `
    <article class="med-card">
      <span class="badge badge-free">En stock (${item.stock} unid.) • a ${item.distance} m</span>
      <h4>${item.name}</h4>
      <p class="muted-text">${item.pharmacy}</p>
      <div class="price-compare">
        <button class="btn-choice" onclick="pickOption(${item.id}, 'Marca', ${item.brandPrice})">
          Elegir Marca: S/ ${item.brandPrice.toFixed(2)}
        </button>
        <button class="btn-choice" onclick="pickOption(${item.id}, 'Genérico', ${item.genericPrice})">
          Elegir Genérico: S/ ${item.genericPrice.toFixed(2)}
        </button>
      </div>
    </article>
  `).join("");
}

window.pickOption = function(id, type, price) {
  const item = INVENTORY.find(i => i.id === id);
  selectedSelection = { ...item, type, price };
  document.getElementById("selected-item-info").textContent =
    `${item.name} (${type} — S/ ${price.toFixed(2)}) en ${item.pharmacy}`;
  document.getElementById("confirm-order-btn").disabled = false;
};

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  renderResults();
});

document.getElementById("confirm-order-btn").addEventListener("click", () => {
  const buyer = document.getElementById("buyer-name").value.trim();
  const dni = document.getElementById("buyer-dni").value.trim();
  if (!selectedSelection || !buyer || !dni) {
    alert("Selecciona un medicamento e ingresa tu nombre y DNI.");
    return;
  }

  const code = `MS-${Math.floor(1000 + Math.random() * 9000)}`;
  orders.push({
    id: Date.now(),
    code,
    med: selectedSelection.name,
    type: selectedSelection.type,
    price: selectedSelection.price,
    pharmacy: selectedSelection.pharmacy,
    buyer,
    dni
  });

  localStorage.setItem("medistock_pedidos", JSON.stringify(orders));
  renderOrders();

  const alertBox = document.getElementById("order-alert");
  alertBox.textContent = `¡Pedido ${code} apartado! Revisa "Mis Pedidos" para recoger sin fila.`;
  alertBox.classList.remove("hidden");
});

function renderOrders() {
  const container = document.getElementById("orders-list");
  document.getElementById("badge-count").textContent = orders.length;

  if (orders.length === 0) {
    container.innerHTML = `<p class="card">Aún no tienes medicamentos apartados.</p>`;
    return;
  }

  container.innerHTML = orders.map(o => `
    <article class="card">
      <span class="badge badge-free">APARTADO POR 45 MIN</span>
      <h3>${o.med}</h3>
      <p><small><strong>Opción:</strong> ${o.type} (S/ ${o.price.toFixed(2)})</small></p>
      <p><small><strong>Botica:</strong> ${o.pharmacy}</small></p>
      <p><small><strong>Titular:</strong> ${o.buyer} (DNI: ${o.dni})</small></p>
      <div class="pickup-code">${o.code}</div>
      <button class="btn-danger" onclick="cancelOrder(${o.id})">Cancelar apartado</button>
    </article>
  `).join("");
}

window.cancelOrder = function(id) {
  orders = orders.filter(o => o.id !== id);
  localStorage.setItem("medistock_pedidos", JSON.stringify(orders));
  renderOrders();
};

function switchView(targetId) {
  document.querySelectorAll(".view-section").forEach(s => s.classList.remove("active"));
  document.getElementById(targetId).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.target === targetId));
  navMenu.classList.remove("open");
}

document.querySelectorAll(".nav-btn, .footer-link-btn").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.target));
});

renderResults();
renderOrders();