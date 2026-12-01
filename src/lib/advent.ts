/**
 * El calendario de adviento en el servidor: las películas de los días que ya
 * se pueden abrir, del corpus. Las de los días que no han llegado no se piden
 * ni salen de aquí.
 */
import {
  adventEntriesToShow,
  matchAdventFilms,
  type AdventCell,
  type AdventState,
} from '@/lib/advent-rules';
import { getSupabaseClient, unwrap } from '@/lib/supabase';

export async function loadAdvent(state: AdventState): Promise<AdventCell[]> {
  const entries = adventEntriesToShow(state);
  const rows =
    entries.length === 0
      ? []
      : unwrap(
          await getSupabaseClient()
            .from('content')
            .select('id, title, title_en, year, poster_path')
            .eq('type', 'movie')
            .in(
              'title_en',
              entries.map((entry) => entry.titleEn),
            ),
        );
  const cells = matchAdventFilms(entries, rows);
  for (const cell of cells) {
    if (cell.openable && cell.film === null) console.warn('[navidad] Sin película para el día', cell.day);
  }
  return cells;
}
