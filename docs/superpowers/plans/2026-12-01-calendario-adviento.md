# Calendario de adviento Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Una página `/navidad` con un calendario de adviento de 25 películas, igual para todos, que cada persona abre con una animación de contraventanas, más su entrada en la portada y la cabecera del 1 al 25 de diciembre.

**Architecture:** La lista (título en inglés y año, sin IDs de TMDB) y las reglas de fechas viven en un módulo puro (`advent-rules.ts`), probado con Vitest. El servidor calcula el día de Madrid con `gameDay()`, busca en `content` solo las películas de los días ya abiertos y pinta el mosaico (`AdventCalendar.astro`); cada casilla abierta es un enlace a su ficha. El navegador (`src/scripts/advent.ts`) intercepta el primer toque, anima y recuerda lo abierto en `localStorage` por año.

**Tech Stack:** Astro SSR, Tailwind 4 (`global.css`), Supabase (cliente anon), Vitest, TypeScript estricto.

**Spec:** `docs/superpowers/specs/2026-12-01-calendario-adviento-design.md`. Referencia visual y de tiempos: `.superpowers/brainstorm/1131-1796156714/content/apertura-v4.html` (teléfono B).

## Global Constraints

- El día es el de Madrid: `gameDay()` de `src/lib/games.ts`
- Abierto del 1 al 25 de diciembre (casilla N desde el día N); del 26 de diciembre al 30 de noviembre, todo cerrado y «Volvemos el 1 de diciembre de <año>»
- Portada y cabecera: Navidad solo del 1 al 25 de diciembre; el resto del año, el apartado de otoño como hasta ahora
- El servidor no manda nada de una película cuyo día no ha llegado
- Colores fijos en los dos modos: abeto `#0F3B2E`, rojo `#B8232F`, verde `#2F7D52`, marino `#1E3A6E`, mostaza `#E0A92E`, crema `#F4EAD5`, tinta `#0F2A20`
- Números en Newsreader 600 (`font-serif`), textos en Libre Franklin. Ninguna fuente ni librería nueva
- CSP: ni atributos `style` en el marcado ni `data:` en el CSS; lo dinámico con `element.style` desde JavaScript
- Sin IDs de TMDB en el código. `localStorage` en `try/catch`
- Animación B: hojas `rotateY` ±118° en 0,85 s `cubic-bezier(.2,.8,.2,1.05)`; luz 0,9 s; ~14 copos en 1,3 s (retraso aleatorio ≤ 0,35 s); cartel escala 1,12 → 1 en 1,2 s; título y «Ver ficha →» a los 0,5 s; **hojas a `opacity: 0` en 0,9 s con 0,5 s de retraso**; `navigator.vibrate(12)`; sacudida de 0,45 s en las cerradas; nada de eso con `prefers-reduced-motion`
- Comentarios en español, código en inglés, imports con `@/`
- **Commits: los hace el usuario.** Al acabar cada tarea, dejar los cambios y seguir; no `git commit` ni `push`

## Review Focus

1. **Sin `localStorage`** (modo privado, cuota, JSON corrupto): el calendario se abre igual y no recuerda. → Tarea 3, paso de prueba manual con `localStorage` bloqueado y con basura en la clave.
2. **Una película de la lista no está en el corpus** (o cambia su `title_en`): la casilla sale vacía pero abrible sin romper la página, con `console.warn`. → Tarea 2, prueba de `matchAdventFilms`.
3. **Lo abierto el año pasado**: el 1 de diciembre siguiente todo sale cerrado. → Tarea 1 (`adventStorageYear`) y Tarea 3 (clave por año).
4. **Tocar otra vez durante la animación**: no navega hasta que la casilla está abierta del todo. → Tarea 3, prueba manual.
5. **Sin JavaScript**: una casilla abrible es un enlace que va a la ficha. → Tarea 2, prueba con JavaScript desactivado.

---

### Task 1: Reglas del calendario (puras)

**Files:**
- Create: `src/lib/advent-rules.ts`
- Test: `src/lib/advent-rules.test.ts`

**Interfaces:**
- Produces:
  - `ADVENT_DAYS = 25`
  - `ADVENT_FILMS: readonly AdventEntry[]` con `interface AdventEntry { readonly day: number; readonly titleEn: string; readonly year: number }`, las 25 de la tabla del spec, en orden (día 23: `Little Women`, 2019)
  - `type AdventState = { readonly kind: 'open'; readonly year: number; readonly openUpTo: number } | { readonly kind: 'closed'; readonly reopensYear: number }`
  - `adventState(day: string): AdventState` — `day` es `YYYY-MM-DD` (el de `gameDay()`)
  - `adventEntriesToShow(state: AdventState): readonly AdventEntry[]` — las de los días `≤ openUpTo`; ninguna si está cerrado

- [ ] **Step 1: Write the failing tests**

```ts
describe('adventState', () => {
  it.each([
    ['2026-11-30', { kind: 'closed', reopensYear: 2026 }],
    ['2026-12-01', { kind: 'open', year: 2026, openUpTo: 1 }],
    ['2026-12-24', { kind: 'open', year: 2026, openUpTo: 24 }],
    ['2026-12-25', { kind: 'open', year: 2026, openUpTo: 25 }],
    ['2026-12-26', { kind: 'closed', reopensYear: 2027 }],
    ['2027-01-06', { kind: 'closed', reopensYear: 2027 }],
    ['2027-03-10', { kind: 'closed', reopensYear: 2027 }],
  ])('%s', (day, expected) => expect(adventState(day)).toEqual(expected));
});

describe('adventEntriesToShow', () => {
  it('nada cerrado', () => expect(adventEntriesToShow({ kind: 'closed', reopensYear: 2027 })).toEqual([]));
  it('hasta hoy', () => expect(adventEntriesToShow({ kind: 'open', year: 2026, openUpTo: 5 }).map((e) => e.day)).toEqual([1, 2, 3, 4, 5]));
});

describe('ADVENT_FILMS', () => {
  it('25 días seguidos', () => expect(ADVENT_FILMS.map((e) => e.day)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1)));
  it('Mujercitas de 2019', () => expect(ADVENT_FILMS[22]).toEqual({ day: 23, titleEn: 'Little Women', year: 2019 }));
});
```

- [ ] **Step 2: Run** `npx vitest run src/lib/advent-rules.test.ts` — Expected: FAIL (módulo no existe)

- [ ] **Step 3: Implement** `src/lib/advent-rules.ts`. Sin imports de servidor (lo puede usar el navegador). Mes y día salen del texto de `day`, sin `Date` (evita husos)

- [ ] **Step 4: Run** `npx vitest run src/lib/advent-rules.test.ts` — Expected: PASS

### Task 2: Datos del servidor, el mosaico y `/navidad`

**Files:**
- Create: `src/lib/advent.ts`, `src/components/AdventCalendar.astro`, `src/pages/navidad.astro`
- Modify: `src/styles/global.css` (tokens `--color-navidad-*` en `@theme`, solo ahí; clases del calendario), `src/pages/sitemap.xml.ts:13` (añadir `'/navidad'` a `STATIC_PATHS`)
- Test: `src/lib/advent-rules.test.ts` (el emparejado, puro)

**Interfaces:**
- Consumes: `adventState`, `adventEntriesToShow`, `AdventEntry`, `AdventState` (Tarea 1); `gameDay()` (`src/lib/games.ts`); `getSupabaseClient`, `unwrap` (`src/lib/supabase.ts`); `posterUrl` (`src/lib/tmdb.ts`); `EXPLORE_PATH`
- Produces:
  - En `advent-rules.ts`: `interface AdventFilm { readonly id: string; readonly title: string; readonly year: number | null; readonly poster_path: string | null }`, `interface AdventCell { readonly day: number; readonly film: AdventFilm | null; readonly openable: boolean }` y `matchAdventFilms(entries: readonly AdventEntry[], rows: readonly (AdventFilm & { readonly title_en: string | null })[]): AdventCell[]` — 25 celdas; `openable` si `day` está en `entries`; `film` solo si además hay fila con ese `title_en` y año
  - En `advent.ts`: `loadAdvent(state: AdventState): Promise<AdventCell[]>` — una consulta a `content` (`type = 'movie'`, `title_en in (…)` de las entradas a mostrar); sin consulta si no hay ninguna; `console.warn('[navidad] Sin película:', …)` por cada abrible sin `film`
  - `AdventCalendar.astro` con props `{ cells: readonly AdventCell[]; year: number }`: el marco y el mosaico. Cada celda lleva `data-advent-day`; la abrible, `<a href={`${EXPLORE_PATH}/${film.id}`}>` con el cartel (`w342`/`w185` con `srcset`), título y «Ver ficha →» detrás de las dos hojas; la cerrada, `<button>` con `aria-disabled="true"` y el texto «Se abre el N de diciembre». El contenedor lleva `data-advent-year={year}`

- [ ] **Step 1: Write the failing test** de `matchAdventFilms`: con `entries` de los días 1–3 y filas solo para el 1 y el 3 (el 3 con otro año), devuelve 25 celdas; la 1 con `film`, la 2 y la 3 `openable` sin `film`, de la 4 a la 25 `openable: false` y `film: null`

- [ ] **Step 2: Run** `npx vitest run src/lib/advent-rules.test.ts` — Expected: FAIL

- [ ] **Step 3: Implement** `matchAdventFilms` y `loadAdvent`

- [ ] **Step 4: Run** la prueba — Expected: PASS

- [ ] **Step 5: Implement** los tokens, el mosaico y la página.
  - Mosaico con `grid-template-areas`: móvil 4 columnas (filas de ~74 px a 390 px), desde `lg` más columnas; sin huecos, sin dos colores iguales juntos, el 24 y el 25 grandes. Colores y costura como el prototipo
  - `navidad.astro`: `Layout` con título «Calendario de adviento | Umber» y descripción; rótulo «Navidad en Umber», titular «Calendario de adviento», línea «Una película cada día, hasta Navidad»; con `kind: 'closed'`, en su lugar «Volvemos el 1 de diciembre de {reopensYear}» y el calendario cerrado. Fondo abeto también en modo claro. En escritorio, texto a un lado y mosaico al otro
  - Sin animación todavía: con JavaScript desactivado, tocar una abrible va a la ficha

- [ ] **Step 6: Verify** `npm run typecheck` y `npm test` sin errores; `npm run dev`, `/navidad` a 390 px y a 1280 px (Playwright): 25 casillas, sin huecos ni scroll horizontal; en el HTML no aparece el título de ningún día posterior a hoy (`curl -s localhost:4321/navidad | grep -c "Gremlins"` → 0 antes del 11)

### Task 3: Abrir con la animación y recordar

**Files:**
- Create: `src/scripts/advent.ts`
- Modify: `src/components/AdventCalendar.astro` (importar el script), `src/styles/global.css` (las animaciones), `src/pages/cookies.astro:55-59` (fila de `umber:advent:v1`)

**Interfaces:**
- Consumes: el marcado de la Tarea 2 (`data-advent-year`, `data-advent-day`, `<a>` / `<button aria-disabled>`)
- Produces: clave `umber:advent:v1` con forma `Record<string /* año */, number[] /* días abiertos */>`

- [ ] **Step 1: Implement** `src/scripts/advent.ts`:
  - Al cargar, las de este año ya abiertas reciben `.is-open` sin animación
  - Primer toque en una abrible sin abrir: `preventDefault`, `.is-opening` → animación B → `.is-open` al acabar (1 s), guardar el día. Toques durante `.is-opening`: `preventDefault` y nada más. Con `.is-open`, el enlace navega
  - Toque en una cerrada: reiniciar la sacudida (`.is-nope`) y enseñar su aviso
  - Copos y luz creados desde JavaScript (`element.style` para posición y `--dx`/`--dy`)
  - `prefers-reduced-motion`: pasar directo a `.is-open`
  - `aria-label`: «Día N: abrir» → «Día N: {título}, ver ficha» al abrir; el foco se queda en la casilla

- [ ] **Step 2: Implement** las animaciones en `global.css` con los valores de «Global Constraints», bajo `@media (prefers-reduced-motion: no-preference)` donde haga falta

- [ ] **Step 3: Implement** la fila de `cookies.astro`: «`umber:advent:v1` (almacenamiento local, no es una cookie)» · «Las casillas del calendario de adviento que has abierto» · «Hasta que borres los datos del sitio»

- [ ] **Step 4: Verify** con Playwright a 390 px: abrir el 1 (hojas, luz, nieve, se desvanecen, cartel); segundo toque → ficha; recargar → el 1 sigue abierto sin animación; doble toque rápido → no navega a mitad; una cerrada se sacude; con `localStorage` lanzando error (`page.addInitScript` que lo sustituya) y con `'{'` en la clave, abre igual y sin errores en consola; con `reducedMotion: 'reduce'`, se abre sin animación

- [ ] **Step 5: Verify** `npm run build && npm run preview` y abrir `/navidad`: sin errores de CSP en consola

### Task 4: Portada y cabecera en diciembre, y documentación

**Files:**
- Modify: `src/pages/index.astro` (alrededor del apartado de otoño, ~374-433), `src/components/SiteHeader.astro:24-37`, `.claude/CLAUDE.md`, `docs/README.md`
- Create: `docs/fase-10-navidad.md`

**Interfaces:**
- Consumes: `adventState`, `gameDay()`, los tokens y clases de la Tarea 2 (la casilla de hoy, cerrada, con su número)

- [ ] **Step 1: Implement** la cabecera: `{ href: '/navidad', label: 'Navidad' }` tras «Juegos», solo con `adventState(gameDay()).kind === 'open'`

- [ ] **Step 2: Implement** la portada: con `kind: 'open'`, un apartado de Navidad en lugar del de otoño (`pickAutumn` no se pide): fondo abeto, rótulo con «Nuevo» como el de otoño, titular, una línea, botón «Abrir la casilla de hoy →» a `/navidad`, y la casilla del día `openUpTo` cerrada a la vista, con su número. Con `kind: 'closed'`, la portada queda como está

- [ ] **Step 3: Verify** `npm run typecheck`, `npm test`; en `npm run dev`, portada y cabecera hoy (diciembre) con Navidad. Comprobar el caso cerrado cambiando a mano, en local y sin guardar, el día que se pasa a `adventState` por `'2026-12-26'`: vuelve el otoño y desaparece el enlace

- [ ] **Step 4: Docs**: `CLAUDE.md` (estructura: `navidad.astro`, `AdventCalendar.astro`, `advent.ts`, `advent-rules.ts`, `scripts/advent.ts`; los colores de Navidad en «Estética»); `docs/fase-10-navidad.md` con lo hecho, las decisiones y su motivo; fila en `docs/README.md`
