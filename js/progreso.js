// Guarda el nivel elegido y los puntos en el navegador (localStorage),
// para que sigan ahí aunque cierres la pestaña.

const CLAVE = "cinecards:progreso";

export const NIVELES = {
  facil:   { nombre: "Fácil",   nivelMax: 1, opciones: 3, puntosPorAcierto: 10, segundos: null },
  medio:   { nombre: "Medio",   nivelMax: 2, opciones: 4, puntosPorAcierto: 20, segundos: null },
  dificil: { nombre: "Difícil", nivelMax: 3, opciones: 4, puntosPorAcierto: 30, segundos: 15 },
};

const inicial = () => ({
  nivel: "facil",
  puntosTotales: 0,
  rondasJugadas: 0,
  mejorRonda: { facil: 0, medio: 0, dificil: 0 },
});

export function leerProgreso() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    return guardado ? { ...inicial(), ...guardado } : inicial();
  } catch {
    return inicial(); // si el dato está roto, empezamos de cero
  }
}

function guardar(progreso) {
  localStorage.setItem(CLAVE, JSON.stringify(progreso));
}

export function cambiarNivel(nivel) {
  const progreso = leerProgreso();
  progreso.nivel = nivel;
  guardar(progreso);
}

// Suma una ronda terminada. Devuelve el progreso actualizado y si fue récord.
export function registrarRonda(nivel, puntos) {
  const progreso = leerProgreso();
  progreso.puntosTotales += puntos;
  progreso.rondasJugadas += 1;
  const esRecord = puntos > (progreso.mejorRonda[nivel] ?? 0);
  if (esRecord) progreso.mejorRonda[nivel] = puntos;
  guardar(progreso);
  return { progreso, esRecord };
}

export function borrarProgreso() {
  localStorage.removeItem(CLAVE);
}
