// Fixed-in-flow bottom tab bar for mobile. It is the last flex child of the
// app shell, so it stays at the bottom without `position: fixed`.
// Contract: v-model bound to the active tab ('fluxograma' | 'horas').
export const MobileNav = {
  props: { modelValue: { type: String, required: true } },
  emits: ['update:modelValue'],
  template: `
    <nav
      class="shrink-0 grid grid-cols-2 bg-white border-t border-gray-200 safe-bottom"
      aria-label="Navegação principal"
    >
      <button
        type="button"
        @click="$emit('update:modelValue', 'fluxograma')"
        :aria-current="modelValue === 'fluxograma' ? 'page' : null"
        class="relative min-h-16 flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors"
        :class="modelValue === 'fluxograma' ? 'text-brand-800' : 'text-gray-500 active:text-gray-700'"
      >
        <span
          v-if="modelValue === 'fluxograma'"
          class="absolute top-0 h-1 w-12 rounded-b-full bg-brand-800"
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
        @click="$emit('update:modelValue', 'horas')"
        :aria-current="modelValue === 'horas' ? 'page' : null"
        class="relative min-h-16 flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors"
        :class="modelValue === 'horas' ? 'text-brand-800' : 'text-gray-500 active:text-gray-700'"
      >
        <span
          v-if="modelValue === 'horas'"
          class="absolute top-0 h-1 w-12 rounded-b-full bg-brand-800"
        ></span>
        <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 7v5l3 2"/>
        </svg>
        <span>Horas Compl.</span>
      </button>
    </nav>
  `,
};
