// Punto de entrada: carga los datos del JSON, dibuja las tarjetas y arranca el quiz.
import { iniciarQuiz } from "./quiz.js";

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
function crearTarjeta(frente, trasera) {
  const tarjeta = document.createElement("button");
  tarjeta.className = "tarjeta";
  tarjeta.innerHTML = `
    <div class="tarjeta-interior">
      <div class="cara frontal">${frente}<span class="pista">Toca para voltear</span></div>
      <div class="cara trasera">${trasera}</div>
    </div>`;
  tarjeta.addEventListener("click", () => tarjeta.classList.toggle("volteada"));
  return tarjeta;
}

function listaObras(obras) {
  return `<ul class="lista-obras">${obras.map((o) => `<li>🎞️ ${o}</li>`).join("")}</ul>`;
}

function tarjetaPersona(p) {
  const frente = `<div class="icono-grande">${p.bandera}</div><h3>${p.nombre}</h3>`;
  const trasera = `
    <h3>${p.nombre}</h3>
    <p class="dato"><strong>País:</strong> ${p.bandera} ${p.pais}</p>
    <p class="dato"><strong>Nació en:</strong> ${p.nacimiento}</p>
    <p class="dato"><strong>Obras clave:</strong></p>
    ${listaObras(p.obras)}`;
  return crearTarjeta(frente, trasera);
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

function dibujarTarjetas(datos) {
  const pintar = (vista, lista, crear) => {
    const rejilla = document.querySelector(`#vista-${vista} .rejilla`);
    rejilla.replaceChildren(...lista.map(crear));
  };
  pintar("directores", datos.directores, tarjetaPersona);
  pintar("actores", datos.actores, tarjetaPersona);
  pintar("peliculas", datos.peliculas, tarjetaPelicula);
}

// ---------- Arranque ----------
activarPestanas();
cargarDatos()
  .then((datos) => {
    dibujarTarjetas(datos);
    iniciarQuiz(document.getElementById("quiz"), datos);
  })
  .catch((error) => {
    document.querySelector("main").innerHTML =
      `<p>⚠️ ${error.message}. Abre la app con un servidor local (mira el README).</p>`;
  });
