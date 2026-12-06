// Punto de entrada: carga los datos del JSON, dibuja las tarjetas y arranca el quiz.
import { iniciarQuiz } from "./quiz.js";
import { NIVELES, leerProgreso, cambiarNivel } from "./progreso.js";
import { ponerFoto } from "./fotos.js";

async function cargarDatos() {
  const respuesta = await fetch("data/cinecards.json");
  if (!respuesta.ok) throw new Error("No se pudo leer data/cinecards.json");
  return respuesta.json();
}

// ---------- Pestañas ----------
function activarPestanas() {
  document.querySelectorAll(".pestana").forEach((boton) => {
    boton.addEventListener("click", () => {
      document.querySelectorAll(".pestana").forEach((b) => b.classList.toggle("activa", b === boton));
      document.querySelectorAll(".vista").forEach((v) =>
        v.classList.toggle("activa", v.id === `vista-${boton.dataset.vista}`)
      );
    });
  });
}

// ---------- Tarjetas ----------
// La tarjeta es un <div> con rol de botón (y no un <button>) para que
// pueda llevar dentro los enlaces de la atribución de la foto.
function crearTarjeta(frente, trasera) {
  const tarjeta = document.createElement("div");
  tarjeta.className = "tarjeta";
  tarjeta.tabIndex = 0;
  tarjeta.setAttribute("role", "button");
  tarjeta.innerHTML = `
    <div class="tarjeta-interior">
      <div class="cara frontal">${frente}<span class="pista">Toca para voltear</span></div>
      <div class="cara trasera">${trasera}</div>
    </div>`;
  const voltear = () => tarjeta.classList.toggle("volteada");
  tarjeta.addEventListener("click", voltear);
  tarjeta.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); voltear(); }
  });
  return tarjeta;
}

function listaObras(obras) {
  return `<ul class="lista-obras">${obras.map((o) => `<li>🎞️ ${o}</li>`).join("")}</ul>`;
}

function tarjetaPersona(p) {
  // Mientras llega la foto (o si no hay), se ve la bandera en grande.
  const frente = `<div class="foto-hueco"><div class="icono-grande">${p.bandera}</div></div><h3>${p.nombre}</h3>`;
  const trasera = `
    <h3>${p.nombre}</h3>
    <p class="dato"><strong>País:</strong> ${p.bandera} ${p.pais}</p>
    <p class="dato"><strong>Nació en:</strong> ${p.nacimiento}</p>
    <p class="dato"><strong>Obras clave:</strong></p>
    ${listaObras(p.obras)}`;
  const tarjeta = crearTarjeta(frente, trasera);
  ponerFoto(tarjeta, p); // no esperamos: la foto aparece cuando llegue
  return tarjeta;
}

function tarjetaPelicula(f) {
  const frente = `<div class="icono-grande">${f.emojis}</div><h3>${f.titulo}</h3>`;
  const trasera = `
    <h3>${f.titulo} (${f.anio})</h3>
    <p class="dato"><strong>Dirección:</strong> ${f.director}</p>
    <p class="dato"><strong>Protagonistas:</strong> ${f.protagonistas.join(", ")}</p>
    <p class="dato"><strong>País:</strong> ${f.pais}</p>`;
  return crearTarjeta(frente, trasera);
}

// Muestra solo lo que corresponde al nivel elegido (Fácil = nivel 1, Medio = 1 y 2, Difícil = todo).
function dibujarTarjetas(datos, nivel) {
  const nivelMax = NIVELES[nivel].nivelMax;
  const pintar = (vista, lista, crear) => {
    const rejilla = document.querySelector(`#vista-${vista} .rejilla`);
    rejilla.replaceChildren(...lista.filter((x) => x.nivel <= nivelMax).map(crear));
  };
  pintar("directores", datos.directores, tarjetaPersona);
  pintar("actores", datos.actores, tarjetaPersona);
  pintar("peliculas", datos.peliculas, tarjetaPelicula);
}

// ---------- Nivel y marcador ----------
function pintarMarcador(progreso) {
  document.getElementById("marcador").textContent = `🏅 ${progreso.puntosTotales} pts`;
}

function aplicarNivel(datos, nivel) {
  document.querySelectorAll(".nivel").forEach((b) => {
    const activo = b.dataset.nivel === nivel;
    b.classList.toggle("activo", activo);
    b.setAttribute("aria-checked", activo);
  });
  dibujarTarjetas(datos, nivel);
  iniciarQuiz(document.getElementById("quiz"), datos, nivel, pintarMarcador);
}

// ---------- App instalable ----------
// El service worker (sw.js) guarda la app para que funcione sin internet.
function prepararInstalacion() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* sin service worker, la app sigue funcionando */ });
  }
  // Android/Chrome avisan cuando la app se puede instalar: entonces enseñamos el botón.
  const boton = document.getElementById("instalar");
  let aviso = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    aviso = e;
    boton.hidden = false;
  });
  boton.addEventListener("click", async () => {
    if (!aviso) return;
    aviso.prompt();
    await aviso.userChoice;
    aviso = null;
    boton.hidden = true;
  });
  window.addEventListener("appinstalled", () => { boton.hidden = true; });
}

// ---------- Arranque ----------
activarPestanas();
prepararInstalacion();
cargarDatos()
  .then((datos) => {
    const progreso = leerProgreso();
    pintarMarcador(progreso);
    aplicarNivel(datos, progreso.nivel);
    document.querySelectorAll(".nivel").forEach((boton) =>
      boton.addEventListener("click", () => {
        cambiarNivel(boton.dataset.nivel);
        aplicarNivel(datos, boton.dataset.nivel);
      })
    );
  })
  .catch((error) => {
    document.querySelector("main").innerHTML =
      `<p>⚠️ ${error.message}. Abre la app con un servidor local (mira el README).</p>`;
  });
