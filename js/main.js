import { FluxogramaTab } from './components/FluxogramaTab.js';
import { HorasTab } from './components/HorasTab.js';
import { DisciplinasTab } from './components/DisciplinasTab.js';
import { MessageModal } from './components/MessageModal.js';
import { useModal } from './composables/useModal.js';
import { useIsMobile } from './composables/useMediaQuery.js';
import { useTheme } from './composables/useTheme.js';
import { MobileNav } from './components/mobile/MobileNav.js';

const { createApp, ref } = Vue;

const App = {
  components: { FluxogramaTab, HorasTab, DisciplinasTab, MessageModal, MobileNav },
  setup() {
    const tab = ref('fluxograma');
    const { modalState, closeModal } = useModal();
    const isMobile = useIsMobile();
    const { isDark, toggleTheme } = useTheme();
    const tabs = [
      { id: 'fluxograma', label: 'Fluxograma' },
      { id: 'disciplinas', label: 'Disciplinas' },
      { id: 'horas', label: 'Horas Complementares' },
    ];
    return { tab, tabs, modalState, closeModal, isMobile, isDark, toggleTheme };
  },
  template: `
    <div class="h-screen flex flex-col overflow-hidden">
      <header class="relative bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 dark:from-slate-950 dark:via-brand-950 dark:to-brand-900 dark:border-b dark:border-white/5 text-white shadow-lg shadow-brand-950/20 shrink-0">
        <div class="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent-400/70 to-transparent"></div>
        <div class="px-4 md:px-6 py-2.5 md:py-3.5 flex items-center justify-between gap-4">
          <div class="flex items-center gap-3 min-w-0">
            <div class="bg-white rounded-xl p-1.5 shadow-sm shrink-0">
              <img src="./assets/ufcg_logo.png" alt="Logo UFCG" class="h-7 md:h-9 w-auto block">
            </div>
            <div class="min-w-0">
              <h1 class="text-lg md:text-xl font-extrabold tracking-tight leading-tight">PlanejaCC</h1>
              <p class="text-[11px] md:text-xs text-brand-200 truncate">Ciência da Computação · UFCG</p>
            </div>
          </div>
          <div class="flex items-center gap-2 md:gap-3 shrink-0">
            <nav v-if="!isMobile" class="inline-flex shrink-0 p-1 rounded-xl bg-white/10 ring-1 ring-white/15" aria-label="Seções">
              <button
                v-for="t in tabs"
                :key="t.id"
                @click="tab = t.id"
                :class="['px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors', tab === t.id ? 'bg-white text-brand-900 shadow-sm' : 'text-brand-100 hover:text-white hover:bg-white/10']"
              >
                {{ t.label }}
              </button>
            </nav>
            <button
              type="button"
              @click="toggleTheme($event)"
              :aria-label="isDark ? 'Ativar tema claro' : 'Ativar tema escuro'"
              :title="isDark ? 'Tema claro' : 'Tema escuro'"
              class="relative shrink-0 w-10 h-10 rounded-xl bg-white/10 ring-1 ring-white/15 hover:bg-white/20 text-white flex items-center justify-center overflow-hidden transition-colors"
            >
              <svg
                class="absolute w-5 h-5 transition-all duration-500"
                :class="isDark ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"
              ><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>
              <svg
                class="absolute w-5 h-5 text-accent-300 transition-all duration-500"
                :class="isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"
              ><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 min-h-0 max-w-full mx-auto p-4 w-full overflow-y-auto flex flex-col">
        <FluxogramaTab v-if="tab === 'fluxograma'" />
        <DisciplinasTab v-if="tab === 'disciplinas'" />
        <HorasTab v-if="tab === 'horas'" />
      </main>

      <MobileNav v-if="isMobile" v-model="tab" />

      <a
        href="https://github.com/nettoluis/planejacc-ufcg"
        target="_blank"
        rel="noopener noreferrer"
        title="Ver o repositório no GitHub"
        aria-label="Ver o repositório no GitHub"
        class="hidden md:flex fixed right-5 bottom-5 z-30 w-11 h-11 rounded-full bg-gradient-to-br from-brand-800 to-brand-950 hover:from-brand-700 hover:to-brand-900 text-white shadow-lg shadow-brand-950/30 ring-1 ring-white/15 items-center justify-center transition hover:scale-105"
      >
        <svg class="w-6 h-6" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
        </svg>
      </a>

      <MessageModal
        :open="modalState.open"
        :title="modalState.title"
        :message="modalState.message"
        :items="modalState.items"
        :variant="modalState.variant"
        @close="closeModal"
      />
    </div>
  `,
};

createApp(App).mount('#app');
