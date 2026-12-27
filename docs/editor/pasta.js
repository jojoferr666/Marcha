// A pasta do Marcha no Android: a mesma do computador, com os mesmos pedidos (projetosM, abreM, guarda, copia, extensoesM), num sítio que a pessoa escolhe uma vez.
// Quem mexe nos ficheiros é o Pasta.kt, com quatro ações: lista, le, escreve e apaga.
const PASTA_D = DROID?.pastaNome ? (() => {
  const limpo = t => String(t).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').replace(/[. ]+$/, '').trim().slice(0, 80) || 'Sem nome', b64 = t => b64n(new TextEncoder().encode(t)), z = n => String(n).padStart(2, '0');
  const pede = async (acao, caminho, dados = '') => { const r = await pedeD(n => DROID.pasta(n, acao, caminho, dados)); if (!r || r.erro) throw Error(r?.erro ?? 'A pasta não responde.'); return r; }, lista = async c => (await pede('lista', c)).l, bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  return {
    get tem() { return !!DROID.pastaNome(); }, nome: () => DROID.pastaNome(),
    async escolhe() { const r = await pedeD(n => DROID.pastaEscolhe(n)); if (r?.erro) throw Error(r.erro); return !!r; },
    async projetosM() { const r = []; for (const d of await lista('Projetos')) if (d.d) for (const f of await lista(`Projetos/${d.n}`)) if (!f.d && /\.fpl$/i.test(f.n)) r.push({ nome: f.n.replace(/\.fpl$/i, ''), caminho: `Projetos/${d.n}/${f.n}`, t: f.t }); return r.sort((a, b) => b.t - a.t); },
    async abreM(c) { const r = await pede('le', c); return { nome: r.nome, caminho: c, bytes: bytes(r.texto) }; },
    async guarda({ caminho, nome, texto }) { if (!caminho) { const n = limpo(nome.replace(/\.fpl$/i, '')), ha = new Set((await lista('Projetos')).map(d => d.n.toLowerCase())); let k = n, i = 2; while (ha.has(k.toLowerCase())) k = `${n} (${i++})`; caminho = `Projetos/${k}/${k}.fpl`; } await pede('escreve', caminho, b64(texto)); return { caminho, nome: caminho.split('/').pop() }; },
    async copia({ caminho, nome, texto, quantas }) { const p = caminho.replace(/\/[^/]*$/, '') + '/Cópias', base = limpo(nome) + ' - cópia ', d = new Date(); await pede('escreve', `${p}/${base}${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}h${z(d.getMinutes())}.fpl`, b64(texto)); const l = (await lista(p)).map(f => f.n).filter(f => f.startsWith(base) && f.endsWith('.fpl')).sort(); for (const f of l.slice(0, Math.max(0, l.length - quantas))) await pede('apaga', `${p}/${f}`); },
    async extensoesM({ dadas, minhas, tiradas = [] }) { // só escreve o que falta ou tem outro tamanho: cada ficheiro custa um pedido ao Android
      const novas = [], poe = async (pasta, l, tira) => { const p = `Extensões/${pasta}`, ha = new Map((await lista(p)).filter(f => !f.d).map(f => [f.n.toLowerCase(), f])), quer = new Map(); for (const e of l) { let n = limpo(e.nome), i = 2; while (quer.has(`${n}.marcha`.toLowerCase())) n = `${limpo(e.nome)} (${i++})`; quer.set(`${n}.marcha`.toLowerCase(), [`${n}.marcha`, e.texto]); }
        for (const [k, [f, t]] of quer) if (ha.get(k)?.b !== new TextEncoder().encode(t).length) await pede('escreve', `${p}/${f}`, b64(t)); for (const [k, f] of ha) if (k.endsWith('.marcha') && !quer.has(k)) { if (tira || tiradas.some(n => `${limpo(n)}.marcha`.toLowerCase() === k)) await pede('apaga', `${p}/${f.n}`); else novas.push({ nome: f.n, bytes: bytes((await pede('le', `${p}/${f.n}`)).texto) }); } };
      try { await poe('Do Marcha', dadas, true); await poe('Minhas', minhas, false); } catch (e) { return { erro: e.message }; } return { novas };
    },
  };
})() : null;
const naPastaM = () => PC?.pastaM ? PC : PASTA_D?.tem ? PASTA_D : null; // onde estão os projetos e as extensões, se houver pasta
async function escolhePastaD() { try { if (!await PASTA_D.escolhe()) return; aviso(`A pasta do Marcha é ${PASTA_D.nome()}.`); mostra(); await pastaExt(); mostra(); } catch (e) { aviso(e.message, { erro: true }); } }
