/* Zona de pesca (02/12): cava el lago, el muelle en T, la playa, los botes y la entrada en el hueco de montañas de abajo a la izquierda.
   Se puede correr de nuevo: parte siempre del bloque de montañas original (no hace falta, pero deja el resultado igual). */
const fs = require('fs');
const ruta = '/root/pokemon/app.js';
const lineas = fs.readFileSync(ruta, 'utf8').split('\n');
const ini = lineas.findIndex(l => /^\s*overworld:\s*\{/.test(l));
const r0 = lineas.findIndex((l, i) => i > ini && /rows:\[/.test(l)) + 1;
const filas = [];
for(let y = 0; y < 300; y++) filas.push(Array.from(JSON.parse(lineas[r0 + y].trim().replace(/,$/, ''))));
// ---- zona: x 1..53, y 240..299 ----
const X0 = 4, X1 = 53, Y0 = 244, Y1 = 295;
const poner = (x, y, c) => { filas[y][x] = c; };
const ruido = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
// 1) casi todo agua: sólo un borde de rocas irregular alrededor (el fondo y la izquierda son agua pura)
for(let y = Y0; y <= Y1; y++) for(let x = X0; x <= X1; x++){
  const borde = Math.min(x - X0, Y1 - y, y - Y0);
  poner(x, y, borde === 0 && ruido(x, y) < .45 ? '^' : '~');
}
// 2) playa chica en la costa este (junto a la entrada): óvalo de arena
for(let y = 276; y <= 295; y++) for(let x = 45; x <= X1; x++){
  const d = ((x - 54) / 9.5) ** 2 + ((y - 285.5) / 9.5) ** 2;
  if(d <= 1) poner(x, y, '-');
}
// 3) muelle en T: tronco horizontal desde la playa hacia el oeste, travesaño vertical al fondo (mar adentro)
for(let x = 29; x <= 46; x++) poner(x, 282, '=');
for(let y = 270; y <= 294; y++) poner(28, y, '=');
// 4) botes amarrados junto al travesaño
[[27, 272], [27, 277], [27, 287], [27, 292]].forEach(([x, y]) => poner(x, y, '&'));
// 5b) tres entradas (02/12 Zeta: mínimo 2, por los mapas de alrededor): ESTE-2 por el pasillo del Alola (y=258-259), NORTE por la Quebrada (x=28-29)
// playa chica del este-2 + muelle que la une con el travesaño por el norte; al norte, un desembarcadero y un muelle largo hasta el travesaño
for(let y = 254; y <= 264; y++) for(let x = 46; x <= X1; x++){
  const d = ((x - 54) / 8) ** 2 + ((y - 259) / 5.5) ** 2;
  if(d <= 1) poner(x, y, '-');
}
poner(54, 258, '-'); poner(54, 259, '-');
for(let x = 29; x <= 47; x++) poner(x, 259, '=');
for(let y = 239; y <= 243; y++){ poner(28, y, '-'); poner(29, y, '-'); }
for(let y = 244; y <= 247; y++) for(let x = 25; x <= 32; x++) poner(x, y, '-');
for(let y = 248; y <= 269; y++) poner(28, y, '=');
poner(31, 245, 'i');
// 5) entrada: se abre el muro de árboles de x=54
for(let y = 286; y <= 291; y++){ poner(52, y, '-'); poner(53, y, '-'); }
poner(54, 288, '-'); poner(54, 289, '-');
// 6) detalles de playa: cartel, puesto, un par de palmeras
poner(51, 288, 'i');
poner(49, 283, 'y');
[[47, 290], [50, 280], [51, 292]].forEach(([x, y]) => { if(filas[y][x] === '-') poner(x, y, '#'); });
for(let y = 0; y < 300; y++) lineas[r0 + y] = '      ' + JSON.stringify(filas[y].join('')) + (y < 299 ? ',' : '');
fs.writeFileSync(ruta, lineas.join('\n'));
console.log('mapa de pesca escrito');
