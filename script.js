"use strict";

/* ===== Utilidades ===== */
const $ = (id) => document.getElementById(id);
const dinero = (n) => "S/. " + n.toFixed(2);
const soloDigitos = (txt) => txt.replace(/\D/g, "");
const soloLetras = /^[\p{L}]+(?:[ '\-][\p{L}]+)*$/u;

const edad = $("edad");
const celular = $("celular");
const fijo = $("fijo");
const dni = $("dni");
const correo = $("correo");

/* ===== Validaciones de datos personales ===== */

// Solo se permiten dígitos en celular, fijo y DNI
[celular, fijo, dni].forEach((caja) => {
  caja.addEventListener("input", () => {
    caja.value = soloDigitos(caja.value).slice(0, caja.maxLength);
  });
});

// Edad: 16 o más
edad.addEventListener("change", () => {
  if (edad.value === "") return;
  const valor = parseInt(edad.value, 10);
  if (isNaN(valor) || valor < 16) {
    alert("La edad debe ser igual o mayor a 16 años.");
    edad.value = "";
  }
});

// Celular: el primer dígito debe ser 9 (se controla apenas se escribe o se pega)
celular.addEventListener("input", () => {
  if (celular.value.length > 0 && celular.value.charAt(0) !== "9") {
    alert("El teléfono celular debe empezar con 9.");
    celular.value = "";
  }
});

// Celular: 9 dígitos y empieza con 9
celular.addEventListener("change", () => {
  const v = celular.value;
  if (v === "") return;
  if (v.charAt(0) !== "9") {
    alert("El teléfono celular debe empezar con 9.");
    celular.value = "";
  } else if (v.length !== 9) {
    alert("El teléfono celular debe tener 9 dígitos. Está incompleto.");
  }
});

// Fijo: 6 dígitos y no empieza con 1
fijo.addEventListener("change", () => {
  const v = fijo.value;
  if (v === "") return;
  if (v.charAt(0) === "1") {
    alert("El teléfono fijo no puede empezar con 1.");
    fijo.value = "";
  } else if (v.length !== 6) {
    alert("El teléfono fijo debe tener 6 dígitos. Está incompleto.");
  }
});

// DNI: exactamente 8 dígitos
dni.addEventListener("change", () => {
  const v = dni.value;
  if (v === "") return;
  if (v.length !== 8) {
    alert("El DNI está incompleto o es incorrecto. Debe tener 8 dígitos.");
  }
});

// Correo: debe tener @
correo.addEventListener("change", () => {
  if (correo.value.trim() === "") return;
  if (correo.value.indexOf("@") === -1) {
    alert("El correo electrónico debe contener el símbolo @.");
    correo.value = "";
  }
});

/* ===== Cálculos de carrera y ciclos ===== */
function costoCredito() {
  const elegida = document.querySelector('input[name="carrera"]:checked');
  return elegida ? parseFloat(elegida.value) : 0;
}

function nombreDe(input) {
  return input.closest("label").querySelector(".nom").textContent;
}

function calcularCiclo(nombre, idTotal, idCosto, idCredito) {
  const marcados = document.querySelectorAll('input[name="' + nombre + '"]:checked');
  let creditos = 0;
  marcados.forEach((c) => { creditos += parseInt(c.value, 10); });
  const costo = costoCredito();
  $(idCredito).value = dinero(costo);
  $(idTotal).value = creditos;
  $(idCosto).value = dinero(creditos * costo);
  return { creditos: creditos, monto: creditos * costo, marcados: marcados };
}

function actualizarTodo() {
  const c1 = calcularCiclo("c1", "totalC1", "costoC1", "creditoC1");
  const c2 = calcularCiclo("c2", "totalC2", "costoC2", "creditoC2");

  $("totalGeneral").value = c1.creditos + c2.creditos;
  $("pagoTotal").value = dinero(c1.monto + c2.monto);

  const lista = $("detalleCursos");
  lista.innerHTML = "";
  const agregar = (ciclo, marcados) => {
    marcados.forEach((c) => {
      const li = document.createElement("li");
      li.textContent = ciclo + ": " + nombreDe(c) + " (" + c.value + " créditos)";
      lista.appendChild(li);
    });
  };
  agregar("Ciclo 1", c1.marcados);
  agregar("Ciclo 2", c2.marcados);
  if (!lista.children.length) {
    const li = document.createElement("li");
    li.textContent = "Aún no has seleccionado cursos.";
    lista.appendChild(li);
  }
  $("vistaCompleta").hidden = true;
}

document.querySelectorAll('input[name="carrera"], input[name="c1"], input[name="c2"]')
  .forEach((i) => i.addEventListener("change", actualizarTodo));

/* ===== Botones Limpiar ===== */
$("limpiarCarrera").addEventListener("click", () => {
  document.querySelectorAll('input[name="carrera"]').forEach((r) => { r.checked = false; });
  actualizarTodo();
});
$("limpiarC1").addEventListener("click", () => {
  document.querySelectorAll('input[name="c1"]').forEach((c) => { c.checked = false; });
  actualizarTodo();
});
$("limpiarC2").addEventListener("click", () => {
  document.querySelectorAll('input[name="c2"]').forEach((c) => { c.checked = false; });
  actualizarTodo();
});
$("limpiarTodo").addEventListener("click", () => {
  $("formulario").reset();
  actualizarTodo();
});

/* ===== Mostrar todo y PDF ===== */
$("mostrarTodo").addEventListener("click", () => {
  const vista = $("vistaCompleta");
  vista.innerHTML = "";

  const titulo = (txt) => {
    const h = document.createElement("h3");
    h.textContent = txt;
    vista.appendChild(h);
  };
  const linea = (txt) => {
    const p = document.createElement("p");
    p.textContent = txt;
    vista.appendChild(p);
  };
  const vacio = (v) => (v && String(v).trim() !== "" ? v : "(sin completar)");

  titulo("DATOS PERSONALES");
  linea("Nombre: " + vacio($("nombre").value));
  linea("Apellido Paterno: " + vacio($("paterno").value));
  linea("Apellido Materno: " + vacio($("materno").value));
  linea("Edad: " + vacio(edad.value));
  linea("Teléfono Celular: " + vacio(celular.value));
  linea("Teléfono Fijo: " + vacio(fijo.value));
  linea("DNI: " + vacio(dni.value));
  linea("Correo Electrónico: " + vacio(correo.value));

  titulo("CARRERA");
  const elegida = document.querySelector('input[name="carrera"]:checked');
  linea(elegida
    ? nombreDe(elegida) + " (crédito a " + dinero(parseFloat(elegida.value)) + ")"
    : "(sin elegir)");

  titulo("CURSOS MATRICULADOS");
  const cursos = document.querySelectorAll('input[name="c1"]:checked, input[name="c2"]:checked');
  if (!cursos.length) {
    linea("(sin cursos)");
  } else {
    cursos.forEach((c) => {
      linea((c.name === "c1" ? "Ciclo 1: " : "Ciclo 2: ") + nombreDe(c) + " (" + c.value + " créditos)");
    });
  }

  titulo("TOTAL A PAGAR");
  linea("Total de créditos: " + $("totalGeneral").value);
  linea("Total a pagar: " + $("pagoTotal").value);

  vista.hidden = false;
  vista.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

// PDF: abre el cuadro de impresión; se elige "Guardar como PDF"
$("btnPdf").addEventListener("click", () => {
  $("mostrarTodo").click();
  window.print();
});

/* ===== Botón MATRICULARME ===== */
function validarFormulario() {
  const errores = [];
  const nombre = $("nombre").value.trim();
  const paterno = $("paterno").value.trim();
  const materno = $("materno").value.trim();

  if (nombre === "") errores.push("No tienes nombre");
  else if (!soloLetras.test(nombre)) errores.push("El nombre solo debe tener letras");

  if (paterno === "") errores.push("No tienes apellido paterno");
  else if (!soloLetras.test(paterno)) errores.push("El apellido paterno solo debe tener letras");

  if (materno === "") errores.push("No tienes apellido materno");
  else if (!soloLetras.test(materno)) errores.push("El apellido materno solo debe tener letras");

  if (edad.value === "") errores.push("No tienes edad");
  else if (parseInt(edad.value, 10) < 16) errores.push("La edad debe ser 16 o más");

  const cel = celular.value;
  if (cel === "") errores.push("No tienes teléfono celular");
  else if (!/^9\d{8}$/.test(cel)) errores.push("El teléfono celular debe tener 9 dígitos y empezar con 9");

  const fij = fijo.value;
  if (fij === "") errores.push("No tienes teléfono fijo");
  else if (!/^[02-9]\d{5}$/.test(fij)) errores.push("El teléfono fijo debe tener 6 dígitos y no empezar con 1");

  const doc = dni.value;
  if (doc === "") errores.push("No tienes DNI");
  else if (!/^\d{8}$/.test(doc)) errores.push("El DNI está incompleto o incorrecto (deben ser 8 dígitos)");

  const mail = correo.value.trim();
  if (mail === "") errores.push("No tienes correo electrónico");
  else if (mail.indexOf("@") === -1) errores.push("El correo electrónico debe contener @");

  if (!document.querySelector('input[name="carrera"]:checked')) {
    errores.push("No has elegido una carrera");
  }
  if (!document.querySelector('input[name="c1"]:checked, input[name="c2"]:checked')) {
    errores.push("No has elegido ningún curso (marca al menos uno)");
  }
  return errores;
}

$("matricularme").addEventListener("click", () => {
  const errores = validarFormulario();
  if (errores.length > 0) {
    alert("Revisa lo siguiente:\n\n- " + errores.join("\n- "));
  } else {
    alert("Felicidades, ha sido matriculado");
  }
});

actualizarTodo();