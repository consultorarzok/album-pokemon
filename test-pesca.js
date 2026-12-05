/* Pesca (02/12) en MODO SERVIDOR: comprar caña en la Tienda, elegirla en la Mochila, pescar desde el muelle y desde el bote.
   Correr: (en /root/pokemon-servidor) wrangler dev --local --port 8790 --persist-to <dir>  y después  SERVIDOR=http://localhost:8790 SHOTS=<dir de capturas> node test-pesca.js */
let chromium;
try{ ({ chromium } = require('playwright')); }
catch(e){ ({ chromium } = require(process.env.PLAYWRIGHT_PATH || '/root/.npm/_npx/e41f203b7505f1fb/node_modules/playwright')); }
const SERVIDOR = process.env.SERVIDOR || 'http://localhost:8790', SHOTS = process.env.SHOTS || '/tmp';
let ok = 0, fail = 0;
const check = (n, c, x) => { if(c){ ok++; console.log('  ✅ ' + n); } else { fail++; console.log('  ❌ ' + n + (x !== undefined ? '  → ' + JSON.stringify(x) : '')); } };
const esperar = (pg, fn, arg, ms = 9000) => pg.waitForFunction(fn, arg, {timeout: ms}).then(() => true, () => false);
(async () => {
  // la base local recuerda corridas anteriores: se rehace la cuenta de prueba (misma receta que test/tienda.test.js)
  await fetch(SERVIDOR + '/admin/rehacer-migracion', {method: 'POST', headers: {'content-type': 'text/plain', 'x-admin': process.env.ADMIN_CLAVE || 'prueba-local'}, body: JSON.stringify({nombre: 'zeta centeno'})}).catch(() => {});
  const br = await chromium.launch();
  const ctx = await br.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
  const p = await ctx.newPage();
  const errores = []; p.on('pageerror', e => errores.push(e.message));
  p.on('dialog', d => d.accept());
  await ctx.route(/n8n\.consultorarz\.com/, r => r.abort());
  const ids = await (async () => { const q = await ctx.newPage(); await q.goto('file:///root/pokemon/index.html'); const r = await q.evaluate(() => REGALOS.map(r => r.id)); await q.close(); return r; })();
  await p.addInitScript(([srv, regalos]) => {
    if(sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1');
    localStorage.clear(); localStorage.setItem('album-servidor', srv);
    localStorage.setItem('album-avatar', 'red'); localStorage.setItem('album-kanto-jugador', 'ZeTa Centeno');
    localStorage.setItem('album-kanto-dispositivo', 'dpesca' + Math.random().toString(36).slice(2, 7)); localStorage.setItem('album-kanto-regalos', JSON.stringify(regalos));
    localStorage.setItem('album-kanto-pin-ofrecido', '1'); localStorage.setItem('album-novedades-id', '99999999'); localStorage.setItem('album-central-test', '1');
    const st = {}; for(let i = 1; i <= 1025; i++) st[i] = {got: false, dup: 0};
    [1, 4, 7, 16, 19].forEach(i => st[i] = {got: true, dup: 0});
    localStorage.setItem('album-kanto-progreso', JSON.stringify({coins: 200000, state: st, bolas: {roja: 30, azul: 0, ultra: 5, maestra: 0}}));
  }, [SERVIDOR, ids]);
  await p.goto('file:///root/pokemon/index.html');
  await p.click('#portadaEntrar', {force: true}).catch(() => {});
  check('se conectó al servidor', await esperar(p, () => servidorListo, null, 20000));
  check('es la cuenta de prueba', await p.evaluate(() => pescaVisible()));
  await p.evaluate(() => { const o = accionServidor; window.accionServidor = (a, g) => o(a, g).then(r => { if(/pesca|pescar/i.test(a)) console.log('ACC', a, JSON.stringify(r.resultado || r)); return r; }); });
  p.on('console', m => { if(m.text().startsWith('ACC')) console.log('   ' + m.text()); });
  await p.evaluate(() => abrirAventura());
  await p.waitForTimeout(1500);
  for(let i = 0; i < 4; i++) for(const s of ['#avisoRegaloBtn', '#specialContinueBtn', '#pinNoBtn', '#novCierraBtn'])
    if(await p.isVisible(s)){ await p.click(s, {timeout: 1500}).catch(() => {}); await p.waitForTimeout(200); }
  check('en la Aventura', await p.evaluate(() => advAbierto && advMapa === 'overworld'));

  console.log('1) Tienda: cañas');
  await p.evaluate(() => abrirTienda());
  check('la Tienda muestra las 4 cañas', await p.evaluate(() => document.querySelectorAll('[data-cana-comprar]').length) === 4);
  await p.screenshot({path: SHOTS + '/pesca-tienda.png'});
  const antes = await p.evaluate(() => coins);
  await p.click('[data-cana-comprar="comun"]');
  check('comprar la Común: se descuentan 1.500 monedas', await esperar(p, a => coins === a - 1500, antes));
  check('la del Maestro sin diamantes está bloqueada', await p.evaluate(() => document.querySelector('[data-cana-comprar="legendaria"]').disabled));
  await p.click('[data-cana-comprar="rara"]'); await p.waitForTimeout(800);
  check('tiene 2 cañas', await p.evaluate(() => canas.length) === 2);
  await p.evaluate(() => { document.getElementById('shopOverlay').classList.remove('show'); });

  console.log('2) Mochila: elegir caña');
  await p.evaluate(() => { document.getElementById('advMochilaBtn').hidden = false; abrirMochila(); });
  check('la Mochila lista las cañas', await p.evaluate(() => document.querySelectorAll('.mochila-cana').length) === 2);
  await p.screenshot({path: SHOTS + '/pesca-mochila.png'});
  await p.click('[data-cana-elegir="1"]'); await p.waitForTimeout(800);
  check('elige la Reforzada', await p.evaluate(() => canaSel) === 1);
  await p.click('[data-cana-elegir="0"]'); await p.waitForTimeout(800);
  check('vuelve a elegir la Común', await p.evaluate(() => canaSel) === 0);
  await p.evaluate(() => { document.getElementById('advMochilaPanel').hidden = true; });

  console.log('3) Muelle: entrar y pescar');
  const aMuelle = (x, y, dir) => p.evaluate(([x, y, dir]) => { advPx = x * ADV_PX; advPy = y * ADV_PX - 3; advDir = dir; advEje = {x: 0, y: 0}; return [advPx, advPy]; }, [x, y, dir]);
  await aMuelle(28, 280, 'arriba'); await p.waitForTimeout(700);   // mirando a lo largo del muelle (donde antes no tiraba)
  check('aparece el panel de pesca', await p.evaluate(() => !document.getElementById('advPesca').hidden));
  check('los botones de pescar quedan arriba de todo (no los tapa nada)', await p.evaluate(() => ['advPescarBtn'].every(id => { const b = document.getElementById(id).getBoundingClientRect(); return [[.15, .5], [.5, .5], [.85, .5]].every(([fx, fy]) => { const e = document.elementFromPoint(b.left + b.width * fx, b.top + b.height * fy); return e && (e.id === id || e.closest('#' + id)); }); })));
  check('el panel no pisa los contadores de pokébolas ni los botones de abajo a la derecha', await p.evaluate(() => { const a = document.getElementById('advPesca').getBoundingClientRect(); return [...document.querySelectorAll('.adv-chatbtn, #advBolasHud, .adv-bolas, .bola-hud')].filter(e => e.offsetParent && !e.closest('#advPesca')).every(e => { const r = e.getBoundingClientRect(); return r.width === 0 || r.right <= a.left || r.left >= a.right || r.bottom <= a.top || r.top >= a.bottom; }); }));
  await p.screenshot({path: SHOTS + '/pesca-muelle.png'});
  const lanzar = async () => {
    await p.click('#advPescarBtn');
    const picoOk = await esperar(p, () => pescaFase === 'pica', null, 8000);
    return picoOk;
  };
  check('al tirar la línea queda esperando y luego pica', await lanzar());
  await p.screenshot({path: SHOTS + '/pesca-pica.png'});
  check('el botón dice ¡TIRÁ!', (await p.textContent('#advPescarBtn')).includes('TIRÁ'));
  await p.evaluate(() => document.getElementById('advPescarBtn').click()); await p.waitForTimeout(900);
  check('volvió a "libre" después de recoger', await p.evaluate(() => pescaFase) === 'libre');

  if(await p.evaluate(() => !!encuentro)){   // el primer tiro ya trajo un Pokémon: se ve, se cierra (huir) y se sigue
    const q0 = await p.evaluate(() => ({n: encuentro.p.name, t: encuentro.p.type, r: encuentro.p.rarity}));
    console.log('   primer tiro: apareció', JSON.stringify(q0));
    check('el primer Pokémon pescado es de agua', q0.t === 'water', q0);
    await p.screenshot({path: SHOTS + '/pesca-encuentro.png'});
    await p.evaluate(() => document.getElementById('encCloseBtn').click()); await p.waitForTimeout(900);
  }
  console.log('4) Pescar varias veces hasta que pique un Pokémon');
  const vistos = {};
  let pokemon = null;
  for(let i = 0; i < 12 && !pokemon; i++){
    await aMuelle(28, 280, 'izq');
    if(!(await lanzar())){ vistos.sinPica = (vistos.sinPica || 0) + 1; continue; }
    const monedas0 = await p.evaluate(() => coins);
    await p.evaluate(() => document.getElementById('advPescarBtn').click()); await p.waitForTimeout(700);
    if(await p.evaluate(() => !!encuentro)){ pokemon = await p.evaluate(() => ({id: encuentro.p.id, n: encuentro.p.name, t: encuentro.p.type, r: encuentro.p.rarity})); break; }
    const dm = (await p.evaluate(() => coins)) - monedas0; console.log('   tiro', i, 'monedas', dm, 'fase', await p.evaluate(() => pescaFase), 'caña', JSON.stringify(await p.evaluate(() => canas[canaSel]))); vistos[dm > 0 ? 'monedas' : 'nada'] = (vistos[dm > 0 ? 'monedas' : 'nada'] || 0) + 1;
    await p.waitForTimeout(1300);
    if(!(await p.evaluate(() => canas.length))) break;
  }
  console.log('   resultados:', JSON.stringify(vistos), JSON.stringify(pokemon));
  check('salió un Pokémon de AGUA', !!pokemon && pokemon.t === 'water', pokemon);
  if(pokemon){
    await p.screenshot({path: SHOTS + '/pesca-encuentro.png'});
    check('el encuentro permite tirar pokébola (hay pokébolas)', await p.evaluate(() => totalBolas() > 0));
    await p.evaluate(() => document.getElementById('encCloseBtn').click()); await p.waitForTimeout(900);
  }

  console.log('5) Bote');
  await p.evaluate(() => { encuentro = null; document.getElementById('encOverlay').classList.remove('show'); });
  await aMuelle(28, 273, 'arriba'); await p.waitForTimeout(700);
  check('en el travesaño aparece "Subir al bote"', await p.evaluate(() => !document.getElementById('advBoteBtn').hidden && /Subir/.test(document.getElementById('advBoteBtn').textContent)));
  await p.click('#advBoteBtn'); await p.waitForTimeout(500);
  check('quedó a bordo', await p.evaluate(() => enBote));
  check('el botón ahora dice Bajar', await p.evaluate(() => /Bajar/.test(document.getElementById('advBoteBtn').textContent)));
  await p.screenshot({path: SHOTS + '/pesca-bote-amarrado.png'});
  // navegar mar adentro hacia la izquierda (el fondo del lago)
  const pos0 = await p.evaluate(() => [advPx, advPy]);
  await p.evaluate(() => { advEje = {x: -1, y: 0}; advDir = 'izq'; });
  await p.waitForTimeout(5200);
  await p.evaluate(() => { advEje = {x: 0, y: 1}; advDir = 'abajo'; });
  await p.waitForTimeout(2200);
  await p.evaluate(() => { advEje = {x: 0, y: 0}; advDir = 'izq'; });
  const pos1 = await p.evaluate(() => [advPx, advPy, charEn(Math.floor((advPx + 8) / 16), Math.floor((advPy + 11) / 16))]);
  check('el bote navega sobre el agua', pos1[0] < pos0[0] - 100 && pos1[1] > pos0[1] + 20 && pos1[2] === '~', {pos0, pos1});
  await p.screenshot({path: SHOTS + '/pesca-bote-agua.png'});
  // contra el borde de rocas no pasa
  await p.evaluate(() => { advEje = {x: -1, y: 0}; advDir = 'izq'; });
  await p.waitForTimeout(6000);
  await p.evaluate(() => { advEje = {x: 0, y: 0}; });
  const c = await p.evaluate(() => charEn(Math.floor((advPx + 8) / 16), Math.floor((advPy + 11) / 16)));
  check('el bote no sube a las rocas', c === '~', c);
  await p.evaluate(() => { advDir = 'der'; });   // mirando hacia el lago
  check('al fondo a la izquierda es Abismo', await p.evaluate(() => { const o = pescaObjetivo(); return !!o && pescaNivelC(o.tx, o.ty) === 3; }));
  console.log('   pesca desde el bote:');
  const picoBote = await lanzar();
  check('pica desde el bote', picoBote);
  await p.screenshot({path: SHOTS + '/pesca-bote-pica.png'});
  if(picoBote){ await p.evaluate(() => document.getElementById('advPescarBtn').click()); await p.waitForTimeout(800); await p.evaluate(() => { if(encuentro){ encuentro = null; document.getElementById('encOverlay').classList.remove('show'); } }); }
  // volver al muelle y bajar
  await p.evaluate(() => { advEje = {x: 1, y: 0}; advDir = 'der'; }); await p.waitForTimeout(5800); await p.evaluate(() => { advEje = {x: 0, y: 0}; });
  await p.click('#advBoteBtn').catch(() => {}); await p.waitForTimeout(500);
  check('pudo bajarse del bote cerca del muelle/playa', await p.evaluate(() => !enBote), await p.evaluate(() => [advPx, advPy]));
  await p.screenshot({path: SHOTS + '/pesca-despues.png'});
  check('sin errores de JS', errores.length === 0, errores.slice(0, 3));
  console.log(`\n${ok} bien, ${fail} mal`);
  await br.close();
  process.exit(fail ? 1 : 0);
})();
