// Quiz de opción múltiple. Genera preguntas a partir de los datos del JSON.

const PREGUNTAS_POR_RONDA = 10;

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
// Cada generador recibe los datos (ya filtrados) y devuelve { texto, visual, correcta, candidatos }.
const generadores = {
  paisDirector: ({ directores }, todos) => {
    const d = azar(directores);
    return { texto: `¿De qué país es ${d.nombre}?`, visual: "🎬", correcta: d.pais, candidatos: todos.paises };
  },
  paisActor: ({ actores }, todos) => {
    const a = azar(actores);
    return { texto: `¿De qué país es ${a.nombre}?`, visual: "⭐", correcta: a.pais, candidatos: todos.paises };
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
  bandera: ({ directores, actores }, todos) => {
    const p = azar([...directores, ...actores]);
    return { texto: "¿De qué país es esta bandera?", visual: p.bandera, correcta: p.pais, candidatos: todos.paises };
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
  };

  const tipos = Object.keys(generadores);
  const ronda = [];
  const vistas = new Set();
  let intentos = 0;
  while (ronda.length < PREGUNTAS_POR_RONDA && intentos++ < 200) {
    const p = generadores[azar(tipos)](filtrados, todos);
    if (vistas.has(p.texto + p.visual)) continue; // evita preguntas repetidas
    vistas.add(p.texto + p.visual);
    ronda.push({ ...p, opciones: armarOpciones(p.correcta, p.candidatos, config.opciones) });
  }
  return ronda;
}

// ---------- Interfaz ----------
export function iniciarQuiz(contenedor, datos, config = { opciones: 4, puntosPorAcierto: 10, nivelMax: 3 }) {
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
          <span>Pregunta ${indice + 1} de ${ronda.length}</span>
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
  }

  function responder(elegida) {
    const p = ronda[indice];
    const acierto = elegida === p.correcta;
    if (acierto) {
      aciertos++;
      puntos += config.puntosPorAcierto;
    }
    contenedor.querySelectorAll(".opcion").forEach((b) => {
      b.disabled = true;
      if (b.textContent === p.correcta) b.classList.add("correcta");
      else if (b.textContent === elegida) b.classList.add("incorrecta");
    });
    const siguiente = document.createElement("button");
    siguiente.className = "boton";
    siguiente.textContent = indice + 1 < ronda.length ? "Siguiente →" : "Ver resultado";
    siguiente.addEventListener("click", () => {
      indice++;
      indice < ronda.length ? mostrarPregunta() : mostrarResultado();
    });
    contenedor.querySelector(".quiz-caja").append(siguiente);
  }

  function mostrarResultado() {
    contenedor.innerHTML = `
      <div class="quiz-caja resultado">
        <p>¡Ronda terminada!</p>
        <p class="grande">${aciertos} / ${ronda.length}</p>
        <p>Has sumado <strong>${puntos}</strong> puntos.</p>
        <button class="boton">Jugar otra vez</button>
      </div>`;
    contenedor.querySelector(".boton").addEventListener("click", empezar);
  }

  empezar();
}
