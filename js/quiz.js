// Trivia de opción múltiple. Genera preguntas a partir de los datos del JSON.
import { NIVELES, ACIERTOS_PARA_SUBIR, leerProgreso, registrarRonda, borrarProgreso, ganarPremio, gastarPuntos, monedasDeRonda } from "./progreso.js";
import { sonar } from "./sonidos.js";

const PREGUNTAS_POR_RONDA = 10;
let reloj = null; // temporizador del nivel Difícil

// Comodines que se compran con las monedas acumuladas.
const COMODINES = {
  mitad:     { icono: "✂️", nombre: "50/50", precio: 30, ayuda: "Quita opciones incorrectas" },
  respuesta: { icono: "💡", nombre: "Respuesta", precio: 100, ayuda: "Te marca la respuesta correcta" },
};

// ---------- Utilidades ----------
const barajar = (lista) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
const unicos = (lista) => [...new Set(lista)];

// Junta la respuesta correcta con distractores distintos y las mezcla.
function armarOpciones(correcta, candidatos, cantidad) {
  const distractores = barajar(unicos(candidatos).filter((c) => c !== correcta)).slice(0, cantidad - 1);
  return barajar([correcta, ...distractores]);
}

// ---------- Tipos de pregunta ----------
// En las preguntas de país solo salen cineastas de fuera de Estados Unidos (es lo interesante);
// si en un nivel no hubiera ninguno, se usan todos.
const deFuera = (personas) => {
  const fuera = personas.filter((p) => p.pais !== "Estados Unidos");
  return fuera.length ? fuera : personas;
};
// La imagen creada para la película (si tiene). El texto alternativo no dice el título,
// para no regalar la respuesta.
const imagenDe = (f) => f?.imagen
  ? `<img src="${f.imagen}" alt="Imagen de la película"${f.enfoque ? ` style="object-position:${f.enfoque}"` : ""}>`
  : "";

// Los objetos de la adivinanza: cada emoji se dibuja con su ícono 3D (Fluent Emoji de
// Microsoft, licencia MIT, en img/iconos). Si un ícono no carga, se ve el emoji normal.
const segmentador = new Intl.Segmenter("es", { granularity: "grapheme" });
const archivoIcono = (g) => [...g.replace(/\uFE0F/g, "")].filter((c) => c !== "\u200D")
  .map((c) => c.codePointAt(0).toString(16)).join("-");
const iconos = (texto) => `<div class="iconos-3d">${[...segmentador.segment(texto)].map(({ segment: g }) =>
  `<img src="img/iconos/${archivoIcono(g)}.webp" alt="${g}" onerror="this.replaceWith(this.alt)">`).join("")}</div>`;

// Cada generador recibe los datos (ya filtrados) y devuelve { texto, visual, correcta, candidatos }.
// visual es la imagen de la película cuando la pregunta es de una película que tiene imagen; si no, nada.
const generadores = {
  paisDirector: ({ directores }, todos) => {
    const d = azar(deFuera(directores));
    return { texto: `¿De qué país es ${d.nombre}?`, visual: "", correcta: d.pais, candidatos: todos.paises, ficha: ["directores", d] };
  },
  paisActor: ({ actores }, todos) => {
    const a = azar(deFuera(actores));
    return { texto: `¿De qué país es ${a.nombre}?`, visual: "", correcta: a.pais, candidatos: todos.paises, ficha: ["actores", a] };
  },
  quienDirigio: ({ peliculas }, todos) => {
    const f = azar(peliculas);
    return { texto: `¿Quién dirigió «${f.titulo}» (${f.anio})?`, visual: imagenDe(f), correcta: f.director, candidatos: todos.directores, ficha: ["peliculas", f] };
  },
  quienProtagonizo: ({ peliculas }, todos) => {
    const f = azar(peliculas);
    const candidatos = todos.actores.filter((a) => !f.protagonistas.includes(a));
    return { texto: `¿Quién protagonizó «${f.titulo}» (${f.anio})?`, visual: imagenDe(f), correcta: f.protagonistas[0], candidatos, ficha: ["peliculas", f] };
  },
  anio: ({ peliculas }) => {
    const f = azar(peliculas);
    // Años cercanos para que no sea demasiado fácil (y nunca en el futuro)
    const cercanos = barajar([-12, -9, -6, -4, -2, 2, 4, 6, 9, 12])
      .map((d) => f.anio + d)
      .filter((a) => a <= new Date().getFullYear());
    return { texto: `¿En qué año se estrenó «${f.titulo}»?`, visual: imagenDe(f), correcta: f.anio, candidatos: cercanos, ficha: ["peliculas", f] };
  },
  peliculaDelDirector: ({ directores }, todos) => {
    // Solo directores que tienen películas en la tabla, y distractores de otros directores
    const conPeliculas = directores.filter((d) => todos.peliculas.some((f) => f.director === d.nombre));
    if (!conPeliculas.length) return null;
    const d = azar(conPeliculas);
    const suyas = todos.peliculas.filter((f) => f.director === d.nombre).map((f) => f.titulo);
    const candidatos = todos.peliculas.filter((f) => f.director !== d.nombre).map((f) => f.titulo);
    return { texto: `¿Cuál de estas películas dirigió ${d.nombre}?`, visual: "", correcta: azar(suyas), candidatos, ficha: ["directores", d] };
  },
  peliculaDelActor: ({ actores }, todos) => {
    const conPeliculas = actores.filter((a) => todos.peliculas.some((f) => f.protagonistas.includes(a.nombre)));
    if (!conPeliculas.length) return null;
    const a = azar(conPeliculas);
    const suyas = todos.peliculas.filter((f) => f.protagonistas.includes(a.nombre)).map((f) => f.titulo);
    const candidatos = todos.peliculas.filter((f) => !f.protagonistas.includes(a.nombre)).map((f) => f.titulo);
    return { texto: `¿En cuál de estas películas actuó ${a.nombre}?`, visual: "", correcta: azar(suyas), candidatos, ficha: ["actores", a] };
  },
  genero: ({ peliculas }, todos) => {
    const f = azar(peliculas.filter((x) => x.generos?.length));
    // Los distractores no pueden ser ninguno de los géneros de la película
    const candidatos = todos.generos.filter((g) => !f.generos.includes(g));
    return { texto: `¿De qué género es «${f.titulo}» (${f.anio})?`, visual: imagenDe(f), correcta: azar(f.generos), candidatos, ficha: ["peliculas", f] };
  },
  // Adivinanza: tres objetos que recuerdan la película.
  objetos: ({ peliculas }, todos) => {
    const f = azar(peliculas);
    return { texto: "Adivina la película por sus objetos", visual: iconos(f.emojis), correcta: f.titulo, candidatos: todos.titulos, ficha: ["peliculas", f] };
  },
  // Adivina la película por su imagen (solo las que tienen imagen creada para CineCards).
  imagen: ({ peliculas }, todos) => {
    const conImagen = peliculas.filter((x) => x.imagen);
    const lista = conImagen.length ? conImagen : todos.peliculas.filter((x) => x.imagen);
    if (!lista.length) return null;
    const f = azar(lista);
    return { texto: "¿De qué película es esta imagen?", visual: imagenDe(f), correcta: f.titulo, candidatos: todos.titulos, ficha: ["peliculas", f] };
  },
};

// ---------- Ronda ----------
// config: { opciones, monedasPasar, monedasPerfecta, nivelMax }
function crearRonda(datos, config) {
  const enNivel = (x) => x.nivel <= config.nivelMax;
  const filtrados = {
    directores: datos.directores.filter(enNivel),
    actores: datos.actores.filter(enNivel),
    peliculas: datos.peliculas.filter(enNivel),
  };
  // Los distractores salen de TODOS los datos para que siempre haya suficientes.
  const todos = {
    paises: unicos([...datos.directores, ...datos.actores].map((p) => p.pais)),
    directores: unicos([...datos.directores.map((d) => d.nombre), ...datos.peliculas.map((f) => f.director)]),
    actores: unicos([...datos.actores.map((a) => a.nombre), ...datos.peliculas.flatMap((f) => f.protagonistas)]),
    titulos: datos.peliculas.map((f) => f.titulo),
    generos: unicos(datos.peliculas.flatMap((f) => f.generos ?? [])),
    peliculas: datos.peliculas,
  };

  // Las adivinanzas (imagen y objetos) salen el doble de veces: son las más divertidas.
  const tipos = [...Object.keys(generadores), "imagen", "objetos"];
  const ronda = [];
  const vistas = new Set();
  let intentos = 0;
  while (ronda.length < PREGUNTAS_POR_RONDA && intentos++ < 200) {
    const p = generadores[azar(tipos)](filtrados, todos);
    if (!p) continue; // ese tipo de pregunta no tiene datos en este nivel
    if (vistas.has(p.texto + p.visual)) continue; // evita preguntas repetidas
    vistas.add(p.texto + p.visual);
    // Todo como texto, para comparar bien con lo que pone cada botón (p. ej. los años)
    const correcta = String(p.correcta);
    ronda.push({ ...p, correcta, opciones: armarOpciones(correcta, p.candidatos.map(String), config.opciones) });
  }
  return ronda;
}

// ---------- Interfaz ----------
// nivel: "facil" | "medio" | "dificil"; alCambiarPuntos avisa al marcador de la cabecera.
// alGanarTarjeta avisa cuando se gana una tarjeta nueva; alAbrirNivel, cuando se abre un nivel.
export function iniciarQuiz(contenedor, datos, nivel, alCambiarPuntos = () => {}, avisos = {}) {
  const { alGanarTarjeta = () => {}, alAbrirNivel = () => {}, alBorrar = () => {} } = avisos;
  const config = NIVELES[nivel];
  let ronda, indice, puntos, aciertos, usados = new Set();

  function empezar() {
    ronda = crearRonda(datos, config);
    indice = 0;
    puntos = 0;
    aciertos = 0;
    mostrarPregunta();
  }

  function mostrarPregunta() {
    const p = ronda[indice];
    usados = new Set();
    contenedor.innerHTML = `
      <div class="quiz-caja">
        <div class="quiz-cabecera">
          <span>${config.nombre} · Pregunta ${indice + 1} de ${ronda.length}</span>
          ${config.segundos ? `<span class="reloj">⏱️ ${config.segundos}s</span>` : ""}
          <span>Aciertos: ${aciertos}</span>
        </div>
        <p class="quiz-pregunta">${p.texto}</p>
        <div class="quiz-visual">${p.visual}</div>
        <div class="opciones"></div>
        <div class="comodines"></div>
      </div>`;
    const caja = contenedor.querySelector(".opciones");
    p.opciones.forEach((texto) => {
      const boton = document.createElement("button");
      boton.className = "opcion";
      boton.textContent = texto;
      boton.addEventListener("click", () => responder(texto));
      caja.append(boton);
    });
    dibujarComodines();
    if (config.segundos) arrancarReloj(config.segundos);
  }

  // Botones para comprar ayuda con los puntos acumulados (una vez cada uno por pregunta).
  function dibujarComodines() {
    const caja = contenedor.querySelector(".comodines");
    if (!caja) return;
    const tengo = leerProgreso().puntosTotales;
    caja.innerHTML = `<span class="comodines-saldo">🪙 Tienes ${tengo} monedas para comodines</span>`;
    for (const [clave, c] of Object.entries(COMODINES)) {
      const boton = document.createElement("button");
      boton.className = "comodin";
      boton.innerHTML = `${c.icono} ${c.nombre} <small>🪙 ${c.precio}</small>`;
      boton.title = c.ayuda;
      boton.disabled = usados.has(clave) || tengo < c.precio;
      boton.addEventListener("click", () => usarComodin(clave));
      caja.append(boton);
    }
  }

  function usarComodin(clave) {
    const c = COMODINES[clave];
    const p = ronda[indice];
    const progreso = gastarPuntos(c.precio);
    if (!progreso) return;
    usados.add(clave);
    alCambiarPuntos(progreso);
    sonar("pasar");
    const botones = [...contenedor.querySelectorAll(".opcion")];
    if (clave === "mitad") {
      const malas = barajar(botones.filter((b) => b.textContent !== p.correcta && !b.disabled));
      malas.slice(0, Math.max(1, Math.floor(botones.length / 2))).forEach((b) => {
        b.disabled = true;
        b.classList.add("descartada");
      });
    } else {
      botones.find((b) => b.textContent === p.correcta)?.classList.add("pista");
    }
    dibujarComodines();
  }

  function arrancarReloj(segundos) {
    clearInterval(reloj);
    let quedan = segundos;
    reloj = setInterval(() => {
      quedan--;
      const marca = contenedor.querySelector(".reloj");
      if (marca) {
        marca.textContent = `⏱️ ${quedan}s`;
        marca.classList.toggle("urgente", quedan <= 5);
      }
      if (quedan > 0 && quedan <= 5) sonar("tic");
      if (quedan <= 0) responder(null); // se acabó el tiempo: cuenta como fallo
    }, 1000);
  }

  function responder(elegida) {
    clearInterval(reloj);
    contenedor.querySelector(".comodines")?.remove();
    const p = ronda[indice];
    const acierto = elegida === p.correcta;
    sonar(acierto ? "acierto" : "fallo");
    if (acierto) {
      aciertos++;
    }
    contenedor.querySelectorAll(".opcion").forEach((b) => {
      b.disabled = true;
      if (b.textContent === p.correcta) b.classList.add("correcta");
      else if (b.textContent === elegida) b.classList.add("incorrecta");
    });
    if (elegida === null) {
      const marca = contenedor.querySelector(".reloj");
      if (marca) marca.textContent = "⏱️ ¡Tiempo!";
    }
    const siguiente = document.createElement("button");
    siguiente.className = "boton";
    siguiente.textContent = indice + 1 < ronda.length ? "Siguiente →" : "Ver resultado";
    siguiente.addEventListener("click", () => {
      sonar("pasar");
      indice++;
      indice < ronda.length ? mostrarPregunta() : mostrarResultado();
    });
    contenedor.querySelector(".quiz-caja").append(siguiente);
  }

  function mostrarResultado() {
    puntos = monedasDeRonda(nivel, aciertos, ronda.length);
    const { progreso, esRecord, nivelNuevo } = registrarRonda(nivel, puntos, aciertos);
    alCambiarPuntos(progreso);
    sonar(esRecord || nivelNuevo ? "record" : "final");
    const siguienteNivel = { facil: "medio", medio: "dificil" }[nivel];
    let mensajeNivel = "";
    if (nivelNuevo) {
      mensajeNivel = `<p class="nivel-abierto">🔓 ¡Desbloqueaste el nivel ${NIVELES[nivelNuevo].nombre}!</p>
        <button class="boton ir-nivel">Jugar en ${NIVELES[nivelNuevo].nombre} →</button>`;
    } else if (siguienteNivel && !progreso.abiertos.includes(siguienteNivel)) {
      mensajeNivel = `<p class="pista-nivel">🔒 Acierta ${ACIERTOS_PARA_SUBIR} de ${PREGUNTAS_POR_RONDA} para abrir el nivel ${NIVELES[siguienteNivel].nombre}.</p>`;
    }
    // Premio de colección: solo con una ronda perfecta.
    let mensajeTarjetas;
    if (aciertos === ronda.length) {
      const premio = ganarPremio(datos.colecciones ?? []);
      if (premio) {
        alGanarTarjeta();
        mensajeTarjetas = `<p class="tarjeta-ganada">🏆 ¡Ronda perfecta! Ganaste para tu colección:</p>
          <div class="premio-ganado"><img src="${premio.tarjeta.imagen}" alt="">
            <p>${premio.coleccion.icono} <strong>${premio.tarjeta.titulo}</strong></p></div>
          ${premio.abierta ? `<p class="nivel-abierto">🔓 ¡Completaste ${premio.coleccion.nombre}! Se abrió: ${premio.abierta.icono} ${premio.abierta.nombre}</p>` : ""}`;
      } else {
        mensajeTarjetas = `<p class="tarjeta-ganada">🏆 ¡Ronda perfecta! Ya tienes todos los premios disponibles; pronto llegan más.</p>`;
      }
    } else {
      mensajeTarjetas = `<p class="pista-nivel">🃏 Con ${ronda.length} de ${ronda.length} ganas 🪙 ${config.monedasPerfecta} y una tarjeta de colección.</p>`;
    }
    const fila = (clave) => `<tr><td>Mejor ronda ${NIVELES[clave].nombre}</td><td>🪙 ${progreso.mejorRonda[clave]}</td></tr>`;
    contenedor.innerHTML = `
      <div class="quiz-caja resultado">
        <p>¡Ronda terminada! (${config.nombre})</p>
        <p class="grande">${aciertos} / ${ronda.length}</p>
        ${aciertos === ronda.length
          ? `<p class="record">🪙 ¡Ganaste <strong>${puntos}</strong> monedas por ronda perfecta!</p>`
          : aciertos >= ACIERTOS_PARA_SUBIR
            ? `<p>✅ ¡Pasaste! Ganaste <strong>🪙 ${puntos}</strong> monedas.</p>`
            : `<p>❌ No pasaste: necesitas ${ACIERTOS_PARA_SUBIR} de ${ronda.length} para ganar monedas.</p>`}
        ${esRecord ? `<p class="record">🏆 ¡Nuevo récord en ${config.nombre}!</p>` : ""}
        ${mensajeTarjetas}
        ${mensajeNivel}
        <table class="tabla-progreso">
          <tr><td>Monedas</td><td>🪙 ${progreso.puntosTotales}</td></tr>
          <tr><td>Rondas jugadas</td><td>${progreso.rondasJugadas}</td></tr>
          ${Object.keys(NIVELES).map(fila).join("")}
        </table>
        <button class="boton otra-vez">Jugar otra vez</button><br>
        <button class="enlace">Borrar mi progreso</button>
      </div>`;
    contenedor.querySelector(".otra-vez").addEventListener("click", empezar);
    contenedor.querySelector(".ir-nivel")?.addEventListener("click", () => alAbrirNivel(nivelNuevo));
    contenedor.querySelector(".enlace").addEventListener("click", () => {
      if (!confirm("¿Seguro que quieres borrar tus monedas, tu colección y los niveles abiertos?")) return;
      borrarProgreso();
      alCambiarPuntos(leerProgreso());
      alBorrar();
    });
  }

  empezar();
}
