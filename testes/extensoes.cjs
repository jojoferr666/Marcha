// node testes/extensoes.cjs          confere as extensões do site (docs/extensoes) e escreve o indice.json
// node testes/extensoes.cjs --ver    só confere: é o que corre quando alguém propõe uma
// O Marcha volta a conferir tudo, por dentro, quando a extensão se instala: aqui apanha-se o que salta à vista.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '../docs/extensoes'), TIPOS = ['modelo', 'material', 'pessoal', 'aspeto', 'rede', 'cenario', 'valores'], mal = [], l = [];
for (const n of fs.readdirSync(D).sort()) {
  if (n === 'indice.json') continue; const erro = t => mal.push(`${n}: ${t}`); if (!/^[a-z0-9-]{1,80}\.marcha$/.test(n)) { erro('o nome só pode ter letras minúsculas, algarismos e hífenes, e acabar em .marcha'); continue; }
  const t = fs.readFileSync(path.join(D, n), 'utf8'); if (t.length > 2e6) erro('passa de 2 MB'); let o; try { o = JSON.parse(t); } catch (e) { erro(`não é JSON: ${e.message}`); continue; }
  if (o.marcha !== 1 || !TIPOS.includes(o.tipo) || !o.dados || typeof o.dados !== 'object') erro('não é uma extensão do Marcha'); if (!o.nome || String(o.nome).length > 80) erro('falta o nome'); if (/<\s*script|javascript:|@import/i.test(t)) erro('só pode trazer dados');
  l.push({ f: n.slice(0, -7), tipo: o.tipo, nome: o.nome, ...(o.autor ? { autor: String(o.autor).slice(0, 80) } : {}), ...(o.nota ? { nota: String(o.nota).slice(0, 400) } : {}), ...(o.en ? { en: o.en } : {}) });
}
const vistos = new Set(); for (const o of l) { const k = `${o.tipo}|${o.nome}`; if (vistos.has(k)) mal.push(`${o.f}: já há outra com o nome «${o.nome}»`); vistos.add(k); }
if (mal.length) { console.error(mal.join('\n')); process.exit(1); }
if (!process.argv.includes('--ver')) fs.writeFileSync(path.join(D, 'indice.json'), JSON.stringify(l, null, 1) + '\n'); console.log(`${l.length} extensões no site`);
