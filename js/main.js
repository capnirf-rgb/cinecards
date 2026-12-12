// Punto de entrada: carga los datos del JSON, dibuja las tarjetas y arranca la trivia.
import { iniciarQuiz } from "./quiz.js";
import { NIVELES, ACIERTOS_PARA_SUBIR, RONDAS_PARA_SUBIR, leerProgreso, cambiarNivel, nivelAbierto, nivelAnterior, coleccionesAbiertas } from "./progreso.js";
import { ponerFoto } from "./fotos.js";
import { sonar, sonidoActivado, cambiarSonido } from "./sonidos.js";
import { prepararComentarios, VERSION_APP, NOVEDADES } from "./comentarios.js";
import { prepararTutorial } from "./tutorial.js";

async function leerJSON(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta}`);
  return respuesta.json();
}
async function cargarDatos() {
  const [datos, premios] = await Promise.all([leerJSON("data/cinecards.json"), leerJSON("data/premios.json")]);
  return { ...datos, colecciones: premios.colecciones };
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

// Colores del cartel según el primer género de la película.
const COLOR_GENERO = {
  "Terror": ["#3b0d12", "#8e1b24"], "Suspense": ["#14202e", "#2f4f6f"], "Crimen": ["#1c1c1c", "#5a3b1e"],
  "Ciencia ficción": ["#0b1a3a", "#1f6f8b"], "Fantasía": ["#2a1145", "#7a3fa0"], "Animación": ["#0f3b5c", "#e0874b"],
  "Stop motion": ["#3a2414", "#b4683a"], "Comedia": ["#4a2d05", "#e0a32e"], "Romance": ["#3d0f2a", "#c2477a"],
  "Drama": ["#1d1a2e", "#55407a"], "Musical": ["#3b0f3f", "#d8579b"], "Aventura": ["#13361f", "#4f9a4a"],
  "Western": ["#3d2410", "#b07a3c"], "Acción": ["#2a0f0a", "#d4572a"], "Culto": ["#2b0f2f", "#e0492f"], "Independiente": ["#10302d", "#3fa38f"],
};

function tarjetaPelicula(f) {
  // Sin dibujos: mientras busca una foto libre se ve un cartel con el título.
  const [c1, c2] = COLOR_GENERO[(f.generos ?? [])[0]] ?? ["#1d1a2e", "#55407a"];
  // Si la película tiene su propia imagen creada para CineCards, se usa esa.
  const frente = f.imagen ? `
    <div class="foto-hueco con-foto propia"><img src="${f.imagen}" alt="Imagen de ${f.titulo}" loading="lazy"${f.enfoque ? ` style="object-position:${f.enfoque}"` : ""}></div>
    <h3>${f.titulo}</h3>` : `
    <div class="foto-hueco cartel" style="--c1:${c1};--c2:${c2}">
      <span class="cartel-anio">${f.anio}</span>
      <span class="cartel-genero">${(f.generos ?? []).slice(0, 2).join(" · ")}</span>
    </div>
    <h3>${f.titulo}</h3>`;
  const trasera = `
    <h3>${f.titulo} (${f.anio})</h3>
    <p class="dato"><strong>Dirección:</strong> ${f.director}</p>
    <p class="dato"><strong>Protagonistas:</strong> ${f.protagonistas.join(", ")}</p>
    <p class="dato"><strong>País:</strong> ${f.pais}</p>
    <p class="dato"><strong>Género:</strong> ${(f.generos ?? []).join(", ")}</p>
    ${f.referente ? `<p class="dato referente">📍 ${f.referente.texto}</p>` : ""}
    ${f.imagen ? `<p class="credito">🎨 Imagen creada para CineCards</p>` : ""}`;
  const tarjeta = crearTarjeta(frente, trasera);
  tarjeta.classList.add("pelicula"); // la imagen ocupa casi toda la cara; el texto va abajo
  if (f.imagen) return tarjeta;
  // Fotos con licencia libre, en este orden: la de la película (pósters antiguos de dominio
  // público), una imagen de algo de su historia (un dinosaurio, una pelea…) y el lugar
  // donde se rodó. Nunca caras de actores. La tarjeta dice qué se ve.
  ponerFoto(tarjeta, [
    { wiki: f.wiki, alt: `Imagen de ${f.titulo}` },
    f.tema && { wiki: f.tema.wiki, alt: f.tema.texto, pie: `🖼️ Imagen ilustrativa: ${f.tema.texto}` },
    f.referente && { wiki: f.referente.wiki, alt: f.referente.texto, pie: `📍 ${f.referente.texto}` },
  ]);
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
  "Colombia": "Latinoamérica", "Guatemala": "Latinoamérica", "Venezuela": "Latinoamérica",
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
  // Primero los grupos (de más a menos) y al final "Todos/Todas".
  const opciones = [...[...cuenta].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([g, n]) => [g, g, n]), [null, todas, delNivel.length]];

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

// ---------- Colección de premios ----------
// Los premios se ganan con rondas perfectas en la Trivia. Las colecciones se llenan
// en orden: cuando completas una, se abre la siguiente.
let coleccionElegida = null; // id de la colección que se está viendo

function tarjetaPremio(c, t, numero) {
  const frente = `
    <div class="premio-imagen"><img src="${t.imagen}" alt="${t.pelicula ? "" : "Póster de "}${t.titulo}" loading="lazy"></div>
    <h3>${t.titulo}</h3>
    <span class="premio-numero">${c.icono} N.º ${numero}</span>`;
  // Tarjetas con ilustración propia (casas, carros…): dicen de qué película son y dónde está.
  const trasera = t.pelicula ? `
    <h3>${t.titulo}</h3>
    <p class="dato"><strong>🎬 Película:</strong> ${t.pelicula} (${t.anio})</p>
    ${t.lugar ? `<p class="dato"><strong>📍 Dónde:</strong> ${t.lugar}</p>` : ""}
    <p class="dato premio-dato">💡 ${t.dato}</p>
    <p class="credito credito-atras">🖼️ Ilustración original de CineCards</p>` : `
    <h3>${t.titulo} (${t.anio})</h3>
    <p class="dato"><strong>Dirección:</strong> ${t.director}</p>
    <p class="dato premio-dato">💡 ${t.dato}</p>
    <p class="credito credito-atras">🖼️ Póster original: ${t.autor} · Dominio público (Wikimedia Commons)</p>`;
  const tarjeta = crearTarjeta(frente, trasera);
  tarjeta.classList.add("premio");
  if (t.pelicula) tarjeta.classList.add("premio-ancho");
  return tarjeta;
}

function premioFaltante(c, numero) {
  const hueco = document.createElement("div");
  hueco.className = "tarjeta faltante premio";
  hueco.innerHTML = `<div class="faltante-cara"><div class="faltante-signo">?</div>
    <p>${c.icono} N.º ${numero}</p><p>Gánala con una ronda perfecta</p></div>`;
  return hueco;
}

function dibujarColeccion() {
  const vista = document.getElementById("vista-coleccion");
  const colecciones = estado.datos.colecciones ?? [];
  const progreso = leerProgreso();
  const mios = new Set(progreso.premios);
  const abiertas = coleccionesAbiertas(colecciones, progreso);
  const tengoDe = (c) => c.tarjetas.filter((t) => mios.has(`${c.id}:${t.id}`)).length;
  const actual = colecciones[abiertas - 1];
  if (!coleccionElegida || colecciones.findIndex((c) => c.id === coleccionElegida) >= abiertas) coleccionElegida = actual.id;
  const vistaCol = colecciones.find((c) => c.id === coleccionElegida);
  const tengo = tengoDe(vistaCol);
  const total = vistaCol.tarjetas.length;
  const porcentaje = total ? Math.round((tengo / total) * 100) : 0;

  vista.querySelector(".coleccion-resumen").innerHTML = total ? `
    <p class="coleccion-total">${vistaCol.icono} ${vistaCol.nombre}: tienes <strong>${tengo}</strong> de ${total}</p>
    <div class="barra"><div class="barra-relleno" style="width:${porcentaje}%"></div></div>
    <p class="coleccion-ayuda">Gana una tarjeta cada vez que hagas una <strong>ronda perfecta</strong> (10 de 10) en la Trivia.
      Cuando completes esta colección se abre la siguiente.</p>` : `
    <p class="coleccion-total">${vistaCol.icono} ${vistaCol.nombre}</p>
    <p class="coleccion-ayuda">🛠️ Esta colección llega pronto. ¡Sigue jugando!</p>`;

  const filtros = vista.querySelector(".filtros");
  filtros.replaceChildren(...colecciones.map((c, i) => {
    const abierta = i < abiertas;
    const boton = document.createElement("button");
    boton.className = "filtro" + (c.id === coleccionElegida ? " activo" : "") + (abierta ? "" : " bloqueado");
    boton.setAttribute("aria-pressed", c.id === coleccionElegida);
    boton.innerHTML = abierta
      ? `${c.icono} ${c.nombre} <span class="filtro-num">${tengoDe(c)}/${c.tarjetas.length || "?"}</span>`
      : `🔒 ${c.nombre}`;
    boton.addEventListener("click", () => {
      if (!abierta) {
        sonar("fallo");
        avisar(`🔒 Completa ${colecciones[i - 1].icono} ${colecciones[i - 1].nombre} para abrir ${c.nombre}.`);
        return;
      }
      sonar("toque");
      coleccionElegida = c.id;
      dibujarColeccion();
    });
    return boton;
  }));

  // Todas en su orden: las que tienes se ven y se voltean; las demás son huecos con su número.
  vista.querySelector(".rejilla").replaceChildren(...vistaCol.tarjetas.map((t, i) =>
    mios.has(`${vistaCol.id}:${t.id}`) ? tarjetaPremio(vistaCol, t, i + 1) : premioFaltante(vistaCol, i + 1)));
  const totalPremios = colecciones.reduce((s, c) => s + tengoDe(c), 0);
  document.querySelector('.pestana[data-vista="coleccion"]').textContent = `🃏 Colección ${totalPremios}`;
}

// Mensaje corto que aparece abajo y se va solo.
let temporizadorAviso = null;
function avisar(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => { aviso.hidden = true; }, 3200);
}

function dibujarTarjetas(datos, nivel) {
  estado = { datos, nivel };
  Object.keys(VISTAS).forEach(dibujarVista);
  dibujarColeccion();
}

// ---------- Nivel y marcador ----------
function pintarMarcador(progreso) {
  document.getElementById("marcador").textContent = `🪙 ${progreso.puntosTotales}`;
}

function pintarNiveles(nivel) {
  const progreso = leerProgreso();
  document.querySelectorAll(".nivel").forEach((b) => {
    const activo = b.dataset.nivel === nivel;
    const abierto = nivelAbierto(progreso, b.dataset.nivel);
    b.classList.toggle("activo", activo);
    b.classList.toggle("bloqueado", !abierto);
    b.setAttribute("aria-checked", activo);
    b.setAttribute("aria-disabled", String(!abierto));
    b.textContent = (abierto ? b.dataset.icono : "🔒") + " " + NIVELES[b.dataset.nivel].nombre;
  });
}

function aplicarNivel(datos, nivel) {
  pintarNiveles(nivel);
  dibujarTarjetas(datos, nivel);
  iniciarQuiz(document.getElementById("quiz"), datos, nivel, (p) => { pintarMarcador(p); pintarNiveles(nivel); }, {
    alGanarTarjeta: () => dibujarColeccion(),
    alAbrirNivel: (nuevo) => elegirNivel(datos, nuevo),
    alBorrar: () => { cambiarNivel("facil"); aplicarNivel(datos, "facil"); },
  });
}

function elegirNivel(datos, nivel) {
  const progreso = leerProgreso();
  if (!nivelAbierto(progreso, nivel)) {
    sonar("fallo");
    const antes = NIVELES[nivelAnterior(nivel)].nombre;
    const llevas = Math.min(progreso.aprobadas?.[nivelAnterior(nivel)] ?? 0, RONDAS_PARA_SUBIR);
    avisar(`🔒 Aprueba ${RONDAS_PARA_SUBIR} rondas (${ACIERTOS_PARA_SUBIR} de 10 o más) en la Trivia de ${antes} para abrir ${NIVELES[nivel].nombre}. Llevas ${llevas} de ${RONDAS_PARA_SUBIR}.`);
    return;
  }
  sonar("toque");
  cambiarNivel(nivel);
  aplicarNivel(datos, nivel);
  // Al subir de nivel desde la Trivia, nos quedamos en la Trivia para jugar ya.
  pintarMarcador(leerProgreso());
}

// ---------- App instalable ----------
// El service worker (sw.js) guarda la app para que funcione sin internet.
function prepararInstalacion() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then((registro) => {
        registro.update();
        // La app instalada casi nunca se cierra del todo: al volver a ella, buscamos versión nueva.
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") registro.update().catch(() => {});
        });
        // Tocar el número de versión de abajo busca actualizaciones a mano.
        const version = document.getElementById("version");
        version.style.cursor = "pointer";
        version.title = "Buscar actualización";
        version.addEventListener("click", () => {
          avisar("🔎 Buscando actualización…");
          registro.update()
            .then(() => setTimeout(() => {
              if (!registro.installing && !registro.waiting) avisar(`✅ Ya tienes la última versión (${VERSION_APP})`);
            }, 2500))
            .catch(() => avisar("📵 Sin conexión: inténtalo con internet"));
        });
      })
      .catch(() => { /* sin service worker, la app sigue funcionando */ });
    // Cuando llega una versión nueva de la app, recargamos una vez para enseñarla.
    const habiaVersion = Boolean(navigator.serviceWorker.controller);
    let recargada = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!habiaVersion || recargada) return;
      recargada = true;
      avisar("✨ Llegó una versión nueva de CineCards. Cargando…");
      setTimeout(() => location.reload(), 1200);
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

// ---------- Aviso de novedades ----------
// Si la última vez se usó otra versión, contamos qué hay de nuevo (una sola vez).
function contarNovedades() {
  const CLAVE = "cinecards:version-vista";
  const anterior = localStorage.getItem(CLAVE);
  localStorage.setItem(CLAVE, VERSION_APP);
  if (!anterior || anterior === VERSION_APP) return;
  const ventana = document.getElementById("novedades");
  ventana.querySelector(".novedades-version").textContent = `Versión ${VERSION_APP}`;
  ventana.querySelector("ul").replaceChildren(...NOVEDADES.map((texto) => {
    const li = document.createElement("li");
    li.textContent = texto;
    return li;
  }));
  ventana.querySelector(".boton").addEventListener("click", () => ventana.close(), { once: true });
  ventana.showModal();
  sonar("record");
}

// ---------- Arranque ----------
activarPestanas();
// La primera vez sale el tutorial; si no, el aviso de novedades (nunca los dos juntos).
if (prepararTutorial()) localStorage.setItem("cinecards:version-vista", VERSION_APP);
else contarNovedades();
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
      boton.addEventListener("click", () => elegirNivel(datos, boton.dataset.nivel))
    );
  })
  .catch((error) => {
    document.querySelector("main").innerHTML =
      `<p>⚠️ ${error.message}. Abre la app con un servidor local (mira el README).</p>`;
  });
