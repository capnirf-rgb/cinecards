// Service worker: guarda la app en el móvil para que funcione sin internet.
//
// - Archivos de la app (HTML, CSS, JS, JSON, iconos, dibujos): se guardan al instalar.
//   Al abrir la app se pide siempre la versión más nueva; la copia guardada solo
//   se usa sin internet (o si la red tarda más de 3 segundos).
// - Fotos de Wikimedia: se guardan la primera vez que se ven y luego salen de la copia.
//
// Si cambias la LISTA de archivos de abajo, sube el número de VERSION.

const VERSION = "v13";
const CACHE_APP = `cinecards-app-${VERSION}`;
const CACHE_FOTOS = "cinecards-fotos";

const ARCHIVOS_APP = [
  "./",
  "index.html",
  "privacidad.html",
  "manifest.webmanifest",
  "css/estilos.css",
  "js/main.js",
  "js/quiz.js",
  "js/progreso.js",
  "js/fotos.js",
  "js/sonidos.js",
  "js/comentarios.js",
  "data/cinecards.json",
  "icons/icono.svg",
  "icons/icono-192.png",
  "icons/icono-512.png",
  "icons/apple-touch-icon.png",
  "img/peliculas/tiburon.svg",
  "img/peliculas/titanic.svg",
  "img/peliculas/forrestgump.svg",
  "img/peliculas/jurassicpark.svg",
  "img/peliculas/psicosis.svg",
  "img/peliculas/origen.svg",
  "img/peliculas/desayuno.svg",
  "img/peliculas/laberinto.svg",
  "img/peliculas/parasitos.svg",
  "img/peliculas/sietesamurais.svg",
  "img/peliculas/dolcevita.svg",
  "img/peliculas/volver.svg",
  "img/peliculas/secreto.svg",
  "img/peliculas/noespais.svg",
  "img/peliculas/septimosello.svg",
  "img/peliculas/roma.svg",
  "img/peliculas/stalker.svg",
  "img/peliculas/cleo.svg",
  "img/peliculas/persona.svg",
  "img/peliculas/toystory.svg",
  "img/peliculas/reyleon.svg",
  "img/peliculas/chihiro.svg",
  "img/peliculas/totoro.svg",
  "img/peliculas/resplandor.svg",
  "img/peliculas/exorcista.svg",
  "img/peliculas/nosferatu.svg",
  "img/peliculas/alien.svg",
  "img/peliculas/odisea.svg",
  "img/peliculas/regreso.svg",
  "img/peliculas/matrix.svg",
  "img/peliculas/metropolis.svg",
  "img/peliculas/arca.svg",
  "img/peliculas/madmax.svg",
  "img/peliculas/tiempos.svg",
  "img/peliculas/faldas.svg",
  "img/peliculas/amelie.svg",
  "img/peliculas/casablanca.svg",
  "img/peliculas/cantando.svg",
  "img/peliculas/lalaland.svg",
  "img/peliculas/padrino.svg",
  "img/peliculas/pulp.svg",
  "img/peliculas/ciudaddedios.svg",
  "img/peliculas/buenofeomalo.svg",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE_APP).then((cache) =>
    cache.addAll(ARCHIVOS_APP.map((url) => new Request(url, { cache: "reload" })))
  ));
  self.skipWaiting();
});

// Borra copias de versiones anteriores.
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(
        nombres.filter((n) => n.startsWith("cinecards-app-") && n !== CACHE_APP).map((n) => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evento) => {
  const peticion = evento.request;
  if (peticion.method !== "GET") return;
  const url = new URL(peticion.url);

  if (url.origin === self.location.origin) {
    evento.respondWith(copiaYActualiza(evento));
  } else if (url.hostname === "thumb.wikimedia.org" || url.hostname === "upload.wikimedia.org") {
    evento.respondWith(primeroLaCopia(peticion));
  }
  // Lo demás (las preguntas a la API de Wikimedia) va directo a internet;
  // js/fotos.js ya guarda sus respuestas en el navegador.
});

// Primero intenta traer la versión más nueva del servidor (así los cambios se ven al momento).
// Si no hay internet, o tarda más de 3 segundos, usa la copia guardada.
async function copiaYActualiza(evento) {
  const peticion = evento.request;
  const cache = await caches.open(CACHE_APP);
  // Se pide por la dirección (peticion.url): el navegador no deja cambiar opciones
  // de la petición de la página principal, y fallaría en silencio.
  const deRed = fetch(peticion.url, { cache: "no-cache" })
    .then((respuesta) => {
      if (respuesta.ok) evento.waitUntil(cache.put(peticion, respuesta.clone()));
      return respuesta;
    });
  const guardada = () => cache.match(peticion, { ignoreSearch: true })
    .then((r) => r ?? (peticion.mode === "navigate" ? cache.match("index.html") : undefined));
  const espera = new Promise((resolver) => setTimeout(resolver, 3000));

  try {
    const ganador = await Promise.race([deRed, espera.then(() => null)]);
    if (ganador) return ganador;
    return (await guardada()) ?? (await deRed); // red lenta: la copia si existe, si no seguimos esperando
  } catch {
    return (await guardada()) ?? Response.error(); // sin internet
  }
}

// Para las fotos: si ya la tenemos, no gastamos datos en volver a bajarla.
async function primeroLaCopia(peticion) {
  const cache = await caches.open(CACHE_FOTOS);
  const guardada = await cache.match(peticion);
  if (guardada) return guardada;
  try {
    const respuesta = await fetch(peticion);
    if (respuesta.ok) cache.put(peticion, respuesta.clone()); // nunca guardamos un error
    return respuesta;
  } catch {
    return Response.error();
  }
}
