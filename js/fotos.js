// Fotos con licencia libre desde Wikimedia Commons, con su atribución.
//
// Cómo funciona, en dos preguntas a Wikimedia:
//   1. A la Wikipedia: "¿qué foto usa el artículo de esta persona?"  → nombre del archivo
//   2. A Commons:      "¿quién hizo esa foto y con qué licencia?"   → URL, autor, licencia
// Si el archivo NO está en Commons (p. ej. una imagen con derechos reservados
// que solo vive en la Wikipedia), no se muestra: así solo usamos fotos libres.

const WIKIPEDIA = "https://en.wikipedia.org/w/api.php";
const COMMONS = "https://commons.wikimedia.org/w/api.php";
const ANCHO = 400; // píxeles de la miniatura
const CADUCIDAD_MS = 30 * 24 * 60 * 60 * 1000; // guardamos la respuesta 30 días
const PREFIJO = "cinecards:foto:";

const enCurso = new Map(); // evita pedir dos veces la misma foto a la vez

async function consultar(api, parametros) {
  const url = `${api}?${new URLSearchParams({ format: "json", formatversion: "2", origin: "*", ...parametros })}`;
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`Wikimedia respondió ${respuesta.status}`);
  return respuesta.json();
}

// Quita las etiquetas HTML que Commons pone en el nombre del autor.
function textoPlano(html = "") {
  return new DOMParser().parseFromString(html, "text/html").body.textContent.trim().replace(/\s+/g, " ");
}

async function pedirAWikimedia(tituloWiki) {
  // 1) Archivo principal del artículo de Wikipedia
  const wiki = await consultar(WIKIPEDIA, {
    action: "query", prop: "pageimages", piprop: "name", redirects: "1", titles: tituloWiki,
  });
  const archivo = wiki.query?.pages?.[0]?.pageimage;
  if (!archivo) return null;

  // 2) Datos del archivo en Commons (solo existen si la foto es libre)
  const commons = await consultar(COMMONS, {
    action: "query", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: String(ANCHO), titles: `File:${archivo}`,
  });
  const pagina = commons.query?.pages?.[0];
  const info = pagina?.imageinfo?.[0];
  if (!info || pagina.missing) return null;

  const meta = info.extmetadata ?? {};
  const licencia = meta.LicenseShortName?.value;
  if (!licencia) return null; // sin licencia clara, mejor no mostrarla

  return {
    url: info.thumburl ?? info.url,
    pagina: info.descriptionurl,       // página del archivo en Commons
    autor: textoPlano(meta.Artist?.value) || "Autor desconocido",
    licencia: textoPlano(licencia),
    licenciaUrl: meta.LicenseUrl?.value ?? null,
  };
}

export function buscarFoto(tituloWiki) {
  const clave = PREFIJO + tituloWiki;
  try {
    const guardada = JSON.parse(localStorage.getItem(clave));
    if (guardada && Date.now() - guardada.fecha < CADUCIDAD_MS) return Promise.resolve(guardada.foto);
  } catch { /* caché rota: la pedimos de nuevo */ }

  if (!enCurso.has(tituloWiki)) {
    const promesa = pedirAWikimedia(tituloWiki)
      .then((foto) => {
        localStorage.setItem(clave, JSON.stringify({ fecha: Date.now(), foto }));
        return foto;
      })
      .catch(() => null) // sin conexión o error: la tarjeta se queda con la bandera
      .finally(() => enCurso.delete(tituloWiki));
    enCurso.set(tituloWiki, promesa);
  }
  return enCurso.get(tituloWiki);
}

// Crea un enlace seguro (el texto viene de fuera, así que nunca usamos innerHTML).
function enlace(texto, href) {
  const a = document.createElement(href ? "a" : "span");
  a.textContent = texto.length > 40 ? texto.slice(0, 39) + "…" : texto;
  if (href) {
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = texto;
    a.addEventListener("click", (e) => e.stopPropagation()); // que no voltee la tarjeta
  }
  return a;
}

// Pone la foto y su crédito en la cara frontal de una tarjeta de persona.
export async function ponerFoto(tarjeta, persona) {
  if (!persona.wiki) return;
  const foto = await buscarFoto(persona.wiki);
  if (!foto) return;

  const hueco = tarjeta.querySelector(".foto-hueco");
  const img = document.createElement("img");
  img.src = foto.url;
  img.alt = `Foto de ${persona.nombre}`;
  img.loading = "lazy";
  img.addEventListener("error", () => { hueco.classList.remove("con-foto"); img.remove(); credito.remove(); });

  const insignia = document.createElement("span");
  insignia.className = "insignia-bandera";
  insignia.textContent = persona.bandera;

  hueco.classList.add("con-foto");
  hueco.replaceChildren(img, insignia);

  const credito = document.createElement("p");
  credito.className = "credito";
  credito.append("📷 ", enlace(foto.autor, foto.pagina), " · ", enlace(foto.licencia, foto.licenciaUrl));
  tarjeta.querySelector(".frontal h3").after(credito);
}
