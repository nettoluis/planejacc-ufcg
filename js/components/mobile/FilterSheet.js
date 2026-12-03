// Bottom sheet with the course filters. Binds directly to the store refs, so
// changes apply to the board immediately; "Aplicar" just closes the sheet.
const { inject } = Vue;

export const FilterSheet = {
  props: {
    open: { type: Boolean, default: false },
  },
  emits: ['close'],
  setup(props, { emit }) {
    const store = inject('courseStore');

    const clearFilters = () => {
      store.searchQuery.value = '';
      store.filterStatus.value = 'geral';
      store.filterTrilha.value = '';
      store.filterPrevisao.value = false;
    };

    return {
      searchQuery: store.searchQuery,
      filterStatus: store.filterStatus,
      filterTrilha: store.filterTrilha,
      filterPrevisao: store.filterPrevisao,
      availableTrilhas: store.availableTrilhas,
      hasForecastData: store.hasForecastData,
      clearFilters,
      close: () => emit('close'),
    };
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
          v-if="open"
          class="fixed inset-x-0 bottom-0 z-50 flex flex-col max-h-[85vh] bg-white dark:bg-slate-900 dark:shadow-black/50 rounded-t-3xl shadow-2xl safe-bottom"
          role="dialog"
          aria-modal="true"
          aria-labelledby="filter-sheet-title"
        >
          <div class="flex justify-center pt-2">
            <span class="h-1.5 w-10 rounded-full bg-gray-300 dark:bg-slate-600" aria-hidden="true"></span>
          </div>

          <div class="px-5 pt-3 pb-2">
            <h2 id="filter-sheet-title" class="text-lg font-bold text-brand-950 dark:text-slate-100">Filtros</h2>
          </div>

          <div class="flex-1 overflow-y-auto px-5 pb-4 flex flex-col gap-5">
            <label class="flex flex-col gap-1.5">
              <span class="text-sm font-semibold text-gray-700 dark:text-slate-300">Buscar</span>
              <input
                v-model="searchQuery"
                type="search"
                placeholder="Nome ou código"
                class="w-full min-h-12 rounded-xl border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 px-4 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 dark:focus:ring-brand-400"
              >
            </label>

            <label class="flex flex-col gap-1.5">
              <span class="text-sm font-semibold text-gray-700 dark:text-slate-300">Situação</span>
              <select
                v-model="filterStatus"
                class="w-full min-h-12 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 px-4 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 dark:focus:ring-brand-400"
              >
                <option value="geral">Geral</option>
                <option value="disponiveis">Apenas disponíveis</option>
              </select>
            </label>

            <label v-if="availableTrilhas.length" class="flex flex-col gap-1.5">
              <span class="text-sm font-semibold text-gray-700 dark:text-slate-300">Trilha</span>
              <select
                v-model="filterTrilha"
                class="w-full min-h-12 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-100 px-4 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 dark:focus:ring-brand-400"
              >
                <option value="">Todas as trilhas</option>
                <option v-for="t in availableTrilhas" :key="t" :value="t">{{ t }}</option>
              </select>
            </label>

            <label v-if="hasForecastData" class="flex items-center gap-3 min-h-12">
              <input v-model="filterPrevisao" type="checkbox" class="h-5 w-5 rounded accent-brand-800 dark:accent-brand-400">
              <span class="text-sm font-medium text-gray-800 dark:text-slate-200">Apenas com oferta prevista</span>
            </label>
          </div>

          <div class="flex gap-3 px-5 pt-2 pb-4 border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              @click="clearFilters"
              class="flex-1 min-h-12 rounded-xl border border-gray-300 dark:border-slate-700 font-semibold text-gray-700 dark:text-slate-200 active:bg-gray-100 dark:active:bg-slate-800"
            >Limpar filtros</button>
            <button
              type="button"
              @click="close"
              class="flex-1 min-h-12 rounded-xl bg-brand-900 dark:bg-brand-600 font-semibold text-white active:bg-brand-950 dark:active:bg-brand-700"
            >Aplicar</button>
          </div>
        </div>
      </transition>
    </div>
  `,
};
