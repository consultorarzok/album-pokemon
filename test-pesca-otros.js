/* Pesca vista por los demás (02/12): A tira la línea desde el muelle y sube a un bote; B (otro celular) tiene que ver la línea, la boya, el "!" y el bote.
   Correr con el servidor local: SERVIDOR=http://localhost:8790 SHOTS=<dir> node test-pesca-otros.js */
let chromium;
try{ ({ chromium } = require('playwright')); }
catch(e){ ({ chromium } = require(process.env.PLAYWRIGHT_PATH || '/root/.npm/_npx/e41f203b7505f1fb/node_modules/playwright')); }
const SERVIDOR = process.env.SERVIDOR || 'http://localhost:8790', SHOTS = process.env.SHOTS || '/tmp';
let ok = 0, fail = 0;
const check = (n, c, x) => { if(c){ ok++; console.log('  ✅ ' + n); } else { fail++; console.log('  ❌ ' + n + (x !== undefined ? '  → ' + JSON.stringify(x) : '')); } };
const esperar = (pg, fn, arg, ms = 9000) => pg.waitForFunction(fn, arg, {timeout: ms}).then(() => true, () => false);
const suf = Math.random().toString(36).slice(2, 6);
async function abrir(br, nombre){
  const ctx = await br.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
  const p = await ctx.newPage(); const errores = []; p.on('pageerror', e => errores.push(e.message)); p.on('dialog', d => d.accept());
  await ctx.route(/n8n\.consultorarz\.com/, r => r.abort());
  const ids = await (async () => { const q = await ctx.newPage(); await q.goto('file:///root/pokemon/index.html'); const r = await q.evaluate(() => REGALOS.map(r => r.id)); await q.close(); return r; })();
  await p.addInitScript(([srv, regalos, nombre]) => {
    if(sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1');
    localStorage.clear(); localStorage.setItem('album-servidor', srv); localStorage.setItem('album-avatar', 'red'); localStorage.setItem('album-kanto-jugador', nombre);
    localStorage.setItem('album-kanto-dispositivo', 'd' + nombre.replace(/\W/g, '')); localStorage.setItem('album-kanto-regalos', JSON.stringify(regalos));
    localStorage.setItem('album-kanto-pin-ofrecido', '1'); localStorage.setItem('album-novedades-id', '99999999'); localStorage.setItem('album-central-test', '1');
    const st = {}; for(let i = 1; i <= 1025; i++) st[i] = {got: false, dup: 0};
    localStorage.setItem('album-kanto-progreso', JSON.stringify({coins: 100000, state: st, bolas: {roja: 30, azul: 0, ultra: 5, maestra: 0}}));
  }, [SERVIDOR, ids, nombre]);
  await p.goto('file:///root/pokemon/index.html'); await p.click('#portadaEntrar', {force: true}).catch(() => {});
  await esperar(p, () => servidorListo, null, 20000);
  await p.evaluate(() => abrirAventura()); await p.waitForTimeout(1500);
  for(let i = 0; i < 4; i++) for(const s of ['#avisoRegaloBtn', '#specialContinueBtn', '#pinNoBtn', '#novCierraBtn']) if(await p.isVisible(s)){ await p.click(s, {timeout: 1500}).catch(() => {}); await p.waitForTimeout(200); }
  return {ctx, p, errores};
}
const aPos = (p, x, y, dir) => p.evaluate(([x, y, dir]) => { advPx = x * ADV_PX; advPy = y * ADV_PX - 3; advDir = dir; advEje = {x: 0, y: 0}; }, [x, y, dir]);
(async () => {
  const br = await chromium.launch();
  const A = await abrir(br, 'Pescador A ' + suf), B = await abrir(br, 'Mirón B ' + suf);
  check('los dos se conectaron al mundo', await esperar(A.p, () => MUNDO.ws && MUNDO.ws.readyState === 1, null, 15000) && await esperar(B.p, () => MUNDO.ws && MUNDO.ws.readyState === 1, null, 15000));
  // A compra una caña y se para en el muelle; B se para cerca (también en el muelle, más al sur)
  await A.p.evaluate(() => accionServidor('canaComprar', {tipo: 'comun'})); await A.p.waitForTimeout(800);
  await aPos(A.p, 28, 280, 'izq'); await aPos(B.p, 28, 284, 'arriba'); await B.p.waitForTimeout(1500);
  check('B ve a A en el mapa', await esperar(B.p, () => Object.values(MUNDO.otros).some(o => /Pescador A/.test(o.n)), null, 8000));
  await A.p.click('#advPescarBtn');
  check('A tiró la línea', await esperar(A.p, () => pescaFase === 'espera' || pescaFase === 'pica', null, 5000));
  check('B ve la línea de A (boya)', await esperar(B.p, () => Object.values(MUNDO.otros).some(o => /Pescador A/.test(o.n) && o.f && o.f.length === 3), null, 5000));
  await B.p.screenshot({path: SHOTS + '/pesca-otros-linea.png'});
  check('A recibe el "pica" y B ve el "!" (fase 1)', await esperar(A.p, () => pescaFase === 'pica', null, 8000) && await esperar(B.p, () => Object.values(MUNDO.otros).some(o => /Pescador A/.test(o.n) && o.f && o.f[2] === 1), null, 4000));
  await B.p.screenshot({path: SHOTS + '/pesca-otros-pica.png'});
  await A.p.evaluate(() => document.getElementById('advPescarBtn').click()); await A.p.waitForTimeout(1500);
  await A.p.evaluate(() => { if(encuentro){ document.getElementById('encCloseBtn').click(); } }); await A.p.waitForTimeout(800);
  check('al recoger, B deja de ver la línea', await esperar(B.p, () => !Object.values(MUNDO.otros).some(o => /Pescador A/.test(o.n) && o.f), null, 6000));
  // bote
  await aPos(A.p, 28, 273, 'arriba'); await A.p.waitForTimeout(700); await A.p.click('#advBoteBtn'); await A.p.waitForTimeout(500);
  await A.p.evaluate(() => { advEje = {x: -1, y: 0}; advDir = 'izq'; }); await A.p.waitForTimeout(1500); await A.p.evaluate(() => { advEje = {x: 0, y: 0}; advDir = 'izq'; });
  await aPos(B.p, 28, 273, 'arriba'); await B.p.waitForTimeout(1200);
  check('B ve a A arriba de un bote', await esperar(B.p, () => Object.values(MUNDO.otros).some(o => /Pescador A/.test(o.n) && o.b === 1), null, 6000));
  await A.p.click('#advPescarBtn'); await A.p.waitForTimeout(1200);
  await B.p.screenshot({path: SHOTS + '/pesca-otros-bote.png'});
  check('sin errores de JS', A.errores.length + B.errores.length === 0, [...A.errores, ...B.errores].slice(0, 3));
  console.log(`\n${ok} bien, ${fail} mal`); await br.close(); process.exit(fail ? 1 : 0);
})();
