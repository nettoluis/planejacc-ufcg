import { useActivities } from '../composables/useActivities.js';

export const HorasTab = {
  setup() {
    return useActivities();
  },
  template: `
    <div class="w-full max-w-4xl mx-auto flex flex-col gap-5">

      <div v-if="activitiesLoading" class="flex items-center gap-2.5 rounded-xl border border-brand-100 dark:border-brand-400/30 bg-brand-50 dark:bg-brand-500/15 px-4 py-2.5 text-sm font-medium text-brand-800 dark:text-brand-300">
        <svg class="animate-spin h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Sincronizando critérios de horas complementares...
      </div>
      <div v-else-if="activitiesOffline" class="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-200">
        <div><strong>Aviso:</strong> Não foi possível sincronizar a tabela de critérios. O snapshot offline foi carregado.</div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 shadow-sm dark:shadow-black/30 p-5 sm:p-6">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div>
              <h3 class="font-bold text-slate-900 dark:text-slate-100">Extensão</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Mínimo de 22 créditos</p>
            </div>
            <span
              class="text-xs font-semibold rounded-full px-2.5 py-1 whitespace-nowrap tabular-nums"
              :class="extensaoCredits >= 22 ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-200' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
            >{{ extensaoCredits >= 22 ? 'Concluído' : 'Faltam ' + Math.max(22 - extensaoCredits, 0) + ' cr' }}</span>
          </div>
          <div class="meter" role="progressbar" :aria-valuenow="extensaoCredits" aria-valuemin="0" aria-valuemax="22" aria-label="Créditos de extensão">
            <span class="bg-brand-600" :style="{ width: Math.min((extensaoCredits / 22) * 100, 100) + '%' }"></span>
          </div>
          <p class="mt-3 text-sm text-slate-600 dark:text-slate-300 tabular-nums"><strong class="text-base text-slate-900 dark:text-slate-100">{{ extensaoCredits }}</strong> / 22 créditos acumulados</p>
        </section>

        <section class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 shadow-sm dark:shadow-black/30 p-5 sm:p-6">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div>
              <h3 class="font-bold text-slate-900 dark:text-slate-100">Flexíveis</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Mínimo de 8 créditos</p>
            </div>
            <span
              class="text-xs font-semibold rounded-full px-2.5 py-1 whitespace-nowrap tabular-nums"
              :class="flexivelCredits >= 8 ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-200' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
            >{{ flexivelCredits >= 8 ? 'Concluído' : 'Faltam ' + Math.max(8 - flexivelCredits, 0) + ' cr' }}</span>
          </div>
          <div class="meter" role="progressbar" :aria-valuenow="flexivelCredits" aria-valuemin="0" aria-valuemax="8" aria-label="Créditos flexíveis">
            <span class="bg-emerald-500" :style="{ width: Math.min((flexivelCredits / 8) * 100, 100) + '%' }"></span>
          </div>
          <p class="mt-3 text-sm text-slate-600 dark:text-slate-300 tabular-nums"><strong class="text-base text-slate-900 dark:text-slate-100">{{ flexivelCredits }}</strong> / 8 créditos acumulados</p>
        </section>
      </div>

      <section class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 shadow-sm dark:shadow-black/30 p-5 sm:p-6">
        <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Adicionar atividade</h2>
        <form @submit.prevent="addActivity" class="flex flex-col gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Selecione a atividade</label>
            <select v-model="form.activityId" class="ui-field" required>
              <option disabled value="">Escolha uma atividade</option>
              <option v-for="act in activities" :key="act.id" :value="act.id">
                [{{ act.categoria.toUpperCase() }}] {{ act.desc }}
              </option>
            </select>
          </div>

          <div v-if="selectedActivity" class="rounded-xl bg-brand-50/60 dark:bg-brand-500/10 ring-1 ring-brand-100 dark:ring-brand-400/30 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 space-y-1.5">
            <p><strong class="text-slate-900 dark:text-slate-100">Regra:</strong> {{ selectedActivity.doc }}</p>
            <p v-if="selectedActivity.obs" class="text-rose-700 dark:text-rose-300"><strong>Atenção:</strong> {{ selectedActivity.obs }}</p>
          </div>

          <div v-if="selectedActivity" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-if="selectedActivity.tipoCalc === 'horas'">
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Carga horária (horas)</label>
              <input type="number" v-model.number="form.amount" min="1" class="ui-field" required>
            </div>

            <div v-if="selectedActivity.tipoCalc === 'fixo'">
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Quantidade de {{ selectedActivity.unidadeLabel }}</label>
              <input type="number" v-model.number="form.amount" min="1" class="ui-field" required>
            </div>

            <div v-if="selectedActivity.tipoCalc === 'custom'">
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Créditos concedidos pelo colegiado/comitê</label>
              <input type="number" v-model.number="form.amount" min="1" :max="selectedActivity.maxCreditos" class="ui-field" required>
            </div>

            <div v-if="selectedActivity.id === 13">
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Enquadrar como</label>
              <select v-model="form.customCategory" class="ui-field" required>
                <option value="extensao">Extensão</option>
                <option value="flexivel">Complementar Flexível</option>
              </select>
            </div>
          </div>

          <div class="flex justify-end">
            <button type="submit" :disabled="!selectedActivity" class="h-10 px-6 rounded-xl bg-brand-900 dark:bg-brand-600 hover:bg-brand-800 dark:hover:bg-brand-500 text-white text-sm font-semibold shadow-sm dark:shadow-black/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              Registrar atividade
            </button>
          </div>
        </form>
      </section>

      <section class="hidden md:block rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 shadow-sm dark:shadow-black/30 overflow-hidden">
        <table class="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
          <thead class="bg-slate-50 dark:bg-slate-800">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Atividade</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Categoria</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Valor registrado</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Créditos calculados</th>
              <th scope="col" class="px-6 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400"><span class="sr-only">Ação</span></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-if="myActivities.length === 0">
              <td colspan="5" class="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">Nenhuma atividade registrada ainda.</td>
            </tr>
            <tr v-for="(act, index) in myActivities" :key="index" class="hover:bg-slate-50/70 dark:hover:bg-slate-800/70 transition-colors">
              <td class="px-6 py-3.5 text-sm text-slate-800 dark:text-slate-100">{{ getActName(act.id) }}</td>
              <td class="px-6 py-3.5 text-sm">
                <span
                  class="inline-block px-2 py-0.5 rounded-md text-xs font-semibold capitalize"
                  :class="{'bg-brand-50 dark:bg-brand-500/15 text-brand-800 dark:text-brand-300': act.category === 'extensao', 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-200': act.category === 'flexivel', 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300': act.category !== 'extensao' && act.category !== 'flexivel'}"
                >{{ act.category }}</span>
              </td>
              <td class="px-6 py-3.5 text-sm text-slate-600 dark:text-slate-300 tabular-nums">{{ act.amount }} {{ getAmountLabel(act.id) }}</td>
              <td class="px-6 py-3.5 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">{{ act.computedCredits }} cr</td>
              <td class="px-6 py-3.5 text-right">
                <button @click="removeActivity(index)" class="text-sm font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 transition-colors">Remover</button>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="md:hidden flex flex-col gap-3">
        <div v-if="myActivities.length === 0" class="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-600 px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Nenhuma atividade registrada ainda.
        </div>
        <article
          v-for="(act, index) in myActivities"
          :key="index"
          class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 shadow-sm dark:shadow-black/30 p-4"
        >
          <div class="flex items-start justify-between gap-3">
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">{{ getActName(act.id) }}</h3>
            <span class="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">{{ act.computedCredits }} cr</span>
          </div>
          <div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span
              class="px-2 py-0.5 rounded-md font-semibold capitalize"
              :class="{'bg-brand-50 dark:bg-brand-500/15 text-brand-800 dark:text-brand-300': act.category === 'extensao', 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-200': act.category === 'flexivel', 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300': act.category !== 'extensao' && act.category !== 'flexivel'}"
            >{{ act.category }}</span>
            <span class="tabular-nums">{{ act.amount }} {{ getAmountLabel(act.id) }}</span>
          </div>
          <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button @click="removeActivity(index)" class="text-sm font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 transition-colors">Remover</button>
          </div>
        </article>
      </section>
    </div>
  `,
};
