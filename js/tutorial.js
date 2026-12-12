// Tutorial "Cómo jugar": sale solo la primera vez y luego desde el botón ❓.
import { ACIERTOS_PARA_SUBIR, RONDAS_PARA_SUBIR, MONEDAS_DE_REGALO, MONEDAS_POR_ACIERTOS, COMODINES } from "./progreso.js";
import { sonar } from "./sonidos.js";

const CLAVE = "cinecards:tutorial-visto";

function pasos() {
  const fila = ([aciertos, monedas]) =>
    `<tr><td>${aciertos} de 10</td><td>🪙 ${monedas}</td><td>${aciertos === "10" ? "🃏 Sí" : "—"}</td></tr>`;
  const { respuesta } = COMODINES;
  return [
    { icono: "🎬", titulo: "¡Bienvenido a CineCards!",
      texto: "Aprende de cine con tarjetas, juega a la Trivia, gana monedas y llena tu colección de premios." },
    { icono: "🎞️", titulo: "Tarjetas de cine",
      texto: "En <strong>Películas</strong>, <strong>Actores</strong> y <strong>Directores</strong> toca una tarjeta para <strong>voltearla</strong> y ver sus datos. Usa los botones de arriba para filtrar por género o país." },
    { icono: "🎯", titulo: "La Trivia",
      texto: `Cada ronda tiene 10 preguntas. Si aciertas <strong>${ACIERTOS_PARA_SUBIR} de 10</strong> o más, apruebas la ronda. Cuando apruebas <strong>${RONDAS_PARA_SUBIR} rondas</strong> en un nivel, se abre el siguiente:<br>🟢 Fácil → 🟡 Medio → 🔴 Difícil (con reloj ⏱️).` },
    { icono: "🪙", titulo: "Monedas",
      texto: `🎁 Empiezas con <strong>🪙 ${MONEDAS_DE_REGALO} de regalo</strong>. Al terminar una ronda ganas más:
        <table class="tutorial-tabla"><tr><th>Aciertos</th><th>Monedas</th><th>Tarjeta</th></tr>
        ${Object.entries(MONEDAS_POR_ACIERTOS).map(fila).join("")}</table>
        En 🟡 Medio ganas el doble y en 🔴 Difícil el triple. Con menos de ${ACIERTOS_PARA_SUBIR} aciertos no ganas monedas.` },
    { icono: "💡", titulo: "Comodín",
      texto: `¿No sabes una respuesta? Toca <strong>${respuesta.icono} ${respuesta.nombre}</strong> y paga <strong>🪙 ${respuesta.precio}</strong>: te marca la opción correcta. Puedes usarlo una vez por pregunta.` },
    { icono: "🏆", titulo: "Tu colección",
      texto: "Cada <strong>ronda perfecta (10 de 10)</strong> te regala una tarjeta de premio. Empiezas con los <strong>🎞️ Pósters legendarios</strong>; cuando la llenas se abre la siguiente: armas, carros, casas, atuendos y más. ¡Toca cada premio para voltearlo!" },
  ];
}

export function prepararTutorial() {
  const ventana = document.getElementById("tutorial");
  const contenido = ventana.querySelector(".tutorial-contenido");
  const puntos = ventana.querySelector(".tutorial-puntos");
  const atras = ventana.querySelector(".atras");
  const siguiente = ventana.querySelector(".siguiente");
  const lista = pasos();
  let paso = 0;

  function pintar() {
    const p = lista[paso];
    contenido.innerHTML = `<div class="tutorial-icono">${p.icono}</div><h2>${p.titulo}</h2><div class="tutorial-texto">${p.texto}</div>`;
    puntos.replaceChildren(...lista.map((_, i) => {
      const s = document.createElement("span");
      if (i === paso) s.className = "activo";
      return s;
    }));
    atras.hidden = paso === 0;
    siguiente.textContent = paso === lista.length - 1 ? "¡A jugar! 🎬" : "Siguiente →";
  }
  function cerrar() {
    localStorage.setItem(CLAVE, "1");
    ventana.close();
  }
  siguiente.addEventListener("click", () => {
    sonar("pasar");
    if (paso === lista.length - 1) return cerrar();
    paso++;
    pintar();
  });
  atras.addEventListener("click", () => { sonar("pasar"); paso--; pintar(); });
  ventana.querySelector(".saltar").addEventListener("click", cerrar);
  ventana.addEventListener("cancel", () => localStorage.setItem(CLAVE, "1"));

  const abrir = () => { paso = 0; pintar(); ventana.showModal(); };
  document.getElementById("ayuda").addEventListener("click", () => { sonar("toque"); abrir(); });
  // Cualquier botón con la clase "abrir-tutorial" (abajo de la página, en el resultado de la Trivia...) también lo abre.
  document.addEventListener("click", (e) => {
    if (e.target.closest(".abrir-tutorial")) { sonar("toque"); abrir(); }
  });

  // Primera vez: se abre solo. Devuelve true si se abrió.
  if (!localStorage.getItem(CLAVE)) { abrir(); return true; }
  return false;
}
