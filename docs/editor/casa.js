// A página dos projetos, que é o que se vê sem nenhum projeto aberto; fechar um projeto; e abrir outro noutra janela.
// Aqui S.P é um projeto vazio que não se guarda (S.casa = true). Se alguém lhe puser estações, passa a ser um projeto a sério.
const CASA_T = { projetos: 'Projetos', tutoriais: 'Tutoriais', extensoes: 'Extensões', definicoes: 'Definições' }, casa = { a: null, v: null, no: null };
// cada projeto só pode estar aberto numa janela: duas a guardar por cima uma da outra estragavam trabalho
const TRANCA = {
  solta() { this.larga?.(); this.larga = this.id = null; },
  async prende(id, vezes = 2) {
    if (this.id === id) return true; if (!navigator.locks || JANELA || window.claude) { this.id = id; return true; }
    for (let i = 0; i < vezes; i++) { const larga = await new Promise(ok => navigator.locks.request('marcha-' + id, { ifAvailable: true }, l => l ? new Promise(s => ok(s)) : ok(null)).catch(() => ok(() => {}))); if (larga) { this.solta(); this.larga = larga; this.id = id; return true; } await new Promise(ok => setTimeout(ok, 120)); }
    return false;
  },
  async abertos() { await new Promise(ok => setTimeout(ok)); try { return new Set((await navigator.locks.query()).held.map(l => l.name).filter(n => n.startsWith('marcha-')).map(n => n.slice(7))); } catch { return new Set(); } },
};
const entreJanelas = 'BroadcastChannel' in window ? new BroadcastChannel('marcha-janelas') : null; if (entreJanelas) entreJanelas.onmessage = ({ data: d }) => { if (d.mostra && d.mostra === S.id && !S.casa) { PC?.foca?.(); window.focus(); } if (d.mudou && S.casa) mostra(); };
const variasJanelas = () => !DROID && !window.claude && !JANELA && !estreito();
function abreJanelaP(id) { if (PC?.janelaP) { PC.janelaP(id); return true; } const w = open(`${location.pathname}?projeto=${encodeURIComponent(id)}`, '_blank'); return !!w; }
function jaAberto(id) { entreJanelas?.postMessage({ mostra: id }); aviso(PC ? 'Esse projeto já está aberto noutra janela.' : 'Esse projeto já está aberto noutro separador do browser.'); }

function irCasa() {
  if (!JANELA) canal?.postMessage({ fecha: true }); canal?.close(); canal = null; TRANCA.solta(); para(false); clearTimeout(copia.t); fechaGuia2(); try { sessionStorage.removeItem('marcha-aberto'); } catch { /* sem espaço */ }
  limpaExemplos(); const P = Projeto.novo(trad('Projeto novo')); Object.assign(S, { ...LIMPO(), P, id: null, casa: true }); poeDisposicao(null); for (const id of [...vivas.keys()]) tiraViva(id); casaVer('projetos'); mostra();
}
async function limpaExemplos() { try { const ab = await TRANCA.abertos(); for (const e of await BD.todos('projetos')) if (e.deEx && !ab.has(e.id) && Date.now() - e.t > 6e4) await BD.apaga('projetos', e.id); } catch { /* fica para a próxima */ } } // exemplos abertos noutra janela em que ninguém mexeu
function saiCasa() { if (!S.casa) return; S.casa = false; document.body.classList.remove('casa'); casa.v?.tira?.(); casa.no?.remove(); casa.v = casa.no = null; if (APP.dicas && !JANELA) setTimeout(() => S.P.estacoes.length && !guia.id && !$('caixa').open && dica(), 700); }
function casaVer(tipo, d = {}) { casa.v?.tira?.(); casa.no?.remove(); casa.a = { id: 'casa', tipo, nome: null, d }; casa.no = el('div', { className: 'sep casaS ' + tipo }); casa.v = TIPOS[tipo].cria(casa.a, casa.no); }
function mostraCasa() {
  document.body.classList.add('casa'); document.title = 'Marcha'; const n = $('casa'); if (!casa.no) casaVer('projetos');
  if (casa.no.parentNode !== n) n.replaceChildren(el('div', { className: 'casaT' }, partes('casaV', Object.entries(CASA_T), casa.a.tipo, v => { casaVer(v); mostra(); }, 'Página')), casa.no); casa.v.mostra(); casa.v.mede?.();
}
// guarda e volta à página dos projetos. No computador guarda no ficheiro; um projeto vazio, ou um exemplo em que não se mexeu, não fica na lista
async function fechaProjeto() {
  if (S.casa || JANELA) return; const { P } = S; if ($('caixa').open) fechaCaixa(); document.activeElement?.blur?.();
  if (!P.estacoes.length || (S.deEx && !P.passos.length)) { S.apagar = true; clearTimeout(copia.t); await BD.apaga('projetos', S.id).catch(() => {}); S.apagar = false; }
  else { if (PC && P.porGuardar) { await guarda(); if (P.porGuardar) return; } await guardaJa(); }
  const nome = P.nome; irCasa(); if (P.estacoes.length && !S.deEx) aviso(`«${nome}» guardado e fechado.`); entreJanelas?.postMessage({ mudou: true });
}
// abre um projeto acabado de fazer ou de ler. Com outro aberto, vai para uma janela nova e o primeiro fica como está
async function abreP(P, caminho = null, op = {}) {
  if (caminho) { const ja = (await BD.todos('projetos').catch(() => [])).find(e => e.caminho === caminho); if (ja?.id === S.id) return true; if (ja && (!ja.porGuardar || ja.texto === P.texto)) op = { id: ja.id, abas: ja.abas, per: ja.per, sem: ja.sem, ...op }; }
  if (!S.casa && S.P?.estacoes.length && variasJanelas()) {
    const id = op.id ?? novoIdP(); try { await BD.poe('projetos', { id, nome: P.nome, texto: P.texto, porGuardar: P.porGuardar, caminho, t: Date.now(), abas: op.abas, per: op.per, deEx: !!op.ex, resumo: resumoP(P) }); if (abreJanelaP(id)) { aviso(`«${P.nome}» abriu noutra janela.`); return true; } op = { ...op, id }; await guardaJa(); } catch { /* sem base de dados ou com as janelas proibidas: abre aqui */ }
  }
  if (op.id && !await TRANCA.prende(op.id)) { jaAberto(op.id); return false; } if (op.sem !== undefined) P.sem = op.sem; entra(P, caminho, op); return true;
}
async function abreGuardado(id, noutra = false) {
  if (id === S.id) return abreAba('rede'); if ((await TRANCA.abertos()).has(id)) return jaAberto(id); if (variasJanelas() && (noutra || !S.casa) && abreJanelaP(id)) return;
  const e = await leP(id); if (!e) return aviso('Esse projeto já não está neste aparelho.', { erro: true }); if (!S.casa) await guardaJa(); if (!await TRANCA.prende(id)) return jaAberto(id); try { abreEstado(e); } catch (x) { TRANCA.solta(); aviso(`Não consegui abrir «${e.nome}». ${x.message}`, { erro: true }); if (!S.casa) irCasa(); }
}
// projetos guardados; se o browser não der base de dados, há só a cópia simples do último
const copiaSimples = () => { try { return JSON.parse(localStorage.getItem('marcha-projeto')); } catch { return null; } }, todosP = async () => { try { return (await BD.todos('projetos')).filter(e => !e.deEx).sort((a, b) => b.t - a.t); } catch { return [copiaSimples()].filter(Boolean); } }, leP = async id => { try { return await BD.le('projetos', id); } catch { const e = copiaSimples(); return e?.id === id ? e : null; } };
