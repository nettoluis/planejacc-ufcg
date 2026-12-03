// Mobile fluxograma: one period at a time. Period chips at the top, the
// course list below, and swipe left/right on the list to change period.
import { MobileCourseCard } from './MobileCourseCard.js';
import { MoveSheet } from './MoveSheet.js';
import { FilterSheet } from './FilterSheet.js';

const { inject, ref, computed, watch, nextTick, onBeforeUnmount } = Vue;

const CR_TARGET = { obrigatorio: 140, optativo: 44 };
const SWIPE_MIN_PX = 60;

export const MobileBoard = {
  components: { MobileCourseCard, MoveSheet, FilterSheet },
  setup() {
    const store = inject('courseStore');
    const repo = store.repoColumn;

    const currentSem = ref(1);
    const sheetOpen = ref(false);
    const sheetCourse = ref(null);
    const filterOpen = ref(false);
    const toast = ref(null);
    let toastTimer = null;

    // The selected period, clamped to a column that still exists (e.g. after
    // a period is removed or the column list changes).
    const activeSem = computed(() => {
      const cols = store.columns.value;
      if (cols.includes(currentSem.value)) return currentSem.value;
      const reals = cols.filter((c) => c !== repo);
      return reals[reals.length - 1];
    });

    const realSems = computed(() => store.columns.value.filter((c) => c !== repo));

    const courses = computed(() => store.getCoursesBySem(activeSem.value));

    const periodLabel = (sem) => (sem === repo ? 'Optativas (Repositório)' : `${sem}º Período`);
    const destLabel = (sem) => (sem === repo ? 'Optativas' : `o ${sem}º período`);

    const chipEls = {};
    const setChip = (sem) => (el) => {
      if (el) chipEls[sem] = el;
    };

    watch(
      activeSem,
      async (sem) => {
        currentSem.value = sem;
        await nextTick();
        chipEls[sem]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      },
      { immediate: true }
    );

    const goTo = (sem) => {
      currentSem.value = sem;
    };

    const step = (delta) => {
      const cols = store.columns.value;
      const next = cols[cols.indexOf(activeSem.value) + delta];
      if (next !== undefined) currentSem.value = next;
    };

    // Swipe on the course list. Tracked outside reactive state: it only lives
    // for one gesture.
    let touchStart = null;
    const onTouchStart = (e) => {
      const t = e.touches[0];
      touchStart = { x: t.clientX, y: t.clientY };
    };
    const onTouchEnd = (e) => {
      if (!touchStart) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStart.x;
      const dy = t.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      step(dx < 0 ? 1 : -1);
    };

    const showToast = (text, sem) => {
      clearTimeout(toastTimer);
      toast.value = { text, sem };
      toastTimer = setTimeout(() => {
        toast.value = null;
      }, 2500);
    };

    const dismissToast = () => {
      clearTimeout(toastTimer);
      toast.value = null;
    };

    const viewToast = () => {
      const sem = toast.value.sem;
      dismissToast();
      goTo(sem);
    };

    onBeforeUnmount(() => clearTimeout(toastTimer));

    const onArrow = (course, delta) => {
      const target = store.moveCourseBy(course, delta);
      if (target !== null) showToast(`«${course.name}» movida para ${destLabel(target)}`, target);
    };

    const openSheet = (course) => {
      sheetCourse.value = course;
      sheetOpen.value = true;
    };

    const onSheetMoved = (sem) => {
      sheetOpen.value = false;
      showToast(`«${sheetCourse.value.name}» movida para ${destLabel(sem)}`, sem);
    };

    const removePeriod = () => {
      const sem = activeSem.value;
      store.removeSemester(sem);
      const reals = store.columns.value.filter((c) => c !== repo);
      currentSem.value = Math.min(sem, reals[reals.length - 1]);
    };

    const activeFilterCount = computed(
      () =>
        (store.searchQuery.value ? 1 : 0) +
        (store.filterStatus.value !== 'geral' ? 1 : 0) +
        (store.filterTrilha.value ? 1 : 0) +
        (store.filterPrevisao.value ? 1 : 0)
    );

    const progress = computed(() => [
      {
        label: 'Obrigatórios',
        value: store.stats.value.obrigatorio,
        target: CR_TARGET.obrigatorio,
        bar: 'bg-brand-800 dark:bg-brand-400',
      },
      {
        label: 'Optativos',
        value: store.stats.value.optativo,
        target: CR_TARGET.optativo,
        bar: 'bg-tipo-optativa dark:bg-violet-400',
      },
    ].map((p) => ({ ...p, pct: Math.min(100, Math.round((p.value / p.target) * 100)) })));

    return {
      ...store,
      repoColumn: repo,
      activeSem,
      realSems,
      courses,
      periodLabel,
      setChip,
      goTo,
      onTouchStart,
      onTouchEnd,
      toast,
      viewToast,
      dismissToast,
      onArrow,
      sheetOpen,
      sheetCourse,
      openSheet,
      onSheetMoved,
      closeSheet: () => (sheetOpen.value = false),
      filterOpen,
      activeFilterCount,
      removePeriod,
      progress,
      addSemester: store.addSemester,
    };
  },
  template: `
    <div class="flex flex-col gap-4 pb-6">
      <p
        v-if="isLoading"
        class="text-sm text-brand-900 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-400/30 rounded-xl px-4 py-3"
      >Sincronizando disciplinas com as fontes oficiais...</p>
      <p
        v-else-if="fetchError"
        class="text-sm text-amber-900 dark:text-amber-200 bg-accent-50 dark:bg-amber-500/10 border border-accent-200 dark:border-amber-500/30 rounded-xl px-4 py-3"
      ><strong>Aviso:</strong> Não foi possível sincronizar com as fontes externas. O currículo do snapshot offline foi carregado.</p>

      <section class="bg-white dark:bg-slate-900 dark:shadow-black/30 rounded-2xl shadow-sm p-4 flex flex-col gap-3">
        <div v-for="p in progress" :key="p.label">
          <div class="flex items-baseline justify-between mb-1.5">
            <span class="text-sm font-semibold text-gray-800 dark:text-slate-100">{{ p.label }}</span>
            <span class="text-sm tabular-nums text-gray-500 dark:text-slate-400">{{ p.value }}/{{ p.target }} cr</span>
          </div>
          <div class="h-2.5 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden" role="progressbar" :aria-valuenow="p.value" :aria-valuemax="p.target">
            <div class="h-full rounded-full transition-all duration-300" :class="p.bar" :style="{ width: p.pct + '%' }"></div>
          </div>
        </div>
      </section>

      <nav class="sticky top-0 z-10 -mx-4 px-4 py-2 bg-gray-100 dark:bg-[#0b1120]" aria-label="Períodos">
        <div class="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            v-for="sem in realSems"
            :key="sem"
            :ref="setChip(sem)"
            type="button"
            @click="goTo(sem)"
            :aria-current="sem === activeSem ? 'true' : null"
            class="shrink-0 min-h-11 px-4 rounded-full border text-sm font-semibold tabular-nums transition-colors"
            :class="sem === activeSem ? 'bg-brand-900 border-brand-900 text-white dark:bg-brand-600 dark:border-brand-600' : 'bg-white border-gray-300 text-gray-700 active:bg-gray-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:active:bg-slate-700'"
          >
            {{ sem }}º
            <span class="ml-1 text-xs font-medium opacity-70">{{ getCoursesBySem(sem).length }}</span>
          </button>

          <button
            type="button"
            @click="addSemester"
            aria-label="Adicionar período"
            class="shrink-0 min-h-11 min-w-11 rounded-full bg-accent-500 text-white text-xl font-bold leading-none active:bg-accent-600"
          >+</button>

          <button
            :ref="setChip(repoColumn)"
            type="button"
            @click="goTo(repoColumn)"
            :aria-current="activeSem === repoColumn ? 'true' : null"
            class="shrink-0 min-h-11 px-4 rounded-full border text-sm font-semibold transition-colors"
            :class="activeSem === repoColumn ? 'bg-brand-900 border-brand-900 text-white dark:bg-brand-600 dark:border-brand-600' : 'bg-white border-gray-300 text-gray-700 active:bg-gray-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:active:bg-slate-700'"
          >
            Optativas
            <span class="ml-1 text-xs font-medium opacity-70">{{ getCoursesBySem(repoColumn).length }}</span>
          </button>
        </div>
      </nav>

      <header class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <h2 class="text-xl font-bold text-brand-950 dark:text-slate-100 leading-tight">{{ periodLabel(activeSem) }}</h2>
          <p class="text-sm text-gray-500 dark:text-slate-400 tabular-nums">{{ getSemesterCredits(activeSem) }} créditos</p>
        </div>
        <button
          type="button"
          @click="filterOpen = true"
          class="relative shrink-0 min-h-11 px-4 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-gray-800 active:bg-gray-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:active:bg-slate-800"
        >
          Filtros
          <span
            v-if="activeFilterCount"
            class="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-accent-500 text-white text-xs font-bold leading-5 text-center"
          >{{ activeFilterCount }}</span>
        </button>
      </header>

      <div class="flex flex-wrap gap-2">
        <button
          v-if="courses.length"
          type="button"
          @click="toggleSemesterConcluded(activeSem)"
          class="min-h-11 px-4 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-brand-800 active:bg-gray-100 dark:border-slate-700 dark:bg-slate-900 dark:text-brand-300 dark:active:bg-slate-800"
        >{{ isSemesterConcluded(activeSem) ? 'Desmarcar tudo' : 'Marcar tudo' }}</button>
        <button
          v-if="activeSem !== repoColumn && isSemesterEmpty(activeSem)"
          type="button"
          @click="removePeriod"
          class="min-h-11 px-4 rounded-xl border border-red-200 bg-white text-sm font-semibold text-red-700 active:bg-red-50 dark:border-red-500/30 dark:bg-slate-900 dark:text-red-300 dark:active:bg-red-500/10"
        >Remover período</button>
        <button
          type="button"
          @click="exportPlanMarkdown"
          :disabled="isLoading"
          class="min-h-11 px-4 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-brand-800 active:bg-gray-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-brand-300 dark:active:bg-slate-800"
        >⬇ Baixar plano</button>
      </div>

      <section
        class="flex flex-col gap-3"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <MobileCourseCard
          v-for="course in courses"
          :key="course.id"
          :course="course"
          :can-prev="canMoveBy(course, -1)"
          :can-next="canMoveBy(course, 1)"
          @toggle="cycleStatus(course)"
          @details="openDetails(course)"
          @move="(delta) => onArrow(course, delta)"
          @sheet="openSheet(course)"
        />

        <div
          v-if="!courses.length"
          class="flex flex-col items-center gap-1 text-center text-gray-500 dark:text-slate-400 bg-white/60 dark:bg-slate-900/60 border border-dashed border-gray-300 dark:border-slate-700 rounded-2xl px-6 py-10"
        >
          <p class="font-semibold text-gray-700 dark:text-slate-300">Nenhuma disciplina neste período</p>
          <p v-if="activeFilterCount" class="text-sm">Ajuste os filtros para ver mais.</p>
        </div>
      </section>

      <MoveSheet
        :open="sheetOpen"
        :course="sheetCourse"
        @close="closeSheet"
        @moved="onSheetMoved"
      />

      <FilterSheet :open="filterOpen" @close="filterOpen = false" />

      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="opacity-0 translate-y-2"
      >
        <div
          v-if="toast"
          role="status"
          class="fixed inset-x-4 bottom-24 z-40 flex items-center gap-3 bg-brand-950 dark:bg-slate-800 dark:ring-1 dark:ring-slate-700 text-white rounded-xl shadow-lg px-4 py-3"
        >
          <p class="flex-1 min-w-0 text-sm leading-snug">{{ toast.text }}</p>
          <button
            type="button"
            @click="viewToast"
            class="shrink-0 min-h-11 px-3 -mr-2 rounded-lg font-semibold text-accent-300 active:bg-white/10"
          >Ver</button>
        </div>
      </transition>
    </div>
  `,
};
