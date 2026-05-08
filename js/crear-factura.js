let facturaEditandoId = null;

const productosContainer =
  document.getElementById("productos-container");

const agregarProductoBtn =
  document.getElementById("agregar-producto");

const guardarFacturaBtn =
  document.getElementById("guardar-factura");

const totalTexto =
  document.getElementById("total");

function crearFilaProducto(nombre = "", cantidad = "", precio = "") {

  const div = document.createElement("div");

  div.classList.add("producto");

  div.innerHTML = `
    <input
      type="text"
      placeholder="Nombre Producto"
      class="nombre"
      value="${nombre}"
    >

    <input
      type="number"
      placeholder="Cantidad"
      class="cantidad"
      value="${cantidad}"
    >

    <input
      type="number"
      placeholder="Total Producto"
      class="precio"
      value="${precio}"
    >

    <button class="eliminar">
      X
    </button>
  `;

  productosContainer.appendChild(div);

  div.querySelector(".eliminar")
    .addEventListener("click", () => {
      div.remove();
      calcularTotal();
      showToast("Producto eliminado", "warning");
    });

  div.querySelector(".precio")
    .addEventListener("input", calcularTotal);
}

agregarProductoBtn
  .addEventListener("click", () => {
    crearFilaProducto();
  });

crearFilaProducto();

function calcularTotal() {

  let total = 0;

  const productos =
    document.querySelectorAll(".producto");

  productos.forEach(producto => {

    const precio =
      Number(
        producto.querySelector(".precio").value
      ) || 0;

    total += precio;

  });

  totalTexto.textContent = `Total: $${total}`;
}

guardarFacturaBtn
  .addEventListener("click", async () => {

    const proveedor =
      document.getElementById("proveedor").value;

    const numero_factura =
      document.getElementById("numero_factura").value;

    const fecha =
      document.getElementById("fecha").value;

    const productosHTML =
      document.querySelectorAll(".producto");

    const productos = [];

    let total = 0;

    productosHTML.forEach(producto => {

      const nombre =
        producto.querySelector(".nombre").value;

      const cantidad =
        Number(
          producto.querySelector(".cantidad").value
        );

      const precio =
        Number(
          producto.querySelector(".precio").value
        );

      total += precio;

      productos.push({
        nombre,
        cantidad,
        precio
      });

    });

    const dataFactura = {
      proveedor,
      numero_factura,
      fecha,
      productos,
      total
    };

    let error;

    if (facturaEditandoId) {

      const res = await supabaseClient
        .from("facturas")
        .update(dataFactura)
        .eq("id", facturaEditandoId);

      error = res.error;

    } else {

      const res = await supabaseClient
        .from("facturas")
        .insert([dataFactura]);

      error = res.error;

    }

    if (error) {
      showToast("Error al guardar factura", "error");
      console.log(error);
      return;
    }

    showToast(
      facturaEditandoId
        ? "Factura actualizada"
        : "Factura guardada",
      "success"
    );

    setTimeout(() => {
      location.reload();
    }, 1000);

  });


// ===============================
// 🔥 CARGAR FACTURA PARA EDITAR
// ===============================

window.cargarFacturaParaEditar = function (factura) {

  facturaEditandoId = factura.id;

  document.getElementById("proveedor").value =
    factura.proveedor;

  document.getElementById("fecha").value =
    factura.fecha;

  document.getElementById("numero_factura").value =
    factura.numero_factura || "";

  productosContainer.innerHTML = "";

  factura.productos.forEach(p => {

    crearFilaProducto(
      p.nombre,
      p.cantidad,
      p.precio
    );

  });

  calcularTotal();

  guardarFacturaBtn.textContent =
    "Actualizar Factura";

  showToast("Editando factura", "warning");

};


// ===============================
// 🔥 SI VIENE DESDE EDITAR
// ===============================

window.addEventListener("load", () => {

  const data =
    localStorage.getItem("facturaEditar");

  if (!data) return;

  const factura = JSON.parse(data);

  cargarFacturaParaEditar(factura);

  localStorage.removeItem("facturaEditar");

});