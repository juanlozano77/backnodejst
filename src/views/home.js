// Panel web sencillo para probar la API desde el navegador.
// Se sirve en "/" desde el mismo servidor Express (mismo dominio en Vercel).
export const homePage = /* html */ `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TechLab · Administración de productos</title>
<style>
  :root { --bg:#f5f6f8; --card:#fff; --text:#1d2330; --muted:#677084; --line:#e2e5ea;
          --accent:#2f5bea; --danger:#d23b3b; --ok:#1f8a4c; }
  * { box-sizing:border-box; }
  body { margin:0; font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
         background:var(--bg); color:var(--text); }
  header { background:var(--card); border-bottom:1px solid var(--line); padding:14px 24px;
           display:flex; justify-content:space-between; align-items:center; }
  header h1 { font-size:18px; margin:0; }
  header span { color:var(--muted); font-size:13px; }
  main { max-width:980px; margin:24px auto; padding:0 16px; display:grid; gap:20px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:20px; }
  .card h2 { font-size:16px; margin:0 0 14px; }
  form { display:flex; flex-wrap:wrap; gap:10px; align-items:end; }
  label { display:flex; flex-direction:column; font-size:12px; color:var(--muted); gap:4px; }
  input { font:inherit; padding:8px 10px; border:1px solid var(--line); border-radius:6px; min-width:120px; }
  button { font:inherit; padding:8px 14px; border-radius:6px; border:1px solid var(--accent);
           background:var(--accent); color:#fff; cursor:pointer; }
  button.ghost { background:transparent; color:var(--accent); }
  button.danger { background:transparent; color:var(--danger); border-color:var(--danger); }
  button:disabled { opacity:.5; cursor:default; }
  table { width:100%; border-collapse:collapse; }
  th, td { text-align:left; padding:8px; border-bottom:1px solid var(--line); vertical-align:middle; }
  th { font-size:12px; color:var(--muted); font-weight:600; }
  td.num { font-variant-numeric:tabular-nums; }
  td input { min-width:0; width:100%; padding:5px 8px; }
  .actions { display:flex; gap:6px; justify-content:flex-end; }
  .id { font-family:ui-monospace,monospace; font-size:12px; color:var(--muted); }
  #status { font-size:13px; padding:10px 14px; border-radius:6px; display:none; }
  #status.ok { display:block; background:#e8f6ee; color:var(--ok); }
  #status.err { display:block; background:#fdecec; color:var(--danger); }
  .hidden { display:none !important; }
  .empty { color:var(--muted); text-align:center; padding:20px; }
</style>
</head>
<body>
<header>
  <h1>TechLab · Productos</h1>
  <div><span id="who"></span> <button id="logout" class="ghost hidden">Salir</button></div>
</header>

<main>
  <div id="status"></div>

  <section class="card" id="loginCard">
    <h2>Iniciar sesión</h2>
    <form id="loginForm">
      <label>Email <input name="email" type="email" required></label>
      <label>Contraseña <input name="password" type="password" required></label>
      <button type="submit">Ingresar</button>
    </form>
  </section>

  <section class="card hidden" id="createCard">
    <h2>Nuevo producto</h2>
    <form id="createForm">
      <label>Nombre <input name="nombre" required></label>
      <label>Precio <input name="precio" type="number" min="0" step="0.01" required></label>
      <label>Stock <input name="stock" type="number" min="0" step="1" required></label>
      <label>Categoría <input name="categoria"></label>
      <button type="submit">Crear</button>
    </form>
  </section>

  <section class="card hidden" id="listCard">
    <h2>Catálogo <button id="reload" class="ghost" style="margin-left:8px">Actualizar</button></h2>
    <table>
      <thead><tr><th>ID</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Categoría</th><th></th></tr></thead>
      <tbody id="rows"></tbody>
    </table>
  </section>
</main>

<script>
const $ = (s) => document.querySelector(s);
let token = null;
try { token = sessionStorage.getItem("token"); } catch (e) {}

function show(msg, ok = true) {
  const el = $("#status");
  el.textContent = msg;
  el.className = ok ? "ok" : "err";
}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) logout(false);
    const extra = data.details ? " — " + data.details.join("; ") : "";
    throw new Error(res.status + ": " + (data.error || "Error") + extra);
  }
  return data;
}

function setLogged(email) {
  const logged = !!token;
  $("#loginCard").classList.toggle("hidden", logged);
  $("#createCard").classList.toggle("hidden", !logged);
  $("#listCard").classList.toggle("hidden", !logged);
  $("#logout").classList.toggle("hidden", !logged);
  $("#who").textContent = logged ? (email || "") : "";
}

function logout(msg = true) {
  token = null;
  try { sessionStorage.removeItem("token"); } catch (e) {}
  setLogged();
  if (msg) show("Sesión cerrada");
}

function cell(text, cls) {
  const td = document.createElement("td");
  td.textContent = text ?? "";
  if (cls) td.className = cls;
  return td;
}

function input(value, type = "text") {
  const i = document.createElement("input");
  i.type = type; i.value = value ?? "";
  if (type === "number") i.min = "0";
  return i;
}

async function loadProducts() {
  const tbody = $("#rows");
  try {
    const products = await api("/api/products");
    tbody.replaceChildren();
    if (!products.length) {
      const tr = document.createElement("tr");
      const td = cell("No hay productos cargados", "empty"); td.colSpan = 6;
      tr.append(td); tbody.append(tr); return;
    }
    for (const p of products) tbody.append(row(p));
  } catch (err) { show(err.message, false); }
}

function row(p) {
  const tr = document.createElement("tr");
  const actions = document.createElement("td");
  const box = document.createElement("div"); box.className = "actions";
  const edit = document.createElement("button"); edit.textContent = "Editar"; edit.className = "ghost";
  const del = document.createElement("button"); del.textContent = "Eliminar"; del.className = "danger";
  box.append(edit, del); actions.append(box);

  tr.append(cell(p.id, "id"), cell(p.nombre), cell("$ " + p.precio, "num"),
            cell(p.stock, "num"), cell(p.categoria), actions);

  edit.onclick = () => {
    const fields = { nombre: input(p.nombre), precio: input(p.precio, "number"),
                     stock: input(p.stock, "number"), categoria: input(p.categoria) };
    const tds = [cell(p.id, "id")];
    for (const k of ["nombre", "precio", "stock", "categoria"]) {
      const td = document.createElement("td"); td.append(fields[k]); tds.push(td);
    }
    const save = document.createElement("button"); save.textContent = "Guardar";
    const cancel = document.createElement("button"); cancel.textContent = "Cancelar"; cancel.className = "ghost";
    const a = document.createElement("td"); const b = document.createElement("div");
    b.className = "actions"; b.append(save, cancel); a.append(b); tds.push(a);
    tr.replaceChildren(...tds);
    cancel.onclick = () => tr.replaceWith(row(p));
    save.onclick = async () => {
      try {
        const body = { nombre: fields.nombre.value, precio: Number(fields.precio.value),
                       stock: Number(fields.stock.value), categoria: fields.categoria.value };
        const { product } = await api("/api/products/" + p.id, { method: "PUT", body: JSON.stringify(body) });
        tr.replaceWith(row(product));
        show("Producto actualizado");
      } catch (err) { show(err.message, false); }
    };
  };

  let armed = false;
  del.onclick = async () => {
    if (!armed) { armed = true; del.textContent = "¿Confirmar?"; setTimeout(() => { armed = false; del.textContent = "Eliminar"; }, 3000); return; }
    try {
      await api("/api/products/" + p.id, { method: "DELETE" });
      tr.remove();
      show("Producto eliminado");
    } catch (err) { show(err.message, false); }
  };
  return tr;
}

$("#loginForm").onsubmit = async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  try {
    const data = await api("/auth/login", { method: "POST",
      body: JSON.stringify({ email: f.get("email"), password: f.get("password") }) });
    token = data.token;
    try { sessionStorage.setItem("token", token); sessionStorage.setItem("email", f.get("email")); } catch (e) {}
    setLogged(f.get("email"));
    show("Sesión iniciada");
    loadProducts();
  } catch (err) { show(err.message, false); }
};

$("#createForm").onsubmit = async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const body = { nombre: f.get("nombre"), precio: Number(f.get("precio")), stock: Number(f.get("stock")) };
  if (f.get("categoria")) body.categoria = f.get("categoria");
  try {
    await api("/api/products/create", { method: "POST", body: JSON.stringify(body) });
    e.target.reset();
    show("Producto creado");
    loadProducts();
  } catch (err) { show(err.message, false); }
};

$("#reload").onclick = loadProducts;
$("#logout").onclick = () => logout();

let savedEmail = null;
try { savedEmail = sessionStorage.getItem("email"); } catch (e) {}
setLogged(savedEmail);
if (token) loadProducts();
</script>
</body>
</html>`;
