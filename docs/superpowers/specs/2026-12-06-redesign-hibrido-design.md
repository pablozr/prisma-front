# Redesign híbrido do PRISMA (Fase 5)

Data: 2026-12-06 · Status: aprovado no mockup v2, aguardando aprovação deste documento

## Intenção

A interface atual funciona, mas tem cara de "gerada": fonte de sistema genérica, rótulos-sobrancelha e slogans, cards dentro de cards, chips e pílulas por toda parte, botões "Ver projeto" repetidos, metadados com ícone + rótulo, cards de KPI decorativos, imagens de placeholder dominando o catálogo (pior no celular), um detalhe com seis blocos de mesmo peso, "Meus projetos" como vitrine de cards e o aviso de sincronização com falha escondido num canto do admin.

O objetivo é modernizar mantendo o padrão institucional da UNIRIO: algo que pareça feito por uma pessoa com critério, com a cor da universidade bem presente, e não um template.

## Objetivos

- Área pública (início, catálogo, detalhe) com **linguagem editorial**: tipografia com hierarquia clara, lista legível, leitura confortável.
- Área logada (Meus projetos, admin) com **linguagem de ferramenta**: densa, escaneável, ações claras.
- Azul UNIRIO como cor estrutural (cabeçalho, faixas de título, menu lateral, cabeçalho de tabela); verde e vermelho só onde significam algo (inscrições abertas, status, falha).
- Detalhe do projeto com URL própria (compartilhável e indexável).
- Manter acessibilidade (contraste AA, foco visível, navegação por teclado) e o tema escuro.
- Funcionar bem no celular, que é onde o catálogo mais sofre hoje.

## Não objetivos

- Nenhuma mudança de backend ou contrato de API nesta fase.
- Inscrição em cursos (Fase 3, aguardando DTIC).
- Botão "Sincronizar agora" no admin: não há endpoint que dispare a sincronização. O banner de falha leva só a "Ver falhas".
- Novas funcionalidades de produto. Isto é visual e de organização de tela; o comportamento da Fase 4 (busca, filtros, URL do catálogo, Escape etc.) se mantém.
- Trocar o PrimeNG.

## Antiobjetivos (falha mesmo se "funcionar")

- Parecer gov.br (o usuário vetou explicitamente).
- Voltar ao "AI slop": eyebrow/slogan, cards em cards, pílulas decorativas, gradientes, sombras de enfeite, ícone ao lado de cada metadado, CTA repetido por item, imagem de placeholder, KPI decorativo.
- Cor UNIRIO usada como enfeite em vez de estrutura (ex.: tudo azul, ou badges coloridos sem significado).

## Restrições

- Angular 19 + PrimeNG 19 (`@primeng/themes`), componentes standalone, rotas lazy em `src/app/app.routes.ts`.
- Tokens já existentes em `src/styles.scss` (`--unirio-blue` #004169, `--unirio-navy` #132e53, `--unirio-cyan` #0099cc, `--on-surface`, `--surface-blue`, cores de status, raios). Evoluir esses tokens, não criar um sistema paralelo. O tema escuro (classe `.my-app-dark` no mesmo arquivo) precisa de valores correspondentes para os novos tokens.
- `.status-badge` global (`--success`, `--warn`, `--danger`, `--info`, `--neutral`) continua sendo o único selo de status.
- `DESIGN_SYSTEM.md` e `scripts/build-design-system.mjs` → `docs/design-system.html` devem ser atualizados para refletir a nova linguagem.
- Verificação do front: `npx tsc -p tsconfig.app.json --noEmit` (e o tsconfig de spec), Karma headless (hoje 69/69) e `npm run build`.

## Abordagens consideradas

| | Abordagem | Troca |
|---|---|---|
| A | Editorial em tudo | Bonito no público, mas lento e espaçoso demais para o admin, que é trabalho de tabela. |
| B | Ferramenta de produto em tudo | Ótimo no admin, mas o catálogo fica frio, com cara de sistema interno, para quem só quer achar um projeto. |
| **C** | **Híbrido (escolhida)** | Público editorial, logado ferramenta, mesmos tokens e mesma marca. Custa manter duas "gramáticas" de layout, mas cada uma serve o seu público. |

O usuário escolheu C e aprovou o mockup v2 (com mais cor UNIRIO). Registro: decisão xemnas D:d258c726.

## Linguagem visual decidida (mockup v2)

### Base

- **Fontes:** Newsreader (serifada) só em títulos públicos e texto de leitura do detalhe; Inter (sans) em todo o resto, inclusive toda a área logada.
- Sem gradientes (remover `--accent-gradient` do uso). Sem sombras, exceto em overlays (menus, diálogos, painel de select).
- Separação por filetes e espaço, não por caixas. Filete de seção: 3px `--unirio-blue` no topo.

### Cabeçalho público

- Fundo navy, marca "UNIRIO | Prisma" em branco.
- Navegação: Início e Projetos (o "Sobre" do mockup sai: não existe essa página; decisão minha). Item ativo com sublinhado ciano. Os links de área logada que o cabeçalho já mostra conforme o papel (Meus projetos, Admin) continuam.
- "Entrar" como botão azul. Logado: o lugar do "Entrar" vira acesso à área logada (nome/menu), mantendo o comportamento atual de sessão.
- Mantém o link "pular para o conteúdo" (`#conteudo`) e o link para unirio.br.

### Catálogo (`/catalogo`)

- **Faixa azul** (#004169) com título serifado branco grande: "Projetos de pesquisa, ensino e extensão da UNIRIO".
- A contagem entra na frase de apoio ("40 projetos em andamento ou concluídos, com dados vindos do SIE. Procure por tema, unidade ou coordenação.").
- Busca dentro da faixa, com botão "Buscar" ciano.
- **Barra de filtros** como linha de texto (Tipo, Unidade, Área, Situação, "Com inscrições abertas") com filete azul de 3px por cima; filtro ativo vira chip removível. No celular, mantém a gaveta de filtros da Fase 4. Linha de resultado: "12 resultados · Mais recentes ▾".
- **Projetos em lista, não cards.** Cada item:
  - coluna de meta à esquerda: tipo em caixa alta azul, anos, código do processo;
  - título serifado navy como link (o item inteiro não é um botão; sem "Ver projeto");
  - descrição curta, depois "Unidade · Coordenação";
  - coluna direita: "● Inscrições abertas" (ponto verde) com prazo, **ou** miniatura só quando o projeto tem imagem real. Sem placeholder.
- Paginação simples no fim da lista.

### Detalhe do projeto (rota nova `/catalogo/:id`)

- Página própria substitui o `details-dialog`. Usa `GET /projects/{project_id}` que já existe.
- `?projeto=N` no catálogo (formato atual em `catalogue-url.utils.ts`) redireciona para `/catalogo/N`, para não quebrar links já compartilhados.
- **Faixa azul** com breadcrumb (Catálogo › título), tipo, título serifado e lede.
- Abaixo, grade de duas colunas:
  - esquerda: **chamada da oportunidade** (fundo `--surface-blue`, filete ciano à esquerda, um único link "Como participar") quando houver inscrição aberta; depois "Sobre o projeto" em texto serifado de leitura;
  - direita: `dl` de fatos com filete azul no topo: Coordenação, Unidade, Período, Situação (`.status-badge`), Áreas (links que voltam ao catálogo filtrado).
- O registro institucional (processo, origem SIE, atualização) vira uma linha de rodapé discreta.
- No celular, as colunas empilham: fatos logo depois da chamada.
- `title` da rota: "<título do projeto> · PRISMA — UNIRIO".

### Início (`/home`), entrar e 404

- Mesma linguagem editorial do catálogo: cabeçalho navy, faixa azul com título serifado, sem eyebrow/slogan, sem cards decorativos. O conteúdo atual é reorganizado nessa gramática; o que for enchimento sai.
- Entrar e 404 recebem só a base (fontes, cores, botões); sem reestruturação.

### Área logada (Meus projetos e admin)

- **Menu lateral navy** fixo no desktop, com seções:
  - Gestão: Meus projetos
  - Administração (só admin): Visão geral, Usuários, Projetos, Sincronizações
  - Site: Ver catálogo público
  - Item ativo: fundo azul com barra ciano interna à esquerda.
  - No celular, o menu vira gaveta (pode reaproveitar o `app-sidebar`/Drawer existente).
- Fundo da área principal cinza claro; título navy.
- **Admin:**
  - banner vermelho quando a última sincronização com o SIE falhou, com ação "Ver falhas" (sem "Sincronizar agora", ver Não objetivos);
  - faixa de números simples, não cards: Projetos (total / ocultos), Usuários (total / ativos), Última sincronização (status + quando), a partir dos dados que o admin já carrega;
  - painel com abas (Usuários, Projetos, Sincronizações); as abas também respondem aos itens do menu lateral;
  - busca com atalho "/" para focar, filtro de Papel, tabela densa com cabeçalho azul-claro, `.status-badge` com ponto e ação "Editar" em texto.
- **Meus projetos:** vira tabela no mesmo padrão (título, tipo, situação, atualização, ação "Editar"), substituindo os cards de vitrine. Edição continua como está hoje (mesmo editor e mesmas regras).

## O que fica para quem constrói

- Hospedagem das fontes: recomendado auto-hospedar (ex.: `@fontsource/newsreader` e `@fontsource/inter`) em vez do Google Fonts, por privacidade e por não depender de terceiros. Carregar só os pesos usados.
- Como estruturar o layout logado (componente de shell com `<router-outlet>` aninhado ou componente de layout incluído em cada página).
- Se as abas do admin passam a ser sub-rotas (`/admin/usuarios` etc.) ou continuam estado local sincronizado com o menu. Preferência: sub-rota ou query param, para o item do menu poder ser link.
- Preset do PrimeNG: ajustar o tema (`@primeng/themes`) para os tokens novos em vez de sobrescrever classe por classe.
- Valores exatos do tema escuro para os novos tokens (faixas azuis e menu navy precisam continuar distintos do fundo escuro, com contraste AA).
- Ordem de entrega sugerida: base (tokens, fontes, cabeçalho) → catálogo → detalhe com rota → área logada (shell + admin) → Meus projetos → início → design system.
- Testes: atualizar specs afetadas (catálogo, admin, professor-projects, URL do catálogo) e adicionar specs para a rota de detalhe e para o redirecionamento de `?projeto=`.

## Referência

- Mockup aprovado (temporário, não commitar): `src/assets/mockup-hibrido.html` (v2). Será apagado antes de qualquer commit; este documento é a referência que fica.
