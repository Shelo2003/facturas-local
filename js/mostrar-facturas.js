const container =
  document.getElementById("facturas-container");

const buscador =
  document.getElementById("buscar");

let facturasGlobal = [];

async function cargarFacturas() {

  const { data, error } = await supabaseClient
    .from("facturas")
    .select("*")
    .order("fecha", { ascending: false });

  if (error) {
    console.log(error);
    showToast("Error al cargar facturas", "error");
    return;
  }

  facturasGlobal = data;
  container.innerHTML = "";

  const grupos = agruparPorSemana(data);

  Object.keys(grupos).forEach(semana => {

    // 📅 TÍTULO DE SEMANA
    const titulo = document.createElement("div");
    titulo.classList.add("semana-title");
    titulo.textContent = `📅 ${semana}`;

    container.appendChild(titulo);

    // 📦 FACTURAS
    grupos[semana].forEach(factura => {
      renderFactura(factura);
    });

  });
}

function renderFactura(factura) {

  const card = document.createElement("div");
  card.classList.add("factura-card");

  let productosHTML = "";

  factura.productos.forEach(p => {
    productosHTML += `
      <tr>
        <td>${p.nombre}</td>
        <td>${p.cantidad}</td>
        <td>$${p.precio}</td>
      </tr>
    `;
  });

  card.innerHTML = `
    <div class="factura-header">

      <div><strong>Factura:</strong> ${factura.numero_factura || "SIN N°"}</div>
      <div><strong>Proveedor:</strong> ${factura.proveedor}</div>
      <div><strong>Fecha:</strong> ${factura.fecha}</div>

      <div style="display:flex; gap:10px;">
        <button class="btn-editar">Editar</button>
        <button class="btn-eliminar">Eliminar</button>
        <button class="btn-word">WORD</button>
      </div>

    </div>

    <div class="factura-detalle">

      <table border="1">
        <tr>
          <th>Producto</th>
          <th>Cantidad</th>
          <th>Precio</th>
        </tr>

        ${productosHTML}
      </table>

      <h3>Total: $${factura.total}</h3>

    </div>
  `;

  const detalle =
    card.querySelector(".factura-detalle");

  const btnEliminar =
    card.querySelector(".btn-eliminar");

  const btnEditar =
    card.querySelector(".btn-editar");

  const btnWORD =
    card.querySelector(".btn-word");

  detalle.style.display = "none";

  // 🔽 toggle detalle
  card.querySelector(".factura-header")
    .addEventListener("click", (e) => {
      if (e.target.tagName === "BUTTON") return;

      detalle.style.display =
        detalle.style.display === "none"
          ? "block"
          : "none";
    });

  // 🗑 ELIMINAR
  btnEliminar.addEventListener("click", async (e) => {
    e.stopPropagation();

    if (!confirm("¿Eliminar factura?")) return;

    const { error } = await supabaseClient
      .from("facturas")
      .delete()
      .eq("id", factura.id);

    if (error) {
      showToast("Error al eliminar", "error");
      return;
    }

    card.remove();
    showToast("Factura eliminada", "warning");
  });

  // ✏ EDITAR
  btnEditar.addEventListener("click", (e) => {
    e.stopPropagation();

    if (!confirm("¿Editar factura?")) return;

    localStorage.setItem(
      "facturaEditar",
      JSON.stringify(factura)
    );

    window.location.href = "index.html";
  });

  // 📄 WORD EXPORT
  btnWORD.addEventListener("click", (e) => {
    e.stopPropagation();

    try {

      showToast("Generando Word...", "warning");

      const clone = card.cloneNode(true);
      clone.querySelectorAll("button").forEach(b => b.remove());

      const html = `
        <html>
          <head><meta charset="utf-8"></head>
          <body>${clone.innerHTML}</body>
        </html>
      `;

      if (!window.htmlDocx) {
        showToast("Error: Word no cargado", "error");
        return;
      }

      const blob = window.htmlDocx.asBlob(html);

      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `factura-${factura.numero_factura || factura.id}.docx`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (err) {
      console.log(err);
      showToast("Error generando Word", "error");
    }
  });

  container.appendChild(card);
}

// =========================
// 📅 AGRUPAR POR SEMANA
// =========================

function agruparPorSemana(facturas) {

  const grupos = {};

  facturas.forEach(f => {

    const fecha = new Date(f.fecha);

    const inicio = new Date(fecha);
    inicio.setDate(fecha.getDate() - fecha.getDay());

    const fin = new Date(inicio);
    fin.setDate(inicio.getDate() + 6);

    const key =
      `Semana ${getWeekNumber(fecha)} (${formatDate(inicio)} → ${formatDate(fin)})`;

    if (!grupos[key]) {
      grupos[key] = [];
    }

    grupos[key].push(f);

  });

  return grupos;
}

function getWeekNumber(date) {

  const firstJan = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - firstJan) / (24 * 60 * 60 * 1000));

  return Math.ceil((days + firstJan.getDay() + 1) / 7);
}

function formatDate(date) {

  return date.toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "short"
  });
}

// =========================
// 🚀 INIT
// =========================

cargarFacturas();


// 🔍 BUSCADOR
buscador.addEventListener("input", () => {

  const valor = buscador.value.toLowerCase();

  document.querySelectorAll(".factura-card").forEach(card => {

    card.style.display =
      card.textContent.toLowerCase().includes(valor)
        ? "block"
        : "none";

  });

});