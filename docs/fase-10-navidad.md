# Fase 10 — Navidad: calendario de adviento

Diseño completo en
[`superpowers/specs/2026-12-01-calendario-adviento-design.md`](superpowers/specs/2026-12-01-calendario-adviento-design.md);
plan en [`superpowers/plans/2026-12-01-calendario-adviento.md`](superpowers/plans/2026-12-01-calendario-adviento.md).

## Hecho (2026-12-01)

- `/navidad`: calendario de adviento con 25 películas navideñas elegidas a mano,
  una por día del 1 al 25 de diciembre, la misma para todos. Cada uno abre las
  casillas con el dedo (dos contraventanas hacia fuera, luz y nieve; las hojas se
  desvanecen y queda el cartel) y la casilla abierta lleva a su ficha
- **Cada casilla se abre a las 17:00** (hora de Madrid) de su día, petición del
  usuario: antes, lleva «17:00» y avisa «Se abre hoy a las 17:00». La portada y
  la cabecera siguen el día entero (`madridNow()` y `ADVENT_OPENING_HOUR` en
  `advent-rules.ts`)
- Del 26 de diciembre al 30 de noviembre, todo cerrado: «Volvemos el 1 de
  diciembre de <año>». Cada diciembre vuelve a empezar con la misma lista
- Portada: del 1 al 25 de diciembre, el apartado de Navidad (con la casilla de
  hoy) en lugar del de otoño. Cabecera: enlace «Navidad» esos mismos días
- `/navidad` en el sitemap; `umber:advent:v1` en la política de cookies
- Detalles (petición del usuario, mismo día): una guirnalda de luces arriba
  (`public/navidad/guirnalda.svg`, en `/navidad` y en la portada), nieve quieta
  de fondo (`nieve.svg`), nieve, copos y estrellas que caen sin parar detrás del
  calendario (la única animación en bucle de Umber; con movimiento reducido, nada),
  bolas que cuelgan de la guirnalda por los lados en escritorio
  (`AdventOrnaments.astro`), destellos junto al titular, «Hoy» en la casilla del
  día y un lazo (`lazo.svg`)
  en el 24 y el 25; un árbol (`arbol.svg`) y un muñeco de nieve (`muneco.svg`), de
  fieltro con la costura de las casillas, a
  los lados del calendario, desde 1408 px, donde caben. En escritorio, el calendario a todo el ancho con casillas de
  8rem. Se probaron antes unas franjas de punto alrededor, descartadas
- La foto de la portada (y de la ficha y de entrar) se revela solo con opacidad
  y escala: animar el desenfoque sobre una foto a pantalla completa iba a
  tirones

## Decisiones

- **Igual para todos y recordado en el navegador** (`localStorage`, por año),
  sin cuenta: lo que importa es abrir la puerta, no llevar la cuenta, y así
  llega a más gente. Al cambiar de dispositivo las casillas salen cerradas, pero
  se pueden volver a abrir
- **La lista va por `title_en` y año**, no por IDs de TMDB (`advent-rules.ts`). Si
  una deja de estar en el corpus, su casilla se abre vacía y queda un aviso en el
  log (`[navidad] Sin película para el día`)
- **El servidor solo manda las películas de los días que ya han llegado**: el
  calendario no se puede espiar en el HTML
- **Paleta propia** (`navidad-*`), igual en los dos modos, tomada de una
  referencia del usuario (los colores y la idea del mosaico, no su diseño)
- **Mosaico de 40 huecos** en los dos tamaños (4 × 10 en el móvil, 8 × 5 desde
  `md`), sin huecos vacíos y sin dos casillas del mismo color juntas por un lado;
  el 24 y el 25, grandes
- Sin JavaScript, una casilla abrible es un enlace directo a su ficha

## Pendiente

- Ver la animación en un móvil de verdad: en las pruebas automáticas se
  comprobaron los tiempos y los estados, no la fluidez
- Para cambiar la lista de un año a otro, `ADVENT_FILMS` en `src/lib/advent-rules.ts`
  (comprobar antes que cada título y año esté en `content`)
