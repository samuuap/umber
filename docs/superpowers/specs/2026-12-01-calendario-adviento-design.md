# Calendario de adviento de Umber — diseño

2026-12-01. Aprobado en conversación: la lista, cómo se abre una casilla
(prototipo B con las hojas que se desvanecen) y la entrada desde la portada y la
cabecera. Pendiente: aprobar este documento.

## Qué es y por qué

Un calendario de adviento de películas navideñas en una página nueva,
`/navidad`. Una película por día, del 1 al 25 de diciembre, **la misma para
todos**, elegida a mano por el usuario. Cada persona abre las casillas con el
dedo: abrirla es el gesto, con una animación que da gusto, y la casilla abierta
lleva a la ficha de la película (`/explorar/<id>`), con dónde verla y sus
parecidas.

Es el primer apartado de Navidad de Umber, la segunda especialidad prevista
tras el otoño (`src/lib/types.ts`: «Navidad, después»). Su sitio en la portada
y la cabecera dura lo que el calendario: del 1 al 25 de diciembre.

**Corre prisa**: el adviento empezó hoy, 1 de diciembre. Cada día sin publicar
es una casilla que la gente se pierde (aunque podrá abrirla después).

**La mayoría lo verá en el teléfono.** Todo se diseña primero para 390 px de
ancho y para el dedo.

## Objetivos

- Que abrir la casilla de hoy sea un momento: animación cuidada, rápida y fluida
  en un móvil normal
- Que lleve a ver la película: la casilla abierta es un enlace a su ficha
- Que dé motivo para volver cada día
- Que cualquiera pueda usarlo, sin cuenta

## Fuera de alcance

- Calendario personalizado por persona
- Guardar en la cuenta lo abierto o sincronizarlo entre dispositivos
- Una especialidad de Navidad en el chat (`?especialidad=navidad`), una
  puntuación navideña del corpus o un orden «navideño» en `/explorar`
- Series, compartir el calendario, rachas o premios
- Rediseñar el resto de la web

## Lo que no puede pasar

- Que se pueda ver la película de un día que aún no ha llegado (en el HTML, en
  una respuesta de red o en el código)
- Que el calendario vaya a tirones en un móvil, o que cargue una librería de
  animación
- Que rompa la CSP, el modo claro u oscuro del resto de la web o la regla de
  «Lo que NO hacer» de `CLAUDE.md` (IDs de TMDB en el código)
- Que la portada o la cabecera sigan hablando de Navidad en febrero

## Enfoques considerados

Dónde se recuerda qué casillas ha abierto cada persona:

- **A. En el navegador (`localStorage`), como las partidas de los juegos.**
  Sin cuenta y sin tocar la base de datos. Al cambiar de dispositivo las
  casillas salen cerradas, pero se pueden volver a abrir: no se pierde nada.
  **Elegido por el usuario.**
- B. En la cuenta (Supabase). Lo recuerda en todos los dispositivos, pero exige
  registrarse y una tabla nueva. Descartado: lo que importa es abrir la puerta,
  no llevar la cuenta, y así llega a más gente.

Cómo se abre una casilla (prototipos a tamaño de móvil): A, una puerta sobre su
bisagra con estrellas; **B, dos contraventanas con luz y nieve (elegido)**; C,
rascar como un boleto (la más lenta).

## Lo decidido

### La lista

Las 25 películas, en este orden, todas ya en el corpus (`type = 'movie'`,
comprobado por `title_en` y año; cada una sale una sola vez):

| Día | `title_en` | Año |
|---|---|---|
| 1 | Home Alone | 1990 |
| 2 | Love Actually | 2003 |
| 3 | Klaus | 2019 |
| 4 | How the Grinch Stole Christmas | 2000 |
| 5 | Die Hard | 1988 |
| 6 | Elf | 2003 |
| 7 | The Nightmare Before Christmas | 1993 |
| 8 | The Holiday | 2006 |
| 9 | The Santa Clause | 1994 |
| 10 | The Polar Express | 2004 |
| 11 | Gremlins | 1984 |
| 12 | The Christmas Chronicles | 2018 |
| 13 | Home Alone 2: Lost in New York | 1992 |
| 14 | A Christmas Carol | 2009 |
| 15 | Jingle All the Way | 1996 |
| 16 | The Grinch | 2018 |
| 17 | Edward Scissorhands | 1990 |
| 18 | Arthur Christmas | 2011 |
| 19 | National Lampoon's Christmas Vacation | 1989 |
| 20 | The Muppet Christmas Carol | 1992 |
| 21 | The Family Man | 2000 |
| 22 | Scrooged | 1988 |
| 23 | Little Women | **2019** (no la de 1994) |
| 24 | Miracle on 34th Street | 1994 |
| 25 | Harry Potter and the Philosopher's Stone | 2001 |

*Eduardo Manostijeras* y *Harry Potter* se quedan, aunque TMDB no las marque
como navideñas.

### Las fechas

- El día es el de Madrid: `gameDay()` de `src/lib/games.ts`, como los juegos
- **El calendario vive del 1 al 25 de diciembre, ambos incluidos.** La casilla
  N se puede abrir desde el N de diciembre; el 25, todas
- **Del 26 de diciembre al 30 de noviembre** (decisión del usuario): todas
  cerradas y la página dice que vuelve el 1 de diciembre del año que toque
  («Volvemos el 1 de diciembre de 2027»). El año se calcula: el diciembre
  siguiente a la fecha de Madrid. Las casillas no se pueden abrir ni se manda
  ninguna película
- **Cada diciembre vuelve a empezar**, con la misma lista mientras no se cambie.
  Lo abierto se guarda por año, así que el 1 de diciembre siguiente todas salen
  cerradas
- La portada y la cabecera muestran Navidad del 1 al 25 de diciembre, ambos
  incluidos (decisión del diseñador: después ya no hay nada que abrir)
- `/navidad` está en el sitemap todo el año

### Abrir una casilla (prototipo B)

- **Primer toque** en una casilla que ya se puede abrir: dos hojas (la mitad
  izquierda y la derecha de la cara, con el número partido entre ellas) giran
  hacia fuera sobre sus bordes (`rotateY` ±118°, 0,85 s,
  `cubic-bezier(.2,.8,.2,1.05)`), con perspectiva. A la vez, un golpe de luz
  cálida (degradado radial dorado que crece y se apaga en 0,9 s) y unos 14
  copos de nieve que caen desde arriba (1,3 s, con retrasos al azar de hasta
  0,35 s). Detrás, el cartel, que se asienta (escala 1,12 → 1 en 1,2 s), y
  abajo su título con «Ver ficha →», que aparecen a los 0,5 s
- **Las hojas se desvanecen** al acabar de abrirse: `opacity` 0 en **0,9 s**,
  empezando a los 0,5 s. Queda solo el cartel
- Vibración corta (`navigator.vibrate(12)`) donde exista
- **Toque en una casilla abierta**: va a la ficha
- **Una casilla ya abierta** (recordada en el navegador) sale abierta al
  cargar, sin animación
- **Una casilla que aún no toca**: algo apagada (menos saturación y brillo). Al
  tocarla se sacude (0,45 s) y dice «Se abre el N de diciembre»
- `prefers-reduced-motion`: se abre sin animación, directamente en el estado
  final
- El prototipo aprobado está en
  `.superpowers/brainstorm/1131-1796156714/content/apertura-v4.html`
  (teléfono B): es la referencia de tiempos y curvas

### Lo que se recuerda

`localStorage`, con una clave propia (p. ej. `umber:advent:v1`), los días
abiertos de este año. Lecturas y escrituras en `try/catch`: sin almacenamiento,
el calendario funciona igual pero no recuerda. Se añade a la tabla de
`src/pages/cookies.astro`, como `umber:games:v1`.

### El aspecto

Los colores de la referencia del usuario, solo en el calendario y el apartado
de Navidad, **iguales en modo claro y oscuro** (como la pantalla, `.screen`):

```
Abeto (fondo):   #0F3B2E
Rojo:            #B8232F
Verde:           #2F7D52
Azul marino:     #1E3A6E
Mostaza:         #E0A92E
Crema:           #F4EAD5
Tinta (huecos):  #0F2A20
```

- Casillas de colores sobre la tinta, con una costura punteada por dentro, y el
  marco de bastón de caramelo (rayas rojas y crema a 45°)
- Número de cada color: crema sobre rojo y verde, mostaza sobre marino, tinta
  sobre mostaza, rojo sobre crema. Contraste AA para el número
- Números en Newsreader 600 (la serif de Umber; no se carga otra fuente).
  Textos en Libre Franklin, como el resto
- **Mosaico de casillas de varios tamaños** (grandes, altas, anchas, normales),
  sin huecos y sin dos del mismo color juntas. El 24 y el 25 destacan
- **Móvil**: 4 columnas, unas 9–10 filas, a lo ancho de la pantalla con el
  margen de 16 px. **Escritorio**: el texto a un lado y el mosaico, más ancho,
  al otro
- La referencia es la web de otra empresa: se toman los colores y la idea del
  mosaico, no su distribución, textos ni marca

### La página `/navidad`

- Arriba, el rótulo, el titular («Calendario de adviento») y una línea («Una
  película cada día, hasta Navidad»); debajo, el calendario
- El servidor manda solo las películas de los días que ya se pueden abrir:
  título, año, cartel e id del corpus. De las demás, solo el número
- Una casilla que se puede abrir es un enlace a su ficha: **sin JavaScript va
  directa a la ficha**. Con JavaScript, el primer toque (si no estaba abierta)
  se intercepta y la abre
- Accesible: nombre de cada casilla («Día 3: abrir», «Día 3: Klaus, ver
  ficha», «Día 9: se abre el 9 de diciembre»); el foco se ve; tras abrir, el
  foco sigue en la casilla
- En el sitemap

### Portada y cabecera

- **Portada**, del 1 al 25 de diciembre: un apartado de Navidad con la
  etiqueta «Nuevo», con los colores del calendario y la casilla de hoy a la
  vista (cerrada, con su número), que lleva a `/navidad`. Va **en lugar del de
  otoño**; fuera de esas fechas vuelve el de otoño
- **Cabecera**: un enlace «Navidad» en `links` de `SiteHeader.astro`, del 1 al
  25 de diciembre

## Restricciones del proyecto

- **CSP**: nada de atributos `style` en el marcado ni URIs `data:` en el CSS.
  Lo dinámico (posición de los copos) desde JavaScript con `element.style`. Los
  carteles, de `image.tmdb.org` (ya permitido), con el tamaño de
  `TMDB_POSTER_SIZE`/`srcset` según `CLAUDE.md`
- **Sin IDs de TMDB en el código**: la lista va por `title_en` y año, y el
  servidor busca en `content`. Si alguna no aparece, la casilla no se rompe:
  sale sin película y queda un aviso en el log
- JavaScript del navegador en `src/scripts/`, sin framework; lógica pura que
  compartan servidor y navegador, en un módulo de `src/lib/` sin servidor
- Colores nuevos en `global.css` como tokens (`--color-navidad-*`), iguales en
  los dos modos
- Prueba con Vitest de la lógica pura: qué días se pueden abrir según la fecha
  (el 30 de noviembre, el 1, el 24 a las 23:59 de Madrid, el 25, el 26, en
  marzo) y el año del «Volvemos el 1 de diciembre de…»
- Al acabar: `CLAUDE.md` (estructura, y la sección de estética si hace falta) y
  `docs/`, como pide el proyecto

## Lo que se deja al que lo construya

- El mosaico exacto de 25 casillas en móvil y en escritorio, con las reglas de
  arriba
- Si la lista vive en un módulo de TypeScript o en una tabla; el texto de
  arriba en `/navidad`; el diseño concreto del apartado de la portada
- Cómo se ve una casilla del 24 o el 25 abierta (son más grandes: el cartel
  puede llevar más texto)
