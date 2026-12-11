# 🎬 CineCards

App para aprender quién es quién en el cine: tarjetas de directores, actores y películas, y una trivia.

## Cómo abrirla

El navegador no deja leer el archivo JSON si abres `index.html` con doble clic,
así que hace falta un servidor local muy simple. Desde esta carpeta:

```bash
python3 -m http.server 8000
```

Y abre http://localhost:8000 en el navegador.

## Estructura

```
cinecards/
├── index.html          ← la página: cabecera, pestañas y huecos vacíos
├── manifest.webmanifest ← nombre, colores e iconos de la app instalable
├── sw.js               ← guarda la app en el móvil para usarla sin internet
├── icons/              ← icono de la app en varios tamaños
├── css/estilos.css     ← colores, tarjetas que se voltean, botones de la trivia
├── data/cinecards.json ← TODOS los datos (directores, actores, películas)
└── js/
    ├── main.js         ← carga el JSON, dibuja las tarjetas, maneja las pestañas y el nivel
    ├── quiz.js         ← trivia: crea las preguntas y lleva la ronda
    ├── progreso.js     ← guarda nivel y puntos en el navegador (localStorage)
    └── fotos.js        ← busca fotos libres en Wikimedia Commons y su atribución
```

## Añadir contenido

Solo hay que editar `data/cinecards.json`. Cada persona lleva `nombre`, `pais`,
`bandera`, `nacimiento`, `obras`, `nivel` (1, 2 o 3) y `wiki` (el título de su
artículo en la Wikipedia en inglés). Cada película lleva `titulo`, `anio`,
`director`, `protagonistas`, `pais`, `emojis` (para la trivia), `nivel`, `generos`,
`wiki` y, si quieres, `referente` (un lugar real ligado a la película).

Directores y actores se agrupan por región según su país (tabla `REGIONES` en
`js/main.js`); las películas, por sus `generos`.

## Niveles y puntos

| Nivel   | Qué entra                 | Opciones | Puntos por acierto | Reloj |
|---------|---------------------------|----------|--------------------|-------|
| Fácil   | fichas con `nivel: 1`     | 3        | 10                 | no    |
| Medio   | fichas con `nivel` 1 y 2  | 4        | 20                 | no    |
| Difícil | todas                     | 4        | 30                 | 15 s  |

Los puntos totales, las rondas jugadas y la mejor ronda de cada nivel se guardan
en el navegador. Se pueden borrar desde la pantalla de resultado de la trivia.
Los valores de la tabla se cambian en `js/progreso.js`.

## Fotos

Las fotos de directores y actores vienen de **Wikimedia Commons** (sin clave ni registro).
Para cada persona, `js/fotos.js` pregunta a la Wikipedia qué foto usa su artículo
(campo `wiki` del JSON) y luego pregunta a Commons quién la hizo y con qué licencia.
Solo se muestran las fotos que están en Commons, que son siempre de licencia libre.
Cada tarjeta enseña el autor (enlace a la página de la foto) y la licencia (enlace al texto
de la licencia), como piden las licencias Creative Commons.

Las fotos de todas las tarjetas se piden juntas (2 peticiones por cada 25 personas)
para no saturar a Wikimedia, y las respuestas se guardan 30 días en el navegador.
Sin conexión, la tarjeta muestra la bandera en lugar de la foto.

Casi todos los pósteres tienen derechos de autor, así que cada película busca una
foto libre en este orden: la imagen del artículo de la película (si es libre, como
algunos pósteres antiguos de dominio público), la del `tema` (algo de su historia:
un dinosaurio, una pelea…) y la del `referente` (lugar de rodaje). Nunca caras de
actores. La tarjeta dice qué se ve en la foto. Si la película tiene el campo
`imagen` (una imagen propia en `img/peliculas/<id>.jpg`, creada para CineCards),
se usa esa en lugar de buscar en Wikimedia; hay que añadirla también a `sw.js`.
Si no hay ninguna, se ve un cartel con el título en los colores de su género.

## Colección y niveles

Cada acierto en la Trivia da la tarjeta de esa persona o película (pestaña
🃏 Colección). La rareza depende del nivel de la ficha: común (1), rara (2) y
legendaria (3). Medio y Difícil empiezan bloqueados: se abren acertando 7 de 10 en
la Trivia del nivel anterior.

## App instalable y sin conexión

CineCards es una app web instalable:
- **Android (Chrome):** aparece el botón «📲 Instalar app» en la cabecera,
  o en el menú ⋮ → «Instalar aplicación».
- **iPhone (Safari):** botón Compartir → «Añadir a pantalla de inicio».

Después de abrirla una vez con internet, funciona sin conexión: tarjetas, trivia
y las fotos que ya hayas visto. Si cambias la lista de archivos de `sw.js`,
sube el número de `VERSION` en ese archivo.

Para instalarla hace falta abrirla desde una dirección https, por ejemplo
GitHub Pages: Settings → Pages → Branch `main`, carpeta `/ (root)` → Save.

## Íconos 3D de la Trivia
La adivinanza "Adivina la película por sus objetos" dibuja los `emojis` de cada película con los
íconos 3D de [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (Microsoft, licencia MIT,
copia en `img/iconos/LICENSE-fluentui-emoji.txt`). Están en `img/iconos/<código>.webp`, donde el
código son los puntos de código del emoji en hexadecimal, unidos con "-" (sin FE0F ni ZWJ).
Si agregas una película con un emoji nuevo, hay que agregar su ícono; si falta, se ve el emoji normal.
