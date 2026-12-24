// node testes/ver.cjs pasta : fotografa os ecrãs do editor
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright'), path = require('path'), out = process.argv[2] ?? '.', ED = path.join(__dirname, '../docs');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  for (const [nome, o] of [['pc', { viewport: { width: 1440, height: 900 } }], ['escuro', { viewport: { width: 1280, height: 800 }, colorScheme: 'dark' }], ['tel', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
    const c = await b.newContext({ reducedMotion: 'reduce', ...o }), p = await c.newPage(); p.on('pageerror', e => console.log('ERRO', nome, e.stack.slice(0, 400))); p.on('console', m => m.type() === 'error' && console.log('consola', m.text().slice(0, 200)));
    await c.route('**/*', r => { const u = new URL(r.request().url()); return u.host === 'app' ? r.fulfill({ path: path.join(ED, u.pathname) }) : r.abort(); });
    await p.goto('http://app/editor/index.html#exemplo'); await p.waitForFunction(() => S.P?.estacoes.length > 600); await p.waitForTimeout(500); const foto = n => p.screenshot({ path: path.join(out, `${nome}-${n}.png`) });
    await foto('rede'); await p.evaluate(() => vRede.poeModo('esq')); await p.waitForFunction(() => vRede.modo === 'esq' && vRede.esquema, null, { timeout: 30000 }); await p.waitForTimeout(300); await foto('esquema');
    await p.evaluate(() => poeAba('grafico')); await p.waitForTimeout(300); await foto('grafico'); await p.evaluate(() => escolhe({ com: S.P.comboios.find(c => S.P.trajetos(c, percurso()).length) })); await p.waitForTimeout(300); await foto('comboio');
    await p.evaluate(() => poeAba('tabela')); await p.waitForTimeout(200); await foto('tabela'); await p.evaluate(() => poeAba('conflitos')); await p.evaluate(() => S.P.conflitos[0] && escolhe({ conf: S.P.conflitos[0] })); await p.waitForTimeout(300); await foto('conflitos');
    await p.evaluate(() => { poeAba('grafico'); caixaComboio(); }); await p.waitForTimeout(700); await foto('novo'); await c.close();
  } await b.close(); })();
