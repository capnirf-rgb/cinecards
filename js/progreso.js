// Guarda el nivel elegido y los puntos en el navegador (localStorage),
// para que sigan ahí aunque cierres la pestaña.

const CLAVE = "cinecards:progreso";

export const NIVELES = {
  facil:   { nombre: "Fácil",   nivelMax: 1, opciones: 3, puntosPorAcierto: 10, segundos: null },
  medio:   { nombre: "Medio",   nivelMax: 2, opciones: 4, puntosPorAcierto: 20, segundos: null },
  dificil: { nombre: "Difícil", nivelMax: 3, opciones: 4, puntosPorAcierto: 30, segundos: 15 },
};

// Para abrir el siguiente nivel hay que acertar al menos esto en una ronda del nivel anterior.
export const ACIERTOS_PARA_SUBIR = 7;
export const ORDEN_NIVELES = ["facil", "medio", "dificil"];

const inicial = () => ({
  nivel: "facil",
  puntosTotales: 0,
  rondasJugadas: 0,
  mejorRonda: { facil: 0, medio: 0, dificil: 0 },
  abiertos: ["facil"],
  coleccion: [], // claves "tipo:id" de las tarjetas ganadas, p. ej. "actores:pitt"
});

export function leerProgreso() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    if (!guardado) return inicial();
    const progreso = { ...inicial(), ...guardado };
    // Quien jugaba antes de que existieran los niveles bloqueados conserva lo que ya usaba.
    if (!guardado.abiertos) {
      const usados = ORDEN_NIVELES.filter((n) => n === guardado.nivel || (guardado.mejorRonda?.[n] ?? 0) > 0);
      const hasta = Math.max(0, ...usados.map((n) => ORDEN_NIVELES.indexOf(n)));
      progreso.abiertos = ORDEN_NIVELES.slice(0, hasta + 1);
    }
    if (!progreso.abiertos.includes(progreso.nivel)) progreso.nivel = "facil";
    return progreso;
  } catch {
    return inicial(); // si el dato está roto, empezamos de cero
  }
}

export const nivelAbierto = (progreso, nivel) => progreso.abiertos.includes(nivel);
export const nivelAnterior = (nivel) => ORDEN_NIVELES[ORDEN_NIVELES.indexOf(nivel) - 1];

// Añade una tarjeta a la colección. Devuelve true si es nueva.
export function ganarTarjeta(clave) {
  const progreso = leerProgreso();
  if (progreso.coleccion.includes(clave)) return false;
  progreso.coleccion.push(clave);
  guardar(progreso);
  return true;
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
  if (siguiente && aciertos >= ACIERTOS_PARA_SUBIR && !progreso.abiertos.includes(siguiente)) {
    progreso.abiertos.push(siguiente);
    nivelNuevo = siguiente;
  }
  guardar(progreso);
  return { progreso, esRecord, nivelNuevo };
}

export function borrarProgreso() {
  localStorage.removeItem(CLAVE);
}
