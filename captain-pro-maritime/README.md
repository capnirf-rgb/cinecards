# CAPTAIN PRO MARITIME

*Your Bridge. Your Command.*

App profesional para capitanes, oficiales de cubierta y operadores DP.
Esta carpeta contiene la **Fase 1** del Plan Maestro: la base de la app y el módulo **MARINE CALC**.

## Qué incluye (versión 0.1.0)

- **Inicio** con los 9 módulos, cada uno con icono, descripción y estado (Disponible, Beta o En desarrollo).
- **Menú inferior permanente**: Inicio, Herramientas, Favoritos, Offline y Perfil.
- **MARINE CALC** (disponible y sin internet):
  1. Velocidad, distancia y tiempo
  2. ETA en UTC, hora del buque y hora local del puerto (zonas IANA con horario de verano) y velocidad requerida para una ETA
  3. Consumo de combustible con reserva configurable
  4. Autonomía en días y millas, con y sin reserva
  5. Conversor de unidades: longitud, velocidad, masa, volumen, temperatura y presión
  6. Conversor de coordenadas DD, DDM y DMS, con validación de hemisferios y rangos
  7. Derrotas ortodrómica y loxodrómica: distancia y rumbos inicial y final
- **Perfil**: datos personales, varios buques con los 21 campos del perfil común (validación del dígito de control IMO y del MMSI) y buque activo.
- Español e inglés, modo claro, oscuro o del sistema, formato de 24 horas, reloj UTC y hora del buque.
- **Offline**: estado de conexión, disponibilidad por módulo, espacio usado y copia de seguridad (descargar, copiar y restaurar).
- **PWA instalable**: el service worker guarda la app y abre sin internet incluso después de cerrarla.

Los demás módulos aparecen como «En desarrollo» con su fase del plan. NAVIPUB no muestra cartas
ni publicaciones hasta disponer de catálogos oficiales: no se inventan códigos.

## Cómo usarla

```bash
npm install
npm run dev          # desarrollo en http://localhost:5173
npm test             # pruebas de las fórmulas
npm run build        # PWA instalable en dist/ (súbela a cualquier hosting estático con HTTPS)
npm run build:single # un solo archivo dist-single/index.html (vista previa, sin modo offline)
```

## Estructura

```
src/
├── lib/        ← fórmulas y validaciones (calc, units, coords, nav, time) + pruebas
├── calc/       ← pantallas de MARINE CALC
├── screens/    ← Inicio, Herramientas, Favoritos, Offline, Perfil, módulos en desarrollo
├── components/ ← piezas de interfaz comunes
├── i18n.ts     ← todos los textos en español e inglés
├── modules.ts  ← los 9 módulos, su estado y su fase
└── store.tsx   ← ajustes, buques y favoritos guardados en el dispositivo
```

## Limitaciones conocidas

- Las derrotas se calculan sobre una esfera (radio medio 3440,07 NM). La diferencia con el elipsoide WGS-84 puede llegar al 0,5 %.
- Los datos se guardan solo en el dispositivo (localStorage). La sincronización entre dispositivos queda para una fase posterior.
- Herramienta de asistencia: no sustituye al ECDIS, a los sistemas aprobados, a las publicaciones oficiales ni a los procedimientos del buque.
