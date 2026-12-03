// Desktop board: horizontal drag-and-drop columns. Reads the shared course
// store provided by FluxogramaTab (see useCourses for the full API).
import { CourseCard } from '../CourseCard.js';

const { inject, computed } = Vue;

const SPINNER = `<svg class="animate-spin h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
</svg>`;

export const DesktopBoard = {
  components: { CourseCard },
  setup() {
    const store = inject('courseStore');
    const reqPct = computed(() => Math.min((store.stats.value.obrigatorio / 140) * 100, 100));
    const optPct = computed(() => Math.min((store.stats.value.optativo / 44) * 100, 100));
    return { ...store, reqPct, optPct, SPINNER };
  },
  template: `
    <div class="h-full min-h-0 flex flex-col gap-3">
      <div v-if="isLoading" class="flex items-center gap-2.5 rounded-xl border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm font-medium text-brand-800 dark:border-brand-400/30 dark:bg-brand-500/15 dark:text-brand-200">
        <span v-html="SPINNER"></span>
        Sincronizando disciplinas com as fontes oficiais...
      </div>

      <div v-else-if="fetchError" class="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        <svg class="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path></svg>
        <div><strong>Aviso:</strong> Não foi possível sincronizar com as fontes externas. O currículo do snapshot offline foi carregado.</div>
      </div>

      <section class="rounded-2xl bg-white border border-slate-200/80 shadow-sm dark:bg-slate-900 dark:border-slate-700/60 dark:shadow-black/30 p-4 md:p-5 flex flex-col gap-4">
        <div class="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 min-w-0">
            <div>
              <div class="flex items-baseline justify-between gap-2 mb-1.5">
                <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">Créditos obrigatórios</span>
                <span class="text-sm tabular-nums text-slate-500 dark:text-slate-400"><strong class="text-base text-brand-900 dark:text-brand-300">{{ stats.obrigatorio }}</strong> / 140</span>
              </div>
              <div class="meter" role="progressbar" :aria-valuenow="stats.obrigatorio" aria-valuemin="0" aria-valuemax="140" aria-label="Créditos obrigatórios">
                <span class="bg-brand-900" :style="{ width: reqPct + '%' }"></span>
              </div>
            </div>
            <div>
              <div class="flex items-baseline justify-between gap-2 mb-1.5">
                <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">Créditos optativos</span>
                <span class="text-sm tabular-nums text-slate-500 dark:text-slate-400"><strong class="text-base text-tipo-optativa dark:text-violet-400">{{ stats.optativo }}</strong> / 44</span>
              </div>
              <div class="meter" role="progressbar" :aria-valuenow="stats.optativo" aria-valuemin="0" aria-valuemax="44" aria-label="Créditos optativos">
                <span class="bg-tipo-optativa" :style="{ width: optPct + '%' }"></span>
              </div>
            </div>
          </div>
          <button
            @click="addSemester"
            title="Adicionar período"
            class="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-brand-900 hover:bg-brand-800 active:bg-brand-950 dark:bg-brand-600 dark:hover:bg-brand-500 dark:active:bg-brand-700 text-white text-sm font-semibold shadow-sm shadow-brand-900/20 dark:shadow-black/30 transition-colors shrink-0 self-start lg:self-center"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" d="M12 5v14M5 12h14"></path></svg>
            Período
          </button>
          <button
            @click="exportPlanMarkdown"
            :disabled="isLoading"
            title="Baixa um arquivo .md com os períodos montados e as trilhas abarcadas"
            class="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-brand-200 bg-white hover:bg-brand-50 text-brand-900 dark:border-brand-400/30 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-brand-300 text-sm font-semibold shadow-sm transition-colors shrink-0 self-start lg:self-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"></path></svg>
            Baixar Plano (.md)
          </button>
        </div>

        <div class="flex flex-col md:flex-row md:items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div class="relative flex-1 min-w-0">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <input type="text" v-model="searchQuery" placeholder="Buscar por nome ou código..." aria-label="Buscar disciplinas" class="ui-field pl-9">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:flex md:flex-nowrap gap-3 md:shrink-0">
            <select v-model="filterStatus" aria-label="Filtro de disponibilidade" class="ui-field md:w-64">
              <option value="geral">Geral (Todas as Disciplinas)</option>
              <option value="disponiveis">Apenas Disponíveis (Pré-requisitos Concluídos)</option>
            </select>

            <select v-if="availableTrilhas.length" v-model="filterTrilha" aria-label="Filtro de trilha" class="ui-field md:w-48">
              <option value="">Todas as trilhas</option>
              <option v-for="trilha in availableTrilhas" :key="trilha" :value="trilha">{{ trilha }}</option>
            </select>

            <label
              v-if="hasForecastData"
              class="inline-flex items-center gap-2 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer select-none transition-colors"
              title="Mostra no repositório apenas as optativas com previsão de oferta nos próximos períodos"
            >
              <input type="checkbox" v-model="filterPrevisao" class="h-4 w-4 rounded accent-brand-900 dark:accent-brand-500">
              Apenas optativas com previsão de oferta
            </label>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          <span class="font-semibold text-slate-700 dark:text-slate-200">Legenda</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-500"></span>Pendente</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-green-600 dark:bg-emerald-500"></span>Concluída</span>
          <span class="hidden lg:inline text-slate-300 dark:text-slate-600">|</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-white dark:bg-slate-900 border-l-4 border-brand-900 dark:border-brand-400 border-y border-r border-slate-200 dark:border-slate-600"></span>Obrigatória</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-white dark:bg-slate-900 border-l-4 border-tipo-optativa dark:border-violet-400 border-y border-r border-slate-200 dark:border-slate-600"></span>Optativa</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-white dark:bg-slate-900 border-l-4 border-tipo-complementar dark:border-amber-500 border-y border-r border-slate-200 dark:border-slate-600"></span>Complementar / TCC</span>
          <span class="hidden lg:inline text-slate-300 dark:text-slate-600">|</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-white dark:bg-slate-900 ring-2 ring-blue-500"></span>Pré-requisito</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-white dark:bg-slate-900 ring-2 ring-purple-500 dark:ring-purple-400"></span>Co-requisito</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-white dark:bg-slate-900 ring-2 ring-green-500"></span>Libera</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-white dark:bg-slate-900 ring-2 ring-yellow-400"></span>Sob o cursor</span>
          <span class="w-full lg:w-auto lg:ml-auto italic text-slate-500 dark:text-slate-400">Passe o mouse sobre uma disciplina para ver suas relações</span>
        </div>
      </section>

      <div class="board-container flex-1 min-h-0">
        <section
          v-for="sem in columns"
          :key="sem"
          class="semester-col"
          :class="{ 'is-repo': sem === repoColumn, 'is-over': dragOverSem === sem }"
          @dragover.prevent="dragOverSem = sem"
          @dragleave.prevent="dragOverSem = null"
          @drop="onDrop($event, sem)"
        >
          <header class="col-head">
            <div class="min-w-0">
              <h2 class="text-[15px] font-bold tracking-tight truncate" :class="sem === repoColumn ? 'text-violet-800 dark:text-violet-300' : 'text-brand-900 dark:text-brand-300'">
                {{ sem === repoColumn ? 'Optativas / Repositório' : sem + 'º Período' }}
              </h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                <span class="font-semibold text-slate-700 dark:text-slate-200">{{ getSemesterCredits(sem) }} cr</span>
                · {{ getCoursesBySem(sem).length }} {{ getCoursesBySem(sem).length === 1 ? 'disciplina' : 'disciplinas' }}
              </p>
            </div>
            <div class="flex items-center gap-0.5 shrink-0">
              <button
                v-if="getCoursesBySem(sem).length > 0"
                @click="toggleSemesterConcluded(sem)"
                :title="isSemesterConcluded(sem) ? 'Desmarcar todas as disciplinas visíveis deste período' : 'Marcar todas as disciplinas visíveis deste período como concluídas'"
                :aria-label="isSemesterConcluded(sem) ? 'Desmarcar todas' : 'Marcar todas como concluídas'"
                class="icon-btn"
                :class="isSemesterConcluded(sem) ? 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100' : 'text-green-700 hover:text-green-800 dark:text-emerald-400 dark:hover:text-emerald-300'"
              >
                <svg v-if="isSemesterConcluded(sem)" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.25" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.25" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 12.5l5 5L16 7m-3 10l1 1 7-9"></path></svg>
              </button>
              <button
                v-if="isSemesterEmpty(sem)"
                @click="removeSemester(sem)"
                title="Remover este período vazio"
                aria-label="Remover este período vazio"
                class="icon-btn text-rose-500 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M10 11v6m4-6v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"></path></svg>
              </button>
            </div>
          </header>

          <div class="col-list">
            <div v-if="getCoursesBySem(sem).length === 0" class="col-empty">
              Nenhuma disciplina visível
            </div>

            <CourseCard
              v-for="course in getCoursesBySem(sem)"
              :key="course.id"
              :course="course"
              :is-dragged="draggedCourse && draggedCourse.id === course.id"
              :is-hovered="hoveredCourseId === course.id"
              :highlight="relatedCourseIds.get(course.id)"
              @dragstart="onDragStart($event, course)"
              @dragend="onDragEnd"
              @cycle-status="cycleStatus(course)"
              @open-details="openDetails(course)"
              @hover-start="setHoveredCourse(course.id)"
              @hover-end="setHoveredCourse(null)"
            />
          </div>
        </section>
      </div>
    </div>
  `,
};
