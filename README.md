<div align="center">

<img src="assets/ufcg_logo.png" alt="Logo UFCG" height="96">

# PlanejaCC

**Planeje seu curso de Ciência da Computação da UFCG, período por período.**

Monte seu fluxograma arrastando disciplinas, valide pré-requisitos na hora, explore o catálogo de
disciplinas e acompanhe suas horas complementares, tudo no navegador, sem cadastro.

[![Acessar o app](https://img.shields.io/badge/acessar_o_app-planejacc--ufcg.vercel.app-1c2c7a?style=for-the-badge&logo=vercel&logoColor=white)](https://planejacc-ufcg.vercel.app)

![Vue 3](https://img.shields.io/badge/Vue_3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Sem build](https://img.shields.io/badge/build-nenhum-f59e0b?style=flat-square)
![Grade 2023](https://img.shields.io/badge/PPC-2023-7c3aed?style=flat-square)

</div>

---

## ✨ Funcionalidades

<table>
<tr>
<td width="33%" valign="top">

### 🗺️ Fluxograma

- Arraste e solte disciplinas entre períodos (desktop) ou mova com setas e **"Mover para…"** (celular)
- **Validação de pré e co-requisitos** a cada movimento, com a explicação do que impede a mudança
- Passe o mouse numa disciplina para ver o que ela **exige**, o que é **co-requisito** e o que ela **libera**
- Repositório de optativas, com filtro por **trilha** e por **previsão de oferta**
- Marque disciplinas como concluídas, uma a uma ou o período inteiro
- Adicione ou remova períodos e veja os créditos de cada um
- **Baixe o plano em Markdown** (`.md`)

</td>
<td width="33%" valign="top">

### 📚 Disciplinas

- Busca por nome ou código
- **Ementa** e bibliografia básica e complementar
- Pré e co-requisitos, pós-requisitos e a **cadeia completa de dependências**
- Histórico e previsão de **oferta por semestre**
- Mostra o status e o período que você definiu no Fluxograma

</td>
<td width="33%" valign="top">

### ⏱️ Horas Complementares

- Registre atividades e veja os créditos calculados com as regras oficiais
- Barras de progresso para **Extensão** (mín. 22 cr) e **Flexíveis** (mín. 8 cr)
- Respeita limites por atividade e carga horária mínima
- Critérios lidos direto do documento oficial do curso

</td>
</tr>
</table>

### E também

| | |
|---|---|
| 💾 **Salvamento automático** | Seu progresso fica no `localStorage` do navegador. Não precisa de conta nem de botão de salvar. |
| 📱 **Feito para o celular** | Uma interface própria para telas pequenas: um período por vez, troca de período com swipe e barra de abas inferior. |
| 🌗 **Tema claro e escuro** | Segue a preferência do sistema, e a troca usa uma animação circular a partir do botão (View Transitions API). |
| 🔌 **Funciona offline** | Se uma fonte de dados falhar, o app carrega um snapshot embutido e avisa. Nada fica travado. |

---

## 🧭 De onde vêm os dados

O PlanejaCC não tem backend. Ao abrir a página, ele busca os dados do curso em fontes públicas e
os junta no navegador:

```mermaid
flowchart LR
    A["📊 Planilha da grade<br/><i>grade2023 + equivalências</i>"] --> M
    B["📄 Disciplinas JSON<br/><i>ppc-2023-em-dados</i>"] --> M
    C["📅 Plano de oferta<br/><i>CSV publicado</i>"] --> M
    D["📝 Critérios de horas<br/><i>Google Docs</i>"] --> H
    M(["courses.js<br/>junta as fontes"]) --> F["🗺️ Fluxograma"]
    M --> G["📚 Disciplinas"]
    H(["activities.js"]) --> I["⏱️ Horas Complementares"]
    S[("💾 localStorage")] <--> F
    S <--> I
```

| Fonte | O que fornece | Se falhar |
|---|---|---|
| Planilha `grade2023` (Google Sheets, via endpoint gviz) | Estrutura do curso: códigos, períodos, tipos, créditos, requisitos, trilhas | Usa o snapshot offline (`fallback-courses.js`) |
| Aba `equivalências` | Códigos antigos ou renomeados que levam à disciplina atual | Requisitos com código antigo podem não ser resolvidos |
| [`daltonserey/ppc-2023-em-dados`](https://github.com/daltonserey/ppc-2023-em-dados) | Ementa, bibliografia e carga horária | Os detalhes aparecem sem ementa |
| Plano de oferta (CSV publicado) | Semestres em que cada optativa foi ou será ofertada | O filtro de previsão de oferta fica oculto |
| Documento de critérios (Google Docs) | Regras de crédito das horas complementares | Usa o snapshot offline (`fallback-activities.js`) |

A planilha da grade é a fonte oficial da estrutura do curso. As outras só acrescentam
informações, então se uma delas cair o app continua funcionando, só com menos detalhes.

---

## 🚀 Rodando localmente

Não tem `npm install` nem build. O Vue e o Tailwind vêm de CDN e o código é ES Modules puro.
Só é preciso servir os arquivos por HTTP, porque os módulos não carregam via `file://`:

```bash
git clone https://github.com/nettoluis/planejacc-ufcg.git
cd planejacc-ufcg

# qualquer servidor estático serve. Por exemplo:
python3 -m http.server 8000
# ou
npx serve .
```

Depois abra **http://localhost:8000**.

---

## 🏗️ Estrutura do projeto

```text
planejacc-ufcg/
├── index.html                  # shell da página, tokens de design (Tailwind) e estilos globais
├── assets/
│   └── ufcg_logo.png
└── js/
    ├── main.js                 # app raiz: cabeçalho, abas e tema
    ├── components/
    │   ├── FluxogramaTab.js    # escolhe o board de desktop ou de celular
    │   ├── DisciplinasTab.js   # catálogo e painel de detalhes
    │   ├── HorasTab.js         # horas complementares
    │   ├── CourseCard.js, CourseDetailsModal.js, MessageModal.js
    │   ├── desktop/            # DesktopBoard: colunas com drag-and-drop
    │   └── mobile/             # MobileBoard, MobileNav, FilterSheet, MoveSheet…
    ├── composables/
    │   ├── useCourses.js       # estado do fluxograma, filtros e validação de movimentos
    │   ├── useActivities.js    # atividades e cálculo de créditos
    │   ├── useTheme.js         # tema claro/escuro com View Transitions
    │   └── useMediaQuery.js, useModal.js
    ├── data/
    │   ├── *-source.js         # busca e interpretação de cada fonte externa
    │   ├── courses.js          # junta as fontes do curso
    │   ├── activities.js       # junta os critérios das horas
    │   ├── fallback-*.js       # snapshots offline
    │   └── session-storage.js  # persistência no localStorage
    └── util/                   # CSV, normalização de texto, exportação Markdown
```

O Fluxograma tem um único estado (`useCourses`), compartilhado entre os boards de desktop e de
celular via `provide`/`inject`. Por isso redimensionar a janela não perde nenhuma alteração.

---

## 🛣️ Próximos passos

- [ ] **Período de ingresso**: mostrar o semestre real de cada período (ex.: 5º período → 26.1)
- [ ] **Oferta por semestre planejado**: avisar quando uma optativa não deve ser ofertada no semestre em que foi planejada
- [ ] **Login e sincronização**: o mesmo plano no celular e no PC

---

## 🤝 Contribuindo

Sugestões, correções de dados e pull requests são bem-vindos. Se encontrar uma disciplina com
requisito errado ou uma regra de horas desatualizada, abra uma
[issue](https://github.com/nettoluis/planejacc-ufcg/issues).

1. Faça um fork do repositório
2. Crie uma branch (`git checkout -b feat/minha-ideia`)
3. Faça commit das alterações e abra um pull request

---

<div align="center">

Feito para quem estuda Ciência da Computação na UFCG 💙

<sub>Projeto independente, sem vínculo oficial com a UFCG ou com a coordenação do curso.<br/>
Sempre confira seu planejamento com a coordenação.</sub>

</div>
