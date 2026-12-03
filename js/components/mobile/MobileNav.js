// Fixed-in-flow bottom tab bar for mobile. It is the last flex child of the
// app shell, so it stays at the bottom without `position: fixed`.
// Contract: v-model bound to the active tab ('fluxograma' | 'horas').
export const MobileNav = {
  props: { modelValue: { type: String, required: true } },
  emits: ['update:modelValue'],
  template: `
    <nav
      class="shrink-0 grid grid-cols-[1fr_1fr_1fr_auto] bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 safe-bottom"
      aria-label="Navegação principal"
    >
      <button
        type="button"
        @click="$emit('update:modelValue', 'fluxograma')"
        :aria-current="modelValue === 'fluxograma' ? 'page' : null"
        class="relative min-h-16 flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors"
        :class="modelValue === 'fluxograma' ? 'text-brand-800 dark:text-brand-300' : 'text-gray-500 active:text-gray-700 dark:text-slate-400 dark:active:text-slate-200'"
      >
        <span
          v-if="modelValue === 'fluxograma'"
          class="absolute top-0 h-1 w-12 rounded-b-full bg-brand-800 dark:bg-brand-400"
        ></span>
        <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="7" height="5" rx="1"/>
          <rect x="14" y="4" width="7" height="5" rx="1"/>
          <rect x="8.5" y="15" width="7" height="5" rx="1"/>
          <path d="M6.5 9v3h11V9M12 12v3"/>
        </svg>
        <span>Fluxograma</span>
      </button>
      <button
        type="button"
        @click="$emit('update:modelValue', 'disciplinas')"
        :aria-current="modelValue === 'disciplinas' ? 'page' : null"
        class="relative min-h-16 flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors"
        :class="modelValue === 'disciplinas' ? 'text-brand-800 dark:text-brand-300' : 'text-gray-500 active:text-gray-700 dark:text-slate-400 dark:active:text-slate-200'"
      >
        <span
          v-if="modelValue === 'disciplinas'"
          class="absolute top-0 h-1 w-12 rounded-b-full bg-brand-800 dark:bg-brand-400"
        ></span>
        <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 5a2 2 0 012-2h11v15H6a2 2 0 00-2 2V5z"/>
          <path d="M4 20a2 2 0 002 2h11v-4"/>
          <path d="M8 7h6M8 11h4"/>
        </svg>
        <span>Disciplinas</span>
      </button>
      <button
        type="button"
        @click="$emit('update:modelValue', 'horas')"
        :aria-current="modelValue === 'horas' ? 'page' : null"
        class="relative min-h-16 flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors"
        :class="modelValue === 'horas' ? 'text-brand-800 dark:text-brand-300' : 'text-gray-500 active:text-gray-700 dark:text-slate-400 dark:active:text-slate-200'"
      >
        <span
          v-if="modelValue === 'horas'"
          class="absolute top-0 h-1 w-12 rounded-b-full bg-brand-800 dark:bg-brand-400"
        ></span>
        <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 7v5l3 2"/>
        </svg>
        <span>Horas</span>
      </button>
      <a
        href="https://github.com/nettoluis/planejacc-ufcg"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Ver o repositório no GitHub"
        class="min-h-16 px-4 flex items-center justify-center border-l border-gray-100 dark:border-slate-800 text-gray-500 active:text-gray-800 dark:text-slate-400 dark:active:text-slate-200"
      >
        <svg class="h-6 w-6" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
        </svg>
      </a>
    </nav>
  `,
};
