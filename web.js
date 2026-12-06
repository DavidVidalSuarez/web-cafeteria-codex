function datosValidos(datos) {
  const horaValida = valor => typeof valor === "string" && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(valor);
  return datos
    && typeof datos.whatsapp === "string" && /^[1-9][0-9]{7,14}$/.test(datos.whatsapp)
    && Array.isArray(datos.horario) && datos.horario.length === 7
    && datos.horario.every(tramo => tramo === null || (
      Array.isArray(tramo) && tramo.length === 2 && tramo.every(horaValida) && tramo[0] < tramo[1]
    ))
    && Array.isArray(datos.carta) && datos.carta.length > 0
    && datos.carta.every(seccion => seccion && typeof seccion.titulo === "string"
      && Array.isArray(seccion.productos) && seccion.productos.every(producto => (
        Array.isArray(producto) && typeof producto[0] === "string"
        && Number.isFinite(producto[1]) && producto[1] >= 0
      )));
}

function iniciarWeb({ carta, horario, whatsapp }) {
  const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
  const reloj = new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  const iconos = [
    "M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zm13 1h2a2 2 0 0 1 0 4h-2M3 22h17M8 7c-2-2 2-2 0-4m5 4c-2-2 2-2 0-4",
    "M3 17h18M5 17a7 7 0 0 1 14 0M12 5V2m8 6 2-2M4 8 2 6M5 21h14",
    "M3 16c2-7 6-11 9-11s7 4 9 11c0 4-5 3-6 0H9c-1 3-6 4-6 0Zm6 0-3-5m9 5 3-5M10 6l-1 10m5-10 1 10",
    "M6 9h12l-2 13H8ZM12 9l2-6 5-1M7 14c3 2 7-2 10 0"
  ];

  function elemento(etiqueta, contenido, clase) {
    const nodo = document.createElement(etiqueta);
    if (contenido !== undefined) nodo.textContent = contenido;
    if (clase) nodo.className = clase;
    return nodo;
  }

  carta.forEach(({ titulo, productos }, indice) => {
    const tarjeta = elemento("article", undefined, "menu-card");
    tarjeta.innerHTML = '<svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (iconos[indice] ?? "") + '"/></svg>';
    const lista = elemento("ul");
    for (const [nombre, precio] of productos) {
      const fila = elemento("li");
      fila.append(elemento("span", nombre), elemento("span", euros.format(precio), "price"));
      lista.append(fila);
    }
    tarjeta.append(elemento("h3", titulo), lista);
    document.querySelector("#menu").append(tarjeta);
  });

  function ahoraMadrid() {
    const partes = Object.fromEntries(reloj.formatToParts(new Date()).map(({ type, value }) => [type, value]));
    return { fecha: [partes.year, partes.month, partes.day].join("-"), hora: partes.hour + ":" + partes.minute };
  }

  function diaSemana(fecha) {
    return (new Date(fecha + "T12:00:00Z").getUTCDay() + 6) % 7;
  }

  const estado = document.querySelector("#estado");
  const filas = horario.map((tramo, indice) => {
    const fila = elemento("div", undefined, "hour");
    fila.append(elemento("dt", dias[indice]), elemento("dd", tramo ? tramo.join("–") : "Cerrado"));
    document.querySelector("#horas").append(fila);
    return fila;
  });

  function actualizarEstado({ fecha, hora }) {
    const indice = diaSemana(fecha);
    const tramo = horario[indice];
    const abierto = Boolean(tramo && hora >= tramo[0] && hora < tramo[1]);
    estado.textContent = abierto ? "Abierto ahora" : "Cerrado ahora";
    estado.classList.toggle("open", abierto);
    filas.forEach((fila, i) => {
      fila.classList.toggle("today", i === indice);
      if (i === indice) fila.setAttribute("aria-current", "date");
      else fila.removeAttribute("aria-current");
    });
  }

  const formulario = document.querySelector("#reserva-form");
  const { nombre, telefono, dia, hora, personas } = formulario.elements;
  const nota = document.querySelector("#reserva-nota");
  document.querySelector("#llamar-reservas").href = "tel:+" + whatsapp;

  function validarPersonas() {
    const mensaje = personas.validity.rangeOverflow
      ? document.querySelector("#reserva-grupos").textContent
      : "";
    personas.setCustomValidity(mensaje);
  }

  function actualizarHoras(ahora = ahoraMadrid()) {
    dia.min = ahora.fecha;
    const seleccion = hora.value;
    const tramo = horario[diaSemana(dia.value)];
    const opciones = [];
    if (tramo && dia.value >= ahora.fecha) {
      const minutos = (valor) => Number(valor.slice(0, 2)) * 60 + Number(valor.slice(3));
      for (let minuto = minutos(tramo[0]); minuto < minutos(tramo[1]); minuto += 30) {
        const valor = [Math.floor(minuto / 60), minuto % 60].map(n => String(n).padStart(2, "0")).join(":");
        if (dia.value > ahora.fecha || valor > ahora.hora) opciones.push(new Option(valor, valor));
      }
    }
    opciones.unshift(new Option(dia.value ? "Elige una hora" : "Elige primero un día", ""));
    const hanCambiado = opciones.length !== hora.options.length || opciones.some((opcion, indice) => (
      opcion.value !== hora.options[indice].value || opcion.text !== hora.options[indice].text
    ));
    if (hanCambiado) {
      hora.replaceChildren(...opciones);
      hora.value = opciones.some(opcion => opcion.value === seleccion) ? seleccion : "";
    }
    hora.disabled = opciones.length === 1;
    nota.textContent = dia.value && hora.disabled ? "No quedan horas disponibles para ese día según el horario. Elige otra fecha." : "";
  }

  dia.addEventListener("change", () => actualizarHoras());
  hora.addEventListener("focus", () => actualizarHoras());
  nombre.addEventListener("input", () => nombre.setCustomValidity(""));
  telefono.addEventListener("input", () => telefono.setCustomValidity(""));
  personas.addEventListener("input", validarPersonas);
  personas.addEventListener("invalid", validarPersonas);
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    actualizarHoras();
    if (!hora.value) {
      if (!hora.disabled) hora.reportValidity();
      else if (!dia.reportValidity()) return;
      else dia.focus();
      return;
    }
    nombre.setCustomValidity(nombre.value.trim() ? "" : "Escribe tu nombre.");
    const numero = telefono.value.trim();
    const valido = /^\+?[\d ()-]+$/.test(numero) && /^\d{9,15}$/.test(numero.replace(/\D/g, ""));
    telefono.setCustomValidity(valido ? "" : "Escribe un teléfono válido.");
    if (!formulario.reportValidity()) return;
    const fecha = dia.value.split("-").reverse().join("/");
    const mensaje = [
      "Hola, Café Nubecilla. Quisiera reservar una mesa.",
      "Nombre: " + nombre.value.trim(),
      "Teléfono: " + numero,
      "Día: " + fecha,
      "Hora: " + hora.value,
      "Personas: " + personas.value
    ].join("\n");
    window.location.assign("https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(mensaje));
  });

  let temporizador;
  function actualizarReloj() {
    clearTimeout(temporizador);
    const ahora = ahoraMadrid();
    actualizarEstado(ahora);
    actualizarHoras(ahora);
    temporizador = setTimeout(actualizarReloj, 60000 - Date.now() % 60000);
  }

  actualizarReloj();
  window.addEventListener("pageshow", actualizarReloj);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) actualizarReloj();
  });
  estado.hidden = false;
  for (const id of ["carta-aviso", "horario-aviso", "reserva-aviso"]) {
    document.getElementById(id).hidden = true;
  }
  document.querySelector("#reserva-campos").disabled = false;
}

if (datosValidos(window.NUBECILLA)) iniciarWeb(window.NUBECILLA);
