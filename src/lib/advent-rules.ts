/**
 * El calendario de adviento: la lista y qué se puede abrir cada día. Puro, sin
 * servidor: lo usan la página, la portada y la cabecera.
 *
 * Del 1 al 25 de diciembre, la casilla N se abre el día N a las 17:00, a la
 * hora de la peli de la tarde. El resto del año, todo cerrado hasta el
 * diciembre siguiente, que vuelve a empezar con la misma lista. La hora es la de
 * Madrid, como en los juegos.
 */

export const ADVENT_DAYS = 25;
/** La hora de Madrid a la que se abre la casilla de cada día. */
export const ADVENT_OPENING_HOUR = 17;
/** El de los juegos (`GAME_TIME_ZONE`), repetido: este módulo no puede importar el servidor. */
const TIME_ZONE = 'Europe/Madrid';

export interface AdventEntry {
  readonly day: number;
  /** Con el año, lo que la encuentra en `content`: sin IDs de TMDB en el código. */
  readonly titleEn: string;
  readonly year: number;
}

/** La lista del usuario, en su orden: Nochebuena y Navidad al final. */
export const ADVENT_FILMS: readonly AdventEntry[] = [
  { day: 1, titleEn: 'Home Alone', year: 1990 },
  { day: 2, titleEn: 'Love Actually', year: 2003 },
  { day: 3, titleEn: 'Klaus', year: 2019 },
  { day: 4, titleEn: 'How the Grinch Stole Christmas', year: 2000 },
  { day: 5, titleEn: 'Die Hard', year: 1988 },
  { day: 6, titleEn: 'Elf', year: 2003 },
  { day: 7, titleEn: 'The Nightmare Before Christmas', year: 1993 },
  { day: 8, titleEn: 'The Holiday', year: 2006 },
  { day: 9, titleEn: 'The Santa Clause', year: 1994 },
  { day: 10, titleEn: 'The Polar Express', year: 2004 },
  { day: 11, titleEn: 'Gremlins', year: 1984 },
  { day: 12, titleEn: 'The Christmas Chronicles', year: 2018 },
  { day: 13, titleEn: 'Home Alone 2: Lost in New York', year: 1992 },
  { day: 14, titleEn: 'A Christmas Carol', year: 2009 },
  { day: 15, titleEn: 'Jingle All the Way', year: 1996 },
  { day: 16, titleEn: 'The Grinch', year: 2018 },
  { day: 17, titleEn: 'Edward Scissorhands', year: 1990 },
  { day: 18, titleEn: 'Arthur Christmas', year: 2011 },
  { day: 19, titleEn: "National Lampoon's Christmas Vacation", year: 1989 },
  { day: 20, titleEn: 'The Muppet Christmas Carol', year: 1992 },
  { day: 21, titleEn: 'The Family Man', year: 2000 },
  { day: 22, titleEn: 'Scrooged', year: 1988 },
  { day: 23, titleEn: 'Little Women', year: 2019 },
  { day: 24, titleEn: 'Miracle on 34th Street', year: 1994 },
  { day: 25, titleEn: "Harry Potter and the Philosopher's Stone", year: 2001 },
];

/**
 * Abierto del 1 al 25 de diciembre (`day`, el de Madrid); `openUpTo`, la última
 * casilla que ya se puede abrir: la de ayer antes de las 17:00 (0 el día 1).
 */
export type AdventState =
  | { readonly kind: 'open'; readonly year: number; readonly day: number; readonly openUpTo: number }
  | { readonly kind: 'closed'; readonly reopensYear: number };

/** `day` es el de Madrid, `YYYY-MM-DD`, y `hour` su hora (0–23). Se leen del texto, sin `Date`: nada de husos. */
export function adventState(day: string, hour: number): AdventState {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  if (month === 12 && date <= ADVENT_DAYS) {
    return { kind: 'open', year, day: date, openUpTo: hour >= ADVENT_OPENING_HOUR ? date : date - 1 };
  }
  return { kind: 'closed', reopensYear: month === 12 ? year + 1 : year };
}

// `en-CA` escribe las fechas como `2026-12-02`; `h23`, las horas de 0 a 23.
const MADRID_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const MADRID_HOUR = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: 'numeric', hourCycle: 'h23' });

/** El día y la hora de Madrid ahora, para `adventState`. */
export function madridNow(now: Date = new Date()): { day: string; hour: number } {
  return { day: MADRID_DAY.format(now), hour: Number(MADRID_HOUR.format(now)) };
}

/** Las que se pueden abrir hoy. Las demás no salen del servidor. */
export function adventEntriesToShow(state: AdventState): readonly AdventEntry[] {
  if (state.kind === 'closed') return [];
  return ADVENT_FILMS.filter((entry) => entry.day <= state.openUpTo);
}

export interface AdventFilm {
  readonly id: string;
  readonly title: string;
  readonly year: number | null;
  readonly poster_path: string | null;
}

export interface AdventCell {
  readonly day: number;
  /** Si ya se puede abrir. Sin película (no está en el corpus), se abre igual y sale vacía. */
  readonly openable: boolean;
  readonly film: AdventFilm | null;
}

/** Las 25 casillas, con la película de cada una que ya se puede abrir y está en `content`. */
export function matchAdventFilms(
  entries: readonly AdventEntry[],
  rows: readonly (AdventFilm & { readonly title_en: string | null })[],
): AdventCell[] {
  return ADVENT_FILMS.map(({ day }) => {
    const entry = entries.find((candidate) => candidate.day === day);
    if (entry === undefined) return { day, openable: false, film: null };
    const row = rows.find((candidate) => candidate.title_en === entry.titleEn && candidate.year === entry.year);
    return {
      day,
      openable: true,
      film: row === undefined ? null : { id: row.id, title: row.title, year: row.year, poster_path: row.poster_path },
    };
  });
}

export type AdventColor = 'rojo' | 'verde' | 'marino' | 'mostaza' | 'crema';

/** El color de cada día: repartidos para que no se toquen dos iguales ni en el móvil ni en el ordenador. */
export const ADVENT_COLORS: readonly AdventColor[] = [
  'rojo', 'verde', 'marino', 'mostaza', 'crema', 'rojo', 'mostaza', 'verde', 'crema', 'rojo',
  'marino', 'verde', 'mostaza', 'rojo', 'marino', 'crema', 'mostaza', 'verde', 'rojo', 'crema',
  'marino', 'marino', 'mostaza', 'marino', 'rojo',
];
