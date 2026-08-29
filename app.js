/**
 * Taller 5 — Dashboard / tienda virtual
 * Login simple (sin backend), roles, CRUD de productos y métricas.
 * Usuarios de prueba:
 *   admin / 1234     → puede crear y borrar
 *   vendedor / 1234  → solo ve el inventario
 */

const USERS = {
  admin: { pass: "1234", rol: "admin" },
  vendedor: { pass: "1234", rol: "vendedor" }
};

const KEY_USER = "taller_sesion";
const KEY_PROD = "taller_productos";

let sesion = JSON.parse(sessionStorage.getItem(KEY_USER) || "null");
let productos = JSON.parse(localStorage.getItem(KEY_PROD) || "null") || [
  { id: 1, nombre: "Teclado", precio: 80000, stock: 4 },
  { id: 2, nombre: "Mouse", precio: 35000, stock: 10 }
];

const loginBox = document.getElementById("login");
const panel = document.getElementById("panel");

document.getElementById("form-login").addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("user").value.trim();
  const pass = document.getElementById("pass").value;
  const cuenta = USERS[user];
  if (!cuenta || cuenta.pass !== pass) {
    document.getElementById("login-error").textContent = "Usuario o clave incorrectos";
    return;
  }
  sesion = { user, rol: cuenta.rol };
  sessionStorage.setItem(KEY_USER, JSON.stringify(sesion));
  mostrarPanel();
});

document.getElementById("salir").addEventListener("click", () => {
  sessionStorage.removeItem(KEY_USER);
  sesion = null;
  loginBox.classList.remove("oculto");
  panel.classList.add("oculto");
});

document.getElementById("form-prod").addEventListener("submit", (e) => {
  e.preventDefault();
  if (sesion.rol !== "admin") return;
  productos.push({
    id: Date.now(),
    nombre: document.getElementById("nombre").value.trim(),
    precio: Number(document.getElementById("precio").value),
    stock: Number(document.getElementById("stock").value)
  });
  localStorage.setItem(KEY_PROD, JSON.stringify(productos));
  e.target.reset();
  pintarTabla();
});

document.getElementById("tbody").addEventListener("click", (e) => {
  const id = e.target.dataset.del;
  if (!id || sesion.rol !== "admin") return;
  productos = productos.filter((p) => String(p.id) !== id);
  localStorage.setItem(KEY_PROD, JSON.stringify(productos));
  pintarTabla();
});

function mostrarPanel() {
  loginBox.classList.add("oculto");
  panel.classList.remove("oculto");
  document.getElementById("quien").textContent = `${sesion.user} · rol ${sesion.rol}`;
  document.getElementById("form-prod").style.display = sesion.rol === "admin" ? "grid" : "none";
  pintarTabla();
}

function pintarTabla() {
  document.getElementById("stat-prod").textContent = productos.length;
  document.getElementById("stat-stock").textContent = productos.reduce((a, p) => a + p.stock, 0);
  document.getElementById("stat-valor").textContent = productos
    .reduce((a, p) => a + p.precio * p.stock, 0)
    .toLocaleString("es-CO", { style: "currency", currency: "COP" });

  document.getElementById("tbody").innerHTML = productos.map((p) => `
    <tr>
      <td>${p.nombre}</td>
      <td>${p.precio.toLocaleString("es-CO")}</td>
      <td>${p.stock}</td>
      <td>${sesion.rol === "admin" ? `<button data-del="${p.id}">Borrar</button>` : ""}</td>
    </tr>
  `).join("");
}

if (sesion) mostrarPanel();
