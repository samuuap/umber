import { describe, expect, test } from 'vitest';

import {
  ADVENT_COLORS,
  ADVENT_FILMS,
  adventEntriesToShow,
  adventState,
  madridNow,
  matchAdventFilms,
} from '@/lib/advent-rules';

describe('adventState', () => {
  test.each([
    ['2026-11-30', 20, { kind: 'closed', reopensYear: 2026 }],
    ['2026-12-01', 9, { kind: 'open', year: 2026, day: 1, openUpTo: 0 }],
    ['2026-12-01', 17, { kind: 'open', year: 2026, day: 1, openUpTo: 1 }],
    ['2026-12-02', 16, { kind: 'open', year: 2026, day: 2, openUpTo: 1 }],
    ['2026-12-02', 17, { kind: 'open', year: 2026, day: 2, openUpTo: 2 }],
    ['2026-12-24', 23, { kind: 'open', year: 2026, day: 24, openUpTo: 24 }],
    ['2026-12-25', 10, { kind: 'open', year: 2026, day: 25, openUpTo: 24 }],
    ['2026-12-25', 18, { kind: 'open', year: 2026, day: 25, openUpTo: 25 }],
    ['2026-12-26', 0, { kind: 'closed', reopensYear: 2027 }],
    ['2027-01-06', 12, { kind: 'closed', reopensYear: 2027 }],
    ['2027-03-10', 12, { kind: 'closed', reopensYear: 2027 }],
  ])('%s a las %i', (day, hour, expected) => {
    expect(adventState(day, hour)).toEqual(expected);
  });
});

describe('madridNow', () => {
  // En diciembre, Madrid va una hora por delante de UTC.
  test('16:59 en Madrid', () => {
    expect(madridNow(new Date('2026-12-02T15:59:00Z'))).toEqual({ day: '2026-12-02', hour: 16 });
  });

  test('17:00 en Madrid', () => {
    expect(madridNow(new Date('2026-12-02T16:00:00Z'))).toEqual({ day: '2026-12-02', hour: 17 });
  });

  test('medianoche en Madrid, aún el día anterior en UTC', () => {
    expect(madridNow(new Date('2026-12-24T23:30:00Z'))).toEqual({ day: '2026-12-25', hour: 0 });
  });
});

describe('adventEntriesToShow', () => {
  test('cerrado, ninguna', () => {
    expect(adventEntriesToShow({ kind: 'closed', reopensYear: 2027 })).toEqual([]);
  });

  test('abierto, hasta hoy', () => {
    expect(adventEntriesToShow({ kind: 'open', year: 2026, day: 5, openUpTo: 5 }).map((entry) => entry.day)).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });
});

describe('ADVENT_FILMS', () => {
  test('25 días seguidos', () => {
    expect(ADVENT_FILMS.map((entry) => entry.day)).toEqual(Array.from({ length: 25 }, (_, index) => index + 1));
  });

  test('Mujercitas, la de 2019', () => {
    expect(ADVENT_FILMS[22]).toEqual({ day: 23, titleEn: 'Little Women', year: 2019 });
  });
});

describe('matchAdventFilms', () => {
  const entries = adventEntriesToShow({ kind: 'open', year: 2026, day: 3, openUpTo: 3 });
  const row = (id: string, title_en: string, year: number) => ({ id, title: title_en, title_en, year, poster_path: null });
  const cells = matchAdventFilms(entries, [row('a', 'Home Alone', 1990), row('c', 'Klaus', 2018)]);

  test('una celda por día', () => {
    expect(cells.map((cell) => cell.day)).toEqual(Array.from({ length: 25 }, (_, index) => index + 1));
  });

  test('con película si coinciden título y año', () => {
    expect(cells[0]).toEqual({ day: 1, openable: true, film: { id: 'a', title: 'Home Alone', year: 1990, poster_path: null } });
  });

  test('abrible sin película si falta, o es de otro año', () => {
    expect(cells[1]).toEqual({ day: 2, openable: true, film: null });
    expect(cells[2]).toEqual({ day: 3, openable: true, film: null });
  });

  test('los días que no han llegado, cerrados y sin nada', () => {
    expect(cells.slice(3).every((cell) => !cell.openable && cell.film === null)).toBe(true);
  });
});

describe('ADVENT_COLORS', () => {
  test('un color por día', () => {
    expect(ADVENT_COLORS).toHaveLength(25);
  });
});
