// Botón "Sugerir mejoras": arma un mensaje y lo manda por WhatsApp (u otra app).
// No guarda nada ni usa servidores: el mensaje sale del teléfono de quien lo escribe.
import { sonar } from "./sonidos.js";

export const VERSION_APP = "v100";

// Lo que se cuenta al abrir la app después de actualizarse (lo más nuevo primero).
export const NOVEDADES = [
  "🎈 Nueva tarjeta en Casas de película: la casa de Carl (Up)",
  "🏚️ Nueva tarjeta en Casas de película: la mansión Addams",
  "🏰 Nueva tarjeta en Casas de película: el castillo de Chitty Chitty Bang Bang",
  "🏨 Nueva tarjeta en Casas de película: el Hotel Overlook",
  "🏠 Nueva colección de premios: Casas de película. Toca cada tarjeta para voltearla y ver su historia",
  "📖 Nuevo botón «Cómo jugar» para ver las instrucciones cuando quieras (abajo de la página, al terminar la Trivia y con el ❓ de arriba)",
  "🔓 Cambio: ahora para abrir Medio o Difícil hay que aprobar 10 rondas (7 de 10 o más) en el nivel anterior",
  "🖼️ Imagen nueva: Metrópolis — ¡todas las películas ya tienen imagen!",
  "🖼️ Imágenes nuevas: Nosferatu y Persona",
  "🖼️ Imágenes nuevas: El séptimo sello, Stalker y Cléo de 5 a 7",
  "🖼️ Imagen nueva: Brazil",
  "🖼️ Imágenes nuevas: Isla de perros, Kubo, Frankenweenie, Moonlight, Suspiria y Los guerreros",
  "🖼️ Imagen nueva: Tron",
  "🖼️ Imágenes nuevas: Roma, Un paseo por las nubes, El Gran Hotel Budapest y Ciudad de Dios",
  "🖼️ Imagen nueva: El profesional (León)",
  "🖼️ Imagen nueva: La sirenita",
  "🖼️ Imagen nueva: La bella y la bestia",
  "🖼️ Imagen nueva: Spider-Man: Un nuevo universo",
  "🖼️ Imagen nueva: Kung Fu Panda",
  "🖼️ Imagen nueva: Intensamente",
  "🖼️ Imagen nueva: Monsters, Inc.",
  "🖼️ Imagen nueva: Avengers: Endgame",
  "🖼️ Imagen nueva: Ronin",
  "🖼️ Imágenes nuevas: Sully, Los imperdonables y Pelotón",
  "🖼️ Nueva imagen para Oblivion",
  "🖼️ Imágenes nuevas: Oblivion, El efecto mariposa, La delgada línea roja y Como agua para chocolate",
  "🖼️ Imágenes nuevas: El último samurái, El show de Truman, Al filo del mañana y Capitán Phillips",
  "🖼️ Nueva imagen para Los increíbles",
  "🖼️ Imágenes nuevas: Sueños de libertad, Ratatouille, El quinto elemento y Los increíbles",
  "🇺🇸 12 actores latinos de Estados Unidos: Jennifer Lopez, Zoe Saldaña, Jenna Ortega, Danny Trejo y más",
  "🌎 18 actores latinos nuevos: Sofía Vergara, Óscar Isaac, Eiza González, Demián Bichir, Anthony Quinn y más",
  "🎬 13 películas nuevas: El show de Truman, Pelotón, El último samurái, Al filo del mañana, Como agua para chocolate y más",
  "💡 Un solo comodín: Respuesta por 🪙 50, te marca la opción correcta",
  "🪙 Más monedas: 7 aciertos = 50, 8 = 100, 9 = 150 y 10 = 200 + tarjeta. Cada comodín cuesta 50",
  "🎁 Regalo: 🪙 300 monedas para tus primeros comodines",
  "❓ Nuevo tutorial «Cómo jugar»: tócalo arriba cuando quieras",
  "🪙 Monedas: 10 de 10 da el doble y una tarjeta, 7 a 9 da menos, menos de 7 no da nada",
  "🃏 Comodines en la Trivia: usa tus monedas para quitar opciones (✂️ 50/50) o ver la respuesta (💡)",
  "🃏 Nueva Colección de premios: gana pósters legendarios con cada ronda perfecta (10 de 10) en la Trivia",
  "🎨 Imágenes nuevas para Frozen y Up",
  "🧽 Rápido y furioso: imagen sin logos de marcas",
  "🎨 Imágenes nuevas para Frozen, Rápido y furioso, It (Eso) y Ghost",
  "🎨 Imágenes nuevas para Up, Sexto sentido, Vaselina y Top Gun: Maverick",
  "🎨 Imagen nueva para El silencio de los inocentes",
  "🎨 Imágenes nuevas para Gladiador, Buscando a Nemo, Coco y El silencio de los inocentes",
  "🎨 Imagen nueva para Mi pobre angelito",
  "🎨 Imágenes nuevas para Shrek, Beetlejuice, Relatos salvajes y Y tu mamá también",
  "🎨 Imagen nueva para Batman: el caballero de la noche",
  "🎨 Imagen cambiada: Piratas del Caribe, ahora con los marineros al timón",
  "🎨 Imágenes nuevas para Perros de reserva, Avatar, Interestelar, El señor de los anillos, Harry Potter, Piratas del Caribe, Terminator 2 y Batman",
  "🔀 Los filtros ahora empiezan por los países y géneros; «Todos» quedó al final",
  "🎨 Imágenes nuevas para Trainspotting, Taxi Driver, Pequeña Miss Sunshine, Juno, Whiplash, Perdidos en Tokio y El proyecto de la bruja de Blair",
  "🎨 Imágenes nuevas para Pinocho de Guillermo del Toro y Donnie Darko",
  "🎨 Imágenes nuevas para Wallace & Gromit, El fantástico Sr. Zorro, La naranja mecánica, El gran Lebowski, The Rocky Horror Picture Show y Donnie Darko",
  "🎨 Imagen nueva para El cadáver de la novia",
  "🎨 Imagen nueva para El bueno, el feo y el malo",
  "🎨 Imagen corregida: el cuarto con el osito ahora está en Amélie",
  "🎨 Imagen nueva para Casablanca: el café con el piano",
  "🎨 Imágenes nuevas para La La Land, 2001, Mad Max, Tiempos modernos, Con faldas y a lo loco, Sexto sentido, Casablanca y Cantando bajo la lluvia",
  "🎨 Imágenes nuevas para Alien, El exorcista, El viaje de Chihiro y Mi vecino Totoro",
  "🎨 Imagen ajustada: El resplandor, ahora con el laberinto nevado",
  "🎨 Imágenes nuevas para El secreto de sus ojos y No es país para viejos",
  "🧸 Trivia renovada: adivina la película por sus objetos en 3D o por su imagen",
  "🎨 Imágenes nuevas para E.T., Parásitos, Los siete samuráis, La dolce vita, Volver y El laberinto del fauno",
  "🎨 Imágenes nuevas para Star Wars, El rey león, Rocky y Desayuno con diamantes",
  "🎬 Nuevo orden: primero Películas, luego Actores y al final Directores",
  "👆 Tocar la tarjeta ya no te lleva a Wikipedia: los créditos de la foto ahora están atrás",
  "🎬 16 películas más: Ratatouille, Los increíbles, Monsters, Inc., Kung Fu Panda, Beetlejuice, El quinto elemento, Tron… Ahora son 117",
  "🎬 29 películas nuevas: Star Wars, Harry Potter, Shrek, Coco, Rocky, Gladiador, Batman, Mi pobre angelito… ¡y muchas más! Ahora son 101",
  "💥 Nuevo género: Acción",
  "🖼️ Imágenes más grandes en las tarjetas de películas: el nombre ahora va abajo",
  "🎨 Imagen renovada para Toy Story, y nuevas para Tiburón, ¡Huye! y Todo en todas partes al mismo tiempo",
  "🔔 Ahora te avisamos cuando la app se actualiza",
  "🃏 Colección de tarjetas: gánalas acertando en la Trivia",
  "🔓 Medio y Difícil se desbloquean acertando 7 de 10",
  "🎬 Cine de culto, independiente y stop motion",
  "🖼️ Las películas muestran imágenes de su historia",
];

const TEMAS = ["🐞 Algo no funciona", "💡 Idea nueva", "🎬 Falta una persona o película", "🎨 Diseño o sonidos", "💬 Otro"];

export function prepararComentarios() {
  const dialogo = document.getElementById("comentarios");
  const texto = dialogo.querySelector("textarea");
  const temas = dialogo.querySelector(".temas");
  let tema = TEMAS[0];

  temas.innerHTML = "";
  TEMAS.forEach((t) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filtro" + (t === tema ? " activo" : "");
    b.textContent = t;
    b.addEventListener("click", () => {
      tema = t;
      temas.querySelectorAll(".filtro").forEach((x) => x.classList.toggle("activo", x === b));
      sonar("toque");
    });
    temas.append(b);
  });

  const mensaje = () => {
    const pestana = document.querySelector(".pestana.activa")?.textContent.trim() ?? "";
    return [
      "📝 Comentario sobre CineCards",
      `Tema: ${tema}`,
      "",
      texto.value.trim(),
      "",
      `(Versión ${VERSION_APP} · ${pestana} · pantalla ${screen.width}×${screen.height})`,
    ].join("\n");
  };

  const listo = () => {
    if (!texto.value.trim()) { texto.focus(); texto.placeholder = "Escribe tu comentario primero 🙂"; return false; }
    return true;
  };

  const abrir = () => { sonar("pasar"); dialogo.showModal(); };
  document.getElementById("abrir-comentarios").addEventListener("click", abrir);
  document.getElementById("comentar-arriba").addEventListener("click", abrir);
  dialogo.querySelector(".cerrar").addEventListener("click", () => dialogo.close());

  dialogo.querySelector(".por-whatsapp").addEventListener("click", () => {
    if (!listo()) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(mensaje())}`, "_blank", "noopener");
    texto.value = "";
    dialogo.close();
  });

  const otra = dialogo.querySelector(".por-otra");
  if (!navigator.share) otra.hidden = true;
  otra.addEventListener("click", async () => {
    if (!listo()) return;
    try {
      await navigator.share({ text: mensaje() });
      texto.value = "";
      dialogo.close();
    } catch { /* la persona canceló */ }
  });

  document.getElementById("version").textContent = `CineCards ${VERSION_APP}`;
}
