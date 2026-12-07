// Trivia de opción múltiple. Genera preguntas a partir de los datos del JSON.
import { NIVELES, leerProgreso, registrarRonda, borrarProgreso } from "./progreso.js";
import { sonar } from "./sonidos.js";

const PREGUNTAS_POR_RONDA = 10;
let reloj = null; // temporizador del nivel Difícil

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
// Cada generador recibe los datos (ya filtrados) y devuelve { texto, visual, correcta, candidatos }.
const generadores = {
  paisDirector: ({ directores }, todos) => {
    const d = azar(deFuera(directores));
    return { texto: `¿De qué país es ${d.nombre}?`, visual: "🌍", correcta: d.pais, candidatos: todos.paises };
  },
  paisActor: ({ actores }, todos) => {
    const a = azar(deFuera(actores));
    return { texto: `¿De qué país es ${a.nombre}?`, visual: "🌍", correcta: a.pais, candidatos: todos.paises };
  },
  quienDirigio: ({ peliculas }, todos) => {
    const f = azar(peliculas);
    return { texto: `¿Quién dirigió «${f.titulo}» (${f.anio})?`, visual: f.emojis, correcta: f.director, candidatos: todos.directores };
  },
  quienProtagonizo: ({ peliculas }, todos) => {
    const f = azar(peliculas);
    const candidatos = todos.actores.filter((a) => !f.protagonistas.includes(a));
    return { texto: `¿Quién protagonizó «${f.titulo}» (${f.anio})?`, visual: "🎭", correcta: f.protagonistas[0], candidatos };
  },
  anio: ({ peliculas }) => {
    const f = azar(peliculas);
    // Años cercanos para que no sea demasiado fácil (y nunca en el futuro)
    const cercanos = barajar([-12, -9, -6, -4, -2, 2, 4, 6, 9, 12])
      .map((d) => f.anio + d)
      .filter((a) => a <= new Date().getFullYear());
    return { texto: `¿En qué año se estrenó «${f.titulo}»?`, visual: "📅", correcta: f.anio, candidatos: cercanos };
  },
  peliculaDelDirector: ({ directores }, todos) => {
    // Solo directores que tienen películas en la tabla, y distractores de otros directores
    const conPeliculas = directores.filter((d) => todos.peliculas.some((f) => f.director === d.nombre));
    if (!conPeliculas.length) return null;
    const d = azar(conPeliculas);
    const suyas = todos.peliculas.filter((f) => f.director === d.nombre).map((f) => f.titulo);
    const candidatos = todos.peliculas.filter((f) => f.director !== d.nombre).map((f) => f.titulo);
    return { texto: `¿Cuál de estas películas dirigió ${d.nombre}?`, visual: "🎬", correcta: azar(suyas), candidatos };
  },
  peliculaDelActor: ({ actores }, todos) => {
    const conPeliculas = actores.filter((a) => todos.peliculas.some((f) => f.protagonistas.includes(a.nombre)));
    if (!conPeliculas.length) return null;
    const a = azar(conPeliculas);
    const suyas = todos.peliculas.filter((f) => f.protagonistas.includes(a.nombre)).map((f) => f.titulo);
    const candidatos = todos.peliculas.filter((f) => !f.protagonistas.includes(a.nombre)).map((f) => f.titulo);
    return { texto: `¿En cuál de estas películas actuó ${a.nombre}?`, visual: "⭐", correcta: azar(suyas), candidatos };
  },
  genero: ({ peliculas }, todos) => {
    const f = azar(peliculas.filter((x) => x.generos?.length));
    // Los distractores no pueden ser ninguno de los géneros de la película
    const candidatos = todos.generos.filter((g) => !f.generos.includes(g));
    return { texto: `¿De qué género es «${f.titulo}» (${f.anio})?`, visual: "🎞️", correcta: azar(f.generos), candidatos };
  },
  emojis: ({ peliculas }, todos) => {
    const f = azar(peliculas);
    return { texto: "¿Qué película es?", visual: f.emojis, correcta: f.titulo, candidatos: todos.titulos };
  },
};

// ---------- Ronda ----------
// config: { opciones, puntosPorAcierto, nivelMax }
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

  const tipos = Object.keys(generadores);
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
export function iniciarQuiz(contenedor, datos, nivel, alCambiarPuntos = () => {}) {
  const config = NIVELES[nivel];
  let ronda, indice, puntos, aciertos;

  function empezar() {
    ronda = crearRonda(datos, config);
    indice = 0;
    puntos = 0;
    aciertos = 0;
    mostrarPregunta();
  }

  function mostrarPregunta() {
    const p = ronda[indice];
    contenedor.innerHTML = `
      <div class="quiz-caja">
        <div class="quiz-cabecera">
          <span>${config.nombre} · Pregunta ${indice + 1} de ${ronda.length}</span>
          ${config.segundos ? `<span class="reloj">⏱️ ${config.segundos}s</span>` : ""}
          <span>Puntos: ${puntos}</span>
        </div>
        <p class="quiz-pregunta">${p.texto}</p>
        <div class="quiz-visual">${p.visual}</div>
        <div class="opciones"></div>
      </div>`;
    const caja = contenedor.querySelector(".opciones");
    p.opciones.forEach((texto) => {
      const boton = document.createElement("button");
      boton.className = "opcion";
      boton.textContent = texto;
      boton.addEventListener("click", () => responder(texto));
      caja.append(boton);
    });
    if (config.segundos) arrancarReloj(config.segundos);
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
    const p = ronda[indice];
    const acierto = elegida === p.correcta;
    sonar(acierto ? "acierto" : "fallo");
    if (acierto) {
      aciertos++;
      puntos += config.puntosPorAcierto;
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
    const { progreso, esRecord } = registrarRonda(nivel, puntos);
    alCambiarPuntos(progreso);
    sonar(esRecord ? "record" : "final");
    const fila = (clave) => `<tr><td>Mejor ronda ${NIVELES[clave].nombre}</td><td>${progreso.mejorRonda[clave]} pts</td></tr>`;
    contenedor.innerHTML = `
      <div class="quiz-caja resultado">
        <p>¡Ronda terminada! (${config.nombre})</p>
        <p class="grande">${aciertos} / ${ronda.length}</p>
        <p>Has sumado <strong>${puntos}</strong> puntos.</p>
        ${esRecord ? `<p class="record">🏆 ¡Nuevo récord en ${config.nombre}!</p>` : ""}
        <table class="tabla-progreso">
          <tr><td>Puntos totales</td><td>${progreso.puntosTotales} pts</td></tr>
          <tr><td>Rondas jugadas</td><td>${progreso.rondasJugadas}</td></tr>
          ${Object.keys(NIVELES).map(fila).join("")}
        </table>
        <button class="boton">Jugar otra vez</button><br>
        <button class="enlace">Borrar mi progreso</button>
      </div>`;
    contenedor.querySelector(".boton").addEventListener("click", empezar);
    contenedor.querySelector(".enlace").addEventListener("click", () => {
      if (!confirm("¿Seguro que quieres borrar todos tus puntos?")) return;
      borrarProgreso();
      alCambiarPuntos(leerProgreso());
      empezar();
    });
  }

  empezar();
}
