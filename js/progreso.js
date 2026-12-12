// Guarda el nivel elegido y los puntos en el navegador (localStorage),
// para que sigan ahí aunque cierres la pestaña.

const CLAVE = "cinecards:progreso";

export const NIVELES = {
  facil:   { nombre: "Fácil",   nivelMax: 1, opciones: 3, multiplicador: 1, segundos: null },
  medio:   { nombre: "Medio",   nivelMax: 2, opciones: 4, multiplicador: 2, segundos: null },
  dificil: { nombre: "Difícil", nivelMax: 3, opciones: 4, multiplicador: 3, segundos: 15 },
};

// Para abrir el siguiente nivel hay que acertar al menos esto en una ronda del nivel anterior.
export const ACIERTOS_PARA_SUBIR = 7;
// Y hay que aprobar (7 o más aciertos) esta cantidad de rondas en un nivel para abrir el siguiente.
export const RONDAS_PARA_SUBIR = 10;
export const ORDEN_NIVELES = ["facil", "medio", "dificil"];
export const MONEDAS_DE_REGALO = 300; // con lo que empieza cada jugador

const inicial = () => ({
  nivel: "facil",
  puntosTotales: MONEDAS_DE_REGALO,
  regalo: true, // ya recibió las monedas de regalo
  rondasJugadas: 0,
  mejorRonda: { facil: 0, medio: 0, dificil: 0 },
  abiertos: ["facil"],
  aprobadas: { facil: 0, medio: 0, dificil: 0 }, // rondas aprobadas en cada nivel
  coleccion: [], // (antiguo) tarjetas de personas y películas; ya no se usa
  premios: [], // claves "coleccion:id" de los premios ganados, p. ej. "posters:tiburon"
});

export function leerProgreso() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    if (!guardado) return inicial();
    const progreso = { ...inicial(), ...guardado };
    progreso.aprobadas = { ...inicial().aprobadas, ...guardado.aprobadas };
    // Quien jugaba antes de que existieran los niveles bloqueados conserva lo que ya usaba.
    if (!guardado.abiertos) {
      const usados = ORDEN_NIVELES.filter((n) => n === guardado.nivel || (guardado.mejorRonda?.[n] ?? 0) > 0);
      const hasta = Math.max(0, ...usados.map((n) => ORDEN_NIVELES.indexOf(n)));
      progreso.abiertos = ORDEN_NIVELES.slice(0, hasta + 1);
    }
    if (!progreso.abiertos.includes(progreso.nivel)) progreso.nivel = "facil";
    // Quien ya jugaba antes del regalo también lo recibe, una sola vez.
    if (!guardado.regalo) {
      progreso.puntosTotales = (guardado.puntosTotales ?? 0) + MONEDAS_DE_REGALO;
      progreso.regalo = true;
      localStorage.setItem(CLAVE, JSON.stringify(progreso));
    }
    return progreso;
  } catch {
    return inicial(); // si el dato está roto, empezamos de cero
  }
}

export const nivelAbierto = (progreso, nivel) => progreso.abiertos.includes(nivel);
export const nivelAnterior = (nivel) => ORDEN_NIVELES[ORDEN_NIVELES.indexOf(nivel) - 1];

// ---------- Colecciones de premios ----------
// Se llenan en orden: la siguiente se abre cuando la anterior está completa.
const completa = (c, mios) => c.tarjetas.length > 0 && c.tarjetas.every((t) => mios.has(`${c.id}:${t.id}`));

// Cuántas colecciones están abiertas (al menos la primera).
export function coleccionesAbiertas(colecciones, progreso = leerProgreso()) {
  const mios = new Set(progreso.premios);
  let abiertas = 1;
  while (abiertas < colecciones.length && completa(colecciones[abiertas - 1], mios)) abiertas++;
  return abiertas;
}

// Da un premio al azar de la colección que se está llenando. Devuelve
// { coleccion, tarjeta, abierta } (abierta = colección nueva desbloqueada) o null si no queda ninguno.
export function ganarPremio(colecciones) {
  const progreso = leerProgreso();
  const mios = new Set(progreso.premios);
  const actual = colecciones[coleccionesAbiertas(colecciones, progreso) - 1];
  const faltan = actual.tarjetas.filter((t) => !mios.has(`${actual.id}:${t.id}`));
  if (!faltan.length) return null;
  const tarjeta = faltan[Math.floor(Math.random() * faltan.length)];
  progreso.premios.push(`${actual.id}:${tarjeta.id}`);
  guardar(progreso);
  const antes = colecciones.indexOf(actual) + 1;
  const ahora = coleccionesAbiertas(colecciones, progreso);
  return { coleccion: actual, tarjeta, abierta: ahora > antes ? colecciones[ahora - 1] : null };
}

function guardar(progreso) {
  localStorage.setItem(CLAVE, JSON.stringify(progreso));
}

export function cambiarNivel(nivel) {
  const progreso = leerProgreso();
  progreso.nivel = nivel;
  guardar(progreso);
}

// Suma una ronda terminada. Devuelve el progreso, si fue récord y si se abrió un nivel nuevo.
export function registrarRonda(nivel, puntos, aciertos) {
  const progreso = leerProgreso();
  progreso.puntosTotales += puntos;
  progreso.rondasJugadas += 1;
  const esRecord = puntos > (progreso.mejorRonda[nivel] ?? 0);
  if (esRecord) progreso.mejorRonda[nivel] = puntos;
  let nivelNuevo = null;
  const siguiente = ORDEN_NIVELES[ORDEN_NIVELES.indexOf(nivel) + 1];
  if (aciertos >= ACIERTOS_PARA_SUBIR) progreso.aprobadas[nivel] = (progreso.aprobadas[nivel] ?? 0) + 1;
  if (siguiente && progreso.aprobadas[nivel] >= RONDAS_PARA_SUBIR && !progreso.abiertos.includes(siguiente)) {
    progreso.abiertos.push(siguiente);
    nivelNuevo = siguiente;
  }
  guardar(progreso);
  return { progreso, esRecord, nivelNuevo };
}

// Monedas por ronda en Fácil según los aciertos (Medio da el doble y Difícil el triple).
// Menos de 7 aciertos no da monedas; solo el 10 de 10 da además una tarjeta.
export const MONEDAS_POR_ACIERTOS = { 7: 50, 8: 100, 9: 150, 10: 200 };

// Comodines que se compran con monedas en la Trivia.
export const COMODINES = {
  respuesta: { icono: "💡", nombre: "Respuesta", precio: 50, ayuda: "Te marca la respuesta correcta" },
};

export function monedasDeRonda(nivel, aciertos, total) {
  const base = MONEDAS_POR_ACIERTOS[Math.min(aciertos, 10)] ?? 0;
  return aciertos >= total ? MONEDAS_POR_ACIERTOS[10] * NIVELES[nivel].multiplicador
    : base * NIVELES[nivel].multiplicador;
}

// Gasta monedas del total (para comprar comodines). Devuelve el progreso o null si no alcanzan.
export function gastarPuntos(cantidad) {
  const progreso = leerProgreso();
  if (progreso.puntosTotales < cantidad) return null;
  progreso.puntosTotales -= cantidad;
  guardar(progreso);
  return progreso;
}

export function borrarProgreso() {
  localStorage.removeItem(CLAVE);
}
