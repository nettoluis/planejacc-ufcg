// Bottom sheet listing every period as a destination for one course. Invalid
// destinations are shown dimmed with their first validation error.
const { inject, computed } = Vue;

const columnLabel = (store, sem) =>
  sem === store.repoColumn ? 'Optativas (Repositório)' : `${sem}º Período`;

export const MoveSheet = {
  props: {
    open: { type: Boolean, default: false },
    course: { type: Object, default: null },
  },
  emits: ['close', 'moved'],
  setup(props, { emit }) {
    const store = inject('courseStore');

    const rows = computed(() => {
      const course = props.course;
      if (!course) return [];
      const current = store.columnOf(course);
      return store.columns.value.map((sem) => {
        const isCurrent = sem === current;
        const errors = isCurrent ? [] : store.checkMove(course, sem);
        return {
          sem,
          label: columnLabel(store, sem),
          isCurrent,
          error: errors[0] || '',
          disabled: isCurrent || errors.length > 0,
        };
      });
    });

    const choose = (row) => {
      if (row.disabled || !props.course) return;
      if (store.moveCourse(props.course, row.sem)) emit('moved', row.sem);
    };

    return { rows, choose, close: () => emit('close') };
  },
  template: `
    <div>
      <transition
        enter-active-class="transition-opacity duration-200"
        enter-from-class="opacity-0"
        leave-active-class="transition-opacity duration-150"
        leave-to-class="opacity-0"
      >
        <div v-if="open" class="fixed inset-0 z-40 bg-brand-950/50" @click="close"></div>
      </transition>

      <transition
        enter-active-class="transition-transform duration-200 ease-out"
        enter-from-class="translate-y-full"
        leave-active-class="transition-transform duration-150 ease-in"
        leave-to-class="translate-y-full"
      >
        <div
          v-if="open && course"
          class="fixed inset-x-0 bottom-0 z-50 flex flex-col max-h-[80vh] bg-white rounded-t-3xl shadow-2xl safe-bottom"
          role="dialog"
          aria-modal="true"
          aria-labelledby="move-sheet-title"
        >
          <div class="flex justify-center pt-2">
            <span class="h-1.5 w-10 rounded-full bg-gray-300" aria-hidden="true"></span>
          </div>

          <div class="px-5 pt-3 pb-2">
            <h2 id="move-sheet-title" class="text-lg font-bold text-brand-950 leading-snug">Mover disciplina</h2>
            <p class="text-sm text-gray-600 truncate">{{ course.name }}</p>
          </div>

          <ul class="flex-1 overflow-y-auto px-4 pb-2 flex flex-col gap-2">
            <li v-for="row in rows" :key="row.sem">
              <button
                type="button"
                @click="choose(row)"
                :disabled="row.disabled"
                :title="row.error || undefined"
                class="w-full min-h-14 flex flex-col items-start justify-center gap-0.5 text-left rounded-xl border px-4 py-3 transition-colors"
                :class="row.isCurrent
                  ? 'border-brand-800 bg-brand-50 text-brand-950'
                  : row.disabled
                    ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                    : 'border-gray-300 bg-white text-gray-900 active:bg-brand-50'"
              >
                <span class="flex w-full items-center justify-between gap-2 font-semibold">
                  <span>{{ row.label }}</span>
                  <span v-if="row.isCurrent" class="text-xs font-semibold text-brand-800">atual</span>
                </span>
                <span v-if="row.error" class="text-xs text-red-700 line-clamp-2">{{ row.error }}</span>
              </button>
            </li>
          </ul>

          <div class="px-4 pt-2 pb-4">
            <button
              type="button"
              @click="close"
              class="w-full min-h-12 rounded-xl bg-gray-100 text-gray-800 font-semibold active:bg-gray-200"
            >Cancelar</button>
          </div>
        </div>
      </transition>
    </div>
  `,
};
