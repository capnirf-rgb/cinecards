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
    ├── main.js         ← carga el JSON, dibuja las tarjetas, maneja las pestañas y el nivel
    ├── quiz.js         ← crea las preguntas y lleva la ronda
    └── progreso.js     ← guarda nivel y puntos en el navegador (localStorage)
```

## Añadir contenido

Solo hay que editar `data/cinecards.json`. Cada persona lleva `nombre`, `pais`,
`bandera`, `nacimiento`, `obras`, `nivel` (1, 2 o 3) y `wiki` (el título de su
artículo en la Wikipedia en inglés). Cada película lleva `titulo`, `anio`,
`director`, `protagonistas`, `pais`, `emojis` y `nivel`.

## Niveles y puntos

| Nivel   | Qué entra                 | Opciones | Puntos por acierto | Reloj |
|---------|---------------------------|----------|--------------------|-------|
| Fácil   | fichas con `nivel: 1`     | 3        | 10                 | no    |
| Medio   | fichas con `nivel` 1 y 2  | 4        | 20                 | no    |
| Difícil | todas                     | 4        | 30                 | 15 s  |

Los puntos totales, las rondas jugadas y la mejor ronda de cada nivel se guardan
en el navegador. Se pueden borrar desde la pantalla de resultado del quiz.
Los valores de la tabla se cambian en `js/progreso.js`.
