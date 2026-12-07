// Service worker: guarda la app en el móvil para que funcione sin internet.
//
// - Archivos de la app (HTML, CSS, JS, JSON, iconos): se guardan al instalar.
//   Al abrir la app se muestra la copia guardada al instante y, si hay internet,
//   se descarga la versión nueva por detrás para la próxima vez.
// - Fotos de Wikimedia: se guardan la primera vez que se ven y luego salen de la copia.
//
// Si cambias la LISTA de archivos de abajo, sube el número de VERSION.

const VERSION = "v2";
const CACHE_APP = `cinecards-app-${VERSION}`;
const CACHE_FOTOS = "cinecards-fotos";

const ARCHIVOS_APP = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/estilos.css",
  "js/main.js",
  "js/quiz.js",
  "js/progreso.js",
  "js/fotos.js",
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
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE_APP).then((cache) => cache.addAll(ARCHIVOS_APP)));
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

// Responde con la copia guardada y, a la vez, pide la versión nueva para la próxima vez.
async function copiaYActualiza(evento) {
  const peticion = evento.request;
  const cache = await caches.open(CACHE_APP);
  const guardada = await cache.match(peticion, { ignoreSearch: true });
  const nueva = fetch(peticion)
    .then((respuesta) => {
      if (respuesta.ok) cache.put(peticion, respuesta.clone());
      return respuesta;
    })
    .catch(() => null);
  if (guardada) {
    evento.waitUntil(nueva); // que el navegador deje terminar la descarga
    return guardada;
  }
  return (await nueva) ?? (await cache.match("index.html")) ?? Response.error();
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
