# 🎬 CineCards

App para aprender quién es quién en el cine: tarjetas de directores, actores y películas, y un quiz.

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
├── css/estilos.css     ← colores, tarjetas que se voltean, botones del quiz
├── data/cinecards.json ← TODOS los datos (directores, actores, películas)
└── js/
    ├── main.js         ← carga el JSON, dibuja las tarjetas, maneja las pestañas
    └── quiz.js         ← crea las preguntas y lleva la ronda
```

## Añadir contenido

Solo hay que editar `data/cinecards.json`. Cada persona lleva `nombre`, `pais`,
`bandera`, `nacimiento`, `obras`, `nivel` (1, 2 o 3) y `wiki` (el título de su
artículo en la Wikipedia en inglés). Cada película lleva `titulo`, `anio`,
`director`, `protagonistas`, `pais`, `emojis` y `nivel`.
