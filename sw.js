// Service worker: guarda la app en el móvil para que funcione sin internet.
//
// - Archivos de la app (HTML, CSS, JS, JSON, iconos, dibujos): se guardan al instalar.
//   Al abrir la app se pide siempre la versión más nueva; la copia guardada solo
//   se usa sin internet (o si la red tarda más de 3 segundos).
// - Fotos de Wikimedia: se guardan la primera vez que se ven y luego salen de la copia.
//
// Si cambias la LISTA de archivos de abajo, sube el número de VERSION.

const VERSION = "v100";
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
  "js/tutorial.js",
  "data/cinecards.json",
  "img/peliculas/aguachocolate.jpg",
  "img/peliculas/alfilo.jpg",
  "img/peliculas/alien.jpg",
  "img/peliculas/amelie.jpg",
  "img/peliculas/angelito.jpg",
  "img/peliculas/anillos.jpg",
  "img/peliculas/arca.jpg",
  "img/peliculas/avatar.jpg",
  "img/peliculas/batman.jpg",
  "img/peliculas/beetlejuice.jpg",
  "img/peliculas/bellabestia.jpg",
  "img/peliculas/bladerunner.jpg",
  "img/peliculas/brazil.jpg",
  "img/peliculas/brujablair.jpg",
  "img/peliculas/buenofeomalo.jpg",
  "img/peliculas/cadavernovia.jpg",
  "img/peliculas/cantando.jpg",
  "img/peliculas/capitanphillips.jpg",
  "img/peliculas/casablanca.jpg",
  "img/peliculas/cazafantasmas.jpg",
  "img/peliculas/chihiro.jpg",
  "img/peliculas/ciudaddedios.jpg",
  "img/peliculas/cleo.jpg",
  "img/peliculas/clubpelea.jpg",
  "img/peliculas/coco.jpg",
  "img/peliculas/coraline.jpg",
  "img/peliculas/delgadalinea.jpg",
  "img/peliculas/desayuno.jpg",
  "img/peliculas/dolcevita.jpg",
  "img/peliculas/donniedarko.jpg",
  "img/peliculas/efectomariposa.jpg",
  "img/peliculas/endgame.jpg",
  "img/peliculas/et.jpg",
  "img/peliculas/exorcista.jpg",
  "img/peliculas/extranomundo.jpg",
  "img/peliculas/faldas.jpg",
  "img/peliculas/forrestgump.jpg",
  "img/peliculas/frankenweenie.jpg",
  "img/peliculas/frozen.jpg",
  "img/peliculas/ghost.jpg",
  "img/peliculas/gladiador.jpg",
  "img/peliculas/granhotel.jpg",
  "img/peliculas/guerreros.jpg",
  "img/peliculas/harrypotter.jpg",
  "img/peliculas/huye.jpg",
  "img/peliculas/imperdonables.jpg",
  "img/peliculas/increibles.jpg",
  "img/peliculas/intensamente.jpg",
  "img/peliculas/interestelar.jpg",
  "img/peliculas/isladeperros.jpg",
  "img/peliculas/it.jpg",
  "img/peliculas/juno.jpg",
  "img/peliculas/jurassicpark.jpg",
  "img/peliculas/killbill.jpg",
  "img/peliculas/kubo.jpg",
  "img/peliculas/kungfupanda.jpg",
  "img/peliculas/laberinto.jpg",
  "img/peliculas/lalaland.jpg",
  "img/peliculas/lebowski.jpg",
  "img/peliculas/leon.jpg",
  "img/peliculas/madmax.jpg",
  "img/peliculas/matrix.jpg",
  "img/peliculas/metropolis.jpg",
  "img/peliculas/missunshine.jpg",
  "img/peliculas/monsters.jpg",
  "img/peliculas/moonlight.jpg",
  "img/peliculas/naranja.jpg",
  "img/peliculas/nemo.jpg",
  "img/peliculas/noespais.jpg",
  "img/peliculas/nosferatu.jpg",
  "img/peliculas/oblivion.jpg",
  "img/peliculas/odisea.jpg",
  "img/peliculas/origen.jpg",
  "img/peliculas/padrino.jpg",
  "img/peliculas/parasitos.jpg",
  "img/peliculas/paseonubes.jpg",
  "img/peliculas/peloton.jpg",
  "img/peliculas/perrosreserva.jpg",
  "img/peliculas/persona.jpg",
  "img/peliculas/pinocho.jpg",
  "img/peliculas/piratas.jpg",
  "img/peliculas/pollitos.jpg",
  "img/peliculas/psicosis.jpg",
  "img/peliculas/pulp.jpg",
  "img/peliculas/quintoelemento.jpg",
  "img/peliculas/rapido.jpg",
  "img/peliculas/ratatouille.jpg",
  "img/peliculas/regreso.jpg",
  "img/peliculas/relatos.jpg",
  "img/peliculas/resplandor.jpg",
  "img/peliculas/reyleon.jpg",
  "img/peliculas/rocky.jpg",
  "img/peliculas/rockyhorror.jpg",
  "img/peliculas/roma.jpg",
  "img/peliculas/ronin.jpg",
  "img/peliculas/scarface.jpg",
  "img/peliculas/secreto.jpg",
  "img/peliculas/senorzorro.jpg",
  "img/peliculas/septimosello.jpg",
  "img/peliculas/sexto.jpg",
  "img/peliculas/shrek.jpg",
  "img/peliculas/sietesamurais.jpg",
  "img/peliculas/silencio.jpg",
  "img/peliculas/sirenita.jpg",
  "img/peliculas/spiderverse.jpg",
  "img/peliculas/stalker.jpg",
  "img/peliculas/starwars.jpg",
  "img/peliculas/suenos.jpg",
  "img/peliculas/sully.jpg",
  "img/peliculas/suspiria.jpg",
  "img/peliculas/taxidriver.jpg",
  "img/peliculas/terminator2.jpg",
  "img/peliculas/tiburon.jpg",
  "img/peliculas/tiempos.jpg",
  "img/peliculas/titanic.jpg",
  "img/peliculas/todoentodas.jpg",
  "img/peliculas/tokio.jpg",
  "img/peliculas/topgun.jpg",
  "img/peliculas/totoro.jpg",
  "img/peliculas/toystory.jpg",
  "img/peliculas/trainspotting.jpg",
  "img/peliculas/tron.jpg",
  "img/peliculas/truman.jpg",
  "img/peliculas/ultimosamurai.jpg",
  "img/peliculas/up.jpg",
  "img/peliculas/vaselina.jpg",
  "img/peliculas/volver.jpg",
  "img/peliculas/wallacegromit.jpg",
  "img/peliculas/whiplash.jpg",
  "img/peliculas/ytumama.jpg",
  "data/premios.json",
  "img/premios/casas/addams.jpg",
  "img/premios/casas/bates.jpg",
  "img/premios/casas/cullen.jpg",
  "img/premios/casas/diariopasion.jpg",
  "img/premios/casas/elcastillo.jpg",
  "img/premios/casas/mccallister.jpg",
  "img/premios/casas/neuschwanstein.jpg",
  "img/premios/casas/overlook.jpg",
  "img/premios/casas/rodanthe.jpg",
  "img/premios/casas/toscana.jpg",
  "img/premios/casas/up.jpg",
  "img/posters/bellovivir.jpg",
  "img/posters/benhur.jpg",
  "img/posters/bonnie.jpg",
  "img/posters/cantando.jpg",
  "img/posters/casablanca.jpg",
  "img/posters/desayuno.jpg",
  "img/posters/diligencia.jpg",
  "img/posters/faldas.jpg",
  "img/posters/guerramundos.jpg",
  "img/posters/halcon.jpg",
  "img/posters/intriga.jpg",
  "img/posters/kane.jpg",
  "img/posters/kingkong.jpg",
  "img/posters/lawrence.jpg",
  "img/posters/mandamientos.jpg",
  "img/posters/novicia.jpg",
  "img/posters/oz.jpg",
  "img/posters/pajaros.jpg",
  "img/posters/psicosis.jpg",
  "img/posters/rebelde.jpg",
  "img/posters/solo.jpg",
  "img/posters/tercerhombre.jpg",
  "img/posters/tiburon.jpg",
  "img/posters/tierra.jpg",
  "img/posters/tranvia.jpg",
  "img/posters/vacaciones.jpg",
  "img/posters/ventana.jpg",
  "img/posters/vertigo.jpg",
  "img/posters/viento.jpg",
  "img/posters/westside.jpg",
  "icons/icono.svg",
  "icons/icono-192.png",
  "icons/icono-512.png",
  "icons/apple-touch-icon.png",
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
  // La página principal siempre se pide como index.html: algunos servidores (como
  // raw.githack) no saben qué mostrar si se pide solo la carpeta.
  const esPagina = peticion.mode === "navigate";
  const direccion = esPagina && new URL(peticion.url).pathname.endsWith("/")
    ? new URL("index.html", peticion.url).href
    : peticion.url;
  const deRed = fetch(direccion, { cache: "no-cache" })
    .then((respuesta) => {
      if (!respuesta.ok) throw new Error(`respuesta ${respuesta.status}`);
      evento.waitUntil(cache.put(esPagina ? "index.html" : peticion, respuesta.clone()));
      return respuesta;
    });
  const guardada = () => cache.match(peticion, { ignoreSearch: true })
    .then((r) => r ?? (peticion.mode === "navigate" ? cache.match("index.html") : undefined));
  const espera = new Promise((resolver) => setTimeout(resolver, 3000));

  try {
    const ganador = await Promise.race([deRed, espera.then(() => null)]);
    if (ganador) return ganador;
    deRed.catch(() => {}); // si luego falla, que no salga un error suelto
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
