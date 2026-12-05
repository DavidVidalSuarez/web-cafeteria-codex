const { horario, carta, whatsapp } = window.NUBECILLA;
const formulario = document.querySelector("#editor");
const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
formulario.elements.whatsapp.value = whatsapp;

function campo(texto, tipo, valor) {
  const etiqueta = document.createElement("label");
  const input = document.createElement("input");
  etiqueta.append(texto, input);
  input.type = tipo;
  input.value = valor;
  input.required = true;
  return { etiqueta, input };
}

const controlesHorario = horario.map((tramo, indice) => {
  const fila = document.createElement("div");
  fila.className = "editor-hours";
  const dia = document.createElement("strong");
  dia.textContent = dias[indice];
  const apertura = campo("Apertura", "time", tramo?.[0] ?? "08:00");
  const cierre = campo("Cierre", "time", tramo?.[1] ?? "16:00");
  const cerrado = campo("Cerrado", "checkbox", "");
  cerrado.etiqueta.className = "editor-check";
  cerrado.input.required = false;
  cerrado.input.checked = !tramo;
  for (const control of [apertura, cierre, cerrado]) {
    control.input.setAttribute("aria-label", dias[indice] + ", " + control.etiqueta.textContent);
  }
  function validar() {
    apertura.input.disabled = cerrado.input.checked;
    cierre.input.disabled = cerrado.input.checked;
    const valido = cerrado.input.checked || !cierre.input.value || cierre.input.value > apertura.input.value;
    cierre.input.setCustomValidity(valido ? "" : "El cierre debe ser posterior a la apertura.");
  }
  fila.addEventListener("input", validar);
  validar();
  fila.append(dia, apertura.etiqueta, cierre.etiqueta, cerrado.etiqueta);
  document.querySelector("#editar-horario").append(fila);
  return { apertura: apertura.input, cierre: cierre.input, cerrado: cerrado.input };
});

const controlesCarta = carta.map(({ titulo, productos }) => {
  const grupo = document.createElement("fieldset");
  const leyenda = document.createElement("legend");
  leyenda.textContent = titulo;
  const lista = document.createElement("div");
  const controles = [];
  function anadir(nombre = "", precio = "") {
    const fila = document.createElement("div");
    fila.className = "editor-row";
    const producto = campo("Producto", "text", nombre);
    producto.input.maxLength = 100;
    producto.input.pattern = ".*\\S.*";
    const importe = campo("Precio (€)", "number", precio);
    importe.input.min = "0";
    importe.input.step = "0.01";
    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.className = "secondary";
    quitar.textContent = "Quitar";
    const control = { producto: producto.input, importe: importe.input };
    quitar.addEventListener("click", () => {
      controles.splice(controles.indexOf(control), 1);
      const siguiente = fila.nextElementSibling?.querySelector("input");
      fila.remove();
      (siguiente || agregar).focus();
    });
    controles.push(control);
    fila.append(producto.etiqueta, importe.etiqueta, quitar);
    lista.append(fila);
    return producto.input;
  }
  const agregar = document.createElement("button");
  agregar.type = "button";
  agregar.className = "secondary";
  agregar.textContent = "Añadir producto";
  agregar.addEventListener("click", () => anadir().focus());
  productos.forEach(([nombre, precio]) => anadir(nombre, precio));
  grupo.append(leyenda, lista, agregar);
  document.querySelector("#editar-carta").append(grupo);
  return { titulo, controles };
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const datos = {
    whatsapp: formulario.elements.whatsapp.value,
    horario: controlesHorario.map(({ apertura, cierre, cerrado }) => cerrado.checked ? null : [apertura.value, cierre.value]),
    carta: controlesCarta.map(({ titulo, controles }) => ({
      titulo,
      productos: controles.map(({ producto, importe }) => [producto.value.trim(), Number(importe.value)])
    }))
  };
  const archivo = new Blob(["window.NUBECILLA = " + JSON.stringify(datos, null, 2) + ";\n"], { type: "text/javascript;charset=utf-8" });
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "datos.js";
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.querySelector("#editor-estado").textContent = "Archivo preparado. Sustituye el datos.js anterior para aplicar los cambios.";
});
