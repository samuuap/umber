/**
 * El calendario de adviento en el navegador: el primer toque abre la casilla
 * (dos hojas hacia fuera, luz y nieve) y el siguiente lleva a la ficha.
 *
 * Lo abierto se recuerda en `localStorage`, por año: no hace falta cuenta y no
 * dice nada de nadie. Sin almacenamiento (modo privado de algunos), se abre
 * igual y no se recuerda. Sin JavaScript, cada casilla abrible es un enlace.
 */

const STORAGE_KEY = 'umber:advent:v1';
/** Lo que tardan las hojas en girar: hasta entonces, tocar no lleva a la ficha. */
const OPEN_MS = 1000;
const SNOWFLAKES = 14;

type Store = Record<string, number[]>;

function readStore(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw === null ? {} : JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? (parsed as Store) : {};
  } catch {
    return {};
  }
}

function openedDays(year: string): Set<number> {
  const days = readStore()[year];
  return new Set(Array.isArray(days) ? days.filter((day) => typeof day === 'number') : []);
}

function rememberOpened(year: string, day: number): void {
  try {
    const store = readStore();
    store[year] = [...openedDays(year), day];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Sin espacio o sin permiso: abierta igual, solo que no se recuerda.
  }
}

function markOpen(cell: HTMLElement): void {
  cell.classList.remove('is-opening');
  cell.classList.add('is-open');
  const title = cell.dataset.adventTitle;
  if (title !== undefined) cell.setAttribute('aria-label', `Día ${cell.dataset.adventDay ?? ''}: ${title}, ver ficha`);
}

function celebrate(cell: HTMLElement): void {
  const flash = document.createElement('span');
  flash.className = 'advent-flash';
  flash.setAttribute('aria-hidden', 'true');
  cell.append(flash);
  for (let index = 0; index < SNOWFLAKES; index++) {
    const flake = document.createElement('span');
    flake.className = 'advent-snow';
    flake.setAttribute('aria-hidden', 'true');
    flake.style.left = `${String(Math.random() * cell.clientWidth)}px`;
    flake.style.setProperty('--dx', `${String(-20 + 40 * Math.random())}px`);
    flake.style.setProperty('--dy', `${String(cell.clientHeight * (0.6 + 0.8 * Math.random()))}px`);
    flake.style.animationDelay = `${String(Math.random() * 0.35)}s`;
    cell.append(flake);
  }
  window.setTimeout(() => {
    cell.querySelectorAll('.advent-flash, .advent-snow').forEach((element) => {
      element.remove();
    });
  }, 1800);
}

function open(cell: HTMLElement, year: string, day: number): void {
  rememberOpened(year, day);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    markOpen(cell);
    return;
  }
  navigator.vibrate?.(12);
  cell.classList.add('is-opening');
  celebrate(cell);
  // Leer el tamaño fija las hojas cerradas: así la transición arranca ya, sin esperar un fotograma.
  void cell.offsetWidth;
  cell.classList.add('is-open');
  window.setTimeout(() => {
    markOpen(cell);
  }, OPEN_MS);
}

function shake(cell: HTMLElement): void {
  cell.classList.remove('is-nope');
  void cell.offsetWidth;
  cell.classList.add('is-nope');
  window.setTimeout(() => {
    cell.classList.remove('is-nope');
  }, 1600);
}

function init(root: HTMLElement): void {
  const year = root.dataset.adventYear ?? '';
  const opened = openedDays(year);

  root.querySelectorAll<HTMLElement>('[data-advent-day]').forEach((cell) => {
    const day = Number(cell.dataset.adventDay);
    if (!cell.classList.contains('is-locked') && opened.has(day)) {
      // Ya abierta otro día: sin transición (`is-restored`), como estaba.
      cell.classList.add('is-restored');
      markOpen(cell);
    }

    cell.addEventListener('click', (event) => {
      if (cell.classList.contains('is-locked')) {
        event.preventDefault();
        shake(cell);
        return;
      }
      // Abierta del todo: el enlace lleva a la ficha.
      if (cell.classList.contains('is-open') && !cell.classList.contains('is-opening')) return;
      event.preventDefault();
      if (!cell.classList.contains('is-opening')) open(cell, year, day);
    });
  });
}

/** Nieve, copos y alguna estrella cayendo sin parar, detrás del calendario. Menos en el móvil. */
function snowfall(root: HTMLElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const count = window.matchMedia('(min-width: 64rem)').matches ? 56 : 30;
  // Lo que cae recorre la sala entera, también si cambia de alto.
  const setFall = (): void => {
    root.style.setProperty('--fall', `${String(root.clientHeight + 64)}px`);
  };
  setFall();
  new ResizeObserver(setFall).observe(root);

  for (let index = 0; index < count; index++) {
    const particle = document.createElement('span');
    const kind = index % 10 === 0 ? 'star' : index % 4 === 0 ? 'flake' : 'dot';
    particle.className = `advent-particle advent-particle-${kind}`;
    if (kind === 'dot') {
      const size = 4 + Math.random() * 6;
      particle.style.width = `${String(size)}px`;
      particle.style.height = `${String(size)}px`;
    } else {
      particle.textContent = kind === 'star' ? '✦' : '❄';
      particle.style.fontSize = `${String(kind === 'star' ? 12 + Math.random() * 10 : 16 + Math.random() * 14)}px`;
    }
    const duration = 10 + Math.random() * 10;
    particle.style.left = `${String(Math.random() * 100)}%`;
    particle.style.opacity = String(0.6 + Math.random() * 0.4);
    particle.style.setProperty('--sway', `${String(-30 + Math.random() * 60)}px`);
    particle.style.animationDuration = `${String(duration)}s`;
    // Ya repartidas al cargar, no todas saliendo de arriba a la vez.
    particle.style.animationDelay = `${String(-Math.random() * duration)}s`;
    root.append(particle);
  }
}

document.querySelectorAll<HTMLElement>('[data-advent-year]').forEach(init);
document.querySelectorAll<HTMLElement>('[data-advent-snowfall]').forEach(snowfall);
