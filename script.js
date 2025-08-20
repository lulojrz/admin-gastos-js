let gastos = JSON.parse(localStorage.getItem("gastos_lista")) || [];

let boton = document.getElementById("btn");
let descripcion = document.getElementById("gasto_descripcion");
let descripcion_confirmado = false;
let error_descripcion = document.getElementById("descError");

let valor = document.getElementById("gasto");
let monto_confirmado = false;
let gasto_error = document.getElementById("gastoError");

let categoria = document.getElementById("Select");
let tabla_gastos = document.getElementById("gastosTable");
let miGrafico = null; // variable global para guardar el gráfico

// Validación de descripción
descripcion.addEventListener("keyup", () => {
  let desc = descripcion.value.trim();
  if (desc.length < 3) {
    error_descripcion.textContent = "La descripción es muy corta.";
    error_descripcion.style.display = "block";
    descripcion_confirmado = false;
  } else {
    error_descripcion.style.display = "none";
    descripcion_confirmado = true;
  }
});

// Validación de monto
valor.addEventListener("keyup", () => {
  let value = parseFloat(valor.value);
  if (value > 0) {
    gasto_error.style.display = "none";
    monto_confirmado = true;
  } else {
    gasto_error.style.display = "block";
    monto_confirmado = false;
  }
});

// Guardar gasto
boton.addEventListener("click", (e) => {
  e.preventDefault();

  // Validar si el usuario no escribió antes
  if (descripcion.value.trim().length >= 3) descripcion_confirmado = true;
  if (parseFloat(valor.value) > 0) monto_confirmado = true;

  if (descripcion_confirmado && monto_confirmado) {
    let gasto_nuevo = {
      descripcion: descripcion.value.trim(),
      valor: parseFloat(valor.value).toFixed(2),
      categoria: categoria.value,
      fecha: `${new Date().getDate()}/${new Date().getMonth() + 1}/${new Date().getFullYear()}`,
      id: descripcion.value.trim() + Date.now()
    };

    gastos.push(gasto_nuevo);
    localStorage.setItem("gastos_lista", JSON.stringify(gastos));

    renderizado();
    renderizadoGrafico()

    // Limpiar campos
    descripcion.value = "";
    valor.value = "";
  } else {
    Toastify({
      text: "Error en parámetros",
      duration: 4000,
      gravity: "top",
      position: "center",
      close: true,
      style: {
        background: "linear-gradient(to right,orange, red)",
        fontWeight: "bold",
        padding: "14px",
        borderRadius: "6px",
      },
    }).showToast();
  }
});

// Renderizar tabla
function renderizado() {
  tabla_gastos.innerHTML = "";
  gastos.forEach((gasto) => {
    tabla_gastos.innerHTML += `
      <tr class="fila_gasto">
        <td>${gasto.descripcion}</td>
        <td class="space">$${gasto.valor} <button class="edit" data-id=${gasto.id}>Edit</button></td>
        <td value =${gasto.categoria}>${gasto.categoria}</td>
        <td>${gasto.fecha}</td>
      </tr>
    `;
  });
}

// Al cargar la página, mostrar gastos guardados
renderizado();
renderizadoGrafico()

// Manejar edición de gastos
tabla_gastos.addEventListener("click", (e) => {
  let boton_editar = e.target.closest(".edit")
  if (boton_editar) {
    let nro_id = boton_editar.dataset.id
    let gasto_encontrado = gastos.find((gasto) => gasto.id == nro_id)
    descripcion.value = gasto_encontrado.descripcion
    valor.value = gasto_encontrado.valor
    categoria.value = gasto_encontrado.categoria
    boton.textContent = "Editar"
    let nuevo_array = gastos.filter((gasto) => gasto.id !== nro_id)
    gastos = nuevo_array
    renderizado()
    renderizadoGrafico()
    localStorage.setItem("gastos_lista", JSON.stringify(gastos))
  }


})

//botones de filtro
let container_buttons = document.querySelector(".button-container")
let filas_gastos = document.querySelectorAll(".fila_gasto")
let array_gastos = []
filas_gastos.forEach((gasto) => { array_gastos.push(gasto) })
console.log(array_gastos)
container_buttons.addEventListener("click", (e) => {
  let filtro = e.target.closest(".btn-primary")
  let filtro_text = filtro.value.trim()
  if (filtro_text !== "todos") {
    let encontrados = array_gastos.filter((gasto) => gasto.children[2].textContent.trim() != filtro_text)
    let filtrados = array_gastos.filter((gasto) => gasto.children[2].textContent.trim() == filtro_text)
    if (filtrados) {
      encontrados.forEach((dato) => { dato.style.display = "none" })
      filtrados.forEach((dato) => { dato.style.display = "table-row" })
    }


  } else {
    array_gastos.forEach((gasto) => gasto.style.display = "table-row")
  }


})
//hacer grafico

function renderizadoGrafico() {
  // Si ya existe un gráfico, destruirlo antes de crear uno nuevo
  if (miGrafico) {
    miGrafico.destroy();
  }

  // Procesar datos
  let categorias = {};
  gastos.forEach(gasto => {
    if (!categorias[gasto.categoria]) {
      categorias[gasto.categoria] = 0;
    }
    categorias[gasto.categoria] += parseFloat(gasto.valor);
  });

  // Crear nuevo gráfico
  let ctx = document.getElementById('myChart').getContext('2d');
  miGrafico = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: Object.keys(categorias),
      datasets: [{
        data: Object.values(categorias),
        backgroundColor: ['#3498db', '#e74c3c', '#2ecc71', '#f1c40f'],
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
      
    }
  });
}
