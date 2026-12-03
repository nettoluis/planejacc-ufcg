// Catálogo de disciplinas: busca por nome/código e painel de detalhes com
// ementa, pré/co-requisitos, pós-requisitos (o que a disciplina libera),
// cadeia completa de dependências, oferta e bibliografia. Somente leitura —
// o status/período do usuário vem da sessão salva pelo Fluxograma.
import { loadCourses } from '../data/courses.js';
import { loadSession } from '../data/session-storage.js';
import { normalizeString } from '../util/normalize.js';
import { useIsMobile } from '../composables/useMediaQuery.js';

const { ref, computed, onMounted, watch, nextTick } = Vue;

// One fetch per page load, shared across remounts of this tab.
let coursesPromise = null;
const getCourses = () => (coursesPromise ||= loadCourses());

const TIPOS = ['Obrigatória', 'Optativa', 'Complementar', 'TCC'];

const TIPO_BADGE = {
  'Obrigatória': 'bg-brand-50 dark:bg-brand-500/15 text-brand-900 dark:text-brand-200 ring-brand-200 dark:ring-brand-400/30',
  'Optativa': 'bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-200 ring-violet-200 dark:ring-violet-400/30',
  'Complementar': 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 ring-amber-200 dark:ring-amber-400/30',
  'TCC': 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 ring-amber-200 dark:ring-amber-400/30',
};

const TIPO_DOT = {
  'Obrigatória': 'bg-tipo-obrigatoria dark:bg-brand-400',
  'Optativa': 'bg-tipo-optativa dark:bg-violet-400',
  'Complementar': 'bg-tipo-complementar',
  'TCC': 'bg-tipo-complementar',
};

// Every course reachable by repeatedly following `next(id)`, excluding the
// start. Returned in BFS order (closest first).
function closure(startId, next) {
  const seen = new Set([startId]);
  const queue = [startId];
  const out = [];
  while (queue.length) {
    const id = queue.shift();
    for (const n of next(id)) {
      if (seen.has(n)) continue;
      seen.add(n);
      out.push(n);
      queue.push(n);
    }
  }
  return out;
}

// Clickable chip for a related course. Unknown ids (e.g. a co-requisite code
// not in the active curriculum) render as plain, non-clickable text.
const CourseChip = {
  props: { id: { type: String, required: true }, byId: { type: Object, required: true } },
  emits: ['select'],
  setup(props) {
    const course = computed(() => props.byId.get(props.id));
    return { course, TIPO_DOT };
  },
  template: `
    <button
      v-if="course"
      type="button"
      @click="$emit('select', id)"
      class="group w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-brand-300 dark:hover:border-brand-400/60 hover:bg-brand-50/50 dark:hover:bg-brand-500/10 transition-colors"
    >
      <span class="w-2 h-2 rounded-full shrink-0" :class="TIPO_DOT[course.tipo] || 'bg-slate-400 dark:bg-slate-500'"></span>
      <span class="flex-1 min-w-0">
        <span class="block text-sm font-medium text-slate-800 dark:text-slate-100 truncate group-hover:text-brand-900 dark:group-hover:text-brand-300">{{ course.name }}</span>
        <span class="block text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{{ course.id }} · {{ course.cr }} cr<template v-if="course.sem"> · {{ course.sem }}º período</template></span>
      </span>
      <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-brand-500 dark:group-hover:text-brand-300 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
    </button>
    <span v-else class="block px-3 py-2 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400">{{ id }}</span>
  `,
};

export const DisciplinasTab = {
  components: { CourseChip },
  setup() {
    const isMobile = useIsMobile();
    const courses = ref([]);
    const isLoading = ref(true);
    const offline = ref(false);
    const overrides = ref({});

    const query = ref('');
    const tipoFilter = ref('');
    const trilhaFilter = ref('');
    const selectedId = ref(null);
    const history = ref([]);
    const showFullChain = ref(false);
    const detailEl = ref(null);

    onMounted(async () => {
      overrides.value = loadSession()?.courseOverrides || {};
      const { courses: loaded, offline: off } = await getCourses();
      courses.value = loaded;
      offline.value = off;
      isLoading.value = false;
    });

    const byId = computed(() => new Map(courses.value.map((c) => [c.id, c])));

    // Reverse prerequisite edges: id -> courses that require it.
    const dependents = computed(() => {
      const map = new Map();
      courses.value.forEach((c) =>
        (c.prereqs || []).forEach((p) => {
          if (!map.has(p)) map.set(p, []);
          map.get(p).push(c.id);
        })
      );
      return map;
    });

    const availableTrilhas = computed(() => {
      const set = new Set();
      courses.value.forEach((c) => (c.trilhas || []).forEach((t) => set.add(t)));
      return [...set].sort();
    });

    const sortKey = (c) => [c.sem ?? 99, normalizeString(c.name)];

    const results = computed(() => {
      const q = normalizeString(query.value);
      return courses.value
        .filter((c) => {
          if (tipoFilter.value && c.tipo !== tipoFilter.value) return false;
          if (trilhaFilter.value && !(c.trilhas || []).includes(trilhaFilter.value)) return false;
          if (!q) return true;
          return (
            normalizeString(c.name).includes(q) ||
            normalizeString(c.id).includes(q) ||
            (c.trilhas || []).some((t) => normalizeString(t).includes(q))
          );
        })
        .sort((a, b) => {
          const [sa, na] = sortKey(a);
          const [sb, nb] = sortKey(b);
          return sa - sb || na.localeCompare(nb);
        });
    });

    const selected = computed(() => byId.value.get(selectedId.value) || null);

    const detail = computed(() => {
      const c = selected.value;
      if (!c) return null;
      const prereqsOf = (id) => byId.value.get(id)?.prereqs || [];
      const dependentsOf = (id) => dependents.value.get(id) || [];
      const directPos = dependentsOf(c.id);
      const allPre = closure(c.id, prereqsOf);
      const allPos = closure(c.id, dependentsOf);
      return {
        pre: c.prereqs || [],
        co: c.coreqs || [],
        pos: directPos,
        indirectPre: allPre.filter((id) => !(c.prereqs || []).includes(id)),
        indirectPos: allPos.filter((id) => !directPos.includes(id)),
      };
    });

    // The user's own placement of the course, as saved by the Fluxograma.
    const myPlan = computed(() => {
      const c = selected.value;
      if (!c) return null;
      const o = overrides.value[c.id];
      const status = o?.status || 'Pendente';
      const sem = o ? o.customSem : c.sem;
      const where =
        typeof sem === 'number' ? `no ${sem}º período` : 'no repositório de optativas (não planejada)';
      return { status, where };
    });

    const select = (id, { push = true } = {}) => {
      if (push && selectedId.value && selectedId.value !== id) history.value.push(selectedId.value);
      selectedId.value = id;
      showFullChain.value = false;
      nextTick(() => detailEl.value?.scrollTo?.({ top: 0 }));
    };

    const pickFromList = (id) => {
      history.value = [];
      select(id, { push: false });
    };

    const back = () => {
      const prev = history.value.pop();
      if (prev) select(prev, { push: false });
      else selectedId.value = null;
    };

    const closeDetail = () => {
      history.value = [];
      selectedId.value = null;
    };

    // Desktop: keep something selected so the detail pane is never blank.
    watch([results, isMobile], () => {
      if (!isMobile.value && !selectedId.value && results.value.length) {
        selectedId.value = results.value[0].id;
      }
    });

    const clearFilters = () => {
      query.value = '';
      tipoFilter.value = '';
      trilhaFilter.value = '';
    };

    return {
      isMobile,
      isLoading,
      offline,
      query,
      tipoFilter,
      trilhaFilter,
      TIPOS,
      TIPO_BADGE,
      TIPO_DOT,
      availableTrilhas,
      results,
      byId,
      selected,
      selectedId,
      detail,
      myPlan,
      history,
      showFullChain,
      detailEl,
      select,
      pickFromList,
      back,
      closeDetail,
      clearFilters,
    };
  },
  template: `
    <div class="h-full min-h-0 flex flex-col gap-4">
      <p v-if="isLoading" class="text-sm text-brand-900 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-400/30 rounded-xl px-4 py-3">
        Carregando disciplinas das fontes oficiais...
      </p>
      <p v-else-if="offline" class="text-sm text-amber-900 dark:text-amber-200 bg-accent-50 dark:bg-amber-500/10 border border-accent-200 dark:border-amber-500/30 rounded-xl px-4 py-3">
        <strong>Aviso:</strong> Não foi possível sincronizar com as fontes externas. Mostrando o snapshot offline (ementas podem estar ausentes).
      </p>

      <div class="flex-1 min-h-0 grid gap-4 md:grid-cols-[minmax(320px,400px)_1fr]">
        <!-- Lista / busca -->
        <section
          v-show="!isMobile || !selected"
          class="min-h-0 flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-black/30 ring-1 ring-slate-200/70 dark:ring-slate-700/60 overflow-hidden"
        >
          <div class="p-4 flex flex-col gap-3 border-b border-slate-100 dark:border-slate-800">
            <div class="relative">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input
                v-model="query"
                type="search"
                placeholder="Buscar por nome, código ou trilha..."
                class="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm dark:text-slate-100 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-brand-400 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:focus:ring-brand-400/30"
              >
            </div>
            <div class="flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
              <button
                type="button"
                @click="tipoFilter = ''"
                class="shrink-0 px-3 h-8 rounded-full text-xs font-semibold border transition-colors"
                :class="!tipoFilter ? 'bg-brand-900 dark:bg-brand-600 border-brand-900 dark:border-brand-600 text-white' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'"
              >Todas</button>
              <button
                v-for="t in TIPOS"
                :key="t"
                type="button"
                @click="tipoFilter = tipoFilter === t ? '' : t"
                class="shrink-0 px-3 h-8 rounded-full text-xs font-semibold border transition-colors"
                :class="tipoFilter === t ? 'bg-brand-900 dark:bg-brand-600 border-brand-900 dark:border-brand-600 text-white' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'"
              >{{ t }}</button>
            </div>
            <select
              v-if="availableTrilhas.length"
              v-model="trilhaFilter"
              class="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:border-brand-400 dark:focus:border-brand-400"
            >
              <option value="">Todas as trilhas</option>
              <option v-for="t in availableTrilhas" :key="t" :value="t">{{ t }}</option>
            </select>
            <p class="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{{ results.length }} disciplina{{ results.length === 1 ? '' : 's' }}</p>
          </div>

          <ul class="flex-1 min-h-0 overflow-y-auto p-2 flex flex-col gap-1">
            <li v-for="c in results" :key="c.id">
              <button
                type="button"
                @click="pickFromList(c.id)"
                class="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors"
                :class="selectedId === c.id && !isMobile ? 'bg-brand-50 dark:bg-brand-500/15 ring-1 ring-brand-200 dark:ring-brand-400/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800'"
              >
                <span class="w-1 self-stretch rounded-full shrink-0" :class="TIPO_DOT[c.tipo] || 'bg-slate-300 dark:bg-slate-600'"></span>
                <span class="flex-1 min-w-0">
                  <span class="block text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">{{ c.name }}</span>
                  <span class="block text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {{ c.id }} · {{ c.tipo }} · {{ c.cr }} cr<template v-if="c.sem"> · {{ c.sem }}º período</template>
                  </span>
                </span>
              </button>
            </li>
            <li v-if="!isLoading && !results.length" class="px-4 py-10 text-center">
              <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">Nenhuma disciplina encontrada</p>
              <button type="button" @click="clearFilters" class="mt-2 text-sm font-semibold text-brand-700 dark:text-brand-300 hover:underline">Limpar busca e filtros</button>
            </li>
          </ul>
        </section>

        <!-- Detalhes -->
        <section
          v-if="selected"
          ref="detailEl"
          class="min-h-0 overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-black/30 ring-1 ring-slate-200/70 dark:ring-slate-700/60"
        >
          <div class="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-100 dark:border-slate-800 px-5 md:px-8 pt-4 pb-4">
            <div class="flex items-center gap-2 mb-3" v-if="isMobile || history.length">
              <button
                v-if="history.length"
                type="button"
                @click="back"
                class="inline-flex items-center gap-1 h-9 px-3 rounded-lg text-sm font-semibold text-brand-800 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/15 hover:bg-brand-100 dark:hover:bg-brand-500/25"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
                Voltar
              </button>
              <button
                v-if="isMobile"
                type="button"
                @click="closeDetail"
                class="inline-flex items-center gap-1 h-9 px-3 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
              >Lista</button>
            </div>
            <p class="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums tracking-wide">{{ selected.id }}</p>
            <h2 class="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight mt-0.5">{{ selected.name }}</h2>
            <div class="flex flex-wrap gap-1.5 mt-3">
              <span class="px-2.5 py-1 rounded-full text-xs font-semibold ring-1" :class="TIPO_BADGE[selected.tipo]">{{ selected.tipo }}</span>
              <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">{{ selected.cr }} créditos</span>
              <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">{{ selected.ch }} h</span>
              <span v-if="selected.sem" class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">{{ selected.sem }}º período sugerido</span>
              <span
                v-for="t in selected.trilhas"
                :key="t"
                class="px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-200 ring-1 ring-violet-200 dark:ring-violet-400/30"
              >{{ t }}</span>
            </div>
          </div>

          <div class="px-5 md:px-8 py-6 flex flex-col gap-7">
            <div
              v-if="myPlan"
              class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm"
              :class="myPlan.status === 'Concluída' ? 'bg-green-50 dark:bg-emerald-500/10 text-green-900 dark:text-emerald-200 ring-1 ring-green-200 dark:ring-emerald-500/30' : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 ring-1 ring-slate-200 dark:ring-slate-700/60'"
            >
              <span class="font-semibold">No seu plano:</span>
              <span>{{ myPlan.status }} · {{ myPlan.where }}</span>
            </div>

            <section>
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Ementa</h3>
              <p v-if="selected.ementa" class="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">{{ selected.ementa }}</p>
              <p v-else class="text-sm text-slate-400 dark:text-slate-500 italic">Ementa não disponível.</p>
            </section>

            <section class="grid gap-5 lg:grid-cols-3 [&>*]:min-w-0">
              <div>
                <h3 class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-2">
                  <span class="w-2.5 h-2.5 rounded-full ring-2 ring-blue-500"></span>
                  Pré-requisitos <span class="text-slate-400 dark:text-slate-500 font-semibold">{{ detail.pre.length }}</span>
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mb-2">Precisam ser cursadas antes.</p>
                <div v-if="detail.pre.length" class="flex flex-col gap-1.5">
                  <CourseChip v-for="id in detail.pre" :key="id" :id="id" :by-id="byId" @select="select" />
                </div>
                <p v-else class="text-sm text-slate-400 dark:text-slate-500 italic">Nenhum</p>
              </div>

              <div>
                <h3 class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 mb-2">
                  <span class="w-2.5 h-2.5 rounded-full ring-2 ring-purple-500"></span>
                  Co-requisitos <span class="text-slate-400 dark:text-slate-500 font-semibold">{{ detail.co.length }}</span>
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mb-2">Cursadas junto ou antes.</p>
                <div v-if="detail.co.length" class="flex flex-col gap-1.5">
                  <CourseChip v-for="id in detail.co" :key="id" :id="id" :by-id="byId" @select="select" />
                </div>
                <p v-else class="text-sm text-slate-400 dark:text-slate-500 italic">Nenhum</p>
              </div>

              <div>
                <h3 class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-700 dark:text-green-300 mb-2">
                  <span class="w-2.5 h-2.5 rounded-full ring-2 ring-green-500"></span>
                  Pós-requisitos <span class="text-slate-400 dark:text-slate-500 font-semibold">{{ detail.pos.length }}</span>
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mb-2">Disciplinas que esta libera.</p>
                <div v-if="detail.pos.length" class="flex flex-col gap-1.5">
                  <CourseChip v-for="id in detail.pos" :key="id" :id="id" :by-id="byId" @select="select" />
                </div>
                <p v-else class="text-sm text-slate-400 dark:text-slate-500 italic">Nenhuma</p>
              </div>
            </section>

            <section v-if="detail.indirectPre.length || detail.indirectPos.length" class="rounded-2xl bg-slate-50 dark:bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-700/60 p-4 md:p-5">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 class="text-sm font-bold text-slate-800 dark:text-slate-100">Cadeia completa</h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Depende indiretamente de <strong class="text-slate-700 dark:text-slate-200">{{ detail.indirectPre.length }}</strong> disciplina{{ detail.indirectPre.length === 1 ? '' : 's' }}
                    e libera indiretamente <strong class="text-slate-700 dark:text-slate-200">{{ detail.indirectPos.length }}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  @click="showFullChain = !showFullChain"
                  class="h-9 px-3 rounded-lg text-sm font-semibold text-brand-800 dark:text-brand-300 bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-700/60 hover:bg-brand-50 dark:hover:bg-brand-500/15"
                >{{ showFullChain ? 'Ocultar' : 'Ver cadeia' }}</button>
              </div>
              <div v-if="showFullChain" class="grid gap-5 md:grid-cols-2 mt-4 [&>*]:min-w-0">
                <div>
                  <h4 class="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-2">Pré-requisitos indiretos</h4>
                  <div v-if="detail.indirectPre.length" class="flex flex-col gap-1.5">
                    <CourseChip v-for="id in detail.indirectPre" :key="id" :id="id" :by-id="byId" @select="select" />
                  </div>
                  <p v-else class="text-sm text-slate-400 dark:text-slate-500 italic">Nenhum</p>
                </div>
                <div>
                  <h4 class="text-xs font-bold uppercase tracking-wider text-green-700 dark:text-green-300 mb-2">Libera indiretamente</h4>
                  <div v-if="detail.indirectPos.length" class="flex flex-col gap-1.5">
                    <CourseChip v-for="id in detail.indirectPos" :key="id" :id="id" :by-id="byId" @select="select" />
                  </div>
                  <p v-else class="text-sm text-slate-400 dark:text-slate-500 italic">Nenhuma</p>
                </div>
              </div>
            </section>

            <section v-if="selected.forecastTerms.length || selected.termsOffered.length">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Oferta</h3>
              <div class="flex flex-col gap-2 text-sm">
                <p v-if="selected.forecastTerms.length" class="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-200 dark:ring-emerald-500/30">
                  <strong>Previsão de oferta:</strong> {{ selected.forecastTerms.join(', ') }}
                </p>
                <p v-if="selected.termsOffered.length" class="text-slate-600 dark:text-slate-300">
                  <strong class="text-slate-700 dark:text-slate-200">Já ofertada em:</strong> {{ selected.termsOffered.join(', ') }}
                </p>
              </div>
            </section>

            <section v-if="selected.bibliografiaBasica.length || selected.bibliografiaComplementar.length" class="grid gap-5 lg:grid-cols-2 [&>*]:min-w-0">
              <div v-if="selected.bibliografiaBasica.length">
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Bibliografia básica</h3>
                <ul class="flex flex-col gap-1.5 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 marker:text-slate-300 dark:marker:text-slate-600">
                  <li v-for="(b, i) in selected.bibliografiaBasica" :key="i">{{ b }}</li>
                </ul>
              </div>
              <div v-if="selected.bibliografiaComplementar.length">
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Bibliografia complementar</h3>
                <ul class="flex flex-col gap-1.5 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 marker:text-slate-300 dark:marker:text-slate-600">
                  <li v-for="(b, i) in selected.bibliografiaComplementar" :key="i">{{ b }}</li>
                </ul>
              </div>
            </section>
          </div>
        </section>

        <section
          v-else-if="!isMobile"
          class="hidden md:flex items-center justify-center bg-white/60 dark:bg-slate-900/60 rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 text-sm"
        >
          Selecione uma disciplina para ver os detalhes.
        </section>
      </div>
    </div>
  `,
};
