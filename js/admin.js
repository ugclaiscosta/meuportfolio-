/* =====================================================================
   PAINEL DA LAÍS
   1. confere a sessão   2. lê as tabelas   3. monta cada aba
   Tudo o que vem do banco passa por esc() antes de ir para a tela.
   ===================================================================== */
(async function () {
'use strict';

/* ============ 1. SESSÃO: a primeira coisa de todas ============ */
const LOGIN = '../login/';
const app = document.getElementById('app');
const mostraPagina = () => document.documentElement.classList.remove('conferindo');
if (!window.banco) {
  app.innerHTML = '<div class="erro-geral"><p class="logo">Laís <em>Costa</em></p><p>Não consegui carregar o painel. Confira a internet e tente de novo.</p><button class="btn btn-main" onclick="location.reload()">Tentar de novo</button></div>';
  mostraPagina();
  return;
}
let sessao = null;
try { sessao = (await banco.auth.getSession()).data.session; } catch (e) { sessao = null; }
if (!sessao) { location.replace(LOGIN); return; }
banco.auth.onAuthStateChange(evento => { if (evento === 'SIGNED_OUT') location.replace(LOGIN); });
/* Se a pessoa saiu e apertou "voltar" no navegador, confere de novo */
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

/* ============ 2. FERRAMENTAS ============ */
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* A biblioteca usa <b> e <em>: só estes dois passam */
const rico = t => esc(t).replace(/&lt;(\/?)(b|em)&gt;/g, '<$1$2>');
const simples = t => String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const numero = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const divide = (a, b) => b > 0 ? a / b : 0;
const soma = (lista, f) => lista.reduce((t, x) => t + numero(f(x)), 0);
const reais = v => numero(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
const ehExemplo = t => /^exemplo:/i.test(String(t || '').trim());

const doisDig = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + doisDig(d.getMonth() + 1) + '-' + doisDig(d.getDate());
const hojeISO = () => iso(new Date());
const deISO = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
const dataBR = s => { const d = deISO(s); return d ? d.toLocaleDateString('pt-BR') : ''; };
/* Quantos dias faltam (negativo = já passou) */
const faltam = s => {
  const d = deISO(s), h = new Date();
  return d ? Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5) : null;
};

const TRACOS = {
  video: '<rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="M15.5 11l5.5-3v8l-5.5-3z"/>',
  marcas: '<path d="M4 20V8l8-4 8 4v12M3 20h18M9 20v-5h6v5M9 10.5h.01M15 10.5h.01"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  campanhas: '<path d="M4 10v4h3l8 4V6l-8 4zM18.5 9.5a4 4 0 0 1 0 5M7.5 14l1.200 5"/>',
  checklist: '<path d="M4 6.5L5.5 8 8 5M4 16.5L5.5 18 8 15M12 7h8M12 17h8"/>',
  sair: '<path d="M14 4h3a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-3M10 8l-4 4 4 4M6 12h9"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  olho: '<path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  olhofechado: '<path d="M4 4l16 16M9.500 5.800A9.600 9.600 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a16 16 0 0 1-3 3.700M6.500 7.500A15.500 15.500 0 0 0 2.500 12S6 18.500 12 18.500a9.500 9.500 0 0 0 4-.9"/>',
  lapis: '<path d="M4 20l1-4.500L16 4.500 19.500 8 8.500 19z"/>',
  lixo: '<path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  alca: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.6"/>',
  baixar: '<path d="M12 4v11M7.500 11l4.500 4.500L16.500 11M5 20h14"/>',
  whatsapp: '<path d="M3 21l1.700-4.600A8.500 8.500 0 1 1 8 19.600z"/><path d="M9 9.500c.3 2 2.200 4.200 4.600 4.800l1.200-1.200 1.800.8c-.2 1.200-1.100 1.900-2.300 1.900-3.400 0-6.400-3-6.400-6.400 0-1.200.7-2.100 1.900-2.300l.8 1.800z"/>',
  esquerda: '<path d="M14.500 6l-6 6 6 6"/>',
  direita: '<path d="M9.500 6l6 6-6 6"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
  estrela: '<path d="M12 3.600l2.600 5.300 5.800.8-4.200 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800L3.600 9.700l5.800-.8z"/>',
  fora: '<path d="M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3M13 4h7v7M20 4l-9 9"/>'
};
const ico = (n, cls) => '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (TRACOS[n] || '') + '</svg>';
const botaoIco = (acao, icone, rotulo, cls, extra) => '<button type="button" class="ib ' + (cls || '') + '" data-acao="' + acao + '" aria-label="' + esc(rotulo) + '" title="' + esc(rotulo) + '" ' + (extra || '') + '>' + ico(icone) + '</button>';

const janela = document.getElementById('janela');
const caixaRecado = document.getElementById('recado');
let relogioRecado;
function recado(texto, ruim) {
  caixaRecado.textContent = texto;
  caixaRecado.className = 'recado' + (ruim ? ' ruim' : '');
  caixaRecado.hidden = false;
  /* a janela aberta fica por cima de tudo, então o recado vai para dentro dela */
  (janela.open ? janela : document.body).appendChild(caixaRecado);
  clearTimeout(relogioRecado);
  relogioRecado = setTimeout(() => { caixaRecado.hidden = true; }, ruim ? 7000 : 3000);
}

/* Planilha que o Excel em português abre certo: marca de acento no começo e ponto e vírgula entre colunas */
function baixaCSV(nome, cabecalho, linhas) {
  const cel = v => {
    let t = String(v == null ? '' : v).replace(/\r?\n/g, ' ');
    if (/^[=+\-@\t]/.test(t)) t = "'" + t; /* não deixa um texto virar fórmula no Excel */
    return '"' + t.replace(/"/g, '""') + '"';
  };
  const csv = '﻿' + [cabecalho].concat(linhas).map(l => l.map(cel).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = nome + '-' + hojeISO() + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ============ 3. BANCO: se faltar tabela ou campo, avisa e segue ============ */
const ESQUEMA = {
  videos: ['id', 'titulo', 'link', 'nicho', 'formato', 'marca', 'destaque', 'ordem', 'visivel'],
  marcas: ['id', 'nome', 'instagram', 'email', 'telefone', 'situacao', 'obs', 'ultimo_contato'],
  calendario: ['id', 'titulo', 'marca', 'tipo', 'data', 'status'],
  campanhas: ['id', 'campanha', 'cliente', 'tipo', 'status', 'qtd', 'valor', 'prazo', 'pagamento', 'ativa', 'favorita'],
  marcados: ['chave'],
  visitas: ['id', 'data', 'pagina', 'origem']
};
const dados = {}, avisos = {}, semCampo = {};
Object.keys(ESQUEMA).forEach(t => { dados[t] = []; semCampo[t] = new Set(); });

const faltaTabela = e => /PGRST205|42P01/.test(e.code || '');
function campoQueFalta(e) {
  if (!/PGRST204|42703/.test(e.code || '')) return null;
  const m = /find the '([^']+)' column/.exec(e.message) || /column "?(?:\w+\.)?(\w+)"? (?:of relation \S+ )?does not exist/.exec(e.message);
  return m ? m[1] : null;
}
function anotaCampo(t, campo) {
  semCampo[t].add(campo);
  avisos[t] = 'Na tabela "' + t + '" falta o campo ' + [...semCampo[t]].map(c => '"' + c + '"').join(', ') + '. O resto continua funcionando, mas esse dado não aparece nem é salvo.';
}
async function carrega(t) {
  semCampo[t].clear();
  try {
    const chave = t === 'marcados' ? 'chave' : 'id';
    const linhas = [];
    for (let volta = 0, de = 0; volta < 60; volta++) {
      const cols = ESQUEMA[t].filter(c => !semCampo[t].has(c));
      if (!cols.length) break;
      let q = banco.from(t).select(cols.join(','));
      if (t === 'visitas' && cols.includes('data')) {
        const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 13);
        q = q.gte('data', d.toISOString());
      }
      if (cols.includes(chave)) q = q.order(chave, { ascending: t !== 'visitas' });
      const { data, error } = await q.range(de, de + 999);
      if (error) {
        const campo = campoQueFalta(error);
        if (campo && cols.includes(campo)) { anotaCampo(t, campo); continue; }
        throw error;
      }
      linhas.push(...data);
      if (data.length < 1000) break;
      de += 1000;
    }
    dados[t] = linhas;
    if (!semCampo[t].size) delete avisos[t];
  } catch (e) {
    avisos[t] = faltaTabela(e)
      ? 'Não encontrei a tabela "' + t + '" no Supabase. Rode o banco.sql para criar. O resto do painel continua funcionando.'
      : /42501/.test(e.code || '') ? 'O Supabase não deixou ler a tabela "' + t + '". Confira se você entrou com o e-mail certo e rode o banco.sql de novo.'
      : 'Não consegui ler a tabela "' + t + '" agora. Confira a internet e atualize a página.';
  }
}
/* Salva (cria ou edita) e devolve a linha gravada, ou null se não deu certo */
async function salva(t, obj, id) {
  const corpo = Object.assign({}, obj);
  for (let i = 0; i < 12; i++) {
    semCampo[t].forEach(c => delete corpo[c]);
    let r;
    try {
      r = id == null ? await banco.from(t).insert(corpo).select().single() : await banco.from(t).update(corpo).eq('id', id).select().single();
    } catch (e) { r = { error: e }; }
    if (!r.error) {
      const pos = dados[t].findIndex(x => x.id === r.data.id);
      if (pos < 0) dados[t].push(r.data); else dados[t][pos] = r.data;
      return r.data;
    }
    const campo = campoQueFalta(r.error);
    if (campo && campo in corpo) { anotaCampo(t, campo); pintaAvisos(); continue; }
    recado(explica(r.error, t), true);
    return null;
  }
  return null;
}
async function apaga(t, id) {
  let error;
  try { ({ error } = await banco.from(t).delete().eq('id', id)); } catch (e) { error = e; }
  if (error) { recado(explica(error, t), true); return false; }
  dados[t] = dados[t].filter(x => x.id !== id);
  return true;
}
function explica(e, t) {
  const c = e.code || '';
  if (faltaTabela(e)) return 'A tabela "' + t + '" não existe no Supabase. Rode o banco.sql.';
  if (/23514|22P02|22003/.test(c)) return 'Algum campo está com um valor que o banco não aceita. Confira e tente de novo.';
  if (/23502/.test(c)) return 'Faltou preencher um campo obrigatório.';
  if (/42501|PGRST116|PGRST30/.test(c)) return 'O Supabase não deixou salvar. Saia, entre de novo e tente outra vez.';
  return 'Não consegui salvar. Confira a internet e tente de novo.';
}

/* ============ 4. JANELA (formulários e fichas) ============ */
let aoClicarJanela = null;
function abreJanela(titulo, html, larga) {
  document.body.appendChild(caixaRecado);
  janela.className = 'janela' + (larga ? ' larga' : '');
  janela.innerHTML = '<div class="jan-topo"><h2 id="jan-titulo">' + esc(titulo) + '</h2>' + botaoIco('fecha-janela', 'fechar', 'Fechar') + '</div><div class="jan-corpo">' + html + '</div>';
  aoClicarJanela = null;
  if (!janela.open) janela.showModal();
  janela.scrollTop = 0;
}
const fechaJanela = () => { if (janela.open) janela.close(); };
janela.setAttribute('aria-labelledby', 'jan-titulo');
janela.addEventListener('close', () => {
  if (janela.open) return;
  document.body.appendChild(caixaRecado);
  janela.innerHTML = ''; /* para o vídeo que estiver tocando */
});
let apertouFora = false;
janela.addEventListener('pointerdown', e => { apertouFora = e.target === janela; });
janela.addEventListener('click', e => {
  if (e.target.closest('[data-acao="fecha-janela"]')) { fechaJanela(); return; }
  /* clicar fora fecha as fichas, mas não os formulários, para não perder o que foi digitado */
  if (e.target === janela && apertouFora && !janela.querySelector('form')) { fechaJanela(); return; }
  if (aoClicarJanela) aoClicarJanela(e);
});

/* Formulário. Cada campo: n (nome no banco), r (rótulo), tipo, op (opções), sug (sugestões), ajuda, inteiro, obrig, max */
function abreForm(cfg) {
  const v = cfg.valor || {};
  const campos = cfg.campos.map(c => {
    const val = v[c.n] == null ? '' : v[c.n];
    const base = 'name="' + c.n + '"' + (c.obrig ? ' required' : '') + (c.max ? ' maxlength="' + c.max + '"' : '');
    if (c.tipo === 'liga') return '<label class="liga' + (c.inteiro ? ' inteiro' : '') + '"><input class="caixa" type="checkbox" ' + base + (v[c.n] ? ' checked' : '') + '>' + esc(c.r) + '</label>';
    let campo;
    if (c.tipo === 'lista') {
      const ops = c.op.map(o => Array.isArray(o) ? o : [o, o]);
      if (val !== '' && !ops.some(o => o[0] === val)) ops.push([val, val]);
      campo = '<select ' + base + '>' + ops.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
    } else if (c.tipo === 'texto') {
      campo = '<textarea ' + base + '>' + esc(val) + '</textarea>';
    } else {
      campo = '<input type="' + (c.tipo || 'text') + '" ' + base + ' value="' + esc(val) + '" autocomplete="off"' + (c.modo ? ' inputmode="' + c.modo + '"' : '') + (c.dica ? ' placeholder="' + esc(c.dica) + '"' : '') +
        (c.tipo === 'number' ? ' min="0" step="1"' : '') + (c.sug ? ' list="sug-' + c.n + '"' : '') + '>' +
        (c.sug ? '<datalist id="sug-' + c.n + '">' + c.sug.map(s => '<option value="' + esc(s) + '"></option>').join('') + '</datalist>' : '');
    }
    return '<label class="campo' + (c.inteiro ? ' inteiro' : '') + '"><span>' + esc(c.r) + '</span>' + campo + (c.ajuda ? '<small>' + esc(c.ajuda) + '</small>' : '') + '</label>';
  }).join('');
  abreJanela(cfg.titulo, '<form><div class="campos">' + campos + '</div><p class="faixa erro" role="alert" hidden></p><div class="jan-pe">' +
    (cfg.apagar ? '<button type="button" class="btn btn-perigo esquerda" data-acao="apagar">Apagar</button>' : '') +
    '<button type="button" class="btn" data-acao="fecha-janela">Cancelar</button><button type="submit" class="btn btn-main">Salvar</button></div></form>');
  const form = janela.querySelector('form'), faixa = form.querySelector('.faixa');
  if (cfg.montou) cfg.montou(form);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const o = {};
    cfg.campos.forEach(c => {
      const el = form.elements[c.n];
      o[c.n] = c.tipo === 'liga' ? el.checked : el.value.trim();
      if (o[c.n] === '') o[c.n] = null;
    });
    const vazio = cfg.campos.find(c => c.obrig && !o[c.n]);
    const erro = vazio ? 'Preencha o campo "' + vazio.r + '".' : cfg.confere ? cfg.confere(o) : '';
    faixa.hidden = !erro;
    faixa.textContent = erro || '';
    if (erro) return;
    const b = form.querySelector('[type=submit]');
    b.disabled = true; b.textContent = 'Salvando...';
    const ok = await cfg.salvar(o);
    b.disabled = false; b.textContent = 'Salvar';
    if (ok) { fechaJanela(); recado('Salvo'); desenha(); }
  });
  if (cfg.apagar) aoClicarJanela = e => { if (e.target.closest('[data-acao="apagar"]')) confirma(cfg.apagar.nome, cfg.apagar.fazer); };
  if (cfg.foco) form.elements[cfg.foco].focus();
}
function confirma(nome, fazer) {
  abreJanela('Apagar de vez?', '<p>Você vai apagar <b>' + esc(nome) + '</b>. Não dá para desfazer.</p><div class="jan-pe"><button type="button" class="btn" data-acao="fecha-janela">Cancelar</button><button type="button" class="btn btn-perigo" data-acao="sim">Apagar</button></div>');
  aoClicarJanela = async e => {
    const b = e.target.closest('[data-acao="sim"]');
    if (!b) return;
    b.disabled = true;
    if (await fazer()) { fechaJanela(); recado('Apagado'); desenha(); } else b.disabled = false;
  };
}

/* ============ 5. ABA PORTFÓLIO ============ */
const NICHOS_SITE = ['Aplicativos, Tech e IA', 'Skincare e Autocuidado', 'Maquiagem', 'Cabelo', 'Moda e Acessórios', 'Beleza', 'Moda', 'Casa e decoração', 'Fitness e Bem-estar', 'Pet'];
const LINK_VIDEO = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)[\w-]{11}|instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/[\w-]+|tiktok\.com\/@[\w.-]+\/video\/\d+|drive\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=)[\w-]+|\.(?:mp4|webm|mov|m4v)(?:\?|$)/i;
const videosEmOrdem = () => dados.videos.slice().sort((a, b) => numero(a.ordem) - numero(b.ordem) || a.id - b.id);
/* Conta quantas vezes cada valor aparece e devolve do maior para o menor */
function ranking(lista, f) {
  const c = new Map();
  lista.forEach(x => { const k = f(x); if (k) c.set(k, (c.get(k) || 0) + 1); });
  return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'));
}
const faixaNumeros = l => '<dl class="bloco faixa-num">' + l.map(x => '<div><dt>' + x[0] + '</dt><dd' + (x[3] ? ' class="texto"' : '') + '>' + esc(x[1]) + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</dd></div>').join('') + '</dl>';

/* A tabela visitas guarda quatro coisas. O site anota assim:
   o endereço da página = uma visita; "video:link" = abriu um vídeo;
   "secao:id" = a parte do site passou pela tela; "clique:nome" = clicou num contato. */
const SECOES = [['inicio', 'Capa'], ['sobre', 'Sobre'], ['destaques', 'Destaques'], ['trabalhos', 'Trabalhos'], ['servicos', 'Serviços'], ['numeros', 'Números'], ['feedbacks', 'Feedbacks'], ['contato', 'Contato']];
function separaVisitas() {
  const r = { visitas: [], videos: new Map(), secoes: new Map(), cliques: new Map(), abertos: 0 };
  const mais = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  dados.visitas.forEach(v => {
    const p = String(v.pagina || ''), m = /^(video|secao|clique):(.+)$/.exec(p);
    if (!m) r.visitas.push(v);
    else if (m[1] === 'video') { mais(r.videos, m[2]); r.abertos++; }
    else mais(m[1] === 'secao' ? r.secoes : r.cliques, m[2]);
  });
  return r;
}
const listaBarras = (l, maior) => '<ul class="origens">' + l.map(o => '<li><div><span>' + esc(o[0]) + '</span><b>' + esc(o[1]) + '</b></div><i style="width:' + Math.max(2, Math.min(100, divide(o[2], maior) * 100)).toFixed(1) + '%"></i></li>').join('') + '</ul>';
function blocoVideosAbertos(ev) {
  const porLink = new Map(dados.videos.map(v => [v.link, v]));
  const l = [...ev.videos].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([link, n]) => {
    const v = porLink.get(link);
    return [v ? (v.marca || v.titulo) + (v.marca && v.nicho ? ' · ' + v.nicho : '') : 'Vídeo que saiu do painel', plural(n, 'pessoa', 'pessoas'), n];
  });
  return '<section class="bloco"><div class="bloco-topo"><h2>Vídeos mais abertos</h2></div>' + (l.length
    ? '<p class="nota-bloco">Nos últimos 14 dias, ' + plural(ev.abertos, 'vídeo foi aberto', 'vídeos foram abertos') + ' no seu site. Cada pessoa conta uma vez por vídeo.</p>' + listaBarras(l, l[0][2])
    : '<p class="vazio">Quando alguém der play num vídeo do seu site, ele aparece aqui. A coluna "Abriram", na lista de vídeos abaixo, mostra o número de cada um.</p>') + '</section>';
}
function blocoSecoes(ev, total) {
  const vistas = SECOES.map(s => [s[1], ev.secoes.get(s[0]) || 0]);
  const cliques = [...ev.cliques].sort((a, b) => b[1] - a[1]);
  const base = Math.max(total, ...vistas.map(s => s[1]));
  const pct = n => Math.round(divide(n, base) * 100) + '%';
  const temAlgo = vistas.some(s => s[1]) || cliques.length;
  return '<section class="bloco"><div class="bloco-topo"><h2>Até onde as pessoas rolam</h2></div>' + (temAlgo
    ? '<p class="nota-bloco">De cada 100 visitas, quantas chegaram em cada parte do site.</p>' + listaBarras(vistas.map(s => [s[0], pct(s[1]), s[1]]), base) +
      '<h3 class="sub-bloco">Cliques para falar com você</h3>' + (cliques.length
        ? '<ul class="origens">' + cliques.map(c => '<li><div><span>' + esc(c[0]) + '</span><b>' + c[1] + '</b></div></li>').join('') + '</ul>'
        : '<p class="nota-bloco">Ninguém clicou no WhatsApp, no e-mail ou no Instagram ainda.</p>')
    : '<p class="vazio">Aqui vai aparecer até onde as pessoas descem no seu site e quantas clicam no WhatsApp, no e-mail ou no Instagram.</p>') + '</section>';
}

function abaPortfolio() {
  const dias = [];
  for (let i = 13; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); dias.push({ iso: iso(d), n: 0 }); }
  const ev = separaVisitas();
  ev.visitas.forEach(v => { const d = new Date(v.data || NaN), x = isNaN(d) ? null : dias.find(q => q.iso === iso(d)); if (x) x.n++; });
  const total = soma(dias, d => d.n), maior = Math.max(0, ...dias.map(d => d.n));
  const origens = ranking(ev.visitas, v => v.origem || 'Direto');
  const noAr = dados.videos.filter(v => v.visivel);
  const nichos = ranking(noAr, v => v.nicho);
  const videos = videosEmOrdem();

  const numeros = faixaNumeros([
    ['Visitas em 14 dias', total], ['Visitas hoje', dias[13].n], ['Vídeos no ar', noAr.length],
    ['Nicho mais forte', nichos.length ? nichos[0][0] : 'Ainda sem dados', nichos.length ? plural(nichos[0][1], 'vídeo no ar', 'vídeos no ar') : '', true],
    ['De onde mais vêm', origens.length ? origens[0][0] : 'Ainda sem dados', origens.length ? plural(origens[0][1], 'visita', 'visitas') : '', true]
  ]);
  const diaMes = d => dataBR(d.iso).slice(0, 5);
  const grafico = '<section class="bloco"><div class="bloco-topo"><h2>Visitas nos últimos 14 dias</h2></div>' + (maior
    ? '<div class="barras" role="img" aria-label="' + esc(dias.map(d => diaMes(d) + ': ' + d.n).join(', ')) + '">' + dias.map((d, i) =>
        '<div class="barra' + (d.n ? '' : ' zero') + (i === 13 ? ' hoje' : '') + '" title="' + diaMes(d) + ': ' + plural(d.n, 'visita', 'visitas') + '">' + (d.n ? '<b>' + d.n + '</b>' : '') + '<i style="height:' + (divide(d.n, maior) * 85).toFixed(1) + '%"></i></div>').join('') +
      '</div><div class="dias" aria-hidden="true">' + dias.map((d, i) => '<span>' + (i === 13 ? 'hoje' : diaMes(d)) + '</span>').join('') + '</div>'
    : '<p class="vazio">Ainda não chegou nenhuma visita. Quando as pessoas começarem a abrir o seu portfólio, aqui aparece uma barra para cada dia, com quantas entraram.</p>') + '</section>';
  const chegada = '<section class="bloco"><div class="bloco-topo"><h2>Por onde chegaram</h2></div>' + (origens.length
    ? '<ul class="origens">' + origens.slice(0, 6).map(o => '<li><div><span>' + esc(o[0]) + '</span><b>' + o[1] + '</b></div><i style="width:' + Math.max(2, divide(o[1], origens[0][1]) * 100).toFixed(1) + '%"></i></li>').join('') + '</ul>'
    : '<p class="vazio">Aqui vai aparecer se a pessoa veio do Instagram, do Google, do WhatsApp ou digitou o endereço.</p>') + '</section>';

  const tabela = '<section class="bloco"><div class="bloco-topo"><h2>Meus vídeos</h2><button class="btn btn-main" data-acao="novo-video">' + ico('mais') + 'Adicionar vídeo</button></div>' + (videos.length
    ? '<div class="rola"><table id="tab-videos"><thead><tr><th><span class="so-leitor">Mudar a ordem</span></th><th>Título</th><th>Marca</th><th>Nicho</th><th>Formato</th><th>Destaque</th><th class="nowrap" title="Quantas pessoas abriram nos últimos 14 dias">Abriram</th><th><span class="so-leitor">Ações</span></th></tr></thead><tbody>' +
      videos.map(v => '<tr data-id="' + v.id + '"' + (v.visivel ? '' : ' class="escondido"') + '><td class="pega">' + botaoIco('arrastar', 'alca', 'Arrastar para mudar a ordem. No teclado, use as setas', 'alca') + '</td>' +
        '<td><button class="linha-botao" data-acao="edita-video">' + esc(v.titulo) + '</button></td><td>' + esc(v.marca) + '</td><td>' + esc(v.nicho) + '</td><td class="nowrap">' + esc(v.formato) + '</td><td>' + (v.destaque ? '<span class="pil amarelo">' + esc(v.destaque) + '</span>' : '') + '</td><td class="num">' + (ev.videos.get(v.link) || 0) + '</td><td class="acoes">' +
        (/^https?:\/\//i.test(v.link || '') ? '<a class="ib" href="' + esc(v.link) + '" target="_blank" rel="noopener noreferrer" aria-label="Abrir o vídeo" title="Abrir o vídeo">' + ico('fora') + '</a>' : '') +
        botaoIco('olho', v.visivel ? 'olho' : 'olhofechado', v.visivel ? 'Está no site. Clique para esconder' : 'Está escondido. Clique para mostrar no site', v.visivel ? '' : 'apagado') +
        botaoIco('edita-video', 'lapis', 'Editar') + botaoIco('apaga-video', 'lixo', 'Apagar') + '</td></tr>').join('') + '</tbody></table></div>'
    : '<p class="vazio">Nenhum vídeo cadastrado. Clique em "Adicionar vídeo" e ele aparece no seu site.</p>') + '</section>';
  return numeros + '<div class="duas">' + grafico + chegada + '</div><div class="duas">' + blocoVideosAbertos(ev) + blocoSecoes(ev, total) + '</div>' + tabela;
}
function formVideo(v) {
  const nichos = [...new Set(NICHOS_SITE.concat(dados.videos.map(x => x.nicho).filter(Boolean)))];
  abreForm({
    titulo: v ? 'Editar vídeo' : 'Adicionar vídeo', foco: v ? null : 'titulo',
    valor: v || { formato: 'vídeo 9:16', visivel: true },
    campos: [
      { n: 'titulo', r: 'Título', obrig: true, inteiro: true, max: 120, ajuda: 'Só para você se achar. No site, ele aparece apenas nos vídeos de destaque.' },
      { n: 'link', r: 'Link do vídeo', tipo: 'url', obrig: true, inteiro: true, dica: 'https://youtube.com/shorts/...', ajuda: 'YouTube, Instagram, TikTok ou Google Drive. No YouTube, a capa aparece sozinha.' },
      { n: 'marca', r: 'Marca', max: 80, ajuda: 'É o nome que aparece embaixo do vídeo.' },
      { n: 'nicho', r: 'Nicho', obrig: true, max: 60, sug: nichos, ajuda: 'Escolha um da lista ou escreva um novo.' },
      { n: 'formato', r: 'Formato', sug: ['vídeo 9:16', 'vídeo 16:9', 'vídeo 1:1'], max: 40 },
      { n: 'destaque', r: 'Destaque', max: 60, dica: '2,4M views', ajuda: 'Se preencher, o vídeo vai para "Vídeos que fizeram barulho" em vez da parte do nicho.' },
      { n: 'visivel', r: 'Mostrar no site', tipo: 'liga', inteiro: true }
    ],
    confere: o => !/^https?:\/\//i.test(o.link) ? 'O link precisa começar com https://' : !LINK_VIDEO.test(o.link) ? 'Não reconheci este link. Abra o vídeo, copie o endereço dele e cole aqui.' : '',
    salvar: o => { if (!v) o.ordem = Math.max(0, ...dados.videos.map(x => numero(x.ordem))) + 1; return salva('videos', o, v && v.id); },
    apagar: v && { nome: v.titulo, fazer: () => apaga('videos', v.id) }
  });
}
/* Grava a ordem que está na tela: só mexe nas linhas que mudaram de lugar */
let gravandoOrdem = Promise.resolve();
function gravaOrdem() {
  const ids = [...document.querySelectorAll('#tab-videos tbody tr')].map(tr => Number(tr.dataset.id));
  gravandoOrdem = gravandoOrdem.then(async () => {
    const mudou = ids.map((id, i) => ({ v: dados.videos.find(x => x.id === id), ordem: i + 1 })).filter(x => x.v && x.v.ordem !== x.ordem);
    if (!mudou.length) return;
    let falhou = null;
    await Promise.all(mudou.map(async x => {
      let error;
      try { ({ error } = await banco.from('videos').update({ ordem: x.ordem }).eq('id', x.v.id)); } catch (e) { error = e; }
      if (error) falhou = error; else x.v.ordem = x.ordem;
    }));
    if (falhou) { recado(explica(falhou, 'videos'), true); await carrega('videos'); desenha(); } else recado('Ordem salva');
  });
}
function ligaArrastar() {
  const corpo = document.querySelector('#tab-videos tbody');
  if (!corpo) return;
  let linha = null, dedo = null, y = 0, quadro = 0;
  function encaixa() {
    const depois = [...corpo.children].find(x => { if (x === linha) return false; const r = x.getBoundingClientRect(); return y < r.top + r.height / 2; });
    if (depois) { if (linha.nextElementSibling !== depois) corpo.insertBefore(linha, depois); } else if (corpo.lastElementChild !== linha) corpo.appendChild(linha);
  }
  /* perto da borda da tela, a página rola sozinha */
  function rola() {
    if (!linha) return;
    const passo = y < 80 ? -12 : y > innerHeight - 80 ? 12 : 0;
    if (passo) { scrollBy(0, passo); encaixa(); }
    quadro = requestAnimationFrame(rola);
  }
  corpo.addEventListener('pointerdown', e => {
    const alca = e.target.closest('.alca');
    if (!alca || e.button || linha) return;
    e.preventDefault();
    alca.focus();
    linha = alca.closest('tr'); dedo = e.pointerId; y = e.clientY;
    linha.classList.add('arrastando');
    document.body.style.userSelect = 'none';
    quadro = requestAnimationFrame(rola);
    const move = ev => { if (ev.pointerId === dedo) { y = ev.clientY; encaixa(); } };
    const solta = ev => {
      if (ev.pointerId !== dedo) return;
      ['pointermove', 'pointerup', 'pointercancel'].forEach((t, i) => document.removeEventListener(t, i ? solta : move));
      cancelAnimationFrame(quadro);
      document.body.style.userSelect = '';
      linha.classList.remove('arrastando');
      linha = null;
      gravaOrdem();
    };
    ['pointermove', 'pointerup', 'pointercancel'].forEach((t, i) => document.addEventListener(t, i ? solta : move));
  });
  corpo.addEventListener('keydown', e => {
    const alca = e.target.closest('.alca');
    if (!alca || !/^Arrow(Up|Down)$/.test(e.key)) return;
    e.preventDefault();
    const tr = alca.closest('tr'), sobe = e.key === 'ArrowUp', outra = sobe ? tr.previousElementSibling : tr.nextElementSibling;
    if (!outra) return;
    corpo.insertBefore(sobe ? tr : outra, sobe ? outra : tr);
    alca.focus();
    gravaOrdem();
  });
}

/* ============ 6. ABA MARCAS ============ */
const SITUACOES = { Lead: 'amarelo', Conversando: 'azul', Cliente: 'verde', Parada: 'cinza' };
const filtro = { marcas: 'Todas', buscaMarcas: '', campanhas: 'Todas', buscaCampanhas: '', calendario: 'todos' };
const zap = t => { let d = String(t || '').replace(/\D/g, '').replace(/^0+/, ''); if (d.length === 10 || d.length === 11) d = '55' + d; return d.length >= 12 && d.length <= 15 ? 'https://wa.me/' + d : ''; };
const arroba = t => { const s = String(t || '').trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/[/?].*$/, '').replace(/^@/, ''); return /^[\w.]{1,30}$/.test(s) ? s : ''; };
const combina = (busca, campos) => { const b = simples(busca); return !b || campos.some(c => simples(c).includes(b)); };
const nomesDasMarcas = () => [...new Set(dados.marcas.map(m => m.nome).filter(n => n && !ehExemplo(n)))];
const botoesFiltro = (nome, opcoes) => '<div class="filtros" role="group" aria-label="Filtro">' + opcoes.map(o => { const p = Array.isArray(o) ? o : [o, o]; return '<button type="button" data-filtro="' + nome + '" data-valor="' + esc(p[0]) + '" aria-pressed="' + (p[0] === filtro[nome]) + '">' + esc(p[1]) + '</button>'; }).join('') + '</div>';
const marcasFiltradas = () => dados.marcas.filter(m => (filtro.marcas === 'Todas' || m.situacao === filtro.marcas) && combina(filtro.buscaMarcas, [m.nome, m.instagram, m.email])).sort((a, b) => b.id - a.id);
function listaMarcas() {
  const l = marcasFiltradas();
  if (!l.length) return '<p class="vazio">' + (dados.marcas.length ? 'Nenhuma marca com esse filtro.' : 'Sua base está vazia. Quem mandar o formulário do site aparece aqui sozinho, como Lead.') + '</p>';
  return '<div class="rola"><table><thead><tr><th>Marca</th><th>Instagram</th><th>E-mail</th><th>Telefone</th><th>Situação</th><th>Observação</th><th>Último contato</th></tr></thead><tbody>' + l.map(m => {
    const ig = arroba(m.instagram), w = zap(m.telefone);
    return '<tr data-abre="marca" data-id="' + m.id + '"><td><button class="linha-botao" data-acao="edita-marca">' + esc(m.nome) + '</button></td>' +
      '<td>' + (ig ? '<a href="https://www.instagram.com/' + ig + '/" target="_blank" rel="noopener noreferrer">@' + ig + '</a>' : esc(m.instagram)) + '</td><td>' + esc(m.email) + '</td>' +
      '<td class="nowrap">' + esc(m.telefone) + (w ? ' <a class="ib" href="' + w + '" target="_blank" rel="noopener noreferrer" aria-label="Abrir o WhatsApp de ' + esc(m.nome) + '" title="Abrir o WhatsApp">' + ico('whatsapp') + '</a>' : '') + '</td>' +
      '<td><span class="pil ' + (SITUACOES[m.situacao] || '') + '">' + esc(m.situacao) + '</span></td><td class="obs" title="' + esc(m.obs) + '">' + esc(m.obs) + '</td><td class="nowrap">' + dataBR(m.ultimo_contato) + '</td></tr>';
  }).join('') + '</tbody></table></div>';
}
function abaMarcas() {
  return '<section class="bloco"><div class="bloco-topo"><h2>' + plural(dados.marcas.filter(m => !ehExemplo(m.nome)).length, 'marca na base', 'marcas na base') + '</h2>' +
    botoesFiltro('marcas', ['Todas'].concat(Object.keys(SITUACOES))) +
    '<input class="entrada busca" type="search" data-busca="buscaMarcas" placeholder="Nome, @ ou e-mail" aria-label="Buscar marca" value="' + esc(filtro.buscaMarcas) + '">' +
    '<button class="btn" data-acao="csv-marcas">' + ico('baixar') + 'Baixar</button><button class="btn btn-main" data-acao="nova-marca">' + ico('mais') + 'Adicionar</button></div><div id="lista">' + listaMarcas() + '</div></section>';
}
function formMarca(m) {
  abreForm({
    titulo: m ? 'Editar marca' : 'Adicionar marca', foco: m ? null : 'nome', valor: m || { situacao: 'Lead', ultimo_contato: hojeISO() },
    campos: [
      { n: 'nome', r: 'Marca', obrig: true, inteiro: true, max: 120 },
      { n: 'instagram', r: 'Instagram', dica: '@perfil', max: 120 },
      { n: 'email', r: 'E-mail', tipo: 'email', max: 200 },
      { n: 'telefone', r: 'Telefone', tipo: 'tel', dica: '(00) 00000-0000', max: 30 },
      { n: 'situacao', r: 'Situação', tipo: 'lista', op: Object.keys(SITUACOES) },
      { n: 'ultimo_contato', r: 'Último contato', tipo: 'date' },
      { n: 'obs', r: 'Observação', tipo: 'texto', inteiro: true, max: 4000 }
    ],
    salvar: o => salva('marcas', o, m && m.id),
    apagar: m && { nome: m.nome, fazer: () => apaga('marcas', m.id) }
  });
}

/* ============ 7. ABA CALENDÁRIO ============ */
const TIPOS_DIA = { gravar: 'Gravar', editar: 'Editar', postar: 'Postar' };
const primeiroDia = () => new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let mes = primeiroDia();
const terminada = c => c.status === 'Entregue' || c.ativa === false;
/* Junta o que você anotou com os prazos das campanhas */
function itensDoCalendario(todos) {
  const meus = dados.calendario.map(c => ({ de: 'calendario', id: c.id, data: String(c.data || '').slice(0, 10), tipo: c.tipo, titulo: c.titulo || '', sub: [TIPOS_DIA[c.tipo] || c.tipo, c.marca].filter(Boolean).join(', '), feito: c.status === 'feito', exemplo: ehExemplo(c.titulo) }));
  const prazos = dados.campanhas.filter(c => c.prazo).map(c => ({ de: 'campanhas', id: c.id, data: String(c.prazo).slice(0, 10), tipo: 'prazo', titulo: 'Prazo: ' + (c.campanha || ''), sub: ['Campanha', c.cliente].filter(Boolean).join(', '), feito: terminada(c), exemplo: ehExemplo(c.campanha) }));
  return meus.concat(prazos).filter(i => todos || filtro.calendario === 'todos' || i.tipo === filtro.calendario)
    .sort((a, b) => a.feito - b.feito || (b.tipo === 'prazo') - (a.tipo === 'prazo') || a.id - b.id);
}
const linhaItem = (i, extra) => '<li data-de="' + i.de + '" data-id="' + i.id + '">' +
  (i.de === 'calendario' ? '<input type="checkbox" class="caixa" data-acao="feito" aria-label="Marcar ' + esc(i.titulo) + ' como feito"' + (i.feito ? ' checked' : '') + '>' : '<span class="sinal">' + ico('campanhas') + '</span>') +
  '<div class="meio"><button class="linha-botao" data-acao="abre-item">' + esc(i.titulo) + '</button><small>' + esc(i.sub) + '</small></div>' + (extra || '') + '</li>';
function abaCalendario() {
  const itens = itensDoCalendario(), hoje = hojeISO();
  const ini = new Date(mes); ini.setDate(1 - (mes.getDay() + 6) % 7);
  const fim = new Date(mes.getFullYear(), mes.getMonth() + 1, 0); fim.setDate(fim.getDate() + (7 - fim.getDay()) % 7);
  let celulas = '';
  for (const d = new Date(ini); d <= fim; d.setDate(d.getDate() + 1)) {
    const k = iso(d), doDia = itens.filter(i => i.data === k);
    celulas += '<div class="dia' + (d.getMonth() !== mes.getMonth() ? ' fora' : '') + (k === hoje ? ' hoje' : '') + '" data-dia="' + k + '"><span class="dia-n">' + d.getDate() + '</span>' +
      '<button class="mais-dia" data-acao="novo-no-dia" aria-label="Adicionar em ' + dataBR(k) + '">' + ico('mais') + '</button>' +
      doDia.slice(0, 3).map(i => '<button class="item ' + esc(i.tipo) + (i.feito ? ' feito' : '') + '" data-acao="abre-item" data-de="' + i.de + '" data-id="' + i.id + '" title="' + esc(i.titulo + ' (' + i.sub + ')') + '">' + esc(i.titulo) + '</button>').join('') +
      (doDia.length > 3 ? '<button class="ver-mais" data-acao="ver-dia">+' + (doDia.length - 3) + ' mais</button>' : '') + '</div>';
  }
  const nomeMes = mes.toLocaleDateString('pt-BR', { month: 'long' }) + ' ' + mes.getFullYear();
  const atras = itensDoCalendario(true).filter(i => i.data && i.data < hoje && !i.feito && !i.exemplo).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
  return '<section class="bloco"><div class="bloco-topo"><div class="cal-nav">' + botaoIco('mes-antes', 'esquerda', 'Mês anterior') + '<h2 aria-live="polite">' + esc(nomeMes[0].toUpperCase() + nomeMes.slice(1)) + '</h2>' + botaoIco('mes-depois', 'direita', 'Próximo mês') + '<button class="btn" data-acao="este-mes">Este mês</button></div>' +
    botoesFiltro('calendario', [['todos', 'Tudo'], ['gravar', 'Gravar'], ['editar', 'Editar'], ['postar', 'Postar']]) + '<button class="btn btn-main" data-acao="novo-item">' + ico('mais') + 'Adicionar</button></div>' +
    '<div class="grade semana" aria-hidden="true">' + ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(d => '<span>' + d + '</span>').join('') + '</div><div class="grade">' + celulas + '</div></section>' +
    '<section class="bloco"><div class="bloco-topo"><h2>Ficou pra trás</h2></div>' + (atras.length
      ? '<ul class="lista-dia pad">' + atras.map(i => linhaItem(i, '<span class="pil vermelho">há ' + plural(-faltam(i.data), 'dia', 'dias') + '</span>')).join('') + '</ul>'
      : '<p class="vazio">Nada atrasado. O que passar do dia sem ser feito aparece aqui.</p>') + '</section>';
}
function verDia(k) {
  const l = itensDoCalendario().filter(i => i.data === k);
  abreJanela(deISO(k).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }), '<ul class="lista-dia">' + l.map(i => linhaItem(i)).join('') + '</ul><div class="jan-pe"><button class="btn btn-main" data-acao="add">' + ico('mais') + 'Adicionar neste dia</button></div>');
  aoClicarJanela = e => {
    if (e.target.closest('[data-acao="add"]')) { formItem(null, k); return; }
    const li = e.target.closest('li');
    if (!li) return;
    if (e.target.matches('[data-acao="feito"]')) marcaFeito(Number(li.dataset.id), e.target.checked);
    else if (e.target.closest('[data-acao="abre-item"]')) abreItem(li.dataset.de, Number(li.dataset.id));
  };
}
function abreItem(de, id) {
  const x = (dados[de] || []).find(i => i.id === id);
  if (x) (de === 'campanhas' ? formCampanha : formItem)(x);
}
async function marcaFeito(id, feito) {
  if (await salva('calendario', { status: feito ? 'feito' : 'a fazer' }, id)) recado(feito ? 'Feito' : 'Voltou para a fazer');
  desenha();
}
function formItem(c, dia) {
  abreForm({
    titulo: c ? 'Editar item' : 'Adicionar no calendário', foco: c ? null : 'titulo', valor: c || { tipo: 'gravar', data: dia || hojeISO(), status: 'a fazer' },
    campos: [
      { n: 'titulo', r: 'O que fazer', obrig: true, inteiro: true, max: 160 },
      { n: 'marca', r: 'Marca', max: 120, sug: nomesDasMarcas() },
      { n: 'tipo', r: 'Tipo', tipo: 'lista', op: Object.entries(TIPOS_DIA) },
      { n: 'data', r: 'Data', tipo: 'date', obrig: true },
      { n: 'status', r: 'Situação', tipo: 'lista', op: [['a fazer', 'A fazer'], ['feito', 'Feito']] }
    ],
    salvar: o => salva('calendario', o, c && c.id),
    apagar: c && { nome: c.titulo, fazer: () => apaga('calendario', c.id) }
  });
}

/* ============ 8. ABA CAMPANHAS ============ */
const FUNIL = ['Briefing', 'Roteiro', 'Aprovação Roteiro', 'Gravação', 'Edição', 'Aprovado', 'Entregue'];
const COR_STATUS = { Briefing: 'cinza', Roteiro: 'amarelo', 'Aprovação Roteiro': 'laranja', 'Gravação': 'lilas', 'Edição': 'azul', Aprovado: 'verde', Entregue: 'escura' };
/* coluna, nome no cabeçalho, valor usado para ordenar */
const COLUNAS = [
  ['favorita', 'Destaque', c => c.favorita ? 0 : 1],
  ['campanha', 'Campanha', c => simples(c.campanha)],
  ['cliente', 'Cliente', c => simples(c.cliente)],
  ['tipo', 'Tipo', c => simples(c.tipo)],
  ['status', 'Status', c => { const i = FUNIL.indexOf(c.status); return i < 0 ? 99 : i; }], /* segue o funil, não o alfabeto */
  ['qtd', 'Qtd', c => numero(c.qtd)],
  ['valor', 'Valor', c => numero(c.valor)],
  ['prazo', 'Prazo', c => c.prazo || ''],
  ['pagamento', 'Pagamento', c => c.pagamento === 'pago' ? 1 : 0]
];
const ordem = { col: 'prazo', desce: false };
function campanhasFiltradas() {
  const f = COLUNAS.find(c => c[0] === ordem.col)[2];
  return dados.campanhas.filter(c => (filtro.campanhas === 'Todas' || (filtro.campanhas === 'Ativas') === (c.ativa !== false)) && combina(filtro.buscaCampanhas, [c.campanha, c.cliente]))
    .sort((a, b) => {
      const x = f(a), y = f(b);
      if (x === '' || y === '') return x === y ? a.id - b.id : x === '' ? 1 : -1; /* vazio fica sempre no fim */
      const r = typeof x === 'string' ? x.localeCompare(y, 'pt-BR', { numeric: true }) : x - y;
      return (ordem.desce ? -r : r) || a.id - b.id;
    });
}
function avisoPrazo(c) {
  const n = faltam(c.prazo);
  if (n === null || terminada(c)) return '';
  if (n < 0) return ' <span class="pil vermelho">atrasado há ' + plural(-n, 'dia', 'dias') + '</span>';
  if (n <= 3) return ' <span class="pil amarelo">' + (n === 0 ? 'vence hoje' : n === 1 ? 'vence amanhã' : 'vence em ' + n + ' dias') + '</span>';
  return '';
}
function listaCampanhas() {
  const l = campanhasFiltradas();
  if (!l.length) return '<p class="vazio">' + (dados.campanhas.length ? 'Nenhuma campanha com esse filtro.' : 'Nenhuma campanha ainda. Quando você fechar um trabalho, adicione aqui e o prazo já aparece no calendário.') + '</p>';
  const cab = COLUNAS.map(c => {
    const a = ordem.col === c[0];
    return '<th' + (/qtd|valor/.test(c[0]) ? ' class="num"' : '') + (a ? ' aria-sort="' + (ordem.desce ? 'descending' : 'ascending') + '"' : '') + '><button class="ordena" data-ordena="' + c[0] + '" title="Ordenar por ' + c[1].toLowerCase() + '">' +
      (c[0] === 'favorita' ? ico('estrela') + '<b class="so-leitor">Destaque</b>' : c[1]) + '<span aria-hidden="true">' + (a ? (ordem.desce ? '▼' : '▲') : '↕') + '</span></button></th>';
  }).join('');
  return '<div class="rola"><table><thead><tr>' + cab + '</tr></thead><tbody>' + l.map(c => '<tr data-abre="campanha" data-id="' + c.id + '"' + (c.favorita ? ' class="estrela"' : '') + '><td>' +
    botaoIco('estrela', 'estrela', c.favorita ? 'Tirar o destaque' : 'Destacar', c.favorita ? 'cheio' : 'apagado', 'aria-pressed="' + !!c.favorita + '"') + '</td>' +
    '<td><button class="linha-botao" data-acao="edita-campanha">' + esc(c.campanha) + '</button>' + (ehExemplo(c.campanha) ? '<span class="exemplo">não conta nas somas</span>' : '') + '</td><td>' + esc(c.cliente) + '</td>' +
    '<td><span class="pil ' + (c.tipo === 'Publicidade' ? 'lilas' : 'laranja') + '">' + esc(c.tipo) + '</span></td><td><span class="pil ' + (COR_STATUS[c.status] || '') + '">' + esc(c.status) + '</span></td>' +
    '<td class="num">' + numero(c.qtd) + '</td><td class="num nowrap">' + reais(c.valor) + '</td><td class="nowrap">' + dataBR(c.prazo) + avisoPrazo(c) + '</td>' +
    '<td><span class="pil ' + (c.pagamento === 'pago' ? 'verde' : 'amarelo') + '">' + (c.pagamento === 'pago' ? 'Pago' : 'Pendente') + '</span></td></tr>').join('') + '</tbody></table></div>';
}
function abaCampanhas() {
  const c = dados.campanhas.filter(x => !ehExemplo(x.campanha)), total = soma(c, x => x.valor), recebido = soma(c.filter(x => x.pagamento === 'pago'), x => x.valor);
  return faixaNumeros([
    ['Campanhas', c.length], ['Ativas', c.filter(x => x.ativa !== false).length],
    ['Valor total', reais(total), reais(divide(total, soma(c, x => x.qtd))) + ' em média por vídeo'],
    ['A receber', reais(total - recebido), reais(recebido) + ' já recebidos']
  ]) + '<section class="bloco"><div class="bloco-topo"><h2>Minhas campanhas</h2>' + botoesFiltro('campanhas', ['Todas', 'Ativas', 'Finalizadas']) +
    '<input class="entrada busca" type="search" data-busca="buscaCampanhas" placeholder="Campanha ou cliente" aria-label="Buscar campanha" value="' + esc(filtro.buscaCampanhas) + '">' +
    '<button class="btn" data-acao="csv-campanhas">' + ico('baixar') + 'Baixar</button><button class="btn btn-main" data-acao="nova-campanha">' + ico('mais') + 'Adicionar</button></div><div id="lista">' + listaCampanhas() + '</div></section>';
}
/* Entende "1.500,00", "1500,5" e "1500.50" */
function leValor(t) {
  let s = String(t || '').replace(/[R$\s]/g, '');
  if (s === '') return 0;
  if (!/^[\d.,]+$/.test(s)) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return Number(s);
}
function formCampanha(c) {
  abreForm({
    titulo: c ? 'Editar campanha' : 'Adicionar campanha', foco: c ? null : 'campanha',
    valor: c ? Object.assign({}, c, { valor: numero(c.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) }) : { tipo: 'Conteúdo', status: 'Briefing', qtd: 1, pagamento: 'pendente', ativa: true },
    campos: [
      { n: 'campanha', r: 'Campanha', obrig: true, inteiro: true, max: 160 },
      { n: 'cliente', r: 'Cliente', max: 120, sug: nomesDasMarcas() },
      { n: 'tipo', r: 'Tipo', tipo: 'lista', op: ['Conteúdo', 'Publicidade'] },
      { n: 'status', r: 'Status', tipo: 'lista', op: FUNIL },
      { n: 'prazo', r: 'Prazo', tipo: 'date' },
      { n: 'qtd', r: 'Quantidade de vídeos', tipo: 'number' },
      { n: 'valor', r: 'Valor total (R$)', modo: 'decimal', dica: '1.500,00' },
      { n: 'pagamento', r: 'Pagamento', tipo: 'lista', op: [['pendente', 'Pendente'], ['pago', 'Pago']] },
      { n: 'ativa', r: 'Campanha ativa', tipo: 'liga' },
      { n: 'favorita', r: 'Destacar com estrela', tipo: 'liga' }
    ],
    /* ao marcar Entregue, a campanha já sai das ativas (dá para religar na caixinha) */
    montou: f => f.elements.status.addEventListener('change', e => { f.elements.ativa.checked = e.target.value !== 'Entregue'; }),
    confere: o => {
      o.valor = leValor(o.valor);
      o.qtd = Math.round(Number(o.qtd || 0));
      if (!Number.isFinite(o.valor) || o.valor > 9999999999) return 'Confira o valor. Exemplo: 1.500,00';
      return Number.isFinite(o.qtd) && o.qtd >= 0 && o.qtd <= 1e6 ? '' : 'Confira a quantidade de vídeos.';
    },
    salvar: o => salva('campanhas', o, c && c.id),
    apagar: c && { nome: c.campanha, fazer: () => apaga('campanhas', c.id) }
  });
}

/* ============ 9. ABA CHECKLIST (o conteúdo vem do js/biblioteca.js) ============ */
const SUBS = [['checklist', 'Checklist do portfólio'], ['referencias', 'Referências de vídeo'], ['roteiros', 'Roteiros'], ['ideias', 'Ideias por nicho'], ['revisar', 'Revisar meu roteiro']];
let sub = 'checklist', roteiro = '', bibliotecaFalhou = false, pedidoBiblioteca = null;
const abertos = new Set(), revisados = new Set();
function carregaBiblioteca() {
  if (!pedidoBiblioteca) pedidoBiblioteca = new Promise(ok => {
    const s = document.createElement('script');
    s.src = '../js/biblioteca.js';
    s.onload = s.onerror = () => { bibliotecaFalhou = !window.Biblioteca; ok(); };
    document.head.appendChild(s);
  });
  return pedidoBiblioteca;
}
const chaveItem = (secao, i) => 'checklist:' + secao.id + ':' + i;
const estaMarcado = k => dados.marcados.some(m => m.chave === k);
const pct = (a, b) => Math.round(divide(a, b) * 100);
const barra = (a, b) => '<span class="progresso"><i style="width:' + pct(a, b) + '%"></i></span>';
const quadroTempos = l => '<ul class="tempos">' + (l || []).map(x => '<li><span>' + rico(x.t) + '</span><div>' + rico(x.o) + '</div></li>').join('') + '</ul>';
const itemMarcar = (x, atributo, marcado) => '<label class="marcar"><input class="caixa" type="checkbox" ' + atributo + (marcado ? ' checked' : '') + '><span><b>' + rico(x.t) + '</b><small>' + rico(x.d) + '</small></span></label>';
const dobra = (id, emoji, titulo, linha, lado, dentro) => '<details class="bloco" data-dobra="' + esc(id) + '"' + (abertos.has(id) ? ' open' : '') + '><summary><span class="emo" aria-hidden="true">' + esc(emoji) + '</span><div><h2>' + esc(titulo) + '</h2><small>' + rico(linha) + '</small></div><span class="lado">' + lado + ico('direita', 'seta') + '</span></summary><div class="dentro">' + dentro + '</div></details>';
const idYoutube = u => (/(?:shorts\/|v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(u || '') || [])[1] || '';
const contaRoteiro = () => plural(roteiro.trim() ? roteiro.trim().split(/\s+/).length : 0, 'palavra', 'palavras');

const TELAS_CHECKLIST = {
  checklist(B) {
    const l = B.CHECKLIST || [], prontos = s => s.itens.filter((x, i) => estaMarcado(chaveItem(s, i))).length;
    const total = soma(l, s => s.itens.length), feitos = soma(l, prontos);
    return '<div class="bloco geral"><p><b id="geral-txt">' + feitos + ' de ' + total + ' prontos</b><span id="geral-pct">' + pct(feitos, total) + '%</span></p>' + barra(feitos, total) + '</div>' +
      l.map(s => dobra('c-' + s.id, s.emoji, s.nome, s.resumo, '<span class="quantos">' + prontos(s) + ' de ' + s.itens.length + '</span>' + barra(prontos(s), s.itens.length),
        '<p class="porque">' + rico(s.porque) + '</p>' + s.itens.map((x, i) => itemMarcar(x, 'data-marca="' + esc(chaveItem(s, i)) + '"', estaMarcado(chaveItem(s, i)))).join(''))).join('');
  },
  referencias(B) {
    return '<div class="refs">' + (B.REFERENCIAS || []).map((r, i) => {
      const y = idYoutube(r.youtube);
      return '<button class="ref" data-ref="' + i + '"><span class="ref-capa">' + (y ? '<img src="https://i.ytimg.com/vi/' + y + '/hqdefault.jpg" alt="" loading="lazy">' : '') + '<span class="emo" aria-hidden="true">' + esc(r.emoji) + '</span><span class="tempo">' + esc(r.duracao) + '</span></span><b>' + esc(r.titulo) + '</b><small>' + esc(r.estilo) + ', ' + esc(r.marca) + '</small></button>';
    }).join('') + '</div>';
  },
  roteiros(B) {
    return (B.TIPOS || []).map(t => dobra('t-' + t.id, t.emoji, t.nome, t.duracao, '', '<div class="porque"><b>Quando usar</b><br>' + rico(t.porque) + '</div>' + quadroTempos(t.beats) +
      (t.erros && t.erros.length ? '<div class="ficha"><h3>Erros comuns</h3><ul class="pontos">' + t.erros.map(e => '<li>' + rico(e) + '</li>').join('') + '</ul></div>' : ''))).join('');
  },
  ideias(B) {
    return (B.NICHOS || []).map(n => dobra('n-' + n.id, n.emoji, n.nome, plural(n.ideias.length, 'ideia', 'ideias'), '', n.ideias.map(i => '<div class="ideia"><b>' + rico(i.t) + '</b><p>Gancho: ' + rico(i.gancho) + '</p></div>').join(''))).join('');
  },
  revisar(B) {
    const l = B.REVISAO || [];
    return '<div class="revisa"><section class="bloco fixo"><div class="bloco-topo"><h2><label for="roteiro">Cole o seu roteiro</label></h2><span id="contagem">' + contaRoteiro() + '</span></div><textarea id="roteiro" placeholder="Cole aqui e confira item por item. O texto não fica salvo.">' + esc(roteiro) + '</textarea></section>' +
      '<div><section class="bloco"><div class="bloco-topo"><h2 id="rev-txt">' + revisados.size + ' de ' + soma(l, b => b.itens.length) + ' conferidos</h2><button class="btn" data-acao="limpa-revisao">Começar de novo</button></div></section>' +
      l.map((b, bi) => '<section class="bloco"><h2><span aria-hidden="true">' + esc(b.emoji) + '</span> ' + esc(b.bloco) + '</h2>' + b.itens.map((x, i) => itemMarcar(x, 'data-revisa="' + bi + ':' + i + '"', revisados.has(bi + ':' + i))).join('') + '</section>').join('') + '</div></div>';
  }
};
function abaChecklist() {
  const cab = '<div class="abas" role="tablist">' + SUBS.map(s => '<button role="tab" data-sub="' + s[0] + '" aria-selected="' + (s[0] === sub) + '">' + s[1] + '</button>').join('') + '</div>';
  if (window.Biblioteca) return cab + TELAS_CHECKLIST[sub](window.Biblioteca);
  if (bibliotecaFalhou) return cab + '<p class="bloco vazio">Não encontrei o arquivo js/biblioteca.js, que traz o conteúdo desta aba. O resto do painel funciona normalmente.</p>';
  carregaBiblioteca().then(() => { if (aba === 'checklist') desenha(); });
  return cab + '<p class="carregando">Carregando...</p>';
}
function fichaReferencia(r) {
  const y = idYoutube(r.youtube);
  const parte = (t, x) => x ? '<h3>' + t + '</h3><p>' + rico(x) + '</p>' : '';
  abreJanela(r.titulo, '<div class="ficha"><p>' + [r.emoji + ' ' + r.estilo, r.duracao, r.marca, r.audiencia].map(x => '<span class="pil">' + esc(x) + '</span>').join(' ') + '</p>' +
    (y ? '<div id="toca"><button class="btn btn-main" data-acao="assistir">' + ico('video') + 'Assistir ao vídeo</button></div>' : '') +
    parte('Gancho', r.gancho) + parte('Por que funciona', r.porque) + parte('O diferencial', r.diferencial) + parte('O erro comum', r.erro) + '<h3>Roteiro</h3>' + quadroTempos(r.roteiro) + '</div>', true);
  aoClicarJanela = e => {
    if (e.target.closest('[data-acao="assistir"]')) janela.querySelector('#toca').innerHTML = '<iframe class="quadro" src="https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&playsinline=1&rel=0" title="Vídeo de referência" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  };
}
async function marcaItem(caixa) {
  const k = caixa.dataset.marca, liga = caixa.checked;
  const atualiza = sim => {
    dados.marcados = dados.marcados.filter(m => m.chave !== k);
    if (sim) dados.marcados.push({ chave: k });
    caixa.checked = sim;
    pintaProgresso();
  };
  atualiza(liga);
  let error;
  try { ({ error } = liga ? await banco.from('marcados').upsert({ chave: k }) : await banco.from('marcados').delete().eq('chave', k)); } catch (e) { error = e; }
  if (error) { atualiza(!liga); recado(explica(error, 'marcados'), true); }
}
function pintaProgresso() {
  const pinta = (raiz, caixas) => { const f = caixas.filter(c => c.checked).length; raiz.querySelector('.progresso i').style.width = pct(f, caixas.length) + '%'; return f; };
  tela.querySelectorAll('[data-dobra]').forEach(d => { const c = [...d.querySelectorAll('[data-marca]')]; if (c.length) d.querySelector('.quantos').textContent = pinta(d, c) + ' de ' + c.length; });
  const g = tela.querySelector('.geral'), c = [...tela.querySelectorAll('[data-marca]')];
  if (g) { const f = pinta(g, c); document.getElementById('geral-txt').textContent = f + ' de ' + c.length + ' prontos'; document.getElementById('geral-pct').textContent = pct(f, c.length) + '%'; }
}

/* ============ 10. ESTRUTURA, MENU E DESENHO ============ */
const ABAS = {
  portfolio: { nome: 'Portfólio', icone: 'video', monta: abaPortfolio, usa: ['videos', 'visitas'] },
  marcas: { nome: 'Marcas', icone: 'marcas', monta: abaMarcas, usa: ['marcas'] },
  calendario: { nome: 'Calendário', icone: 'calendario', monta: abaCalendario, usa: ['calendario', 'campanhas'] },
  campanhas: { nome: 'Campanhas', icone: 'campanhas', monta: abaCampanhas, usa: ['campanhas'] },
  checklist: { nome: 'Checklist', titulo: 'Checklist Portfólio', icone: 'checklist', monta: abaChecklist, usa: ['marcados'] }
};
const abaDoEndereco = () => { const h = location.hash.slice(1); return Object.prototype.hasOwnProperty.call(ABAS, h) ? h : 'portfolio'; };
let aba = abaDoEndereco(), carregou = false;
const menuDe = l => l.map(k => '<button data-aba="' + k + '">' + ico(ABAS[k].icone) + ABAS[k].nome + '</button>').join('');
app.innerHTML = '<aside class="menu" id="menu"><p class="logo">Laís <em>Costa</em></p><nav aria-label="Menu do painel"><h2>meu site</h2>' + menuDe(['portfolio', 'marcas']) + '<h2>minha rotina</h2>' + menuDe(['calendario', 'campanhas', 'checklist']) + '</nav>' +
  '<div class="menu-pe"><a href="../" target="_blank" rel="noopener">Ver meu site ' + ico('fora') + '</a><p>' + esc(sessao.user && sessao.user.email) + '</p><button class="btn" data-acao="sair">' + ico('sair') + 'Sair</button></div></aside><div class="veu" data-acao="fecha-menu"></div>' +
  '<main class="conteudo"><div class="topo"><button class="abre-menu" data-acao="menu" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu">' + ico('menu') + '</button><h1 id="titulo"></h1></div><div class="avisos" id="avisos"></div><div id="tela"></div></main>';
const tela = document.getElementById('tela');
function menuAberto(sim) {
  app.classList.toggle('menu-aberto', sim);
  app.querySelector('.abre-menu').setAttribute('aria-expanded', sim);
  if (sim) app.querySelector('[data-aba][aria-current]').focus();
}
function pintaAvisos() { document.getElementById('avisos').innerHTML = Object.values(avisos).map(a => '<p class="faixa" role="status">' + esc(a) + '</p>').join(''); }
function desenha() {
  const A = ABAS[aba], titulo = A.titulo || A.nome;
  document.getElementById('titulo').textContent = titulo;
  document.title = titulo + ' | Painel da Laís';
  app.querySelectorAll('[data-aba]').forEach(b => { if (b.dataset.aba === aba) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  pintaAvisos();
  if (!carregou) { tela.innerHTML = '<p class="carregando">Carregando seus dados...</p>'; return; }
  try { tela.innerHTML = A.monta(); if (aba === 'portfolio') ligaArrastar(); }
  catch (e) {
    console.error(e);
    tela.innerHTML = '<p class="bloco vazio">Não consegui montar esta aba agora. As outras continuam funcionando. Atualize a página e, se continuar, rode o banco.sql de novo.</p>';
  }
}
async function trocaAba(nova) {
  aba = nova;
  menuAberto(false);
  desenha();
  scrollTo(0, 0);
  if (!carregou) return;
  /* busca de novo o que esta aba usa: um lead pode ter chegado agora */
  await Promise.all(ABAS[nova].usa.map(carrega));
  if (aba === nova && !janela.open && !tela.contains(document.activeElement)) desenha();
}
window.addEventListener('hashchange', () => { const n = abaDoEndereco(); if (n !== aba) trocaAba(n); });

app.addEventListener('click', async e => {
  const t = e.target;
  const bAba = t.closest('[data-aba]');
  if (bAba) { if (bAba.dataset.aba !== aba) location.hash = bAba.dataset.aba; else menuAberto(false); return; }
  const bSub = t.closest('[data-sub]');
  if (bSub) { sub = bSub.dataset.sub; desenha(); tela.querySelector('[data-sub="' + sub + '"]').focus(); return; }
  const bFil = t.closest('[data-filtro]');
  if (bFil) {
    const nome = bFil.dataset.filtro, valor = bFil.dataset.valor;
    filtro[nome] = valor;
    desenha();
    tela.querySelector('[data-filtro="' + nome + '"][data-valor="' + valor + '"]').focus();
    return;
  }
  const bOrd = t.closest('[data-ordena]');
  if (bOrd) {
    const c = bOrd.dataset.ordena;
    if (ordem.col === c) ordem.desce = !ordem.desce; else { ordem.col = c; ordem.desce = false; }
    document.getElementById('lista').innerHTML = listaCampanhas();
    tela.querySelector('[data-ordena="' + c + '"]').focus();
    return;
  }
  const bRef = t.closest('[data-ref]');
  if (bRef) { fichaReferencia(window.Biblioteca.REFERENCIAS[bRef.dataset.ref]); return; }

  const b = t.closest('[data-acao]'), acao = b && b.dataset.acao;
  const linha = t.closest('[data-id]'), id = linha && Number(linha.dataset.id), dia = t.closest('[data-dia]');
  const acha = tabela => dados[tabela].find(x => x.id === id);
  switch (acao) {
    case 'menu': menuAberto(true); return;
    case 'fecha-menu': menuAberto(false); return;
    case 'sair':
      b.disabled = true;
      try { await banco.auth.signOut({ scope: 'local' }); } catch (err) { /* sai mesmo sem internet */ }
      location.replace(LOGIN);
      return;
    case 'novo-video': formVideo(); return;
    case 'edita-video': formVideo(acha('videos')); return;
    case 'apaga-video': confirma(acha('videos').titulo, () => apaga('videos', id)); return;
    case 'olho': {
      b.disabled = true;
      const r = await salva('videos', { visivel: !acha('videos').visivel }, id);
      if (r) recado(r.visivel ? 'Aparecendo no site' : 'Escondido do site');
      desenha();
      return;
    }
    case 'arrastar': return;
    case 'nova-marca': formMarca(); return;
    case 'edita-marca': formMarca(acha('marcas')); return;
    case 'csv-marcas':
      baixaCSV('marcas', ['Marca', 'Instagram', 'E-mail', 'Telefone', 'Situação', 'Observação', 'Último contato'],
        marcasFiltradas().map(m => [m.nome, arroba(m.instagram) ? 'instagram.com/' + arroba(m.instagram) : m.instagram, m.email, String(m.telefone || '').replace(/^\+/, ''), m.situacao, m.obs, dataBR(m.ultimo_contato)]));
      return;
    case 'nova-campanha': formCampanha(); return;
    case 'edita-campanha': formCampanha(acha('campanhas')); return;
    case 'estrela':
      b.disabled = true;
      await salva('campanhas', { favorita: !acha('campanhas').favorita }, id);
      desenha();
      return;
    case 'csv-campanhas':
      baixaCSV('campanhas', ['Campanha', 'Cliente', 'Tipo', 'Status', 'Qtd', 'Valor', 'Prazo', 'Pagamento', 'Ativa', 'Destaque'],
        campanhasFiltradas().map(c => [c.campanha, c.cliente, c.tipo, c.status, numero(c.qtd), numero(c.valor).toFixed(2).replace('.', ','), dataBR(c.prazo), c.pagamento, c.ativa !== false ? 'sim' : 'não', c.favorita ? 'sim' : 'não']));
      return;
    case 'mes-antes':
    case 'mes-depois':
      mes = new Date(mes.getFullYear(), mes.getMonth() + (acao === 'mes-antes' ? -1 : 1), 1);
      desenha();
      tela.querySelector('[data-acao="' + acao + '"]').focus();
      return;
    case 'este-mes': mes = primeiroDia(); desenha(); return;
    case 'novo-item': formItem(); return;
    case 'novo-no-dia': formItem(null, dia.dataset.dia); return;
    case 'ver-dia': verDia(dia.dataset.dia); return;
    case 'abre-item': { const x = t.closest('[data-de]'); abreItem(x.dataset.de, Number(x.dataset.id)); return; }
    case 'feito': marcaFeito(id, b.checked); return;
    case 'limpa-revisao': revisados.clear(); roteiro = ''; desenha(); return;
  }
  if (t.closest('a, button, input, label')) return;
  if (dia) {
    /* no celular não cabe o texto no quadradinho, então o toque mostra a lista do dia */
    if (innerWidth <= 860 && itensDoCalendario().some(i => i.data === dia.dataset.dia)) verDia(dia.dataset.dia); else formItem(null, dia.dataset.dia);
    return;
  }
  const abre = t.closest('[data-abre]');
  if (abre && !String(getSelection())) { if (abre.dataset.abre === 'marca') formMarca(acha('marcas')); else formCampanha(acha('campanhas')); }
});
app.addEventListener('input', e => {
  const c = e.target.dataset.busca;
  if (c) { filtro[c] = e.target.value; document.getElementById('lista').innerHTML = aba === 'marcas' ? listaMarcas() : listaCampanhas(); }
  if (e.target.id === 'roteiro') { roteiro = e.target.value; document.getElementById('contagem').textContent = contaRoteiro(); }
});
app.addEventListener('change', e => {
  if (e.target.dataset.marca) marcaItem(e.target);
  const k = e.target.dataset.revisa;
  if (k) {
    if (e.target.checked) revisados.add(k); else revisados.delete(k);
    document.getElementById('rev-txt').textContent = revisados.size + ' de ' + tela.querySelectorAll('[data-revisa]').length + ' conferidos';
  }
});
app.addEventListener('toggle', e => {
  const k = e.target.dataset && e.target.dataset.dobra;
  if (k) { if (e.target.open) abertos.add(k); else abertos.delete(k); }
}, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && app.classList.contains('menu-aberto')) { menuAberto(false); app.querySelector('.abre-menu').focus(); }
});

desenha();
mostraPagina();
await Promise.all(Object.keys(ESQUEMA).map(carrega));
carregou = true;
desenha();
})();
