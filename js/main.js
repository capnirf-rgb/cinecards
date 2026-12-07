// Punto de entrada: carga los datos del JSON, dibuja las tarjetas y arranca la trivia.
import { iniciarQuiz } from "./quiz.js";
import { NIVELES, leerProgreso, cambiarNivel } from "./progreso.js";
import { ponerFoto } from "./fotos.js";
import { sonar, sonidoActivado, cambiarSonido } from "./sonidos.js";
import { prepararComentarios } from "./comentarios.js";

async function cargarDatos() {
  const respuesta = await fetch("data/cinecards.json");
  if (!respuesta.ok) throw new Error("No se pudo leer data/cinecards.json");
  return respuesta.json();
}

// ---------- Pestañas ----------
function activarPestanas() {
  document.querySelectorAll(".pestana").forEach((boton) => {
    boton.addEventListener("click", () => {
      sonar("pasar");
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
  const voltear = () => { tarjeta.classList.toggle("volteada"); sonar("voltear"); };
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
  ponerFoto(tarjeta, [{ wiki: p.wiki, alt: `Foto de ${p.nombre}` }], p.bandera); // aparece cuando llegue
  return tarjeta;
}

function tarjetaPelicula(f) {
  // Cada película tiene un dibujo original (img/peliculas/<id>.svg). Si su artículo de
  // Wikipedia tiene una imagen libre (p. ej. un póster antiguo de dominio público), se usa esa.
  const frente = `
    <div class="foto-hueco con-foto dibujo"><img src="img/peliculas/${f.id}.svg" alt="Dibujo de ${f.titulo}"></div>
    <h3>${f.titulo}</h3>
    <p class="credito dibujo-credito">✏️ Ilustración original de CineCards</p>`;
  const trasera = `
    <h3>${f.titulo} (${f.anio})</h3>
    <p class="dato"><strong>Dirección:</strong> ${f.director}</p>
    <p class="dato"><strong>Protagonistas:</strong> ${f.protagonistas.join(", ")}</p>
    <p class="dato"><strong>País:</strong> ${f.pais}</p>
    <p class="dato"><strong>Género:</strong> ${(f.generos ?? []).join(", ")}</p>
    ${f.referente ? `<p class="dato referente">📍 ${f.referente.texto}</p>` : ""}`;
  const tarjeta = crearTarjeta(frente, trasera);
  ponerFoto(tarjeta, [{ wiki: f.wiki, alt: `Imagen de ${f.titulo}` }]).then((puesta) => {
    if (puesta) tarjeta.querySelector(".dibujo-credito")?.remove();
  });
  return tarjeta;
}

// ---------- Clasificación ----------
// Directores y actores se agrupan por región (sale de su país); las películas, por género.
const REGIONES = {
  "Estados Unidos": "Norteamérica", "Canadá": "Norteamérica",
  "México": "Latinoamérica", "Argentina": "Latinoamérica", "Brasil": "Latinoamérica",
  "España": "Europa", "Reino Unido": "Europa", "Francia": "Europa", "Italia": "Europa",
  "Alemania": "Europa", "Suecia": "Europa", "Noruega": "Europa", "Rusia": "Europa",
  "Dinamarca": "Europa",
  "Japón": "Asia", "Corea del Sur": "Asia", "India": "Asia", "China": "Asia", "Hong Kong": "Asia",
  "Taiwán": "Asia", "Irán": "Asia", "Malasia": "Asia",
  "Australia": "Oceanía", "Nueva Zelanda": "Oceanía", "Sudáfrica": "África",
  "Austria": "Europa", "Suiza": "Europa",
  "Chile": "Latinoamérica", "Cuba": "Latinoamérica", "Puerto Rico": "Latinoamérica",
  "Senegal": "África",
};
const region = (persona) => REGIONES[persona.pais] ?? "Otras";

const VISTAS = {
  directores: { lista: (d) => d.directores, crear: tarjetaPersona, grupos: (x) => [region(x)], todas: "Todas" },
  actores: { lista: (d) => d.actores, crear: tarjetaPersona, grupos: (x) => [region(x)], todas: "Todas" },
  peliculas: { lista: (d) => d.peliculas, crear: tarjetaPelicula, grupos: (x) => x.generos ?? [], todas: "Todos" },
};
const filtroActivo = { directores: null, actores: null, peliculas: null }; // null = todas
let estado = { datos: null, nivel: "facil" };

// Dibuja una pestaña: primero filtra por nivel (Fácil = nivel 1, Medio = 1 y 2, Difícil = todo),
// luego por la región o el género elegido.
function dibujarVista(vista) {
  const { lista, crear, grupos, todas } = VISTAS[vista];
  const nivelMax = NIVELES[estado.nivel].nivelMax;
  const delNivel = lista(estado.datos).filter((x) => x.nivel <= nivelMax);

  // Cuántas fichas hay de cada grupo, para los botones (de más a menos)
  const cuenta = new Map();
  delNivel.forEach((x) => grupos(x).forEach((g) => cuenta.set(g, (cuenta.get(g) ?? 0) + 1)));
  if (filtroActivo[vista] && !cuenta.has(filtroActivo[vista])) filtroActivo[vista] = null;
  const opciones = [[null, todas, delNivel.length], ...[...cuenta].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([g, n]) => [g, g, n])];

  const filtros = document.querySelector(`#vista-${vista} .filtros`);
  filtros.replaceChildren(...opciones.map(([valor, texto, n]) => {
    const boton = document.createElement("button");
    boton.className = "filtro" + (valor === filtroActivo[vista] ? " activo" : "");
    boton.setAttribute("aria-pressed", valor === filtroActivo[vista]);
    boton.textContent = `${texto} `;
    const num = document.createElement("span");
    num.className = "filtro-num";
    num.textContent = n;
    boton.append(num);
    boton.addEventListener("click", () => {
      filtroActivo[vista] = valor;
      dibujarVista(vista);
    });
    return boton;
  }));

  const visibles = filtroActivo[vista] ? delNivel.filter((x) => grupos(x).includes(filtroActivo[vista])) : delNivel;
  document.querySelector(`#vista-${vista} .rejilla`).replaceChildren(...visibles.map(crear));
}

function dibujarTarjetas(datos, nivel) {
  estado = { datos, nivel };
  Object.keys(VISTAS).forEach(dibujarVista);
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
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then((registro) => registro.update())
      .catch(() => { /* sin service worker, la app sigue funcionando */ });
    // Cuando llega una versión nueva de la app, recargamos una vez para enseñarla.
    const habiaVersion = Boolean(navigator.serviceWorker.controller);
    let recargada = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!habiaVersion || recargada) return;
      recargada = true;
      location.reload();
    });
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
prepararSonido();
prepararComentarios();

// ---------- Botón de sonido ----------
function prepararSonido() {
  const boton = document.getElementById("sonido");
  const pintar = () => {
    boton.textContent = sonidoActivado() ? "🔊" : "🔇";
    boton.title = sonidoActivado() ? "Silenciar sonidos" : "Activar sonidos";
    boton.setAttribute("aria-pressed", String(sonidoActivado()));
  };
  boton.addEventListener("click", () => {
    cambiarSonido(!sonidoActivado());
    pintar();
    sonar("toque");
  });
  pintar();
}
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
