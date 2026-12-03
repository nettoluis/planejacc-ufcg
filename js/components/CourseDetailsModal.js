const { computed } = Vue;

const TIPO_STYLE = {
  obrigatoria: { bar: 'bg-brand-900', badge: 'bg-brand-50 text-brand-900 ring-brand-100' },
  optativa: { bar: 'bg-tipo-optativa', badge: 'bg-violet-50 text-violet-700 ring-violet-100' },
  complementar: { bar: 'bg-tipo-complementar', badge: 'bg-amber-50 text-amber-800 ring-amber-100' },
};

export const CourseDetailsModal = {
  props: {
    open: { type: Boolean, default: false },
    course: { type: Object, default: null },
    prereqNames: { type: Array, default: () => [] },
    coreqNames: { type: Array, default: () => [] },
  },
  emits: ['close'],
  setup(props) {
    const tipoKey = computed(() => {
      const t = props.course && props.course.tipo;
      if (t === 'Obrigatória') return 'obrigatoria';
      if (t === 'Optativa') return 'optativa';
      return 'complementar';
    });
    const style = computed(() => TIPO_STYLE[tipoKey.value]);
    return { style };
  },
  template: `
    <transition name="modal-fade">
      <div
        v-if="open && course"
        class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 backdrop-blur-sm"
        @click.self="$emit('close')"
      >
        <div
          role="dialog"
          aria-modal="true"
          :aria-label="course.name"
          class="relative w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/5"
        >
          <div class="h-1.5 shrink-0" :class="style.bar"></div>

          <button
            @click="$emit('close')"
            aria-label="Fechar"
            class="absolute top-4 right-4 z-10 inline-grid place-items-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.25" viewBox="0 0 24 24"><path stroke-linecap="round" d="M6 6l12 12M6 18L18 6"></path></svg>
          </button>

          <div class="overflow-y-auto px-5 sm:px-6 pt-5 pb-6 space-y-5">
            <header class="pr-10">
              <p class="text-xs font-semibold text-slate-500 tabular-nums">{{ course.id }}</p>
              <h3 class="mt-1 text-lg sm:text-xl font-bold text-slate-900 leading-snug">{{ course.name }}</h3>
              <div class="mt-3 flex flex-wrap gap-1.5 text-xs">
                <span class="px-2.5 py-1 rounded-full font-semibold ring-1" :class="style.badge">{{ course.tipo }}</span>
                <span class="px-2.5 py-1 rounded-full font-semibold bg-slate-100 text-slate-700 ring-1 ring-slate-200 tabular-nums">{{ course.cr }} créditos</span>
                <span class="px-2.5 py-1 rounded-full font-semibold bg-slate-100 text-slate-700 ring-1 ring-slate-200 tabular-nums">CH {{ course.ch }} h</span>
                <span
                  v-for="trilha in (course.trilhas || [])"
                  :key="trilha"
                  class="px-2.5 py-1 rounded-full font-semibold bg-violet-50 text-violet-700 ring-1 ring-violet-100"
                >{{ trilha }}</span>
              </div>
            </header>

            <section v-if="course.forecastTerms && course.forecastTerms.length" class="rounded-xl bg-emerald-50 ring-1 ring-emerald-100 px-4 py-3">
              <h4 class="text-sm font-semibold text-emerald-800">Previsão de oferta</h4>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <span v-for="term in course.forecastTerms" :key="term" class="px-2 py-0.5 rounded-md bg-white text-emerald-800 text-xs font-semibold ring-1 ring-emerald-200 tabular-nums">{{ term }}</span>
              </div>
            </section>

            <section>
              <h4 class="text-sm font-semibold text-slate-700 mb-1.5">Ementa</h4>
              <p v-if="course.ementa" class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{{ course.ementa }}</p>
              <p v-else class="text-sm text-slate-400 italic">Ementa não disponível.</p>
            </section>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <section class="rounded-xl bg-slate-50 ring-1 ring-slate-100 p-3.5">
                <h4 class="text-sm font-semibold text-slate-700 mb-1.5">Pré-requisitos</h4>
                <ul v-if="prereqNames.length" class="text-sm text-slate-600 space-y-1">
                  <li v-for="name in prereqNames" :key="name" class="flex gap-2"><span class="mt-2 w-1 h-1 rounded-full bg-blue-500 shrink-0"></span><span>{{ name }}</span></li>
                </ul>
                <p v-else class="text-sm text-slate-400 italic">Nenhum</p>
              </section>
              <section class="rounded-xl bg-slate-50 ring-1 ring-slate-100 p-3.5">
                <h4 class="text-sm font-semibold text-slate-700 mb-1.5">Co-requisitos</h4>
                <ul v-if="coreqNames.length" class="text-sm text-slate-600 space-y-1">
                  <li v-for="name in coreqNames" :key="name" class="flex gap-2"><span class="mt-2 w-1 h-1 rounded-full bg-purple-500 shrink-0"></span><span>{{ name }}</span></li>
                </ul>
                <p v-else class="text-sm text-slate-400 italic">Nenhum</p>
              </section>
            </div>

            <section v-if="course.termsOffered && course.termsOffered.length">
              <h4 class="text-sm font-semibold text-slate-700 mb-1.5">Ofertada em</h4>
              <p class="text-sm text-slate-600 tabular-nums">{{ course.termsOffered.join(', ') }}</p>
            </section>
          </div>
        </div>
      </div>
    </transition>
  `,
};
