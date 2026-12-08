# PRISMA — sistema de design institucional

## Referência visual executável

A referência de componentes está em [docs/design-system.html](docs/design-system.html). Para regenerá-la a partir dos estilos reais, execute:

```sh
node scripts/build-design-system.mjs
```

O gerador incorpora os tokens e componentes globais de `src/styles.scss`. A documentação visual não é uma rota pública nem contém projetos demonstrativos.

## Princípios

O PRISMA é um portal de consulta e gestão de projetos acadêmicos da UNIRIO. A interface é híbrida:

- **Público editorial.** Início, catálogo e detalhe do projeto são lidos como uma publicação: faixa azul com título serifado, lista de projetos em linhas, texto corrido em Newsreader, separação por filetes e espaço.
- **Logado, ferramenta.** Meus projetos e administração ficam num shell com menu lateral navy, fundo cinza claro, painéis, tabelas densas e ações em texto. Informação primeiro, sem vitrine.
- **Azul UNIRIO é estrutura.** Faixas, menu, cabeçalho de tabela, links e seleção. Não é enfeite.
- **Verde e vermelho só com significado.** Verde indica situação positiva (inscrições abertas, ativo, sincronizado); vermelho indica falha. Nenhum badge colorido sem significado.
- **Texto factual.** Os textos descrevem funções e dados existentes. Contagem desconhecida aparece como “—”, nunca como zero fictício.

### Antiobjetivos

Falha mesmo que "funcione":

- eyebrow ou slogan acima de títulos;
- gradientes, sombras de enfeite e efeito de vidro;
- cards dentro de cards;
- pílulas decorativas;
- KPI decorativo; números só quando respondem a uma pergunta do usuário;
- ícone ao lado de cada metadado;
- CTA repetido em cada item da lista (o título é o link);
- imagem de reposição para projeto sem capa: sem capa, não há imagem;
- usar a cor da UNIRIO como enfeite (tudo azul, badge colorido sem sentido);
- parecer portal de governo genérico.

## Identidade

Fonte cromática: [Guia rápido da identidade visual da UNIRIO, página 3](https://www.unirio.br/comunicacaosocial/arquivos/arquivos-iv-unirio/copy_of_guiarpidodeaplicaodaidentidadevisualunirio_v1.pdf).

### Tokens

Definidos em `src/styles.scss` (`:root` e `.my-app-dark`).

| Token                    | Claro   | Escuro  | Uso                                           |
| ------------------------ | ------- | ------- | --------------------------------------------- |
| `--unirio-blue`          | #004169 | —       | Marca, links, faixas                          |
| `--unirio-navy`          | #132E53 | —       | Cabeçalho, menu, títulos de lista             |
| `--unirio-cyan`          | #0099CC | —       | Botão de busca da faixa, item ativo do menu   |
| `--primary-color`        | #004169 | #91CCEB | Links, botões e seleção                       |
| `--on-surface`           | #172B3C | #E8EFF5 | Texto principal                               |
| `--on-surface-variant`   | #4A5B6B | #A8BAC9 | Texto complementar                            |
| `--ink-3`                | #7A8896 | #8FA3B5 | Metadados e rodapés                           |
| `--line` / `--line-2`    | #E3E7EB / #EEF1F4 | #2C3E4D / #22323F | Filetes e separadores    |
| `--canvas` / `--surface` | #FFFFFF | #111D28 / #1A2A38 | Leitura e painéis                  |
| `--surface-app`          | #F6F7F9 | #0E1822 | Fundo da área logada                          |
| `--surface-blue`         | #E8F2F8 | #203C50 | Selo informativo, hover de ação secundária    |
| `--band-bg`              | #004169 | #0F3554 | Faixa do público                              |
| `--nav-bg` / `--header-bg` | #132E53 | #0C1A2B | Menu lateral e cabeçalho                    |
| `--table-head-bg` / `--table-head-text` | #F3F7FA / #004169 | #1C3446 / #9FD0EC | Cabeçalho de tabela |
| `--success-bg` / `--success-text` | #E6F4EC / #17663A | #1F3A2A / #8FD6A8 | Situação positiva       |
| `--warning-bg` / `--warning-text` | #FDF3DC / #8A5A00 | #3D3214 / #F3CF7A | Atenção                 |
| `--danger-bg` / `--danger-text`   | #FBE9E9 / #A32020 | #4A1F1F / #FFB4AB | Falha                   |
| `--dot-ok`               | #2A9D5C | #5CC98A | Ponto de “inscrições abertas”                 |

O tema escuro redefine os tokens semânticos; faixa e menu continuam distintos do fundo. A preferência salva do usuário é preservada; o claro é o padrão.

### Imagens

- `src/assets/images/novo-logo.png`: assinatura negativa; usar sobre o azul institucional, sem caixa, filtro ou alteração de proporção.
- `src/assets/images/maxresdefault.jpg`: composição institucional usada no login.
- Capas vêm exclusivamente da API e só aparecem quando existem.

## Tipografia

Fontes auto-hospedadas via `@fontsource` (sem Google Fonts), carregadas por `angular.json`.

- **Newsreader** (`--font-serif`, 400/500): apenas títulos públicos: h1 das faixas, título de cada projeto na lista e corpo do detalhe.
- **Inter** (`--font-sans`, 400/500/600/700): todo o resto, incluindo a área logada.
- Texto base 15 px / 1,55. Metadados 12–13 px. Título de faixa `clamp(34px, 5vw, 52px)`.
- Caixa alta apenas em rótulos curtos como `.section-title`.

## Estrutura

| Elemento        | Regra                                                      |
| --------------- | ---------------------------------------------------------- |
| Container       | `--container-max` 1240 px; margens `--gutter` 20–48 px     |
| Espaçamento     | 4, 8, 12, 16, 24, 32, 48, 64 px                            |
| Raios           | 4 px controles (`--radius-sm`), 6 px (`--radius-md`), 10 px diálogos (`--radius-lg`) |
| Sombra          | Só em overlays; conteúdo usa filetes e espaço              |
| Superfícies     | Sem gradientes e sem efeito de vidro                       |

## Componentes

Todos em `src/styles.scss`, exceto onde indicado.

### Público

- **`.band`**: faixa azul com `h1` serifado branco e `.band__lede`, centralizada no `--container-max` via `--band-inline`. Abre início, catálogo e detalhe; o catálogo usa a variante baixa `editais-band`.
- **`.band-search`**: busca dentro da faixa, com `.band-search__clear` e `.band-search__submit` (botão ciano com texto escuro `#06263D`, contraste AA).
- **`.section-title`**: título de seção em caixa alta, 13 px, com filete inferior.
- **Barra de filtros** (`.edital-filters`, `src/app/modules/editais/components/edital-filters`): Área, Centro / Unidade, Unidade executora, Tipo, Situação, Curso, Ano de vigência e ordenação. Filtros ativos ficam destacados; alterar filtro reinicia a paginação.
- **Linha de projeto** (`.project-row`, `src/app/modules/editais/components/project-row`): linha compacta. Título serifado como link (até 2 linhas), meta tipo · situação · anos · unidade · coordenação em uma linha e resumo em 1 linha. A coluna direita só aparece com “Inscrições abertas” (ponto verde e contagem) ou capa. Títulos passam por `displayTitle`. Sem botão “Ver projeto”.
- **`.status-badge`**: selo de 12 px com ponto. Variantes `--success`, `--warn`, `--danger`, `--info` e `--neutral`. Verde e vermelho só quando o dado tem esse significado.
- **`.text-action`**: ação em texto (link-botão de 32 px), usada em “Editar”, “Ver falhas” e similares.

### Área logada

- **Shell** (`.shell__nav`, `.shell__main`, `.shell-nav__link`, `.shell-nav__link--active`): menu lateral navy com grupos; item ativo com fundo azul e barra ciano interna. No celular o menu vira gaveta.
- **`.shell-title`**: título da página logada, 22 px, peso 600.
- **`.data-panel`**: painel de borda fina, com `.data-toolbar` (busca `.data-toolbar__search` com atalho “/” em `kbd`), `.data-table-wrap` + `.data-table` (cabeçalho azul-claro, linhas com separador e hover, `.data-table__actions`), `.data-footer` com paginação (`.data-footer__pager`) e `.data-state` (com `__title` e `__action`) para carregando, vazio, vazio por busca e erro.
- **`.admin-alert`** (`src/app/modules/admin/pages/admin/admin.component.scss`): aviso vermelho de falha na sincronização, com ação em texto “Ver falhas”.

### Botões e estados

- **`.portal-button`**: ação primária, 44 px mínimo, fundo `--primary-color`. `--secondary` tem borda e fundo de superfície; `--sm` reduz para 32 px em tabelas.
- **`.portal-state`**: aviso de indisponibilidade com “Tentar novamente”, preservando filtros. Sem ícone decorativo.
- **`.skeleton-line`**: carregamento.
- PrimeNG: o preset em `src/styles.ts` aplica cores, raios e controles correspondentes; os botões PrimeNG mantêm cores semânticas.

## Padrões de interação

- **Consulta pública.** O início envia `q` ao catálogo. O título de cada linha leva a `/catalogo/:id`. O formato antigo `?projeto=N` redireciona para essa rota. A API fornece títulos, descrições, datas e totais.
- **Gestão e administração.** Rotas e permissões existentes são preservadas. Tabelas têm cabeçalhos, separadores e rolagem horizontal local. Salvar conteúdo, salvar capa e criar oportunidade são ações distintas junto à sua seção.
- **Autenticação.** Comunidade acadêmica: Google institucional. Administrador: e-mail e senha. Abas por teclado, senha com controle de visibilidade, link de retorno ao portal e acesso ao catálogo sem login.
- **Feedback.** Vazio: informar a ausência e oferecer ajuste de filtros. Vazio por busca ou filtro: “Nenhum resultado para “termo”” com ação de limpar. Erro: “Não foi possível carregar…” com “Tentar novamente”. Campo ausente no detalhe: “Não informado(a)” discreto (`.detail-missing`). Indisponibilidade: aviso contextual e “Tentar novamente”. Erros de leitura já explicados no conteúdo não geram toast duplicado. 404: orientação objetiva e links para início e catálogo.

## Acessibilidade

- Foco visível `:focus-visible` com 3 px `--surface-tint` (branco dentro da `.band`).
- Link para pular ao conteúdo (`.skip-link`).
- Atalho “/” foca a busca nas telas com `.data-toolbar__search`; Escape limpa a busca do catálogo.
- `aria-current` na navegação, labels associados, nomes acessíveis nos botões de ícone, `role=status` em estados e `.sr-only` para rótulos ocultos.
- Botão ciano sempre com texto escuro; indicadores de cor acompanhados de texto.
- Diálogos bloqueiam a rolagem do fundo e fecham por Escape; redução de movimento respeitada.
- Celular: filtros em gaveta, menu lateral em gaveta, tabelas com rolagem local, sem ocultar as ações principais.

## Conteúdo

Texto factual em português brasileiro: “Projetos acadêmicos”, “Buscar”, “Entrar”, “Salvar conteúdo”. Evitar linguagem promocional. Não publicar contatos de suporte, semestre, notícias ou eventos sem fonte.
