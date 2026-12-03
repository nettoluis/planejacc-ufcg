const { computed } = Vue;

export const MessageModal = {
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, default: 'Aviso' },
    message: { type: String, default: '' },
    items: { type: Array, default: () => [] },
    variant: { type: String, default: 'warning' },
  },
  emits: ['close'],
  setup(props) {
    const style = computed(() =>
      props.variant === 'warning'
        ? { icon: '⚠️', iconBg: 'bg-amber-100 dark:bg-amber-500/15' }
        : { icon: 'ℹ️', iconBg: 'bg-brand-50 dark:bg-brand-500/15' }
    );
    return { style };
  },
  template: `
    <transition name="modal-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 backdrop-blur-sm"
        @click.self="$emit('close')"
      >
        <div role="alertdialog" aria-modal="true" :aria-label="title" class="w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-2xl dark:shadow-black/30 ring-1 ring-slate-900/5 dark:ring-slate-700/60">
          <div class="flex gap-4 p-5 sm:p-6">
            <span
              class="flex items-center justify-center w-10 h-10 rounded-xl text-lg leading-none shrink-0"
              :class="style.iconBg"
            >{{ style.icon }}</span>
            <div class="flex-1 min-w-0">
              <h3 class="font-bold text-slate-900 dark:text-slate-100 text-lg leading-snug">{{ title }}</h3>
              <p class="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{{ message }}</p>
              <ul v-if="items.length" class="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                <li v-for="(item, i) in items" :key="i" class="flex gap-2"><span class="mt-2 w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0"></span><span>{{ item }}</span></li>
              </ul>
            </div>
          </div>
          <div class="flex justify-end px-5 sm:px-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-t border-slate-100 dark:border-slate-800">
            <button
              @click="$emit('close')"
              class="h-10 px-5 rounded-xl bg-brand-900 dark:bg-brand-600 hover:bg-brand-800 dark:hover:bg-brand-500 text-white text-sm font-semibold shadow-sm dark:shadow-black/30 transition-colors"
            >
              Entendi
            </button>
          </div>
        </div>
      </div>
    </transition>
  `,
};
