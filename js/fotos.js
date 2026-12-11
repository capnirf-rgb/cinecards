// Fotos con licencia libre desde Wikimedia Commons, con su atribución.
//
// Cómo funciona, en dos preguntas a Wikimedia (para todas las personas a la vez):
//   1. A la Wikipedia: "¿qué foto usa el artículo de esta persona?"  → nombre del archivo
//   2. A Commons:      "¿quién hizo esa foto y con qué licencia?"   → URL, autor, licencia
// Si el archivo NO está en Commons (p. ej. una imagen con derechos reservados
// que solo vive en la Wikipedia), no se muestra: así solo usamos fotos libres.

const WIKIPEDIA = "https://en.wikipedia.org/w/api.php";
const COMMONS = "https://commons.wikimedia.org/w/api.php";
const ANCHO = 400; // píxeles de la miniatura
const CADUCIDAD_MS = 30 * 24 * 60 * 60 * 1000; // guardamos la respuesta 30 días
const PREFIJO = "cinecards:foto:";

const TAMANO_LOTE = 25; // personas por petición: pocas peticiones, como pide Wikimedia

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

// Wikimedia cambia un poco los títulos que le mandamos ("Bong_Joon_Ho" → "Bong Joon Ho",
// redirecciones…) y nos dice cómo en "normalized" y "redirects". Esto deshace el camino.
function traductor(query) {
  const cambios = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map((c) => [c.from, c.to]));
  return (titulo) => {
    let t = titulo;
    for (let i = 0; i < 3 && cambios.has(t); i++) t = cambios.get(t);
    return t;
  };
}

// Pide las fotos de VARIAS personas con solo dos peticiones. Devuelve Map título → foto (o null).
async function pedirLote(titulos) {
  // 1) Archivo principal del artículo de cada persona en la Wikipedia
  const wiki = await consultar(WIKIPEDIA, {
    action: "query", prop: "pageimages", piprop: "name", pilimit: "50", redirects: "1", titles: titulos.join("|"),
  });
  const finalWiki = traductor(wiki.query ?? {});
  const archivoDe = new Map((wiki.query?.pages ?? []).map((p) => [p.title, p.pageimage]));
  const archivos = [...new Set(titulos.map((t) => archivoDe.get(finalWiki(t))).filter(Boolean))];

  // 2) Autor y licencia de cada archivo en Commons (solo existen si la foto es libre)
  const fotoDe = new Map();
  if (archivos.length) {
    const commons = await consultar(COMMONS, {
      action: "query", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: String(ANCHO),
      titles: archivos.map((a) => `File:${a}`).join("|"),
    });
    const finalCommons = traductor(commons.query ?? {});
    const paginas = new Map((commons.query?.pages ?? []).map((p) => [p.title, p]));
    for (const archivo of archivos) {
      const pagina = paginas.get(finalCommons(`File:${archivo}`));
      const info = pagina?.imageinfo?.[0];
      const meta = info?.extmetadata ?? {};
      const licencia = meta.LicenseShortName?.value;
      if (!info || pagina.missing || !licencia) continue; // sin licencia clara, mejor no mostrarla
      fotoDe.set(archivo, {
        url: info.thumburl ?? info.url,
        pagina: info.descriptionurl, // página del archivo en Commons
        autor: textoPlano(meta.Artist?.value) || "Autor desconocido",
        licencia: textoPlano(licencia),
        licenciaUrl: meta.LicenseUrl?.value ?? null,
      });
    }
  }
  return new Map(titulos.map((t) => [t, fotoDe.get(archivoDe.get(finalWiki(t))) ?? null]));
}

// ---------- Cola: junta las peticiones de todas las tarjetas que se dibujan a la vez ----------
const enCurso = new Map();  // título → promesa (evita pedir dos veces lo mismo)
const enCola = new Map();   // título → función que entrega el resultado
let colaProgramada = false;

async function vaciarCola() {
  colaProgramada = false;
  const pendientes = [...enCola.entries()];
  enCola.clear();
  for (let i = 0; i < pendientes.length; i += TAMANO_LOTE) {
    const lote = pendientes.slice(i, i + TAMANO_LOTE);
    try {
      const resultados = await pedirLote(lote.map(([t]) => t));
      for (const [titulo, entregar] of lote) {
        const foto = resultados.get(titulo);
        localStorage.setItem(PREFIJO + titulo, JSON.stringify({ fecha: Date.now(), foto }));
        entregar(foto);
      }
    } catch {
      lote.forEach(([, entregar]) => entregar(null)); // sin conexión o error: se queda la bandera
    }
  }
}

export function buscarFoto(tituloWiki) {
  try {
    const guardada = JSON.parse(localStorage.getItem(PREFIJO + tituloWiki));
    if (guardada && Date.now() - guardada.fecha < CADUCIDAD_MS) return Promise.resolve(guardada.foto);
  } catch { /* caché rota: la pedimos de nuevo */ }

  if (!enCurso.has(tituloWiki)) {
    const promesa = new Promise((entregar) => enCola.set(tituloWiki, entregar))
      .finally(() => enCurso.delete(tituloWiki));
    enCurso.set(tituloWiki, promesa);
    if (!colaProgramada) {
      colaProgramada = true;
      setTimeout(vaciarCola, 0); // espera a que todas las tarjetas pidan su foto
    }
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

// Pone la foto y su crédito en la cara frontal de una tarjeta.
// opciones: lista de { wiki, alt, pie } que se prueban en orden; se usa la primera con foto libre.
// insignia (opcional): lo que se ve en la esquina de la foto, como la bandera.
// Devuelve true si puso una foto.
export async function ponerFoto(tarjeta, opciones, insignia) {
  for (const opcion of opciones) {
    if (!opcion?.wiki) continue;
    const foto = await buscarFoto(opcion.wiki);
    if (foto) {
      mostrarFoto(tarjeta, foto, opcion, insignia);
      return true;
    }
  }
  return false;
}

function mostrarFoto(tarjeta, foto, { alt, pie }, textoInsignia) {
  const hueco = tarjeta.querySelector(".foto-hueco");
  const img = document.createElement("img");
  img.crossOrigin = "anonymous"; // así el service worker puede comprobar que la foto llegó bien
  img.src = foto.url;
  img.alt = alt;
  img.loading = "lazy";

  const elementos = [img];
  if (textoInsignia) {
    const insignia = document.createElement("span");
    insignia.className = "insignia-bandera";
    insignia.textContent = textoInsignia;
    elementos.push(insignia);
  }

  const credito = document.createElement("p");
  credito.className = "credito";
  if (pie) {
    const nota = document.createElement("span");
    nota.className = "pie-foto";
    nota.textContent = pie;
    credito.append(nota, document.createElement("br"));
  }
  // Al frente el crédito es solo texto: tocarlo voltea la tarjeta y no abre Wikipedia.
  credito.append("📷 ", enlace(foto.autor), " · ", enlace(foto.licencia));
  // Atrás, abajo, quedan los enlaces de la licencia, para quien quiera verlos.
  const creditoAtras = document.createElement("p");
  creditoAtras.className = "credito credito-atras";
  creditoAtras.append("📷 Foto: ", enlace(foto.autor, foto.pagina), " · ", enlace(foto.licencia, foto.licenciaUrl));

  const respaldo = { html: hueco.innerHTML, clases: hueco.className }; // si la imagen falla, volvemos a como estaba
  img.addEventListener("error", () => {
    hueco.innerHTML = respaldo.html;
    hueco.className = respaldo.clases;
    credito.remove();
    creditoAtras.remove();
  });

  hueco.classList.add("con-foto");
  hueco.classList.remove("dibujo", "cartel");
  hueco.replaceChildren(...elementos);
  tarjeta.querySelector(".frontal h3").after(credito);
  tarjeta.querySelector(".trasera .credito-atras")?.remove();
  tarjeta.querySelector(".trasera")?.append(creditoAtras);
}
