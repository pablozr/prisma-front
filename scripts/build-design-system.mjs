import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { createRequire } from "node:module";

// Use the Sass compiler already supplied by Angular's build tooling.
const require = createRequire(import.meta.url);
const buildRequire = createRequire(require.resolve("@angular-devkit/build-angular/package.json"));
const { compile } = buildRequire("sass");

const root = fileURLToPath(new URL("../", import.meta.url));
const sharedCss = compile(join(root, "src/styles.scss")).css.replace(
  /@import[^;]+;/g,
  "",
);
const logo = readFileSync(
  join(root, "src/assets/images/novo-logo.png"),
).toString("base64");
const tokens = [
  ["Azul institucional", "--unirio-blue", "#004169"],
  ["Azul de apoio", "--unirio-navy", "#132E53"],
  ["Ciano institucional", "--unirio-cyan", "#0099CC"],
  ["Texto principal", "--on-surface", "#172B3C"],
  ["Texto complementar", "--on-surface-variant", "#4A5B6B"],
  ["Metadados", "--ink-3", "#7A8896"],
  ["Filete", "--line", "#E3E7EB"],
  ["Fundo da área logada", "--surface-app", "#F6F7F9"],
  ["Faixa pública", "--band-bg", "#004169"],
  ["Menu e cabeçalho", "--nav-bg", "#132E53"],
  ["Cabeçalho de tabela", "--table-head-bg", "#F3F7FA"],
  ["Situação positiva", "--success-bg", "#E6F4EC"],
  ["Atenção", "--warning-bg", "#FDF3DC"],
  ["Falha", "--danger-bg", "#FBE9E9"],
];
const fontFaces = [
  ["Inter", 400, "inter"],
  ["Inter", 500, "inter"],
  ["Inter", 600, "inter"],
  ["Newsreader", 400, "newsreader"],
  ["Newsreader", 500, "newsreader"],
]
  .map(
    ([family, weight, pkg]) =>
      `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;font-display:swap;src:url("../node_modules/@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2") format("woff2")}`,
  )
  .join("");
const html = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PRISMA — Sistema de design</title>
<style>
${fontFaces}
${sharedCss}
.ds-masthead{background:#004169;color:white;padding:26px max(24px,calc((100vw - 1120px)/2));display:flex;align-items:center;gap:28px}.ds-masthead img{width:160px;height:auto}.ds-masthead strong{border-left:1px solid #ffffff66;padding-left:28px;font-size:22px;letter-spacing:.05em}.ds-masthead span{font-size:13px;font-weight:400;display:block;letter-spacing:0;color:#d0e3ed}.ds-nav{border-bottom:1px solid var(--outline-variant);padding:0 max(24px,calc((100vw - 1120px)/2));display:flex;gap:25px;align-items:center;flex-wrap:wrap}.ds-nav a{padding:14px 0;font-size:13px}.ds-nav button{margin-left:auto;background:transparent;color:var(--primary-color);border:1px solid var(--outline);border-radius:4px;padding:7px 12px;font-size:12px}.ds-main{max-width:1168px;margin:auto;padding:40px 24px 70px}.ds-main>header{border-bottom:1px solid var(--outline-variant);padding-bottom:28px}.ds-main h1{font-size:36px;font-weight:600;margin-bottom:14px}.ds-main>header p{max-width:70ch;color:var(--on-surface-variant);font-size:15px}.ds-section{padding:32px 0;border-bottom:1px solid var(--outline-variant);display:grid;grid-template-columns:220px 1fr;gap:40px}.ds-section h2{font-size:20px;font-weight:600}.ds-section>div>p{font-size:14px;color:var(--on-surface-variant)}.ds-section h3{font-size:18px;font-weight:600}.ds-palette{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.ds-swatch{height:64px;border:1px solid var(--outline-variant);margin-bottom:10px}.ds-palette strong{font-size:13px;display:block}.ds-palette code{font-size:11px;color:var(--on-surface-variant);display:block;margin-top:3px}.ds-table{border-collapse:collapse;width:100%;font-size:14px}.ds-table th{font-size:12px;color:var(--on-surface-variant);font-weight:600;background:var(--surface-soft);text-align:left}.ds-table th,.ds-table td{border-bottom:1px solid var(--outline-variant);padding:14px 12px;vertical-align:top}.ds-type-title{font-size:34px;line-height:1.2;font-weight:600;letter-spacing:-.035em}.ds-type-section{font-size:24px;font-weight:600}.ds-type-body{font-size:16px;line-height:1.7}.ds-type-meta{font-size:12px;color:var(--on-surface-variant)}.ds-actions{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.ds-form{max-width:470px;display:grid;gap:8px;margin-top:25px}.ds-form label{font-size:14px;font-weight:600}.ds-form input{min-height:46px;border:1px solid var(--outline);border-radius:4px;background:var(--surface);color:var(--on-surface);padding:12px}.ds-form small{font-size:12px;color:var(--on-surface-variant)}.ds-note{border-left:3px solid var(--primary-color);background:var(--surface-soft);padding:18px 20px;font-size:14px}.ds-list{list-style:none;padding:0;margin:0}.ds-list li{padding:17px 0;border-top:1px solid var(--outline-variant)}.ds-list strong{display:block;font-size:15px;margin-bottom:6px}.ds-list span{font-size:14px;color:var(--on-surface-variant)}.ds-spacing{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap}.ds-spacing>div{display:grid;gap:8px;font-size:12px}.ds-spacing i{display:block;background:var(--primary-color);width:28px}.ds-dialog{max-width:460px;width:calc(100vw - 40px);padding:30px;border:1px solid var(--outline-variant);border-radius:10px;background:var(--surface);color:var(--on-surface);box-shadow:var(--shadow-lg)}.ds-dialog::backdrop{background:#10243588}.ds-dialog p{font-size:14px;color:var(--on-surface-variant)}.ds-footer{font-size:12px;color:var(--on-surface-variant);margin-top:24px}
.ds-row{display:grid;grid-template-columns:140px minmax(0,1fr) 150px;gap:24px;padding:22px 0;border-bottom:1px solid var(--line)}.ds-row__meta{display:flex;flex-direction:column;color:var(--ink-3);font-size:13px;line-height:1.7}.ds-row__meta b{color:var(--unirio-blue);font-size:12px;letter-spacing:.05em;text-transform:uppercase}.ds-row h3{margin:0 0 8px;font-family:var(--font-serif);font-size:22px;font-weight:500;line-height:1.2}.ds-row h3 a{color:var(--unirio-navy);text-decoration:none}.ds-row p{margin:0 0 8px;color:var(--ink-2);font-size:14px}.ds-row__open{display:flex;align-items:center;gap:8px;color:var(--success-text);font-size:13px;font-weight:600}.ds-row__open i{width:8px;height:8px;border-radius:50%;background:var(--dot-ok)}.ds-alert{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border:1px solid #efc6c6;border-radius:8px;background:var(--danger-bg);color:#6e1a1a;font-size:14px}.ds-alert p{margin:0}.my-app-dark .ds-alert{color:var(--danger-text);border-color:color-mix(in srgb,var(--danger-text) 40%,transparent)}.ds-stack{display:grid;gap:24px}.ds-sub{font-size:12px;font-weight:600;color:var(--on-surface-variant);margin:0 0 8px}.ds-badges{display:flex;gap:10px;flex-wrap:wrap}.ds-band{border-radius:8px;overflow:hidden}.ds-band .band{padding:32px 28px}
@media(max-width:700px){.ds-section{grid-template-columns:1fr;gap:16px}.ds-palette{grid-template-columns:repeat(2,1fr)}.ds-masthead{gap:18px}.ds-masthead img{width:120px}.ds-masthead strong{font-size:18px;padding-left:18px}.ds-nav{gap:15px}.ds-nav button{margin:8px 0}.ds-main h1{font-size:28px}}
</style></head>
<body>
<header class="ds-masthead"><img src="data:image/png;base64,${logo}" alt="UNIRIO"><strong>PRISMA<span>Sistema de design institucional</span></strong></header>
<nav class="ds-nav" aria-label="Seções da referência"><a href="#identidade">Identidade</a><a href="#tipografia">Tipografia</a><a href="#componentes">Componentes</a><a href="#linguagem">Linguagem híbrida</a><a href="#conteudo">Conteúdo</a><button id="theme" type="button" aria-pressed="false">Alternar tema</button></nav>
<main class="ds-main">
<header><h1>Referência de interface</h1><p>Fundamentos e componentes do portal acadêmico. Esta página utiliza os tokens reais do projeto e demonstra seus estados; não contém publicações ou dados institucionais simulados.</p></header>
<section class="ds-section" id="identidade"><h2>01 / Identidade</h2><div><div class="ds-palette">${tokens.map(([name, token, hex]) => `<div><div class="ds-swatch" style="background:var(${token})"></div><strong>${name}</strong><code>${token}</code><code>Claro: ${hex}</code></div>`).join("")}</div><p style="margin-top:24px">Marca negativa sobre azul UNIRIO, proporção preservada, sem caixa ou efeitos adicionais. As cores de interface são semânticas e mudam com o tema.</p></div></section>
<section class="ds-section" id="tipografia"><h2>02 / Tipografia</h2><div><table class="ds-table"><thead><tr><th>Estilo</th><th>Aplicação</th></tr></thead><tbody><tr><td class="ds-type-title" style="font-family:var(--font-serif);font-weight:500;letter-spacing:-.01em">Projetos acadêmicos</td><td>Newsreader / títulos públicos / 500</td></tr><tr><td class="ds-type-section">Painel de gestão</td><td>Inter / área logada / 22 px / 600</td></tr><tr><td class="ds-type-body">Consulta pública aos projetos da universidade.</td><td>Texto / 16 px / 1,7</td></tr><tr><td class="ds-type-meta">Período · Unidade · Responsáveis</td><td>Metadados / 12–13 px</td></tr></tbody></table></div></section>
<section class="ds-section"><h2>03 / Espaçamento</h2><div><div class="ds-spacing">${[4, 8, 12, 16, 24, 32, 48, 64].map((n) => `<div><i style="height:${n}px"></i><span>${n} px</span></div>`).join("")}</div><p style="margin-top:24px">Container de 1240 px; margens responsivas de 20 a 48 px. Raios de 4 px para controles, 6 px para agrupamentos e 10 px para diálogos. Separadores e espaço organizam o conteúdo.</p></div></section>
<section class="ds-section" id="componentes"><h2>04 / Componentes</h2><div><div class="ds-actions"><button class="portal-button" type="button" id="open-dialog">Abrir exemplo de diálogo</button><button class="portal-button portal-button--secondary" type="button" id="clear">Limpar campo</button><button class="portal-button" type="button" disabled>Indisponível</button></div><div class="ds-form"><label for="example">Campo de exemplo</label><input id="example" type="text" aria-describedby="field-help" placeholder="Digite para conferir o estado de foco"><small id="field-help">Use Tab para percorrer os controles e verificar o foco visível.</small></div><p class="ds-note" style="margin-top:24px">Aviso contextual: informar a situação, sua consequência e o próximo passo. Erros de leitura não devem parecer resultados vazios.</p></div></section>
<section class="ds-section" id="linguagem"><h2>05 / Linguagem híbrida</h2><div class="ds-stack">
<div><p class="ds-sub">Faixa pública (.band + .band-search)</p><div class="ds-band"><div class="band"><h1>Projetos acadêmicos</h1><p class="band__lede">Consulta pública aos projetos da universidade.</p><form class="band-search" role="search" onsubmit="return false"><label class="sr-only" for="ds-search">Buscar projetos</label><input id="ds-search" type="search" placeholder="Título, unidade ou coordenação"><button type="submit" class="band-search__submit">Buscar</button></form></div></div></div>
<div><p class="ds-sub">Título de seção</p><h2 class="section-title">Projetos publicados</h2></div>
<div><p class="ds-sub">Linha de projeto</p><article class="ds-row"><div class="ds-row__meta"><b>Extensão</b><span>2023–2025</span><span>23102.000000/2023-00</span></div><div><h3><a href="#linguagem">Título completo do projeto, sem truncamento</a></h3><p>Resumo curto em até três linhas, com a descrição vinda do cadastro.</p><p style="color:var(--ink-3);font-size:13px">Unidade · Coordenação</p></div><div><p class="ds-row__open"><i aria-hidden="true"></i>Inscrições abertas</p><p style="margin:2px 0 0 16px;color:var(--ink-3);font-size:13px">2 oportunidades</p></div></article></div>
<div><p class="ds-sub">Selos de situação</p><div class="ds-badges"><span class="status-badge status-badge--success">Ativo</span><span class="status-badge status-badge--warn">Pendente</span><span class="status-badge status-badge--danger">Falhou</span><span class="status-badge status-badge--info">Administrador</span><span class="status-badge status-badge--neutral">Oculto</span></div></div>
<div><p class="ds-sub">Aviso de falha (.admin-alert)</p><div class="ds-alert"><p>A última sincronização com o SIE falhou.</p><button type="button" class="text-action">Ver falhas</button></div></div>
<div><p class="ds-sub">Painel de dados (.data-panel + .data-table)</p><div class="data-panel"><div class="data-toolbar"><div class="data-toolbar__search"><input type="search" aria-label="Buscar" placeholder="Buscar"><kbd>/</kbd></div></div><div class="data-table-wrap"><table class="data-table"><thead><tr><th>Título</th><th>Tipo</th><th>Situação</th><th>Publicado em</th><th></th></tr></thead><tbody><tr><td>Projeto de exemplo<small>Processo 0000/0000</small></td><td>Extensão</td><td><span class="status-badge status-badge--success">Publicado</span></td><td>01/03/2025</td><td><div class="data-table__actions"><button type="button" class="text-action">Editar</button></div></td></tr><tr><td>Outro projeto<small>Processo 0000/0001</small></td><td>Pesquisa</td><td><span class="status-badge status-badge--neutral">Oculto</span></td><td>12/05/2025</td><td><div class="data-table__actions"><button type="button" class="text-action">Editar</button></div></td></tr></tbody></table></div><div class="data-footer"><span>2 de 2 registros</span><div class="data-footer__pager"><button type="button" class="portal-button portal-button--secondary portal-button--sm" disabled>Anterior</button><button type="button" class="portal-button portal-button--secondary portal-button--sm" disabled>Próxima</button></div></div></div></div>
</div></section>
<section class="ds-section" id="conteudo"><h2>06 / Informação</h2><div><ul class="ds-list"><li><strong>Listas de publicações</strong><span>Tipo → título completo → resumo → unidade. A ação abre os detalhes do registro.</span></li><li><strong>Formulários de gestão</strong><span>Labels associados, seções por finalidade, ação de salvar junto ao conteúdo editável.</span></li><li><strong>Tabelas administrativas</strong><span>Cabeçalho explícito, separadores por linha e rolagem horizontal restrita à tabela.</span></li><li><strong>Imagens</strong><span>Materiais institucionais existentes e capas publicadas pela API. Sem substitutos fictícios.</span></li></ul></div></section>
<section class="ds-section"><h2>07 / Texto</h2><div><table class="ds-table"><thead><tr><th>Contexto</th><th>Texto</th></tr></thead><tbody><tr><td>Busca</td><td>Buscar no catálogo</td></tr><tr><td>Autenticação</td><td>Entrar no PRISMA</td></tr><tr><td>Gestão</td><td>Salvar conteúdo</td></tr><tr><td>Falha de consulta</td><td>Consulta temporariamente indisponível</td></tr><tr><td>Ausência de dado</td><td>Não informado</td></tr></tbody></table></div></section>
<p class="ds-footer">Gerado por scripts/build-design-system.mjs a partir de src/styles.scss. Regras de aplicação em DESIGN_SYSTEM.md.</p>
</main>
<dialog class="ds-dialog" id="sample-dialog" aria-labelledby="dialog-title"><h2 id="dialog-title">Diálogo de referência</h2><p>Este é um exemplo de componente. A interação não altera dados do portal.</p><form method="dialog"><button class="portal-button" type="submit">Fechar</button></form></dialog>
<script>
document.getElementById('theme').addEventListener('click', function(){const dark=document.documentElement.classList.toggle('my-app-dark');this.setAttribute('aria-pressed',String(dark))});
document.getElementById('open-dialog').addEventListener('click',()=>document.getElementById('sample-dialog').showModal());
document.getElementById('clear').addEventListener('click',()=>{const field=document.getElementById('example');field.value='';field.focus()});
</script>
</body></html>`;
mkdirSync(join(root, "docs"), { recursive: true });
writeFileSync(join(root, "docs/design-system.html"), html);
console.log("Generated docs/design-system.html from the shared styles.");
