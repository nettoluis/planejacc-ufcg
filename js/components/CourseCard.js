const HIGHLIGHT_RING = {
  prereq: 'ring-2 ring-blue-500',
  coreq: 'ring-2 ring-purple-500',
  libera: 'ring-2 ring-green-500',
};

export const CourseCard = {
  props: {
    course: { type: Object, required: true },
    isDragged: { type: Boolean, default: false },
    isHovered: { type: Boolean, default: false },
    highlight: { type: String, default: null },
  },
  emits: ['dragstart', 'dragend', 'cycle-status', 'open-details', 'hover-start', 'hover-end'],
  computed: {
    highlightClass() {
      if (this.isHovered) return 'ring-2 ring-yellow-400';
      if (this.highlight) return HIGHLIGHT_RING[this.highlight] || '';
      return '';
    },
    isDone() {
      return this.course.status === 'Concluída';
    },
    tipoKey() {
      if (this.course.tipo === 'Obrigatória') return 'obrigatoria';
      if (this.course.tipo === 'Optativa') return 'optativa';
      return 'complementar';
    },
  },
  template: `
    <div
      draggable="true"
      @dragstart="$emit('dragstart', $event)"
      @dragend="$emit('dragend')"
      @click="$emit('open-details')"
      @mouseenter="$emit('hover-start')"
      @mouseleave="$emit('hover-end')"
      class="course-card group shadow-sm hover:shadow-md"
      :class="[
        'course-card--' + tipoKey,
        { 'is-done': isDone, 'is-dragged': isDragged },
        highlightClass
      ]"
    >
      <div class="flex items-start gap-2.5">
        <button
          @click.stop="$emit('cycle-status')"
          class="status-toggle mt-px"
          :class="{ 'is-done': isDone }"
          :title="isDone ? 'Concluída. Clique para marcar como pendente' : 'Pendente. Clique para marcar como concluída'"
          :aria-label="isDone ? 'Marcar como pendente' : 'Marcar como concluída'"
          :aria-pressed="isDone ? 'true' : 'false'"
        >
          <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>
        </button>

        <div class="min-w-0 flex-1">
          <h3 class="card-name text-[13px] font-semibold leading-snug text-slate-800 break-words">{{ course.name }}</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            <span class="font-semibold text-slate-600 dark:text-slate-300">{{ course.id }}</span>
            · {{ course.tipo }} · {{ course.cr }} cr · <span class="whitespace-nowrap">CH {{ course.ch }}</span>
          </p>
        </div>

        <svg class="card-grip w-3.5 h-3.5 shrink-0 mt-1 text-slate-400 dark:text-slate-500" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
          <circle cx="2.5" cy="2.5" r="1.4"></circle><circle cx="7.5" cy="2.5" r="1.4"></circle>
          <circle cx="2.5" cy="8" r="1.4"></circle><circle cx="7.5" cy="8" r="1.4"></circle>
          <circle cx="2.5" cy="13.5" r="1.4"></circle><circle cx="7.5" cy="13.5" r="1.4"></circle>
        </svg>
      </div>

      <div v-if="course.trilhas && course.trilhas.length" class="flex flex-wrap gap-1 mt-2 pl-[34px]">
        <span
          v-for="trilha in course.trilhas"
          :key="trilha"
          class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-400/30"
        >
          {{ trilha }}
        </span>
      </div>

      <p v-if="course.forecastTerms && course.forecastTerms.length" class="mt-2 pl-[34px] text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
        Previsão de oferta: {{ course.forecastTerms.join(', ') }}
      </p>

      <p v-if="course.termsOffered && course.termsOffered.length" class="mt-1 pl-[34px] text-[10px] text-slate-400 dark:text-slate-500">
        Ofertada em: {{ course.termsOffered.slice(0, 3).join(', ') }}
      </p>
    </div>
  `,
};
