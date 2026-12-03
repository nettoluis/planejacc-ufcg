import { FluxogramaTab } from './components/FluxogramaTab.js';
import { HorasTab } from './components/HorasTab.js';
import { MessageModal } from './components/MessageModal.js';
import { useModal } from './composables/useModal.js';
import { useIsMobile } from './composables/useMediaQuery.js';
import { MobileNav } from './components/mobile/MobileNav.js';

const { createApp, ref } = Vue;

const App = {
  components: { FluxogramaTab, HorasTab, MessageModal, MobileNav },
  setup() {
    const tab = ref('fluxograma');
    const { modalState, closeModal } = useModal();
    const isMobile = useIsMobile();
    return { tab, modalState, closeModal, isMobile };
  },
  template: `
    <div class="h-screen flex flex-col overflow-hidden">
      <header class="relative bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 text-white shadow-lg shadow-brand-950/20 shrink-0">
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
          <nav v-if="!isMobile" class="inline-flex shrink-0 p-1 rounded-xl bg-white/10 ring-1 ring-white/15" aria-label="Seções">
            <button
              @click="tab = 'fluxograma'"
              :class="['px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors', tab === 'fluxograma' ? 'bg-white text-brand-900 shadow-sm' : 'text-brand-100 hover:text-white hover:bg-white/10']"
            >
              Fluxograma
            </button>
            <button
              @click="tab = 'horas'"
              :class="['px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors', tab === 'horas' ? 'bg-white text-brand-900 shadow-sm' : 'text-brand-100 hover:text-white hover:bg-white/10']"
            >
              Horas Complementares
            </button>
          </nav>
        </div>
      </header>

      <main class="flex-1 min-h-0 max-w-full mx-auto p-4 w-full overflow-y-auto flex flex-col">
        <FluxogramaTab v-if="tab === 'fluxograma'" />
        <HorasTab v-if="tab === 'horas'" />
      </main>

      <MobileNav v-if="isMobile" v-model="tab" />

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
