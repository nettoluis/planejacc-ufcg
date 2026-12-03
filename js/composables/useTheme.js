const { ref, nextTick } = Vue;

const STORAGE_KEY = 'planejacc-ufcg:theme';
const root = document.documentElement;

// Single shared state: the initial value comes from the class the inline
// script in index.html already applied before first paint.
const isDark = ref(root.classList.contains('dark'));

// The theme transition in flight, so a rapid second click doesn't strip the
// reveal class from the transition that replaced it.
let activeTransition = null;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function apply(dark) {
  isDark.value = dark;
  root.classList.toggle('dark', dark);
  try {
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
  } catch {
    // Storage unavailable — the theme just won't persist.
  }
}

// Toggles light/dark. With the View Transitions API the new theme is
// revealed as a circle growing from the click point; otherwise every color
// crossfades briefly. Pass the click event to anchor the circle.
async function toggleTheme(event) {
  const next = !isDark.value;

  if (prefersReducedMotion()) {
    apply(next);
    return;
  }

  if (!document.startViewTransition) {
    root.classList.add('theme-fade');
    apply(next);
    setTimeout(() => root.classList.remove('theme-fade'), 400);
    return;
  }

  const x = event?.clientX ?? window.innerWidth - 40;
  const y = event?.clientY ?? 40;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty('--theme-x', `${x}px`);
  root.style.setProperty('--theme-y', `${y}px`);
  root.style.setProperty('--theme-r', `${radius}px`);
  root.classList.add('theme-reveal');

  const transition = document.startViewTransition(async () => {
    apply(next);
    await nextTick();
  });
  activeTransition = transition;

  try {
    await transition.finished;
  } finally {
    if (activeTransition === transition) {
      root.classList.remove('theme-reveal');
      activeTransition = null;
    }
  }
}

export function useTheme() {
  return { isDark, toggleTheme };
}
