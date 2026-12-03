// One discipline on the mobile board. Purely presentational: every action is
// emitted and the board wires it to the store.
const ACCENT = {
  'Obrigatória': 'bg-tipo-obrigatoria dark:bg-brand-400',
  'Optativa': 'bg-tipo-optativa dark:bg-violet-400',
  'Complementar': 'bg-tipo-complementar',
  'TCC': 'bg-brand-500',
};

export const MobileCourseCard = {
  props: {
    course: { type: Object, required: true },
    canPrev: { type: Boolean, default: false },
    canNext: { type: Boolean, default: false },
  },
  emits: ['toggle', 'details', 'move', 'sheet'],
  setup(props) {
    const accentClass = Vue.computed(() => ACCENT[props.course.tipo] || 'bg-gray-400');
    const concluded = Vue.computed(() => props.course.status === 'Concluída');
    return { accentClass, concluded };
  },
  template: `
    <article
      class="flex bg-white dark:bg-slate-900 dark:shadow-black/30 rounded-2xl shadow-sm overflow-hidden"
      :class="concluded ? 'ring-1 ring-green-300 dark:ring-emerald-500/40' : ''"
    >
      <span class="w-1.5 shrink-0" :class="accentClass" aria-hidden="true"></span>

      <div class="flex-1 min-w-0 p-4 flex flex-col gap-3">
        <button
          type="button"
          @click="$emit('details')"
          class="text-left flex flex-col gap-1 min-w-0 rounded-lg"
        >
          <span class="font-semibold text-gray-900 dark:text-slate-100 leading-snug">{{ course.name }}</span>
          <span class="text-xs text-gray-500 dark:text-slate-400 tabular-nums">{{ course.id }} · {{ course.tipo }} · {{ course.cr }} cr</span>
          <span v-if="course.trilhas && course.trilhas.length" class="flex flex-wrap gap-1 pt-1">
            <span
              v-for="t in course.trilhas"
              :key="t"
              class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-purple-50 text-tipo-optativa dark:bg-violet-400/15 dark:text-violet-300"
            >{{ t }}</span>
          </span>
        </button>

        <button
          type="button"
          @click="$emit('toggle')"
          :aria-pressed="concluded ? 'true' : 'false'"
          class="w-full min-h-12 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors"
          :class="concluded ? 'bg-green-600 text-white active:bg-green-700 dark:bg-emerald-600 dark:active:bg-emerald-700' : 'bg-gray-100 text-gray-700 active:bg-gray-200 dark:bg-slate-800 dark:text-slate-200 dark:active:bg-slate-700'"
        >
          <svg v-if="concluded" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5"/>
          </svg>
          <span>{{ concluded ? 'Concluída' : 'Pendente' }}</span>
        </button>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="$emit('move', -1)"
            :disabled="!canPrev"
            aria-label="Mover para o período anterior"
            class="min-h-11 min-w-11 rounded-xl border border-gray-200 dark:border-slate-700 flex items-center justify-center text-brand-800 dark:text-brand-300 disabled:opacity-30 disabled:cursor-not-allowed active:bg-gray-100 dark:active:bg-slate-800"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15 5l-7 7 7 7z"/></svg>
          </button>
          <button
            type="button"
            @click="$emit('sheet')"
            class="flex-1 min-h-11 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-medium text-gray-700 dark:text-slate-200 active:bg-gray-100 dark:active:bg-slate-800"
          >Mover para…</button>
          <button
            type="button"
            @click="$emit('move', 1)"
            :disabled="!canNext"
            aria-label="Mover para o próximo período"
            class="min-h-11 min-w-11 rounded-xl border border-gray-200 dark:border-slate-700 flex items-center justify-center text-brand-800 dark:text-brand-300 disabled:opacity-30 disabled:cursor-not-allowed active:bg-gray-100 dark:active:bg-slate-800"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 5l7 7-7 7z"/></svg>
          </button>
        </div>
      </div>
    </article>
  `,
};
