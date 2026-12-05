/* =================== SERVIDOR (opcional) ===================
   Con SERVIDOR_URL vacío el juego funciona como siempre: el álbum vive en el navegador y el
   ranking en n8n. Con una dirección, el álbum vive en el servidor (Cloudflare) y cada jugada
   se le pide a él: ver servidor.js. Para probar contra otro servidor, en la consola del navegador:
   localStorage.setItem('album-servidor', 'http://localhost:8787') y recargar. */
const SERVIDOR_POR_DEFECTO = 'https://api.entrenadoresrz.com';
/* 'album-servidor' = otra dirección (pruebas) u 'off' (forzar el modo viejo en este navegador).
   Abierto como archivo (file://, las pruebas) NUNCA usa el servidor real salvo que se lo pidan. */
const SERVIDOR_URL = (() => { let u = ''; try{ u = localStorage.getItem('album-servidor') || ''; }catch(e){}
  if(u === 'off') return '';
  return u || (location.protocol === 'file:' ? '' : SERVIDOR_POR_DEFECTO); })();
const MODO_SERVIDOR = !!SERVIDOR_URL;
/* 22/11 Zeta: el juego arranca DIRECTO en la Aventura y el Inicio de antes desaparece (sus botones viven en el mapa).
   Las pruebas automáticas siguen viendo el Inicio clásico salvo que pidan lo nuevo con localStorage 'album-central-test'. */
const AVENTURA_CENTRAL = (() => { try{ return !(navigator.webdriver && !localStorage.getItem('album-central-test')); }catch(e){ return true; } })();
if(AVENTURA_CENTRAL) document.body.classList.add('central');
let eventosServidor = {};   // bases de los eventos que guarda el servidor (las llena servidor.js)

const TYPE_COLORS = {
  normal:'#A8A77A', fire:'#EE8130', water:'#6390F0', electric:'#F7D02C',
  grass:'#7AC74C', ice:'#96D9D6', fighting:'#C22E28', poison:'#A33EA1',
  ground:'#E2BF65', flying:'#A98FF3', psychic:'#F95587', bug:'#A6B91A',
  rock:'#B6A136', ghost:'#735797', dragon:'#6F35FC', fairy:'#D685AD',
  dark:'#705746', steel:'#B7B7CE',
  azul:'#3B8BFF', dorado:'#E8B923', carmesi:'#D8213A'   /* sólo de color: llama azul de Mega Charizard X (para el daño cuenta como fuego, ver TIPO_REAL en arena.js) */
};
const TYPE_LABEL = {
  normal:'Normal', fire:'Fuego', water:'Agua', electric:'Eléctrico', grass:'Planta',
  ice:'Hielo', fighting:'Lucha', poison:'Veneno', ground:'Tierra', flying:'Volador',
  psychic:'Psíquico', bug:'Bicho', rock:'Roca', ghost:'Fantasma', dragon:'Dragón', fairy:'Hada',
  dark:'Siniestro', steel:'Acero'
};
const REGION_LABEL = { kanto:'Kanto', johto:'Johto', hoenn:'Hoenn', sinnoh:'Sinnoh',
  unova:'Teselia', kalos:'Kalos', alola:'Alola', galar:'Galar', paldea:'Paldea' };

const KANTO_DATA = [
[1,"Bulbasaur","grass","Común",70],[2,"Ivysaur","grass","Poco Común",25],[3,"Venusaur","grass","Rara",8],
[4,"Charmander","fire","Común",70],[5,"Charmeleon","fire","Poco Común",25],[6,"Charizard","fire","Épico",4],
[7,"Squirtle","water","Común",70],[8,"Wartortle","water","Poco Común",25],[9,"Blastoise","water","Rara",8],
[10,"Caterpie","bug","Común",70],[11,"Metapod","bug","Poco Común",25],[12,"Butterfree","bug","Rara",8],
[13,"Weedle","bug","Común",70],[14,"Kakuna","bug","Poco Común",25],[15,"Beedrill","bug","Rara",8],
[16,"Pidgey","normal","Común",70],[17,"Pidgeotto","normal","Poco Común",25],[18,"Pidgeot","normal","Rara",8],
[19,"Rattata","normal","Común",70],[20,"Raticate","normal","Poco Común",25],
[21,"Spearow","normal","Común",70],[22,"Fearow","normal","Poco Común",25],
[23,"Ekans","poison","Común",70],[24,"Arbok","poison","Poco Común",25],
[25,"Pikachu","electric","Épico",4],[26,"Raichu","electric","Rara",8],
[27,"Sandshrew","ground","Común",70],[28,"Sandslash","ground","Poco Común",25],
[29,"Nidoran (H)","poison","Común",70],[30,"Nidorina","poison","Poco Común",25],[31,"Nidoqueen","poison","Rara",8],
[32,"Nidoran (M)","poison","Común",70],[33,"Nidorino","poison","Poco Común",25],[34,"Nidoking","poison","Rara",8],
[35,"Clefairy","fairy","Común",70],[36,"Clefable","fairy","Poco Común",25],
[37,"Vulpix","fire","Común",70],[38,"Ninetales","fire","Poco Común",25],
[39,"Jigglypuff","normal","Común",70],[40,"Wigglytuff","normal","Poco Común",25],
[41,"Zubat","poison","Común",70],[42,"Golbat","poison","Poco Común",25],
[43,"Oddish","grass","Común",70],[44,"Gloom","grass","Poco Común",25],[45,"Vileplume","grass","Rara",8],
[46,"Paras","bug","Común",70],[47,"Parasect","bug","Poco Común",25],
[48,"Venonat","bug","Común",70],[49,"Venomoth","bug","Poco Común",25],
[50,"Diglett","ground","Común",70],[51,"Dugtrio","ground","Poco Común",25],
[52,"Meowth","normal","Común",70],[53,"Persian","normal","Poco Común",25],
[54,"Psyduck","water","Común",70],[55,"Golduck","water","Poco Común",25],
[56,"Mankey","fighting","Común",70],[57,"Primeape","fighting","Poco Común",25],
[58,"Growlithe","fire","Común",70],[59,"Arcanine","fire","Rara",8],
[60,"Poliwag","water","Común",70],[61,"Poliwhirl","water","Poco Común",25],[62,"Poliwrath","water","Rara",8],
[63,"Abra","psychic","Común",70],[64,"Kadabra","psychic","Poco Común",25],[65,"Alakazam","psychic","Rara",8],
[66,"Machop","fighting","Común",70],[67,"Machoke","fighting","Poco Común",25],[68,"Machamp","fighting","Rara",8],
[69,"Bellsprout","grass","Común",70],[70,"Weepinbell","grass","Poco Común",25],[71,"Victreebel","grass","Rara",8],
[72,"Tentacool","water","Común",70],[73,"Tentacruel","water","Poco Común",25],
[74,"Geodude","rock","Común",70],[75,"Graveler","rock","Poco Común",25],[76,"Golem","rock","Rara",8],
[77,"Ponyta","fire","Común",70],[78,"Rapidash","fire","Poco Común",25],
[79,"Slowpoke","water","Común",70],[80,"Slowbro","water","Poco Común",25],
[81,"Magnemite","electric","Común",70],[82,"Magneton","electric","Poco Común",25],
[83,"Farfetch'd","normal","Poco Común",25],
[84,"Doduo","normal","Común",70],[85,"Dodrio","normal","Poco Común",25],
[86,"Seel","water","Común",70],[87,"Dewgong","water","Poco Común",25],
[88,"Grimer","poison","Común",70],[89,"Muk","poison","Poco Común",25],
[90,"Shellder","water","Común",70],[91,"Cloyster","water","Rara",8],
[92,"Gastly","ghost","Común",70],[93,"Haunter","ghost","Poco Común",25],[94,"Gengar","ghost","Épico",4],
[95,"Onix","rock","Poco Común",25],
[96,"Drowzee","psychic","Común",70],[97,"Hypno","psychic","Poco Común",25],
[98,"Krabby","water","Común",70],[99,"Kingler","water","Poco Común",25],
[100,"Voltorb","electric","Común",70],[101,"Electrode","electric","Poco Común",25],
[102,"Exeggcute","grass","Común",70],[103,"Exeggutor","grass","Rara",8],
[104,"Cubone","ground","Común",70],[105,"Marowak","ground","Poco Común",25],
[106,"Hitmonlee","fighting","Poco Común",25],[107,"Hitmonchan","fighting","Poco Común",25],
[108,"Lickitung","normal","Poco Común",25],
[109,"Koffing","poison","Común",70],[110,"Weezing","poison","Poco Común",25],
[111,"Rhyhorn","ground","Común",70],[112,"Rhydon","ground","Poco Común",25],
[113,"Chansey","normal","Rara",8],
[114,"Tangela","grass","Poco Común",25],
[115,"Kangaskhan","normal","Rara",8],
[116,"Horsea","water","Común",70],[117,"Seadra","water","Poco Común",25],
[118,"Goldeen","water","Común",70],[119,"Seaking","water","Poco Común",25],
[120,"Staryu","water","Común",70],[121,"Starmie","water","Poco Común",25],
[122,"Mr. Mime","psychic","Poco Común",25],
[123,"Scyther","bug","Rara",8],
[124,"Jynx","ice","Poco Común",25],
[125,"Electabuzz","electric","Poco Común",25],
[126,"Magmar","fire","Poco Común",25],
[127,"Pinsir","bug","Rara",8],
[128,"Tauros","normal","Poco Común",25],
[129,"Magikarp","water","Común",70],[130,"Gyarados","water","Épico",4],
[131,"Lapras","water","Épico",4],
[132,"Ditto","normal","Épico",4],
[133,"Eevee","normal","Épico",4],
[134,"Vaporeon","water","Rara",8],[135,"Jolteon","electric","Rara",8],[136,"Flareon","fire","Rara",8],
[137,"Porygon","normal","Poco Común",25],
[138,"Omanyte","rock","Común",70],[139,"Omastar","rock","Rara",8],
[140,"Kabuto","rock","Común",70],[141,"Kabutops","rock","Rara",8],
[142,"Aerodactyl","rock","Rara",8],
[143,"Snorlax","normal","Épico",4],
[144,"Articuno","ice","Legendario",2],[145,"Zapdos","electric","Legendario",2],[146,"Moltres","fire","Legendario",2],
[147,"Dratini","dragon","Común",8],[148,"Dragonair","dragon","Poco Común",8],[149,"Dragonite","dragon","Épico",4],
[150,"Mewtwo","psychic","Legendario",2],[151,"Mew","psychic","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'kanto',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const JOHTO_RAW = [
[152,"Chikorita","grass","Común",70],[153,"Bayleef","grass","Poco Común",25],[154,"Meganium","grass","Rara",8],
[155,"Cyndaquil","fire","Común",70],[156,"Quilava","fire","Poco Común",25],[157,"Typhlosion","fire","Rara",8],
[158,"Totodile","water","Común",70],[159,"Croconaw","water","Poco Común",25],[160,"Feraligatr","water","Rara",8],
[161,"Sentret","normal","Común",70],[162,"Furret","normal","Poco Común",25],
[163,"Hoothoot","normal","Común",70],[164,"Noctowl","normal","Poco Común",25],
[165,"Ledyba","bug","Común",70],[166,"Ledian","bug","Poco Común",25],
[167,"Spinarak","bug","Común",70],[168,"Ariados","bug","Poco Común",25],
[169,"Crobat","poison","Rara",8],
[170,"Chinchou","water","Común",70],[171,"Lanturn","water","Poco Común",25],
[172,"Pichu","electric","Común",70],
[173,"Cleffa","fairy","Común",70],
[174,"Igglybuff","normal","Común",70],
[175,"Togepi","fairy","Poco Común",25],[176,"Togetic","fairy","Rara",8],
[177,"Natu","psychic","Común",70],[178,"Xatu","psychic","Poco Común",25],
[179,"Mareep","electric","Común",70],[180,"Flaaffy","electric","Poco Común",25],[181,"Ampharos","electric","Rara",8],
[182,"Bellossom","grass","Rara",8],
[183,"Marill","water","Común",70],[184,"Azumarill","water","Poco Común",25],
[185,"Sudowoodo","rock","Poco Común",25],
[186,"Politoed","water","Rara",8],
[187,"Hoppip","grass","Común",70],[188,"Skiploom","grass","Poco Común",25],[189,"Jumpluff","grass","Rara",8],
[190,"Aipom","normal","Poco Común",25],
[191,"Sunkern","grass","Común",70],[192,"Sunflora","grass","Poco Común",25],
[193,"Yanma","bug","Poco Común",25],
[194,"Wooper","water","Común",70],[195,"Quagsire","water","Poco Común",25],
[196,"Espeon","psychic","Épico",4],
[197,"Umbreon","dark","Épico",4],
[198,"Murkrow","dark","Poco Común",25],
[199,"Slowking","water","Rara",8],
[200,"Misdreavus","ghost","Poco Común",25],
[201,"Unown","psychic","Rara",8],
[202,"Wobbuffet","psychic","Poco Común",25],
[203,"Girafarig","normal","Poco Común",25],
[204,"Pineco","bug","Común",70],[205,"Forretress","bug","Poco Común",25],
[206,"Dunsparce","normal","Poco Común",25],
[207,"Gligar","ground","Poco Común",25],
[208,"Steelix","steel","Rara",8],
[209,"Snubbull","fairy","Común",70],[210,"Granbull","fairy","Poco Común",25],
[211,"Qwilfish","water","Poco Común",25],
[212,"Scizor","bug","Rara",8],
[213,"Shuckle","bug","Poco Común",25],
[214,"Heracross","bug","Rara",8],
[215,"Sneasel","dark","Poco Común",25],
[216,"Teddiursa","normal","Común",70],[217,"Ursaring","normal","Poco Común",25],
[218,"Slugma","fire","Común",70],[219,"Magcargo","fire","Poco Común",25],
[220,"Swinub","ice","Común",70],[221,"Piloswine","ice","Poco Común",25],
[222,"Corsola","water","Poco Común",25],
[223,"Remoraid","water","Común",70],[224,"Octillery","water","Poco Común",25],
[225,"Delibird","ice","Poco Común",25],
[226,"Mantine","water","Rara",8],
[227,"Skarmory","steel","Rara",8],
[228,"Houndour","dark","Común",70],[229,"Houndoom","dark","Rara",8],
[230,"Kingdra","water","Rara",8],
[231,"Phanpy","ground","Común",70],[232,"Donphan","ground","Poco Común",25],
[233,"Porygon2","normal","Rara",8],
[234,"Stantler","normal","Poco Común",25],
[235,"Smeargle","normal","Poco Común",25],
[236,"Tyrogue","fighting","Común",70],
[237,"Hitmontop","fighting","Poco Común",25],
[238,"Smoochum","ice","Común",70],
[239,"Elekid","electric","Común",70],
[240,"Magby","fire","Común",70],
[241,"Miltank","normal","Poco Común",25],
[242,"Blissey","normal","Rara",8],
[243,"Raikou","electric","Legendario",2],[244,"Entei","fire","Legendario",2],[245,"Suicune","water","Legendario",2],
[246,"Larvitar","rock","Común",70],[247,"Pupitar","rock","Poco Común",25],[248,"Tyranitar","rock","Épico",4],
[249,"Lugia","psychic","Legendario",2],[250,"Ho-Oh","fire","Legendario",2],[251,"Celebi","psychic","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'johto',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const HOENN_RAW = [
[252,"Treecko","grass","Común",70],[253,"Grovyle","grass","Poco Común",25],[254,"Sceptile","grass","Épico",4],
[255,"Torchic","fire","Común",70],[256,"Combusken","fire","Poco Común",25],[257,"Blaziken","fire","Épico",4],
[258,"Mudkip","water","Común",70],[259,"Marshtomp","water","Poco Común",25],[260,"Swampert","water","Rara",8],
[261,"Poochyena","dark","Común",70],[262,"Mightyena","dark","Poco Común",25],
[263,"Zigzagoon","normal","Común",70],[264,"Linoone","normal","Poco Común",25],
[265,"Wurmple","bug","Común",70],[266,"Silcoon","bug","Poco Común",25],[267,"Beautifly","bug","Rara",8],
[268,"Cascoon","bug","Poco Común",25],[269,"Dustox","bug","Rara",8],
[270,"Lotad","water","Común",70],[271,"Lombre","water","Poco Común",25],[272,"Ludicolo","water","Rara",8],
[273,"Seedot","grass","Común",70],[274,"Nuzleaf","grass","Poco Común",25],[275,"Shiftry","grass","Rara",8],
[276,"Taillow","normal","Común",70],[277,"Swellow","normal","Poco Común",25],
[278,"Wingull","water","Común",70],[279,"Pelipper","water","Poco Común",25],
[280,"Ralts","psychic","Común",70],[281,"Kirlia","psychic","Poco Común",25],[282,"Gardevoir","psychic","Épico",4],
[283,"Surskit","bug","Común",70],[284,"Masquerain","bug","Poco Común",25],
[285,"Shroomish","grass","Común",70],[286,"Breloom","grass","Poco Común",25],
[287,"Slakoth","normal","Común",70],[288,"Vigoroth","normal","Poco Común",25],[289,"Slaking","normal","Rara",8],
[290,"Nincada","bug","Común",70],[291,"Ninjask","bug","Poco Común",25],[292,"Shedinja","bug","Rara",8],
[293,"Whismur","normal","Común",70],[294,"Loudred","normal","Poco Común",25],[295,"Exploud","normal","Rara",8],
[296,"Makuhita","fighting","Común",70],[297,"Hariyama","fighting","Poco Común",25],
[298,"Azurill","normal","Común",70],
[299,"Nosepass","rock","Poco Común",25],
[300,"Skitty","normal","Común",70],[301,"Delcatty","normal","Poco Común",25],
[302,"Sableye","dark","Rara",8],
[303,"Mawile","steel","Rara",8],
[304,"Aron","steel","Común",70],[305,"Lairon","steel","Poco Común",25],[306,"Aggron","steel","Rara",8],
[307,"Meditite","fighting","Común",70],[308,"Medicham","fighting","Poco Común",25],
[309,"Electrike","electric","Común",70],[310,"Manectric","electric","Poco Común",25],
[311,"Plusle","electric","Poco Común",25],[312,"Minun","electric","Poco Común",25],
[313,"Volbeat","bug","Poco Común",25],[314,"Illumise","bug","Poco Común",25],
[315,"Roselia","grass","Poco Común",25],
[316,"Gulpin","poison","Común",70],[317,"Swalot","poison","Poco Común",25],
[318,"Carvanha","water","Común",70],[319,"Sharpedo","water","Rara",8],
[320,"Wailmer","water","Común",70],[321,"Wailord","water","Rara",8],
[322,"Numel","fire","Común",70],[323,"Camerupt","fire","Poco Común",25],
[324,"Torkoal","fire","Poco Común",25],
[325,"Spoink","psychic","Común",70],[326,"Grumpig","psychic","Poco Común",25],
[327,"Spinda","normal","Poco Común",25],
[328,"Trapinch","ground","Común",70],[329,"Vibrava","ground","Poco Común",25],[330,"Flygon","ground","Épico",4],
[331,"Cacnea","grass","Común",70],[332,"Cacturne","grass","Poco Común",25],
[333,"Swablu","normal","Común",70],[334,"Altaria","dragon","Rara",8],
[335,"Zangoose","normal","Poco Común",25],
[336,"Seviper","poison","Poco Común",25],
[337,"Lunatone","rock","Poco Común",25],[338,"Solrock","rock","Poco Común",25],
[339,"Barboach","water","Común",70],[340,"Whiscash","water","Poco Común",25],
[341,"Corphish","water","Común",70],[342,"Crawdaunt","water","Poco Común",25],
[343,"Baltoy","ground","Común",70],[344,"Claydol","ground","Poco Común",25],
[345,"Lileep","rock","Común",70],[346,"Cradily","rock","Poco Común",25],
[347,"Anorith","rock","Común",70],[348,"Armaldo","rock","Poco Común",25],
[349,"Feebas","water","Común",70],[350,"Milotic","water","Épico",4],
[351,"Castform","normal","Poco Común",25],
[352,"Kecleon","normal","Poco Común",25],
[353,"Shuppet","ghost","Común",70],[354,"Banette","ghost","Poco Común",25],
[355,"Duskull","ghost","Común",70],[356,"Dusclops","ghost","Poco Común",25],
[357,"Tropius","grass","Poco Común",25],
[358,"Chimecho","psychic","Poco Común",25],
[359,"Absol","dark","Rara",8],
[360,"Wynaut","psychic","Común",70],
[361,"Snorunt","ice","Común",70],[362,"Glalie","ice","Poco Común",25],
[363,"Spheal","ice","Común",70],[364,"Sealeo","ice","Poco Común",25],[365,"Walrein","ice","Rara",8],
[366,"Clamperl","water","Común",70],[367,"Huntail","water","Rara",8],[368,"Gorebyss","water","Rara",8],
[369,"Relicanth","water","Rara",8],
[370,"Luvdisc","water","Poco Común",25],
[371,"Bagon","dragon","Común",70],[372,"Shelgon","dragon","Poco Común",25],[373,"Salamence","dragon","Épico",4],
[374,"Beldum","steel","Común",70],[375,"Metang","steel","Poco Común",25],[376,"Metagross","steel","Épico",4],
[377,"Regirock","rock","Legendario",2],[378,"Regice","ice","Legendario",2],[379,"Registeel","steel","Legendario",2],
[380,"Latias","dragon","Legendario",2],[381,"Latios","dragon","Legendario",2],
[382,"Kyogre","water","Legendario",2],[383,"Groudon","ground","Legendario",2],[384,"Rayquaza","dragon","Legendario",2],
[385,"Jirachi","steel","Legendario",2],[386,"Deoxys","psychic","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'hoenn',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const SINNOH_RAW = [
[387,"Turtwig","grass","Común",70],[388,"Grotle","grass","Poco Común",25],[389,"Torterra","grass","Rara",8],
[390,"Chimchar","fire","Común",70],[391,"Monferno","fire","Poco Común",25],[392,"Infernape","fire","Rara",8],
[393,"Piplup","water","Común",70],[394,"Prinplup","water","Poco Común",25],[395,"Empoleon","water","Rara",8],
[396,"Starly","normal","Común",70],[397,"Staravia","normal","Poco Común",25],[398,"Staraptor","normal","Rara",8],
[399,"Bidoof","normal","Común",70],[400,"Bibarel","normal","Poco Común",25],
[401,"Kricketot","bug","Común",70],[402,"Kricketune","bug","Poco Común",25],
[403,"Shinx","electric","Común",70],[404,"Luxio","electric","Poco Común",25],[405,"Luxray","electric","Épico",4],
[406,"Budew","grass","Común",70],[407,"Roserade","grass","Rara",8],
[408,"Cranidos","rock","Común",70],[409,"Rampardos","rock","Poco Común",25],
[410,"Shieldon","rock","Común",70],[411,"Bastiodon","rock","Poco Común",25],
[412,"Burmy","bug","Común",70],[413,"Wormadam","bug","Poco Común",25],[414,"Mothim","bug","Poco Común",25],
[415,"Combee","bug","Común",70],[416,"Vespiquen","bug","Poco Común",25],
[417,"Pachirisu","electric","Poco Común",25],
[418,"Buizel","water","Común",70],[419,"Floatzel","water","Poco Común",25],
[420,"Cherubi","grass","Común",70],[421,"Cherrim","grass","Poco Común",25],
[422,"Shellos","water","Común",70],[423,"Gastrodon","water","Poco Común",25],
[424,"Ambipom","normal","Poco Común",25],
[425,"Drifloon","ghost","Común",70],[426,"Drifblim","ghost","Poco Común",25],
[427,"Buneary","normal","Común",70],[428,"Lopunny","normal","Poco Común",25],
[429,"Mismagius","ghost","Rara",8],
[430,"Honchkrow","dark","Rara",8],
[431,"Glameow","normal","Común",70],[432,"Purugly","normal","Poco Común",25],
[433,"Chingling","psychic","Común",70],
[434,"Stunky","poison","Común",70],[435,"Skuntank","poison","Poco Común",25],
[436,"Bronzor","steel","Común",70],[437,"Bronzong","steel","Poco Común",25],
[438,"Bonsly","rock","Común",70],
[439,"Mime Jr.","psychic","Común",70],
[440,"Happiny","normal","Común",70],
[441,"Chatot","normal","Poco Común",25],
[442,"Spiritomb","ghost","Rara",8],
[443,"Gible","dragon","Común",70],[444,"Gabite","dragon","Poco Común",25],[445,"Garchomp","dragon","Épico",4],
[446,"Munchlax","normal","Poco Común",25],
[447,"Riolu","fighting","Común",70],[448,"Lucario","fighting","Épico",4],
[449,"Hippopotas","ground","Común",70],[450,"Hippowdon","ground","Poco Común",25],
[451,"Skorupi","poison","Común",70],[452,"Drapion","poison","Poco Común",25],
[453,"Croagunk","poison","Común",70],[454,"Toxicroak","poison","Poco Común",25],
[455,"Carnivine","grass","Poco Común",25],
[456,"Finneon","water","Común",70],[457,"Lumineon","water","Poco Común",25],
[458,"Mantyke","water","Poco Común",25],
[459,"Snover","grass","Común",70],[460,"Abomasnow","grass","Poco Común",25],
[461,"Weavile","dark","Rara",8],
[462,"Magnezone","electric","Rara",8],
[463,"Lickilicky","normal","Poco Común",25],
[464,"Rhyperior","ground","Rara",8],
[465,"Tangrowth","grass","Poco Común",25],
[466,"Electivire","electric","Rara",8],
[467,"Magmortar","fire","Rara",8],
[468,"Togekiss","fairy","Rara",8],
[469,"Yanmega","bug","Rara",8],
[470,"Leafeon","grass","Rara",8],
[471,"Glaceon","ice","Rara",8],
[472,"Gliscor","ground","Rara",8],
[473,"Mamoswine","ice","Rara",8],
[474,"Porygon-Z","normal","Rara",8],
[475,"Gallade","psychic","Rara",8],
[476,"Probopass","rock","Poco Común",25],
[477,"Dusknoir","ghost","Rara",8],
[478,"Froslass","ice","Rara",8],
[479,"Rotom","electric","Rara",8],
[480,"Uxie","psychic","Legendario",2],[481,"Mesprit","psychic","Legendario",2],[482,"Azelf","psychic","Legendario",2],
[483,"Dialga","steel","Legendario",2],[484,"Palkia","water","Legendario",2],
[485,"Heatran","fire","Legendario",2],[486,"Regigigas","normal","Legendario",2],
[487,"Giratina","ghost","Legendario",2],[488,"Cresselia","psychic","Legendario",2],
[489,"Phione","water","Poco Común",25],[490,"Manaphy","water","Legendario",2],
[491,"Darkrai","dark","Legendario",2],[492,"Shaymin","grass","Legendario",2],[493,"Arceus","normal","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'sinnoh',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const UNOVA_RAW = [
[494,"Victini","psychic","Legendario",2],[495,"Snivy","grass","Común",70],[496,"Servine","grass","Poco Común",25],
[497,"Serperior","grass","Rara",8],[498,"Tepig","fire","Común",70],[499,"Pignite","fire","Poco Común",25],
[500,"Emboar","fire","Rara",8],[501,"Oshawott","water","Común",70],[502,"Dewott","water","Poco Común",25],
[503,"Samurott","water","Rara",8],[504,"Patrat","normal","Común",70],[505,"Watchog","normal","Rara",8],
[506,"Lillipup","normal","Común",70],[507,"Herdier","normal","Poco Común",25],[508,"Stoutland","normal","Rara",8],
[509,"Purrloin","dark","Común",70],[510,"Liepard","dark","Rara",8],[511,"Pansage","grass","Común",70],
[512,"Simisage","grass","Rara",8],[513,"Pansear","fire","Común",70],[514,"Simisear","fire","Rara",8],
[515,"Panpour","water","Común",70],[516,"Simipour","water","Rara",8],[517,"Munna","psychic","Común",70],
[518,"Musharna","psychic","Rara",8],[519,"Pidove","normal","Común",70],[520,"Tranquill","normal","Poco Común",25],
[521,"Unfezant","normal","Rara",8],[522,"Blitzle","electric","Común",70],[523,"Zebstrika","electric","Rara",8],
[524,"Roggenrola","rock","Común",70],[525,"Boldore","rock","Poco Común",25],[526,"Gigalith","rock","Rara",8],
[527,"Woobat","psychic","Común",70],[528,"Swoobat","psychic","Rara",8],[529,"Drilbur","ground","Común",70],
[530,"Excadrill","ground","Rara",8],[531,"Audino","normal","Poco Común",25],[532,"Timburr","fighting","Común",70],
[533,"Gurdurr","fighting","Poco Común",25],[534,"Conkeldurr","fighting","Rara",8],[535,"Tympole","water","Común",70],
[536,"Palpitoad","water","Poco Común",25],[537,"Seismitoad","water","Rara",8],[538,"Throh","fighting","Poco Común",25],
[539,"Sawk","fighting","Poco Común",25],[540,"Sewaddle","bug","Común",70],[541,"Swadloon","bug","Poco Común",25],
[542,"Leavanny","bug","Rara",8],[543,"Venipede","bug","Común",70],[544,"Whirlipede","bug","Poco Común",25],
[545,"Scolipede","bug","Rara",8],[546,"Cottonee","grass","Común",70],[547,"Whimsicott","grass","Rara",8],
[548,"Petilil","grass","Común",70],[549,"Lilligant","grass","Rara",8],[550,"Basculin","water","Común",70],
[551,"Sandile","ground","Común",70],[552,"Krokorok","ground","Poco Común",25],[553,"Krookodile","ground","Rara",8],
[554,"Darumaka","fire","Común",70],[555,"Darmanitan","fire","Rara",8],[556,"Maractus","grass","Poco Común",25],
[557,"Dwebble","bug","Común",70],[558,"Crustle","bug","Rara",8],[559,"Scraggy","dark","Común",70],
[560,"Scrafty","dark","Rara",8],[561,"Sigilyph","psychic","Poco Común",25],[562,"Yamask","ghost","Común",70],
[563,"Cofagrigus","ghost","Rara",8],[564,"Tirtouga","water","Común",70],[565,"Carracosta","water","Rara",8],
[566,"Archen","rock","Común",70],[567,"Archeops","rock","Rara",8],[568,"Trubbish","poison","Común",70],
[569,"Garbodor","poison","Rara",8],[570,"Zorua","dark","Común",70],[571,"Zoroark","dark","Épico",4],
[572,"Minccino","normal","Común",70],[573,"Cinccino","normal","Rara",8],[574,"Gothita","psychic","Común",70],
[575,"Gothorita","psychic","Poco Común",25],[576,"Gothitelle","psychic","Rara",8],[577,"Solosis","psychic","Común",70],
[578,"Duosion","psychic","Poco Común",25],[579,"Reuniclus","psychic","Rara",8],[580,"Ducklett","water","Común",70],
[581,"Swanna","water","Rara",8],[582,"Vanillite","ice","Común",70],[583,"Vanillish","ice","Poco Común",25],
[584,"Vanilluxe","ice","Rara",8],[585,"Deerling","normal","Común",70],[586,"Sawsbuck","normal","Rara",8],
[587,"Emolga","electric","Poco Común",25],[588,"Karrablast","bug","Común",70],[589,"Escavalier","bug","Rara",8],
[590,"Foongus","grass","Común",70],[591,"Amoonguss","grass","Rara",8],[592,"Frillish","water","Común",70],
[593,"Jellicent","water","Rara",8],[594,"Alomomola","water","Poco Común",25],[595,"Joltik","bug","Común",70],
[596,"Galvantula","bug","Rara",8],[597,"Ferroseed","grass","Común",70],[598,"Ferrothorn","grass","Rara",8],
[599,"Klink","steel","Común",70],[600,"Klang","steel","Poco Común",25],[601,"Klinklang","steel","Rara",8],
[602,"Tynamo","electric","Común",70],[603,"Eelektrik","electric","Poco Común",25],[604,"Eelektross","electric","Rara",8],
[605,"Elgyem","psychic","Común",70],[606,"Beheeyem","psychic","Rara",8],[607,"Litwick","ghost","Común",70],
[608,"Lampent","ghost","Poco Común",25],[609,"Chandelure","ghost","Épico",4],[610,"Axew","dragon","Común",70],
[611,"Fraxure","dragon","Poco Común",25],[612,"Haxorus","dragon","Rara",8],[613,"Cubchoo","ice","Común",70],
[614,"Beartic","ice","Rara",8],[615,"Cryogonal","ice","Rara",8],[616,"Shelmet","bug","Común",70],
[617,"Accelgor","bug","Rara",8],[618,"Stunfisk","ground","Poco Común",25],[619,"Mienfoo","fighting","Común",70],
[620,"Mienshao","fighting","Rara",8],[621,"Druddigon","dragon","Poco Común",25],[622,"Golett","ground","Común",70],
[623,"Golurk","ground","Rara",8],[624,"Pawniard","dark","Común",70],[625,"Bisharp","dark","Poco Común",25],
[626,"Bouffalant","normal","Poco Común",25],[627,"Rufflet","normal","Común",70],[628,"Braviary","normal","Rara",8],
[629,"Vullaby","dark","Común",70],[630,"Mandibuzz","dark","Rara",8],[631,"Heatmor","fire","Poco Común",25],
[632,"Durant","bug","Poco Común",25],[633,"Deino","dark","Común",70],[634,"Zweilous","dark","Poco Común",25],
[635,"Hydreigon","dark","Épico",4],[636,"Larvesta","bug","Común",70],[637,"Volcarona","bug","Rara",8],
[638,"Cobalion","steel","Legendario",2],[639,"Terrakion","rock","Legendario",2],[640,"Virizion","grass","Legendario",2],
[641,"Tornadus","flying","Legendario",2],[642,"Thundurus","electric","Legendario",2],[643,"Reshiram","dragon","Legendario",2],
[644,"Zekrom","dragon","Legendario",2],[645,"Landorus","ground","Legendario",2],[646,"Kyurem","dragon","Legendario",2],
[647,"Keldeo","water","Legendario",2],[648,"Meloetta","normal","Legendario",2],[649,"Genesect","bug","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'unova',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const KALOS_RAW = [
[650,"Chespin","grass","Común",70],[651,"Quilladin","grass","Poco Común",25],[652,"Chesnaught","grass","Rara",8],
[653,"Fennekin","fire","Común",70],[654,"Braixen","fire","Poco Común",25],[655,"Delphox","fire","Rara",8],
[656,"Froakie","water","Común",70],[657,"Frogadier","water","Poco Común",25],[658,"Greninja","water","Épico",4],
[659,"Bunnelby","normal","Común",70],[660,"Diggersby","normal","Rara",8],[661,"Fletchling","normal","Común",70],
[662,"Fletchinder","fire","Poco Común",25],[663,"Talonflame","fire","Rara",8],[664,"Scatterbug","bug","Común",70],
[665,"Spewpa","bug","Poco Común",25],[666,"Vivillon","bug","Rara",8],[667,"Litleo","fire","Común",70],
[668,"Pyroar","fire","Rara",8],[669,"Flabébé","fairy","Común",70],[670,"Floette","fairy","Poco Común",25],
[671,"Florges","fairy","Rara",8],[672,"Skiddo","grass","Común",70],[673,"Gogoat","grass","Rara",8],
[674,"Pancham","fighting","Común",70],[675,"Pangoro","fighting","Rara",8],[676,"Furfrou","normal","Poco Común",25],
[677,"Espurr","psychic","Común",70],[678,"Meowstic","psychic","Rara",8],[679,"Honedge","steel","Común",70],
[680,"Doublade","steel","Poco Común",25],[681,"Aegislash","steel","Épico",4],[682,"Spritzee","fairy","Común",70],
[683,"Aromatisse","fairy","Rara",8],[684,"Swirlix","fairy","Común",70],[685,"Slurpuff","fairy","Rara",8],
[686,"Inkay","dark","Común",70],[687,"Malamar","dark","Rara",8],[688,"Binacle","rock","Común",70],
[689,"Barbaracle","rock","Rara",8],[690,"Skrelp","poison","Común",70],[691,"Dragalge","poison","Rara",8],
[692,"Clauncher","water","Común",70],[693,"Clawitzer","water","Rara",8],[694,"Helioptile","electric","Común",70],
[695,"Heliolisk","electric","Rara",8],[696,"Tyrunt","rock","Común",70],[697,"Tyrantrum","rock","Rara",8],
[698,"Amaura","rock","Común",70],[699,"Aurorus","rock","Rara",8],[700,"Sylveon","fairy","Épico",4],
[701,"Hawlucha","fighting","Rara",8],[702,"Dedenne","electric","Poco Común",25],[703,"Carbink","rock","Rara",8],
[704,"Goomy","dragon","Común",70],[705,"Sliggoo","dragon","Poco Común",25],[706,"Goodra","dragon","Épico",4],
[707,"Klefki","steel","Poco Común",25],[708,"Phantump","ghost","Común",70],[709,"Trevenant","ghost","Rara",8],
[710,"Pumpkaboo","ghost","Común",70],[711,"Gourgeist","ghost","Rara",8],[712,"Bergmite","ice","Común",70],
[713,"Avalugg","ice","Rara",8],[714,"Noibat","flying","Común",70],[715,"Noivern","flying","Rara",8],
[716,"Xerneas","fairy","Legendario",2],[717,"Yveltal","dark","Legendario",2],[718,"Zygarde","dragon","Legendario",2],
[719,"Diancie","rock","Legendario",2],[720,"Hoopa","psychic","Legendario",2],[721,"Volcanion","fire","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'kalos',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const ALOLA_RAW = [
[722,"Rowlet","grass","Común",70],[723,"Dartrix","grass","Poco Común",25],[724,"Decidueye","grass","Épico",4],
[725,"Litten","fire","Común",70],[726,"Torracat","fire","Poco Común",25],[727,"Incineroar","fire","Rara",8],
[728,"Popplio","water","Común",70],[729,"Brionne","water","Poco Común",25],[730,"Primarina","water","Rara",8],
[731,"Pikipek","normal","Común",70],[732,"Trumbeak","normal","Poco Común",25],[733,"Toucannon","normal","Rara",8],
[734,"Yungoos","normal","Común",70],[735,"Gumshoos","normal","Rara",8],[736,"Grubbin","bug","Común",70],
[737,"Charjabug","bug","Poco Común",25],[738,"Vikavolt","bug","Rara",8],[739,"Crabrawler","fighting","Común",70],
[740,"Crabominable","fighting","Rara",8],[741,"Oricorio","fire","Poco Común",25],[742,"Cutiefly","bug","Común",70],
[743,"Ribombee","bug","Rara",8],[744,"Rockruff","rock","Común",70],[745,"Lycanroc","rock","Épico",4],
[746,"Wishiwashi","water","Poco Común",25],[747,"Mareanie","poison","Común",70],[748,"Toxapex","poison","Rara",8],
[749,"Mudbray","ground","Común",70],[750,"Mudsdale","ground","Rara",8],[751,"Dewpider","water","Común",70],
[752,"Araquanid","water","Rara",8],[753,"Fomantis","grass","Común",70],[754,"Lurantis","grass","Rara",8],
[755,"Morelull","grass","Común",70],[756,"Shiinotic","grass","Rara",8],[757,"Salandit","poison","Común",70],
[758,"Salazzle","poison","Rara",8],[759,"Stufful","normal","Común",70],[760,"Bewear","normal","Rara",8],
[761,"Bounsweet","grass","Común",70],[762,"Steenee","grass","Poco Común",25],[763,"Tsareena","grass","Rara",8],
[764,"Comfey","fairy","Poco Común",25],[765,"Oranguru","normal","Poco Común",25],[766,"Passimian","fighting","Poco Común",25],
[767,"Wimpod","bug","Común",70],[768,"Golisopod","bug","Rara",8],[769,"Sandygast","ghost","Común",70],
[770,"Palossand","ghost","Rara",8],[771,"Pyukumuku","water","Poco Común",25],[772,"Type: Null","normal","Legendario",2],
[773,"Silvally","normal","Legendario",2],[774,"Minior","rock","Poco Común",25],[775,"Komala","normal","Poco Común",25],
[776,"Turtonator","fire","Poco Común",25],[777,"Togedemaru","electric","Poco Común",25],[778,"Mimikyu","ghost","Épico",4],
[779,"Bruxish","water","Poco Común",25],[780,"Drampa","normal","Poco Común",25],[781,"Dhelmise","ghost","Rara",8],
[782,"Jangmo-o","dragon","Común",70],[783,"Hakamo-o","dragon","Poco Común",25],[784,"Kommo-o","dragon","Épico",4],
[785,"Tapu Koko","electric","Legendario",2],[786,"Tapu Lele","psychic","Legendario",2],[787,"Tapu Bulu","grass","Legendario",2],
[788,"Tapu Fini","water","Legendario",2],[789,"Cosmog","psychic","Legendario",2],[790,"Cosmoem","psychic","Legendario",2],
[791,"Solgaleo","psychic","Legendario",2],[792,"Lunala","psychic","Legendario",2],[793,"Nihilego","rock","Épico",4],
[794,"Buzzwole","bug","Épico",4],[795,"Pheromosa","bug","Épico",4],[796,"Xurkitree","electric","Épico",4],
[797,"Celesteela","steel","Épico",4],[798,"Kartana","grass","Épico",4],[799,"Guzzlord","dark","Épico",4],
[800,"Necrozma","psychic","Legendario",2],[801,"Magearna","steel","Legendario",2],[802,"Marshadow","fighting","Legendario",2],
[803,"Poipole","poison","Épico",4],[804,"Naganadel","poison","Épico",4],[805,"Stakataka","rock","Épico",4],
[806,"Blacephalon","fire","Épico",4],[807,"Zeraora","electric","Legendario",2],[808,"Meltan","steel","Legendario",2],
[809,"Melmetal","steel","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'alola',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const GALAR_RAW = [
[810,"Grookey","grass","Común",70],[811,"Thwackey","grass","Poco Común",25],[812,"Rillaboom","grass","Rara",8],
[813,"Scorbunny","fire","Común",70],[814,"Raboot","fire","Poco Común",25],[815,"Cinderace","fire","Rara",8],
[816,"Sobble","water","Común",70],[817,"Drizzile","water","Poco Común",25],[818,"Inteleon","water","Rara",8],
[819,"Skwovet","normal","Común",70],[820,"Greedent","normal","Rara",8],[821,"Rookidee","flying","Común",70],
[822,"Corvisquire","flying","Poco Común",25],[823,"Corviknight","flying","Épico",4],[824,"Blipbug","bug","Común",70],
[825,"Dottler","bug","Poco Común",25],[826,"Orbeetle","bug","Rara",8],[827,"Nickit","dark","Común",70],
[828,"Thievul","dark","Rara",8],[829,"Gossifleur","grass","Común",70],[830,"Eldegoss","grass","Rara",8],
[831,"Wooloo","normal","Común",70],[832,"Dubwool","normal","Rara",8],[833,"Chewtle","water","Común",70],
[834,"Drednaw","water","Rara",8],[835,"Yamper","electric","Común",70],[836,"Boltund","electric","Rara",8],
[837,"Rolycoly","rock","Común",70],[838,"Carkol","rock","Poco Común",25],[839,"Coalossal","rock","Rara",8],
[840,"Applin","grass","Común",70],[841,"Flapple","grass","Rara",8],[842,"Appletun","grass","Rara",8],
[843,"Silicobra","ground","Común",70],[844,"Sandaconda","ground","Rara",8],[845,"Cramorant","flying","Poco Común",25],
[846,"Arrokuda","water","Común",70],[847,"Barraskewda","water","Rara",8],[848,"Toxel","electric","Común",70],
[849,"Toxtricity","electric","Épico",4],[850,"Sizzlipede","fire","Común",70],[851,"Centiskorch","fire","Rara",8],
[852,"Clobbopus","fighting","Común",70],[853,"Grapploct","fighting","Rara",8],[854,"Sinistea","ghost","Común",70],
[855,"Polteageist","ghost","Rara",8],[856,"Hatenna","psychic","Común",70],[857,"Hattrem","psychic","Poco Común",25],
[858,"Hatterene","psychic","Rara",8],[859,"Impidimp","dark","Común",70],[860,"Morgrem","dark","Poco Común",25],
[861,"Grimmsnarl","dark","Rara",8],[862,"Obstagoon","dark","Rara",8],[863,"Perrserker","steel","Rara",8],
[864,"Cursola","ghost","Rara",8],[865,"Sirfetch'd","fighting","Rara",8],[866,"Mr. Rime","ice","Rara",8],
[867,"Runerigus","ground","Rara",8],[868,"Milcery","fairy","Común",70],[869,"Alcremie","fairy","Rara",8],
[870,"Falinks","fighting","Poco Común",25],[871,"Pincurchin","electric","Poco Común",25],[872,"Snom","ice","Común",70],
[873,"Frosmoth","ice","Rara",8],[874,"Stonjourner","rock","Poco Común",25],[875,"Eiscue","ice","Poco Común",25],
[876,"Indeedee","psychic","Poco Común",25],[877,"Morpeko","electric","Poco Común",25],[878,"Cufant","steel","Común",70],
[879,"Copperajah","steel","Rara",8],[880,"Dracozolt","electric","Rara",8],[881,"Arctozolt","electric","Rara",8],
[882,"Dracovish","water","Rara",8],[883,"Arctovish","water","Rara",8],[884,"Duraludon","steel","Común",70],
[885,"Dreepy","dragon","Común",70],[886,"Drakloak","dragon","Poco Común",25],[887,"Dragapult","dragon","Épico",4],
[888,"Zacian","fairy","Legendario",2],[889,"Zamazenta","fighting","Legendario",2],[890,"Eternatus","poison","Legendario",2],
[891,"Kubfu","fighting","Legendario",2],[892,"Urshifu","fighting","Legendario",2],[893,"Zarude","dark","Legendario",2],
[894,"Regieleki","electric","Legendario",2],[895,"Regidrago","dragon","Legendario",2],[896,"Glastrier","ice","Legendario",2],
[897,"Spectrier","ghost","Legendario",2],[898,"Calyrex","psychic","Legendario",2],[899,"Wyrdeer","normal","Rara",8],
[900,"Kleavor","bug","Rara",8],[901,"Ursaluna","ground","Rara",8],[902,"Basculegion","water","Rara",8],
[903,"Sneasler","fighting","Rara",8],[904,"Overqwil","dark","Rara",8],[905,"Enamorus","fairy","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'galar',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const PALDEA_RAW = [
[906,"Sprigatito","grass","Común",70],[907,"Floragato","grass","Poco Común",25],[908,"Meowscarada","grass","Rara",8],
[909,"Fuecoco","fire","Común",70],[910,"Crocalor","fire","Poco Común",25],[911,"Skeledirge","fire","Rara",8],
[912,"Quaxly","water","Común",70],[913,"Quaxwell","water","Poco Común",25],[914,"Quaquaval","water","Rara",8],
[915,"Lechonk","normal","Común",70],[916,"Oinkologne","normal","Rara",8],[917,"Tarountula","bug","Común",70],
[918,"Spidops","bug","Rara",8],[919,"Nymble","bug","Común",70],[920,"Lokix","bug","Rara",8],
[921,"Pawmi","electric","Común",70],[922,"Pawmo","electric","Poco Común",25],[923,"Pawmot","electric","Rara",8],
[924,"Tandemaus","normal","Común",70],[925,"Maushold","normal","Rara",8],[926,"Fidough","fairy","Común",70],
[927,"Dachsbun","fairy","Rara",8],[928,"Smoliv","grass","Común",70],[929,"Dolliv","grass","Poco Común",25],
[930,"Arboliva","grass","Rara",8],[931,"Squawkabilly","normal","Poco Común",25],[932,"Nacli","rock","Común",70],
[933,"Naclstack","rock","Poco Común",25],[934,"Garganacl","rock","Rara",8],[935,"Charcadet","fire","Común",70],
[936,"Armarouge","fire","Rara",8],[937,"Ceruledge","fire","Rara",8],[938,"Tadbulb","electric","Común",70],
[939,"Bellibolt","electric","Rara",8],[940,"Wattrel","electric","Común",70],[941,"Kilowattrel","electric","Rara",8],
[942,"Maschiff","dark","Común",70],[943,"Mabosstiff","dark","Rara",8],[944,"Shroodle","poison","Común",70],
[945,"Grafaiai","poison","Rara",8],[946,"Bramblin","grass","Común",70],[947,"Brambleghast","grass","Rara",8],
[948,"Toedscool","ground","Común",70],[949,"Toedscruel","ground","Rara",8],[950,"Klawf","rock","Poco Común",25],
[951,"Capsakid","grass","Común",70],[952,"Scovillain","grass","Rara",8],[953,"Rellor","bug","Común",70],
[954,"Rabsca","bug","Rara",8],[955,"Flittle","psychic","Común",70],[956,"Espathra","psychic","Rara",8],
[957,"Tinkatink","fairy","Común",70],[958,"Tinkatuff","fairy","Poco Común",25],[959,"Tinkaton","fairy","Rara",8],
[960,"Wiglett","water","Común",70],[961,"Wugtrio","water","Rara",8],[962,"Bombirdier","flying","Poco Común",25],
[963,"Finizen","water","Común",70],[964,"Palafin","water","Rara",8],[965,"Varoom","steel","Común",70],
[966,"Revavroom","steel","Rara",8],[967,"Cyclizar","dragon","Rara",8],[968,"Orthworm","steel","Poco Común",25],
[969,"Glimmet","rock","Común",70],[970,"Glimmora","rock","Rara",8],[971,"Greavard","ghost","Común",70],
[972,"Houndstone","ghost","Rara",8],[973,"Flamigo","flying","Rara",8],[974,"Cetoddle","ice","Común",70],
[975,"Cetitan","ice","Rara",8],[976,"Veluza","water","Poco Común",25],[977,"Dondozo","water","Rara",8],
[978,"Tatsugiri","dragon","Poco Común",25],[979,"Annihilape","fighting","Rara",8],[980,"Clodsire","poison","Rara",8],
[981,"Farigiraf","normal","Rara",8],[982,"Dudunsparce","normal","Rara",8],[983,"Kingambit","dark","Rara",8],
[984,"Great Tusk","ground","Épico",4],[985,"Scream Tail","fairy","Épico",4],[986,"Brute Bonnet","grass","Épico",4],
[987,"Flutter Mane","ghost","Épico",4],[988,"Slither Wing","bug","Épico",4],[989,"Sandy Shocks","electric","Épico",4],
[990,"Iron Treads","ground","Épico",4],[991,"Iron Bundle","ice","Épico",4],[992,"Iron Hands","fighting","Épico",4],
[993,"Iron Jugulis","dark","Épico",4],[994,"Iron Moth","fire","Épico",4],[995,"Iron Thorns","rock","Épico",4],
[996,"Frigibax","dragon","Común",70],[997,"Arctibax","dragon","Poco Común",25],[998,"Baxcalibur","dragon","Épico",4],
[999,"Gimmighoul","ghost","Común",70],[1000,"Gholdengo","steel","Rara",8],[1001,"Wo-Chien","dark","Legendario",2],
[1002,"Chien-Pao","dark","Legendario",2],[1003,"Ting-Lu","dark","Legendario",2],[1004,"Chi-Yu","dark","Legendario",2],
[1005,"Roaring Moon","dragon","Épico",4],[1006,"Iron Valiant","fairy","Épico",4],[1007,"Koraidon","fighting","Legendario",2],
[1008,"Miraidon","electric","Legendario",2],[1009,"Walking Wake","water","Épico",4],[1010,"Iron Leaves","grass","Épico",4],
[1011,"Dipplin","grass","Poco Común",25],[1012,"Poltchageist","grass","Común",70],[1013,"Sinistcha","grass","Rara",8],
[1014,"Okidogi","poison","Legendario",2],[1015,"Munkidori","poison","Legendario",2],[1016,"Fezandipiti","poison","Legendario",2],
[1017,"Ogerpon","grass","Legendario",2],[1018,"Archaludon","steel","Rara",8],[1019,"Hydrapple","grass","Rara",8],
[1020,"Gouging Fire","fire","Épico",4],[1021,"Raging Bolt","electric","Épico",4],[1022,"Iron Boulder","rock","Épico",4],
[1023,"Iron Crown","steel","Épico",4],[1024,"Terapagos","normal","Legendario",2],[1025,"Pecharunt","poison","Legendario",2]
].map(r => ({
  id:r[0], name:r[1], type:r[2], rarity:r[3], weight:r[4], region:'paldea',
  img:`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${r[0]}.png`
}));

const DATA = KANTO_DATA.concat(JOHTO_RAW).concat(HOENN_RAW).concat(SINNOH_RAW)
  .concat(UNOVA_RAW).concat(KALOS_RAW).concat(ALOLA_RAW).concat(GALAR_RAW).concat(PALDEA_RAW);

/* Segundo tipo de cada Pokémon (datos oficiales de PokeAPI, 526 de los 1025 tienen dos). Se guarda aparte para no tocar las listas de arriba;
   `type` sigue siendo el primero (filtros, hábitats y quiz lo usan así) y `type2` el segundo, si existe. */
const TIPO2 = {"1":"poison","2":"poison","3":"poison","6":"flying","12":"flying","13":"poison","14":"poison","15":"poison","16":"flying","17":"flying","18":"flying","21":"flying","22":"flying","31":"ground","34":"ground","39":"fairy","40":"fairy","41":"flying","42":"flying","43":"poison","44":"poison","45":"poison","46":"grass","47":"grass","48":"poison","49":"poison","62":"fighting","69":"poison","70":"poison","71":"poison","72":"poison","73":"poison","74":"ground","75":"ground","76":"ground","79":"psychic","80":"psychic","81":"steel","82":"steel","83":"flying","84":"flying","85":"flying","87":"ice","91":"ice","92":"poison","93":"poison","94":"poison","95":"ground","102":"psychic","103":"psychic","111":"rock","112":"rock","121":"psychic","122":"fairy","123":"flying","124":"psychic","130":"flying","131":"ice","138":"water","139":"water","140":"water","141":"water","142":"flying","144":"flying","145":"flying","146":"flying","149":"flying","163":"flying","164":"flying","165":"flying","166":"flying","167":"poison","168":"poison","169":"flying","170":"electric","171":"electric","174":"fairy","176":"flying","177":"flying","178":"flying","183":"fairy","184":"fairy","187":"flying","188":"flying","189":"flying","193":"flying","194":"ground","195":"ground","198":"flying","199":"psychic","203":"psychic","205":"steel","207":"flying","208":"ground","211":"poison","212":"steel","213":"rock","214":"fighting","215":"ice","219":"rock","220":"ground","221":"ground","222":"rock","225":"flying","226":"flying","227":"flying","228":"fire","229":"fire","230":"dragon","238":"psychic","246":"ground","247":"ground","248":"dark","249":"flying","250":"flying","251":"grass","256":"fighting","257":"fighting","259":"ground","260":"ground","267":"flying","269":"poison","270":"grass","271":"grass","272":"grass","274":"dark","275":"dark","276":"flying","277":"flying","278":"flying","279":"flying","280":"fairy","281":"fairy","282":"fairy","283":"water","284":"flying","286":"fighting","290":"ground","291":"flying","292":"ghost","298":"fairy","302":"ghost","303":"fairy","304":"rock","305":"rock","306":"rock","307":"psychic","308":"psychic","315":"poison","318":"dark","319":"dark","322":"ground","323":"ground","329":"dragon","330":"dragon","332":"dark","333":"flying","334":"flying","337":"psychic","338":"psychic","339":"ground","340":"ground","342":"dark","343":"psychic","344":"psychic","345":"grass","346":"grass","347":"bug","348":"bug","357":"flying","363":"water","364":"water","365":"water","369":"rock","373":"flying","374":"psychic","375":"psychic","376":"psychic","380":"psychic","381":"psychic","384":"flying","385":"psychic","389":"ground","391":"fighting","392":"fighting","395":"steel","396":"flying","397":"flying","398":"flying","400":"water","406":"poison","407":"poison","410":"steel","411":"steel","413":"grass","414":"flying","415":"flying","416":"flying","423":"ground","425":"flying","426":"flying","430":"flying","434":"dark","435":"dark","436":"psychic","437":"psychic","439":"fairy","441":"flying","442":"dark","443":"ground","444":"ground","445":"ground","448":"steel","451":"bug","452":"dark","453":"fighting","454":"fighting","458":"flying","459":"ice","460":"ice","461":"ice","462":"steel","464":"rock","468":"flying","469":"flying","472":"flying","473":"ground","475":"fighting","476":"steel","478":"ghost","479":"ghost","483":"dragon","484":"dragon","485":"steel","487":"dragon","494":"fire","499":"fighting","500":"fighting","519":"flying","520":"flying","521":"flying","527":"flying","528":"flying","530":"steel","536":"ground","537":"ground","540":"grass","541":"grass","542":"grass","543":"poison","544":"poison","545":"poison","546":"fairy","547":"fairy","551":"dark","552":"dark","553":"dark","557":"rock","558":"rock","559":"fighting","560":"fighting","561":"flying","564":"rock","565":"rock","566":"flying","567":"flying","580":"flying","581":"flying","585":"grass","586":"grass","587":"flying","589":"steel","590":"poison","591":"poison","592":"ghost","593":"ghost","595":"electric","596":"electric","597":"steel","598":"steel","607":"fire","608":"fire","609":"fire","618":"electric","622":"ghost","623":"ghost","624":"steel","625":"steel","627":"flying","628":"flying","629":"flying","630":"flying","632":"steel","633":"dragon","634":"dragon","635":"dragon","636":"fire","637":"fire","638":"fighting","639":"fighting","640":"fighting","642":"flying","643":"fire","644":"electric","645":"flying","646":"ice","647":"fighting","648":"psychic","649":"steel","652":"fighting","655":"psychic","658":"dark","660":"ground","661":"flying","662":"flying","663":"flying","666":"flying","667":"normal","668":"normal","675":"dark","679":"ghost","680":"ghost","681":"ghost","686":"psychic","687":"psychic","688":"water","689":"water","690":"water","691":"dragon","694":"normal","695":"normal","696":"dragon","697":"dragon","698":"ice","699":"ice","701":"flying","702":"fairy","703":"fairy","707":"fairy","708":"grass","709":"grass","710":"grass","711":"grass","714":"dragon","715":"dragon","717":"flying","718":"ground","719":"fairy","720":"ghost","721":"water","722":"flying","723":"flying","724":"ghost","727":"dark","730":"fairy","731":"flying","732":"flying","733":"flying","737":"electric","738":"electric","740":"ice","741":"flying","742":"fairy","743":"fairy","747":"water","748":"water","751":"bug","752":"bug","755":"fairy","756":"fairy","757":"fire","758":"fire","759":"fighting","760":"fighting","765":"psychic","767":"water","768":"water","769":"ground","770":"ground","774":"flying","776":"dragon","777":"steel","778":"fairy","779":"psychic","780":"dragon","781":"grass","783":"fighting","784":"fighting","785":"fairy","786":"fairy","787":"fairy","788":"fairy","791":"steel","792":"ghost","793":"poison","794":"fighting","795":"fighting","797":"flying","798":"steel","799":"dragon","801":"fairy","802":"ghost","804":"dragon","805":"steel","806":"ghost","823":"steel","825":"psychic","826":"psychic","834":"rock","838":"fire","839":"fire","840":"dragon","841":"dragon","842":"dragon","845":"water","848":"poison","849":"poison","850":"bug","851":"bug","858":"fairy","859":"fairy","860":"fairy","861":"fairy","862":"normal","866":"psychic","867":"ghost","872":"bug","873":"bug","876":"normal","877":"dark","880":"dragon","881":"ice","882":"dragon","883":"ice","884":"dragon","885":"ghost","886":"ghost","887":"ghost","890":"dragon","892":"dark","893":"grass","898":"grass","899":"psychic","900":"rock","901":"normal","902":"ghost","903":"poison","904":"poison","905":"flying","908":"dark","911":"ghost","914":"fighting","920":"dark","922":"fighting","923":"fighting","928":"normal","929":"normal","930":"normal","931":"flying","936":"psychic","937":"ghost","940":"flying","941":"flying","944":"normal","945":"normal","946":"ghost","947":"ghost","948":"grass","949":"grass","952":"fire","954":"psychic","957":"steel","958":"steel","959":"steel","962":"dark","965":"poison","966":"poison","967":"normal","969":"poison","970":"poison","973":"fighting","976":"psychic","978":"water","979":"ghost","980":"ground","981":"psychic","983":"steel","984":"fighting","985":"psychic","986":"dark","987":"fairy","988":"fighting","989":"ground","990":"steel","991":"water","992":"electric","993":"flying","994":"poison","995":"electric","996":"ice","997":"ice","998":"ice","1000":"ghost","1001":"grass","1002":"ice","1003":"ground","1004":"fire","1005":"dark","1006":"fighting","1007":"dragon","1008":"dragon","1009":"dragon","1010":"psychic","1011":"dragon","1012":"ghost","1013":"ghost","1014":"fighting","1015":"psychic","1016":"fairy","1018":"dragon","1019":"dragon","1020":"dragon","1021":"dragon","1022":"psychic","1023":"psychic","1025":"ghost"};
const TIPO2_ESPECIAL = {10151:'flying', 10152:'flying', 10154:'fire', 10155:'psychic'};   // las figuritas especiales (id > 10000) no están en PokeAPI
DATA.forEach(p => { const t = TIPO2[p.id] || TIPO2_ESPECIAL[p.id]; if(t && t !== p.type) p.type2 = t; });
const tiposDe = p => p.type2 ? [p.type, p.type2] : [p.type];

/* Para el modo evento "sólo Kanto+Johto" (ver EVENTOS/eventoVistaActiva()
   más abajo): quién pertenece a esas dos regiones, precalculado una sola
   vez porque DATA no cambia en runtime. */
const IDS_KANTO_JOHTO = new Set(DATA.filter(p => p.region === 'kanto' || p.region === 'johto').map(p => p.id));

const STORAGE_KEY = 'album-kanto-progreso';

let coins = 300;
let currentFilter = 'all';
let currentRegion = 'all';
let currentEstado = 'all';   // 'all' | 'shiny' | 'dup'
/* ECONOMÍA NUEVA (Zeta 31/10): desde el lunes 2/11 00:00 (hora de Jujuy) sobre a 300, quiz 30/10 con tope de 40 premios por día, victoria de arena hasta 175
   y bienvenida de 10 sobres a las cuentas nuevas. Hasta esa fecha sigue todo como estaba y el juego AVISA (cartel de novedades).
   El servidor usa los mismos números (extraer-reglas exporta ECONOMIA) y es el que manda. */
const ECONOMIA = {
  desde: '2026-11-02T00:00:00-03:00',
  antes:   {sobre: 150, quizOk: 15, quizMal: 5,  ganar: 100, topeQuiz: 0,  bienvenida: 700},    // topeQuiz 0 = sin tope
  despues: {sobre: 500, quizOk: 50, quizMal: 15, ganar: 115, topeQuiz: 40, bienvenida: 9700}    // 02/12 Zeta: sobre 300→500 y quiz 30/10→50/15 (hasta 2.000 por día = 4 sobres, igual que antes con 1.200); 300 iniciales + 9.700 = 10.000 monedas en total (20 sobres de 500)
};
const economiaDe = ahora => (ahora >= Date.parse(ECONOMIA.desde) ? ECONOMIA.despues : ECONOMIA.antes);
const PACK_COST = economiaDe(Date.now()).sobre;
/* si el juego está abierto justo en el cambio, se recarga solo para tomar los precios nuevos */
(() => { const f = Date.parse(ECONOMIA.desde) - Date.now(); if(f > 0 && f < 5 * 86400e3) setTimeout(() => location.reload(), f + 2000); })();
const PACK_SIZE = 6;

const state = {};
DATA.forEach(p => state[p.id] = {got:false, dup:0});

/* ---------- Ejemplares: cada figurita que tenés es única ----------
   La pegada y cada repetida son ejemplares distintos, con su fuerza (1-100) y
   su número de serie. got/dup siguen siendo la cuenta oficial: ejemplares()
   completa la lista con sorteos nuevos y, si sobran (se canjearon repetidas),
   se pierden los más débiles. La fuerza se sortea al guardar, así recargar
   la página no la vuelve a sortear. La arena usa el más fuerte de cada uno. */
const SERIE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/* Shiny: muy raro (1 de cada 500 ejemplares nuevos), con otro color y casi siempre fuerte:
   el 85% sale entre 75 y 100 de fuerza y el resto entre 50 y 74.
   Viaja en los códigos de intercambio como fuerza+100 (101-200), así no hizo falta tocar
   la tabla del servidor: el que lo recibe lo decodifica acá. */
const PROB_SHINY = 1 / 500;
const fuerzaShiny = () => Math.random() < .85 ? 75 + Math.floor(Math.random() * 26) : 50 + Math.floor(Math.random() * 25);
function nuevoEjemplar(fuerza, id){
  let shiny = false;
  const noShiny = Number(id) === 807;   // 15/11 Zeta: el Zeraora shiny es SÓLO el especial (10153); el común no sale shiny
  if(fuerza > 100 && fuerza <= 200){ shiny = !noShiny; fuerza -= 100; }
  else if(!(fuerza >= 1 && fuerza <= 100)){
    /* promedio de dos sorteos: casi todos andan por el medio, los de 90+ son raros */
    fuerza = Math.max(1, Math.round((Math.random() + Math.random()) / 2 * 100));
    if(!noShiny && Math.random() < PROB_SHINY){ shiny = true; fuerza = fuerzaShiny(); }
  }
  let c = '';
  for(let i = 0; i < 4; i++) c += SERIE[Math.floor(Math.random() * SERIE.length)];
  return shiny ? {f:fuerza, c, s:true} : {f:fuerza, c};
}
const codigoFuerza = e => e.f + (e.s ? 100 : 0);
/* Ilustración oficial: la shiny tiene su propia carpeta en el mismo repositorio */
/* Shiny con arte propio, hecho a medida (el de PokeAPI no gustaba). 94 = Gengar: blanco con
   ojos rojos. Los archivos están en images/shiny/ (recoloreados desde los originales). */
const SHINY_PROPIO = {
  94: {arte:'images/shiny/gengar-arte.png', icono:'images/shiny/gengar-icono.png',
       frente:'images/shiny/gengar-frente.gif', espalda:'images/shiny/gengar-espalda.gif'}
};

/* Figuritas ESPECIALES (edición especial, como las de evento): NO son parte de las 1025, no
   cuentan para el álbum ni para el ranking y no tocan a su Pokémon base (el Mewtwo común sigue
   igual). Se guardan aparte (progreso.especiales) y se pueden usar en la Arena. Por ahora sólo
   llegan por regalo. Mewtwo Acorazado: arte de Pokémon GO limpio de destellos; los sprites de la
   Arena salen de esa imagen (la espalda es la misma figura espejada y más oscura: no hay una
   vista de espaldas oficial). bst 780 = más fuerte que el Mewtwo común (680).
   Premio por completar el álbum (28/10): uno de estos 6 al azar (ver PREMIO_ALBUM en el servidor). Las versiones
   Apex Oscuras son recoloreos de Lugia/Ho-Oh; el resto usa sprites de Showdown y arte oficial. */
const ESPECIALES = [
  {id:10150, base:150, name:'Mewtwo Acorazado', type:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/mewtwo-acorazado-arte.png', icono:'images/especial/mewtwo-acorazado-icono.png',
   frente:'images/especial/mewtwo-acorazado-frente.gif', espalda:'images/especial/mewtwo-acorazado-espalda.gif'},
  {id:10151, base:249, aura:'oscura', name:'Lugia Apex Oscuro', type:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/lugia-apex-oscuro-arte.png', icono:'images/especial/lugia-apex-oscuro-icono.png',
   frente:'images/especial/lugia-apex-oscuro-frente.gif', espalda:'images/especial/lugia-apex-oscuro-espalda.gif'},
  {id:10152, base:250, aura:'oscura', name:'Ho-Oh Apex Oscuro', type:'fire', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/hooh-apex-oscuro-arte.png', icono:'images/especial/hooh-apex-oscuro-icono.png',
   frente:'images/especial/hooh-apex-oscuro-frente.gif', espalda:'images/especial/hooh-apex-oscuro-espalda.gif'},
  {id:10153, base:807, name:'Zeraora Shiny', type:'electric', rarity:'Legendario', region:'kanto', especial:true, bst:780,   // 15/11 Zeta: el especial del álbum completo ES el Zeraora shiny (blanco y verde); el común no puede salir shiny
   img:'images/especial/zeraora-shiny-arte.png', icono:'images/especial/zeraora-shiny-icono.png',
   frente:'images/especial/zeraora-shiny-frente.gif', espalda:'images/especial/zeraora-shiny-espalda.gif'},
  {id:10154, base:6, escala:0.75, name:'Mega Charizard X', type:'dragon', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/mega-charizard-x-arte.png', icono:'images/especial/mega-charizard-x-icono.png',
   frente:'images/especial/mega-charizard-x-frente.gif', espalda:'images/especial/mega-charizard-x-espalda.gif'},
  {id:10155, base:720, escala:0.85, name:'Hoopa Desatado', type:'dark', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/hoopa-desatado-arte.png', icono:'images/especial/hoopa-desatado-icono.png',
   frente:'images/especial/hoopa-desatado-frente.gif', espalda:'images/especial/hoopa-desatado-espalda.gif'},
  {id:10156, base:25, name:'Pikachu de Ash', type:'electric', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/pikachu-ash-arte.png', icono:'images/especial/pikachu-ash-icono.png',
   frente:'images/especial/pikachu-ash-frente.gif', espalda:'images/especial/pikachu-ash-espalda.gif'},
  /* 29/11 Zeta: las MEGA, en prueba SÓLO en su cuenta (llegan únicamente por el regalo 'zeta-megas-prueba-20261129') hasta que decida liberarlas. Sprites de Showdown; escala calculada por altura real. */
  {id:10033, base:3, escala:0.82, escalaE:0.84, name:'Mega Venusaur', type:'grass', type2:'poison', rarity:'Legendario', region:'kanto', especial:true, bst:625,
   img:'images/especial/mega/venusaur-arte.png', icono:'images/especial/mega/venusaur-icono.png', frente:'images/especial/mega/venusaur-frente.gif', espalda:'images/especial/mega/venusaur-espalda.gif'},
  {id:10035, base:6, escala:0.72, escalaE:0.54, name:'Mega Charizard Y', type:'fire', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:634,
   img:'images/especial/mega/charizard-y-arte.png', icono:'images/especial/mega/charizard-y-icono.png', frente:'images/especial/mega/charizard-y-frente.gif', espalda:'images/especial/mega/charizard-y-espalda.gif'},
  {id:10036, base:9, escala:0.72, escalaE:0.76, name:'Mega Blastoise', type:'water', rarity:'Legendario', region:'kanto', especial:true, bst:630,
   img:'images/especial/mega/blastoise-arte.png', icono:'images/especial/mega/blastoise-icono.png', frente:'images/especial/mega/blastoise-frente.gif', espalda:'images/especial/mega/blastoise-espalda.gif'},
  {id:10090, base:15, escala:1.01, escalaE:1.07, name:'Mega Beedrill', type:'bug', type2:'poison', rarity:'Legendario', region:'kanto', especial:true, bst:495,
   img:'images/especial/mega/beedrill-arte.png', icono:'images/especial/mega/beedrill-icono.png', frente:'images/especial/mega/beedrill-frente.gif', espalda:'images/especial/mega/beedrill-espalda.gif'},
  {id:10073, base:18, escala:0.96, escalaE:0.85, name:'Mega Pidgeot', type:'normal', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:579,
   img:'images/especial/mega/pidgeot-arte.png', icono:'images/especial/mega/pidgeot-icono.png', frente:'images/especial/mega/pidgeot-frente.gif', espalda:'images/especial/mega/pidgeot-espalda.gif'},
  {id:10278, base:36, escala:0.7, escalaE:0.68, name:'Mega Clefable', type:'fairy', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:583,
   img:'images/especial/mega/clefable-arte.png', icono:'images/especial/mega/clefable-icono.png', frente:'images/especial/mega/clefable-frente.gif', espalda:'images/especial/mega/clefable-espalda.gif'},
  {id:10037, base:65, escala:0.68, escalaE:0.71, name:'Mega Alakazam', type:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:600,
   img:'images/especial/mega/alakazam-arte.png', icono:'images/especial/mega/alakazam-icono.png', frente:'images/especial/mega/alakazam-frente.gif', espalda:'images/especial/mega/alakazam-espalda.gif'},
  {id:10279, base:71, escala:0.92, escalaE:0.97, name:'Mega Victreebel', type:'grass', type2:'poison', rarity:'Legendario', region:'kanto', especial:true, bst:590,
   img:'images/especial/mega/victreebel-arte.png', icono:'images/especial/mega/victreebel-icono.png', frente:'images/especial/mega/victreebel-frente.gif', espalda:'images/especial/mega/victreebel-espalda.gif'},
  {id:10071, base:80, escala:1.15, escalaE:1.12, name:'Mega Slowbro', type:'water', type2:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:590,
   img:'images/especial/mega/slowbro-arte.png', icono:'images/especial/mega/slowbro-icono.png', frente:'images/especial/mega/slowbro-frente.gif', espalda:'images/especial/mega/slowbro-espalda.gif'},
  {id:10038, base:94, escala:0.77, escalaE:0.73, name:'Mega Gengar', type:'ghost', type2:'poison', rarity:'Legendario', region:'kanto', especial:true, bst:600,
   img:'images/especial/mega/gengar-arte.png', icono:'images/especial/mega/gengar-icono.png', frente:'images/especial/mega/gengar-frente.gif', espalda:'images/especial/mega/gengar-espalda.gif'},
  {id:10039, base:115, escala:0.93, escalaE:0.84, name:'Mega Kangaskhan', type:'normal', rarity:'Legendario', region:'kanto', especial:true, bst:590,
   img:'images/especial/mega/kangaskhan-arte.png', icono:'images/especial/mega/kangaskhan-icono.png', frente:'images/especial/mega/kangaskhan-frente.gif', espalda:'images/especial/mega/kangaskhan-espalda.gif'},
  {id:10280, base:121, escala:1.07, escalaE:1.08, name:'Mega Starmie', type:'water', type2:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:620,
   img:'images/especial/mega/starmie-arte.png', icono:'images/especial/mega/starmie-icono.png', frente:'images/especial/mega/starmie-frente.gif', espalda:'images/especial/mega/starmie-espalda.gif'},
  {id:10040, base:127, escala:0.74, escalaE:0.79, name:'Mega Pinsir', type:'bug', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:600,
   img:'images/especial/mega/pinsir-arte.png', icono:'images/especial/mega/pinsir-icono.png', frente:'images/especial/mega/pinsir-frente.gif', espalda:'images/especial/mega/pinsir-espalda.gif'},
  {id:10041, base:130, escala:0.81, escalaE:0.81, name:'Mega Gyarados', type:'water', type2:'dark', rarity:'Legendario', region:'kanto', especial:true, bst:640,
   img:'images/especial/mega/gyarados-arte.png', icono:'images/especial/mega/gyarados-icono.png', frente:'images/especial/mega/gyarados-frente.gif', espalda:'images/especial/mega/gyarados-espalda.gif'},
  {id:10042, base:142, escala:0.77, escalaE:0.73, name:'Mega Aerodactyl', type:'rock', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:615,
   img:'images/especial/mega/aerodactyl-arte.png', icono:'images/especial/mega/aerodactyl-icono.png', frente:'images/especial/mega/aerodactyl-frente.gif', espalda:'images/especial/mega/aerodactyl-espalda.gif'},
  {id:10281, base:149, escala:0.74, escalaE:0.6, name:'Mega Dragonite', type:'dragon', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:700,
   img:'images/especial/mega/dragonite-arte.png', icono:'images/especial/mega/dragonite-icono.png', frente:'images/especial/mega/dragonite-frente.gif', espalda:'images/especial/mega/dragonite-espalda.gif'},
  {id:10043, base:150, escala:1.09, escalaE:1.19, name:'Mega Mewtwo X', type:'psychic', type2:'fighting', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/mega/mewtwo-x-arte.png', icono:'images/especial/mega/mewtwo-x-icono.png', frente:'images/especial/mega/mewtwo-x-frente.gif', espalda:'images/especial/mega/mewtwo-x-espalda.gif'},
  {id:10044, base:150, escala:1.31, escalaE:1.11, name:'Mega Mewtwo Y', type:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/mega/mewtwo-y-arte.png', icono:'images/especial/mega/mewtwo-y-icono.png', frente:'images/especial/mega/mewtwo-y-frente.gif', espalda:'images/especial/mega/mewtwo-y-espalda.gif'},
  {id:10282, base:154, escala:0.94, escalaE:0.93, name:'Mega Meganium', type:'grass', type2:'fairy', rarity:'Legendario', region:'kanto', especial:true, bst:625,
   img:'images/especial/mega/meganium-arte.png', icono:'images/especial/mega/meganium-icono.png', frente:'images/especial/mega/meganium-frente.gif', espalda:'images/especial/mega/meganium-espalda.gif'},
  {id:10283, base:160, escala:0.78, escalaE:0.8, name:'Mega Feraligatr', type:'water', type2:'dragon', rarity:'Legendario', region:'kanto', especial:true, bst:630,
   img:'images/especial/mega/feraligatr-arte.png', icono:'images/especial/mega/feraligatr-icono.png', frente:'images/especial/mega/feraligatr-frente.gif', espalda:'images/especial/mega/feraligatr-espalda.gif'},
  {id:10045, base:181, escala:0.75, escalaE:0.65, name:'Mega Ampharos', type:'electric', type2:'dragon', rarity:'Legendario', region:'kanto', especial:true, bst:610,
   img:'images/especial/mega/ampharos-arte.png', icono:'images/especial/mega/ampharos-icono.png', frente:'images/especial/mega/ampharos-frente.gif', espalda:'images/especial/mega/ampharos-espalda.gif'},
  {id:10072, base:208, escala:0.93, escalaE:0.9, name:'Mega Steelix', type:'steel', type2:'ground', rarity:'Legendario', region:'kanto', especial:true, bst:610,
   img:'images/especial/mega/steelix-arte.png', icono:'images/especial/mega/steelix-icono.png', frente:'images/especial/mega/steelix-frente.gif', espalda:'images/especial/mega/steelix-espalda.gif'},
  {id:10046, base:212, escala:0.98, escalaE:1.03, name:'Mega Scizor', type:'bug', type2:'steel', rarity:'Legendario', region:'kanto', especial:true, bst:600,
   img:'images/especial/mega/scizor-arte.png', icono:'images/especial/mega/scizor-icono.png', frente:'images/especial/mega/scizor-frente.gif', espalda:'images/especial/mega/scizor-espalda.gif'},
  {id:10047, base:214, escala:0.76, escalaE:0.79, name:'Mega Heracross', type:'bug', type2:'fighting', rarity:'Legendario', region:'kanto', especial:true, bst:600,
   img:'images/especial/mega/heracross-arte.png', icono:'images/especial/mega/heracross-icono.png', frente:'images/especial/mega/heracross-frente.gif', espalda:'images/especial/mega/heracross-espalda.gif'},
  {id:10284, base:227, escala:0.78, escalaE:0.78, name:'Mega Skarmory', type:'steel', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:565,
   img:'images/especial/mega/skarmory-arte.png', icono:'images/especial/mega/skarmory-icono.png', frente:'images/especial/mega/skarmory-frente.gif', espalda:'images/especial/mega/skarmory-espalda.gif'},
  {id:10048, base:229, escala:0.88, escalaE:0.85, name:'Mega Houndoom', type:'dark', type2:'fire', rarity:'Legendario', region:'kanto', especial:true, bst:600,
   img:'images/especial/mega/houndoom-arte.png', icono:'images/especial/mega/houndoom-icono.png', frente:'images/especial/mega/houndoom-frente.gif', espalda:'images/especial/mega/houndoom-espalda.gif'},
  {id:10049, base:248, escala:0.83, escalaE:0.79, name:'Mega Tyranitar', type:'rock', type2:'dark', rarity:'Legendario', region:'kanto', especial:true, bst:700,
   img:'images/especial/mega/tyranitar-arte.png', icono:'images/especial/mega/tyranitar-icono.png', frente:'images/especial/mega/tyranitar-frente.gif', espalda:'images/especial/mega/tyranitar-espalda.gif'},
  {id:10065, base:254, escala:1.03, escalaE:0.81, name:'Mega Sceptile', type:'grass', type2:'dragon', rarity:'Legendario', region:'kanto', especial:true, bst:630,
   img:'images/especial/mega/sceptile-arte.png', icono:'images/especial/mega/sceptile-icono.png', frente:'images/especial/mega/sceptile-frente.gif', espalda:'images/especial/mega/sceptile-espalda.gif'},
  {id:10050, base:257, escala:0.81, escalaE:0.83, name:'Mega Blaziken', type:'fire', type2:'fighting', rarity:'Legendario', region:'kanto', especial:true, bst:630,
   img:'images/especial/mega/blaziken-arte.png', icono:'images/especial/mega/blaziken-icono.png', frente:'images/especial/mega/blaziken-frente.gif', espalda:'images/especial/mega/blaziken-espalda.gif'},
  {id:10064, base:260, escala:0.87, escalaE:0.84, name:'Mega Swampert', type:'water', type2:'ground', rarity:'Legendario', region:'kanto', especial:true, bst:635,
   img:'images/especial/mega/swampert-arte.png', icono:'images/especial/mega/swampert-icono.png', frente:'images/especial/mega/swampert-frente.gif', espalda:'images/especial/mega/swampert-espalda.gif'},
  {id:10051, base:282, escala:0.94, escalaE:0.78, name:'Mega Gardevoir', type:'psychic', type2:'fairy', rarity:'Legendario', region:'kanto', especial:true, bst:618,
   img:'images/especial/mega/gardevoir-arte.png', icono:'images/especial/mega/gardevoir-icono.png', frente:'images/especial/mega/gardevoir-frente.gif', espalda:'images/especial/mega/gardevoir-espalda.gif'},
  {id:10066, base:302, escala:0.84, escalaE:0.86, name:'Mega Sableye', type:'dark', type2:'ghost', rarity:'Legendario', region:'kanto', especial:true, bst:480,
   img:'images/especial/mega/sableye-arte.png', icono:'images/especial/mega/sableye-icono.png', frente:'images/especial/mega/sableye-frente.gif', espalda:'images/especial/mega/sableye-espalda.gif'},
  {id:10052, base:303, escala:0.84, escalaE:0.87, name:'Mega Mawile', type:'steel', type2:'fairy', rarity:'Legendario', region:'kanto', especial:true, bst:480,
   img:'images/especial/mega/mawile-arte.png', icono:'images/especial/mega/mawile-icono.png', frente:'images/especial/mega/mawile-frente.gif', espalda:'images/especial/mega/mawile-espalda.gif'},
  {id:10053, base:306, escala:0.76, escalaE:0.74, name:'Mega Aggron', type:'steel', rarity:'Legendario', region:'kanto', especial:true, bst:630,
   img:'images/especial/mega/aggron-arte.png', icono:'images/especial/mega/aggron-icono.png', frente:'images/especial/mega/aggron-frente.gif', espalda:'images/especial/mega/aggron-espalda.gif'},
  {id:10054, base:308, escala:0.65, escalaE:0.63, name:'Mega Medicham', type:'fighting', type2:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:510,
   img:'images/especial/mega/medicham-arte.png', icono:'images/especial/mega/medicham-icono.png', frente:'images/especial/mega/medicham-frente.gif', espalda:'images/especial/mega/medicham-espalda.gif'},
  {id:10055, base:310, escala:0.85, escalaE:0.86, name:'Mega Manectric', type:'electric', rarity:'Legendario', region:'kanto', especial:true, bst:575,
   img:'images/especial/mega/manectric-arte.png', icono:'images/especial/mega/manectric-icono.png', frente:'images/especial/mega/manectric-frente.gif', espalda:'images/especial/mega/manectric-espalda.gif'},
  {id:10070, base:319, escala:1.04, escalaE:0.95, name:'Mega Sharpedo', type:'water', type2:'dark', rarity:'Legendario', region:'kanto', especial:true, bst:560,
   img:'images/especial/mega/sharpedo-arte.png', icono:'images/especial/mega/sharpedo-icono.png', frente:'images/especial/mega/sharpedo-frente.gif', espalda:'images/especial/mega/sharpedo-espalda.gif'},
  {id:10087, base:323, escala:0.98, escalaE:0.95, name:'Mega Camerupt', type:'fire', type2:'ground', rarity:'Legendario', region:'kanto', especial:true, bst:560,
   img:'images/especial/mega/camerupt-arte.png', icono:'images/especial/mega/camerupt-icono.png', frente:'images/especial/mega/camerupt-frente.gif', espalda:'images/especial/mega/camerupt-espalda.gif'},
  {id:10067, base:334, escala:0.65, escalaE:0.61, name:'Mega Altaria', type:'dragon', type2:'fairy', rarity:'Legendario', region:'kanto', especial:true, bst:590,
   img:'images/especial/mega/altaria-arte.png', icono:'images/especial/mega/altaria-icono.png', frente:'images/especial/mega/altaria-frente.gif', espalda:'images/especial/mega/altaria-espalda.gif'},
  {id:10056, base:354, escala:0.81, escalaE:0.85, name:'Mega Banette', type:'ghost', rarity:'Legendario', region:'kanto', especial:true, bst:555,
   img:'images/especial/mega/banette-arte.png', icono:'images/especial/mega/banette-icono.png', frente:'images/especial/mega/banette-frente.gif', espalda:'images/especial/mega/banette-espalda.gif'},
  {id:10057, base:359, escala:0.75, escalaE:0.73, name:'Mega Absol', type:'dark', rarity:'Legendario', region:'kanto', especial:true, bst:565,
   img:'images/especial/mega/absol-arte.png', icono:'images/especial/mega/absol-icono.png', frente:'images/especial/mega/absol-frente.gif', espalda:'images/especial/mega/absol-espalda.gif'},
  {id:10074, base:362, escala:1.27, escalaE:1.25, name:'Mega Glalie', type:'ice', rarity:'Legendario', region:'kanto', especial:true, bst:580,
   img:'images/especial/mega/glalie-arte.png', icono:'images/especial/mega/glalie-icono.png', frente:'images/especial/mega/glalie-frente.gif', espalda:'images/especial/mega/glalie-espalda.gif'},
  {id:10089, base:373, escala:0.79, escalaE:0.76, name:'Mega Salamence', type:'dragon', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:700,
   img:'images/especial/mega/salamence-arte.png', icono:'images/especial/mega/salamence-icono.png', frente:'images/especial/mega/salamence-frente.gif', espalda:'images/especial/mega/salamence-espalda.gif'},
  {id:10076, base:376, escala:0.71, escalaE:0.77, name:'Mega Metagross', type:'steel', type2:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:700,
   img:'images/especial/mega/metagross-arte.png', icono:'images/especial/mega/metagross-icono.png', frente:'images/especial/mega/metagross-frente.gif', espalda:'images/especial/mega/metagross-espalda.gif'},
  {id:10062, base:380, escala:0.85, escalaE:0.81, name:'Mega Latias', type:'dragon', type2:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:700,
   img:'images/especial/mega/latias-arte.png', icono:'images/especial/mega/latias-icono.png', frente:'images/especial/mega/latias-frente.gif', espalda:'images/especial/mega/latias-espalda.gif'},
  {id:10063, base:381, escala:0.9, escalaE:0.85, name:'Mega Latios', type:'dragon', type2:'psychic', rarity:'Legendario', region:'kanto', especial:true, bst:700,
   img:'images/especial/mega/latios-arte.png', icono:'images/especial/mega/latios-icono.png', frente:'images/especial/mega/latios-frente.gif', espalda:'images/especial/mega/latios-espalda.gif'},
  {id:10079, base:384, escala:0.97, escalaE:0.77, name:'Mega Rayquaza', type:'dragon', type2:'flying', rarity:'Legendario', region:'kanto', especial:true, bst:780,
   img:'images/especial/mega/rayquaza-arte.png', icono:'images/especial/mega/rayquaza-icono.png', frente:'images/especial/mega/rayquaza-frente.gif', espalda:'images/especial/mega/rayquaza-espalda.gif'},
  {id:10088, base:428, escala:1.02, escalaE:1.06, name:'Mega Lopunny', type:'normal', type2:'fighting', rarity:'Legendario', region:'kanto', especial:true, bst:580,
   img:'images/especial/mega/lopunny-arte.png', icono:'images/especial/mega/lopunny-icono.png', frente:'images/especial/mega/lopunny-frente.gif', espalda:'images/especial/mega/lopunny-espalda.gif'},
  {id:10058, base:445, escala:0.74, escalaE:0.64, name:'Mega Garchomp', type:'dragon', type2:'ground', rarity:'Legendario', region:'kanto', especial:true, bst:700,
   img:'images/especial/mega/garchomp-arte.png', icono:'images/especial/mega/garchomp-icono.png', frente:'images/especial/mega/garchomp-frente.gif', espalda:'images/especial/mega/garchomp-espalda.gif'},
  {id:10059, base:448, escala:1.01, escalaE:1.04, name:'Mega Lucario', type:'fighting', type2:'steel', rarity:'Legendario', region:'kanto', especial:true, bst:625,
   img:'images/especial/mega/lucario-arte.png', icono:'images/especial/mega/lucario-icono.png', frente:'images/especial/mega/lucario-frente.gif', espalda:'images/especial/mega/lucario-espalda.gif'},
  {id:10060, base:460, escala:0.8, escalaE:0.77, name:'Mega Abomasnow', type:'grass', type2:'ice', rarity:'Legendario', region:'kanto', especial:true, bst:594,
   img:'images/especial/mega/abomasnow-arte.png', icono:'images/especial/mega/abomasnow-icono.png', frente:'images/especial/mega/abomasnow-frente.gif', espalda:'images/especial/mega/abomasnow-espalda.gif'},
  {id:10068, base:475, escala:1.01, escalaE:1.05, name:'Mega Gallade', type:'psychic', type2:'fighting', rarity:'Legendario', region:'kanto', especial:true, bst:618,
   img:'images/especial/mega/gallade-arte.png', icono:'images/especial/mega/gallade-icono.png', frente:'images/especial/mega/gallade-frente.gif', espalda:'images/especial/mega/gallade-espalda.gif'},
  {id:10285, base:478, escala:0.95, escalaE:0.96, name:'Mega Froslass', type:'ice', type2:'ghost', rarity:'Legendario', region:'kanto', especial:true, bst:580,
   img:'images/especial/mega/froslass-arte.png', icono:'images/especial/mega/froslass-icono.png', frente:'images/especial/mega/froslass-frente.gif', espalda:'images/especial/mega/froslass-espalda.gif'},
  {id:10286, base:500, escala:0.7, escalaE:0.74, name:'Mega Emboar', type:'fire', type2:'fighting', rarity:'Legendario', region:'kanto', especial:true, bst:628,
   img:'images/especial/mega/emboar-arte.png', icono:'images/especial/mega/emboar-icono.png', frente:'images/especial/mega/emboar-frente.gif', espalda:'images/especial/mega/emboar-espalda.gif'},
  {id:10069, base:531, escala:1.02, escalaE:1.09, name:'Mega Audino', type:'normal', type2:'fairy', rarity:'Legendario', region:'kanto', especial:true, bst:545,
   img:'images/especial/mega/audino-arte.png', icono:'images/especial/mega/audino-icono.png', frente:'images/especial/mega/audino-frente.gif', espalda:'images/especial/mega/audino-espalda.gif'},
  {id:10075, base:719, escala:0.68, escalaE:0.63, name:'Mega Diancie', type:'rock', type2:'fairy', rarity:'Legendario', region:'kanto', especial:true, bst:700,
   img:'images/especial/mega/diancie-arte.png', icono:'images/especial/mega/diancie-icono.png', frente:'images/especial/mega/diancie-frente.gif', espalda:'images/especial/mega/diancie-espalda.gif'}
];
const ESPECIAL_POR_ID = Object.fromEntries(ESPECIALES.map(e => [e.id, e]));
/* 12/11: el segundo tipo de las especiales no se estaba aplicando (la lista de arriba sólo recorría DATA): Lugia y Ho-Oh Apex son también Volador, Mega Charizard X también Fuego y Hoopa también Psíquico */
ESPECIALES.forEach(e => { const t = TIPO2_ESPECIAL[e.id]; if(t && t !== e.type) e.type2 = t; });
let especiales = {};   // id -> {f, c}: las especiales que tiene el jugador
/* ---------- Piedras de poder (29/11 Zeta): para todos desde el 29/11; las megas siguen sólo en las cuentas de MEGAS_PRUEBA (las reglas que valen son las del servidor) ---------- */
let piedras = {};   // tipo -> cantidad
const PIEDRA_PRECIO = 100, PIEDRA_PASOS = [1, 1, 2, 3, 5, 5, 6, 7, 8, 10], MEGAS_PRUEBA = ['zeta centeno'];
const PIEDRA_PASOS_RAREZA = {epico: [2, 2, 3, 5, 7, 8, 9, 10, 11, 15], legendario: [2, 2, 4, 6, 10, 10, 12, 14, 16, 20], mega: [3, 3, 6, 9, 15, 15, 18, 21, 24, 30]};
const pasosPiedra = p => /^Mega /.test(p.name) ? PIEDRA_PASOS_RAREZA.mega : p.rarity === 'Legendario' ? PIEDRA_PASOS_RAREZA.legendario : p.rarity === 'Épico' ? PIEDRA_PASOS_RAREZA.epico : PIEDRA_PASOS;
const piedrasVisibles = () => MODO_SERVIDOR;
const megasVisibles = () => MODO_SERVIDOR && MEGAS_PRUEBA.includes(claveNombre(jugador));
function seccionPiedras(p, copias){
  if(!piedrasVisibles()) return '';
  const tipos = tiposDe(p), pasos = pasosPiedra(p), listas = copias.filter(e => e && e.f >= 100);
  const filas = listas.map(e => {
    const n = Math.max(0, Math.min(PIEDRA_PASOS.length, e.pb || 0));
    if(n >= PIEDRA_PASOS.length) return `<div class="det-piedra"><span>N.º ${e.c} · <b>+${PIEDRA_PASOS.length * 10}</b> · al máximo 💎</span></div>`;
    const costo = pasos[n];
    return `<div class="det-piedra"><span>N.º ${e.c} · +${n * 10} → <b>+${(n + 1) * 10}</b> · pide ${costo}</span>` + tipos.map(t =>
      `<button class="open-btn sec" data-piedra-usar="${t}" data-id="${p.id}" data-c="${e.c}"${(piedras[t] || 0) < costo ? ' disabled' : ''}>${iconoPiedra(t, 24)}Usar ${costo} de ${TYPE_LABEL[t]}</button>`).join('') + '</div>';
  }).join('');
  return `<div class="det-sec"><b>💠 Piedras de poder</b><span>Tenés ${diamantes} 💎 · ${tipos.map(t => `${TYPE_LABEL[t]}: ${piedras[t] || 0}`).join(' · ')}</span></div>
    ${filas || '<div class="det-piedra"><span>Sólo se pueden usar en una copia con <i class="nv">NV</i> 100.</span></div>'}
    <div class="det-piedra">${tipos.map(t => `<button class="open-btn sec" data-piedra-comprar="${t}" data-id="${p.id}"${diamantes < PIEDRA_PRECIO ? ' disabled' : ''}>${iconoPiedra(t, 24)}Comprar piedra de ${TYPE_LABEL[t]} · ${PIEDRA_PRECIO} 💎</button>`).join('')}</div>`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-piedra-usar],[data-piedra-comprar]');
  if(!b || b.disabled) return;
  const id = Number(b.dataset.id), usar = b.dataset.piedraUsar;
  if(usar && !confirm('¿Usar las piedras en esta copia? No se pueden recuperar.')) return;
  if(!usar && !confirm('¿Comprar la piedra de ' + TYPE_LABEL[b.dataset.piedraComprar] + ' por ' + PIEDRA_PRECIO + ' diamantes?')) return;
  b.disabled = true;
  accionServidor(usar ? 'piedraUsar' : 'piedraComprar', usar ? {id, c: b.dataset.c, tipo: usar} : {tipo: b.dataset.piedraComprar})
    .then(() => id ? abrirDetalle(id) : renderTienda()).catch(() => id ? abrirDetalle(id) : renderTienda());   // sin id: se compró desde la Tienda
});
const iconoPiedra = (t, px) => `<img class="piedra-ico" src="images/piedras/${t}.png" alt="" width="${px}" height="${px}">`;
/* ---------- Mega evolución (29/11 Zeta, sólo cuentas de prueba; las reglas que valen son las del servidor) ---------- */
let megapiedras = {};   // id de la mega -> cantidad
const MEGA_PRECIO = 800, MEGA_HORAS = 48;
const listaMegas = () => ESPECIALES.filter(e => /^Mega /.test(e.name) && e.base);
const megaTiempo = hasta => { const m = Math.max(0, Math.ceil((hasta - Date.now()) / 60000)); return Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
const baseLista = id => state[id] && state[id].got ? ejemplares(id).filter(e => e.f >= 100) : [];
function filaMega(m, boton){
  const b = DATA.find(d => d.id === m.base), activa = especiales[m.id] && especiales[m.id].temp;
  let estado, btn = '';
  if(activa && boton !== 'comprar') estado = '<b>Activa</b> · quedan ' + megaTiempo(especiales[m.id].temp);
  else estado = `Tenés ${megapiedras[m.id] || 0} · pide ${b.name} <i class="nv">NV</i> 100`;
  if(boton === 'comprar') btn = `<button type="button" class="open-btn" data-mega-comprar="${m.id}"${diamantes < MEGA_PRECIO ? ' disabled' : ''}>${MEGA_PRECIO} 💎</button>`;
  else if(!activa && (megapiedras[m.id] || 0) > 0){
    const c = baseLista(m.base).sort((x, y) => (y.pb || 0) - (x.pb || 0))[0];
    const motivo = !c ? 'Falta NV 100' : especiales[m.id] ? 'Ya la tenés' : '';
    btn = `<button type="button" class="open-btn" data-mega-usar="${m.id}" data-c="${c ? c.c : ''}"${motivo ? ' disabled' : ''}>${motivo || 'Mega evolucionar'}</button>`;
  }
  return `<div class="mega-fila"><span class="mega-gema"><img src="${m.icono || m.img}" alt="" loading="lazy"></span><span class="mega-txt"><b>${boton === 'comprar' ? 'Piedra de ' : ''}${m.name}</b><small>${estado}</small></span>${btn}</div>`;
}
function seccionMega(id){
  if(!megasVisibles()) return '';
  const ms = listaMegas().filter(m => m.base === id);
  if(!ms.length) return '';
  return `<div class="det-sec"><b>🔮 Mega evolución</b><span>Dura ${MEGA_HORAS} horas y gasta la megapiedra. Se consigue en la Tienda.</span></div>` + ms.map(m => filaMega(m)).join('');
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-mega-usar],[data-mega-comprar]');
  if(!b || b.disabled) return;
  const usar = b.dataset.megaUsar, id = Number(usar || b.dataset.megaComprar), m = ESPECIAL_POR_ID[id];
  if(!confirm(usar ? `¿Mega evolucionar a ${m.name}? Se gasta la megapiedra y dura ${MEGA_HORAS} horas.` : `¿Comprar la piedra de ${m.name} por ${MEGA_PRECIO} diamantes?`)) return;
  b.disabled = true;
  const volver = () => {
    if(!document.getElementById('advMochilaPanel').hidden) abrirMochila();
    else if(document.getElementById('detalleOverlay').classList.contains('show')) abrirDetalle(m.base);
    else renderTienda();
  };
  accionServidor(usar ? 'megaEvolucionar' : 'megaComprar', usar ? {id, c: b.dataset.c} : {id}).then(volver).catch(volver);
});
/* ---------- Mochila (29/11 Zeta): guarda los objetos del jugador. Cada objeto nuevo (piedras de mega evolución, etc.) es una sección más de MOCHILA ---------- */
const MOCHILA = [
  {titulo: '🎣 Cañas de pescar', ver: () => pescaVisible(), html: () => pescaMochilaHTML()},
  {titulo: '💠 Piedras de poder', html: () => {
    const total = Object.values(piedras).reduce((a, b) => a + b, 0);
    return `<p class="mochila-nota">Tenés <b>${total}</b>. Se usan desde la ficha de un Pokémon del mismo tipo con NV 100.</p><div class="mochila-grid">` +
      Object.keys(TYPE_LABEL).map(t => `<div class="mochila-item${piedras[t] > 0 ? '' : ' vacio'}">${iconoPiedra(t, 52)}<small>${TYPE_LABEL[t]}</small><b>×${piedras[t] || 0}</b></div>`).join('') + '</div>';
  }},
  {titulo: '🔮 Megapiedras', ver: () => megasVisibles(), html: () => {
    const mias = listaMegas().filter(m => (megapiedras[m.id] || 0) > 0 || (especiales[m.id] && especiales[m.id].temp));
    return mias.length ? mias.map(m => filaMega(m)).join('') : '<p class="mochila-nota">Todavía no tenés ninguna. Se compran en la Tienda.</p>';
  }}
];
function abrirMochila(){
  teclasApretadas.clear(); advEje = {x: 0, y: 0};
  document.getElementById('advMochilaCuerpo').innerHTML = MOCHILA.filter(s => !s.ver || s.ver()).map(s => `<h4>${s.titulo}</h4>${s.html()}`).join('');
  document.getElementById('advMochilaPanel').hidden = false;
}
document.getElementById('advMochilaBtn') && (document.getElementById('advMochilaBtn').onclick = abrirMochila);
document.getElementById('advMochilaCerrar') && (document.getElementById('advMochilaCerrar').onclick = () => { document.getElementById('advMochilaPanel').hidden = true; });
setInterval(() => { const b = document.getElementById('advMochilaBtn'); if(b) try{ b.hidden = !piedrasVisibles(); }catch(e){} }, 1500);
function especialesMios(){ return ESPECIALES.filter(e => especiales[e.id]); }
function renderEspeciales(){
  const box = document.getElementById('especialesBox');
  if(!box) return;
  const mias = especialesMios();
  box.hidden = !mias.length;
  /* misma figurita que las del álbum (.slot dentro de .grid), sólo marcada como especial */
  const estrella = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
  box.innerHTML = mias.length ? '<h3 class="esp-tit">Especiales</h3><div class="grid esp-grid" role="list" aria-label="Figuritas especiales">' + mias.map(e =>
    `<div class="slot got especial${e.aura ? ' aura-oscura' : ''}" role="listitem" data-esp="${e.id}" style="cursor:pointer" aria-label="${e.name}, figurita especial, fuerza ${especiales[e.id].f}. Se usa en la Arena. Tocá para entrenarla" title="${e.name} · nivel ${especiales[e.id].f}">` +
    `<div class="num">#${String(e.base).padStart(3,'0')}</div><div class="esp-tag">${estrella}</div>` +
    `<img src="${e.img}" alt="" loading="lazy"><div class="name">${e.name}</div>` +
    `<div class="typebar" style="background:${TYPE_COLORS[e.type]}"></div></div>`).join('') + '</div>' : '';
}
const imgVario = p => (SHINY_PROPIO[p.id] && SHINY_PROPIO[p.id].arte) || p.img.replace('/official-artwork/', '/official-artwork/shiny/');
/* jsDelivr bloquea algunas imágenes shiny (archivos grandes: 19 en total). Respaldo en cadena:
   1) el mismo archivo desde GitHub directo, 2) la versión normal. Se usa con onerror="respaldoShiny(this)". */
function respaldoShiny(el){
  const paso = Number(el.dataset.rs || 0);
  el.dataset.rs = paso + 1;
  if(!/^https?:/.test(el.src) || !el.src.includes('/shiny/')){ el.onerror = null; return; }
  if(paso === 0 && el.src.includes('cdn.jsdelivr.net')) el.src = el.src.replace('https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/');
  else if(paso <= 1){ el.src = el.src.replace('/shiny/', '/'); }
  else el.onerror = null;
}
const imgEj = (p, e) => e && e.s ? imgVario(p) : p.img;
const tieneShiny = id => !!(state[id].ej && state[id].ej.some(e => e && e.s));
function ejemplares(id){
  const s = state[id], n = s.got ? 1 + s.dup : 0;
  if(!Array.isArray(s.ej)) s.ej = [];
  s.ej = s.ej.filter(e => e && e.f >= 1 && e.f <= 100);
  while(s.ej.length < n) s.ej.push(nuevoEjemplar(undefined, id));
  if(s.ej.length > n){ const peso = e => e.f + (e.s ? 1000 : 0) + (e.pb ? 10000 : 0); s.ej.sort((a, b) => peso(b) - peso(a)); s.ej.length = n; }   // las shiny son las últimas en irse
  return s.ej;
}
function mejorEjemplar(id){
  if(ESPECIAL_POR_ID[id]) return especiales[id] ? {f:especiales[id].f, c:especiales[id].c, sd:especiales[id].sd, rr:especiales[id].rr, pb:especiales[id].pb, salvaje:especiales[id].salvaje, temp:especiales[id].temp} : null;
  return ejemplarQueJuega(ejemplares(id));
}
/* Entre las copias juega la ⭐ favorita (elegida en la Pokédex); si no hay, la más fuerte. */
function ejemplarQueJuega(lista){
  return lista.find(e => e && e.fav) || lista.reduce((m, e) => (!m || e.f > m.f || (e.f === m.f && e.s)) ? e : m, null);
}
function sincronizarEjemplares(){
  Object.keys(state).forEach(id => { if(state[id].got || state[id].ej) ejemplares(id); });
}
function nivelFuerza(f){
  return f >= 90 ? 'Excepcional' : f >= 70 ? 'Fuerte' : f >= 35 ? 'Normal' : 'Débil';
}
function claseFuerza(f){
  return f >= 90 ? 'f-top' : f >= 70 ? 'f-alta' : f >= 35 ? 'f-media' : 'f-baja';
}

function saveProgress(){
  sincronizarEjemplares();
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify({coins, state, bolas, comprasDia, legendariosDia, maestro,
      tomados: [...advTomados], especiales}));
  }catch(e){
    console.warn('No se pudo guardar el progreso', e);
  }
}

function loadProgress(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return;
    const data = JSON.parse(raw);
    if(typeof data.coins === 'number') coins = data.coins;
    if(data.state){
      Object.keys(state).forEach(id=>{
        if(data.state[id]) state[id] = data.state[id];
      });
    }
    if(data.bolas){
      Object.keys(bolas).forEach(k=>{
        if(typeof data.bolas[k] === 'number') bolas[k] = data.bolas[k];
      });
    }
    if(data.maestro) Object.keys(maestro).forEach(k => { if(typeof data.maestro[k] === 'number') maestro[k] = data.maestro[k]; });
    if(!data.maestro || data.maestro.rv !== 2) delete maestro.rv;   // un álbum de antes de la tabla de 14 rangos
    migrarRangosLocal();
    if(data.comprasDia && typeof data.comprasDia === 'object') comprasDia = data.comprasDia;
    if(data.legendariosDia && data.legendariosDia.dia) legendariosDia = data.legendariosDia;
    /* Los objetos del piso son de UNA sola vez. Sin esto, recargar la página
       los hacía reaparecer a todos y se podían juntar infinitas monedas y
       pokébolas -incluida la Master Ball-. */
    if(Array.isArray(data.tomados)) data.tomados.forEach(k => advTomados.add(k));
    if(data.especiales && typeof data.especiales === 'object')
      Object.keys(data.especiales).forEach(id => { const e = data.especiales[id];
        if(ESPECIAL_POR_ID[id] && e && e.f >= 1 && e.f <= 100) especiales[id] = e; });
  }catch(e){
    console.warn('No se pudo leer el progreso guardado', e);
  }
}

function resetProgress(){
  if(MODO_SERVIDOR) return abrirCuenta();   // con servidor el botón es "Mi cuenta"
  if(!confirm('¿Reiniciar el álbum? Perdés todas las figuritas y monedas guardadas.')) return;
  try{ localStorage.removeItem(STORAGE_KEY); }catch(e){}
  coins = 300;
  DATA.forEach(p => state[p.id] = {got:false, dup:0});
  Object.assign(bolas, BOLAS_INICIALES);
  Object.assign(maestro, {pts:0, ganadas:0, peleas:0, nivel:0, rv:2});
  especiales = {};
  comprasDia = {};
  legendariosDia = {dia: null, obtenidos: {}};
  advTomados.clear();
  renderGrid();
  updateProgress();
  updateCoins();
}

/* Contraste: devuelve un color de texto que se lea (>=4.5:1) sobre `fondo`,
   oscureciendo el color pedido hacia la tinta del juego. Los colores de tipo y
   de rareza se pensaron para fondo oscuro y sobre el panel claro no se leían. */
function _lum(hex){
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); })
    .reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
}
function _contraste(a, b){
  const [x, y] = [_lum(a), _lum(b)].sort((m, n) => n - m);
  return (x + .05) / (y + .05);
}
function colorLegible(hex, fondo){
  fondo = fondo || '#EAECF5';
  const tinta = [0x1B, 0x21, 0x40], base = parseInt(hex.slice(1), 16);
  const c = [(base >> 16) & 255, (base >> 8) & 255, base & 255];
  for(let t = 0; t <= 1.001; t += .05){
    const m = c.map((v, i) => Math.round(v + (tinta[i] - v) * t));
    const h = '#' + m.map(v => v.toString(16).padStart(2, '0')).join('');
    if(_contraste(h, fondo) >= 4.5) return h;
  }
  return '#1B2140';
}
/* Texto (blanco o tinta) que mejor se lee sobre un fondo de color. */
function textoSobre(hex){
  return _contraste('#FFFFFF', hex) >= _contraste('#14172A', hex) ? '#FFFFFF' : '#14172A';
}

/* Los filtros de la Pokédex son botones de verdad (teclado y lector de
   pantalla). Al repintarlos el foco se perdería: se marca cuál tenía el foco
   y se lo devuelve al chip nuevo con el mismo valor. */
function chipFiltro(grupo, valor, texto, activo, onClick){
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'chip' + (activo ? ' active' : '');
  chip.textContent = texto;
  chip.dataset.valor = valor;
  chip.setAttribute('aria-pressed', activo ? 'true' : 'false');
  chip.onclick = () => {
    const teniaFoco = document.activeElement === chip;
    onClick();
    if(teniaFoco){
      const nuevo = document.querySelector('#' + grupo + ' .chip[data-valor="' + valor + '"]');
      if(nuevo) nuevo.focus();
    }
  };
  return chip;
}

function renderRegionFilters(){
  const regions = eventoVistaActiva() ? ['all', 'kanto', 'johto'] : ['all', ...new Set(DATA.map(p=>p.region))];
  const box = document.getElementById('regionFilters');
  box.innerHTML = '';
  regions.forEach(r=>{
    const chip = chipFiltro('regionFilters', r, r==='all' ? 'Todas las regiones' : REGION_LABEL[r], r===currentRegion,
      () => { currentRegion = r; renderRegionFilters(); renderGrid(); });
    if(r===currentRegion){ chip.style.background = '#2A75BB'; chip.style.color='#fff'; }
    box.appendChild(chip);
  });
}

function renderEstadoFilters(){
  const box = document.getElementById('estadoFilters');
  box.innerHTML = '';
  [['all', 'Todas'], ['shiny', '✨ Shiny'], ['dup', 'Repetidas']].forEach(([v, t]) => {
    const chip = chipFiltro('estadoFilters', v, t, v === currentEstado,
      () => { currentEstado = v; renderEstadoFilters(); renderGrid(); });
    if(v === currentEstado){ chip.style.background = v === 'shiny' ? '#B88BFF' : '#F4C744'; chip.style.color = '#1b1530'; }
    box.appendChild(chip);
  });
}

function renderFilters(){
  const types = ['all', ...new Set(DATA.map(p=>p.type))];
  const box = document.getElementById('filters');
  box.innerHTML = '';
  types.forEach(t=>{
    const chip = chipFiltro('filters', t, t==='all' ? 'Todos los tipos' : TYPE_LABEL[t], t===currentFilter,
      () => { currentFilter = t; renderFilters(); renderGrid(); });
    if(t===currentFilter){
      const fondo = t==='all' ? '#F4C744' : TYPE_COLORS[t];
      chip.style.background = fondo;
      chip.style.color = textoSobre(fondo);
    }
    box.appendChild(chip);
  });
}

/* Durante un evento con soloRegion12, la Pokédex muestra una VISTA
   temporal: sólo Kanto+Johto, y "conseguida" significa conseguida DESPUÉS
   de que el dispositivo empezó a ver el evento (eventoBaseIds), no el
   historial real completo. state[] nunca se toca acá — es sólo lectura
   distinta para pintar la grilla; al terminar el evento vuelve a leerse
   tal cual. */
let currentBusqueda = '';
// Los filtros arrancan abiertos en pantallas anchas y plegados en el celular,
// para que las figuritas se vean sin bajar medio kilómetro.
(function(){
  const box = document.getElementById('filtrosBox');
  if(box && window.matchMedia('(min-width:720px)').matches) box.open = true;
})();
function normalizarBusqueda(t){
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}
(function(){
  let t = null;
  const inp = document.getElementById('buscarInput');
  if(!inp) return;
  inp.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => { currentBusqueda = inp.value; renderGrid(); }, 120);
  });
  inp.addEventListener('keydown', e => { if(e.key === 'Escape' && inp.value){ e.stopPropagation(); inp.value = ''; currentBusqueda = ''; renderGrid(); } });
})();

/* 24/11: cada acción del servidor (terminar una incursión, atrapar…) redibujaba las 1.025 figuritas aunque el álbum estuviera oculto (156 ms con el procesador de un celular lento, 4x): ahora se junta y se hace con calma, o enseguida si el Pokédex está abierto */
let gridSucio = false, gridT = 0;
function renderGridDiferido(){
  if(!AVENTURA_CENTRAL || document.getElementById('pokedexOverlay').classList.contains('show')){ renderGrid(); return; }
  gridSucio = true; clearTimeout(gridT);
  gridT = setTimeout(() => { if(gridSucio) (window.requestIdleCallback || (f => setTimeout(f, 0)))(() => { if(gridSucio) renderGrid(); }); }, 1500);
}
function renderGrid(){
  gridSucio = false;
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  const ev = eventoVistaActiva();
  const delEvento = ev ? eventoTiene(ev) : null;
  let lista = ev ? DATA.filter(p => IDS_KANTO_JOHTO.has(p.id)) : DATA;
  lista = lista.filter(p => (currentFilter==='all' || p.type===currentFilter) && (currentRegion==='all' || p.region===currentRegion));
  if(currentEstado === 'shiny') lista = lista.filter(p => state[p.id].got && tieneShiny(p.id));
  else if(currentEstado === 'dup') lista = lista.filter(p => state[p.id].got && state[p.id].dup > 0);
  /* Búsqueda: el NÚMERO sirve siempre, pero el NOMBRE sólo en las que ya
     tenés. Si no, buscar "Mewtwo" revelaría cuáles faltan y se pierde la
     gracia de descubrirlas. */
  const q = normalizarBusqueda(currentBusqueda);
  if(q){
    const num = q.replace(/^#/, '');
    lista = lista.filter(p => {
      const s = state[p.id];
      const gotV = ev ? delEvento(p.id) : s.got;
      return (/^\d+$/.test(num) && p.id === Number(num))
        || (gotV && normalizarBusqueda(p.name).includes(q));
    });
  }
  const activos = (currentFilter !== 'all' ? 1 : 0) + (currentRegion !== 'all' ? 1 : 0) + (currentEstado !== 'all' ? 1 : 0);
  const resumen = document.getElementById('filtrosResumen');
  if(resumen) resumen.textContent = activos ? 'Filtros · ' + activos + (activos === 1 ? ' activo' : ' activos') : 'Filtros';
  const estado = document.getElementById('buscarEstado');
  if(estado){
    estado.textContent = q
      ? (lista.length ? lista.length + (lista.length === 1 ? ' figurita' : ' figuritas')
                      : 'No hay figuritas que coincidan.')
      : '';
  }
  if(q && !lista.length){
    grid.innerHTML = '<div class="grid-vacio">No encontramos ninguna figurita con eso.<br>Buscá el nombre de una que ya tengas, o un número (ej: 25).</div>';
    return;
  }
  if(!lista.length && currentEstado !== 'all'){
    grid.innerHTML = '<div class="grid-vacio">' + (currentEstado === 'shiny' ? 'Todavía no tenés ninguna ✨ shiny con estos filtros.<br>Salen muy de vez en cuando al abrir sobres o atrapar.' : 'No tenés repetidas con estos filtros.') + '</div>';
    return;
  }
  lista.forEach(p=>{
    const s = state[p.id];
    const gotVista = ev ? delEvento(p.id) : s.got;
    const slot = document.createElement('div');
    slot.className = 'slot' + (gotVista ? ' got' : '');
    slot.setAttribute('role', 'listitem');
    const numero = '#' + String(p.id).padStart(3,'0');
    slot.setAttribute('aria-label', gotVista
      ? numero + ' ' + p.name + (s.dup > 0 ? ', repetida, tenés ' + (s.dup + 1) : '') + (tieneShiny(p.id) ? ', shiny' : '')
      : numero + ', todavía no la tenés');
    const numTag = `<div class="num">#${String(p.id).padStart(3,'0')}</div>`;
    const dupTag = s.dup>0 ? `<div class="dup">x${s.dup+1}</div>` : '';
    const bar = `<div class="typebar" style="background:${TYPE_COLORS[p.type]}"></div>`;
    if(gotVista){
      const vario = tieneShiny(p.id);
      slot.classList.toggle('vario', vario);
      slot.innerHTML = numTag + dupTag + (vario ? '<div class="vario-tag" title="Tenés una shiny">✨</div>' : '') +
        `<img src="${vario ? imgVario(p) : p.img}" alt="" loading="lazy"${vario ? ' onerror="respaldoShiny(this)"' : ''}><div class="name">${p.name}</div><div class="poder ${clasePoder(poderBase(p))[1]}" title="Poder base">💪 ${poderBase(p)}</div>` + bar;
      /* tocar la carta abre su ficha: copias con su fuerza, shiny, evolución */
      slot.tabIndex = 0;
      slot.classList.add('tocable');
      slot.onclick = () => abrirDetalle(p.id);
      slot.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); abrirDetalle(p.id); } };
    } else {
      slot.innerHTML = numTag + `<div class="ball-icon"></div>` + bar;
    }
    grid.appendChild(slot);
  });
}

/* ====================== CARTELES DE NOVEDADES ======================
   Salen en orden (29/11 Zeta: primero el nuevo, después el de invitar), cada uno sus propias `veces` por dispositivo, después de los
   carteles de nombre, personaje y PIN. Se cuenta cuando el jugador lo cierra. Pasada NOVEDADES_HASTA no salen más.
   Para una novedad nueva se agrega arriba de la lista (con su overlay y su id). */
const NOVEDADES_HASTA = '2026-12-31';
const NOVEDADES = [
  {id: '20261129p', veces: 3, overlay: 'novPiedrasOverlay', boton: 'novPiedrasCierraBtn', clave: 'album-novedades-piedras'},
  {id: '20261125a', veces: 10, overlay: 'novedadesOverlay', boton: 'novedadesCierraBtn', clave: 'album-novedades'}   // Invitá y ganá
];
function novedadesVistas(n){ try{ return localStorage.getItem(n.clave + '-id') === n.id ? (Number(localStorage.getItem(n.clave + '-veces')) || 0) : 0; }catch(e){ return 0; } }
function abrirNovedad(n){
  const o = document.getElementById(n.overlay);
  o.querySelector('.reveal-panel').scrollTop = 0;
  o.classList.add('show');
}
const novedadesPendientes = () => NOVEDADES.filter(n => novedadesVistas(n) < n.veces);
function mostrarNovedades(intentos){
  try{
    if(!novedadesPendientes().length) return;
    if(new Date().toISOString().slice(0, 10) > NOVEDADES_HASTA) return;
    /* las pruebas automáticas no los ven (taparían los botones), salvo que lo pidan */
    if(navigator.webdriver && !localStorage.getItem('album-novedades-test')) return;
  }catch(e){ return; }
  /* si hay otro cartel abierto (nombre, personaje, PIN, bienvenida...) espera a que se cierre */
  if(document.querySelector('.overlay.show, .special-overlay.show, .name-overlay.show')){
    if((intentos || 0) < 40) setTimeout(() => mostrarNovedades((intentos || 0) + 1), 1500);
    return;
  }
  abrirNovedad(novedadesPendientes()[0]);
}
NOVEDADES.forEach((n, i) => {
  document.getElementById(n.boton).onclick = () => {
    try{ const v = novedadesVistas(n) + 1; localStorage.setItem(n.clave + '-id', n.id); localStorage.setItem(n.clave + '-veces', String(v)); }catch(e){}
    document.getElementById(n.overlay).classList.remove('show');
    const sigue = NOVEDADES.slice(i + 1).find(m => novedadesVistas(m) < m.veces);   // el siguiente cartel sale enseguida
    if(sigue) abrirNovedad(sigue);
  };
});

/* ====================== FICHA DE UNA FIGURITA ====================== */
/* "Entrenar" una copia: subir la fuerza o cambiar sus ataques al azar (cuestan monedas, a propósito difícil). Los botones llaman al servidor. */
function seccionEntrenar(p, copias){
  const M = window.__arenaMovs;
  if(!M) return '';
  const ops = M.opcionesDeAtaque(p), esp = !!p.especial, x = esp ? ENTRENAR.especialX : 1, pAt = ENTRENAR.ataque * x, pTres = ENTRENAR.ataqueTres * x;
  const nomAlc = ['Corto', 'Medio', 'Largo'];
  return `<div class="det-sec"><b>Entrenar</b><span>Tenés 🪙 ${coins}</span></div>` + copias.map(e => {
    const movs = M.movsEjemplar(p, e), tope = e.f >= 100;
    return `<div class="ent-ej" data-id="${p.id}" data-c="${e.c}">
      <div class="ent-cab"><b>${e.s ? '✨ ' : ''}<i class="nv">NV</i> ${e.f}</b><small>N.º ${e.c}</small>
        <button class="open-btn sec ent-fz" ${tope || coins < precioSubirFuerza(e.f) * (e.salvaje ? 3 : 1) ? 'disabled' : ''}>${tope ? 'Nivel máximo' : 'Subir nivel · 🪙 ' + precioSubirFuerza(e.f) * (e.salvaje ? 3 : 1)}</button></div>
      ${mejorasHTML(p, e, copias)}
      <div class="ent-movs">${['corto', 'medio', 'largo'].map((alc, k) => { const m = movs[alc]; return `<div class="ent-mov"><span><small>${nomAlc[k]}</small> ${m ? m.n : '—'} <i style="color:${TYPE_COLORS[m ? m.tipo : 'normal']}">●</i></span>
        <button class="open-btn sec ent-at" data-k="${k}" ${ops[k] < 2 || coins < pAt ? 'disabled' : ''}>Cambiar · 🪙 ${pAt}</button></div>`; }).join('')}
        <button class="open-btn sec ent-tres" ${ops.some(n => n < 2) || coins < pTres ? 'disabled' : ''}>Cambiar los 3 · 🪙 ${pTres}</button></div>
      ${esp ? '<small>Si cambiás un ataque de una especial, pierde el ataque exclusivo de ese botón (y su golpe extra). Cuesta ×3.</small>' : ''}</div>`;
  }).join('');
}
/* Mejoras por repetidas (18/11, rediseño pedido por Zeta): la FUERZA sólo sube con monedas. Con copias repetidas de la MISMA especie (shiny sólo con shiny)
   se mejoran vida, daño, crítico y velocidad, pero cada ejemplar elige SÓLO 2 de las 4: las otras quedan bloqueadas. 5 niveles por característica,
   cada nivel cuesta 4, 6, 9, 13 y 19 copias. Los números de cada nivel los aplica la Arena (arena.js: estN/statsEj). */
const MEJORA_COSTO = [4, 6, 9, 13, 19], MEJORA_REINICIO = 50000;
const MEJORAS = [['vi', '❤️', 'Vida', '+4% por mejora'], ['da', '💥', 'Daño', '+4% por mejora'], ['cr', '🎯', 'Crítico', '+2% de probabilidad'], ['ve', '⚡', 'Velocidad', 'más veloz y esquiva con menos espera']];
const mejN = (e, k) => Math.max(0, Math.min(5, Math.floor(Number(e && e.est && e.est[k])) || 0));
function mejorasHTML(p, e, copias){
  if(p.especial) return '';
  const activos = MEJORAS.filter(m => mejN(e, m[0]) > 0), llenas = activos.length >= 2;
  const otras = copias.filter(x => x.c !== e.c && !!x.s === !!e.s);
  const s = fichaDe(p, e) || {}, tope = {cr: s.critRaw >= s.topeCrit - 1e-9, ve: s.velRaw >= s.topeVel - 1e-9};
  const filas = MEJORAS.map(([k, ico, nom, que]) => {
    const n = mejN(e, k), bloq = n === 0 && llenas, max = n >= 5, costo = MEJORA_COSTO[n];
    const etiqueta = bloq ? '🔒 Bloqueada' : max ? 'Al máximo' : tope[k] ? 'Tope alcanzado' : 'Mejorar · ' + costo + ' copias';
    return `<div class="mej-fila${bloq ? ' bloq' : ''}"><div class="mej-nom"><b>${ico} ${nom}</b><small>${que}</small></div><span class="mej-pips" aria-label="mejora ${n} de 5">${'▰'.repeat(n)}${'▱'.repeat(5 - n)}</span>
      <button class="open-btn sec ent-mej-go" data-stat="${k}" data-costo="${costo}" ${bloq || max || tope[k] ? 'data-fijo="1"' : ''} disabled>${etiqueta}</button></div>`;
  }).join('');
  const nota = `<small>🧩 <b>Especialidades ${activos.length}/2</b>: con repetidas elegís <b>2</b> de estas 4 y las otras quedan bloqueadas. El <i class="nv">NV</i> (nivel) sólo sube con monedas.</small>`;
  const minimo = Math.min(...MEJORAS.filter(m => !(mejN(e, m[0]) === 0 && llenas) && mejN(e, m[0]) < 5).map(m => MEJORA_COSTO[mejN(e, m[0])]).concat([99]));
  const lista = !otras.length ? `<small>Necesitás copias repetidas ${e.s ? '✨ shiny ' : ''}de este Pokémon para mejorarlo.</small>`
    : otras.length < minimo ? `<small>Próxima mejora: ${minimo} copias ${e.s ? '✨ shiny ' : ''}(tenés ${otras.length}).</small>`
    : `<small>Elegí las copias a gastar${e.s ? ' (✨ shiny)' : ''} y tocá la característica:</small><div class="ent-fus-lista">${otras.map(x => `<label class="ej-chip ${claseFuerza(x.f)}"><input type="checkbox" class="mej-ck" data-c="${x.c}" data-est="${MEJORAS.some(m => mejN(x, m[0]) > 0) ? 1 : 0}"> <i class="nv">NV</i> ${x.f}${MEJORAS.some(m => mejN(x, m[0]) > 0) ? ' 🧩' : ''}</label>`).join('')}</div>`;
  const reiniciar = activos.length ? `<button class="open-btn sec ent-mej-reset" ${coins < MEJORA_REINICIO ? 'disabled' : ''}>Cambiar de especialidad · 🪙 ${MEJORA_REINICIO.toLocaleString('es-AR')}</button><small>Borra las mejoras de este Pokémon (las copias gastadas no vuelven).</small>` : '';
  return `<div class="ent-fus mej">${nota}${filas}${lista}${reiniciar}</div>`;
}
function mejPrevia(box){
  const n = box.querySelectorAll('.mej-ck:checked').length;
  const cks = [...box.querySelectorAll('.mej-ck')], maxCosto = Math.max(...[...box.querySelectorAll('.ent-mej-go')].filter(b => !b.dataset.fijo).map(b => Number(b.dataset.costo)).concat([0]));
  cks.forEach(c => { c.disabled = !c.checked && n >= maxCosto; });
  box.querySelectorAll('.ent-mej-go').forEach(b => { b.disabled = !!b.dataset.fijo || n !== Number(b.dataset.costo); });
}
function mejorarServidor(id, serie, cs, stat){
  if(!puedeJugar('entrenar')) return;
  accionServidor('mejorarStat', {id, c: serie, cs, stat}).then(res => {
    if(!res.ok) return avisoServidor(res.motivo);
    const r = res.resultado, m = MEJORAS.find(x => x[0] === r.stat);
    avisoServidor('ok', m[1] + ' ' + m[2] + ' mejora ' + r.nivel + ' de 5 (' + r.usadas + ' copias usadas)');
    abrirDetalle(id);
  }).catch(() => {}).then(soltar('entrenar'));
}
function reiniciarMejorasServidor(id, serie){
  if(!puedeJugar('entrenar')) return;
  accionServidor('reiniciarMejoras', {id, c: serie}).then(res => {
    if(!res.ok) return avisoServidor(res.motivo);
    avisoServidor('ok', '🧩 Mejoras reiniciadas (−' + res.resultado.costo + ' monedas)');
    updateCoins(); abrirDetalle(id);
  }).catch(() => {}).then(soltar('entrenar'));
}
document.getElementById('detalleBody').addEventListener('change', ev => { const ck = ev.target.closest('input.mej-ck'); if(ck) mejPrevia(ck.closest('.ent-ej')); });
document.getElementById('detalleBody').addEventListener('click', ev => {
  const fb = ev.target.closest('button.ej-fav');
  if(fb){ favoritoServidor(Number(fb.dataset.id), fb.dataset.c); return; }
  const b = ev.target.closest('button'); const box = b && b.closest('.ent-ej'); if(!box || b.disabled) return;
  const id = Number(box.dataset.id), c = box.dataset.c;
  const p = DATA.find(x => x.id === id) || ESPECIAL_POR_ID[id], nom = p ? p.name : 'esta figurita';
  if(b.classList.contains('ent-mej-go')){
    const marc = [...box.querySelectorAll('.mej-ck:checked')], cs = marc.map(ck => ck.dataset.c), conMejoras = marc.some(ck => ck.dataset.est === '1');
    const m = MEJORAS.find(x => x[0] === b.dataset.stat);
    if(cs.length && confirm('¿Gastar ' + cs.length + ' copias de ' + nom + ' para mejorar ' + m[2].toLowerCase() + ' de la N.º ' + c + '? Quedan elegidas tus 2 especialidades (las otras se bloquean).' + (conMejoras ? ' ⚠️ Alguna de las copias elegidas tiene mejoras y las pierde.' : '') + ' No se puede volver atrás.')) mejorarServidor(id, c, cs, b.dataset.stat);
    return;
  }
  if(b.classList.contains('ent-mej-reset')){
    if(confirm('¿Cambiar de especialidad? Se borran las mejoras de ' + nom + ' N.º ' + c + ' y cuesta ' + MEJORA_REINICIO.toLocaleString('es-AR') + ' monedas. Las copias gastadas no vuelven.')) reiniciarMejorasServidor(id, c);
    return;
  }
  if(b.classList.contains('ent-fz')){ if(confirm('¿Subir el nivel de ' + nom + ' N.º ' + c + '? Suma entre 1 y 3 y se cobra el precio.')) subirFuerzaServidor(id, c); }
  else if(b.classList.contains('ent-at')){ if(confirm('¿Cambiar este ataque por otro al azar? Se cobra el precio y no se puede volver atrás.')) cambiarAtaquesServidor(id, c, [Number(b.dataset.k)]); }
  else if(b.classList.contains('ent-tres')){ if(confirm('¿Cambiar los 3 ataques por otros al azar? Se cobra el precio y no se puede volver atrás.')) cambiarAtaquesServidor(id, c, [0, 1, 2]); }
});

function abrirDetalleEspecial(id){
  const p = ESPECIAL_POR_ID[id], e = especiales[id];
  if(!p || !e) return;
  document.getElementById('detalleTit').textContent = p.name;
  document.getElementById('detalleBody').innerHTML = `
    <div class="det-arte"><img src="${p.img}" alt="${p.name}"></div>
    ${e.temp ? `<div class="det-sec"><b>🔮 Mega evolución activa</b><span>Quedan ${megaTiempo(e.temp)}. Después vuelve a su forma normal.</span></div>` : ''}
    <div class="det-datos">${tiposDe(p).map(t => `<span class="det-pill" style="background:${TYPE_COLORS[t]};color:${textoSobre(TYPE_COLORS[t])}">${TYPE_LABEL[t]}</span>`).join(' ')}<span class="det-pill">⭐ Especial</span></div>
    ${MODO_SERVIDOR ? seccionEntrenar(p, [e]) : '<div class="det-sec"><b>Entrenar</b><span>Entrá con tu cuenta para entrenarla</span></div>'}
    <div class="det-sec"><b>Ficha</b></div>${fichaHTML(p, e, true)}${seccionPiedras(p, [e])}`;
  const ov = document.getElementById('detalleOverlay');
  ov.querySelector('.reveal-panel').scrollTop = 0;
  ov.classList.add('show');
  document.getElementById('detalleCloseBtn').focus({preventScroll:true});
}
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-esp]'); if(t) abrirDetalleEspecial(Number(t.dataset.esp)); });
function abrirDetalle(id){
  if(ESPECIAL_POR_ID[id]) return abrirDetalleEspecial(id);
  const p = DATA.find(x => x.id === id);
  if(!p || !state[id].got) return;
  const copias = ejemplares(id).slice().sort((a, b) => (b.f + (b.s ? 1000 : 0)) - (a.f + (a.s ? 1000 : 0)));
  const vario = copias.some(e => e.s);
  const mejor = ejemplarQueJuega(copias);
  const num = '#' + String(id).padStart(3, '0');
  const nombreDe = i => (DATA.find(x => x.id === i) || {}).name || '';
  const viene = Object.keys(EVOLUCIONES).filter(o => EVOLUCIONES[o].includes(id)).map(Number);
  const va = destinosEvolucion(id);
  const dup = state[id].dup;
  document.getElementById('detalleTit').textContent = num + ' ' + p.name;
  document.getElementById('detalleBody').innerHTML = `
    <div class="det-arte ${vario ? 'vario' : ''}"><img src="${vario ? imgVario(p) : p.img}" alt="${p.name}"${vario ? ' onerror="respaldoShiny(this)"' : ''}></div>
    <div class="det-datos">
      ${tiposDe(p).map(t => `<span class="det-pill" style="background:${TYPE_COLORS[t]};color:${textoSobre(TYPE_COLORS[t])}">${TYPE_LABEL[t]}</span>`).join(' ')}
      <span class="det-pill">${REGION_LABEL[p.region]}</span>${SOLO_INCURSION.has(p.id) ? '<span class="det-pill" style="background:#B3212C;color:#fff" title="Sólo se consigue venciéndolo en la incursión de su guarida">⚔️ Sólo en incursión</span>' : ''}${[658, 350, 230, 321, 490, 130, 131, 656, 657, 349, 116, 117, 320, 129].includes(p.id) ? '<span class="det-pill" style="background:#1B6FC4;color:#fff" title="Sólo se consigue pescando en la Bahía de Pesca">🎣 Sólo en la Bahía</span>' : ''}
      <span class="det-pill">${p.rarity}</span>
      ${vario ? '<span class="det-pill det-shiny">✨ Shiny</span>' : ''}
    </div>
    ${poderHTML(p, mejor || copias[0])}
    ${seccionMega(id)}
    <div class="det-sec"><b>Ficha${copias.length > 1 ? ' (tu mejor copia)' : ''}</b></div>
    ${fichaHTML(p, mejor || copias[0], true)}
    <div class="det-sec"><b>Tus copias</b><span>Tenés ${copias.length}${dup > 0 ? ' (' + dup + ' repetida' + (dup === 1 ? '' : 's') + ')' : ' · sin repetidas'}</span></div>
    <div class="ej-lista det-copias" role="list" aria-label="Copias de ${p.name}">${copias.map(e =>
      `<div class="ej-chip ${claseFuerza(e.f)}" role="listitem" title="${nivelFuerza(e.f)}"><b>${e.s ? '✨ ' : ''}<i class="nv">NV</i> ${e.f}</b>${(s => s ? `<small>❤️ ${s.vida} · 💥 ${s.crit}%</small>` : '')(fichaDe(p, e))}<small>N.º ${e.c}${e.s ? ' · shiny' : ''}${e === mejor ? ' · ⭐ Arena' : ''}</small>${MODO_SERVIDOR && copias.length > 1 ? `<button class="open-btn sec ej-fav" data-id="${p.id}" data-c="${e.c}">${e.fav ? '⭐ Favorita (quitar)' : '☆ Usar ésta'}</button>` : ''}</div>`).join('')}</div>
    ${MODO_SERVIDOR ? seccionEntrenar(p, copias) : ''}
    ${seccionPiedras(p, copias)}
    <div class="det-sec"><b>Evolución</b></div>
    <div class="det-evo">
      ${viene.length ? `<div>Viene de: ${viene.map(nombreDe).join(', ')}</div>` : ''}
      ${va.length ? va.map(d => `<div>→ <b>${d.name}</b> · cuesta ${costoEvolucion(d.id)} repetidas${dup >= costoEvolucion(d.id) ? ' <span class="det-ok">¡Ya podés!</span>' : ' (te faltan ' + (costoEvolucion(d.id) - dup) + ')'}</div>`).join('') : '<div>No evoluciona.</div>'}
    </div>
    ${va.length ? '<button class="open-btn sec" id="detalleEvolBtn" style="margin-top:10px;">Ir a Evolucionar</button>' : ''}
    ${puedeCompanero(id) ? `<button class="open-btn sec" id="detalleCompBtn" data-id="${id}" style="margin-top:10px;">${companeroTextoBoton(id)}</button>` : ''}`;
  const cb = document.getElementById('detalleCompBtn');
  if(cb) cb.onclick = () => { if(!companeroHabs[id]) companeroHabilitar(id); else companeroElegir(companero === id ? null : id); };
  const eb = document.getElementById('detalleEvolBtn');
  if(eb) eb.onclick = () => { cerrarDetalle(); document.getElementById('pokedexCloseBtn').click(); abrirEvolucion(); };
  const ov = document.getElementById('detalleOverlay');
  ov.querySelector('.reveal-panel').scrollTop = 0;
  ov.classList.add('show');
  document.getElementById('detalleCloseBtn').focus({preventScroll:true});
}
function cerrarDetalle(){ document.getElementById('detalleOverlay').classList.remove('show'); }
document.getElementById('detalleCloseBtn').onclick = cerrarDetalle;
document.getElementById('detalleAtrasBtn').onclick = cerrarDetalle;

function updateProgress(){
  renderEspeciales();
  const ev = eventoVistaActiva();
  let got, total;
  if(ev){
    const delEvento = eventoTiene(ev);
    const listaEvento = DATA.filter(p => IDS_KANTO_JOHTO.has(p.id));
    got = listaEvento.filter(p => delEvento(p.id)).length;
    total = listaEvento.length;
  } else {
    got = Object.values(state).filter(s=>s.got).length;
    total = DATA.length;
  }
  const pct = Math.round((got/total)*100);
  document.getElementById('progressText').textContent = `${got} / ${total} figuritas`;
  document.getElementById('progressPct').textContent = `${pct}%`;
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('pokedexLaunchProgress').textContent = `${got} / ${total} figuritas · ${pct}%`;
  document.getElementById('pokedexLaunchFill').style.width = pct + '%';
  updateBarras();
}

/* En la portada, bajo la Arena: tu rango de Maestro y cuánto falta para el próximo */
function pintarMaestroResumen(){
  const el = document.getElementById('maestroResumen');
  if(!el) return;
  const n = rangoPropio(), sig = RANGOS_MAESTRO[n + 1];
  el.innerHTML = '<b>' + RANGOS_MAESTRO[n].nombre + '</b> · ' + maestro.pts + ' pts' +
    (sig ? ' · ' + (sig.pts - maestro.pts) + ' para ' + sig.nombre : '');
}

function updateCoins(){
  pintarMaestroResumen();
  document.getElementById('coinAmount').textContent = coins;
  document.getElementById('openBtn').disabled = coins < PACK_COST;
  advSyncHud();
  updateBarras();
}

/* Durante un evento con soloRegion12, el sobre sólo puede dar Kanto/Johto
   (ver eventoVistaActiva() más abajo) — fuera de un evento así, es DATA
   completo como siempre. */
function poolSobre(){
  const ev = eventoVistaActiva();
  return ev ? DATA_LIBRE.filter(p => IDS_KANTO_JOHTO.has(p.id)) : DATA_LIBRE;
}

function weightedPick(){
  const pool = poolSobre();
  const total = pool.reduce((a,p)=>a+p.weight,0);
  let r = Math.random()*total;
  for(const p of pool){
    if(r < p.weight) return p;
    r -= p.weight;
  }
  return pool[pool.length-1];
}

/* La carta dorada sale por rareza. Antes había una lista suelta de ids
   "especiales" (Pikachu, Charizard, Gengar...); ahora todos esos son Épicos,
   así que la lista quedó de más y se borró: una sola fuente de verdad. */
function isSpecial(p){ return p.rarity === 'Legendario' || p.rarity === 'Épico'; }

function openPack(){
  if(MODO_SERVIDOR) return openPackServidor();
  if(coins < PACK_COST) return;
  coins -= PACK_COST;
  updateCoins();
  const pulls = [];
  for(let i=0;i<PACK_SIZE;i++){
    const p = weightedPick();
    const s = state[p.id];
    const isNew = !s.got;
    if(isNew){ s.got = true; } else { s.dup += 1; }
    pulls.push({p, isNew});
  }
  renderGrid();
  updateProgress();
  saveProgress();
  enviarPuntaje();

  const specials = pulls.filter(pull => isSpecial(pull.p));
  if(specials.length > 0){
    playSpecialSequence(specials, 0, () => showReveal(pulls));
  } else {
    showReveal(pulls);
  }
}

function playSpecialSequence(specials, index, onDone){
  if(index >= specials.length){ onDone(); return; }
  const pull = specials[index];
  const p = pull.p;
  const card = document.getElementById('specialCardWrap');
  card.style.animation = 'none';
  void card.offsetWidth;
  card.style.animation = '';

  document.getElementById('specialBanner').textContent =
    p.rarity === 'Legendario' ? '¡Figura legendaria!' :
    p.rarity === 'Épico'      ? '¡Figura épica!' : '¡Figura especial!';
  document.getElementById('specialImg').src = p.img;
  document.getElementById('specialName').textContent = p.name;
  document.getElementById('specialTag').textContent = `${pull.isNew ? '¡Nueva!' : 'Repetida'} · Tipo ${TYPE_LABEL[p.type]}`;
  { const l = ejemplares(p.id), ej = l[l.length - 1]; document.getElementById('specialFicha').innerHTML = ej ? fichaHTML(p, ej, true) : ''; }
  document.getElementById('specialCardWrap').style.background = `linear-gradient(160deg, ${TYPE_COLORS[p.type]}33, #12172B)`;

  document.getElementById('specialOverlay').classList.add('show');

  document.getElementById('specialContinueBtn').onclick = () => {
    if(index + 1 < specials.length){
      playSpecialSequence(specials, index + 1, onDone);
    } else {
      document.getElementById('specialOverlay').classList.remove('show');
      onDone();
    }
  };
}

/* 26/11 Zeta: PODER BASE = lo fuerte que es la especie (suma de sus características). No cambia nunca; entre dos Pokémon del mismo nivel, el de más poder aguanta más y pega más. */
const poderBase = p => p.bst || BST[p.id - 1] || 300;
const clasePoder = n => n >= 600 ? ['Tremendo', 'p5'] : n >= 520 ? ['Muy alto', 'p4'] : n >= 440 ? ['Alto', 'p3'] : n >= 340 ? ['Medio', 'p2'] : ['Bajo', 'p1'];
function poderHTML(p, ej){
  const base = poderBase(p), extra = Math.max(0, Math.min(PIEDRA_PASOS.length, (ej && ej.pb) || 0)) * 10;   // 29/11 Zeta: las piedras de la copia se suman acá arriba
  const n = base + extra, [txt, cl] = clasePoder(n), max = 720;   // tope de las comunes: Arceus (las especiales tienen 780 y llenan la barra)
  return `<div class="poder-caja ${cl}"><div class="poder-tit"><span>💪 Poder base</span><b>${n}</b>${extra ? `<span style="font-size:13px">${base} +${extra} 💠</span>` : ''}<em>${txt}</em></div>
    <div class="poder-barra" role="img" aria-label="Poder base ${n}, tope ${max}"><i style="width:${Math.min(100, Math.round(n / max * 100))}%"></i></div>
    <small><b>Poder base:</b> lo fuerte que es este Pokémon; ${piedrasVisibles() ? 'sólo sube con Piedras de poder' : 'no cambia nunca'} (el tope de base es 720, Arceus; las especiales tienen 780). <b><i class="nv">NV</i> (nivel):</b> lo entrenada que está tu copia (hasta 100). Con el mismo nivel, el de más poder base tiene más vida y pega más fuerte.</small></div>`;
}
/* 18/11 Zeta: ficha completa (fuerza, vida, golpe, crítico, velocidad, ataques) para la Pokédex y el cuadro al atrapar */
function fichaDe(p, ej){
  try{ const A = window.__arenaMovs; return A && A.fichaStats ? A.fichaStats(p, ej) : null; }catch(e){ return null; }
}
function fichaHTML(p, ej, conAtaques){
  const s = fichaDe(p, ej); if(!s) return '';
  return `<div class="ficha-stats"><span><i class="nv">NV</i> <b>${s.f}</b></span><span class="ficha-poder">💪 Poder base <b>${s.poder}</b></span><span>❤️ Vida <b>${s.vida}</b></span><span>⚔️ Golpe <b>${s.golpe}%</b></span><span>💥 Crítico <b>${s.crit}%</b> ×${s.critMult.toFixed(1)}</span><span>⚡ Veloc. <b>${s.velTxt}</b></span></div>` +
    (conAtaques && s.movs.length ? `<div class="ficha-movs">${s.movs.join(' · ')}</div>` : '');
}
function fichaLinea(p, f){
  const s = fichaDe(p, {f}); return s ? `<br><small>💪 Poder ${s.poder} · <i class="nv">NV</i> ${s.f} · ❤️ Vida ${s.vida} · ⚔️ Golpe ${s.golpe}% · 💥 Crítico ${s.crit}% ×${s.critMult.toFixed(1)} · ⚡ ${s.velTxt}</small>` : '';
}
function showReveal(pulls, titulo){
  document.getElementById('revealTitle').textContent = titulo || 'Abriste un sobre';
  const box = document.getElementById('revealCards');
  box.innerHTML = '';
  const vistos = {};
  pulls.forEach((pull,i)=>{
    /* el ejemplar recién sacado es el último de la lista (si salió dos veces, el anteúltimo, etc.) */
    const l = ejemplares(pull.p.id), k = vistos[pull.p.id] = (vistos[pull.p.id] || 0) + 1;
    const ej = l[l.length - k] || l[l.length - 1];
    const card = document.createElement('div');
    card.className = 'reveal-card';
    card.style.animationDelay = (i*0.12)+'s';
    card.style.borderLeft = `3px solid ${TYPE_COLORS[pull.p.type]}`;
    if(ej && ej.s) card.classList.add('vario');
    card.innerHTML = `<img src="${imgEj(pull.p, ej)}" alt="${pull.p.name}"${ej && ej.s ? ' onerror="respaldoShiny(this)"' : ''}>
      <div class="rname">${pull.p.name}</div>
      <div class="tag ${pull.isNew?'new':'dup'}">${pull.isNew?'¡Nueva!':'Repetida'}</div>
      ${ej && ej.s ? '<div class="rvario">✨ ¡Shiny!</div>' : ''}
      ${ej ? `<div class="rfuerza ${claseFuerza(ej.f)}" title="${nivelFuerza(ej.f)}"><i class="nv">NV</i> ${ej.f}</div>` + fichaHTML(pull.p, ej, true) : ''}`;
    box.appendChild(card);
  });
  /* 15/11 Zeta: botón para seguir sin cerrar y volver a entrar: "Abrir otro sobre" (sobres) o "Canjear otra vez" (canje de repetidas) */
  const seg = document.getElementById('revealSeguirBtn');
  if(seg){
    const esSobre = !titulo, esCanje = !!titulo && /^Canjeaste 3 repetidas/.test(titulo);
    seg.style.display = (esSobre || esCanje) ? '' : 'none';
    if(esSobre){ seg.textContent = 'Abrir otro sobre'; seg.disabled = coins < PACK_COST; seg.onclick = () => { document.getElementById('overlay').classList.remove('show'); openPack(); }; }
    else if(esCanje){ seg.textContent = 'Canjear otra vez'; seg.disabled = repetidasTotales() < CANJE_COSTO; seg.onclick = () => { document.getElementById('overlay').classList.remove('show'); canjearRepetidas(); }; }
  }
  document.getElementById('overlay').classList.add('show');
}

/* Carta de una figurita especial regalada (mismo cartel que el sobre). Al cerrarla sigue 'despues'. */
function mostrarEspeciales(pulls, despues){
  document.getElementById('revealTitle').textContent = '¡Figurita especial!';
  const box = document.getElementById('revealCards');
  box.innerHTML = pulls.map(pull => `<div class="reveal-card vario" style="border-left:3px solid ${TYPE_COLORS[pull.p.type]}">
      <img src="${pull.p.img}" alt="${pull.p.name}"><div class="rname">${pull.p.name}</div>
      <div class="tag new">⭐ Edición especial</div>
      <div class="rfuerza ${claseFuerza(especiales[pull.p.id].f)}"><i class="nv">NV</i> ${especiales[pull.p.id].f}</div>${fichaHTML(pull.p, especiales[pull.p.id], true)}</div>`).join('');
  const ov = document.getElementById('overlay');
  ov.classList.add('show');
  if(despues){
    const obs = new MutationObserver(() => { if(!ov.classList.contains('show')){ obs.disconnect(); despues(); } });
    obs.observe(ov, {attributes:true, attributeFilter:['class']});
  }
}

/* ====================== CANJE DE REPETIDAS ====================== */
const CANJE_COSTO = 3;
/* Al canjear, esta es la chance de que salga una figurita que NO tenés; si no, sale una cualquiera (puede ser repetida).
   Antes era 1 (siempre una nueva): Zeta lo bajó a 0,4 el 28/10. */
const CANJE_PROB_NUEVA = .4;
const tituloCanje = nueva => nueva ? 'Canjeaste 3 repetidas: ¡una nueva!' : 'Canjeaste 3 repetidas: te tocó una que ya tenías';

function repetidasTotales(){
  return Object.values(state).reduce((a,s) => a + (s.dup || 0), 0);
}

function faltantes(){
  const ev = eventoVistaActiva();
  if(ev){
    const soloKJ = DATA.filter(p => IDS_KANTO_JOHTO.has(p.id) && !state[p.id].got);
    if(soloKJ.length) return soloKJ;
  }
  return DATA.filter(p => !state[p.id].got);
}

/* Igual que weightedPick pero dentro de una lista: el canje no puede ser
   la vía fácil para conseguir legendarias, sigue mandando la rareza. */
function elegirPesado(lista){
  const total = lista.reduce((a,p) => a + p.weight, 0);
  let r = Math.random() * total;
  for(const p of lista){
    if(r < p.weight) return p;
    r -= p.weight;
  }
  return lista[lista.length - 1];
}

function canjearRepetidas(){
  if(MODO_SERVIDOR) return canjearRepetidasServidor();
  const falta = faltantes();
  if(repetidasTotales() < CANJE_COSTO || falta.length === 0) return;

  // se descuentan primero de las que más repetidas tenés
  let restan = CANJE_COSTO;
  const ordenadas = Object.keys(state)
    .filter(id => state[id].dup > 0)
    .sort((a,b) => state[b].dup - state[a].dup);
  for(const id of ordenadas){
    while(state[id].dup > 0 && restan > 0){ state[id].dup--; restan--; }
    if(restan === 0) break;
  }

  const ev = eventoVistaActiva();
  const pool = ev ? DATA_LIBRE.filter(p => IDS_KANTO_JOHTO.has(p.id)) : DATA_LIBRE;
  const sale = Math.random() < CANJE_PROB_NUEVA ? elegirPesado(falta) : elegirPesado(pool);
  const eraNueva = !state[sale.id].got;
  if(eraNueva) state[sale.id].got = true; else state[sale.id].dup++;
  const pull = {p:sale, isNew:eraNueva};

  renderGrid();
  updateProgress();
  saveProgress();
  enviarPuntaje();

  if(isSpecial(sale)){
    playSpecialSequence([pull], 0, () => showReveal([pull], tituloCanje(eraNueva)));
  } else {
    showReveal([pull], tituloCanje(eraNueva));
  }
}

/* ====================== EVOLUCIONAR ======================
   Tabla en evoluciones.js. Se elige un ejemplar de un Pokémon con repetidas: ese ejemplar pasa a
   ser su evolución (mismo número de fuerza y shiny) y se gastan otras copias hasta completar el costo,
   que depende de la rareza de lo que se consigue. Siempre queda 1 del original en el álbum. */
const costoEvolucion = destId => COSTO_EVOLUCION[DATA.find(p => p.id === destId).rarity];
const POR_ID_EVO = {};   // id → Pokémon (antes se buscaba recorriendo DATA en cada llamada)
function destinosEvolucion(id){
  const ev = eventoVistaActiva();
  if(!POR_ID_EVO[1]) DATA.forEach(p => POR_ID_EVO[p.id] = p);
  return (EVOLUCIONES[id] || []).map(d => POR_ID_EVO[d])
    .filter(d => d && !(ev && !IDS_KANTO_JOHTO.has(d.id)));
}
/* Pokémon que se podrían evolucionar ya mismo (alcanzan las repetidas para al menos una rama) */
function evolucionablesYa(){
  return DATA.filter(p => state[p.id].got && destinosEvolucion(p.id).some(d => state[p.id].dup >= costoEvolucion(d.id)));
}
function evolucionarLocal(id, destId, serie){
  const dest = DATA.find(p => p.id === destId), costo = costoEvolucion(destId);
  if(!destinosEvolucion(id).some(d => d.id === destId) || state[id].dup < costo) return null;
  const l = ejemplares(id), i = l.findIndex(e => e.c === serie);
  if(i < 0) return null;
  const elegido = l[i];
  l.splice(i, 1);
  const resto = l.map((e, k) => k).sort((x, y) => (l[x].f + (l[x].s ? 1000 : 0)) - (l[y].f + (l[y].s ? 1000 : 0))).slice(0, costo - 1);
  resto.sort((x, y) => y - x).forEach(k => l.splice(k, 1));
  state[id].dup -= costo;
  ejemplares(destId);   // completa lo que ya tenía antes de sumar éste
  const nueva = !state[destId].got;
  if(nueva) state[destId].got = true; else state[destId].dup++;
  state[destId].ej.push(nuevoEjemplar(codigoFuerza(elegido)));
  renderGrid(); updateProgress(); saveProgress(); enviarPuntaje();
  return {p: dest, isNew: nueva};
}
function evolucionar(id, destId, serie){
  if(MODO_SERVIDOR) return evolucionarServidor(id, destId, serie);
  const ej = Object.assign({}, ejemplares(id).find(e => e.c === serie) || {});
  const pull = evolucionarLocal(id, destId, serie);
  if(!pull) return;
  escenaEvolucion(id, pull, ej);   // la lista de Evolucionar se rehace al cerrar la escena (antes se rehacía antes y la escena tardaba en arrancar)
}

/* ====================== ESCENA DE EVOLUCIÓN (14/11) ======================
   Pantalla completa del color del tipo: el Pokémon se vuelve silueta blanca, alterna con su forma nueva cada vez más rápido,
   estallido de luz a los 5 s (justo con el golpe de la música audio/evolucion.mp3) y aparece la forma nueva con rayos y confeti.
   Conserva fuerza y shiny (lo decide el servidor); se puede saltar. */
const esc_ = t => String(t).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
let evoTimers = [];
const evoEspera = (ms, fn) => evoTimers.push(setTimeout(fn, ms));
function evoLimpiar(){ evoTimers.forEach(clearTimeout); evoTimers = []; }
function evoImg(p, shiny){ return shiny ? imgVario(p) : p.img; }
function evoCargar(img, src){
  return new Promise(res => { const t = setTimeout(res, 1200); img.onload = img.onerror = () => { clearTimeout(t); res(); }; img.src = src; if(img.complete && img.naturalWidth) { clearTimeout(t); res(); } });
}
function evoAnillo(){ const a = document.getElementById('evoAnillos'), i = document.createElement('i'); a.appendChild(i); setTimeout(() => i.remove(), 1200); }
function evoChispas(n, confeti, colores){
  const c = document.getElementById('evoChispas');
  for(let k = 0; k < n; k++){
    const i = document.createElement('i');
    if(confeti){ i.className = 'confeti'; i.style.background = colores[k % colores.length]; }
    i.style.left = (Math.random() * 100) + '%';
    i.style.animationDelay = (Math.random() * (confeti ? .6 : 1.8)) + 's';
    c.appendChild(i); setTimeout(() => i.remove(), 4200);
  }
}
const evoVibrar = patron => { try{ if(navigator.vibrate) navigator.vibrate(patron); }catch(e){} };
async function escenaEvolucion(desdeId, pull, ej){
  const esc = document.getElementById('evoEscena');
  const desde = DATA.find(p => p.id === desdeId), hacia = pull.p, shiny = !!(ej && ej.s);
  const color = TYPE_COLORS[hacia.type] || '#7AC74C';
  evoLimpiar();
  esc.className = 'evo-escena' + (shiny ? ' shiny' : '') + (hacia.rarity === 'Épico' || hacia.rarity === 'Legendario' || shiny ? ' dorada' : '');
  esc.style.setProperty('--evo-c', color);
  document.getElementById('evoAnillos').innerHTML = ''; document.getElementById('evoChispas').innerHTML = '';
  document.getElementById('evoFicha').hidden = true;
  const tx = document.getElementById('evoTexto');
  tx.innerHTML = '¿Eh…? ¡Tu ' + esc_(desde.name) + ' está evolucionando!';
  const dImg = document.getElementById('evoDesde'), hImg = document.getElementById('evoHacia');
  dImg.alt = desde.name; hImg.alt = hacia.name;
  esc.classList.add('show'); esc.setAttribute('aria-hidden', 'false');
  if(window.Musica && Musica.precargar) Musica.precargar('evolucion');
  await Promise.all([evoCargar(dImg, evoImg(desde, shiny)), evoCargar(hImg, evoImg(hacia, shiny))]);
  if(!esc.classList.contains('show')) return;
  if(window.Musica) Musica.sonar('evolucion');   // el golpe de la música cae a los 5,0 s
  evoChispas(22, false);
  const reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  evoEspera(1000, () => { esc.classList.add('blanco'); evoAnillo(); });
  /* alterna forma vieja / nueva cada vez más rápido (de 560 ms a 70 ms) */
  let t = 1250, d = 560, n = 0;
  while(t < 4850 && !reducido){ const k = n++; evoEspera(t, () => { esc.classList.toggle('cambia', k % 2 === 0); if(k % 3 === 0) evoAnillo(); }); t += d; d = Math.max(70, d * .8); }
  [1500, 2600, 3500, 4100, 4500, 4800].forEach(ms => evoEspera(ms, () => evoVibrar(25)));
  evoEspera(4300, () => { evoAnillo(); evoChispas(18, false); });
  evoEspera(5000, () => evoRevelar(desde, hacia, ej, pull.isNew, color, shiny));
  esc._final = () => evoRevelar(desde, hacia, ej, pull.isNew, color, shiny, true);
}
function evoRevelar(desde, hacia, ej, nueva, color, shiny, salteado){
  const esc = document.getElementById('evoEscena');
  if(esc.classList.contains('revelado')) return;
  evoLimpiar();
  esc.classList.remove('blanco'); esc.classList.add('cambia', 'revelado');
  if(!salteado){ const f = document.getElementById('evoFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); evoVibrar([90, 40, 160]); }
  evoChispas(46, true, [color, '#ffffff', '#FFD35A', color]);
  document.getElementById('evoTexto').innerHTML = '¡Felicitaciones! Tu ' + esc_(desde.name) + ' evolucionó a ' + esc_(hacia.name) +
    (nueva ? '<small>⭐ ¡Nueva en tu Pokédex!</small>' : '');
  evoEspera(salteado ? 50 : 1100, () => {
    document.getElementById('evoFichaNombre').textContent = (shiny ? '✨ ' : '') + hacia.name + (shiny ? ' shiny' : '');
    const datos = [TYPE_LABEL[hacia.type] || hacia.type, hacia.rarity];
    if(ej && ej.f) datos.unshift('Nivel ' + ej.f + ' · se mantuvo');
    document.getElementById('evoFichaDatos').textContent = datos.join(' · ');
    document.getElementById('evoFicha').hidden = false;
    esc._compartir = () => {
      const msg = '¡Mi ' + desde.name + ' evolucionó a ' + hacia.name + (shiny ? ' ✨shiny✨' : '') + (ej && ej.f ? ' con nivel ' + ej.f : '') +
        ' en Entrenadores RZ! 🎉\n¿Vos ya evolucionaste los tuyos? https://entrenadoresrz.com/';
      window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    };
    document.getElementById('evoSeguir').focus({preventScroll: true});
  });
}
function cerrarEscenaEvolucion(){
  const esc = document.getElementById('evoEscena');
  evoLimpiar(); esc.classList.remove('show'); esc.setAttribute('aria-hidden', 'true');
  if(document.getElementById('evolucionOverlay').classList.contains('show')) renderEvolucion();
}
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('evoSaltar').addEventListener('click', () => { const e = document.getElementById('evoEscena'); if(e._final) e._final(); });
  document.getElementById('evoSeguir').addEventListener('click', cerrarEscenaEvolucion);
  document.getElementById('evoCompartir').addEventListener('click', () => { const e = document.getElementById('evoEscena'); if(e._compartir) e._compartir(); });
});

/* ====================== FILTRO DE LISTAS (Evolucionar e Intercambio) ======================
   Buscar por nombre, tipo y región (= generación). iniciarFiltroLista arma la barra dentro de `caja` (una vez) y la
   deja vacía; al tocar algo llama a `alCambiar`. pasaFiltroLista(caja, p) dice si un Pokémon pasa el filtro. */
function iniciarFiltroLista(caja, alCambiar){
  const estilo = 'min-width:0;padding:9px;border-radius:9px;border:1px solid var(--border);background:var(--panel);color:var(--ink);font-family:inherit;font-size:13px;';
  if(!caja.dataset.listo){
    caja.dataset.listo = '1';
    caja.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;';
    const regiones = [...new Set(DATA.map(p => p.region))], tipos = [...new Set(DATA.map(p => p.type))];
    caja.innerHTML = `<input type="search" data-f="q" placeholder="Buscar por nombre" aria-label="Buscar por nombre de Pokémon" autocomplete="off" maxlength="30" style="${estilo}flex:1 1 100%;">
      <select data-f="tipo" aria-label="Filtrar por tipo" style="${estilo}flex:1 1 0;"><option value="all">Todos los tipos</option>${tipos.map(t => `<option value="${t}">${TYPE_LABEL[t] || t}</option>`).join('')}</select>
      <select data-f="region" aria-label="Filtrar por región o generación" style="${estilo}flex:1 1 0;"><option value="all">Todas las regiones</option>${regiones.map(r => `<option value="${r}">${REGION_LABEL[r] || r}</option>`).join('')}</select>`;
    let t = null;
    caja.querySelectorAll('[data-f]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
      clearTimeout(t);
      t = setTimeout(() => caja._alCambiar(), el.tagName === 'SELECT' ? 0 : 150);
    }));
  }
  caja._alCambiar = alCambiar;
  caja.querySelectorAll('[data-f]').forEach(el => { el.value = el.dataset.f === 'q' ? '' : 'all'; });
}
function pasaFiltroLista(caja, p){
  const v = k => { const el = caja.querySelector('[data-f=' + k + ']'); return el ? el.value : ''; };
  const tipo = v('tipo') || 'all', region = v('region') || 'all', q = normalizarBusqueda(v('q'));
  return (tipo === 'all' || p.type === tipo) && (region === 'all' || p.region === region) && (!q || normalizarBusqueda(p.name).includes(q));
}

function renderEvolucion(){
  const cont = document.getElementById('evolucionList');
  document.getElementById('evoCostos').textContent = ['Poco Común', 'Rara', 'Épico', 'Legendario']
    .map(r => (r === 'Poco Común' ? 'Común/Poco Común' : r) + ' ' + COSTO_EVOLUCION[r]).join(' · ');
  cont.innerHTML = '';
  /* 14/11: evolucionablesYa() se calcula UNA vez (antes se recalculaba dos veces en cada comparación del orden: 25 s congelado con un álbum grande) */
  const ya = new Set(evolucionablesYa().map(p => p.id));
  const lista = DATA.filter(p => state[p.id].dup > 0 && destinosEvolucion(p.id).length && pasaFiltroLista(document.getElementById('evolucionFiltro'), p))
    .sort((a, b) => Number(ya.has(b.id)) - Number(ya.has(a.id)) || a.id - b.id);
  if(!lista.length){
    const hay = DATA.some(p => state[p.id].dup > 0 && destinosEvolucion(p.id).length);
    cont.innerHTML = '<div style="font-size:11px;color:var(--ink-dim);">' + (hay ? 'Ningún Pokémon coincide con ese filtro.' : 'Todavía no tenés repetidas de Pokémon que evolucionen. Cuando te salgan, vení acá.') + '</div>';
    return;
  }
  lista.forEach(p => {
    const copias = ejemplares(p.id).slice().sort((a, b) => b.f - a.f);
    let elegido = copias[0].c;
    const fila = document.createElement('div');
    fila.className = 'shop-row ej-fila';
    fila.innerHTML = `<img src="${p.img}" alt="" loading="lazy" decoding="async" style="width:34px;height:34px;object-fit:contain;flex:0 0 auto;">
      <span class="txt"><b>${p.name}</b>Tenés ${copias.length} (${state[p.id].dup} repetida${state[p.id].dup === 1 ? '' : 's'}): elegí cuál evoluciona</span>
      <div class="ej-lista" role="radiogroup" aria-label="Copias de ${p.name}">${copias.map((e, i) =>
        `<button type="button" class="ej-chip ${claseFuerza(e.f)}" title="${nivelFuerza(e.f)}" data-c="${e.c}" role="radio">
          <b>${e.s ? '✨ ' : ''}<i class="nv">NV</i> ${e.f}</b><small>N.º ${e.c}${e.s ? ' · shiny' : ''}${i === 0 ? ' · ⭐ Arena' : ''}</small></button>`).join('')}</div>
      <div class="ej-lista evo-destinos"></div>`;
    const marcar = () => fila.querySelectorAll('.ej-chip').forEach(ch => {
      const on = ch.dataset.c === elegido;
      ch.classList.toggle('on', on); ch.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    fila.querySelectorAll('.ej-chip').forEach(ch => ch.onclick = () => { elegido = ch.dataset.c; marcar(); });
    marcar();
    const dBox = fila.querySelector('.evo-destinos');
    destinosEvolucion(p.id).forEach(d => {
      const costo = costoEvolucion(d.id), falta = costo - state[p.id].dup;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'open-btn evo-btn';
      b.disabled = falta > 0;
      b.innerHTML = `<img src="${d.img}" alt="" loading="lazy" decoding="async" style="width:26px;height:26px;object-fit:contain;vertical-align:middle;margin-right:6px;">` +
        `→ ${d.name} <small>${falta > 0 ? 'te faltan ' + falta : costo + ' repetidas'}${state[d.id].got ? ' · ya lo tenés' : ' · nuevo'}</small>`;
      b.onclick = () => evolucionar(p.id, d.id, elegido);
      dBox.appendChild(b);
    });
    cont.appendChild(fila);
  });
}
function abrirEvolucion(){
  if(window.Musica && Musica.precargar) Musica.precargar('evolucion');   // así la música de la escena ya está bajada cuando evoluciona
  document.getElementById('evolucionOverlay').querySelector('.reveal-panel').scrollTop = 0;
  iniciarFiltroLista(document.getElementById('evolucionFiltro'), renderEvolucion);
  renderEvolucion();
  document.getElementById('evolucionOverlay').classList.add('show');
}

/* ====================== TIPOS Y FUERZA (los usa la arena, arena.js) ====================== */
/* Tabla de efectividad oficial (6ª generación en adelante).
   Sólo se listan las excepciones: lo que no figura vale x1. */
const TYPE_CHART = {
  normal:   {rock:.5, steel:.5, ghost:0},
  fire:     {grass:2, ice:2, bug:2, steel:2, fire:.5, water:.5, rock:.5, dragon:.5},
  water:    {fire:2, ground:2, rock:2, water:.5, grass:.5, dragon:.5},
  electric: {water:2, flying:2, electric:.5, grass:.5, dragon:.5, ground:0},
  grass:    {water:2, ground:2, rock:2, fire:.5, grass:.5, poison:.5, flying:.5, bug:.5, dragon:.5, steel:.5},
  ice:      {grass:2, ground:2, flying:2, dragon:2, fire:.5, water:.5, ice:.5, steel:.5},
  fighting: {normal:2, ice:2, rock:2, dark:2, steel:2, poison:.5, flying:.5, psychic:.5, bug:.5, fairy:.5, ghost:0},
  poison:   {grass:2, fairy:2, poison:.5, ground:.5, rock:.5, ghost:.5, steel:0},
  ground:   {fire:2, electric:2, poison:2, rock:2, steel:2, grass:.5, bug:.5, flying:0},
  flying:   {grass:2, fighting:2, bug:2, electric:.5, rock:.5, steel:.5},
  psychic:  {fighting:2, poison:2, psychic:.5, steel:.5, dark:0},
  bug:      {grass:2, psychic:2, dark:2, fire:.5, fighting:.5, poison:.5, flying:.5, ghost:.5, steel:.5, fairy:.5},
  rock:     {fire:2, ice:2, flying:2, bug:2, fighting:.5, ground:.5, steel:.5},
  ghost:    {psychic:2, ghost:2, dark:.5, normal:0},
  dragon:   {dragon:2, steel:.5, fairy:0},
  dark:     {psychic:2, ghost:2, fighting:.5, dark:.5, fairy:.5},
  steel:    {ice:2, rock:2, fairy:2, fire:.5, water:.5, electric:.5, steel:.5},
  fairy:    {fighting:2, dragon:2, dark:2, fire:.5, poison:.5, steel:.5}
};

function efectividad(atacante, defensor){
  const fila = TYPE_CHART[atacante] || {};
  return fila[defensor] === undefined ? 1 : fila[defensor];
}
/* Contra un Pokémon de dos tipos los multiplicadores se multiplican (hielo contra Dragón/Volador = ×4; tierra contra Volador/Eléctrico = ×0). */
function efectividadContra(tipoAtaque, p){
  return tiposDe(p).reduce((m, t) => m * efectividad(tipoAtaque, t), 1);
}

/* Fuerza real de cada Pokémon = "base stat total" (suma de sus 6 estadísticas
   base), bajado de los datos oficiales de PokeAPI. Va del 180 de Sunkern al 720
   de Arceus. Índice = número de Pokédex - 1. */
const BST = [
  318,405,525,309,405,534,314,405,530,195,205,395,195,205,395,251,349,479,253,413,262,442,288,448,320,
  485,300,450,275,365,505,273,365,505,323,483,299,505,270,435,245,455,320,395,490,285,405,305,450,265,
  425,290,440,320,500,305,455,350,555,300,385,510,310,400,500,305,405,505,300,390,490,335,515,300,390,
  495,410,500,315,490,325,465,377,310,470,325,475,325,500,305,525,310,405,500,385,328,483,325,475,330,
  490,325,530,320,425,455,455,385,340,490,345,485,450,435,490,295,440,320,450,340,520,460,500,455,490,
  495,500,490,200,540,535,288,325,525,525,525,395,355,495,355,495,515,540,580,580,580,300,420,600,680,
  600,318,405,525,309,405,534,314,405,530,215,415,262,452,265,390,250,400,535,330,460,205,218,210,245,
  405,320,470,280,365,510,490,250,420,410,500,250,340,460,360,180,425,390,210,430,525,525,405,490,435,
  336,405,455,290,465,415,430,510,300,450,440,500,505,500,430,330,500,250,430,250,450,410,300,480,330,
  485,465,330,500,540,330,500,515,465,250,210,455,305,360,365,490,540,580,580,580,300,410,600,680,680,
  600,310,405,530,310,405,530,310,405,535,220,420,240,420,195,205,395,205,385,220,340,480,220,340,480,
  270,455,270,440,198,278,518,269,454,295,460,280,440,670,266,456,236,240,360,490,237,474,190,375,260,
  400,380,380,330,430,530,280,410,295,475,405,405,430,430,400,302,467,305,460,400,500,305,460,470,330,
  470,360,290,340,520,335,475,310,490,458,458,460,460,288,468,308,468,300,500,355,495,355,495,200,540,
  420,440,295,455,295,455,460,455,465,260,300,480,290,410,530,345,485,485,485,330,300,420,600,300,420,
  600,580,580,580,600,600,670,670,680,600,600,318,405,525,309,405,534,314,405,530,245,340,485,250,410,
  194,384,263,363,523,280,515,350,495,350,495,224,424,424,244,474,405,330,495,275,450,325,475,482,348,
  498,350,480,495,505,310,452,285,329,479,300,500,290,310,220,411,485,300,410,600,390,285,525,330,525,
  330,500,300,490,454,330,460,345,334,494,510,535,515,535,535,540,540,545,515,525,525,510,530,535,518,
  525,525,480,440,580,580,580,680,680,600,670,680,580,480,600,600,600,720,
  600,308,413,528,308,418,528,308,413,528,255,420,275,370,500,281,446,316,498,316,498,316,498,292,487,
  264,358,488,295,497,280,390,515,323,425,328,508,445,305,405,505,294,384,509,465,465,310,380,500,260,
  360,485,280,480,280,480,460,292,351,519,315,480,461,325,485,348,488,490,303,483,355,495,401,567,329,
  474,330,510,300,470,290,390,490,290,370,490,305,473,305,395,535,335,475,428,315,495,294,464,335,480,
  470,319,472,305,489,300,440,520,275,405,515,335,485,275,370,520,320,410,540,305,505,515,305,495,471,
  350,510,485,303,483,340,490,490,350,510,370,510,484,484,300,420,600,360,550,580,580,580,580,580,680,
  680,600,660,580,600,600,313,405,530,307,409,534,314,405,530,237,423,278,382,499,200,213,411,369,507,
  303,371,552,350,531,348,495,472,355,466,325,448,500,341,462,341,480,288,482,306,500,320,494,330,500,
  289,481,362,521,362,521,525,500,431,500,300,452,600,470,309,474,335,494,304,514,245,535,680,680,600,
  600,600,600,320,420,530,320,420,530,320,420,530,265,355,485,253,418,300,400,500,338,478,476,304,464,
  280,487,175,305,495,385,500,269,454,250,480,285,405,320,480,340,500,210,290,510,485,490,490,230,530,
  320,480,410,534,570,440,480,485,435,476,475,485,517,300,420,600,570,570,570,570,200,400,680,680,570,
  570,570,570,570,570,570,600,600,600,420,540,570,570,600,300,600,310,420,530,310,420,530,310,420,530,
  275,460,245,365,495,180,335,505,245,455,250,460,270,490,284,485,270,490,240,410,510,260,485,485,315,
  510,475,280,490,242,502,305,525,310,480,308,508,265,370,510,265,370,510,520,440,510,507,520,483,270,
  495,470,435,185,475,470,470,475,436,330,500,505,505,505,505,535,270,410,600,660,660,690,385,550,600,
  580,580,580,580,500,525,500,550,530,510,510,580,310,410,530,310,411,530,310,410,530,254,489,210,404,
  210,450,240,350,490,305,470,312,477,260,354,510,417,280,355,500,255,525,525,272,495,280,490,340,505,
  290,485,275,480,335,515,450,304,486,270,470,255,481,297,380,506,245,425,485,315,457,300,500,501,480,
  350,525,290,488,500,334,521,478,530,475,535,430,520,520,550,570,570,570,570,570,570,570,570,570,570,
  570,570,320,423,600,300,550,570,570,570,570,590,590,670,670,590,590,485,308,508,555,555,555,550,600,
  540,590,590,590,590,450,600
];

/* La ventaja de tipo NO es x2 acá. En el juego real el x2 se aplica al daño de
   un golpe, pero ganar un combate entero también depende de la vida y la
   defensa, que crecen con la fuerza del Pokémon. Con x2 pelado, un Magikarp
   (200) le ganaba a un Charizard (534) y eso no tiene sentido. Con x1,6 la
   ventaja de tipo sigue pesando muchísimo — le gana a cualquier rival hasta
   2,5 veces más fuerte — pero una diferencia enorme de nivel se impone.
   La inmunidad (x0) se respeta tal cual: Tierra no le llega a un Volador. */
const VENTAJA = 1.6;

function factorTipo(mult){
  if(mult === 0) return 0;
  if(mult === 1) return 1;
  return Math.pow(VENTAJA, Math.log2(mult));   // ×2 → 1,6 · ×4 → 2,56 · ×½ → 1/1,6 · ×¼ → 1/2,56
}

/* =================== RELOJ DE LOS JUEGOS ===================
   Sin límite de tiempo cualquiera puede sacarle una captura a la pregunta,
   pasársela a una IA y volver con la respuesta. Con el reloj corriendo hay
   que contestar de memoria. Si se vence: 0 monedas en el quiz. */
const QUIZ_SEGUNDOS    = 8;

let relojId   = null;
let relojWrap = null;

function pararReloj(){
  if(relojId){ clearInterval(relojId); relojId = null; }
}

function ocultarReloj(){
  pararReloj();
  if(relojWrap){ relojWrap.hidden = true; relojWrap = null; }
}

function arrancarReloj(id, segundos, alVencer){
  ocultarReloj();
  const wrap = document.getElementById(id);
  if(!wrap) return;
  relojWrap = wrap;
  const bar = wrap.querySelector('.timer-bar');
  const num = wrap.querySelector('.timer-num');
  wrap.hidden = false;
  wrap.classList.remove('vencido');

  const total = segundos * 1000;
  const fin   = Date.now() + total;
  const pintar = () => {
    const resta = Math.max(0, fin - Date.now());
    const frac  = resta / total;
    bar.style.width = (frac * 100) + '%';
    bar.style.background = frac > .5 ? '#3DAA5B' : (frac > .25 ? '#F0A93B' : '#E3453B');
    num.textContent = Math.ceil(resta / 1000) + 's';
    if(resta <= 0){
      pararReloj();
      wrap.classList.add('vencido');
      num.textContent = '0s';
      alVencer();
    }
  };
  pintar();
  relojId = setInterval(pintar, 100);
}

function avisoBatalla(txt){
  ocultarReloj();
  document.getElementById('battleTitle').textContent = 'Batalla de tipos';
  document.getElementById('battleStage').innerHTML = '<div class="bat-aviso">' + txt + '</div>';
  document.getElementById('battleFeedback').textContent = '';
  document.getElementById('battleOverlay').classList.add('show');
}

/* Para entrar a la arena hacen falta PELEA_MIN Pokémon de Kanto, Johto, Hoenn, Sinnoh, Teselia o Kalos (ver arena.js). */
const PELEA_MIN = 3;
const REGIONES_ARENA = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos'];   // 13/11 Zeta: se suman Teselia y Kalos (Greninja es la última)
/* 07/11 Zeta: cuentas que pueden pelear con un Pokémon de otra región (Greninja, para probarlo). Igual que ARENA_EXTRA del servidor. */
const ARENA_EXTRA = {'zeta centeno': [658]};
const arenaPermitida = p => REGIONES_ARENA.includes(p.region) || (Object.values(ARENA_EXTRA).some(l => l.includes(p.id)) && (() => { try{ return (ARENA_EXTRA[claveNombre(jugador)] || []).includes(p.id); }catch(e){ return false; } })());   /* try: `jugador` se declara más abajo y puede estar sin inicializar al arrancar */
function kantoMios(){ return DATA.filter(p => arenaPermitida(p) && state[p.id].got); }   // nombre histórico: ahora son Kanto + Johto + Hoenn + Sinnoh + Teselia + Kalos

/* 18/11 (Zeta, inicio más claro): una tarjeta que dice qué conviene hacer ahora y lleva ahí con un toque. */
function proximoPaso(){
  const tengo = DATA.filter(p => state[p.id].got).length, dups = repetidasTotales(), pocas = kantoMios().length < PELEA_MIN;
  if(tengo < 6 && coins >= PACK_COST) return {i: '📦', t: 'Abrí tu primer sobre', d: 'Cada sobre trae figuritas nuevas para tu Pokédex.', b: 'Abrir sobre', id: 'openBtn'};
  if(coins < PACK_COST && tengo < 12) return {i: '🪙', t: 'Ganá monedas', d: 'Respondé preguntas rápidas y juntá para tus sobres.', b: 'Responder', id: 'earnBtn'};
  if(!maestro.peleas && !pocas) return {i: '⚔️', t: 'Probá tu primera pelea', d: 'Armá tu equipo y peleá en la Arena: ganás monedas y subís de rango.', b: 'Pelear', id: 'battleBtn'};
  if(pocas) return {i: '📦', t: 'Conseguí más Pokémon', d: 'Con ' + PELEA_MIN + ' Pokémon ya podés pelear en la Arena. Abrí sobres o salí a la Aventura.', b: coins >= PACK_COST ? 'Abrir sobre' : 'Ir a la aventura', id: coins >= PACK_COST ? 'openBtn' : 'advBtn'};
  if(dups >= 6) return {i: '🧩', t: 'Tenés ' + dups + ' repetidas', d: 'Usalas para mejorar a tu mejor Pokémon (vida, daño, crítico o velocidad), o canjealas y evolucionalas.', b: 'Ver repetidas', id: 'repetidasBtn'};
  return {i: '🗺️', t: 'Salí a la Aventura', d: 'Atrapá Pokémon, vencé a los líderes y ganá medallas.', b: 'Ir a la aventura', id: 'advBtn'};
}
function pintarProximoPaso(){
  const box = document.getElementById('proximoPaso'); if(!box || typeof coins === 'undefined') return;
  if(MODO_SERVIDOR && !servidorListo){ box.hidden = true; return; }
  const p = proximoPaso();
  box.hidden = false; box.dataset.accion = p.id;
  document.getElementById('pasoIcono').textContent = p.i;
  document.getElementById('pasoTitulo').textContent = p.t;
  document.getElementById('pasoDetalle').textContent = p.d;
  document.getElementById('pasoBtn').textContent = p.b;
}
document.getElementById('pasoBtn').onclick = () => { const id = (document.getElementById('proximoPaso').dataset.accion || ''); const b = id && document.getElementById(id); if(b && !b.disabled) b.click(); };
document.getElementById('repetidasPokedexBtn').onclick = () => { document.getElementById('repetidasCloseBtn').click(); document.getElementById('pokedexBtn').click(); };

function updateBarras(){
  try{ pintarProximoPaso(); }catch(e){}
  const dups = repetidasTotales();
  const tengo = DATA.filter(p => state[p.id].got).length;
  const dc = document.getElementById('dupCount');
  if(dc) dc.textContent = dups;
  const dh = document.getElementById('dupCountHome');
  if(dh) dh.textContent = dups;
  const cb = document.getElementById('canjeBtn');
  if(cb) cb.disabled = dups < CANJE_COSTO || tengo === DATA.length;
  const bb = document.getElementById('battleBtn');
  if(bb) bb.disabled = kantoMios().length < PELEA_MIN;
}

const QUIZ_REWARD_CORRECT = economiaDe(Date.now()).quizOk;
const QUIZ_REWARD_WRONG = economiaDe(Date.now()).quizMal;

let quizModo = 'tipo';
let quizTarget = null;

function mezclar(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  return arr;
}

function startQuiz(){
  if(MODO_SERVIDOR) return startQuizServidor();
  quizModo = Math.random() < 0.5 ? 'silueta' : 'tipo';
  quizTarget = DATA[Math.floor(Math.random()*DATA.length)];

  const img = document.getElementById('quizImg');
  const nameBox = document.getElementById('quizName');
  const optBox = document.getElementById('quizOptions');

  document.getElementById('quizFeedback').textContent = '';
  optBox.innerHTML = '';
  img.classList.remove('silueta');
  img.src = quizTarget.img;

  if(quizModo === 'silueta'){
    document.getElementById('quizTitle').textContent = '¿Quién es este Pokémon?';
    img.classList.add('silueta');
    nameBox.textContent = '';

    // si la imagen no carga, la silueta queda vacía y la pregunta es imposible: se revela el nombre
    img.onerror = () => { if(quizModo === 'silueta') nameBox.textContent = quizTarget.name; };

    const otros = mezclar(DATA.filter(p => p.name !== quizTarget.name)).slice(0,3);
    mezclar([quizTarget, ...otros]).forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.textContent = p.name;
      btn.onclick = () => answerQuiz(p.name, quizTarget.name, optBox, btn);
      optBox.appendChild(btn);
    });
  } else {
    document.getElementById('quizTitle').textContent = '¿De qué tipo es...?';
    img.onerror = null;
    nameBox.textContent = quizTarget.name;

    const correctType = quizTarget.type;
    const otherTypes = mezclar([...new Set(DATA.map(p=>p.type))].filter(t=>t!==correctType));
    mezclar([correctType, ...otherTypes.slice(0,3)]).forEach(optType => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.textContent = TYPE_LABEL[optType];
      btn.style.borderColor = TYPE_COLORS[optType];
      btn.style.background = TYPE_COLORS[optType] + '22';
      btn.onclick = () => answerQuiz(optType, correctType, optBox, btn);
      optBox.appendChild(btn);
    });
  }

  document.getElementById('quizOverlay').classList.add('show');

  const correcta = quizModo === 'silueta' ? quizTarget.name : quizTarget.type;
  arrancarReloj('quizTimer', QUIZ_SEGUNDOS, () => quizSinResponder(optBox, correcta));
}

/* Se acabó el tiempo sin elegir opción: 0 monedas (ni siquiera las de consuelo
   del error) y se muestra cuál era. */
function quizSinResponder(optBox, correct){
  Array.from(optBox.children).forEach(b => b.disabled = true);
  const eraEste = quizModo === 'silueta' ? quizTarget.name : TYPE_LABEL[correct];

  if(quizModo === 'silueta'){
    document.getElementById('quizImg').classList.remove('silueta');
    document.getElementById('quizName').textContent = quizTarget.name;
  }
  Array.from(optBox.children).forEach(b => { if(b.textContent === eraEste) b.classList.add('correcta'); });

  const feedback = document.getElementById('quizFeedback');
  feedback.style.color = '#E3453B';
  feedback.textContent = `¡Se acabó el tiempo! Era ${eraEste}. 0 monedas`;
}

function answerQuiz(chosen, correct, optBox, btnElegido){
  ocultarReloj();
  Array.from(optBox.children).forEach(b => b.disabled = true);
  const acerto = chosen === correct;
  btnElegido.classList.add(acerto ? 'correcta' : 'errada');

  if(quizModo === 'silueta'){
    document.getElementById('quizImg').classList.remove('silueta');
    document.getElementById('quizName').textContent = quizTarget.name;
    if(!acerto){
      Array.from(optBox.children).forEach(b => { if(b.textContent === correct) b.classList.add('correcta'); });
    }
  }

  const feedback = document.getElementById('quizFeedback');
  if(acerto){
    coins += QUIZ_REWARD_CORRECT;
    feedback.style.color = '#3DAA5B';
    feedback.textContent = `¡Correcto! +${QUIZ_REWARD_CORRECT} monedas`;
  } else {
    coins += QUIZ_REWARD_WRONG;
    feedback.style.color = '#E3453B';
    const eraEste = quizModo === 'silueta' ? quizTarget.name : TYPE_LABEL[correct];
    feedback.textContent = `Era ${eraEste}. +${QUIZ_REWARD_WRONG} monedas de consuelo`;
  }
  updateCoins();
  saveProgress();
}

/* ====================== AVENTURA ======================
   Mapa visto desde arriba (tipo dron) recorrible a pie. Cada tecla mueve un
   casillero; pisar hierba alta, agua, ceniza del volcán o escombros de la cueva
   puede sacar un Pokémon salvaje al que se le tiran pokébolas. */

const ADV_TILE = {
  '.': {walk:true,  label:'Camino de piedra',  pinta:'camino'},
  ',': {walk:true,  label:'Pasto',             pinta:'pasto'},
  '9': {walk:true,  label:'Asfalto',           pinta:'asfalto'},   // avenidas de Alto Comedero (Av. Forestal, Av. Yuto)
  '@': {walk:true,  label:'Pasto',             pinta:'pasto'},
  '*': {walk:true,  label:'Flores',            pinta:'flores'},
  /* El agua NO se camina: se cruza por los puentes. Los Pokémon de agua salen
     pescando desde la orilla. */
  'a': {walk:true,  label:'Orilla',            pinta:'arena',  encuentro:'agua'},
  'B': {walk:true,  label:'Puente de madera',  pinta:'puente'},
  '"': {walk:true,  label:'Hierba alta',       pinta:'hierba', encuentro:'hierba'},
  '~': {walk:false, label:'Agua',              pinta:'agua'},
  /* Bahía de Pesca (02/12): playa, muelle en T y botes amarrados (el bote se pisa sólo desde el muelle, ver enBote en servidor.js) */
  '-': {walk:true,  label:'Playa',             pinta:'playa'},
  '=': {walk:true,  label:'Muelle',            pinta:'muelle'},
  '&': {walk:false, label:'Bote amarrado',     pinta:'bote'},
  '#': {walk:false, label:'Árbol',             pinta:'arbol'},
  '^': {walk:false, label:'Montaña',           pinta:'montana'},
  'V': {walk:false, label:'Volcán',            pinta:'volcan'},
  'T': {walk:false, label:'Torii',             pinta:'torii'},
  'i': {walk:false, label:'Cartel',            pinta:'cartel', cartel:true},
  'b': {walk:true,  label:'Objeto en el piso', pinta:'pisoObjeto', item:'roja'},
  'F': {walk:true,  label:'Ceniza caliente',   pinta:'ceniza', encuentro:'volcan'},
  '%': {walk:true,  label:'Tierra ardiente',   pinta:'brasa',  encuentro:'fuego'},   // zonas de fuego de Kanto y Johto (29/10): sólo salen Pokémon de fuego
  'C': {walk:true,  label:'Entrada de cueva',  pinta:'entradaCueva', entra:'cueva'},
  '$': {walk:true,  label:'Entrada de mina',   pinta:'entradaMina',  entra:'mina'},    // 13/11 (idea de Aníbal): más cuevas para buscar Pokémon de roca, tierra y acero
  '0': {walk:true,  label:'Veta de minerales', pinta:'veta',         encuentro:'mina'},
  'P': {walk:true,  label:'Centro Pokémon',    pinta:'centro'},   // 13/11 Zeta: ahora sólo decorativo (la tienda pasó al botón 🛒 de la Aventura)
  'p': {walk:false, label:'Centro Pokémon',    pinta:'techoIzq'},
  'q': {walk:false, label:'Centro Pokémon',    pinta:'techoDer'},
  'r': {walk:false, label:'Centro Pokémon',    pinta:'paredDer'},
  'o': {walk:true,  label:'Piso de la cueva',  pinta:'pisoCueva'},
  'k': {walk:true,  label:'Escombros',         pinta:'escombros', encuentro:'cueva'},
  'L': {walk:true,  label:'Altar escondido',   pinta:'altar',   encuentro:'legendario'},
  'S': {walk:false, label:'Pared de roca',     pinta:'pared'},
  'E': {walk:true,  label:'Salida de la cueva',pinta:'salida',  entra:'overworld'},
  'N': {walk:true,  label:'Nieve',             pinta:'nieve',   encuentro:'hielo'},
  'Z': {walk:false, label:'Montaña nevada',    pinta:'montananevada'},
  'e': {walk:true,  label:'Campo eléctrico',   pinta:'campoElectrico', encuentro:'electrico'},
  'u': {walk:true,  label:'Ruinas antiguas',   pinta:'ruinas',  encuentro:'psiquico'},
  'm': {walk:true,  label:'Ciénaga',           pinta:'cienaga', encuentro:'cienaga'},
  'c': {walk:true,  label:'Moneda en el piso',  pinta:'pisoObjeto', item:'moneda'},
  'H': {walk:false, label:'Casa',              pinta:'casa'},
  'M': {walk:false, label:'Cerro de colores',  pinta:'cerroColores'},
  'G': {walk:false, label:'Casa de Gobierno',  pinta:'gobierno'},
  'K': {walk:false, label:'Catedral',          pinta:'catedral'},
  'D': {walk:false, label:'Cabildo',           pinta:'cabildo'},
  'I': {walk:false, label:'Iglesia',           pinta:'iglesia'},
  'O': {walk:false, label:'Monumento',         pinta:'monumento'},
  'X': {walk:false, label:'Fuente',            pinta:'fuente'},
  'z': {walk:false, label:'Monumento a Belgrano', pinta:'ecuestre'},
  'n': {walk:false, label:'Palmera',           pinta:'palmera'},
  'g': {walk:false, label:'Cedro',             pinta:'cedro'},
  'l': {walk:false, label:'Farol',             pinta:'farol'},
  't': {walk:false, label:'Banco',             pinta:'banco'},
  'Q': {walk:false, label:'Casa de Gobierno',  pinta:'gobiernoAla'},
  'd': {walk:false, label:'Cabildo',           pinta:'cabildoArcos'},
  '1': {walk:false, label:'Municipalidad',     pinta:'cabildo'},
  '2': {walk:false, label:'Concejo Deliberante', pinta:'gobierno'},
  '3': {walk:false, label:'Estadio 23 de Agosto', pinta:'estadio'},
  '5': {walk:false, label:'Torres del Alto', pinta:'gobierno'},
  '7': {walk:false, label:'Puerta de la guarida', pinta:'puertaGuarida', cartel:true},   // incursiones: se abre a horas fijas
  '8': {walk:false, label:'Guarida', pinta:'guarida'},
  '6': {walk:true,  label:'Cancha del estadio', pinta:'estadio', encuentro:'lucha'},   // la cancha del Lobo: se camina y salen Pokémon de tipo Lucha
  '4': {walk:false, label:'Nueva Terminal de Ómnibus', pinta:'gobierno'},
  'J': {walk:false, label:'Catedral',          pinta:'catedralNave'},
  'v': {walk:true,  label:'Vía del Tren Solar', pinta:'via'},
  '|': {walk:true,  label:'Vía del Tren Solar', pinta:'viaNS'},
  '+': {walk:true,  label:'Vía del Tren Solar', pinta:'viaCruce'},
  'x': {walk:false, label:'Panel solar',      pinta:'panelSolar'},
  'w': {walk:true,  label:'Pasarela del dique', pinta:'pasarela', encuentro:'agua'},
  'U': {walk:false, label:'Torre de toma',     pinta:'torreToma'},
  'R': {walk:false, label:'Usina eléctrica',   pinta:'usina'},
  'A': {walk:false, label:'Algarrobo Histórico', pinta:'algarroboHistorico'},
  's': {walk:false, label:'Algarrobo',         pinta:'algarrobo'},
  'Y': {walk:false, label:'Estación del Tren Solar', pinta:'estacionSolar'},
  'h': {walk:false, label:'Casa de adobe',     pinta:'casaAdobe'},
  'y': {walk:false, label:'Puesto de artesanías', pinta:'puestoArtesanias'},
  'W': {walk:false, label:'Ingenio',           pinta:'ingenio'},
  'j': {walk:false, label:'Llama',             pinta:'llama'},
  'f': {walk:false, label:'Flamenco',          pinta:'flamenco'}
};

const ADV_MAPS = {
  overworld: {
    nombre:'Mundo Pokémon',
    cols:162,
    rows:[
      "##################################################################################################################################################################",
      "#^^^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,,,\"\"aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,,,,,,,,,,,,,,,,\",,,,,,,,#\",,#,,,\",,,,\",,,,\",a~~~~~~~a\",,,\",,,,,#,\",,,,,,,,,#,,\",,\",,,,aaaaa\"\",\",,,a~~~~~~~a#,,,,,,,,,,,,,,,,,,,,,,,\"\"aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,#,j#\"\",,##.............#,,,,\",,,,,,,\",\",,,\",a~~~~~~~a,#,\",,\",\",\".............,\",,,,,,#a~~~a,\",,,\"\"a~~~~~~~a,,,#,,,,,,,..........^.^^^aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,,,,,,#,\",\".............\"#,,,,,b,,,,,#,,,,,,\"a~~~~~~~a,,,,,,,\"\"\",...........b.,,,,,,,#,a~~~a\"\"\",\",#a~~~~~~~a,,,,,,,,,,,...........^^^^aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,,,,\",,,\",\".............#,,,#,,,,,,,\",\"\",,,,,a~~~~~~~a\",\",,#\",,,#.............,,\",,,##,a~~~a,,,,,,,a~~~~~~~a,,,,,,,,,,,..........^^^^^aaa~~~aaa,,,,,#,,,,,^^#",
      "#^^^,,,,,\",,,\",\"....pq.......,,,,\",,,,,\",#,,\",,,,,a~~~~~~~a\"#,,,,,#,,,....pq.......,###,,,,,a~~~a#,,,,,,a~~~~~~~a,,,,,,,,,,,....pq.....^^^^aaa~~~aaa,#,#,,,,,,,^^#",
      "#^^^,,,\"\"\",\"#,,\"....Pr.......,,j,,,,,,,,,,,,,,,,,,a~~~~~~~a,,#,\"\"\"\"\",,....Pr.......,,\",c,,,#a~~~a\",,,,,\"a~~~~~~~a,,,,,,,,,,l....Pr......O\"\"aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,\"\"\",,,#,,\"l.............l\",,,,\",\",#,\",,,,\",,\"a~~~~~~~a,,\"\",\"\"\"\"\"\".............l,,,,,,,,a~~~a,,,,,,,a~~~~~~~a,,,,,,,,,,,.........b...L\"aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,#\",,\",\"\",,,.............,,,,,#\",\"\"\"\"\",,\",,,j,a~~~~~~~a\"\"\"\"\"\"L\",,\".............,,,#,,\"##a~~~a,\"\",,,,a~~~~~~~a,,,,,,#,,,,.i...........i\"aaa~~~aaa,,,,,,,,#,,^^#",
      "#^^^,,,,,,,,,,\",.............,,,\",,,,,\",\",,,\",,,,\"a~~~~~~~a,\"#,,\"#,,,l.............,,,,,\",,,a~~~c,\",,,,#a~~~~~~~a,,,l,,,,,,,..dDd........\"\"aaa~~~aaa,,,,$,,,,,,^^#",
      "#^^^,,,,,,\",,,,,,,,L,,i.,,,\"\",,,,,,l,,,#\",\",,,,\",,a~~~~~~~a,,,l,,\",,\"#,,,,,l..,,,,,,\",,,,l,,a~~~a\"\"\"\",,,a~~~~~~~a,,,........................aa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,,,,l..........................,,,,##,#,##,#,a~~~~~~~a,,,.............................,a~~~ai,,,,,,a~~~~~~~a,,,,h.,hh,h.,,.,l..hh,h.lhaaa~~~aaa,,,,,,,,#,,^^#",
      "#^^^,#,,,,.,,,,h.,h,h,..,h,,.h,h,,.,,\"\",#,,,,\",,,,a~~~~~~~a,,,.,,,,,.,,,hh.,..,h.hh,hh.h,,.\"a~~~a,,,,,,\"a~~~~~~~a,,,hh.h,,,h.s,.,s..,,h,.h,aaa~~~aaa,,,,,,,#,,,^^#",
      "#^^^,,,,,,.,,,,h.lh,,h..l,h,.,,,h,.,\",,,,\",,,#,,,,a~~~~~~~a,,,.,,,,,.,,,,,.,..,,.l,h,h.,hh...BBB..,,,,\"ba~~~~~~~a,,#,,.,,,,l...*.........h,aaa~~~aaa,,,#,,,,,,,^^#",
      "#^^^,,,,\"\".,,hh,.,hh,,..,,h,.hh,,h.h\"\",\"#,,,,,,,,#a~~~~~~~a,,\".,,hh,.hhhh,.,..,,.,h,hh.,,i.,a~~~a,,,,,,\"a~~~~~~~a,,j,,.,,,h,.,,.,,..,i,h.h,aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,\",,,.,h,,,.h,h,,..,h,,.,,,,h.,\",\",,,c,,,,,,,a~~~~~~~a,,,.h,h,h.l,,hh.,..h,.h,h,,.,,h.,a~~~a,\",,,\",a~~~~~~~a,,,hh.,,h,h.,s.,,..h,,,.h,aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,\",,,.,,,,h.,,c,h..h,,,.,lhhh.h\"\"\",\",,,,,,,,,a~~~~~~~a\"#l.,,hh,.h,,,h.l..h,.hhh,,.lh,.\"a~~~a,,,,,,\"a~~~~~~~a,,l...................c....aa~~~aaa,,,,,,#,,,,^^#",
      "#^^^,,,,\"l.........I................\"\"\"\",#,,,,,\",#a~~~~~~~a,#,.............................#a~~~a,,,,,,,a~~~~~~~a,,,,,.,,,,,.,,,,h..l,h,.,laaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,,,,,.,,,,,.*,.*,..hhh,.,,h,,.,\"\"\"\"\",,,##,,#,a~~~~~~~a\",,.hhhhh.,,,,,.,..h,.h,,,,.h,h.,a~~~a,,,,\",,a~~~~~~~a,,,,,.,,,,,.hh,,,..h,hh.h,aaa~~~aaab,,,,,,,,,,^^#",
      "#^^^,,\",,,.h,,hl.,,.,l..,,,,.,,h,,.,j\"\"\"\",,,\",,,,,a~~~~~~~a,,,.,,hhh.,,,,h.h..hh.h,hh,.NNN.Na~~~aNNNN,,,a~~~~~~~a,,,,h.,,,,h.hh,h,..h,,,.h,aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,,,,,.,,,h,........,,hh.b,,,,.,\"\"\"\"b\"\",,,#,\",a~~~~~~~a\"\",.,hh,,.,h,,h.h..,h.hh,,h.ZNN.Na~~~aNNNN,\"#a~~~~~~~a,,#,,.,,h,l.hh,,,..,,,,.,,aaa~~~aaa#,,,,,,,,#,^^#",
      "#^^^,#,,,,.h.....*,.*,..,,hh.,,,,,.,\"\"\"\",,,,,,,,\",a~~~~~~~a\"\"\".,,,,h.l,.......,,.hh,h,.NNC.Na~~~aNZNN,,#a~~~~~~~a,,,h,.,,,,,........hhhh.,,aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,,,#,.,.....,,.,,..,,,l.,hh,l.,\"\",\",,,,,,,,\",a~~~~~~~a\"\"\".hhhh,.,h.......hl.h,,,l.NNN.Za~~~aNNNZ,\",a~~~~~~~a,,l........................aa~~~aaa,,,,,,,#,,,^^#",
      "#^^^,\"\",,l..........................xxxeexxx,xxxx,a~~~~~~~a,,l...............I.............Na~~~aNNNNN#\"a~~~~~~~a,,,,,.,,,h,..,,,h..l,h,.hlaaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,,,,,,.h..h,.,,h,,..,hhh.,,h,,.eeeeeeee,,##,#,a~~~~~~~a,,#.,,,,,.,,,,h.,,.,,.h,,h,.NNN.Na~~~aNNNNNN,a~~~~~~~a,,,,h.,,bih..,,,,..,,h,.,,aaa~~~aaae,,,,,,,,,,^^#",
      "#^^^,,,,,,.h..,l.h,,,h..hhh,.,xxxx.eeeeeeeee,xxxx,a~~~~~~~a,\",.,h,,h.,h,h,.,*.,*.hh,h,.NZN.Na~~~aZNNNN#,a~~~~~~~a,L,,,.h,h,h..,,,,..,,,,.,,aaa~~~aaaeeee,,,,,,,^^#",
      "#^^^,,,,,,.,..,,.,h,,l..hh,h.,,,,e.eeeLeeeeee,#,,,a~~~~~~~a,,,.hh,,,.,,,,h.......hh,,h.NNN.Na~~~aNNZN\",,a~~~~~~~a,,,,,.ahhhl..,,,h..,,,,.hhaaa~~~aaaeeee,,,,,,,^^#",
      "#^^^,,,,\",.,..,,.h,hh,..h,,,.,xxxe.eeeeeeeeeeexxx,a~~~~~~~a\",,.h,,,l.,b,,l.,,.,,.,,h,,.NNN.Na~~~aNNNN,,#a~~~~~~~aaa#a,.~a,,h..h,,h..,,,,.,,aaa~~~aaaeeeee,,,,,,^^#",
      "#^^^,,,,#,.,..,,.,,,,h..,,,h.hl,,e.eeeeeeeeeee,,,#a~~~~~~~a,,\".,,,,,.,hh,h.,*.,*.l,,,,.NNN.Na~~~aNNNN,,,a~~~~~~~a~a~........................aa~~~aaaeeeee,,,,,,^^#",
      "#^^^,\",,,l...............................eeeeee,\",a~~~~~~~a,#l..............................a~~~aNNNN,,,a~~~~~~~a~~~~~~~~~~~..aa,l..,,hl,,,aaa~~~aaaeeeee,,,,,,^^#",
      "#^^^,,,,,,.,..h,.,,,,h..................eeeeee\",,,a~~~~~~~a,,,.h,,,,.,,,h,.,..,.............a~~~aNZNN,,#a~~~~~~~a~~~~~~~~~~~BB~#,,..,,,,,\"\"aaa~~~aaaeeeeee,,,,,^^#",
      "#^^^,,,,,,.,..hh.,,,h,..,,,,.,hh,e.eeeeeeeeee,,\",#a~~~~~~~a\",,.,,,hh.hh,,,.,..,h.,h,,,.NNN.Za~~~aNNNZ#,\"a~~~~~~~a~~~~~~~~~~~BB~a,,.b,,,,#\"\"aaa~~~aaaeeeee,,,,,,^^#",
      "#^^^,,,,,\".u..hu.h,,,l..h,,,.hh,,e.eeeeieeeee#,,,\"a~~~~~~~a#,,.,,,hh.,,,,h.,..,,.,hh,,.hhl.,a~~~a,,\",,\",a~~~~~~~a~~~~~~~~~~~BB~aa,..,,,,,\"\"aaa~~~aaaeeeee,,,,,,^^#",
      "#^^^,,,,,u.u..uu.,,,,,..,,h,.,,h,h.eeeeeeeee,,,,,\"a~~~~~~~a,#,.hh,hl.h,,,h.l..,h.h,,,,.,,,.,a~~~a,,,,,,,a~~~~~~~a~~~~~~~~~~~BB~~a,..,,,,,\"\"aaa~~~aaaeeee,,#,,,,^^#",
      "#^^^,,\"uuu..........................eeeeeee,,#,#,,a~~~~~~~a,,,.,,hh,.,,,,h.h..h,.hl,,,.h,,.,a~~~a,m,,,#,a~~~~~~~a~~~~~..BBBB..B.....,,,,,\"\"aaa~~~aaaeee#,,,,,,,^^#",
      "#^^^,uuuuuuu..uuuuu,,,..,\",l,,xxxxlxxxe,xxxx,xxxx,a~~~~~~~a\",l.............................,a~~~ammmm,,,a~~~~~~~a~~~~~BBBBBB..B.....,,,,,\"\"aaa~~~aaa,,,,,,,,,,,^^#",
      "#^^^,uuuuuuu..uuuuuuu,..,,,,,\",,#,,,,,,,,,,,,,,\",\"a~~~~~~~a,,,.,huuu.u,,,h.h..,,.,,,hh.,,,.,a~~~ammmmm,,a~~~~~~~a~~~~~~~~~~~BB~a,,..,,,,,\"\"aaa~~~aaa,,,,,,,,#,,^^#",
      "#^^^,uuuuuuu..uuuuuu,\"..\"c,,\",xxxx,xxxx#xxxx,xxxx,a~~~~~~~a#,,.uuuuu.uuuuh.h..h,.,,,h,.h,h.,a~~~ammmmmm\"a~~~~~~~a~~~~~~~~~~~BBaa,,..,,,,,\"\"aaa~~~aaa,,,,,,,,,,^^^#",
      "#^^^uuuuuLuu..uuuuuuu#..,#\",,,#,\",#,,,,,,\",\"\"\"\"\",,a~~~~~~~a#,,.uuuuu.uuuuu.,..,,.,h,hh.,hh.ma~~~ammmmmmma~~~~~~~a~~~~~~~~~~~BB,,##..,,,,,\"\"aaa~~~aaa,,,,,,,,,,^^^#",
      "#^^^uuuuuuuu..uuuuuuu,..,#,,,,xxxx#xxxx,xxxx,xxxx,a~~~~~~~a,,u.............................la~~~ammmmmmma~~~~~~~a~~~~~~~~~~aa.uu,,..,,#,,\"\"aaa~~~aaa,,,,,,,,,,^^^#",
      "#^^^uTuuuuuuuuuuuuuuu,..\"\",\",\",,,,,,\",\",\"#\",,#\"##Ta~~~~~~~aT,uuuuuuuuuuuuu\"\"..\"l,,,\",\",,,\",,aaaaammmmmm\"a~~~~~~~aT~~~~~~~~aa..,,,,..,,#,,\"\"aaa~~~aaa,,,,,,,,,T^^^#",
      "#^^^..............................................aBBBBBBBa...................\",,,,,,\"#,,,,,\"mmmmmmmmmm#aBBBBBBBa...B....a.................aaa~~~aaa..........^^^#",
      "#^^^vvvvvvvvvvvvvvvvvvvvvvvvvvvv+vvvvvvvvvvvvvvvvvvBBBBBBBvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvBBBBBBBvvvvvvvvvvvvvvvvvvvvv+vvvvvvvvBBBvvvvvvvvvvvvv^^^#",
      "#^^^,iuuuuuuuuuuuuu\"\",,\"#,,\"Yi,,|,,,\",\",,,,,,,,,\"ia~~~~~~~ai,uuuuuuuuuuuu,u\".,,aaaYi~a#aa,,\"#,mmmmmmm,,ia~~~~~~~ai,,,,,,,,,,..,,,,,,,|Yi,\"\"aaa~~~a.a,,#,,,,#,i^^^#",
      "#^^^,#,uuuuuuuuuuu,\",,\",,,,,,,\",|,#,,,,,,,,,,,,,,,a~~~~~~~a,,,uuuuuuuuuuuu\",.aaa~~~~~~~~aaa,\",,#\"\",,,\",\"a~~~~~~~a,,#,,,,,,,,..,,,,,,,|,,,\"\"aaa~~~a.a,,,,,,,,,,^^^#",
      "#^^^,,,,uuuuuuuuu,,,,,\",\",,##,,#|,,,#,\",,,#,\",,,,,a~~~~~~~a,,\"uuuLuu.uuu,hh,.a~~~~~~~~~~~~aa,,,,,\",##,,,a~~~~~~~a###uuuuuuuuuLuuuuuuu|i,,\"\"aaa~~~a.a,,,,,,#,,,^^^#",
      "#^^^,\",,,,,#\",uu\"#,#,,\",,\",,,,,\"|,,\"#,#,,#\",,,,#,,a~~~~~~~a\",,,uuuuu.u,,h,,l.a~~~~~~~~~~~~~aa,,\",\",,\",,,a~~~~~~~a###,,,,,,,c,,,,,,,,,|,,,\"\"aaa~~~a.a,,,,$,#,,,^^^#",
      "#^^^,,,,\",,aaa,,,#aa,,,,\",,,,,,,|\"\",,,,,,\",,#,,,,#a~~~~~~~a,\"#h,,,,u.u,,h,,,.~~~~~~~~~~~~~~~a,,,,,,,#,,,a~~~~~~~a##\",,,,,,,,,,,,,,,,,|,,,\"\"aaa~~~a.a,,,,,#,,,#^^^#",
      "#^^^,,\",,,fa~faifa~faaa,,,,,,,,,|,,,,,,#,,\",,,#,,,a~~~~~~~a\",,,hh,i,.lh,,,,,.~~~~~~~~~~~~~~~a,,#,#,,,,,,a~~~~~~~a\"\"\"\"uuuuuuuuuuuuuuu,|,,,\"\"aaa~~~a.a,,,,,,,,,,^^^#",
      "#^^^,,a#aja~~~~~~~~a~~aaNNNN#\",,|,,\",b,,,,\",,\",\",,a~~~~~~~a\",,,,,h,,I,h,,,,h.BBBBBBB.B~~~~~~a,,,,,#,,#,,a~~~~~~~a\"\"\"\",,,,,,,,,,,,,,,,|,,,\"\"aaa~~~a.a,,,,,,,,#,,^^#",
      "#^^^,,a~~~~~~~~~~~~~~~f~NNNN#,,,|#,,,,,,,,,,\"\",#\",a~~~~~~~a,,,lhh,h,.hh,,h,,.BBBBBBBB~~~~~~~a,,,,,#,,\",#a~~~~~~~a\"\"\"\"\"\",,,,,,,,,,,,,#|,,,\"\"aaa~~~a.a,,,,#,,,,,,^^#",
      "#^^^aaf~~~~~~~~~~~~~~~~~NNNN#,\",|,,,,,\",,\",,\",,,,,a~~~~~~~a,,,...............~~~~~~~~~~~~~~~a,,,,,,,,,,\"a~~~~~~~a\"\"\"\"\"\"\"\"uuuuuuu,,,,#|,,,\"\"aaa~~~a.a,#,,,,,,,,,^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~NNN\",,|,,\"\",,,,,,,,,\",\"#a~~~~~~~a,,\",,,,hh.h,hh,,l.~~~~~~~~~~~~~~aa,,,,,,\"$#,,a~~~~~~~a\"\"\"\"\"\"\"\"\"\"#####,,,,,|,,,\"\"aaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^f~~~~~~~~~~~~~~~~~~~~~NNN,,#|,#,m,,,,,,,,,,,,#a~~~~~~~a,,,hh,,,,.,hh,,,,.aa~~~~~~~~~~~aa,,,,,,,,,,,,a~~~~~~~a\"\"\"#############,,,,|,,,\"\"aaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^~~~~~~~~~~..BBBBBBB~~~~NNmmm|mmmmmmm,,\"#,,,b,,a~~~~~~~a,,,hhh,,,.l,,,,,,.,aaa~~~~~~~~#a,#\",,,,,,,,#,a~~~~~~~a\"\"\"#############..,,|,,,\"\"aaa~~~a.a,,,,l,,,,,,^^#",
      "#^^^~~~~~~~~~~BBBBBBBBB~~~~NNNmm|mmmmmmmmm,,,,,,,,a~~~~~~~a,,,h,h,,,.hh,h,,,.,,,#a#~~aaaa#\",,,,#\",\"#,,,,a~~~~~~~a\"\"\"#^#8888888#^#..,,|,,j\"\"aaa~~~a.a,,h,.,,,,,,^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~NNmmm|mmmmmmmmm,,\",,,,,a~~~~~~~a\",,,,h,,,.,,h,,hh.,,,,,aa#a,,,\",\",\",,\",\",,,#,a~~~~~~~a\"\"\"###8888888###,,,,|,,,\"\"aaa~~~a.a,,h,.,,h,,,^^#",
      "#^^^a~~~~~~~~~~~~~~~~~~~~~~~NNmm|mmmmmmmmm,##\",,\",a~~~~~~~a\"\",,h,,,h.,,,,,,,.eeeeee,,,#,,,\",,\",,j\",,,\",,a~~~~~~~a\"\"\"###8888888###,,,#|#,,\"\"aaa~~~a.a,hih.hh,,,,^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~Nmmm|mmmmmmmmmm,#,,,,,a~~~~~~~a,,,,,,,h,.,,,,,ee.eeeeeeee,,\"\",,,,\"\",,\",,,,,\"a~~~~~~~a\"\"\"^#^8888888^#^,,,,|,,,\"\"aaa~~~a.ah,,,.,,hh,,^^#",
      "#^^^f~~~~~~~~~~~~~~~~~BBBBBNN...|...mmmmmmm,\",,\",,a~~~~~~~a,#,,,,,,\",c,\",,ee.eeeeeeee,,\",,,#\",,,#,\"#,,,,a~~~~~~~ac\"\"###8888888###,,,,|,,,\"\"aaa~~~a.a,h,hI,,,,,,^^#",
      "#^^^#a~~~~~~~~~~~~~~~~BBBBNNN...|..mmmmmmmm\",,,,,\"a~~~~~~~a,,,,,\",,,,,,,,\"ee.eeeeeeee,,,,,,\",,,,,,,,\",,,a~~~~~~~a\"\"\"###^^^7^^^###,,,,|,,,\"\"aaa~~~a.ajhhh.mlhh,,^^#",
      "#^^^,f~~~~~~~~~~~~~~~~~~~NNNNmmm|mmmmmmmmm#,,,,\",,a~~~~~~~a,#############,eec....eeeee,,,,,,,,,,,\",,,,,,a~~~~~~~a####^#^#^.^#^#^#,,#,|,,,\"\"aaa~~~a...........,,^^#",
      "#^^^,aa~~~~~~~~~~~~~~~~NNNNNmmmm|mmmmmmmm,m,\",\",,,a~~~~~~~a,#############,ee....eeeee\"\",\"F\"#,,,\",,,,,,,,a~~~~~~~a########^.^#####,,,,|,,,\"\"aaa~~~a.almmm.mmm,,,^^#",
      "#^^^,,aa#aa~~~~~~~~~~aaNNNNNmmmm|mmmmmmmm\",,,\",,,#a~~~~~~~a,#^#8888888#^#,ee.eeeeeeeFFFFFFFFFF#,,\",\",\",,a~~~~~~~a,#######^.^#####,,,,|,,,\"\"aaa~~~a.ammmm.mmmh,,^^#",
      "#^^^,,L\",Caa#~#aa##aaa,,,,,\",#mm|mmmmmmm,FF,,,,,\",a~~~~~~~a,###8888888###,,e.eeeeeeFFFFFVFFFFFF\",,,,,\"\",a~~~~~~~a,,,,#,#,#.,,,,,,#,,#|#,,\"\"aaa~~~a.ahmmm.mmmm,,^^#",
      "#^^^,,ZNNNNN....................|...........F,F,,,a~~~~~~~a,###8888888###,,,.eeeeeFFFFVVVVVVFFFFF,,,,,,,a~~~~~~~a,,,,,,,,,.,,,,,,,,,,|,,,\"\"aaa~~~a.ah,mm.mmm,,,^^#",
      "#^^^,,NNZNNN....................|...........FFFFF,a~~~~~~~a,^#^8888888^#^,,,.\"ee,FFFFFVVVVVVVFFFF,,,,,,,a~~~~~~~a,#,,,,,,,,,,,,,,,,,,|,,,\"\"aaa~~~a.ah,,h.h,h,,,^^#",
      "#^^^,\"NNN,ZN..NNNNNZNNNNNNNNZ,,\"|,,\",FFFFF..FFFF,\"a~~~~~~~a,###8888888###,,,...............VVVLFFF##,,,,a~~~~~~~a,,,,,,,,,,,,,,,NC,,N|,,,\"\"aaa~~~a.a,hhh.,h,,,,^^#",
      "#^^^,\"NNNNNN..NNNNNNNZNNNNNNN,,,|\",\"FFFFVV..VFFFF,a~~~~~~~a,###^^^7^^^###\"#,..............VVVFFFF,,,,,,\"a~~~~~~~a,,,,,#,,,,,NNNNNNNNN|NN,\"\"aaa~~~a.a,,hl.hhh,,,^^#",
      "#^^^,,NNNNNN..ZNNNNNNNNZNNNNN\"\",|,\",FFFVVVVVVVFFFFa~~~~~~~a,#^#^#^.^#^#^#,,,.,,,,,,FFFVVVVVVFFFFF,,,,,,,a~~~~~~~a##,,,,,,,,NNNNNNNNNN|NNNNNaaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,,NZNNNN..NNZNNNNNNNNZNNN,,,|\",,FFLFVVVVVFFFFFa~~~~~~~a\"#####^.^#####\"\",.\"\",,#,FFFFFVVFFFFF\",,,,,,b,a~~~~~~~a,,,,,,,,NNNNNNNNNNNN|NNNNNaaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,\"NNNZNN..NNNNZNNNNNNNNZN,,,|,,jFFFFFFFVFFFFF,a~~~~~~~a\"#####^.^#####,,#.,,\",,,,FFFFFFFFF,,,,,,,,\",,a~~~~~~~a,,,,#,,NNNNNNNNNNNNN|NNNNNaaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,,NNNNNZNNNNNNNNZNNNNNNNN\",,|,\",,FFFFFFFFFFF\",a~~~~~~~a\",,\",,,.,\"\",\",,,#.,,,#\"\",,#\"#F,F,,,,#,,\",,,,,a~~~~~~~a,,,,,,,,NNNNNNNNNLNN|NNNNNaaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,,NNNNNNNZNNNNNNNNZNNNNNN#,,|,\"\"\",#FFFFFFF,#\",a~~~~~~~a,\"#,,,,.,\",,#,,,,.,$,,,#,,,,,,,,,\",,,,j,\",,,,a~~~~~~~a,,,,,,,NNNNNNNNNNNNN|NNNNNaaa~~~a.a,,,,,,,,,#,^^#",
      "#^^^,,ZNNNNNNNNZNNNNNNNNZNNNN,,,|,,\",,,\"FF,#\"\",#,,a~~~~~~~a,,,,,\"#,,,,,,,,,,.,,,,#,,#,\"#,,#,,,\",,#,,,,,,a~~~~~~~a,,,,,,,,NNNNNNNNNNNN|NNNNNaaa~~~a.a,,,,,,#,,,,^^#",
      "#^^^,,NNZNNNNNNNNZNNNNNNNNZNN,\",|,,##,,\",,,\"#\"\",,,a~~~~~~~a#,,,\",#,\",,,,\",\",.,,\",,\"\",,,,,,#,#,,\",#,,,\",,a~~~~~~~a,,,,,,,,,NNNNNNNNNNN|NNNNNaaa~~~a.a##,,,,,,,,,^^#",
      "#^^^#,NNNNZNNNNNNNNZNNNNNNNNZ,,,|,,\",\",,,,,,,,,,,,a~~~~~~~a###,,\",,,,,,,,#,,.,,,\",,#,,,,,,,\",,,,#,,,,,,,a~~~~~~~a,,,,,,,,,,,NNNNNNNNN|NNZNNaca~~~a.a,,,,,,,,,,,^^#",
      "#^^^,cNNNNNNZNNNNNNNNZNNNNNNN,,,|,,,#,,#,,,,#,,,##a~~~~~~~a,#,,,,\"#\",,,,,##,.\",,,,\"\",\",,,,,,,,,,#,,,,,,,a~~~~~~~a#,,,,#,,,,,,,,NNZNNN|NNNNZaaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,\"\",,,##,,,,,,,\",#,,,,,,,,,,|,,,,,\",\",,,,,,$,,a~~~~~~~a,\",\",\"\",c#,,,,,\",.,\",,,,\",,,,,,,,,#,,,,,,,,,,a~~~~~~~a,,,,,,,,,,,,,,#,NNZN|,,,\"\"aaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,\",\"\",\"\",,,,,,,,,#,,\",,,,\"\"#|,,,\",,,\",,\",\",\",#a~~~~~~~a,,,,,,,,\",,,,,,,,.,,,,,,\",\",,,,,\",,,,\",,#,,#,a~~~~~~~a,,,,,,,#,,,,,,,,,,,,|,,,\"\"aaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,,,\",\",,\"\",,,#,,,#,,,,,,,,\"#|,,,\",,\"\",,\",,,,,#a~~~~~~~a,,,#,\"b,,,,,,,,,,.,,\",,,,,#,,\",\",,,,,,,\"\",,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,|,,,\"\"aaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,#,,#,,,\",,,,\"#,,,,\",,,\"#,,\"|,,,\"#j\"\"\",#,,#,,\"a~~~~~~~a\",,,,,,,\",,,,,,,,.,,,#,,,,#,,,,,,,,,,,,,,,,\",a~~~~~~~a,,,,,,,,,,,,,,,,,,,,|,,,\"\"aaa~~~a.a,,,,,,,c,,,^^#",
      "#^^^,,,,,,,\"\",,,\",,,,,,#\",,\"\",,,|,,,,,#,,\",,,,\"\"\",a~~~~~~~a,,,,,,,,,\",,\",,,#.,\",,,,,,#,,,,,\"\"##,,\",,,,,\"a~~~~~~~a,,,,,,,,,,,,,,,,,,,,|,,,\"\"aaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,,,,\",,\",,,\",,,\",,\",,\",,,,#,|,,,,,,,,,,,,,,,\",a~~~~~~~a,,,\",,,,,,,,,,,#,.\",,,\"\"\"\"#,,,,,\"\",,,,\",,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,|,,,\"\"aaa~~~a.a,,,,,,,,,,,^^#",
      "#^^^,,\"\",,,,\",\",,\",,,#\",,,,,\",,#|\",,,,\",#,\",,,,,\",a~~~~~~~a,,,,,,,,,,,,,,\",#.,#,,,,,\",,\",,,,\",,\",,,,\"#,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,|,,,\"\"ama~~~a.m,,,,,,,,,,,^^#",
      "#^^^,,,,,\",,,,,#,,,\",,,,NN,N,#,,|,\",,,\",,\",,,,\",,,a~~~~~~~a,,,,,,,,,,,\",,\",\".,,,,,,,,,,\",,,,,,,,,,,,,,,\"a~~~~~~~a,,,,,,,,,,,,,,,,,,,,|,,,\"\"mma~~~a.m,,,,,,,,,,,^^#",
      "#^^^,\",,,,,\"##N#,,,N,NNNNNN,N\",,|N\",,,,,\",\",,,,\",,a~~~~~~~a,,,,,,,,,,,\"\"\",,,.,,\"\"#,\",,,,#,,,#,,,#\",,,#,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,|,,,,mmmaaaaa.mm,,,,,,,,,,^^#",
      "#^^^,,,,,,,,\"\",,,NNNNNNNNNNNNNNN|,,,,,,#\",,,\",,\",,a~~~~~~~a\",#,,,\",,,\",,,,\",.,,,,,,,,,,\"\"\",,,,\",,,,,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|.............mm,,,,,,,,,,^^#",
      "#^^^,,\",,,,,N\"NNNNNNNNNNNNNNNNNN|NNN,,,,,,,,,#,,,\"a~~~~~~~a,,,,,,,,#\",\",,\",,.,,,,,,,\",\"#,#,,,#,,,,j,\",,#a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,mmmmmmm,i,b,,,,,,,,^^#",
      "#^^^,,,,,,NN,NNNNNNNNNNNNNNNNNNi|NN,,,,,,\",,,,\",,,a~~~~~~~a,,,,,,,,,,\"\",,,,,.,#,#,,,,,,\",,,#,,,,,,,,\",\"\"a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,,,,,,,,,,,,,,,,,,,,^^#",
      "#^^^,,,,,NNNNNNNNNNNNNNNNNNNNNNN|NNNNNNN,,,,,,,,\",a~~~~~~~a,#,,,,,,,\",,,#,#,.\",,,,,,,,,#\",,,,,,,,,,,,,#\"a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,,,,,,,,M,,,,,,,,,,,^^#",
      "#^^^,,\",,NNNNNNNNNNNNNNNNNNNNNNN|NNNNNNN,\"\",,,,\",,a~~~~~~~a,,,,,,,,,,,#,,#,,.,,,,,,aaaaa,,,,\",,#,,,,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,,,,,,,MMM,,,,,,,,,,^^#",
      "#^^^,,,,,NNNNNNNNNNNNNNNNNNNNNNN|NNNNNNNN,#,,,,,,,a~~~~~~~a,##,,#\",,,,#,,,,,.,aaaaaa~a~aa,,,,,,,,,,,\",\",a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,,,,,,,MMM,,,,,,,,,,^^#",
      "#^^^,,,,NNNNNNNNNNNNNNNNNNNNNNNN|NNNNNNN,,\",,#,,,,a~~~~~~~a,,,,,,,,,\",,,,\",\".,a~i~~~~~~~aaa,,,,,,,,\",,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,,,,,,MMMM,,,,,,,,,,^^#",
      "#^^^,,,NNNNNNNNNNNNNNNNNNNNNNNNN|NNNNNNNNN,,,\",,,,a~~~~~~~a,,,,,\",,,,,,,,,,,,a#~~~~~~~~~~~aa,,,,,,,,\",,\"a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,,M,,,MMMMM,,MM,,,,,^^#",
      "#^^^,N,NNNNNNNNNNNNNNNNNNNNNNNNN|NNNNNNNNNN,\",\",,,a~~~~~~~a,,,,#,,,,#,##,,#aa#~~~~~~~~~~~~~aa\",,,,#,,,#,a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,MMMMMMMMMMMMMMM,j,,^^#",
      "#^^^,\",NNNNNNNNNNNNNNNNNNNNNNNNN|NNNNNNNNNN,,,,,\",a~~~~~~~a,,,,,,,,\",,,,j,,a~~~~~~~~~~~~~~~~a,,,,#,,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,,MMMMMMMMMMMMMMM,,,,^^#",
      "#^^^,,NNNNNNNNNNNNNNNNNNLNNNNNNN|NNNNNNNNN,\"\",,,,\"a~~~~~~~a,,,,\"\",,\",,\",\",,a~~~~~~~~~~~~~~~~a,,,,,,,,,\",a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,MMMMMMMMMMMMMMMM,,,,^^#",
      "#^^^,c,NNNNNNNNNNNNNNNNNNNNNNNNN|NNNNNNNNN\"\"\",,,,\"a~~~~~~~a,,c,,,,\",,#,,#,,aa~~~~~~~~~~~~~~~#,,,,\",,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,,MMMMMMMMMMMMMMMMM,,,^^#",
      "#^^^,\"#NNNNNNNNNNNNNNNNNNNNNNNNN|NNNNNNNNNN,,\",\",,a~~~~~~~a,,\"\",,,\",,,,,,,,,a~~~~~~~~~~~~~~aa,\",#\"\"\",,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,MMMMMMMMMMMMMMMMMM,,,^^#",
      "#^^^,,,NNNNNNNNNNNNNNNNNNNNNNNNN|NNNNNNNNN,#,,,#,\"a~~~~~~~a,,,,,,,,,,\",,\",,#aaa~~~~~~~~~~~~a,,,,,,,,,,\"#a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,,,MMMMMMMMMMMMMMMMMM,,,^^#",
      "#^^^,,,#\"NNNNNNNNNNNNNNNNNNNNNNN|NNNNNNNN#,,,,,\",\"a~~~~~~~a,,,,\",,,,,\",\"\",,,,,aa~~~~~~~~~a##,,,,,,,\",,\",a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|,,MMMMMMMMMMMMMMMMMMMMM,,^^#",
      "#^^^,\"#############NNNNNNNNNNNNN|NNNNNNNN,,,,,\",,,a~~~~~~~a,##############,\"\"\",aaaaa~aaaaa,,,,\",\",,,b,,,a~~~~~~~a,#############,,,,,.|,MMMMMMMMMMMMMMMMMMMMMMM,^^#",
      "#^^^,,#############NNNNNNNNNNNNN|NNNNNNN,,,,,\",#\",a~~~~~~~a,#############,,#\",,,,\"\"jaa\",\",$,,,,,,,,,,,\",a~~~~~~~a,#############,,,,,.|MMMMMMMMMMMMMMMMMMMMMMMMM^^#",
      "#^^^,,#^#8888888#^#NNNNNNNNNNNNN|NNNNNN,,,#\",,,,,,a~~~~~~~a,#^#8888888#^#\",,,,,,,\"#\"\"\"\",,,,,\",#\",,,,,#,,a~~~~~~~a,#^#8888888#^#,,,,,.|MMMMMMMMMMMMMMMMMMMMMMMMM^^#",
      "#^^^,,###8888888###N$NNNNNNNNNNN|NNNNNN,\",,,,,\"#\",a~~~~~~~a^###8888888###,^^^^^^^^^,^#,^^^^^^^,^,^^,^^^,a~~~~~~~a,###8888888###,,,,,.|MMMMMMMMMMMMMMMMMMMMMMMMM^^#",
      "#^^^,,###8888888###NNNNNNNNNNNNN|NNN#,,,,,,,,,,,,,a~~~~~~~a,###8888888###^\"^^,^^,^^^^^^\"^^,^##^^^^^^^^^,a~~~~~~~a,###8888888###,,,,,.|,,,,$,,,,,,,,,,,,,,,,,,,,^^#",
      "#^^^,,^#^8888888^#^NNNNNNNNNNNNN|N\"N,,,,,\"\",,,,,,,a~~~~~~~a^^#^8888888^#^^,^^,^\",^^^,^^^^^^,^^\"\"^^,^^^^,a~~~~~~~a,^#^8888888^#^,,,,,.|,,,,,,,,,,,,,,,,,,,,,,,,,^^#",
      "#^^^,,###8888888###NNNNNNNNNNNNN|,#,,,,##,,,#,,,,,a~~~~~~~a^###8888888###,^^^,,^^^^,^^^^,^^^\",^^^^^^^^^,a~~~~~~~a,###8888888###,,,,,.|,,,,,,,,,,,,,,,,,,,,,,,,,^^#",
      "#^^^,,###^^^7^^^###NN,NNN,,,,,N\"|,#,,\",#,,,\"#,,\"\",a~~~~~~~a,###^^^7^^^###^^^^^^^^^^^\"^^^\"^^#^^^,^^,^^^^^a~~~~~~~a,###^^^7^^^###,,,,,.|,,,,,,,,,,,F,F,,,,,,,b,,,^^#",
      "#^^^,\"#^#^#^.^#^#^#,,,,,,,,,,,,#|,,,,,,,,#,,,\",,,,a~~~~~~~aN#^#^#^.^#^#^#NNN\",ZNNNNNNNNZNNNNNNNNZNN#NN,Na~~~~~~~a,#^#^#^.^#^#^#,,,,,.|i,,,,,,FFFFFFFFFFFF,,,,,,^^#",
      "#^^^,,#####^.^#####\",,,,,#,\",,,c|,,,,\",\",,,,\",,,\",a~~~~~~~a######^.^#####NN,NNNN,\"NNNNN,,Z,N,NNNN\"ZNNNN,a~~~~~~~a,#####^.^#####,,,,,.+v+.....................,,^^#",
      "#^^^,,#####^.^#####,,\",,\",,,,,\",|\"\",\",,,,\",,,,,,,,a~~~~~~~aN#####^.^#####,,N,\"\"NNNZNNNNNNNNZNNNNNN\"NZNN,a~~~~~~~a,#####^.^#####,,,,,,,,|,,FFFFFFFFLFFFFFFFFF,,,^^#",
      "#^^^,,,,,,,\".\"\",,,,#,,,,,\",\",,,,|,,,,#j,,\",\"\",,,,,a~~~~~~~a,NNNNN\".NNN,NNN,ZNNN,,NN,ZN,\"NNNNNZ,,NNNNNNZNa~~~~~~~a,,,,,,,.,,,,,,,,,,,,,,|,,,FFFFFFFFFFFFFFFF,,,,^^#",
      "#^^^,\"#,\"#,,,,#,,,,,,,,,,,,##b,,|\"#\",\",\",,,,,\"\",\",a~~~~~~~aZN,N,N\"NNZNNNNNN,NZNNj,NNN,,NNNNN,NN,NNNNNN,Na~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,|,,,,FFFFFFFFFFFF,,,,,,,^^#",
      "#^^^,\",,,,,,,,,,\",,#,,,\",,,,,,,,|,,\",#\"#,\",,\",,,,,a~~~~~~~aNN,,NNN,\"NNZNNNNNNN,ZNNNNN#\"NZN,NNNNNNZN,NNN,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,c,|,,,,,,,,,,F,F,,,,,,,,,,^^#",
      "#^^^,\",,,,\",\"\",\",\",,,,#,,,,\"\"\"\"\"|,\",,,,,,##\",#,,,\"a~~~~~~~aNN,NZNNN,N\"NN,NNN,NNNNZNNNNNNNNZNNNN#N,,Z,NN,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,|,,,,,,,,,,,,,,,,,,,,,,,^^#",
      "#^^^,,,,,,,,,,,,,,,,,,,,,i,,+vvv+,,,,,,,,,,,,,,,,$a~~~~~~~a,,,,,,,,,,,,,,,,,,,,,i,,,,,,,,,,,,,,,,,,,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,,i|,,,,,,,,,,,,,,,,,,,,,,,^^#",
      "##########################,,|####################################################,,,###################################################|,,########################",
      "##########################,,|####################################################,,,###################################################|,,########################",
      "#^^^,,,,,,,,,,,,,,,,,,,,,,,,|i,,,,,,,,,,,,,,,,,,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,,,,i,,,,,,,,2222.aa~~~aa~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,|,,i,,,,,,,,,,a~~a,,,,,,^^#",
      "#^^^,,,,,,,,,,,,,,,,,,,,,,,,|,,,,,,,,,,,,,,,,,,,,,a~~~~~~~a,#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,i2222.aa~~~aa~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,|,,,\"#,#\"#\",,#a~~a#####,^^#",
      "#^^^,,.............,,,#,,,,,|,,#,\"\"\"\"\"\"\",,,,,,,,,,a~~~~~~~a........................................a~~~aa~~~~~~~a,,,......+vvvvvvvvvvvv+,#,,,\"#####\",#a~~a####,^^#",
      "#^^^,,.............,,,,,,,,,|,,,,\"\"\"\"\"\"aaaaaaaaaaaa~~~~~~~a................,,,..,,,,,,,#,,,,,,,,,aaa~~~aa~~~~~~~a,,c......|........,WWW,,,,###\",#,#,\"#a~~a#####^^#",
      "#^^^,,.............,,#,#,,,,|,,,,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a,\",\"\"\"\",\",,,\",..,,,..@,,,i,JKJ,ddDddi,aaa~~~aa~~~~~~~a,,,......|........#####,,,\"#,,\",##\"##a~~a#####^^#",
      "#^^^,,...pq........,,,,,,,,,|,,,,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a#g\"#g#\"\"\"#g\"#.,.,,,..,,,,,,,,,,,,,,,,,aaa~~~aa~~~~~~~a,,,...pq.|.....W..#######,,,###\"#,,##a~~a#####^^#",
      "#^^^#,...Pr........,,#,,,,,c|,,,,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a.\"\"\"#\"##\"#\"#.\"#.,,,..................,aaa~~~aa~~~~~~~a,,,...Pr.|.....i..##########,,\"\",#,#a~~a######^^#",
      "#^^^,,.............,,#,,,,,,|,,,,\"\"\"\"\"ba~~~~~~~~~~a~~~~~~~a\".*\"#\"#\"\"#g*\"\"\".,i,...,,,c,,.,,,,,,..,aaa~~~aa~~~~~~~a,,,......|........\"#############,#,aa~~a##,,*,^^#",
      "#^^^,,.......i.....c,,,,,#,,|,#,,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a\"\".\"\"\"#\"\"\".\"\"\"#.,,,..,il#*n,.,n*#l.,.,aaa~~~aa~~~~~~~a,,#......|........\"\"\"\"\"\"#######,,##a~~a###*,.,^^#",
      "#^^^,,.............,,l,,,,,l|,,,,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a\"#\".\"\"\"##.,#\"\"\"......,,.,g,*.*,g#.,,.,aaa~~~aa~~~~~~~a,,,......|........\"\"\"\"\"\"\"\"#####,\",a~~a####,,.,^^#",
      "#^^^,,u,u,ul.+vvvvvvvvvvvvvv+....\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~ac#\",.....,\"#\"##.,pq..##,.,*#.#*,.,##.,aaa~~~aa~~~~~~~a,,,......|........\"\"\"\"\"\"\"\"####,#,aa~~a######.#^^#",
      "#^^^uuuuuuuu.|,,hhi.,,.,,.,,,h,.h\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a\"*#g.....\"\"\"\"\"#.iPr..,*g,.,t.t,.,g*,.,aia~~~aa~~~~~~~a,,,......|.......i\"\"\"\"\"\"\"\"\"\"#####a~~a#######.#^^#",
      "#^^^uuuuuuuu.|,,,h,.,s.,,.hhh,,.,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a####..O..\"####\".,,,,,#n,*,.....,*,n#.,aaa~~~aa~~~~~~~a,,,,,,l,.|..................####,a~~a#######.#^^#",
      "#^^^uuLuuuuu.|uh,,,...*...I,h,,.,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a\"#\"#.....\"g\"g\"#.QQGQQ,,*#t.....t#*,,.,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.hlh.,,.l,.h,,lh.,###,,a~~a#######.#^^#",
      "#^^^uuuuuuuu.|uh,,h.,,.,,.h,hhh.,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~aXXX\".....\"##\"\"#.,,,.........z........,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.h,h.,s.s,.,,,,,.h#i##,a~~aa######.#^^#",
      "#^^^uuuu.....|u,hlh.s,.l,.,h,hl.h\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~aXXX.\",\",,.#\"\"\"\".i,#..,,*,t.....t,*,,.,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|c,,,...*...Ih,,,.,,##,##a~~a######\",^^#",
      "#^^^uuuu..i..|...................\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~aXXX\"\"#\"g\"\".*\"\"\".,,,..#n,*,.....,*,n#.,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.h,h.,,.,,.,h,,,.,\"##,u,a~~a#\"###,,,^^#",
      "#^^^uuuuuuuu.|u,h,h.,,,h,.,,,,h.,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~aXXX#\"\"g\"\"\"L.\"#\".,,,..,*g,.,t.t,.,g*,.,aaa~~~aa~~~~~~~a,.c\"\"\".\".|.,,h.s,.,,.,,hhh.h,uuuuuaa~~aa\",\"##,^^#",
      "#^^^uuuuuuiu.|,h,,h.h,h,,.,h,,h.,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a.\"\"\"#\"###\"\"\".g\"c,,#..##,.,*#.#*,.###.,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|..................uuuuuuuaa~~a###,#,^^#",
      "#^^^uuuuuuuu.|,,,,,.,,,h,.,,h,,.,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a\"\"#\"#\"\"\"\"\"\"\"\".#.,,,..,,.,g,*.*,g,.,,.,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.lh,.,,l,,.,hhl,.uuuuuuuuua~~aa#\"#\",^^#",
      "#^^^,,,u\"\"\"\".|....................\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a................,,,..#.l#*n,.,n*#l.#.,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.,,,.,,h,,.,,,,,.uuuuuuuuuaa~~a####,^^#",
      "#^^^,,,,\"\"\"\".|...................\"\"\"L\"\"a~~~~~~~~~~a~~~~~~~a,,,,,,.,,,,,,,,,,,,...,,#,#,.,#,#,,..,aaa~~~aa~~~~~~~a,.\"\"\"b.\".|............................BB..#,#,^^#",
      "#^^^,,#\",\"\"\".|...................\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a#,,,,#.,,,,,,,,,,,,..................,aca~~~aa~~~~~~~a,.\"\"\"\".\".|........................uuua~~au,#\",^^#",
      "#^^^,,,,\"\"\"\".|hl,,,.hl,,,.hl,,,.aa\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a,,,,,#.,#,,,,,,,,,,..,,,,,XXXX,,,,,,,,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.,,,.,hhh,...h,,.uuuuuu.uuaa~~a#,##,^^#",
      "#^^^,,,,,\"\"\".|,,,,h.h,,,,.,,aaa.~aaaaa\"a~~~~~~~~~~a~~~~~~~a,,,#,,.,,,,,,,,,,,,..,,,*,XXXX,,*,,,,,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|..................uuuuu.uua~~aa\"\",,,^^#",
      "#^^^,,,,,,\"c.|hh,,,.,,,,,.hha~~.~~~~~a\"a~~~~~~~~~~a~~~~~~~a,,,#,,.,b,,,,,,,,,,..,,#,,XXXX,,,,,,,,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.hl,.,,FhF...FF,.uuuuuucuaa~~au#\"##,^^#",
      "#^^^,,,,,,,,.|,,,,,.,,,,,.aa~~~.~~~~~a\"a~~~~~~~~~~a~~~~~~~a,,,,,,.,,,,,,,,,,,,..,,,*,XXXX#,*,,,,,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.h,,.h,FFF...FFF.uuuuuuuaa~~aa###,#,^^#",
      "#^^^,#,,,,,,.|,h,,,.hhhhh.a~~~~.~~~~~a\"a~~~~~~~~~~a~~~~~~~a,,,,,,.,,,,,,,,,,,#..,n,,l,,,,,l,,n,,,baa~~~aa~~~~~~~a,.\"\"\"\".\".|.,,,.,FLFF...FFF.F,#uuuua~~aa###\",#,^^#",
      "#^^^,,,,,,,,.|...................~~~~a\"a~~~~~~~~~~a~~~~~~~a,#,,,,.,,,,,,,,,,,,..,,,i,Q,,,,,,,,,,,aaa~~~aa~~~~~~~a,.\"\"\"\".\".|.,h,.FFFFF...FFF.FF###\"aa~~a##,,,,,,^^#",
      "#^^^,,,,,,,l.|h,hl,,h,,lhh,h~~~~~~~~aa\"a~~~~~~~~~~a~~~~~~~a.......................................aa~~~aa~~~~~~~a,.\"\"\"\".\".|.h,,.FFFFF...FFF.FF#,##a~~aa\",#,#\",,^^#",
      "#^^^,,,,,b,,.|,,,,,,,,,eeeeaaaaaaaaaa\"\"a~~~~~~~~~~a~~~~~~~a\",\".\",,\",.,\",,,b\"\",..aaaaa.a,\"\"i,.\"\"\"\".aa~~~aa~~~~~~~a,.\"\"\"\".\".|..................F,#\"\"a~~a#,#\"##,,,^^#",
      "#^^^,,,,#,,,.|,,,,,,,,eeeeeeeeee,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a\"\"\".\"##,#.\"##\"#.aaa..aaaaa.aaaa\"\".mm#,.aa~~~aa~~~~~~~a,.\"\"\"\".\"l|.,,,lFFFFFFFFFFFFF##\"##a~~a,#\"#,#,\",^^#",
      "#^^^,,,,,,,,.|,,,,,,,,eeeeeeeeeee\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a\"##.,$###.#\"\"#a.aaaBB~~~~~B~aaaaa.mm#m.aa~~~aa~~~~~~~a,.\"\"\"\".\".|.\"\".\"\"FF.FFFF.FFF\"#,#,#a~~aa#####\"#,^^#",
      "#^^^,,,,,,,,.|,,,,,,,,eeeeeeeeeee\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~aaa#.\"#\"#\".\"aaaa.~~~BB~~~~~B~~~~aa.aamm.aa~~~aa~~~~~~~a,.\"\"\"\".\".|.\"\".\"\"\"F.FFFF.F\"\"\"#,#,##a~~a####\"##,^^#",
      "#^^^#,,,,,,,.|...............eeee\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~aaaa.aaaaa.aaaa~B~~~BB~~~~~B~~~~~~.aaaa.aa~~~aa~~~~~~~a,.\"\"\"\".\".|.\"\".\"\"\"\".\"\"F\".\"\"\"\"#\"\"###a~~a#,#,#,#,^^#",
      "#^^^,,,,,,,,.|..............eeeee\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a~~a.aaaaa.a~~~~B~~~..aaaaa.a~~~~~B~~aa.aa~~~aa~~~~~~~a,.\"\"\"\".\".|.\"\".\"\"\"\".\"\"\"\".\"\"\"\"\"\"\"\"\"\"#a~~aa##,##,^^#",
      "#^^^,,,,,,,,.|,,,,,,,,,eeeeeeeeee\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a~~~B~~~~~B~~~~~Baaa..aaaaa.aaaa~~B~~~~B~~~~~aa~~~~~~~a,.\"\"\"\".\".|.\"\".\"\"\"\".\"\"\"\".\"\"\"\"\"\",#\",\"#a~~a##,,\",^^#",
      "#^^^,,,,,,,,.|,,,,,,#,#eeeeeeeee,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~a~~~B~~~~~B~~~~a.aaa..##\",#.\"aaaaaB~~~~B~~~~~aa~~~~~~~a,.\"\"\"\".\".|.\"\".\"\"\"\".\"\"\"\".\"\"\"\"\"\",#,,,#a~~a#\",##^^^#",
      "#^^^,,,,,,,,.|#,,,#,,,,eeeeeeee,,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~aaa~B~~~~~B~aaaa.\"##..,1111,,\"#\"aa.aa~~B~~~~~aa~~~~~~~a,.\"\"\"\".\".|.\"\".\"\"\"\".\"\"\"\".\"\"\"\",#\"##,###a~~a#\"##^^^#",
      "#^^^,,,,,,,m.|,,,,,,M,,,,,e,e,,,,\"\"\"\"\"\"a~~~~~~~~~~a~~~~~~~aaaa.aaaaa.aaaa\".#\"\"..i1111i,\"\"#,\".aaaa.aa~~~aa~~~~~~~a,.\"\"\"\".\".|.\"\".\"\"\"\".\"\"\"\".\"\"\"\"#,\",##\"#,a~~a,#\"#^^^#",
      "#^^^,T#,mmmm.|m,#,,MMM,,,,,,,,,,,,,,,,,a~~~~~~~~~Ta~~~~~~~a.......................................aa~~~Ta~~~~~~~aT,,,i,,,.|.\"\".\"\"\"\".\"\"\"\".\"\"\"\"##,#,#,#,a#a#\"##T^^^#",
      "#^^^.........|....MMMMM.................BBBBBBBBBBaBBBBBBBa,,,,,,,,,,,.....,,,..........................aBBBBBBBa.........|...................................^^^#",
      "#^^^vvvvvvvvv+vvvvvvvvvvvvvvvvvvvvvvvvvvBBBBBBBBBBvBBBBBBBvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv+vvvvBBBBBBBvvvvvvvvvv+vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv^^^#",
      "#^^^,immmmmm..mMMMMMMMMM,,Yi,,,,,,,,,,,a~~~~~~~~~ia~~~~~~~a,,i\",,\"#,,,,,,,..R.\"#\"#i,ii..............|..ia~~~~~~~ai####,,,,.\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"Yi\"\"\"\"\",######,#,,\"i^^^#",
      "#^^^,mmmmmmm..MMMMMMMMMMM,,,##,,,,,,,c,a~~~~~~~~~~a~~~~~~~aaaaaa#aa#aa#aaa,..\"#\"\"#,#.333333.333333.u|uuua~~~~~~~a,,*,,,#\"#.\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"NNNN\"###,###\"^^^#",
      "#^^^mmmmmmmm..MMMMMMMMMMM,,,,,#,,#,,,,,#~~~~~~~~~~a~~~~~~~a~~~~~~~~~~~~~~....i..eeee.333333.333333.u|uuua~~~~~~~a...,*#,,,.\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"NZNN\",,####\"#^^^#",
      "#^^^,mmmmmmm..MMMMMMMMMMM...,,,,.,,,,,,a~~~~~~~~~~a~~~~~~~a~~~~~~~~~~~~~~......eeeLe.3366666666633.u|uuua~~~~~~~a,,*,,,#\",.\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"NNNZ#\"\",#,#,,^^^#",
      "#^^^,mimmmmm...i............,,,,.,,,,,,a~~~~~~~~~~a~~~~~~~a~~~~~~~~~~~~~~..,aaaaaaee.3366666666633.u|uuua~~~~~~~a######,,\".\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"NNNN#,#\"e#,\"\"^^^#",
      "#^^^#mmm.mmmmmmmmm,,l,,,,,..l,,,.,,,,,,a~~~~~~~~~~a~~~~~~~a~~~wwwwwwwww~..\"##~ia~aae.3366666666633.u|uuua~~~~~~~a######\"##.\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"NNNNeeeeeee,e^^^#",
      "#^^^,,hm.mmmmmmmm,,,,,,,,,..,,,j.,,,,,,a~~~~~~~~~~a~~~~~~~a~~~Uwwwwwwww...\"#aa~a~~aa...666666666...u|uuua~~~~~~~a#####\"###.\"#\"\"##,###,####\"\"N..NNNNNNeeeeeeeee,^^#",
      "#^^^,hhl.mmmmmMM,,,,,,,,,,C.,,,,.,,,,,,a~~~~~~~~~~a~~~~~~~a~~~wwwwwwwww..iaaaa#a~~~a.3366666666633.u|uuua~~~~~~~a#########.#\"\"\",,,,,,#\"\"##NNN..NNNNNeeeeeeeeeee^^#",
      "#^^^,,,,.mImm,MMM,,,,,,,,,.AAAA,.,,,,,,a~~~~~~~~~~a~~~~~~~a~~~~~~~~~~~..\"##~~aa##~~~.3366666666633.u|uuua~~~~~~~a#^^^##\"\"#.............b............eeeeeeeeeee^^#",
      "#^^^,,,h.,,,,,MMM,,,,,#,hh.AAAA,.,,,,,,a~~~~~~~~~~a~~~~~~~a~~~~~~~~~~..\"\"a~~~~#~a#~~.3366666666633.#|#b,a~~~~~~~a#^^^^##,,..........................eeeeeLeeeee^^#",
      "#^^^,,hh.,h,,MMMMM,,,,,,,h.AAAAi.hh,,,,a~~~~~~~~~~a~~~~~~~a~~~~~~~~~...\"\"a#~~~~~~~a~.333333.333333..|\",,a~~~~~~~a#^^^^,,,,.,,\",,,,,,,,,,,\",,N..NNNNeeeeeeeeeeee^^#",
      "#^^^,h,,.,h,,MMMMMM,,,,,,h.AAAA,.l,,,,,a~~~~~~~~~~a~~~~~~~a~~~~~~~~~..\"#######~~~~~~.333333.333333..|\"#,a~~~~~~~a#^^^^##\"#.#,,\"##\"\"#,\"###,##\"..NNNNNeeeeeeeeee,^^#",
      "#^^^,h,h.,,,MMMMMMM,,,,,,i.,i,,,.,,h,,,a~~~~~~~~~~a~~~~~~~a~~~~~~~~..\"\"########~~~~~...............\"|..\"a~~~~~~~a##^^^\",##.,ia#a\"#\"#,#\"##,,##..\"NN,#ceeeeeeeee,^^#",
      "#^^^,,,l.,MMMMMMMMMM,,,l,,.D,I,,.,hh,,,a~~~~~~~~~~a~~~~~~~a~~#####...#\"##########aa~~~~~~~~~~~a,..,m|,..a~~~~~~~a#^^^^\"\"#a.###~aL##\"##,\",\",#,..#####,e,eeeeee,,^^#",
      "#^^^,,,,,MMMMMMMMMMMM,,.............,,,a~~~~~~~~~~a~~~~~~~a#~#####,.##############aaa~~~~~~~~~aa..im|mm.a~~~~~~~a#^^^^aa#~.BBBBBBBB..,,##\"\"#,..,#\",\",,,,,#,\"\",,^^#",
      "#^^^,,,,MMMMMMMMMMMMM,,,,,.,,.,,.,,,,,,a~~~~~~~~~~a~~~~~~~a#~~#####.#####~~~~~~#~~#~~~~~~~~~~~~...mm|mm,a~~~~~~~a###^^a~~~~~~~~~~~~~.#a#,#,,,..,#,#\"#,##C#,###,^^#",
      "#^^^##,,MMMMMMMMMMMMM,,h,h.s,.sy.,h,,,,a~~~~~~~~~~a~~~~~~~aaaaI,,,,.#####~~~~~~~~~~~~~~~~~~~~~~...mm|mm,a~~~~~~~a,^^^^a~~~~~~~~~~~~~B~a\"#\"##,..,\"##^^^^^^^^^^^,^^#",
      "#^^^,,,MMMMMMMMMMMMMMM,,,h.ss.ls.,,,,,,a~~~~~~~~~~a~~~~~~~ah,l,,,h#.#####~~~~~~~~~~~~~~~~~~~~~~...mm|mmma~~~~~~~a#^^^^#~~~~~~~~~~~~~B~##,##,#..,##\"^^^^,^^^^^^,^^#",
      "#^^^,,,MMMMMMMMMMMMMMM,........y.hh,,,,a~~~~~~~~~~a~~~~~~~a,#...#,,B.....##*~.~~~~~~~~~~~~~~~~~...mm|mmma~~~~~~~a,\"^^^a~~~~~~~~~~~~~B~~a\"##,,..#,,,^^^^^^^^^^^,^^#",
      "#^^^,,MMMMMMMMMMMMMMMMMi,,.,,.,s.,,h,,,a~~~~~~~~~~a~~~~~~~a,.........~~~......,,####~~~~~~~~~~~a..mm|mm,a~~~~~~~a,^^^^~~~~~~~~~~~~~~B~##\"\"\"\"\"..#\"\",^^^^^^^^^^^,^^#",
      "#^^^,,MMMMMMMMMMMMMMMMMhh,.,s.sy.,h,,,,a~~~~~~~~~~a~~~~~~~a,..*......#~~~~~~~~~~~~~~~~~~~~~~~~~a..mm|mm,a~~~~~~~a,^$^^#a~~~~~~~~~~~~B~a\"#,,#\"..,#,,^^^^^^^^^^^,^^#",
      "#^^^##MMMMMMMMMMMMMMMMMlh,.ss.s,.,,,,,,a~~~~~~~~~~a~~~~~~~a,.i...,,..#####~~~#~~~~~~~~~~~~~~~~~a..mm|mm,a~~~~~~~a,^^^^,#~~~~~~~~~~~~B#a####a\"..,,##^^^^^^^^^^^,^^#",
      "#^^^,,,,,#,,,,,,,,,,,,,.............#,,a~~~~~~~~~~a~~~~~~~a,,...,#,..#####~~~~~~~~~~~~~~~~~~~~aa....|.,#a~~~~~~~a,^,^^\"a#~a~~~~~~~~~.aaa~a~##..a,,#^^^^^^^^^^^,^^#",
      "#^^^,,#,,,,,,,,,,,,,,,,,,,.,,l,,.,,l,,,a~~~~~~~~~~a~~~~~~~a,,l,,,,,.C#,##~~~~~~~~~.~~#~~~~~~~~a#....|.##a~~~~~~~a,^^^^#\"##a#~~##~#aa.~#~~~~~~~~aam#^^^^^^^^^^^,^^#",
      "#^^^,,,,,,,,,,,,,,,,,,,hh,.,h,,h.,h,,,#a~~~~~~~~~~a~~~~~~~ah,,h,,h,..#####~~~......,~~~~~~~aa#a.aa,~BBaaa~~~~~~~a,^^^^,#,,,##aaa#aa#B~~~~~~~~~~~aam^^^^^^^^^^^,^^#",
      "#^^^,,#,,,,,,,,,,,,,,,,,,,.,h,h,.,,,,,,a~~~~~~~~~~a~~~~~~~a######NN..N........,,,~~~~~~~#aa#aaa.a~~~|B~~a~~~~~~~a,^^^^#,\",,#\"#,##,a~B~~~~~~~~~~~~am^^^^^^^^^^^,^^#",
      "#^^^,,,,#,,,,,,,,,,,,,,.............,,,a~~~~~~~~~~a~~~~~~~a##NNNNNN..NNNNNNN,,##~~~~~~#~~~~~#~~.~~##|.##a~~~~~~~a,^#^^##\"#,#\"\"####a~B~~~~~~~~~~~~am^^^^^^^^^^^,^^#",
      "#^^^,,,,,#,,,,,,,,,,,,#,,h.h,h,,.,,,,,,a~~~~~~~~~~a~~~~~~~aNNNN~NNN..NNLNNNNNN~~~~~##a~~~~~~~~~.aaa#|.##a~~~~~~~a,^^^^\",\",,,,,\",#\"#~B~~~~~~~~~~~~ammmm###\",,\",,^^#",
      "#^^^,,,,,,,,,,,,,,,j,,,,b,.,,,,,.,,,,,,a~~~~~~~~~~a~~~~~~~a~~~~~~~~..NNNNNNNN~~~~##a~~~~~#aa###,.\"\",|.\",a~~~~~~~a,\"#,^##,#\"#,\"\"#,##a.~~~~~~~~~~~aammmm,##,#\"##,^^#",
      "#^^^,,,,,MM,#,,,,,,,F,,,,,.l,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNNN~~NNNNNNNNN~~####a~~~a#a,\",,\",FFFF|.FFa~~~~~~~a,^^^^#,,###,,\"\"\"#\"\".#~~~~~~~~~~ammmm###,\"##\"\",^^#",
      "#^^^,,,,MMMMM,FFFFFFFFFFF,.#,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNNNN~~~~~~~~~~~~~~##aaaaa,,,,#,#FFFFF|.FFa~~~~~~~a,^^^^##,\",###,#a##a.aaaaa~~aaaaammmm,\"##\",##\",^^#",
      "#^^^,#,MMMMMMMFFFFFFFFFFFF.F,,c,,,#,,,,a~~~~~~~~~~a~~~~~~~aNZNNNNNNNNZNNNNNN~~ZN~~NN,,,,,aaaa,FFFFFF|.FFa~~~~~~~a,^^^^#,\",###aaa~#~#.,#,,aaaammmmmmm\",,##\",,,#,^^#",
      "#^^^,#MMMMMMMMMFFFFFFFFFFF.F,,,,#,,,,,,a~~~~~~~~~~a~~~~~~~aNNNZNNNNNNNNZNNNNNNNNZN~N#a,,,#~~a,FFFLFF|FFFa~~~~~~~a,^^#^,#,a#a~~~~~~~~Bai\"\"#mmm\"#m#\"#\"#\"\"#\"#,,\",,^^#",
      "#^^^,,MMMMMMMMMFFFFLFFFFFF.FM#,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNZNNNNNNNNZNNNNNNNN~~~#,,##~~a,,FFFFF|FFFa~~~~~~~a,^^^^\"###~~~~~~~~~~B~####,#,####\"#\"#,,#######,^^#",
      "#^^^,,MMMMMMMMMFFFFFFFFFFF.MMM,,,,,,,,,#~~~~~~~~~~a~~~~~~~aNNNNNNNZNNNNNNNNZNNNNN##~~#####aaa,,FFFFF|FFFa~~~~~~~a,^^^#,,\"aa~~~~~~~~~B~~#,\"#,#,###\"\",\",#\"\"\",###,^^#",
      "#^^^,,,,,,#,FFFFFFFFFFFFFF.MMMMM,,,,,,,a~~~~~~~~~~a~~~~~~~aZNNNNNNNNZNNNNNNNNZN#NN##~~####a,#,,,,FFF|FFFa~~~~~~~a,^^^^\"#,#a~~~~~~~~~B~#a#\",#,,\"#\",#,,,,,#\"\",#,,^^#",
      "#^^^,,,,,,,,#FFFFFFFFFFFFM.MMMMMM,,,,,,a~~~~~~~~~~a~~~~~~~a##ZNNNNNNNNZNNNNN########~~~~~~###,444444|F,,a~~~~~~~a,^^^^##\",a#~~~~~~~~B#a,###\"####,#######\"#\"##\",^^#",
      "#^^^,,,,,,,,,,,,,,,,FFFMMM.MMMMMMM,,,,,a~~~~~~~~~~a~~~~~~~a##############N#############~~~~##,444444|,,,a~~~~~~~a,^^,^,#,#,aaa~a~~aa.,,\"###\"\"\"#,#,,,\"##\",\"##\",,^^#",
      "#^^^,,,,,,,,,,,,MM,,,,,MMM.MMMMMMM,,,,,a~~~~~~~~~~a~~~~~~~a###############################~~i.......|,,,a~~~~~~~a,^^^^,##\",,,#a###a\".##,,,,##\"#,######,#,,,,,,,^^#",
      "#^^^,,,,,,,,,,MMMMM,,,,MMM.MMMMMMM,,,,,a~~~~~~~~~~a~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,,,,,,,.,aaaa,,,,,,,|,,ca~~~~~~~a,^^^^##,,\"\"\",#,#\"#\".,\"######\"###,#\"\",####\",,#,^^#",
      "#^^^,,,#,,,,,MMMMMMM,,,,,,.,,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~a#,#\"\",#,N#,\",#,##,##\",,\"\"\",#.##,,,,#\"#,,,|#,#a~~~~~~~a,^^\"^####,,#,#\"#,,,.,\",##,,#,\",\"##,,,,##,#\",,,^^#",
      "#^^^,,,,,,,,,MMMMMMM,,,,,,.,,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~a,NNNNNNNNNNNNNNN,,##,\"##\",,\".#,,,\"##\"\",\"\"|,\"#a~~~~~~~a,^^^^#,,,,\"#,\"##,#,.,,\"##,\"\",#,#\"\",\"##\"#\"#,,#,^^#",
      "#^^^,,,,,,,#,MMMMMMM#,,,,,.,,,,,,,,,,#,a~~~~~~~~~~a~~~~~~~aNNNNNNNNNNNNNNNNNNN##\"##,\",\".\"\"##,\"\"#\",,,|,,#a~~~~~~~a,^^^^,,##,#,,,,\"#,,.#,#,\"###,b,\",##\",\"\"b#,\"\"\",^^#",
      "#^^^,,,,,,,,,,,,,,,,,,,,,,.c,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNNNNNNNNNNNNNNNNN,\"\"#,,,.,,,b,#\"$,##,|,,,a~~~~~~~a,^^,^\"#,,,#,##\"#,#,.,\"#\"##,##,#\"#,,,*,,\",####,^^#",
      "#^^^,,#,,,,,,,,,,#,,#,,,,,.,,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNNNNNNNNNNNNNNNNNN\"##\",#.,,#\",,\",,\",\"|,#\"a~~~~~~~a,^^^,,\"#\"\"\"##,#\"#,\".,#,,#\"\"#,,,#,#*,.,*\"#\"\"#,,^^#",
      "#^^^,,,,,,,,,$,,,,,,,,b,,,.#,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNNNNNNNNNNNNNNNNN##,,,##.#\"#,,,,,,,##|,,\"a~~~~~~~a,#^^#\"\"#\"\"\"#\",,\"##,.,b\",##,,#\",##\",,.,,#,,,##,^^#",
      "#^^^,#,,,,,#,,,,,,,,,,,,,#.,,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNNNNNNNNNNNNNNNNN,\",,,,,.,,\",\"\",\",#\",|#,\"a~~~~~~~a,^^^^,#,#\"#,###,\"##..\",,,,\"\"\"\"\",,#,#.,,#\"#\"#\",^^#",
      "#^^^,,,#,,#,,,,,,,,,#,,,,,.,,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNNNNNNNNNNNNNNNNNNN##,*,.,*#,#\",,\"#,\"|\"\",a~~~~~~~a,^^^^,#\"\"\"##,,\"\"\"\"\",.,###\"\"###,\"\",#\".,\"#\",,#\",^^#",
      "#^^^,,,,,,,,,,#,,,,,,,,#,,.,,#,,,,,,,,,a~~~~~~~~~~a~~~~~~~aNNNNNNNNZNNNNNNNNZNNNNN,##,,*,,##\"###\"#,\"|#i#a~~~~~~~a,^^^^,\"#\"###,#,#\"\"#,.,\",\",,,####,,,\".,##,###\",^^#",
      "#^^^,,,,,,,,,,,,,,,#,,,,,,.,i,,,#,,,,,,a~~~~~~~~~~a~~~~~~~aNZNNNNNNNNZNNNNNNNNZNNNN,,#,,\"##a#a#\"\"#\",|\",\"a~~~~~~~a,\"^^^,,#\",,*,,##\",#,.#,#,,#\",,,,,###.#\",,,\",#,^^#",
      "#^^^,#,,,,,,,,,,,,,,,,,N#,.#,,,,,,,,,,#a~~~~~~~~~~a~~~~~~~aNNNZNNNNNNNNZNNNNNNNNZNNN\"##a##aa~aa,,,\",|,,#a~~~~~~~a,^^^^#\"\"\"*,.,*###,,,.##,#,###,#\"\"###.,,\",,##,,^^#",
      "#^^^,,,,,,,,,,,,,##,,NN,NNNNNNNN#,,##,,a~~~~~~~~~~a~~~~~~~aNNNNNZNNNNNNNNZNNNNNNNNZNa#~~~~~~~~aaa###|###a~~~~~~~a,^^#^##,#,,.,,,\",,,,.,,#\"\",,\"#\"##,\"\".#,#\"####,^^#",
      "#^^^,,,,,,,,,b,,,,NNNNNNNNNNNNNNN,,N##,a~~~~~~~~~~a~~~~~~~aNNNNNNNZNNNNNNNNZNNNNNNNNa~~~~~~~~~~~~#i,|#,#a~~~~~~~a,^^^^,##,##.\"#,\"b###.\"##,#,#\"#,#\"\",#.,,,#,\"##,^^#",
      "#^^^,,,,,,,,#,,NNNNNNNNNNNNNNNNNNNNN,,,a~~~~~~~~~~a~~~~~~~aZNNNNNNNNZNNNNNNNNZNNNNNN~~~~~~~~~~~~~a\"#|##,a~~~~~~~a,^^^^#,#,,,.\",,\"#,#,.\",\",#,,##\"\"#,#,.##,,#\"##,^^#",
      "#^^^,,,,,,,,,,,N,NNNNNNNNNNNNNNNNNNN,,,a~~~~~~~~~~a~~~~~~~aNNZNNNNNNNNZNNNNNNNNZNNN~~~~~~~~~~~~~~B..|,,,a~~~~~~~a,^^^^###,,#.#\"\"\"#,,,.,,,\"\"\",###\"##\",.#,#\",#,\",^^#",
      "#^^^,,,,,,,,,,NNNNNNNNNNNNNNNNNNNNNNNN,a~~~~~~~~~~a~~~~~~~aNNNNZNNNNNNNNZNNNNNNNNZNN~~~~~~~~~~~~~a\",|.\"\"a~~~~~~~a,#^^^#,#,##.,\"#,#,,,.,,,,,,,,#,,,\"##.,#\",\"\"#\",^^#",
      "#^^^,,#,,,,,,,NNNNNNNNNNNNNNNNNNNNNNNNNN~~~~~~~~~~a~~~~~~~aNNNNNNZNNNNNNNNZNNNNNNNNZ#~~~~~~~~~~~aa,\"|.#,a~~~~~~~a,\"#..........................................,^^#",
      "#^^^,,,,,,,,,,NNNNNNNNNNNNNNNNNNNNNNNNNa~~~~~~~~~~a~~~~~~~aNNNNNNNNZNNNNNNNNZNNNNNNN#~~~~~~~~~~aa###|.,,a~~~~~~~a,##\",\",\".,,,,,,,,,,,.,,,,\",,,,\".,,,\",,,,,\",,,,^^#",
      "#^^^,,,#^#^#^#^#^#^#^NNNNNNNNNNNNNNNNNNN~~~~~~~~~~a~~~~~~~a#^#^#^#^#^ZNNNNNNNNZNNNN###a#aaaaa#aa,##\"|.#\"a~~~~~~~a,,#\"\",#\".,,#,###\",,,.,,,####,,,.,,##,##,#\",##,^^#",
      "#^^^,,,,#############NNNNNNNNNNNNNNNNNNN~~~~~~~~~~a~~~~~~~a##########NNZNNNNNNNNZN\",#,,,,,n,,,99,,n,|9,,a~~~~~~~a,#######.######,#,#,.,,#,,#,,,\".##\"\",\"#\"###\",,^^#",
      "#^^^,,,,###8888888###NNNNNNNNNNNNNNNNNNa~~~~~~~~~~a~~~~~~~a8888888###NNNNZNNNNNNN\",#,,,H,H,H,H99,H,H|9,#a~~~~~~~a,#######.#####\"\"#,,#.,#\"#,\",,,#.###\"##\",#\",##,^^#",
      "#^^^,,,,#^#8888888#^#NNNNNNNNNNNNNNNNNNa~~~~~~~~~~a~~~~~~~a8888888#^#NNNNNNZNNNNNNN,\"\",,,,,,,l99l,,l|9l,a~~~~~~~a,#^#8888888#^#,,#,#,.\"\"#,,\",#,#.\"#$,,##,#,,,,,^^#",
      "#^^^,,#,###8888888###NNNNNNNNNNNNNNNNNNN~~~~~~~~~~a~~~~~~~a8888888###NNNNNNNNZN#N,,#\",,H,H,H,H99,H,H|9,,a~~~~~~~a,###8888888###\",\"c\"\".,,###,\"\"#,.\",\"##\",,#\",#\",^^#",
      "#^^^,,,,###8888888###NNNNNNNNNNNNNNNNNNN~~~~~~~~~~a~~~~~~~a8888888###NZNNNNNNNN,N#,,#,,,,,b,i,99i,,,|9,\"a~~~~~~~a,###8888888####,,\"##.,#\"##,##,#.###,\"#,#\"#\"##,^^#",
      "#^^^,,,#^#^8888888^#^NNNNNNNNNNNNNNNNNNN~~~~~~~~~~a~~~~~~~a8888888^#^NNNZNNNN\"\",##,,,#,,,,,,,,99,H,H|9,\"a~~~~~~~a,^#^8888888^#^,,,,#\".,#\",####,,.,#,#\"\"\"#,,\"#,,^^#",
      "#^^^,,,,###^^^7^^^###NNNNNNNNNNNNNNNNN,a~~~~~~~~~~a~~~~~~~a^^^7^^^###NNNNNZNNN,#,##,,\",,,,,,,i99,,i,|9,\"a~~~~~~~a,###8888888#######,,.\"##,\"\",\",,.,,\"#\"##\",##,,,^^#",
      "#^^^,,,,#####^.^#####NNNNNNNNNNNNNNN,,,a~~~~~~~~~~a~~~~~~~a##^.^#####NNN#N\"$##,\"##,,\",,,,ini,,99iHnH|9,\"a~~~~~~~a,###^^^7^^^###,\"\"##,.\",\"###,,*,.,*\"#\"\"\"##\"#,\",^^#",
      "#^^^,,,,#^#^#^.^#^#^#NNNNNNNNNNNNN,N,,,a~~~~~~~~~~a~~~~~~~a^#^.^#^#^##,,N,#,\",#\"##,\",,,H,H,H,H99,,,,|9,\"a~~~~~~~a,#^#^#^.^#^#^#\"#,#,,.##\"#,,,,,,*,,\"####\",#,##,^^#",
      "#^^^,,,,#####^.^#####NNNNNNNNNNNNN,,,,,a~~~~~~~~~~a~~~~~~~a##^.^#####,,,,\",\"###,#,\",#\",,,,,,,l99,H,H|9,\"a~~~~~~~a,#####^.^######\"\",#\".,#\"###\"####\",\"\"#\"#,##\"#,,^^#",
      "#^^^,,,,,#,,,,.,,,,,,NNNNNNNNNN##N#,,,,a~~~~~~~~~~a~~~~~~~a,#,.,#,,\",##,,,,#\"\"##,##\",\",H,H,H,H99i,,l|9l,a~~~~~~~a,#####^.^#####,\"\",\"\".,,##,\"##,\",,,,,\"\"##,##,\",^^#",
      "#^^^,,j,,,,,,,,,,,,,,,,NNNN,,,,,,,,,,,,a~~~~~~~~~~a~~~~~~~a,,,,\"##\",\",\"#,,,,##,#,,#,#,,,,,,,,,99,H,H|9,,a~~~~~~~a,#\"\"##,.\"##\"##,,\"##,.,#\",,#\",#\",,,,#\"#\",#,,\"\",^^#",
      "#^^^,,,,,,,,,,,,,,,,,,#,b,,,,,,#,,,,,,,a~~~~~~~~~~a~~~~~~~a\",#\"\",#c#,,,\",#,#,,,\"##,\"##,H,H,H,H99,,,,|9,,a~~~~~~~a,,\"#\",,,,,\",,#\",,##\".\"\",###\",,\"###,#\",\"#,\"###,^^#",
      "#^^^,,,,,,,,#,#,,,#,,,,#,,,,,#,,,,,,,,,a~~~~~~~~~~a~~~~~~~a##,#,,#,#,,#,,#,,\",#,##,#\"\",,,,,,,,99,H,H|9,,a~~~~~~~a,\"\",$\",\"#\"####,#,,,,.###,#\",,\",##\"\"\"\"#,\"###,,,^^#",
      "#^^^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,aaaaaaaaaaaa~~~~~~~a\"#,,,,\"\"\"#,,\"\"\",,\"#.+vvvvvvvvvvvvvvvvvvvv+9,,a~~~~~~~a,#,#\",\",,#,\"##,#,#,#.##,##\"#,,\"#,,\"\"\"\"\"#\"\",##,^^#",
      "#^^^,,,,,,,,,,,,,$,,,,,,,,,,,,,,,,,,,,,,,,,,,,$,,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,.|.,i,,,,,,,,,,l99,,,,99,,a~~~~~~~a,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,^^#",
      "############################--################################################.|.#################################################################################",
      "#^^^^^^^^^^^^^^^^^^^^^^^^^^^--^^^^^^^^^^^^^^^^^^^^^^^^#,,,,,,,,,,,,,,,,,,,,,,l.|.,,,,,,,,,,,,,,,,,,,,,,,,###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^^^^^^^^^^^^^^^^^^^^^^^^--^^^^^^^^^^^^^^^^^^^^^^^^#,,#,,,,,,,,,,,,,,,,,,,,.|.i,,,,,,,,,,,,,,,,,,i,,,,,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^^^^^^^^^^^^^^^^^^^^^^^^--^^^^^^^^^^^^^^^^^^^^^^^^###,,,,,,,,,,,,,,,,,,,,,.|.,,,*,,,,,,,,,,**,%%%%%%,,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^^^^^^^^^^^^^^^^^^^^^^^^--^^^^^^^^^^^^^^^^^^^^^^^^##,#,,,,,,,,,,H,,H,,n,,,.|.,n,H,,H,,H,,,,,,%aaaaa%,#,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~^^~^^^~~~^~^~~^^^^^^--------~^~^^~~~~^^^~^^~^^^~~##,#,,,,,,,,,,,,,,,,,,pq.|.,,,,*,,*,,,,,*,,%%~~~%%%,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~------i-~~~~~~~~~~~~~~~~~~~~~##,#,,*,,,,,,,b,,,,,,,Pr.|.,,,,,,,,,,b,,,,,%%~~~%%%,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~--------~~~~~~~~~~~~~~~~~~~~~#,#,,,,,,,,,,,,,,,,,*,...|.l,,,,,,,,,,,,,,,%aaaaa%%#,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~--------~~~~~~~~~~~~~~~~~~~~~##,,,,*,,,L,,,H,,H,,n,,,.|.,n,H,,H,,H,,,,,,,%%%%%%,,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,#,,,,,,,..,\"\"\"\"\",,,i,,.|.,,,,,,,,,,,,\",,,,,,%,,,,#,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,##,,\"\",,..,\"\"\"\"\"\",,,,,.|.,,,,,,,,,\"\"\"\",,,,,#,,,,##,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,##,,\"\"\"\"..\"\"\"\"\"\"\"\",,,,.|.,,,,,,,\"\"#\"\"\",,L,,#\",,,,###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,,#\"\"\"\"\"\"..\"\"\"\"\"\"\"\"\",,,.|.,,,,,,\"\"\"#\"##,,..,\"\"\",,,#,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,##,\"\"\"\"\"..\"\"H\"\"\"H\",n,c.|Yln,H,\"\"H\"\"\"#\",,..,\"##,##,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,,#,\"\"\"\"\"..\"\"\"\"\"\"\"\",,,,..i,,,,,\"\"\"\"\"#\"\"\"\"..#\"\"#\"\",,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~---##,,,\"\"\"$\"..\"\"\"\"\"\"\"\",,,,...,,,,*\"\"\"\"\"\"#\"##..\"#\"\"\"#,,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~-----#,#,,,\"\"\"\"..\"\"\"\"\"\"\"l,*,,...,,,,\"\"\"\"\"\"\"###\"..\"\"\"\"\",##,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~------#,#,,,,,\"\"...................................\"\"\"\",####^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~-------##,#,,,,,,...................................\"\"$,,,###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~--------,##,,,*b,...................................#\",,,####^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~====================-------,,,,,*,,,l,,,,,,,,,,,,,...,,l,,,b,l\"\"\"\"\"\"\"\"\",,,,,,###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~-------#aaaaaaaaaaaaaaaaaaaaaaaBBBiaaaaaaaaaaaaaaaaaaaaaaaaa#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~-------#~~~~~~~~~~~~~~~~~~~~~~~BBB~~~~~~~~~~~~~~~~~~~~~~~~~~#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~------#~~~~~~~~~~~~~~~~~~~~~~~BBB~~~~~~~~~~~~~~~~~~~~~~~~~~#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~-----#~~~~~~~~~~~~~~~~~~~~~~~BBB~~~~~~~~~~~~~~~~~~~~~~~~~~#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~---#~~~~~~~~~~~~~~~~~~~~~~~BBB~~~~~~~~~~~~~~~~~~~~~~~~~~#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#aaaaaaaaaaaaaaaaaaaaaaaBBBaaaaaaaaaaaaaaaaaaaaaaaaaa#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,#,\"\"\"\"\"\"\"\"\"\",,,,,,,,,l...,,,,,,,,,,,,,,,\"\"\"\"\"\"\"\"####^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,#^#^#^#^#^#^#\"\"\"\",,,,,...,,,,,,,,,,\"\"\"\",\"\"\"\"\"\"\"\"\"###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,#############\"\"\"\",,,,,...,,,,,mmmmm\"\"\"\"\"\"\"\"\"\"\"\"\"####^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,###8888888###\"\"\"\"\"\"\",,...,,,,mmmmmmm\"\"\"\"\"\"\"\"\",,,,,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~##^#^8888888^#^\"\"\"\"\"\"\",,...,,,,mmmmmmm\"\"\"\"\"\"\"\"\",*,#,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#####8888888###\"\"\"\"\"\"\",,...*,,,,mmmmmm\"\"\"\"\"\"\"\"\"\"\",,###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~&=~~~~~~~~~~~~~~~~~~~~~~~~~#####8888888###\"\"mmmm\",b...l,,,,mmmmm\"\"\"\"\"\"\"\"\"\"\"\"\",###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#,#^#8888888#^#mmmmmmm,,...,,,,,\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\",###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#####^^^7^^^###mmmmmmmm,...,,,,\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\",#,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~#$#####^.^#####mmmmmmmm,...,,,,,,\"\"\"\"\"\"\"\"\"\"\"\"\"\"\",,#,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~##^#^#^^.^^#^#^\"mmmmm,,,...,,,,,\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"*,##,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~&=~~~~~~~~~~~~~~~~~~~~~----#,#####^.^#####\"\"\"\",,,,,...,,,,,,,,\"\"\"\"\"\"\"\"\"\"\"\",,,,,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~-----#,,,,,,,.,,,,,,,,,,,,,,l...\"\",,,,,,,,\"\"\"\"\"\"\"\",,,,,#,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~------#,##*,,,,,,,,,,,,*\"\"\"\"\"\"...\"\"\"\"l,,,,,l,\",\"\"*,*,,,,,,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~---#---###,,b,,,l.................................l,,,,,,#,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~--------#,,#,,,,,,.................................,,,,,,,#$,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~===================-------#,,#,,,,,,.................................,,,,,,,##,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~----y----#,,#,,,,,e.eee\"\"\"\"\"\"\"\"\"\"...\"\"\"\"\"\"\"\"\"\"\"\",,,,,,*,,,,#,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~---------#,,#,,,,eeeeeee\"\"\"\"\"\"\"\"\"...\"\"\"\"\"\"\"\"\"\",,,,,,,,,,,,,#,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~---------###,,,,eeeeeeeee\"\"\"\"\"\"\"\"...\"\"\"\"\"\"\"\"\"\"\",,,,,*,,,,,,,###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~---------##,#,,,eeeeeeeee\"\"\"\"\"\"\"\"...\"\"\"\"\"\"\"\",,,,,,uuu,,,,,,#,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~&=~~~~~~~~~~~~~~~~---------#,,#,,,eeeLeeeeeb,\"\"\"\"\"\"...\"\"\"\"\"\",,*,,uuuuuuuu,,,,##,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~------i---,#,,,,eeeeeeeee,,,,,,,l...,\",,,,,,,,,uuuuuuuuu*,,,###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~---------,,#,,,,,eeee,,,,,,,,,,,...*,,,,,,,,,,uuuuuuuuuu,,#,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~-#------#,,#,*,,,,,,,,,,,,,,,,,,...,,,,,,,,,,,uuuuuuuuu,,,##,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~-------####,,,,,,,,,,,,,,,,,*,,...*,,,,,,c,,,,uuuuuuuu,,,,,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~&=~~~~~~~~~~~~~~~~~~~---#--#,,,,,,,,,,,,,,,,,,,,,,,...,,,,,,,,,,,,,,uLu,,,*,,#,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~-----#,,#,,,,,,,,,,,,,,,,,,,,...,,,,,,,,,,,,,,,,,,,,,,,,,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^~~~~~~~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~~~~----##,,,,,,,,,,,,,,,,,,,,,,l,,,,,,,,,,,,,,,,,,,,,*,,,,,,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^^^~^^^~~~~^~~^~~^^~~^^~~^^~^~~~^^^~^~^^~~~~~^~^^~#,,#,,,,,,,,,,,*,,,,,,,,,,,,,,,,,,,,*,,,,,,,b,,,,,,,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^##,##,#,,##,#,#,,,,##,,,C,,,,#####,#,,####,#,,#####,##^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^###,####,,##,######,#,,,,,,,,#,,,#,#,,#,,##,#,*#,###,#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^##,,#,##,##,,,,,###,,#,,,,,,,,#,,,,,,,,,,,,,##,##,,###^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#",
      "#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^######################################################^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#"
    ],
    /* Las franjas del río y de la cordillera van primero: advZonaDe() se queda
       con la primera zona que coincide. */
    zonas:[
      {n:'Bahía de Pesca', x0:1, y0:239, x1:53, y1:299},
      {n:'Puente del Río Grande de la Quebrada', x0:47,  y0:121, x1:61,  y1:238},
      {n:'Puente del Río Grande de Humahuaca', x0:100, y0:1,   x1:112, y1:118},
      {n:'Paso de la Puna a la Quebrada', x0:24,  y0:115, x1:30,  y1:124},
      {n:'Paso de La Quiaca a San Salvador', x0:79,  y0:115, x1:85,  y1:124},
      {n:'Paso de Humahuaca a las Yungas', x0:133, y0:115, x1:139, y1:124},
      {n:'Alto Comedero · La Loma',   x0:86,  y0:223, x1:93,  y1:227},
      {n:'Alto Comedero · 150 Hectáreas', x0:96,  y0:223, x1:99,  y1:227},
      {n:'Alto Comedero · B4',        x0:86,  y0:230, x1:93,  y1:237},
      {n:'Alto Comedero · 30 Hectáreas', x0:96,  y0:228, x1:99,  y1:230},
      {n:'Alto Comedero · 128 Viviendas', x0:96,  y0:232, x1:99,  y1:237},
      {n:'Alto Comedero · Av. Forestal', x0:94,  y0:223, x1:95,  y1:238},
      {n:'Alto Comedero · Av. Yuto',  x0:100, y0:223, x1:101, y1:238},
      {n:'Alto Comedero',             x0:84,  y0:219, x1:102, y1:238},
      {n:'Valles · Concejo Deliberante (Av. Bolivia)', x0:90,  y0:121, x1:98,  y1:123},
      {n:'Valles · Casa de Gobierno', x0:73,  y0:132, x1:81,  y1:137},
      {n:'Valles · Municipalidad (Av. El Éxodo)', x0:78,  y0:158, x1:87,  y1:162},
      {n:'Valles · Estadio 23 de Agosto (la cancha del Lobo)', x0:87,  y0:167, x1:95,  y1:173},
      {n:'Zona sur · Nueva Terminal de Ómnibus', x0:92,  y0:199, x1:101, y1:204},
      {n:'Puente del Río Grande',     x0:103, y0:121, x1:107, y1:238},
      {n:'Puente del Río Grande',     x0:108, y0:121, x1:113, y1:238},
      {n:'Cuesta de Zenta',           x0:157, y0:121, x1:160, y1:238},
      {n:'Cuesta de Zenta',           x0:1,   y0:121, x1:5,   y1:238},
      {n:'Río Grande de la Quebrada', x0:49,  y0:121, x1:53,  y1:238},
      {n:'Río Grande de la Quebrada', x0:108, y0:1,   x1:113, y1:118},
      {n:'Cuesta de Azul Pampa',      x0:157, y0:1,   x1:160, y1:118},
      {n:'Cuesta de Azul Pampa',      x0:1,   y0:1,   x1:5,   y1:118},
      {n:'Puente del Río Yavi',       x0:49,  y0:1,   x1:53,  y1:118},
      {n:'Puente del Río Yavi',       x0:54,  y0:1,   x1:59,  y1:118},
      {n:'Valles · Plaza Belgrano',   x0:55,  y0:121, x1:104, y1:132},
      {n:'Valles · San Salvador',     x0:55,  y0:133, x1:84,  y1:164},
      {n:'Valles · Parque San Martín', x0:85,  y0:133, x1:104, y1:164},
      {n:'Valles · Embalse Las Maderas', x0:85,  y0:165, x1:104, y1:178},
      {n:'Valles · Dique La Ciénaga y El Carmen', x0:55,  y0:165, x1:84,  y1:186},
      {n:'Valles · Bañado del Río Grande', x0:85,  y0:179, x1:104, y1:188},
      {n:'Valles · Cordón del Chañi', x0:55,  y0:187, x1:84,  y1:238},
      {n:'Valles · Dique Los Alisos', x0:85,  y0:210, x1:104, y1:238},
      {n:'Valles · Cerro Colorado',   x0:85,  y0:189, x1:104, y1:238},
      {n:'Yungas · Libertador General San Martín', x0:112, y0:121, x1:142, y1:151},
      {n:'Yungas · Selva de Calilegua', x0:138, y0:121, x1:158, y1:161},
      {n:'Yungas · Cañaverales de Ledesma', x0:112, y0:152, x1:137, y1:170},
      {n:'Yungas · Usina del Ingenio', x0:138, y0:162, x1:158, y1:178},
      {n:'Yungas · Lagunas de Yala',  x0:112, y0:171, x1:137, y1:210},
      {n:'Yungas · Bañados',          x0:138, y0:179, x1:158, y1:238},
      {n:'Yungas · Selva nublada',    x0:112, y0:211, x1:137, y1:238},
      {n:'Quebrada · Río Grande',     x0:38,  y0:121, x1:50,  y1:238},
      {n:'Quebrada · Tilcara',        x0:4,   y0:121, x1:37,  y1:150},
      {n:'Quebrada · Vega de Maimará', x0:4,   y0:151, x1:21,  y1:175},
      {n:'Quebrada · Parque Solar',   x0:22,  y0:151, x1:37,  y1:172},
      {n:'Quebrada · Purmamarca y los Siete Colores', x0:4,   y0:173, x1:37,  y1:194},
      {n:'Quebrada · Paseo de los Colorados', x0:4,   y0:195, x1:37,  y1:210},
      {n:'Quebrada · Salinas Grandes', x0:4,   y0:211, x1:37,  y1:238},
      {n:'Alta Quebrada · Humahuaca', x0:112, y0:1,   x1:140, y1:30},
      {n:'Alta Quebrada · Río Grande de Humahuaca', x0:141, y0:1,   x1:147, y1:90},
      {n:'Alta Quebrada · Ruinas de Coctaca', x0:112, y0:38,  x1:140, y1:54},
      {n:'Alta Quebrada · Valle de Cardones', x0:112, y0:31,  x1:140, y1:37},
      {n:'Alta Quebrada · Cardonal',  x0:112, y0:55,  x1:140, y1:80},
      {n:'Alta Quebrada · Iruya',     x0:148, y0:1,   x1:158, y1:75},
      {n:'Alta Quebrada · Serranía del Hornocal', x0:112, y0:81,  x1:158, y1:118},
      {n:'Puna · Abra Pampa',         x0:4,   y0:1,   x1:50,  y1:37},
      {n:'Puna · Parque Solar Cauchari', x0:28,  y0:38,  x1:50,  y1:41},
      {n:'Puna · Pucará',             x0:4,   y0:38,  x1:21,  y1:48},
      {n:'Puna · Laguna de los Pozuelos', x0:4,   y0:49,  x1:31,  y1:66},
      {n:'Puna · Vegas',              x0:32,  y0:42,  x1:50,  y1:65},
      {n:'Puna · Sierra de la Puna',  x0:4,   y0:67,  x1:50,  y1:84},
      {n:'Puna · Salar de Cauchari',  x0:4,   y0:85,  x1:50,  y1:118},
      {n:'Puna norte · La Quiaca',    x0:58,  y0:1,   x1:104, y1:41},
      {n:'Puna norte · Yavi',         x0:58,  y0:42,  x1:75,  y1:62},
      {n:'Puna norte · Vegas',        x0:76,  y0:42,  x1:104, y1:58},
      {n:'Puna norte · Cerro Colorado', x0:58,  y0:59,  x1:104, y1:90},
      {n:'Puna norte · Laguna de altura', x0:58,  y0:91,  x1:104, y1:118},
      {n:'Alola · Termas de Reyes',   x0:96,  y0:240, x1:106, y1:248},
      {n:'Alola · Puente del río San Francisco', x0:76,  y0:259, x1:82,  y1:266},
      {n:'Alola · Río San Francisco', x0:55,  y0:259, x1:106, y1:266},
      {n:'Alola · San Pedro de Jujuy', x0:66,  y0:240, x1:95,  y1:258},
      {n:'Alola · Cañaverales',       x0:90,  y0:249, x1:106, y1:258},
      {n:'Alola · Usina del río Reyes', x0:55,  y0:278, x1:72,  y1:295},
      {n:'Alola · Ruinas del Pucará de Perico', x0:88,  y0:280, x1:106, y1:297},
      {n:'Alola · Ciénaga de Los Pericos', x0:66,  y0:267, x1:94,  y1:277},
      {n:'Alola · Valle de los Pericos', x0:55,  y0:240, x1:106, y1:298}
    ],
    carteles:{
      '51,288': 'BAHÍA DE PESCA. Comprá una caña en la Tienda 🛒, elegila en la Mochila 🎒 y tirá la línea desde el muelle. Desde el muelle en T podés subirte a un bote: cuanto más lejos de la costa (el fondo y la izquierda del lago), mejores Pokémon. Sólo salen de agua, y GRENINJA, MILOTIC, KINGDRA, WAILORD, MANAPHY, GYARADOS, LAPRAS y sus evoluciones de antes (Magikarp, Feebas, Froakie, Horsea, Wailmer…) se consiguen únicamente acá, y desde acá se pueden evolucionar.',
      '31,245': 'BAHÍA DE PESCA. Comprá una caña en la Tienda 🛒, elegila en la Mochila 🎒 y tirá la línea desde el muelle. Desde el muelle en T podés subirte a un bote: cuanto más lejos de la costa (el fondo y la izquierda del lago), mejores Pokémon. Sólo salen de agua, y GRENINJA, MILOTIC, KINGDRA, WAILORD, MANAPHY, GYARADOS, LAPRAS y sus evoluciones de antes (Magikarp, Feebas, Froakie, Horsea, Wailmer…) se consiguen únicamente acá, y desde acá se pueden evolucionar.',
      '103,164': 'El puente cruza el Río Grande hacia las YUNGAS. Es el único paso: el río no se cruza a nado.',
      '113,164': 'Bienvenido a las YUNGAS. San Salvador queda al oeste, cruzando el puente.',
      '157,164': 'La cuesta lleva a la QUEBRADA. Es el único paso por la cordillera.',
      '5,164': 'Bienvenido a la QUEBRADA. Las Yungas quedan al oeste, cruzando la cuesta.',
      '49,164': 'El puente cruza el Río Grande hacia SAN SALVADOR (los VALLES). Es el único paso: el río no se cruza a nado.',
      '113,44': 'Bienvenido a la ALTA QUEBRADA, camino a Humahuaca. La Quiaca queda al oeste, cruzando el puente.',
      '157,44': 'La cuesta de Azul Pampa lleva a la PUNA. Es el único paso por la cordillera.',
      '5,44': 'Bienvenido a la PUNA. Aquí el aire es fino y el cielo muy azul. Humahuaca queda al oeste.',
      '49,44': 'El puente cruza a la PUNA NORTE, hacia La Quiaca. Es el único paso.',
      '59,44': 'Bienvenido a la PUNA NORTE: La Quiaca y Yavi. Abra Pampa queda al oeste.',
      '83,149': 'La Casa de Gobierno quedó al norte, entre la Plaza Belgrano y el Parque San Martín. Al sur siguen el Parque Xibi Xibi y la Av. El Éxodo.',
      '84,125': 'Catedral Basílica de Jujuy, junto a la Plaza Belgrano. Guarda un púlpito colonial de madera dorada.',
      '95,125': 'El Cabildo de Jujuy, sobre la Plaza Belgrano: el viejo edificio colonial de la ciudad.',
      '81,129': 'Plaza Belgrano: en el centro, el monumento ecuestre al General Belgrano, entre cedros y palmeras.',
      '75,132': 'Centro Pokémon de la Plaza Belgrano ➜ ahí venden pokébolas.',
      '76,128': 'Parque San Martín: el gran pulmón verde de San Salvador de Jujuy.',
      '90,151': 'Río Xibi Xibi y su Paseo Lineal: el lugar favorito de los jujeños para caminar.',
      '98,132': 'Río Grande: rodea la capital por el norte y el este. Acá empiezan las Yungas.',
      '77,166': 'Dique La Ciénaga, en El Carmen: el más antiguo de Jujuy. Riega, frena las crecidas y da luz con su usina. Al fondo, la torre de toma de piedra.',
      '73,171': 'La pasarela blanca lleva a la torre de toma: desde ahí se abren las compuertas.',
      '78,169': 'Embalse Las Maderas: se conecta con La Ciénaga por canales y riega el Valle de los Pericos.',
      '61,185': 'El Carmen, a unos 30 km de San Salvador: el pueblo de los diques.',
      '128,127': 'Ingenio Ledesma: el azúcar de Libertador General San Martín, corazón de las Yungas.',
      '28,176': 'Iglesia de Santa Rosa de Lima, Purmamarca (1648), frente a la plaza. Al fondo, el Cerro de los Siete Colores.',
      '25,176': 'Cabildo de Purmamarca, sobre la plaza 9 de Julio. Alrededor, el mercado de artesanías.',
      '31,174': 'El Algarrobo Histórico de Purmamarca: un gigante de tronco retorcido que vio pasar la historia del pueblo. Lo cuida una reja de hierro forjado.',
      '13,129': 'Tilcara: pueblo de la Quebrada de Humahuaca, Patrimonio de la Humanidad.',
      '10,137': 'Pucará de Tilcara: ciudadela preincaica de piedra sobre la Quebrada.',
      '23,183': 'Cerro de los Siete Colores, Purmamarca. Las franjas son millones de años de historia.',
      '15,168': 'La Paleta del Pintor, Maimará: la montaña pintada de mil colores.',
      '130,132': 'Libertador General San Martín: la ciudad del azúcar, a la sombra del Ingenio Ledesma.',
      '117,161': 'Cañaverales de Ledesma: acá nace el azúcar jujeño.',
      '142,135': 'Parque Nacional Calilegua: selva de yungas con tucanes, tapires y yaguaretés.',
      '124,176': 'Lagunas de Yala: lagos de montaña en plena Yunga, a 40 minutos de la capital.',
      '134,196': 'Yala: ahí empieza la selva nublada, donde el aire se llena de neblina.',
      '22,11': 'Abra Pampa: la ciudad más alta de Jujuy, entre llamas y vicuñas.',
      '39,33': 'Parque Solar Cauchari: uno de los más grandes de Sudamérica, a 4.000 m.',
      '15,49': 'Laguna de los Pozuelos: reserva de flamencos rosados en plena Puna.',
      '31,90': 'Salar de Cauchari: una costra blanca de sal que brilla bajo el sol de la Puna.',
      '89,15': 'La Quiaca: el último pueblo de Argentina, frente a Villazón (Bolivia).',
      '97,12': 'Puente Internacional: del otro lado empieza Bolivia (Villazón).',
      '66,49': 'Yavi: pueblito colonial de adobe a los pies de la sierra, con su iglesia de pan de oro.',
      '80,94': 'Laguna de altura: acá viven los flamencos y las vicuñas de la Puna.',
      '98,216': 'Dique Los Alisos: de ahí sale el agua que toma San Salvador de Jujuy.',
      '18,132': 'Tilcara: pueblo de la Quebrada de Humahuaca, Patrimonio de la Humanidad.',
      '10,139': 'Pucará de Tilcara: ciudadela preincaica de piedra sobre la Quebrada.',
      '6,168': 'Maimará: el pueblo de la Paleta del Pintor, con su cementerio colgado de la loma.',
      '28,213': 'Salinas Grandes: un mar blanco de sal a más de 3.400 m de altura.',
      '125,9': 'Cabildo de Humahuaca: a las 12 sale San Francisco Solano a bendecir el pueblo.',
      '133,15': 'Iglesia de Nuestra Señora de la Candelaria, patrona de Humahuaca (siglo XVII).',
      '137,9': 'Monumento a la Independencia, Humahuaca: sube la escalinata y mirá todo el valle.',
      '122,25': 'Humahuaca, en la Quebrada Patrimonio de la Humanidad: pueblo de calles angostas y mucha historia.',
      '134,46': 'Coctaca: gigantescos andenes de cultivo preincaicos cerca de Humahuaca.',
      '150,58': 'Iruya: pueblo de calles empedradas colgado de la montaña, al final de un camino de cornisa.',
      '148,89': 'Serranía del Hornocal: los 14 colores, a más de 4.300 m de altura. Vista desde el mirador.',
      '134,111': 'Mirador del Hornocal: la montaña pintada se ve mejor al atardecer.',
      '85,164': 'Estación San Salvador del Tren Solar: el tren eléctrico alimentado con paneles solares recorre todas las regiones, de la Capital a Alola.',
      '139,164': 'Estación Volcán del Tren Solar: el tren eléctrico alimentado con paneles solares recorre todas las regiones, de la Capital a Alola.',
      '27,164': 'Estación Purmamarca del Tren Solar: el tren eléctrico alimentado con paneles solares recorre todas las regiones, de la Capital a Alola.',
      '135,44': 'Estación Humahuaca del Tren Solar: el tren eléctrico alimentado con paneles solares recorre todas las regiones, de la Capital a Alola.',
      '29,44': 'Estación Abra Pampa del Tren Solar: el tren eléctrico alimentado con paneles solares recorre todas las regiones, de la Capital a Alola.',
      '83,44': 'Estación La Quiaca del Tren Solar: el tren eléctrico alimentado con paneles solares recorre todas las regiones, de la Capital a Alola.',
      '81,241': 'Camino al sur: el Valle de los Pericos. San Pedro, las Termas de Reyes y los cañaverales te esperan en ALOLA.',
      '75,248': 'San Pedro de Jujuy. El Centro Pokémon está acá nomás.',
      '81,260': 'Río San Francisco: se cruza por el puente. El río no se pasa a nado.',
      '100,241': 'Termas de Reyes: aguas calientes que brotan del cerro. Dicen que acá salen Pokémon de fuego.',
      '82,238': 'Al sur: el Valle de los Pericos (ALOLA). Se llega bajando por este camino.',
      '92,122': 'Concejo Deliberante de San Salvador de Jujuy, en la punta norte, sobre la Av. Bolivia (barrio Los Huaicos). Acá trabaja su presidente, Gastón Millón.',
      '75,136': 'Casa de Gobierno de Jujuy, entre la Plaza Belgrano y el Parque San Martín: un palacio de estilo francés.',
      '85,160': 'Municipalidad de San Salvador de Jujuy, Av. El Éxodo 215. Acá despacha el Intendente, Chuli Jorge.',
      '80,160': 'Av. El Éxodo: la gran avenida que pasa al sur del Parque Xibi Xibi. Ahí queda la Municipalidad.',
      '82,164': 'Parque del Bicentenario del Éxodo, sobre la Av. El Éxodo.',
      '84,164': 'Estadio 23 de Agosto: la cancha del Lobo, Gimnasia y Esgrima de Jujuy. Entrá por los túneles: en la cancha salen Pokémon de tipo Lucha.',
      '98,178': 'Parque Cívico de las Banderas, camino al sur. Un poco más allá empiezan los barrios de la zona sur.',
      '102,212': 'Villa Aeroclub y el camino que lleva a Alto Comedero.',
      '92,202': 'Nueva Terminal de Ómnibus, en el Acceso Sur (Rutas 9 y 66). De acá salen los micros a todo el país.',
      '92,227': 'Barrio La Loma, en Alto Comedero.',
      '96,227': '150 Hectáreas, en Alto Comedero, entre la Av. Forestal y la Av. Yuto.',
      '91,230': 'Barrio B4, en Alto Comedero.',
      '96,230': '30 Hectáreas, en Alto Comedero.',
      '96,233': '128 Viviendas, en Alto Comedero.',
      '93,229': 'Av. Forestal: la gran avenida asfaltada de Alto Comedero. Corre paralela a la Av. Yuto.',
      '98,229': 'Av. Yuto: avenida asfaltada, paralela a la Av. Forestal. Por acá pasa la línea que va a El Chalicán.',
      '89,230': 'Torres del Alto: 248 departamentos, a una cuadra de la Av. Forestal.',
      '61,164': 'Bienvenido a los VALLES: acá está SAN SALVADOR, la capital. Purmamarca y la Quebrada quedan al oeste, cruzando el puente.',
      '103,44': 'El puente cruza el Río Grande hacia la ALTA QUEBRADA y Humahuaca. Es el único paso: el río no se cruza a nado.',
      '80,253': 'Estación San Pedro de Jujuy del Tren Solar: el tren eléctrico alimentado con paneles solares recorre todas las regiones, de la Capital a Alola.',
      '25,118': 'Seguí por este paso al sur: la QUEBRADA (Purmamarca y Tilcara). El Tren Solar baja por acá.',
      '29,121': 'Bienvenido a la QUEBRADA. Al norte queda la PUNA, subiendo por el paso.',
      '80,118': 'Seguí por este paso al sur: SAN SALVADOR, la capital. El Tren Solar baja por acá.',
      '84,121': 'Bienvenido a SAN SALVADOR. Al norte queda La Quiaca, subiendo por el paso.',
      '134,118': 'Seguí por este paso al sur: las YUNGAS (Libertador General San Martín). El Tren Solar baja por acá.',
      '138,121': 'Bienvenido a las YUNGAS. Al norte queda Humahuaca, subiendo por el paso.'
    },
    /* Cada altar tiene SUS legendarios: no salen todos del mismo lugar. */
    santuarios:{
      '82,167': {n:'Usina del Dique', pokes:['Zapdos']},
      '125,46': {n:'Ruinas de Coctaca', pokes:['Uxie','Mesprit','Azelf']},
      '97,196': {n:'Cerro Colorado', pokes:['Moltres']},
      '146,113': {n:'Serranía del Hornocal', pokes:['Heatran']},
      '130,148': {n:'Altos Hornos de Zapla', pokes:['Entei','Ho-Oh']},
      '6,134': {n:'Pucará de Tilcara', pokes:['Latios','Latias']},
      '38,71': {n:'Volcán de la Puna', pokes:['Reshiram','Zekrom']},
      '94,68': {n:'Cerro Colorado de La Quiaca', pokes:['Diancie','Volcanion']},
      '65,46': {n:'Iglesia y ruinas de Yavi', pokes:['Hoopa']},
      '153,173': {n:'Usina del Ingenio', pokes:['Raikou']},
      '19,197': {n:'Cerro de los Siete Colores', pokes:['Groudon']},
      '38,27': {n:'Parque Solar Cauchari', pokes:['Tornadus','Thundurus','Landorus']},
      '9,39': {n:'Pucará de Rinconada', pokes:['Victini']},
      '130,73': {n:'Nevado de Aguilar', pokes:['Cresselia']},
      '71,191': {n:'Cumbre Nevada del Chañi', pokes:['Articuno']},
      '137,8': {n:'Humahuaca', pokes:['Shaymin']},
      '69,138': {n:'San Salvador', pokes:['Mew']},
      '65,9': {n:'La Quiaca', pokes:['Zygarde']},
      '19,11': {n:'Abra Pampa', pokes:['Meloetta']},
      '24,98': {n:'Salar de Cauchari', pokes:['Cobalion','Terrakion','Virizion']},
      '128,177': {n:'Lagunas de Yala', pokes:['Suicune']},
      '36,142': {n:'Costa del Río Grande', pokes:['Kyogre']},
      '6,65': {n:'Laguna de los Pozuelos', pokes:['Keldeo']},
      '114,26': {n:'Humahuaca', pokes:['Manaphy']},
      '64,247': {n:'Termas de Reyes', pokes:['Tapu Fini']},
      '96,250': {n:'Cañaverales de San Pedro', pokes:['Tapu Bulu']},
      '64,287': {n:'Usina del río Reyes', pokes:['Tapu Koko']},
      '96,292': {n:'Ruinas del Pucará de Perico', pokes:['Tapu Lele']}
    }
  },
  mina: {
    nombre:'Mina de Minerales',
    cols:26,
    rows:[
      "SSSSSSSSSSSSSESSSSSSSSSSSS",
      "SooooooooooooooooooooooooS",
      "So000oo0000oooo000oooooooS",
      "SoooSSoooooobooooooooSSooS",
      "SoooSSoooSSoooooSSoooSSooS",
      "SooboooooSSoooooSSoooooboS",
      "So000oo00SSooSooSS0o0000oS",
      "So000ooooooooSooo00ooooooS",
      "Sooooo00oooooooooooooooooS",
      "SoooSSooooSSSooSSSoooSSooS",
      "SoooSSoooooobooooooooSSooS",
      "So0000ooooo000000ooo0000oS",
      "SooooooooooooooooooooooooS",
      "SSSSSSSSSSSSSSSSSSSSSSSSSS"
    ],
    zonas:[
      {n:'Mina de Minerales', x0:1, y0:1, x1:24, y1:12}
    ],
    carteles:{}
  },
  cueva: {
    nombre:'Cueva Secreta',
    cols:20,
    rows:[
      "SSSSSSSSSESSSSSSSSSS",
      "SooooooooooooooooooS",
      "SokkkkkkkkkkkkkkkkoS",
      "SokkkkkkooookkkkkkoS",
      "SoooSSSSooooSSSSoooS",
      "SoooSSSSokkoSSSSoooS",
      "SoboSSSSokkoSSSSoooS",
      "SoooSSSSokkoSSSSoooS",
      "SoooSSSSokkoSSSSoooS",
      "SoooSSSSooooSSSSoooS",
      "SoookkkkkkkkkkkkoboS",
      "SoookkbkkkkkkkkkoooS",
      "SSSSSSSSoLooSSSSSSSS",
      "SSSSSSSSSSSSSSSSSSSS"
    ],
    zonas:[
      {n:'Cueva Secreta', x0:1, y0:1,  x1:18, y1:11},
      {n:'El Altar',      x0:8, y0:12, x1:11, y1:12}
    ],
    carteles:{},
    /* El altar del fondo saca el legendario de la región por la que bajaste. */
    santuariosPorRegion:{
      kanto: {n:'Altar de la Cueva de Kanto', pokes:['Articuno','Zapdos','Moltres']},   // Mewtwo pasó a la incursión de Kanto
      johto: {n:'Altar de la Cueva de Johto', pokes:['Celebi']},
      hoenn: {n:'Altar de la Cueva de Hoenn', pokes:['Regirock','Regice','Registeel','Jirachi','Deoxys']},
      sinnoh: {n:'Pilar Lanza', pokes:['Dialga','Palkia','Arceus','Darkrai','Regigigas']},
      unova: {n:'Laboratorio Congelado', pokes:['Genesect']},
      kalos: {n:'Guarida del Caos', pokes:['Yveltal']},
      alola: {n:'Altar de la Cueva de Alola', pokes:['Solgaleo','Lunala']}
    }
  }
};

/* ---------- Mapa sin espacios muertos ----------
   Zeta 27/10: "que no queden lugares sin poder entrar". Después de armar los mapas se revisa que TODO casillero
   caminable se pueda alcanzar desde el punto de partida. Si quedó algún bolsón aislado (un claro rodeado de árboles,
   una isla, un tramo de puente suelto) se abre el paso más corto: claro en el bosque, puente en el agua, paso en la
   montaña. Es determinístico (todos los celulares arman el mismo mapa) y se vuelve a verificar solo si el mapa cambia. */
const REPARA_COSTO = {'#': 1, 'n': 3, 'g': 3, 's': 3, '~': 3, '^': 3, 'Z': 3, 'V': 6, 'M': 4, 'x': 4, 'S': 3};
const REPARA_CAMBIO = {'#': ',', 'n': ',', 'g': ',', 's': ',', '~': 'B', '^': '.', 'Z': 'N', 'V': 'F', 'M': '.', 'x': '.', 'S': 'o'};
function repararMapa(mapa, inicioCh){
  const W = mapa.cols, H = mapa.rows.length;
  const g = mapa.rows.map(r => r.split(''));
  const camina = ch => !!(ADV_TILE[ch] && ADV_TILE[ch].walk);
  let ini = null;
  for(let y = 0; y < H && !ini; y++) for(let x = 0; x < W; x++) if(g[y][x] === inicioCh){ ini = [x, y]; break; }
  if(!ini) return {abiertos: 0, bolsones: 0};
  const alcanzables = () => {
    const vis = new Uint8Array(W * H), pila = [ini[1] * W + ini[0]]; vis[pila[0]] = 1;
    while(pila.length){
      const i = pila.pop(), x = i % W, y = (i / W) | 0;
      for(const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
        const nx = x + dx, ny = y + dy;
        if(nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if(!vis[j] && camina(g[ny][nx])){ vis[j] = 1; pila.push(j); }
      }
    }
    return vis;
  };
  let vis = alcanzables(), abiertos = 0, bolsones = 0;
  for(let guardia = 0; guardia < 600; guardia++){
    // primer casillero caminable que no se alcanza
    let obj = -1;
    for(let y = 0; y < H && obj < 0; y++) for(let x = 0; x < W; x++) if(camina(g[y][x]) && !vis[y * W + x]){ obj = y * W + x; break; }
    if(obj < 0) break;
    bolsones++;
    // todo el bolsón (se avanza desde él hacia afuera)
    const bols = [obj], marca = new Uint8Array(W * H); marca[obj] = 1;
    for(let k = 0; k < bols.length; k++){
      const x = bols[k] % W, y = (bols[k] / W) | 0;
      for(const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
        const nx = x + dx, ny = y + dy;
        if(nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if(!marca[j] && camina(g[ny][nx]) && !vis[j]){ marca[j] = 1; bols.push(j); }
      }
    }
    // camino más barato (Dijkstra) desde el bolsón hasta cualquier casillero alcanzable
    const dist = new Float32Array(W * H).fill(1e9), prev = new Int32Array(W * H).fill(-1);
    let cola = bols.map(i => { dist[i] = 0; return i; }), meta = -1;
    const sacar = () => { let b = 0; for(let i = 1; i < cola.length; i++) if(dist[cola[i]] < dist[cola[b]]) b = i; const r = cola[b]; cola[b] = cola[cola.length - 1]; cola.pop(); return r; };
    while(cola.length){
      const i = sacar(), x = i % W, y = (i / W) | 0;
      if(vis[i] && !marca[i]){ meta = i; break; }
      for(const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
        const nx = x + dx, ny = y + dy;
        if(nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;   // el borde del mapa no se toca
        const j = ny * W + nx, ch = g[ny][nx];
        const c = camina(ch) ? 0 : (REPARA_COSTO[ch] !== undefined ? REPARA_COSTO[ch] : 60);
        if(dist[i] + c + .01 < dist[j]){ dist[j] = dist[i] + c + .01; prev[j] = i; if(!cola.includes(j)) cola.push(j); }
      }
    }
    if(meta < 0){ for(const i of bols) vis[i] = 1; continue; }   // no hay forma razonable de unirlo: se deja
    for(let i = meta; i >= 0 && !marca[i]; i = prev[i]){
      const x = i % W, y = (i / W) | 0, ch = g[y][x];
      if(!camina(ch)){ g[y][x] = REPARA_CAMBIO[ch] || '.'; abiertos++; }
    }
    vis = alcanzables();
  }
  mapa.rows = g.map(r => r.join(''));
  return {abiertos, bolsones};
}
/* Zonas de fuego (29/10, pedido de Zeta): más lugares donde salen Pokémon de fuego en las dos primeras regiones (Kanto y Johto).
   Seis claros en cada una, repartidos de norte a sur; centros (x, y) elegidos sobre pasto/árboles lejos de edificios, agua y objetos.
   Se arma antes de repararMapa, así que si algún claro tapa un camino se vuelve a abrir solo. */
const ZONAS_FUEGO = [[66, 127], [76, 144], [77, 202], [97, 211], [83, 228], [59, 233], [117, 132], [141, 155], [119, 167], [152, 193], [121, 219], [145, 229]];        // fuegos de Valles y Yungas (trasladados con la grilla 3x3)
(() => {
  const g = ADV_MAPS.overworld.rows.map(r => r.split(''));
  ZONAS_FUEGO.forEach(([cx, cy]) => {
    for(let dy = -2; dy <= 2; dy++) for(let dx = -3; dx <= 3; dx++) if((dx * dx) / 9.5 + (dy * dy) / 4.5 <= 1) g[cy + dy][cx + dx] = '%';
  });
  ADV_MAPS.overworld.rows = g.map(r => r.join(''));
})();
const MAPA_REPARO = {overworld: repararMapa(ADV_MAPS.overworld, '@'), cueva: repararMapa(ADV_MAPS.cueva, 'E'), mina: repararMapa(ADV_MAPS.mina, 'E')};


/* Qué tipos salen en cada bioma. Las legendarias NO entran en los biomas
   normales: se consiguen en el altar de la cueva o de casualidad (ver
   PROB_LEGENDARIA_SUELTA), para que sigan siendo difíciles de encontrar. */
const ADV_TIPOS = {
  hierba:    ['grass','bug','normal','poison','fairy'],
  agua:      ['water','ice'],   // 01/12 Zeta: en el agua y cerca del agua, sólo Agua y Hielo
  volcan:    ['fire','rock','ground','dragon'],
  fuego:     ['fire'],
  cueva:     ['rock','ground','steel','dark','ghost','fighting'],
  mina:      ['rock','ground','steel'],   // 13/11: las minas sólo dan minerales (roca, tierra y acero) de la región de la entrada
  hielo:     ['ice','water'],   // 01/12 Zeta: en la nieve, Hielo (70 %) o Agua (30 %): ver pesoDelTerreno
  /* 'flying' se sumó acá (06/09 la nota decía "no hay flying" porque sólo
     estaban Kanto/Johto/Hoenn; con Teselia y Kalos ya hay voladores puros
     -Tornadus, Bombirdier, etc- y no tenían NINGÚN bioma. Zapdos ya probaba
     que eléctrico+volador combinan bien en este mundo). */
  electrico: ['electric','steel','flying'],
  psiquico:  ['psychic','ghost','fairy'],
  cienaga:   ['poison','ground','bug'],
  lucha:     ['fighting']          // la cancha del Estadio 23 de Agosto (Zeta 31/10)
};
/* Probabilidad por casillero caminado. Bajas a propósito: con .18 no se podía
   dar tres pasos sin que saltara un encuentro. */
const ADV_PROB = { hierba:.14, agua:.12, volcan:.16, fuego:.16, cueva:.14, mina:.18, hielo:.16,
                   electrico:.16, psiquico:.16, cienaga:.16, lucha:.18, legendario:.12 };   // 28/10: Zeta pidió que los salvajes salgan el DOBLE de seguido (antes .07 .06 .08 .07 .08 .08 .08 .08); el legendario no se tocó
const DESCANSO_ENCUENTRO = 64;   // píxeles a caminar tras un encuentro antes de que salga otro

/* Probabilidad real de encuentro para un bioma: durante un evento con
   boostEncuentrosFactor se multiplica, salvo 'legendario' — ese ya tiene su
   propio boost (cooldown de 15 min en vez de 1 por día), así que subirle
   también la probabilidad de encuentro sería duplicar el empujón. */
function probEncuentro(bioma){
  const base = ADV_PROB[bioma] || .15;
  const ev = eventoActivo();
  if(ev && ev.boostEncuentrosFactor && bioma !== 'legendario') return Math.min(.9, base * ev.boostEncuentrosFactor);
  return base;
}
/* El avistamiento ya no exige pisar el altar: alcanza con andar cerca. La
   cámara se aleja sola en advEscala() según haga falta para que jugador y
   altar entren los dos en pantalla. Radio chico a propósito (Zeta pidió que
   salgan menos seguido): que sea de verdad raro, no algo que pasa en
   cualquier paso por la cueva o cerca de cualquier altar del mundo. */
const RADIO_AVISTAMIENTO = 6;   // casilleros de distancia (Chebyshev) al altar

/* Los PNG de las bolas salen del mismo CDN que las figuritas (sprites de items
   de PokeAPI): son pixel-art, así que pegan con el mapa. */
const ITEM_CDN = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/items/';
const BOLAS = {
  roja:    {nombre:'Poké Ball',   img:ITEM_CDN + 'poke-ball.png',   precio:50,  cantidad:6, mult:1,   desc:'La común. Se venden de a 6.'},
  azul:    {nombre:'Súper Ball',  img:ITEM_CDN + 'great-ball.png',  precio:60,  cantidad:1, mult:1.6, desc:'Atrapa bastante mejor que la roja.'},
  ultra:   {nombre:'Ultra Ball',  img:ITEM_CDN + 'ultra-ball.png',  precio:120, cantidad:1, mult:2.6, desc:'La negra y amarilla: la mejor sin ser segura.'},
  maestra: {nombre:'Master Ball', img:ITEM_CDN + 'master-ball.png', precio:500, cantidad:1, mult:99, seguro:true, porDia:1,
            desc:'La violeta. Atrapa SIEMPRE, hasta un legendario. Sale carísima y sólo se vende 1 por día.'}
};

/* ====================== INCURSIONES (Zeta 31/10) ======================
   En cada región hay una guarida cerrada con un legendario (fuerza 90-100, mucha vida, pega más fuerte). La puerta se abre a horas
   fijas de Jujuy durante `duracionMin`; entran EXACTAMENTE 5 entrenadores y pelean todos contra él en la Arena. Si le ganan, cada uno
   recibe Incursión Balls según la parte del daño que hizo (3 / 2 / 1) para tirarle. El servidor (juego.js) usa esta misma tabla. */
/* 19/11 Zeta: legendarios y semilegendarios que rotan cada 10 min como jefes de TODAS las incursiones de los turnos diarios */
const POOL_JEFES_ROTA = [144, 145, 146, 150, 243, 149, 244, 245, 249, 250, 377, 248, 378, 379, 380, 381, 382, 373, 383, 384, 480, 481, 482, 376, 483, 484, 485, 486, 487, 445, 488, 491, 493, 638, 639, 635, 640, 641, 642, 643, 644, 706, 645, 646, 716, 717, 718, 784, 785, 786, 787, 788, 791, 887, 792, 800, 888, 889, 890, 998, 1007, 1008];
const INCURSIONES = {
  rotarTurnos: {cadaMin: 10, fmin: 80, pool: POOL_JEFES_ROTA},   // 19/11 Zeta: "todos los días de aquí en adelante, no 24 hs": en cada turno diario abren las 9 guaridas y el legendario cambia cada 10 min
  duracionMin: 190, jugadores: 6, probAtrapar: .35, vidaJefe: 41, escala: {5: {vida: 46, atk: 1}, 6: {vida: 52, atk: 1.2}},   // 26/11 Zeta: +20 % de vida y defensa x1,5 (arena.js; antes 34/38/43 y x1,25) · 24/11 Zeta: más vida (+20 %), defensa x1,25 (arena.js) y turnos 30 min más largos (160 → 190) ·   // 19/11 Zeta: turnos 2 h (antes 1 h 30) y vida 26 (antes 23) ·   // 19/11 Zeta: los turnos normales abren 1 h 30 min (antes 1 h) · vida del legendario 20 → 26 (un poco más) · 18/11 Zeta: los turnos normales abren 1 hora (antes 30 min)
  /* Zeta 31/10: 4 turnos fijos al día para todos (hora de Jujuy); en cada turno abren `porTurno` (4 de las 7) guaridas, que rotan: cada región tiene
     incursión en más de la mitad de los turnos, así hay siempre dónde jugar. Un solo intento por entrenador por turno (para todas las guaridas juntas). */
  turnos: [9, 14, 19, 23], porTurno: 5,   // 18/11: 9 guaridas (se sumaron Yavi y el Cardonal) y abren 5 por turno
  /* Aperturas ESPECIALES (fuera de los turnos): ventana propia con su propia clave (un intento nuevo por entrenador), abren las guaridas de `regiones` ('todas' = las 7).
     03/11 Zeta: compensación por las peleas que no arrancaban (bug de arena.js), 30 minutos desde 23:32 hora de Jujuy. */
  extras: [/* 01/12 Zeta: incursiones de hoy hasta las 04:00 de Jujuy del 02/12 (07:00 UTC), las 9 guaridas, jefe rotativo cada 10 min. Va primero. */
    {desde: 1796178780000, hasta: 1796194800000, clave: 'EXTRA-20261201-NOCHE', regiones: 'todas', shinyGrupo: {prob: .4, porCada: 3}, rotar: {cadaMin: 10, fmin: 90, pool: POOL_JEFES_ROTA}},   // 01/12 (23:55 Zeta: nivel de 80 a 100 al azar y más shiny: 4 de cada 10 incursiones ganadas, 1 de cada 3 ganadores) Zeta: algunos shiny al azar y con bajo porcentaje: en el 20 % de las incursiones ganadas les toca a ALGUNOS (1 de cada 4 de los que ganan)
    /* 29/11 Zeta: incursión de hoy hasta las 04:00 de Jujuy (07:00 UTC), las 9 guaridas, jefe rotativo cada 10 min. */
    {desde: 1796005738018, hasta: 1796022000000, clave: 'EXTRA-20261129-NOCHE', regiones: 'todas', rotar: {cadaMin: 10, fmin: 80, pool: POOL_JEFES_ROTA}},
    /* 26/11 Zeta: RONDA SHINY hasta las 04:00 de Jujuy, las 9 guaridas, jefe rotativo cada 10 min. `shinyGrupo`: en el 70 % de las incursiones ganadas les toca shiny a
       ALGUNOS (1 de cada 3 de los que ganan: de 6, 2), no a todos; el nivel de lo que queda por atrapar sale al azar para cada uno (fmin-100). Va primero. */
    {desde: 1795662515956, hasta: 1795676400000, clave: 'EXTRA-20261126-SHINY', regiones: 'todas', shinyGrupo: {prob: .7, porCada: 3},
     rotar: {cadaMin: 10, fmin: 80, pool: POOL_JEFES_ROTA}},
    /* 18/11 Zeta: RONDA NOCTURNA DE LEGENDARIOS Y SEMILEGENDARIOS, las 9 guaridas abiertas desde las 00:30 hasta las 04:00 de Jujuy (07:00 UTC). El jefe de cada guarida CAMBIA cada 10 min (pool `rotar.pool`, distinto en cada guarida);
       cada cambio es un intento nuevo. Fuerza 80-100 (`fmin`). Va primero. */
    /* 24/11 Zeta: ronda nocturna otra vez, desde 00:40 hasta 04:30 Jujuy (07:30 UTC). */
    {desde: 1795491394736, hasta: 1795505400000, clave: 'EXTRA-20261124-NOCHE', regiones: 'todas',
     rotar: {cadaMin: 10, fmin: 80, pool: [144, 145, 146, 150, 243, 149, 244, 245, 249, 250, 377, 248, 378, 379, 380, 381, 382, 373, 383, 384, 480, 481, 482, 376, 483, 484, 485, 486, 487, 445, 488, 491, 493, 638, 639, 635, 640, 641, 642, 643, 644, 706, 645, 646, 716, 717, 718, 784, 785, 786, 787, 788, 791, 887, 792, 800, 888, 889, 890, 998, 1007, 1008]}},
    {desde: 1794972426166, hasta: 1794985200000, clave: 'EXTRA-20261118-NOCHE2', regiones: 'todas',
     rotar: {cadaMin: 10, fmin: 80, pool: [144, 145, 146, 150, 243, 149, 244, 245, 249, 250, 377, 248, 378, 379, 380, 381, 382, 373, 383, 384, 480, 481, 482, 376, 483, 484, 485, 486, 487, 445, 488, 491, 493, 638, 639, 635, 640, 641, 642, 643, 644, 706, 645, 646, 716, 717, 718, 784, 785, 786, 787, 788, 791, 887, 792, 800, 888, 889, 890, 998, 1007, 1008]}},
    /* 16/11 Zeta: RONDA SHINY FAMOSOS (Charizard, etc.), 7 guaridas 5 h, va primero. */
    {desde: 1794800661000, hasta: 1794818661000, clave: 'EXTRA-20261116-SHINYFAMOSOS', regiones: 'todas'},
    /* 16/11 Zeta: RONDA SHINY LEGENDARIOS, las 7 guaridas abiertas 5 h; el legendario de cada guarida sale SIEMPRE shiny (ver `shiny.evento`). Va primero. */
    {desde: 1794799684000, hasta: 1794817684000, clave: 'EXTRA-20261116-SHINYLEG', regiones: 'todas'},
    /* 15/11 Zeta: EDICIÓN ESPECIAL, las 7 guaridas abiertas 5 horas desde las 23:00 de Jujuy (hasta las 04:00). Un intento nuevo por legendario. */
    {desde: 1794794400000, hasta: 1794812400000, clave: 'EXTRA-20261115-ESPECIAL5H', regiones: 'todas'},
    /* 04/11 Zeta: incursión ESPECIAL en la última región (Alola): el jefe es el GENGAR BLANCO (shiny, fijo), se ve en la guarida. 3 h. Va primero: tiene prioridad sobre la apertura del evento shiny. */
    {desde: 1793763715457, hasta: 1793774515457, clave: 'EXTRA-20261104-GENGAR', regiones: ['alola'], jefe: {id: 94, s: true}},
    {desde: 1793673436351, hasta: 1793675236351, clave: 'EXTRA-20261103', regiones: 'todas'}, {desde: 1793674724004, hasta: 1793676524004, clave: 'EXTRA-20261103B', regiones: 'todas'}, {desde: 1793676524004, hasta: 1793678324004, clave: 'EXTRA-20261103C', regiones: 'todas'},
    /* 03/11 23:55 Zeta: apertura de 4 HORAS de las 7 guaridas con shiny reforzado (ver `shiny.evento`; sólo hoy) */
    {desde: 1793760865075, hasta: 1793775265075, clave: 'EXTRA-20261104-SHINY', regiones: 'todas'}],
  /* SHINY de incursión (Zeta 03/11): al ganar, lo que queda por atrapar puede ser SHINY. Siempre: `prob` de que el legendario sea shiny (los legendarios sólo salen acá).
     Durante `evento` (4 h, sólo hoy): `probPool` de que aparezca un shiny famoso de la historia Pokémon (lista `pool`, fuerza 90-100) y `probPropio` de que el legendario sea shiny. */
  shiny: {
    prob: .003,   // 19/11 Zeta: bajada de 6 % a 1 % y luego a 0,3 % (salió varias veces) (muy difícil); en las rondas rotativas se sortea por jugador al ganar y sin cartel
    evento: {desde: 1794800661000, hasta: 1794818661000, destacados: [6, 130, 149, 94, 448, 445], probDest: .50, probPool: .30, probPropio: .20},   // 16/11 ronda shiny famosos (la anterior: legendario siempre shiny)
    pool: [6, 3, 9, 25, 59, 65, 68, 103, 133, 143, 359, 130, 149, 94, 248, 197, 196, 448, 445, 373, 376, 658, 257, 350, 151, 251, 245, 243, 244, 144, 145, 146, 385, 491, 250, 382, 383, 483, 484, 643, 644]
    /* Charizard negro, Gyarados rojo (Lago de la Furia), Dragonite, Gengar, Tyranitar, Umbreon, Espeon, Lucario, Garchomp, Salamence, Metagross, Greninja, Blaziken, Milotic,
       Mew, Celebi, Suicune/Raikou/Entei, aves de Kanto, Jirachi, Darkrai, Ho-Oh, Kyogre, Groudon, Dialga, Palkia, Reshiram, Zekrom */
  },
  regiones: [
    {region: 'kanto',  legendario: 150},   // Mewtwo
    {region: 'johto',  legendario: 249},   // Lugia
    {region: 'hoenn',  legendario: 384},   // Rayquaza
    {region: 'sinnoh', legendario: 487},   // Giratina
    {region: 'unova',  legendario: 646},   // Kyurem
    {region: 'kalos',  legendario: 716},   // Xerneas
    {region: 'alola',  legendario: 800},   // Necrozma
    {region: 'yavi',   legendario: 646},   // 18/11 guarida nueva en Puna norte (Yavi): Kyurem (ya es exclusivo de incursión, no cambia sobres)
    {region: 'coctaca', legendario: 384}   // 18/11 guarida nueva en el Cardonal (Alta Quebrada): Rayquaza (ya es exclusivo de incursión)
  ]
};
/* Los legendarios de las incursiones SÓLO se consiguen ahí (Zeta 31/10): sobres, canje, pasto, altares y regalos al azar usan DATA_LIBRE */
const SOLO_INCURSION = new Set(INCURSIONES.regiones.map(r => r.legendario));
const DATA_LIBRE = DATA.filter(p => !SOLO_INCURSION.has(p.id));
const GUARIDAS = [{"region": "kanto", "x0": 56, "y0": 222, "w": 13, "h": 11, "suelo": "verde", "puerta": [62, 229], "piso": [3, 2, 7, 5]}, {"region": "johto", "x0": 114, "y0": 223, "w": 13, "h": 11, "suelo": "verde", "puerta": [120, 230], "piso": [3, 2, 7, 5]}, {"region": "hoenn", "x0": 8, "y0": 222, "w": 13, "h": 11, "suelo": "fuego", "puerta": [14, 229], "piso": [3, 2, 7, 5]}, {"region": "sinnoh", "x0": 114, "y0": 103, "w": 13, "h": 11, "suelo": "fuego", "puerta": [120, 110], "piso": [3, 2, 7, 5]}, {"region": "unova", "x0": 6, "y0": 103, "w": 13, "h": 11, "suelo": "verde", "puerta": [12, 110], "piso": [3, 2, 7, 5]}, {"region": "kalos", "x0": 60, "y0": 103, "w": 13, "h": 11, "suelo": "verde", "puerta": [66, 110], "piso": [3, 2, 7, 5]}, {"region": "alola", "x0": 56, "y0": 267, "w": 13, "h": 11, "suelo": "fuego", "puerta": [62, 274], "piso": [3, 2, 7, 5]}, {"region": "yavi", "x0": 60, "y0": 62, "w": 13, "h": 11, "suelo": "verde", "puerta": [66, 69], "piso": [3, 2, 7, 5]}, {"region": "coctaca", "x0": 116, "y0": 54, "w": 13, "h": 11, "suelo": "verde", "puerta": [122, 61], "piso": [3, 2, 7, 5]}];   // (las escribe aplicar_mundo6.py: dónde está cada guarida en el mapa)
const INC_BALL = {nombre: 'Incursión Ball', img: ITEM_CDN + 'beast-ball.png'};
let incBolas = 0, incursionPendiente = null;   // vienen del servidor
/* ¿Qué guaridas abren en cada turno? El número de turno (día * 4 + turno del día) reparte las 7 regiones de a `porTurno`, dando la vuelta sin parar. */
/* 24/11 (lentitud en la Aventura): el mapa pedía los horarios de las 9 guaridas varias veces en CADA cuadro (cuentas de turnos + formato de fecha con Intl, caro en celulares),
   justo donde queda parado el jugador al salir de una incursión. Se calcula una vez por segundo por guarida. */
const _apCache = new Map();
function aperturaIncursion(cfg, ahora){
  if(Math.abs(ahora - Date.now()) < 5000){   // solo el "ahora" real (las pruebas pasan horas inventadas)
    const c = _apCache.get(cfg.region);
    if(c && ahora - c.t < 1000 && ahora >= c.t) return c.v;
    const v = aperturaIncursionCalc(cfg, ahora); _apCache.set(cfg.region, {t: ahora, v}); return v;
  }
  return aperturaIncursionCalc(cfg, ahora);
}
function aperturaIncursionCalc(cfg, ahora){
  const H = 3 * 3600e3, dur = INCURSIONES.duracionMin * 60e3, T = INCURSIONES.turnos, n = INCURSIONES.regiones.length, k = INCURSIONES.porTurno;
  const ex = (INCURSIONES.extras || []).find(e => ahora >= e.desde && ahora < e.hasta && (e.regiones === 'todas' || e.regiones.includes(cfg.region)));
  if(ex && ex.rotar){   // 18/11: el jefe cambia cada `cadaMin` minutos; cada cambio es una apertura nueva (intento nuevo). Misma cuenta que el servidor (juego.js).
    const cada = ex.rotar.cadaMin * 60e3, slot = Math.floor((ahora - ex.desde) / cada), iReg = INCURSIONES.regiones.findIndex(r => r.region === cfg.region);
    return {abierta: true, desde: ex.desde + slot * cada, hasta: ex.hasta, cambia: Math.min(ex.desde + (slot + 1) * cada, ex.hasta), jefe: {id: ex.rotar.pool[(slot * n + iReg) % ex.rotar.pool.length], s: false}, fmin: ex.rotar.fmin};
  }
  if(ex) return {abierta: true, desde: ex.desde, hasta: ex.hasta, jefe: ex.jefe};
  const idx = INCURSIONES.regiones.findIndex(r => r.region === cfg.region), loc = new Date(ahora - H);
  let proxima = null;
  for(let off = -1; off <= 4; off++) T.forEach((h, ti) => {
    const dia = Date.UTC(loc.getUTCFullYear(), loc.getUTCMonth(), loc.getUTCDate() + off);
    const turno = Math.floor(dia / 86400e3) * T.length + ti;
    let toca = false; for(let q = 0; q < k; q++) if((turno * k + q) % n === idx) toca = true;
    const rt = INCURSIONES.rotarTurnos; if(rt) toca = true;   // con la ronda rotativa abren las 9 en cada turno
    if(!toca) return;
    const desde = dia + h * 3600e3 + H;
    if(ahora >= desde && ahora < desde + dur && rt){   // misma cuenta que el servidor (juego.js)
      const cada = rt.cadaMin * 60e3, slot = Math.floor((ahora - desde) / cada), semilla = Math.floor(desde / 3600e3);
      proxima = {abierta: true, desde: desde + slot * cada, hasta: desde + dur, cambia: Math.min(desde + (slot + 1) * cada, desde + dur), jefe: {id: rt.pool[(slot * n + idx + semilla * 7) % rt.pool.length], s: false}, fmin: rt.fmin};
    }
    else if(ahora >= desde && ahora < desde + dur){ proxima = {abierta: true, desde, hasta: desde + dur}; }
    else if(desde > ahora && !(proxima && proxima.abierta) && (proxima === null || desde < proxima)) proxima = desde;
  });
  return proxima && proxima.abierta ? proxima : {abierta: false, proxima};
}
const diaHoraJujuy = t => { const d = new Date(t), hoy = new Date(Date.now() - 3 * 3600e3), x = new Date(t - 3 * 3600e3); const dif = Math.round((Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()) - Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate())) / 86400e3); return (dif === 0 ? 'hoy' : dif === 1 ? 'mañana' : 'en ' + dif + ' días') + ' a las ' + d.toLocaleTimeString('es-AR', {timeZone: 'America/Argentina/Jujuy', hour: '2-digit', minute: '2-digit', hour12: false}); };
/* "hoy 23:00", "mañana 09:00" o "vie 14:00": el cartel de la puerta cerrada siempre dice QUÉ DÍA abre (hora de Jujuy) */
/* ---------- Botón ⚔️ "Incursión": cartel que dice dónde hay una abierta, a qué distancia queda y para qué lado, y una flecha que te guía ---------- */
let advGuia = null;   // región de la guarida a la que te guía la flecha (o null)
let advGuiaObj = null;   // 14/11 modo historia: casillero {x, y} de un líder o del Guardián al que te guía la flecha (o null). Una sola flecha a la vez
const REGION_LOCAL = {kanto: 'Valles', johto: 'Yungas', hoenn: 'Quebrada', sinnoh: 'Alta Quebrada', unova: 'Puna', kalos: 'Puna norte', alola: 'Valle de los Pericos', yavi: 'Yavi (Puna norte)', coctaca: 'Cardonal (Alta Quebrada)'};
function rumboA(gx, gy){
  const dx = gx - advX, dy = gy - advY, dist = Math.round(Math.hypot(dx, dy));
  const ang = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, nombres = ['este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste', 'norte', 'noreste'];
  return {dist, rumbo: nombres[Math.round(ang / 45) % 8]};
}
/* 04/11: evento SHINY de incursiones activo (INCURSIONES.shiny.evento) */
function eventoShinyInc(ahora = Date.now()){ const e = INCURSIONES.shiny && INCURSIONES.shiny.evento; return e && ahora >= e.desde && ahora < e.hasta ? e : null; }
function panelIncursiones(){
  const lista = document.getElementById('advIncLista'), sub = document.getElementById('advIncSub');
  const ahora = Date.now(), filas = GUARIDAS.map(g => { const cfg = cfgIncursion(g.region); return {g, cfg, ap: aperturaIncursion(cfg, ahora), p: Object.assign({}, DATA.find(d => d.id === jefeGuarida(cfg, aperturaIncursion(cfg, ahora)).id) || {name: '?', img: ''}, (aperturaIncursion(cfg, ahora).jefe || {}).s ? {sh: 1} : {})}; });
  filas.sort((a, b) => (b.ap.abierta - a.ap.abierta) || ((a.ap.proxima || 0) - (b.ap.proxima || 0)));
  const hay = filas.filter(f => f.ap.abierta).length;
  const evS = eventoShinyInc();
  const evG = (INCURSIONES.extras || []).find(e => e.shinyGrupo && ahora >= e.desde && ahora < e.hasta);
  sub.innerHTML = (evG ? `<b style="color:#FFD84A">✨ RONDA SHINY hasta las ${horaJujuy(evG.hasta)}:</b> si ganan, a algunos les puede tocar <b>shiny</b> (se descubre al atraparlo). El <i class="nv">NV</i> sale al azar para cada uno. <br>` : '') + (evS ? `<b style="color:#FFD84A">✨ EVENTO SHINY hasta las ${horaJujuy(evS.hasta)}:</b> al ganar una incursión puede aparecer un <b>shiny</b> (<b>Charizard</b>, <b>Gengar blanco</b>, Gyarados, Mew, legendarios y más). <br>` : '') + (hay ? `Abiertas ahora: ${hay}. Cierran a las ${horaJujuy(filas[0].ap.hasta)} (hora de Jujuy). Tocá "Guiarme" y te sale una flecha.` : `No hay ninguna abierta. Turnos: 09:00, 14:00, 19:00 y 23:00 (hora de Jujuy).`);
  lista.innerHTML = filas.map(({g, cfg, ap, p}) => {
    const r = advMapa === 'overworld' ? rumboA(g.puerta[0], g.puerta[1]) : null;
    const donde = r ? `a ${r.dist} casilleros al ${r.rumbo}` : 'en el mapa (salí de la cueva)';
    const dentro = ap.abierta ? `<span class="adv-inc-dentro" data-dentro="${g.region}">${textoDentro(g.region)}</span>` : '';
    return `<div class="adv-inc-fila${ap.abierta ? ' abierta' : ''}"><img src="${p.sh ? imgVario(p) : p.img}" alt="" onerror="this.style.visibility='hidden'">` +
      `<div class="adv-inc-texto"><b>${REGION_LOCAL[g.region] || g.region}</b> · ${p.name}${p.sh ? ' ✨ BLANCO' : ''}${dentro}<br>${ap.abierta ? (ap.hasta - Date.now() > 12 * 3600e3 ? '🔴 <b>ABIERTA siempre</b>' : '🔴 <b>ABIERTA</b> hasta las ' + horaJujuy(ap.hasta)) + (ap.cambia && ap.cambia < ap.hasta ? ' · cambia de legendario a las ' + horaJujuy(ap.cambia) : '') : '🔒 abre ' + etiquetaApertura(ap.proxima)}<br><small>${donde}</small></div>` +
      `<button type="button" data-reg="${g.region}" class="${advGuia === g.region ? 'activo' : ''}">${advGuia === g.region ? 'Quitar flecha' : 'Guiarme'}</button></div>`;
  }).join('');
  lista.querySelectorAll('button[data-reg]').forEach(b => b.onclick = () => {
    advGuia = advGuia === b.dataset.reg ? null : b.dataset.reg;
    if(advGuia) advGuiaObj = null;   // una sola flecha a la vez
    if(advGuia) cerrarPanelIncursiones(); else panelIncursiones();
  });
}
function abrirPanelIncursiones(){ teclasApretadas.clear(); advEje = {x: 0, y: 0}; panelIncursiones(); document.getElementById('advIncPanel').hidden = false; mirarDentro(); }
/* 26/11: cuántos entrenadores hay adentro de cada guarida (se le pregunta al servidor sólo mientras se mira: panel abierto o parado en la puerta) */
let incDentro = {}, incDentroT = {}, incDentroReloj = 0;
function textoDentro(region){
  const d = incDentro[region];
  if(!d) return '';
  const e = d.esperando, p = d.peleando;
  if(!e && !p) return '👥 Todavía no entró nadie';
  return '👥 ' + [e ? e + (e === 1 ? ' esperando' : ' esperando') + ' adentro' : '', p ? p + ' peleando' : ''].filter(Boolean).join(' · ');
}
function pedirDentro(region){
  if(typeof MODO_SERVIDOR === 'undefined' || !MODO_SERVIDOR) return;
  const k = region || '*';
  if(Date.now() - (incDentroT[k] || 0) < 7000) return;
  incDentroT[k] = Date.now();
  fetch(SERVIDOR_URL + '/incursion/estado' + (region ? '?region=' + region : '')).then(r => r.json()).then(res => {
    if(!res || !res.ok) return;
    Object.assign(incDentro, res.regiones);
    document.querySelectorAll('[data-dentro]').forEach(el => el.textContent = textoDentro(el.dataset.dentro));
    const b = document.getElementById('advIncBtn');
    if(b && b.dataset.base && b.dataset.reg){ const d = incDentro[b.dataset.reg], n = d ? d.esperando : 0; b.textContent = b.dataset.base + (n ? ` · 👥 ${n} adentro` : ''); }
  }).catch(() => {});
}
function mirarDentro(){
  clearInterval(incDentroReloj);
  incDentroT['*'] = 0; pedirDentro();
  incDentroReloj = setInterval(() => { if(document.getElementById('advIncPanel').hidden) return clearInterval(incDentroReloj); pedirDentro(); }, 8000);
}
function cerrarPanelIncursiones(){ document.getElementById('advIncPanel').hidden = true; }
function actualizarPuntoIncursion(){
  const pt = document.getElementById('advIncPunto'); if(!pt) return;
  const ahora = Date.now(); pt.hidden = !INCURSIONES.regiones.some(r => aperturaIncursion(r, ahora).abierta);
}
/* La flecha dorada: sale de tu personaje y apunta a la guarida elegida, con la distancia. Se quita sola al llegar. Se dibuja en la capa de arriba. */
function dibujarGuiaIncursion(g){
  if((!advGuia && !advGuiaObj) || advMapa !== 'overworld') return;
  const gu = advGuiaObj ? null : GUARIDAS.find(x => x.region === advGuia); if(!advGuiaObj && !gu) return;
  const tx = (advGuiaObj ? advGuiaObj.x : gu.puerta[0]) * ADV_PX + 8, ty = (advGuiaObj ? advGuiaObj.y : gu.puerta[1]) * ADV_PX + 8, px = advPx + 8, py = advPy + 8, dist = Math.hypot(tx - px, ty - py) / ADV_PX;
  if(dist < 3){ advGuia = null; advGuiaObj = null; return; }
  const ang = Math.atan2(ty - py, tx - px), R0 = 34, cx = px - camGuia.x + Math.cos(ang) * R0, cy = py - camGuia.y + Math.sin(ang) * R0, lat = (Math.sin(Date.now() / 220) + 1) / 2;
  g.save(); g.translate(cx, cy); g.rotate(ang);
  g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(15 + lat * 3, 0); g.lineTo(-7, -11); g.lineTo(-2, 0); g.lineTo(-7, 11); g.closePath(); g.fill();
  g.fillStyle = '#FFD25E'; g.beginPath(); g.moveTo(12 + lat * 3, 0); g.lineTo(-5, -8); g.lineTo(-1, 0); g.lineTo(-5, 8); g.closePath(); g.fill();
  g.restore();
  g.font = 'bold 9px sans-serif'; g.textAlign = 'center';
  const txt = (advGuiaObj ? '🏅 ' : '⚔️ ') + Math.round(dist), w = g.measureText(txt).width + 8;
  g.fillStyle = 'rgba(10,16,40,.85)'; g.fillRect(cx - w / 2, cy + 12, w, 12); g.fillStyle = '#fff'; g.fillText(txt, cx, cy + 21.5);
}
const camGuia = {x: 0, y: 0};
/* Qué incursiones hay abiertas ahora (o cuáles abren en el próximo turno), para avisar al entrar a la Aventura */
function avisoIncursiones(){
  const LOCAL = {kanto: 'Valles', johto: 'Yungas', hoenn: 'Quebrada', sinnoh: 'Alta Quebrada', unova: 'Puna', kalos: 'Puna norte', alola: 'Valle de los Pericos', yavi: 'Yavi (Puna norte)', coctaca: 'Cardonal (Alta Quebrada)'};   // los nombres que se ven en el mapa
  const nombre = r => { const ap = aperturaIncursion(r, Date.now()), p = DATA.find(d => d.id === (ap.abierta && ap.jefe ? ap.jefe.id : r.legendario));   /* 19/11: con la ronda rotativa, el jefe de ahora (no el de siempre) */ return (LOCAL[r.region] || REGION_LABEL[r.region] || r.region) + ' (' + (p ? p.name : '?') + ')'; };
  const aps = INCURSIONES.regiones.map(r => [r, aperturaIncursion(r, Date.now())]);
  const abiertas = aps.filter(([, a]) => a.abierta);
  const evS = eventoShinyInc(), tagS = evS ? '✨ <b>EVENTO SHINY</b>: al ganar puede aparecer un shiny. ' : '';
  if(abiertas.length) return tagS + `⚔️ <b>Hay incursión abierta ahora</b> en: ${abiertas.map(([r]) => nombre(r)).join(', ')}. ${abiertas[0][1].hasta - Date.now() > 12 * 3600e3 ? 'Están siempre abiertas: el legendario de cada una cambia cada 10 minutos.' : 'Cierran a las ' + horaJujuy(abiertas[0][1].hasta) + '.'}`;
  const prox = Math.min(...aps.map(([, a]) => a.proxima || Infinity));
  if(!isFinite(prox)) return '';
  return `⚔️ Próxima incursión: <b>${etiquetaApertura(prox)}</b> en ${aps.filter(([, a]) => a.proxima === prox).map(([r]) => nombre(r)).join(', ')}.`;
}
const _etiCache = {};
const etiquetaApertura = t => { const m = Math.floor(Date.now() / 30000), c = _etiCache[t]; if(c && c.m === m) return c.v; const v = etiquetaAperturaCalc(t); _etiCache[t] = {m, v}; return v; };
const etiquetaAperturaCalc = t => {
  const J = 3 * 3600e3, dia = x => { const d = new Date(x - J); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
  const dif = Math.round((dia(t) - dia(Date.now())) / 86400e3), hora = new Date(t).toLocaleTimeString('es-AR', {timeZone: 'America/Argentina/Jujuy', hour: '2-digit', minute: '2-digit', hour12: false});
  const cuando = dif <= 0 ? 'hoy' : dif === 1 ? 'mañana' : new Date(t).toLocaleDateString('es-AR', {timeZone: 'America/Argentina/Jujuy', weekday: 'short'}).replace('.', '');
  return cuando + ' ' + hora;
};
const horaJujuy = t => new Date(t).toLocaleTimeString('es-AR', {timeZone: 'America/Argentina/Jujuy', hour: '2-digit', minute: '2-digit', hour12: false});
const cfgIncursion = region => INCURSIONES.regiones.find(r => r.region === region);
/* quién está en la guarida ahora: el legendario de la región, o el jefe fijo de una apertura especial (Gengar blanco) */
function jefeGuarida(cfg, ap){ return ap && ap.abierta && ap.jefe ? {id: ap.jefe.id, s: !!ap.jefe.s} : {id: cfg.legendario, s: false}; }
function guaridaEn(x, y){ return GUARIDAS.find(g => g.puerta[0] === x && g.puerta[1] === y) || null; }

const IMG_GUARIDA = {};
function dibujarGuaridas(ctx, camX, camY, vw, vh){
  const ahora = Date.now();
  for(const g of GUARIDAS){
    const px = g.x0 * ADV_PX - camX, py = g.y0 * ADV_PX - camY, W_ = g.w || 13, H_ = g.h || 11;
    if(px > vw + 40 || py > vh + 40 || px < -(W_ + 1) * ADV_PX || py < -(H_ + 1) * ADV_PX) continue;
    const cfg = cfgIncursion(g.region), ap = aperturaIncursion(cfg, ahora);
    const jf = jefeGuarida(cfg, ap), kimg = jf.id + (jf.s ? 's' : '');
    if(!IMG_GUARIDA[kimg]){ const im = new Image(), dp = DATA.find(d => d.id === jf.id) || {}; im.crossOrigin = 'anonymous'; im.src = (jf.s && dp.img ? imgVario(dp) : dp.img) || ''; IMG_GUARIDA[kimg] = im; }
    const im = IMG_GUARIDA[kimg], pi = g.piso || [3, 2, 7, 5];
    /* el legendario, a tamaño normal (2 casilleros), parado en el centro del claro */
    const lado = 2 * ADV_PX, cx = px + (pi[0] + pi[2] / 2) * ADV_PX, cy = py + (pi[1] + pi[3] / 2) * ADV_PX + Math.sin(ahora / 400) * 1.2;
    ctx.save();
    if(ap.abierta){
      const r = lado * (.9 + .08 * Math.sin(ahora / 250));
      const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, r); gr.addColorStop(0, 'rgba(255,214,90,.55)'); gr.addColorStop(1, 'rgba(255,214,90,0)');
      ctx.fillStyle = gr; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(cx, cy + lado * .42, lado * .32, lado * .1, 0, 0, 7); ctx.fill();   // sombra en el piso
    if(im.complete && im.naturalWidth) ctx.drawImage(im, cx - lado / 2, cy - lado / 2, lado, lado);
    ctx.restore();
  }
}
/* La puerta corrediza y el cartel se dibujan en la capa de arriba (la de las copas), así los árboles no los tapan. */
function dibujarPuertasGuaridas(ctx, camX, camY, vw, vh){
  const ahora = Date.now();
  for(const g of GUARIDAS){
    const px = g.x0 * ADV_PX - camX, py = g.y0 * ADV_PX - camY, W_ = g.w || 13, H_ = g.h || 11;
    if(px > vw + 40 || py > vh + 40 || px < -(W_ + 1) * ADV_PX || py < -(H_ + 1) * ADV_PX) continue;
    const cfg = cfgIncursion(g.region), ap = aperturaIncursion(cfg, ahora);
    ctx.save();
    /* la puerta corrediza de madera: cerrada tapa el paso; cuando abre se corre hacia el costado, detrás de la roca */
    const dx = g.puerta[0] * ADV_PX - camX, dy = g.puerta[1] * ADV_PX - camY;
    ctx.fillStyle = '#3A2A1A'; ctx.fillRect(dx - 2, dy, 20, 2);                                  // riel
    ctx.save(); ctx.beginPath(); ctx.rect(dx - 2, dy, 20, ADV_PX); ctx.clip();
    const corr = ap.abierta ? 13 : 0;
    ctx.fillStyle = '#8B5A2B'; ctx.fillRect(dx + corr, dy + 2, ADV_PX, 13);
    ctx.fillStyle = '#6B4421'; for(let k = 0; k < 4; k++) ctx.fillRect(dx + corr, dy + 4 + k * 3, ADV_PX, 1);
    ctx.fillStyle = '#4A4A4A'; ctx.fillRect(dx + corr, dy + 3, ADV_PX, 1); ctx.fillRect(dx + corr, dy + 12, ADV_PX, 1);   // herrajes
    if(!ap.abierta){ ctx.fillStyle = '#C9A227'; ctx.fillRect(dx + 12, dy + 7, 2, 3); }
    ctx.restore();
    ctx.fillStyle = '#6E6E6E'; ctx.fillRect(dx - 3, dy - 1, 3, 17); ctx.fillRect(dx + 16, dy - 1, 3, 17);   // postes de piedra
    ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    const txt = ap.abierta ? '⚔️ ¡INCURSIÓN ABIERTA!' : '🔒 abre ' + etiquetaApertura(ap.proxima);
    const w = ctx.measureText(txt).width + 10, tx = px + W_ / 2 * ADV_PX;
    ctx.fillStyle = ap.abierta ? 'rgba(180,30,40,.92)' : 'rgba(10,16,40,.85)'; ctx.fillRect(tx - w / 2, dy + 18, w, 13);
    ctx.fillStyle = '#fff'; ctx.fillText(txt, tx, dy + 28);
    ctx.restore();
  }
}
/* Botón de la Aventura: "Incursión" al lado de una guarida abierta, o "Tirarle" si quedó un legendario por atrapar */
function botonIncursion(){
  const b = document.getElementById('advIncBtn');
  if(!b) return;
  let modo = null, g = null;
  if(incursionPendiente && incBolas > 0 && Date.now() < incursionPendiente.hasta) modo = 'tirar';
  else if(advMapa === 'overworld' && typeof MODO_SERVIDOR !== 'undefined' && MODO_SERVIDOR){
    g = GUARIDAS.find(x => Math.abs(x.puerta[0] - advX) <= 2 && Math.abs(x.puerta[1] + 1 - advY) <= 2);
    if(g && aperturaIncursion(cfgIncursion(g.region), Date.now()).abierta) modo = 'unirse';
  }
  const k = modo ? modo + (g ? g.region : '') + incBolas : '';
  if(b.dataset.k === k){ if(modo === 'unirse' && !document.hidden) pedirDentro(g.region); return; }
  b.dataset.k = k; b.hidden = !modo; b.dataset.base = ''; b.dataset.reg = '';
  if(modo === 'unirse'){
    const cfg = cfgIncursion(g.region), jf = jefeGuarida(cfg, aperturaIncursion(cfg, Date.now())), p = DATA.find(d => d.id === jf.id) || {name: ''};
    b.textContent = `⚔️ Incursión contra ${p.name}${jf.s ? ' ✨ BLANCO' : eventoShinyInc() ? ' ✨' : ''}`;
    b.onclick = () => { if(typeof abrirIncursionArena === 'function') abrirIncursionArena({region: g.region, legendario: jf.id}); };
    b.dataset.base = b.textContent; b.dataset.reg = g.region; incDentroT[g.region] = 0; delete incDentro[g.region]; pedirDentro(g.region);
  } else if(modo === 'tirar'){
    const p0 = DATA.find(d => d.id === incursionPendiente.id) || {name: 'el legendario'}, p = incursionPendiente.f > 100 ? Object.assign({}, p0, {name: p0.name + ' ✨ SHINY'}) : p0;
    b.textContent = `🎯 Tirarle a ${p.name} (${incBolas})`;
    b.onclick = () => {
      if(Date.now() - (window.__arenaCerroEn || 0) < 900) return;   // 18/11: el toque de "Después"/Volver caía sobre este botón (queda justo debajo) y tiraba solo
      b.disabled = true;
      accionServidor('tirarIncursion', {}).then(res => {
        if(!res.ok) return advMensaje(res.motivo === 'se_escapo' ? `${p.name} se escapó.` : 'No se pudo tirar.');
        const r = res.resultado;
        advMensaje(r.atrapado ? `✨ <b>¡Atrapaste a ${p.name}!</b> Llega con NV ${r.f > 100 ? r.f - 100 : r.f}.${fichaLinea(p, r.f)}` : r.escapo ? `${p.name} se soltó y se escapó…` : `¡Casi! ${p.name} se soltó. Te quedan ${r.quedan}.`);
        if(r.atrapado){ renderGrid(); updateProgress(); }
      }).catch(() => advMensaje('Sin conexión.')).then(() => { b.disabled = false; b.dataset.k = ''; });
    };
  }
}

/* Tope diario de la Master Ball. El día se toma del reloj del dispositivo con
   la zona de Jujuy: es un juego familiar, no vale la pena blindarlo contra
   alguien que se cambie la hora del celular. */
const ZONA_HORARIA = 'America/Argentina/Jujuy';
function diaDeHoy(){
  try{ return new Date().toLocaleDateString('en-CA', {timeZone: ZONA_HORARIA}); }
  catch(e){ return new Date().toISOString().slice(0, 10); }
}
let comprasDia = {};                 // {'2026-09-06': {maestra:1}}

/* =================== MODO EVENTO =================== */
/* Sistema genérico para eventos presenciales cortos: cada entrada de EVENTOS
   define nombre + ventana [inicio,fin] (con huso horario explícito, así no
   depende de en qué zona esté el dispositivo) + un slug que separa su
   ranking del de cualquier otro evento futuro. Para el próximo evento
   alcanza con agregar una entrada nueva acá — nada más de esto cambia. */
const EVENTOS = [
  {
    slug: 'aniversario-pachamanga-2026-10',
    nombre: 'Evento Aniversario Pachamanga',
    inicio: '2026-10-03T19:45:00-03:00',
    fin:    '2026-10-03T23:00:00-03:00',
    cooldownLegendarioMin: 15,
    cooldownCompraMaestraMin: 5,
    soloRegion12: true,
    boostEncuentrosFactor: 1.7,
    boostPokebolasPiso: true
  },
  {
    /* Halloween (pedido por Zeta el 24/10): sólo Kanto y Johto (sobres, aventura, regalos), el
       mapa de Hoenn en adelante clausurado con calabazas, más Pokémon en el pasto, legendarios
       cada 15 min, y ranking de Pokémon ATRAPADOS en la Aventura. Al terminar, los 3 primeros
       quedan para siempre en "Ganadores de eventos" y les llega el premio solo (lo entrega el
       servidor, ver resolverEventos en pokemon-servidor). */
    slug: 'halloween-2026',
    nombre: '¡PACHAMANGA FEST: EDICIÓN HALLOWEEN!',
    inicio: '2026-10-24T15:00:00-03:00',
    fin:    '2026-10-24T21:00:00-03:00',
    cooldownLegendarioMin: 15,
    soloRegion12: true,
    boostEncuentrosFactor: 1.7,
    mapaCerradoRegiones: ['hoenn', 'sinnoh', 'unova', 'kalos', 'alola'],   // sólo Valles (Kanto) y Yungas (Johto) quedan abiertas
    ranking: 'capturas',
    tema: 'halloween',
    subtitulo: 'Sólo Kanto y Johto · suman los Pokémon que atrapes en la Aventura y las figuritas nuevas de tus sobres',
    premios: [
      {texto: 'Mewtwo Acorazado + Gengar shiny + 2 legendarias + 2 épicas + 5000 monedas + 30 Poké Ball, 15 Súper Ball, 10 Ultra Ball y 3 Master Ball',
        monedas: 5000, especiales: [10150], shiny: [94], legendarias: 2, epicas: 2, bolas: {roja: 30, azul: 15, ultra: 10, maestra: 3}},
      {texto: 'Gengar shiny + 2 legendarias + 1 épica + 3000 monedas + 20 Poké Ball, 10 Súper Ball, 5 Ultra Ball y 1 Master Ball',
        monedas: 3000, shiny: [94], legendarias: 2, epicas: 1, bolas: {roja: 20, azul: 10, ultra: 5, maestra: 1}},
      {texto: '1 legendaria + 1 épica + 2000 monedas + 15 Poké Ball, 5 Súper Ball y 3 Ultra Ball',
        monedas: 2000, legendarias: 1, epicas: 1, bolas: {roja: 15, azul: 5, ultra: 3}},
      {texto: '1 legendaria + 1200 monedas + 10 Poké Ball y 3 Ultra Ball',
        monedas: 1200, legendarias: 1, bolas: {roja: 10, ultra: 3}},
      {texto: '1 épica + 800 monedas + 10 Poké Ball',
        monedas: 800, epicas: 1, bolas: {roja: 10}}
    ]
  },
  {
    /* Pachamanga Fest Navideño + LIGA DE JUJUY (12/12/2026, Club Luján, 15 a 20 hs). Modo torneo: la historia de siempre queda guardada y durante el evento se juega una
       carrera APARTE contra los 10 líderes de `torneo.lista` (en orden, sin requisitos, dificultad media, todos conservan sus Pokémon). Los primeros `cupos` en
       completarla clasifican a la eliminatoria del escenario (octavos, cuartos, semis y final). El servidor los anota en torneo_clasificados (index.js). */
    slug: 'navidad-liga-2026-12',
    nombre: 'PACHAMANGA FEST NAVIDEÑA · LIGA DE JUJUY',
    inicio: '2026-12-12T15:00:00-03:00',
    fin:    '2026-12-12T20:00:00-03:00',
    subtitulo: 'Ganale a los 10 líderes en orden: los primeros 16 pasan a la eliminatoria del escenario',
    torneo: {
      lista: ['g1', 'g2', 'g3', 'g4', 'g7', 'g8', 'g11', 'g12', 'g15', 'g17'],
      cupos: 16,
      fuerzaBase: 40, fuerzaPaso: 4   // tope de fuerza de los Pokémon del líder n = 40 + 4n (44 … 80): nivel MEDIO
    }
  }
];

/* =================== DÍAS TEMÁTICOS (noviembre 2026) ===================
   Eventos chicos de un día (00:00 a 23:59, hora de Jujuy). NO son un modo evento: no tocan rankings, regiones ni legendarios.
   - tipos / especies: esos Pokémon salen x5 en la Aventura (también en zonas que no son suyas) y los que se atrapan esos días
     vienen con la fuerza más baja (casi siempre hasta 59; de 80 para arriba es difícil y el 100 casi imposible).
   - monedasX: Fiebre de monedas, todo lo que se GANA vale el doble. Lo decide el servidor (juego.js diaTematico). */
const DIAS_TEMATICOS = [
  {slug: 'dia-2026-11-14', emoji: '💰', nombre: 'Fiebre de monedas', inicio: '2026-11-14T00:00:00-03:00', fin: '2026-11-15T00:00:00-03:00', monedasX: 2, subtitulo: 'Todo lo que ganás hoy vale el DOBLE: peleas, preguntas, monedas del piso y regalos de NPC.'},
  {slug: 'dia-2026-11-15', emoji: '🪨', nombre: 'Día de Roca', inicio: '2026-11-15T00:00:00-03:00', fin: '2026-11-16T00:00:00-03:00', tipos: ['rock'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-16', emoji: '🔥', nombre: 'Día de Fuego', inicio: '2026-11-16T00:00:00-03:00', fin: '2026-11-17T00:00:00-03:00', tipos: ['fire'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-17', emoji: '⚡', nombre: 'Día Eléctrico', inicio: '2026-11-17T00:00:00-03:00', fin: '2026-11-18T00:00:00-03:00', tipos: ['electric'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-18', emoji: '💧', nombre: 'Día de Agua', inicio: '2026-11-18T00:00:00-03:00', fin: '2026-11-19T00:00:00-03:00', tipos: ['water'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-19', emoji: '👻', nombre: 'Día de Fantasmas', inicio: '2026-11-19T00:00:00-03:00', fin: '2026-11-20T00:00:00-03:00', tipos: ['ghost'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-20', emoji: '🧚', nombre: 'Día de Hadas', inicio: '2026-11-20T00:00:00-03:00', fin: '2026-11-21T00:00:00-03:00', tipos: ['fairy'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-21', emoji: '🐉', nombre: 'Día de Dragones', inicio: '2026-11-21T00:00:00-03:00', fin: '2026-11-22T00:00:00-03:00', tipos: ['dragon'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-22', emoji: '🐛', nombre: 'Día de Bichos y Voladores', inicio: '2026-11-22T00:00:00-03:00', fin: '2026-11-23T00:00:00-03:00', tipos: ['bug', 'flying'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-23', emoji: '🔮', nombre: 'Día Psíquico', inicio: '2026-11-23T00:00:00-03:00', fin: '2026-11-24T00:00:00-03:00', tipos: ['psychic'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-24', emoji: '❄️', nombre: 'Día de Hielo', inicio: '2026-11-24T00:00:00-03:00', fin: '2026-11-25T00:00:00-03:00', tipos: ['ice'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-25', emoji: '🥊', nombre: 'Día de Lucha', inicio: '2026-11-25T00:00:00-03:00', fin: '2026-11-26T00:00:00-03:00', tipos: ['fighting'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-26', emoji: '🌿', nombre: 'Día de Planta y Normal', inicio: '2026-11-26T00:00:00-03:00', fin: '2026-11-27T00:00:00-03:00', tipos: ['grass', 'normal'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-27', emoji: '💰', nombre: 'Fiebre de monedas (Black Friday)', inicio: '2026-11-27T00:00:00-03:00', fin: '2026-11-28T00:00:00-03:00', monedasX: 2, subtitulo: 'Todo lo que ganás hoy vale el DOBLE: peleas, preguntas, monedas del piso y regalos de NPC.'},
  {slug: 'dia-2026-11-28', emoji: '☠️', nombre: 'Día del Pantano (Veneno y Tierra)', inicio: '2026-11-28T00:00:00-03:00', fin: '2026-11-29T00:00:00-03:00', tipos: ['poison', 'ground'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
  {slug: 'dia-2026-11-29', emoji: '🐲', nombre: 'Día de Dragonite', inicio: '2026-11-29T00:00:00-03:00', fin: '2026-11-30T00:00:00-03:00', especies: [147, 148, 149], factor: 8, pesoMin: 40, subtitulo: 'Dratini, Dragonair y Dragonite salen mucho más seguido en toda la Aventura'},
  {slug: 'dia-2026-11-30', emoji: '🌑', nombre: 'Día Oscuro (Siniestro y Acero)', inicio: '2026-11-30T00:00:00-03:00', fin: '2026-12-01T00:00:00-03:00', tipos: ['dark', 'steel'], factor: 5, subtitulo: 'Salen mucho más seguido en toda la Aventura. Los fuertes siguen siendo difíciles.'},
];
function diaTematicoActivo(){
  const ahora = Date.now();
  return DIAS_TEMATICOS.find(d => ahora >= new Date(d.inicio).getTime() && ahora < new Date(d.fin).getTime()) || null;
}
function sincronizarDiaTematico(){
  const b = document.getElementById('diaTematico');
  if(!b) return;
  const d = diaTematicoActivo();
  if(!d){ b.hidden = true; return; }
  document.getElementById('diaTematicoNombre').textContent = d.emoji + ' ' + d.nombre + ' · HOY';
  document.getElementById('diaTematicoSub').textContent = d.subtitulo || '';
  b.hidden = false;
}
setInterval(sincronizarDiaTematico, 60000);

function eventoActivo(){
  const ahora = Date.now();
  return EVENTOS.find(e => {
    const ini = new Date(e.inicio).getTime();
    const fin = new Date(e.fin).getTime();
    return ahora >= ini && ahora < fin;
  }) || null;
}

/* Evento activo que además restringe el pool a Kanto+Johto (sobres,
   Aventura y la vista de la Pokédex). Un evento futuro puede no tener
   soloRegion12 y entonces no entra por acá — sigue dando las 9 regiones. */
function eventoVistaActiva(){
  const ev = eventoActivo();
  return (ev && ev.soloRegion12) ? ev : null;
}

/* Cooldown de legendarios: normalmente "una vez por día calendario" (ver
   diaDeHoy() arriba); durante un evento con cooldownLegendarioMin, en vez
   de por día se resetea cada tantos minutos. Devuelve un string opaco que
   sólo se usa para comparar igualdad, nunca se parsea como fecha. */
function claveCooldownLegendario(){
  const ev = eventoActivo();
  if(ev && ev.cooldownLegendarioMin){
    const bloqueMs = ev.cooldownLegendarioMin * 60000;
    return 'evento:' + ev.slug + ':' + Math.floor(Date.now() / bloqueMs);
  }
  return diaDeHoy();
}

/* Mismo patrón que claveCooldownLegendario(), pero para el tope de compra
   de la Master Ball: normalmente 1 por día, durante un evento con
   cooldownCompraMaestraMin pasa a 1 cada tantos minutos. */
function claveCooldownCompra(){
  const ev = eventoActivo();
  if(ev && ev.cooldownCompraMaestraMin){
    const bloqueMs = ev.cooldownCompraMaestraMin * 60000;
    return 'evento:' + ev.slug + ':' + Math.floor(Date.now() / bloqueMs);
  }
  return diaDeHoy();
}

function compradasHoy(tipo){
  const hoy = claveCooldownCompra();
  return (comprasDia[hoy] || {})[tipo] || 0;
}
function puedeComprar(tipo){
  const b = BOLAS[tipo];
  if(coins < b.precio) return false;
  return !b.porDia || compradasHoy(tipo) < b.porDia;
}
const BOLA_IMG = {};
Object.keys(BOLAS).forEach(t => {
  const im = new Image();
  im.crossOrigin = 'anonymous';   // hace falta para poder leerle los píxeles y agregarle contorno
  im.src = BOLAS[t].img;
  BOLA_IMG[t] = im;
});
const BOLAS_INICIALES = {roja:5, azul:0, ultra:0, maestra:0};
const bolas = Object.assign({}, BOLAS_INICIALES);
/* Puntos de Maestro Pokémon: sólo se suman ganando en la arena y van al
   ranking de Maestros. 'nivel' = último rango cuyo premio ya se cobró. */
const maestro = {pts:0, ganadas:0, peleas:0, nivel:0, rv:2};
let emperador = null;   // {dir, coronado, montura_pendiente, mes} cuando el servidor dice que sos Emperador
const RANGOS_MAESTRO = [
  {pts:0,    nombre:'Entrenador Novato'},
  {pts:100,  nombre:'Entrenador',        premio:{monedas:150, bolas:{azul:3}}},
  {pts:500,  nombre:'Entrenador Guay',   premio:{monedas:500, bolas:{azul:5}}},
  {pts:1000, nombre:'Líder de Gimnasio', premio:{monedas:1000, bolas:{ultra:4}}},
  {pts:2000, nombre:'Veterano',          premio:{monedas:1500, bolas:{ultra:5}}},
  {pts:3000, nombre:'Alto Mando',        premio:{monedas:2500, bolas:{maestra:2}}},
  {pts:5000, nombre:'As del Frente',     premio:{monedas:3500, bolas:{maestra:3}}},
  {pts:7000, nombre:'Campeón',           premio:{monedas:5000, legendarias:1, bolas:{maestra:3}}},
  {pts:10000, nombre:'Clase Maestra',    premio:{monedas:8000, legendarias:1, bolas:{maestra:5}}},
  {pts:15000, nombre:'Maestro Pokémon',  premio:{monedas:12000, legendarias:2, bolas:{maestra:6}}},
  {pts:25000, nombre:'Leyenda Pokémon',  premio:{monedas:20000, legendarias:3, bolas:{maestra:10}}},
  {pts:50000, nombre:'Campeón Mundial',  premio:{monedas:40000, legendarias:5, bolas:{maestra:15}}},
  {pts:100000, nombre:'Monarca',         premio:{monedas:100000}, texto:'100000 monedas + título de Monarca'},
  {pts:150000, nombre:'Emperador', emperador:true, texto:'Sólo 4 puestos (Norte, Sur, Este y Oeste). Una sola vez: Pokémon al azar + montura a elección + 100 diamantes. Cada mes: 10 Master Ball, 15 Ultra, 20 Súper, 30 Poké Ball, 5000 monedas y 25 diamantes'}
];
/* La tabla pasó de 6 a 14 posiciones (31/10): lo guardado como 'nivel' se migra POR NOMBRE de rango para no repetir premios (maestro.rv = 2) */
const RANGOS_VIEJOS = ['Entrenador Novato', 'Entrenador', 'Líder de Gimnasio', 'Alto Mando', 'Campeón', 'Maestro Pokémon'];
function migrarRangosLocal(){
  if(maestro.rv === 2) return;
  const i = RANGOS_MAESTRO.findIndex(x => x.nombre === RANGOS_VIEJOS[maestro.nivel]);
  if(i >= 0) maestro.nivel = i;
  maestro.rv = 2;
}
const NOMBRE_BOLA = {roja:'Poké Ball', azul:'Súper Ball', ultra:'Ultra Ball', maestra:'Master Ball'};
/* Un rango ya cobrado no se pierde aunque se muevan los puntajes */
function rangoPropio(){ return Math.max(rangoMaestro(maestro.pts), maestro.nivel); }
function rangoMaestro(pts){
  let n = 0;
  RANGOS_MAESTRO.forEach((x, i) => { if(pts >= x.pts) n = i; });
  return n;
}
function textoPremioRango(pr){
  if(!pr) return '';
  const partes = [];
  if(pr.monedas) partes.push(pr.monedas + ' monedas');
  if(pr.legendarias) partes.push(pr.legendarias + ' legendaria' + (pr.legendarias > 1 ? 's' : ''));
  Object.keys(pr.bolas || {}).forEach(t => partes.push(pr.bolas[t] + ' ' + NOMBRE_BOLA[t]));
  return partes.join(' + ');
}
/* Paga los premios de los rangos alcanzados que todavía no se cobraron.
   Devuelve qué subió, para mostrarlo al final de la pelea. */
function cobrarRangosMaestro(){
  const subidas = [], hasta = rangoMaestro(maestro.pts);
  for(let i = maestro.nivel + 1; i <= hasta; i++){
    const pr = RANGOS_MAESTRO[i].premio || {};
    coins += pr.monedas || 0;
    Object.keys(pr.bolas || {}).forEach(t => { bolas[t] = (bolas[t] || 0) + pr.bolas[t]; });
    const leg = [];
    for(let k = 0; k < (pr.legendarias || 0); k++){ const pull = regalarLegendaria(); if(pull) leg.push(pull.p.name); }
    if(leg.length){ renderGrid(); updateProgress(); }
    subidas.push({nombre:RANGOS_MAESTRO[i].nombre, premio:textoPremioRango(pr) + (leg.length ? ' (' + leg.join(', ') + ')' : '')});
    maestro.nivel = i;
  }
  return subidas;
}

/* Un color por rareza, para que se lea de un vistazo qué salió. */
const RAREZA_COLOR = {'Común':'#B9C6DA', 'Poco Común':'#6FD08C', 'Rara':'#5AA9F0',
                      'Épico':'#C77DFF', 'Legendario':'#F0B400'};
const CAPTURA_BASE = {'Común':70, 'Poco Común':50, 'Rara':25, 'Épico':12, 'Legendario':6};
const ENC_TIROS = 3;

function chanceCaptura(p, tipoBola){
  if(BOLAS[tipoBola].seguro) return 100;       // la Master no falla nunca
  const base = CAPTURA_BASE[p.rarity] || 40;
  const extra = (typeof encuentro !== 'undefined' && encuentro && encuentro.p === p && encuentro.pesca) || 1;   // lo pescado con caña se atrapa más fácil (igual que el servidor)
  return Math.max(3, Math.min(95, Math.round(base * BOLAS[tipoBola].mult * extra)));
}

/* El mundo tiene 6 regiones y CADA UNA saca sus propios Pokémon: de oeste a
   este, Kanto/Johto/Hoenn/Sinnoh/Teselia(unova)/Kalos, separadas por 5
   cruces (río, cordillera, estrecho, desfiladero, río) que alternan puente y
   desfiladero — ver genmundo3.py. */
const ADV_REGIONES = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola'];
const ADV_DATA = DATA_LIBRE.filter(p => ADV_REGIONES.includes(p.region));   // (sin los legendarios de incursión)
/* v7 (10/11/2026, Zeta): el mundo es una GRILLA 3x3 de celdas de 54 x 120 casilleros con la Capital al medio:
     Puna      | La Quiaca·Yavi | Humahuaca·Hornocal
     Quebrada  | CAPITAL        | Yungas
               | Alola (sur)    |
   La región sale de la celda donde estás parado (columna = x/54, fila = y/120; la fila de abajo es toda Alola). */
const GRILLA = {ancho: 54, alto: 120, celdas: [['unova', 'kalos', 'sinnoh'], ['hoenn', 'kanto', 'johto'], ['alola', 'alola', 'alola']]};
const NOMBRE_REGION = {kanto:'KANTO', johto:'JOHTO', hoenn:'HOENN', sinnoh:'SINNOH', unova:'TESELIA', kalos:'KALOS', alola:'ALOLA'};
function regionDe(x, y){
  const f = Math.max(0, Math.min(2, Math.floor(y / GRILLA.alto))), c = Math.max(0, Math.min(2, Math.floor(x / GRILLA.ancho)));
  return GRILLA.celdas[f][c];
}

/* Dentro de la cueva manda la región de la entrada por la que se bajó. */
let advRegion = 'kanto';

/* ---------- Legendarios: cada altar tiene el suyo, y cada NOMBRE sale a lo
   sumo UNA vez por día ---------- El cupo es por legendario, no por altar ni
   compartido entre todos: el mismo día pueden salir Mew Y Articuno, cada uno
   una sola vez. */
let legendariosDia = {dia: null, obtenidos: {}};   // {dia:'2026-09-06', obtenidos:{Mewtwo:'Cima de la Sierra'}}

/* Todos los altares del mapa actual, con su casillero. La cueva tiene un solo
   altar fijo por mapa (el mismo dibujo para las 3 regiones): se ubica una vez
   buscando la 'L' en las filas y se cachea en el propio objeto del mapa. */
function altaresDelMapaActual(){
  const mapa = ADV_MAPS[advMapa];
  if(mapa.santuarios){
    return Object.keys(mapa.santuarios).map(clave => {
      const [x, y] = clave.split(',').map(Number);
      return {x, y, santuario: mapa.santuarios[clave]};
    });
  }
  if(mapa.santuariosPorRegion){
    if(!mapa._altarXY){
      for(let y = 0; y < mapa.rows.length; y++){
        const x = mapa.rows[y].indexOf('L');
        if(x !== -1){ mapa._altarXY = {x, y}; break; }
      }
    }
    const santuario = mapa.santuariosPorRegion[advRegion];
    return (mapa._altarXY && santuario) ? [{x: mapa._altarXY.x, y: mapa._altarXY.y, santuario}] : [];
  }
  return [];
}

/* El altar más cercano al casillero (cx,cy), con la distancia Chebyshev
   (la que importa para "entra en pantalla", no la diagonal real). */
function altarMasCercano(cx, cy){
  let mejor = null;
  for(const a of altaresDelMapaActual()){
    const dist = Math.max(Math.abs(a.x - cx), Math.abs(a.y - cy));
    if(!mejor || dist < mejor.dist) mejor = {x: a.x, y: a.y, santuario: a.santuario, dist};
  }
  return mejor;
}

function legendarioYaSalioHoy(nombre){
  if(!legendariosDia.dia || legendariosDia.dia !== claveCooldownLegendario()) return false;
  return !!legendariosDia.obtenidos[nombre];
}

/* "Agotado" ahora es simplemente "legendarioDelAltar no tiene candidato",
   sea porque ya salieron todos (cooldown) o porque ninguno de los legendarios
   de ESTE santuario cae en Kanto/Johto durante un evento soloRegion12 (ej.
   Ruinas Antiguas en Hoenn: Regirock/Regice/Registeel/Jirachi/Deoxys). Una
   sola fuente de verdad en vez de duplicar el filtro en dos funciones. */
function legendariosAgotadosHoy(santuario){
  return legendarioDelAltar(santuario) === null;
}

function legendarioDelAltar(santuario){
  const ev = eventoVistaActiva();
  const posibles = santuario.pokes
    .map(n => ADV_DATA.find(p => p.name === n))
    .filter(p => p && !legendarioYaSalioHoy(p.name))
    .filter(p => !ev || IDS_KANTO_JOHTO.has(p.id));
  if(!posibles.length) return null;
  return posibles[Math.floor(Math.random() * posibles.length)];
}

function anotarLegendario(p, santuario){
  const clave = claveCooldownLegendario();
  if(!legendariosDia.dia || legendariosDia.dia !== clave) legendariosDia = {dia: clave, obtenidos: {}};
  legendariosDia.obtenidos[p.name] = santuario.n;
  saveProgress();
}

/* ---------- Avistamiento: el legendario se ve parado en el altar ----------
   Cuando el tiro de dados de tirarAltar() sale bien, el Pokémon se muestra un
   instante sobre el altar, en el mundo, antes de pasar a la pantalla de
   captura — como un avistamiento. El sprite sale de bajar de resolución la
   imagen real (misma idea que las pokébolas del piso), no
   de un dibujo a mano: sería un montón de legendarios distintos para pintar
   pixel por pixel. */
const LEG_SPRITE_CACHE = {};
const LEG_TAM = 39;   // lado mayor del sprite en píxeles de mundo (el tile mide 16)

/* Paleta por "median cut": parte la nube de colores en cajas por el canal de
   más rango hasta tener n, y cada caja se resume en su promedio. Con pocos
   colores (y bien elegidos) la reducción lee como pixel art dibujado a mano
   en vez de una miniatura lavada. */
function paletaMedianCut(pixeles, n){
  let cajas = [pixeles];
  while(cajas.length < n){
    let mejor = -1, mejorPuntaje = 0, mejorCanal = 0;
    cajas.forEach((c, i) => {
      if(c.length < 2) return;
      for(let k = 0; k < 3; k++){
        let mn = 255, mx = 0;
        c.forEach(px => { if(px[k] < mn) mn = px[k]; if(px[k] > mx) mx = px[k]; });
        const puntaje = (mx - mn) * Math.sqrt(c.length);
        if(puntaje > mejorPuntaje){ mejorPuntaje = puntaje; mejor = i; mejorCanal = k; }
      }
    });
    if(mejor < 0) break;
    const c = cajas[mejor].slice().sort((x, y) => x[mejorCanal] - y[mejorCanal]);
    const mitad = c.length >> 1;
    cajas.splice(mejor, 1, c.slice(0, mitad), c.slice(mitad));
  }
  return cajas.map(c => {
    const t = c.length || 1;
    return [0, 1, 2].map(k => Math.round(c.reduce((a, px) => a + px[k], 0) / t));
  });
}

/* Imagen grande -> sprite pixel art: recorta al contenido, achica por pasos
   (mitad por mitad, con suavizado, para promediar bien en vez de saltear
   píxeles), corta la transparencia a todo-o-nada, aviva color y contraste
   (al achicar todo se lava), reduce a una paleta chica y rodea con un
   contorno del tono oscuro del propio color en vez de negro parejo. */
function pixelarImagen(img, lado){
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
  const t = document.createElement('canvas'); t.width = W; t.height = H;
  const tctx = t.getContext('2d'); tctx.drawImage(img, 0, 0);
  const d0 = tctx.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    if(d0[(y * W + x) * 4 + 3] > 40){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
  }
  if(x1 <= x0 || y1 <= y0) return null;
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const k = lado / Math.max(cw, ch);
  const w = Math.max(1, Math.round(cw * k)), h = Math.max(1, Math.round(ch * k));

  let cur = document.createElement('canvas'); cur.width = cw; cur.height = ch;
  cur.getContext('2d').drawImage(t, x0, y0, cw, ch, 0, 0, cw, ch);
  let cw2 = cw, ch2 = ch;
  while(cw2 / 2 > w * 1.2 && ch2 / 2 > h * 1.2){
    cw2 = Math.round(cw2 / 2); ch2 = Math.round(ch2 / 2);
    const n = document.createElement('canvas'); n.width = cw2; n.height = ch2;
    const nc = n.getContext('2d'); nc.imageSmoothingEnabled = true; nc.imageSmoothingQuality = 'high';
    nc.drawImage(cur, 0, 0, cw2, ch2); cur = n;
  }
  const fin = document.createElement('canvas'); fin.width = w; fin.height = h;
  const fctx = fin.getContext('2d'); fctx.imageSmoothingEnabled = true; fctx.imageSmoothingQuality = 'high';
  fctx.drawImage(cur, 0, 0, w, h);
  const id = fctx.getImageData(0, 0, w, h), d = id.data;

  const pix = [];
  for(let i = 0; i < d.length; i += 4){
    if(d[i + 3] < 120){ d[i + 3] = 0; continue; }
    d[i + 3] = 255;
    const gris = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2];
    for(let c = 0; c < 3; c++){
      let v = gris + (d[i + c] - gris) * 1.3;          // más color
      v = (v - 128) * 1.12 + 128;                       // más contraste
      d[i + c] = Math.max(0, Math.min(255, Math.round(v)));
    }
    pix.push([d[i], d[i + 1], d[i + 2]]);
  }
  if(!pix.length) return null;
  const pal = paletaMedianCut(pix, 18);
  const cercano = (r, g, b) => {
    let mj = pal[0], md = 1e9;
    for(const c of pal){
      const dd = (c[0] - r) * (c[0] - r) + (c[1] - g) * (c[1] - g) + (c[2] - b) * (c[2] - b);
      if(dd < md){ md = dd; mj = c; }
    }
    return mj;
  };
  for(let i = 0; i < d.length; i += 4){
    if(!d[i + 3]) continue;
    const c = cercano(d[i], d[i + 1], d[i + 2]);
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  fctx.putImageData(id, 0, 0);

  // contorno: 1px alrededor, del tono oscuro del vecino opaco más cercano
  const out = document.createElement('canvas'); out.width = w + 2; out.height = h + 2;
  const octx = out.getContext('2d');
  octx.drawImage(fin, 1, 1);
  const od = octx.getImageData(0, 0, w + 2, h + 2), o = od.data, W2 = w + 2, H2 = h + 2;
  const copia = new Uint8ClampedArray(o);
  const op = (x, y) => x >= 0 && y >= 0 && x < W2 && y < H2 && copia[(y * W2 + x) * 4 + 3] > 0;
  for(let y = 0; y < H2; y++) for(let x = 0; x < W2; x++){
    if(op(x, y)) continue;
    const vec = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].find(([a, b]) => op(a, b));
    if(!vec) continue;
    const j = (vec[1] * W2 + vec[0]) * 4, i = (y * W2 + x) * 4;
    o[i] = Math.round(copia[j] * .22 + 6); o[i + 1] = Math.round(copia[j + 1] * .22 + 4); o[i + 2] = Math.round(copia[j + 2] * .22 + 8); o[i + 3] = 255;
  }
  octx.putImageData(od, 0, 0);
  return out;
}

function spriteLegendario(p){ return spriteDe(p, LEG_TAM, LEG_SPRITE_CACHE); }
function spriteDe(p, lado, cache){
  let entry = cache[p.name];
  if(entry) return entry.canvas;
  entry = {canvas: null};
  cache[p.name] = entry;
  const img = new Image();
  /* jsdelivr manda Access-Control-Allow-Origin:*, así que pedir la imagen
     como anónima no la tapa y deja el canvas SIN "tainted": hace falta para
     leer los píxeles (recorte, paleta y contorno). */
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try{ entry.canvas = pixelarImagen(img, lado); }
    catch(e){ /* si falla, se sigue mostrando el destello de reserva */ }
  };
  img.src = p.img;
  return null;
}

let legendarioVisible = null;              // {p, mapa, x, y, hasta}
/* Ya no es un vistazo de un instante: el legendario se queda esperando en el
   altar y el jugador tiene que caminar hasta ahí para pelear. Este es el
   tiempo que aguanta antes de irse si no llegás. */
const LEGENDARIO_REVEAL_MS = 15000;

function mostrarLegendarioEnMapa(p, x, y){
  spriteLegendario(p);                     // dispara la carga si hace falta
  legendarioVisible = {p, mapa: advMapa, x, y, hasta: Date.now() + LEGENDARIO_REVEAL_MS};
}

function dibujarLegendario(ctx, p, ox, oy){
  ox = Math.round(ox); oy = Math.round(oy);
  const t = Date.now() / 1000;
  const cx = ox + 8;                       // centro del tile del altar
  // aura: dos óvalos de luz que laten, a pasos para que siga siendo pixel art
  const latido = (Math.sin(t * 2.4) + 1) / 2;
  ctx.fillStyle = `rgba(255,224,120,${(.16 + latido * .10).toFixed(3)})`;
  ctx.beginPath(); ctx.ellipse(cx, oy + 4, 30 + latido * 3, 26 + latido * 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(255,244,190,${(.22 + latido * .12).toFixed(3)})`;
  ctx.beginPath(); ctx.ellipse(cx, oy + 4, 20 + latido * 2, 17 + latido, 0, 0, Math.PI * 2); ctx.fill();
  // sombra en el piso (más chica cuando flota más alto)
  const flota = Math.round(Math.sin(t * 2.4) * 1.5);
  sombraSuave(ctx, cx, oy + 14.5, 13 - (flota > 0 ? 0 : 1.5), 3.6, .38);
  /* el legendario es un sprite animado en el DOM (sincronizarSprites), anclado por los pies sobre el altar */
  // cuatro destellos girando alrededor
  for(let i = 0; i < 4; i++){
    const ang = t * 1.1 + i * Math.PI / 2;
    const sx = Math.round(cx + Math.cos(ang) * 24), sy = Math.round(oy - 8 + Math.sin(ang) * 15);
    const on = Math.sin(t * 5 + i * 1.7) > -.2;
    if(!on) continue;
    ctx.fillStyle = '#FFF6C2'; ctx.fillRect(sx, sy, 1, 1);
    ctx.fillStyle = 'rgba(255,230,120,.8)';
    ctx.fillRect(sx - 1, sy, 1, 1); ctx.fillRect(sx + 1, sy, 1, 1); ctx.fillRect(sx, sy - 1, 1, 1); ctx.fillRect(sx, sy + 1, 1, 1);
  }
}

/* ---------- Pokémon salvajes a la vista ----------
   Cuando "salta" un encuentro ya no se abre la pelea de golpe: aparecen 2 o 3 Pokémon parados
   en el pasto, cerca, y cada entrenador camina hasta el que quiere atrapar. Si no se acerca a
   ninguno, se van solos. Los sortea el servidor (o el juego, sin servidor); la elección es de cada uno. */
const SALVAJE_TAM = 14;          // lado mayor del sprite en píxeles de mundo (el tile mide 16)
const SALVAJE_VIVE_MS = 25000;
const SALVAJE_SPRITE_CACHE = {};
let salvajes = [];               // {p, mapa, x, y (casillero), hasta}

function salvajesActivos(){
  const ahora = Date.now();
  return salvajes.filter(sv => sv.mapa === advMapa && ahora < sv.hasta);
}

function aparecerSalvajes(pokes, cx, cy, libre, privado){   // libre: aparece donde estés parado aunque no sea una zona de encuentro (lo manda el servidor a mano)
  pokes = (pokes || []).filter(Boolean);
  if(!pokes.length) return;
  const bioma = libre ? null : encuentroDe(advTileEn(cx, cy));
  const sitios = [];
  for(let dy = -5; dy <= 5; dy++) for(let dx = -3; dx <= 3; dx++){
    if(Math.max(Math.abs(dx), Math.abs(dy)) < 2) continue;      // ni arriba tuyo
    const t = advTileEn(cx + dx, cy + dy);
    if(t && (t.walk || t.pinta === 'agua') && !t.item && !t.entra && !t.cartel && (libre ? t.walk && t.pinta !== 'agua' : bioma && encuentroDe(t) === bioma)) sitios.push({x: cx + dx, y: cy + dy});
  }
  for(let i = sitios.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [sitios[i], sitios[j]] = [sitios[j], sitios[i]]; }
  const elegidos = [];
  for(const st of sitios){
    if(elegidos.length >= pokes.length) break;
    if(elegidos.every(e => Math.max(Math.abs(e.x - st.x), Math.abs(e.y - st.y)) >= 2)) elegidos.push(st);
  }
  if(!elegidos.length){ iniciarEncuentro(pokes[0]); return; }   // no hay lugar para verlos: pelea directa, como antes
  const hasta = Date.now() + SALVAJE_VIVE_MS;
  salvajes = elegidos.map((st, i) => ({p: pokes[i], mapa: advMapa, x: st.x, y: st.y, hasta}));
  salvajes.forEach(sv => spriteDe(sv.p, SALVAJE_TAM, SALVAJE_SPRITE_CACHE));   // que ya estén cargando
  const nombres = salvajes.map(sv => `<b>${sv.p.name}</b>`);
  const lista = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres[0];
  advMensaje(`👀 ¡Aparecieron ${lista}! Acercate al que quieras atrapar`);
  if(MODO_SERVIDOR && !privado && typeof compartirSalvajes === 'function') compartirSalvajes(salvajes);   // los entrenadores cercanos los ven en el mismo lugar
}

/* A otro entrenador cercano le salieron estos Pokémon: se ven en las mismas coordenadas y cada uno atrapa el suyo. */
function salvajesCompartidos(m){
  if(!advAbierto || advMapa !== m.m || encuentro || avistamientoActivo() || salvajesActivos().length) return;
  const items = (m.items || []).filter(it => POR_ID_C[it.id] && Number.isInteger(it.x) && Number.isInteger(it.y)).slice(0, 3);
  if(!items.length) return;
  const hasta = Date.now() + Math.min(Number(m.ms) || SALVAJE_VIVE_MS, SALVAJE_VIVE_MS);
  salvajes = items.map(it => ({p: POR_ID_C[it.id], mapa: m.m, x: it.x, y: it.y, hasta, comp: m.sp}));
  salvajes.forEach(sv => spriteDe(sv.p, SALVAJE_TAM, SALVAJE_SPRITE_CACHE));
  const nombres = salvajes.map(sv => `<b>${sv.p.name}</b>`);
  const lista = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres[0];
  advMensaje(`👀 ¡${String(m.de || 'Un entrenador').replace(/[<>&]/g, '')} encontró ${lista}! Vos también podés atrapar uno`);
}

function salvajeTocado(){
  const px = advPx + 8, py = advPy + 11;
  return salvajesActivos().find(sv => Math.hypot(sv.x * ADV_PX + 8 - px, sv.y * ADV_PX + 8 - py) < 13) || null;
}

function elegirSalvaje(sv){
  salvajes = [];
  advDescanso = DESCANSO_ENCUENTRO;
  if(MODO_SERVIDOR) return sv.comp ? unirseSalvajeServidor(sv) : elegirSalvajeServidor(sv.p);
  iniciarEncuentro(sv.p);
}

/* Se llama en cada cuadro: si ninguno se eligió a tiempo, se van. */
function salvajesVencer(){
  if(!salvajes.length) return;
  const ahora = Date.now();
  if(salvajes.some(sv => ahora < sv.hasta)) return;
  const eraAca = salvajes.some(sv => sv.mapa === advMapa);
  salvajes = [];
  advDescanso = DESCANSO_ENCUENTRO;
  if(eraAca) advMensaje('💨 Los Pokémon se escaparon antes de que llegaras.');
}

function dibujarSalvaje(ctx, sv, ox, oy){
  ox = Math.round(ox); oy = Math.round(oy);
  const t = Date.now() / 1000;
  const flota = Math.round(Math.sin(t * 3 + sv.x) * 1);
  const cx = ox + 8;
  sombraSuave(ctx, cx, oy + 14, 8.5, 2.8, .34);
  /* el Pokémon en sí es un sprite animado en el DOM (sincronizarSprites); acá queda la sombra suave */
}

/* Regalo puntual: a Matías le suben las chances de que salgan en la Aventura
   los Kanto que todavía le faltan, para que termine de completar esa región
   jugando (en vez de regalárselos directo). El progreso vive en el
   localStorage de su propio dispositivo, así que esto se decide en tiempo
   real contra su `state`, no contra uno guardado acá. */
const BOOST_FALTANTES = { jugador: 'matias', region: 'kanto', factor: 6 };

function conBoostFaltantes(lista){
  if(claveNombre(jugador) !== BOOST_FALTANTES.jugador) return lista;
  return lista.map(p => (p.region === BOOST_FALTANTES.region && !state[p.id].got)
    ? Object.assign({}, p, {weight: p.weight * BOOST_FALTANTES.factor})
    : p);
}

/* Durante un evento con soloRegion12, el universo entero de la Aventura se
   acota a Kanto+Johto ANTES de mirar en qué región del mapa está parado el
   jugador: caminar por Hoenn sigue andando igual (no se toca el mapa), pero
   lo que puede salir ahí es Kanto/Johto igual que en cualquier otro lado.
   Todos los fallbacks de abajo parten de basePool, así que la restricción
   nunca se escapa aunque algún bioma puntual quede sin tipos propios. */
function poolBioma(bioma, region, juntoArbol){
  const ev = eventoVistaActiva();
  const basePool = ev ? ADV_DATA.filter(p => IDS_KANTO_JOHTO.has(p.id)) : ADV_DATA;
  const reg = region || advRegion;
  const dePar = ev ? basePool : basePool.filter(p => p.region === reg);
  const base = dePar.length ? dePar : basePool;
  if(bioma === 'legendario'){
    const leg = base.filter(p => p.rarity === 'Legendario');
    return conBoostFaltantes(leg.length ? leg : basePool.filter(p => p.rarity === 'Legendario'));
  }
  const tipos = ADV_TIPOS[bioma] || [];
  const pool = base.filter(p => p.rarity !== 'Legendario' && tipos.includes(p.type));
  const lugar = pesoDelTerreno(pool.length ? pool : base.filter(p => p.rarity !== 'Legendario'), bioma, juntoArbol);
  return conBoostFaltantes(conClimaLocal(lugar, base, bioma));
}
/* 01/12 (idea de Aníbal; mismo criterio que juego.js): Roca y Tierra pesan el doble en la cueva; Bicho el triple en la hierba pegada a un árbol */
function pesoDelTerreno(pool, bioma, juntoArbol){
  if(bioma === 'hielo'){   // hay muchas más especies de Agua que de Hielo: sin esto la nieve quedaba casi toda de Agua
    const suma = t => pool.reduce((a, p) => a + (p.type === t ? p.weight : 0), 0), h = suma('ice'), w = suma('water');
    return h && w ? pool.map(p => p.type === 'water' ? Object.assign({}, p, {weight: p.weight * h * 3 / (w * 7)}) : p) : pool;
  }
  const boost = bioma === 'cueva' ? {rock: 2, ground: 2} : bioma === 'hierba' && juntoArbol ? {bug: 3} : null;
  return boost ? pool.map(p => boost[p.type] ? Object.assign({}, p, {weight: p.weight * boost[p.type]}) : p) : pool;
}
function juntoAAgua(x, y){   // 01/12 Zeta: a 2 casilleros o menos del agua, sólo Agua y Hielo
  if(advMapa !== 'overworld') return false;
  for(let dy = -2; dy <= 2; dy++) for(let dx = -2; dx <= 2; dx++) if(charEn(x + dx, y + dy) === '~') return true;
  return false;
}
function juntoAArbol(x, y){
  for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++) if(charEn(x + dx, y + dy) === '#') return true;
  return false;
}
/* Con servidor el que sortea es el servidor (mismo criterio: juego.js conClima); acá sirve para el modo sin servidor */
function conClimaLocal(pool, base, bioma){
  const bajo = bioma === 'cueva' || bioma === 'mina';   // bajo tierra no hay clima: sólo la noche, y sin meter otros tipos
  const tc = bajo ? (CLIMA.noche ? ['ghost', 'dark'] : []) : tiposDelClimaActual();
  if(!tc.length) return pool;
  const extra = bajo || ['fuego', 'lucha', 'agua', 'hielo'].includes(bioma) ? [] : base.filter(p => p.rarity !== 'Legendario' && tc.includes(p.type) && !pool.includes(p));
  return pool.concat(extra).map(p => tc.includes(p.type) ? Object.assign({}, p, {weight: p.weight * 2}) : p);
}

let advAbierto = false;
let advMapa    = 'overworld';
let advX = 1, advY = 1;          // casillero donde está parado (derivado de la posición)
let advPx = 16, advPy = 16;      // posición real en píxeles de mundo (movimiento fluido)
let advDir     = 'abajo';
let advPaso    = 0;              // cuadro de la animación de caminata
let advCamino  = 0;              // píxeles caminados, para tirar los encuentros
let advDescanso = 0;             // píxeles que faltan caminar hasta el próximo encuentro posible
let advDibujado = false;
let advInicioHecho = false;
let advZonaTimer = null;
let advZonaActual = '';
let advRegionAnterior = '';
let advCartelHasta = 0;          // hasta cuándo manda el cartel grande de región
let advRaf = null;
let advUltimo = 0;
const advTomados = new Set();    // pokébolas del piso ya levantadas
/* Las pokébolas del piso vuelven cada 6 h (cortes a las 00, 06, 12 y 18 de Jujuy; el servidor es el que manda, esto sólo las vuelve a mostrar
   si se pasa el corte con la Aventura abierta). Las monedas no vuelven. */
let advTanda = null;
function advRepone(){
  const t = Math.floor((Date.now() - 3 * 3600e3) / (6 * 3600e3));
  if(advTanda === t) return;
  if(advTanda !== null) [...advTomados].forEach(k => {
    const m = /^([^:]+):(\d+),(\d+)$/.exec(k), mapa = m && ADV_MAPS[m[1]];
    const tl = mapa && ADV_TILE[(mapa.rows[Number(m[3])] || '')[Number(m[2])]];
    if(tl && tl.item && tl.item !== 'moneda') advTomados.delete(k);
  });
  advTanda = t;
}

/* ---------- Tiles pixel-art de 16x16 ----------
   Estética de los cenitales de 16 bits estilo Pocky & Rocky (Natsume, SNES):
   verdes saturados, camino empedrado, cerezos, agua con espuma y un edificio
   con techo de santuario. Los tiles se dibujan acá con rectángulos de 1 px
   (nada de sprites del juego original) y el canvas se agranda pixelado. */
const ADV_PX = 16;

function ruido(x, y, n){
  const s = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function pinta(ctx, color, x, y, w, h){
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w === undefined ? 1 : w, h === undefined ? 1 : h);
}

function charEn(x, y){
  const mapa = ADV_MAPS[advMapa];
  if(y < 0 || y >= mapa.rows.length || x < 0 || x >= mapa.cols) return '';
  return mapa.rows[y][x];
}

/* Dibuja una silueta simétrica a partir de los anchos de cada fila: es lo que
   saca a las copas de los árboles y a las rocas del aspecto de ladrillo. */
function silueta(ctx, ox, oy, anchos, color, desdeY){
  anchos.forEach((w, i) => {
    if(w > 0) pinta(ctx, color, ox + Math.round((16 - w) / 2), oy + desdeY + i, w, 1);
  });
}

function suaviza(t){ return t * t * (3 - 2 * t); }

/* Ruido de VALOR interpolado entre las 4 esquinas del casillero (x,y),
   (x+1,y), (x,y+1), (x+1,y+1). Al compartir esquinas con los casilleros
   vecinos, la mancha de textura sigue de uno a otro SIN costura -es lo que
   reemplaza a la vieja ruidoSuave(), que promediaba un bloque de 3x3
   casilleros entero y dejaba parches rectangulares con bordes rectos
   (se notaba como un tablero de ajedrez gigante en el pasto/la montaña). */
function ruidoValor(px, py, n){
  const x0 = Math.floor(px), y0 = Math.floor(py);
  const fx = suaviza(px - x0), fy = suaviza(py - y0);
  const v00 = ruido(x0, y0, n),     v10 = ruido(x0 + 1, y0, n);
  const v01 = ruido(x0, y0 + 1, n), v11 = ruido(x0 + 1, y0 + 1, n);
  return (v00 + (v10 - v00) * fx) * (1 - fy) + (v01 + (v11 - v01) * fx) * fy;
}

/* Rellena el casillero (16x16) en bloques de 4x4px, tomando el tono de
   ruidoValor() en el centro de cada bloque. El resultado son manchas
   orgánicas de tamaño variable que atraviesan casilleros -el mismo look que
   antes daba ruidoSuave(), pero sin el corte duro cada 3 casilleros. */
function textura3(ctx, ox, oy, x, y, n, oscuro, medio, claro){
  for(let by = 0; by < 16; by += 4){
    for(let bx = 0; bx < 16; bx += 4){
      const v = ruidoValor(x + (bx + 2) / 16, y + (by + 2) / 16, n);
      pinta(ctx, v > .58 ? claro : v < .40 ? oscuro : medio, ox + bx, oy + by, 4, 4);
    }
  }
}

/* La Cueva Secreta es un único mapa/layout (ya probado con BFS), pero se
   pinta distinto según por qué entrada se bajó -advRegion no cambia dentro
   de la cueva, queda fijo en el de la entrada usada-, para que cada una
   tenga la identidad del legendario que guarda (santuariosPorRegion):
   Kanto=Mewtwo (laboratorio psíquico), Johto=Celebi (santuario del bosque,
   tomado por el musgo), Hoenn=Regirock/Regice/Registeel/Jirachi/Deoxys
   (ruinas antiguas), Sinnoh=Pilar Lanza (roca azulada, Dialga/Palkia/
   Giratina/Arceus/Darkrai/Regigigas), Teselia=laboratorio congelado
   (Genesect), Kalos=guarida del caos (Yveltal). */
const TEMA_CUEVA = {
  kanto: {piso:'#3C3B49', pisoClaro:'#4A4957', pisoOscuro:'#333240',
          pared:'#23222E', paredClaro:'#34333F', paredOscuro:'#15141C',
          escombro:'#7A6BB8', escombroClaro:'#9C8FD6', escombroOscuro:'#2A2340'},
  johto: {piso:'#2E3A28', pisoClaro:'#3B4E33', pisoOscuro:'#242E1F',
          pared:'#212D1C', paredClaro:'#35492A', paredOscuro:'#131A10',
          escombro:'#4F7A3A', escombroClaro:'#72A852', escombroOscuro:'#1E2917'},
  hoenn: {piso:'#4A4030', pisoClaro:'#5C4F3B', pisoOscuro:'#372E20',
          pared:'#332A1C', paredClaro:'#544526', paredOscuro:'#1D170F',
          escombro:'#8A6B3E', escombroClaro:'#B08F57', escombroOscuro:'#2B2216'},
  sinnoh: {piso:'#39424E', pisoClaro:'#47535F', pisoOscuro:'#2B3239',
           pared:'#232C36', paredClaro:'#354352', paredOscuro:'#141A20',
           escombro:'#5E8AB0', escombroClaro:'#82B4D6', escombroOscuro:'#233A48'},
  unova: {piso:'#324249', pisoClaro:'#3F535C', pisoOscuro:'#263238',
          pared:'#1E2A2F', paredClaro:'#30454C', paredOscuro:'#11181B',
          escombro:'#5FA8A0', escombroClaro:'#84CFC5', escombroOscuro:'#20403C'},
  kalos: {piso:'#3A2E42', pisoClaro:'#4A3B53', pisoOscuro:'#2A2130',
          pared:'#241C2A', paredClaro:'#39293F', paredOscuro:'#150F19',
          escombro:'#9B4E7A', escombroClaro:'#C273A0', escombroOscuro:'#331A29'}
};
function temaCueva(){ return TEMA_CUEVA[advRegion] || TEMA_CUEVA.kanto; }

/* Bote de remos de la Bahía de Pesca (16x16). parte: 'todo' (amarrado), 'atras' (debajo del entrenador) o 'frente' (borde que tapa sus piernas) */
function dibujarBote(ctx, ox, oy, parte){
  if(parte !== 'frente'){
    pinta(ctx, 'rgba(0,30,70,.35)', ox + 1, oy + 12, 14, 3);                      // sombra en el agua
    pinta(ctx, '#6E4220', ox + 1, oy + 7, 14, 5);                                 // casco
    pinta(ctx, '#8A5A2B', ox + 2, oy + 6, 12, 2);
    pinta(ctx, '#B07A3E', ox + 2, oy + 6, 12, 1);                                 // borde superior
    pinta(ctx, '#4F2E12', ox + 3, oy + 11, 10, 1);                                // quilla
    pinta(ctx, '#6E4220', ox, oy + 7, 1, 2); pinta(ctx, '#6E4220', ox + 15, oy + 7, 1, 2);   // proa y popa levantadas
    pinta(ctx, '#EDE6D2', ox + 2, oy + 9, 12, 1);                                 // franja blanca
    pinta(ctx, '#C0392B', ox + 2, oy + 10, 12, 1);                                // franja roja
    pinta(ctx, '#3E2812', ox + 4, oy + 8, 1, 1); pinta(ctx, '#3E2812', ox + 11, oy + 8, 1, 1);   // toletes de los remos
    pinta(ctx, 'rgba(255,255,255,.55)', ox + 1, oy + 12, 14, 1);                  // espuma a ras del agua
  }
  if(parte === 'frente'){
    pinta(ctx, '#8A5A2B', ox + 2, oy + 8, 12, 2);
    pinta(ctx, '#B07A3E', ox + 2, oy + 8, 12, 1);
    pinta(ctx, '#6E4220', ox + 1, oy + 10, 14, 2);
    pinta(ctx, '#EDE6D2', ox + 2, oy + 11, 12, 1);
  }
}
const PINTORES = {
  pasto(ctx, ox, oy, x, y){
    textura3(ctx, ox, oy, x, y, 1, '#469229', '#4E9E33', '#57A93A');
    for(let i = 0; i < 7; i++){
      const rx = ox + Math.floor(ruido(x, y, i) * 15);
      const ry = oy + Math.floor(ruido(x, y, i + 40) * 15);
      pinta(ctx, i % 2 ? '#3F8A28' : '#63B846', rx, ry, 2, 1);
    }
    // matitas y florcitas sueltas, para que el pasto no sea una plancha lisa
    if(ruido(x, y, 33) > .86){
      const mx = ox + 4 + Math.floor(ruido(x, y, 34) * 8);
      const my = oy + 5 + Math.floor(ruido(x, y, 35) * 7);
      pinta(ctx, '#377A22', mx, my, 3, 1);
      pinta(ctx, '#63B846', mx + 1, my - 1, 1, 1);
    }
    if(ruido(x, y, 47) > .93) pinta(ctx, '#F5EAC4', ox + 6, oy + 9, 2, 2);
  },
  flores(ctx, ox, oy, x, y){
    PINTORES.pasto(ctx, ox, oy, x, y);
    const colores = ['#F27A9B', '#FFF3B0', '#FFFFFF'];
    for(let i = 0; i < 4; i++){
      const rx = ox + 2 + Math.floor(ruido(x, y, i + 7) * 11);
      const ry = oy + 2 + Math.floor(ruido(x, y, i + 21) * 11);
      pinta(ctx, colores[i % colores.length], rx, ry, 2, 2);
      pinta(ctx, '#E0B23A', rx, ry);
    }
  },
  hierba(ctx, ox, oy, x, y){
    PINTORES.pasto(ctx, ox, oy, x, y);
    pinta(ctx, '#2F7A2A', ox, oy, 16, 16);
    for(let i = 0; i < 14; i++){
      const rx = ox + Math.floor(ruido(x, y, i) * 15);
      const alto = 3 + Math.floor(ruido(x, y, i + 11) * 4);
      const ry = oy + 4 + Math.floor(ruido(x, y, i + 55) * 10);
      pinta(ctx, i % 3 ? '#46A63A' : '#69C452', rx, ry - alto, 1, alto);
    }
    /* Borde dentado contra el pasto: el corte recto delataba el casillero. */
    const esHierba = (cx, cy) => charEn(cx, cy) === '"';
    if(!esHierba(x, y - 1)){
      for(let i = 0; i < 16; i++){
        const h = 1 + Math.floor(ruido(x * 16 + i, y, 71) * 3);
        pinta(ctx, '#4E9E33', ox + i, oy, 1, h);
        pinta(ctx, '#377A22', ox + i, oy + h, 1, 1);
      }
    }
    if(!esHierba(x, y + 1)) pinta(ctx, '#245F20', ox, oy + 15, 16, 1);
    if(!esHierba(x - 1, y)){
      for(let i = 0; i < 16; i++) if(ruido(x, y * 16 + i, 72) > .5) pinta(ctx, '#4E9E33', ox, oy + i, 1, 1);
    }
    if(!esHierba(x + 1, y)){
      for(let i = 0; i < 16; i++) if(ruido(x, y * 16 + i, 73) > .5) pinta(ctx, '#4E9E33', ox + 15, oy + i, 1, 1);
    }
  },
  camino(ctx, ox, oy, x, y){
    pinta(ctx, '#C6AC7C', ox, oy, 16, 16);
    // adoquines chicos e irregulares, no cuatro baldosones iguales
    for(let f = 0; f < 3; f++){
      for(let c = 0; c < 3; c++){
        const jx = Math.floor(ruido(x * 3 + c, y * 3 + f, 12) * 2);
        const jy = Math.floor(ruido(x * 3 + c, y * 3 + f, 13) * 2);
        const px0 = ox + c * 5 + jx, py0 = oy + f * 5 + jy;
        const claro = ruido(x * 3 + c, y * 3 + f, 14) > .5 ? '#D9C296' : '#CDB88C';
        pinta(ctx, claro, px0, py0, 4, 4);
        pinta(ctx, '#B79A6B', px0, py0 + 3, 4, 1);
      }
    }
    // orilla de tierra donde el camino toca el pasto
    const esCamino = (cx, cy) => ['.', 'P', 'T', 'i'].includes(charEn(cx, cy));
    const orilla = '#A98E5F';
    if(!esCamino(x, y - 1)) for(let i = 0; i < 16; i++) if(ruido(x * 16 + i, y, 81) > .35) pinta(ctx, orilla, ox + i, oy, 1, 1 + Math.floor(ruido(x * 16 + i, y, 82) * 2));
    if(!esCamino(x, y + 1)) for(let i = 0; i < 16; i++) if(ruido(x * 16 + i, y, 83) > .35) pinta(ctx, orilla, ox + i, oy + 15, 1, 1);
    if(!esCamino(x - 1, y)) for(let i = 0; i < 16; i++) if(ruido(x, y * 16 + i, 84) > .35) pinta(ctx, orilla, ox, oy + i, 1, 1);
    if(!esCamino(x + 1, y)) for(let i = 0; i < 16; i++) if(ruido(x, y * 16 + i, 85) > .35) pinta(ctx, orilla, ox + 15, oy + i, 1, 1);
  },
  agua(ctx, ox, oy, x, y){
    pinta(ctx, '#2C68C8', ox, oy, 16, 16);
    /* La franja más oscura variaba SIEMPRE a la misma altura (oy+9): en un
       lago grande se veía como una raya horizontal perfecta cruzando todos
       los casilleros en línea. Ahora su altura y grosor salen del ruido. */
    const by = 6 + Math.floor(ruido(x, y, 6) * 6);
    const bh = 3 + Math.floor(ruido(x, y, 7) * 3);
    pinta(ctx, '#2455A6', ox, oy + by, 16, bh);
    for(let i = 0; i < 3; i++){
      const rx = ox + Math.floor(ruido(x, y, i + 3) * 10);
      const ry = oy + 2 + Math.floor(ruido(x, y, i + 17) * 11);
      pinta(ctx, '#7FB4F2', rx, ry, 5, 1);
      pinta(ctx, '#A8D0FA', rx + 1, ry + 1, 3, 1);
    }
    // espuma contra la orilla: sin esto el lago termina en un corte recto
    if(charEn(x, y - 1) !== '~'){ pinta(ctx, '#BFE0FF', ox, oy, 16, 1); pinta(ctx, '#8FC2F7', ox, oy + 1, 16, 1); }
    if(charEn(x, y + 1) !== '~'){ pinta(ctx, '#BFE0FF', ox, oy + 15, 16, 1); }
    if(charEn(x - 1, y) !== '~'){ pinta(ctx, '#8FC2F7', ox, oy, 1, 16); }
    if(charEn(x + 1, y) !== '~'){ pinta(ctx, '#8FC2F7', ox + 15, oy, 1, 16); }
  },
  arbol(ctx, ox, oy, x, y){
    PINTORES.pasto(ctx, ox, oy, x, y);
    const cerezo = ruido(x, y, 91) > .78;
    const hoja   = cerezo ? '#D9578A' : '#2F7C2C';
    const claro  = cerezo ? '#F7A8C2' : '#4EAC42';
    const oscuro = cerezo ? '#A63E68' : '#1D5A1C';
    /* Jitter propio de CADA árbol (según su casillero): sin esto, todos los
       árboles del mismo tipo eran el mismo dibujo pixel por pixel, y un
       bosque entero se leía como una fila de "paletas" repetidas. */
    const jitter = i => Math.floor(ruido(x, y, 110 + i) * 3) - 1;   // -1, 0 o 1
    pinta(ctx, 'rgba(0,0,0,.22)', ox + 3, oy + 13, 10, 2);
    const tx = 7 + jitter(20);
    pinta(ctx, '#6B4A2A', ox + tx, oy + 11, 3, 4);
    pinta(ctx, '#4E3520', ox + tx + 2, oy + 11, 1, 4);
    const base = [6, 10, 12, 14, 14, 14, 12, 10, 6];
    const forma = base.map((w, i) => Math.max(4, Math.min(15, w + jitter(i))));
    silueta(ctx, ox, oy, forma.map(w => w + 2), oscuro, 1);   // contorno
    silueta(ctx, ox, oy, forma, hoja, 1);
    const hx = 4 + jitter(21), hy = 3 + jitter(22);
    pinta(ctx, claro, ox + hx, oy + hy, 4, 2);
    pinta(ctx, claro, ox + hx - 1, oy + hy + 2, 2, 2);
    pinta(ctx, oscuro, ox + 6, oy + 8, 5, 2);
    if(cerezo){ pinta(ctx, '#FFFFFF', ox + 9, oy + 4, 2, 2); pinta(ctx, '#FFFFFF', ox + 6, oy + 7, 1, 1); }
  },
  /* La roca se dibuja como macizo continuo: sólo lleva borde del lado donde
     NO hay más roca. Si cada casilla llevara su propio contorno, la sierra se
     veía como una fila de lápidas sueltas. */
  montana(ctx, ox, oy, x, y){
    const roca = (cx, cy) => ['^', 'V', 'C'].includes(charEn(cx, cy));
    textura3(ctx, ox, oy, x, y, 61, '#828077', '#8E8C82', '#96948A');
    for(let i = 0; i < 6; i++){
      const rx = ox + Math.floor(ruido(x, y, i + 8) * 14);
      const ry = oy + 3 + Math.floor(ruido(x, y, i + 70) * 10);
      pinta(ctx, i % 2 ? '#7C7A72' : '#A9A79B', rx, ry, 3, 1);
    }
    /* Crestas adentro del macizo: una cordillera de 7 casilleros de ancho sin
       esto quedaba como una plancha gris. El perfil de cada cresta (largo,
       alto y dónde cae el pico) sale del ruido -antes era SIEMPRE el mismo
       chevrón simétrico, y una sierra entera se leía como el mismo sello
       estampado una y otra vez. */
    if(ruido(x, y, 62) > .55 && roca(x, y - 1) && roca(x, y + 1)){
      const largo = 5 + Math.floor(ruido(x, y, 66) * 4);          // 5..8
      const cx0 = ox + 1 + Math.floor(ruido(x, y, 63) * (15 - largo));
      const altoMax = 2 + Math.floor(ruido(x, y, 65) * 3);        // 2..4
      const pico = Math.floor(ruido(x, y, 67) * largo);
      const baseY = oy + 8 + Math.floor(ruido(x, y, 68) * 3);
      for(let i = 0; i < largo; i++){
        const h = Math.max(0, altoMax - Math.abs(i - pico));
        pinta(ctx, '#B9B7AA', cx0 + i, baseY - h, Math.max(1, 3 - (i % 2)), 1);
        if(h > 0) pinta(ctx, '#6B6960', cx0 + i, baseY - h + 1, 2, Math.min(2, h));
      }
    }
    if(!roca(x, y - 1)){ pinta(ctx, '#C3C1B4', ox, oy, 16, 2); pinta(ctx, '#A9A79B', ox, oy + 2, 16, 1); }
    if(!roca(x, y + 1)){ pinta(ctx, '#6E6C64', ox, oy + 12, 16, 3); pinta(ctx, '#4C4A44', ox, oy + 15, 16, 1); }
    if(!roca(x - 1, y)){ pinta(ctx, '#6E6C64', ox, oy, 1, 16); }
    if(!roca(x + 1, y)){ pinta(ctx, '#6E6C64', ox + 15, oy, 1, 16); }
  },
  /* Pico nevado de Articuno: mismo armado que montana() (macizo continuo,
     borde sólo del lado sin roca) pero en paleta de hielo. */
  montananevada(ctx, ox, oy, x, y){
    const roca = (cx, cy) => charEn(cx, cy) === 'Z';
    textura3(ctx, ox, oy, x, y, 61, '#C7D3DE', '#D6E0E8', '#E8EEF4');
    for(let i = 0; i < 6; i++){
      const rx = ox + Math.floor(ruido(x, y, i + 8) * 14);
      const ry = oy + 3 + Math.floor(ruido(x, y, i + 70) * 10);
      pinta(ctx, i % 2 ? '#AEBECB' : '#F5F9FC', rx, ry, 3, 1);
    }
    /* Mismo perfil de cresta variable que montana(), en paleta de hielo. */
    if(ruido(x, y, 62) > .55 && roca(x, y - 1) && roca(x, y + 1)){
      const largo = 5 + Math.floor(ruido(x, y, 66) * 4);
      const cx0 = ox + 1 + Math.floor(ruido(x, y, 63) * (15 - largo));
      const altoMax = 2 + Math.floor(ruido(x, y, 65) * 3);
      const pico = Math.floor(ruido(x, y, 67) * largo);
      const baseY = oy + 8 + Math.floor(ruido(x, y, 68) * 3);
      for(let i = 0; i < largo; i++){
        const h = Math.max(0, altoMax - Math.abs(i - pico));
        pinta(ctx, '#FFFFFF', cx0 + i, baseY - h, Math.max(1, 3 - (i % 2)), 1);
        if(h > 0) pinta(ctx, '#8FA6B8', cx0 + i, baseY - h + 1, 2, Math.min(2, h));
      }
    }
    if(!roca(x, y - 1)){ pinta(ctx, '#FFFFFF', ox, oy, 16, 3); pinta(ctx, '#EDF3F7', ox, oy + 3, 16, 1); }
    if(!roca(x, y + 1)){ pinta(ctx, '#8FA6B8', ox, oy + 12, 16, 3); pinta(ctx, '#5E7386', ox, oy + 15, 16, 1); }
    if(!roca(x - 1, y)){ pinta(ctx, '#8FA6B8', ox, oy, 1, 16); }
    if(!roca(x + 1, y)){ pinta(ctx, '#8FA6B8', ox + 15, oy, 1, 16); }
  },
  /* Pastizal reseco de la Central: amarillo apagado con chispas sueltas. */
  campoElectrico(ctx, ox, oy, x, y){
    textura3(ctx, ox, oy, x, y, 41, '#A8933A', '#B9A344', '#C9B44E');
    for(let i = 0; i < 6; i++){
      const rx = ox + Math.floor(ruido(x, y, i + 3) * 15);
      const ry = oy + Math.floor(ruido(x, y, i + 50) * 15);
      pinta(ctx, i % 2 ? '#8E7B2C' : '#D9C566', rx, ry, 2, 1);
    }
    if(ruido(x, y, 44) > .80){                  // chispa en zigzag
      const cx = ox + 4 + Math.floor(ruido(x, y, 45) * 7);
      const cy = oy + 4 + Math.floor(ruido(x, y, 46) * 6);
      pinta(ctx, '#FFF07A', cx + 2, cy, 2, 2);
      pinta(ctx, '#FFE04D', cx + 1, cy + 2, 2, 2);
      pinta(ctx, '#FFF07A', cx, cy + 4, 2, 2);
    }
    if(ruido(x, y, 47) > .88){                  // grieta seca con una chispa adentro
      const gx = ox + 2 + Math.floor(ruido(x, y, 48) * 10);
      const gy = oy + 6 + Math.floor(ruido(x, y, 49) * 6);
      pinta(ctx, '#6B5B1E', gx, gy, 4, 1);
      pinta(ctx, '#FFE04D', gx + 1, gy, 1, 1);
    }
  },
  /* Ruinas: losas viejas con juntas, alguna grieta y una runa tallada. */
  ruinas(ctx, ox, oy, x, y){
    textura3(ctx, ox, oy, x, y, 43, '#8A8070', '#968B77', '#A2977F');
    pinta(ctx, '#7A7263', ox, oy, 16, 1);
    pinta(ctx, '#7A7263', ox, oy, 1, 16);
    for(let i = 0; i < 4; i++){
      const rx = ox + 2 + Math.floor(ruido(x, y, i + 9) * 11);
      const ry = oy + 2 + Math.floor(ruido(x, y, i + 55) * 11);
      pinta(ctx, i % 2 ? '#B3A98F' : '#7F7768', rx, ry, 3, 1);
    }
    if(ruido(x, y, 78) > .62){                  // grieta serpenteante, como la lava del volcán
      let gx = ox + 3 + Math.floor(ruido(x, y, 79) * 10);
      let gy = oy + 2 + Math.floor(ruido(x, y, 80) * 3);
      const largo = 4 + Math.floor(ruido(x, y, 81) * 6);
      for(let i = 0; i < largo; i++){
        pinta(ctx, '#6B6255', gx, gy + i, 1, 1);
        if(ruido(x, y, 82 + i) > .55) gx += ruido(x, y, 83 + i) > .5 ? 1 : -1;
      }
    }
    /* 3 runas distintas en vez de una sola repetida: si no, toda la ruina se
       lee como el mismo sello tallado infinitas veces. */
    if(ruido(x, y, 48) > .78){
      const cx = ox + 5 + Math.floor(ruido(x, y, 49) * 5);
      const cy = oy + 5 + Math.floor(ruido(x, y, 51) * 4);
      const variante = Math.floor(ruido(x, y, 50) * 3);
      if(variante === 0){
        pinta(ctx, '#5E5749', cx, cy, 5, 1);
        pinta(ctx, '#5E5749', cx + 2, cy + 1, 1, 4);
      } else if(variante === 1){
        pinta(ctx, '#5E5749', cx + 1, cy, 1, 5);
        pinta(ctx, '#5E5749', cx, cy + 2, 3, 1);
      } else {
        pinta(ctx, '#5E5749', cx + 1, cy, 1, 1);
        pinta(ctx, '#5E5749', cx, cy + 1, 3, 1);
        pinta(ctx, '#5E5749', cx + 1, cy + 2, 1, 1);
      }
      pinta(ctx, '#8FA6C8', cx + 1, cy + 1, 1, 1);
    }
  },
  /* Ciénaga: barro verdoso con burbujas y juncos. */
  cienaga(ctx, ox, oy, x, y){
    textura3(ctx, ox, oy, x, y, 45, '#3A4A2C', '#455633', '#4E5F3A');
    for(let i = 0; i < 5; i++){
      const rx = ox + Math.floor(ruido(x, y, i + 15) * 14);
      const ry = oy + Math.floor(ruido(x, y, i + 65) * 14);
      pinta(ctx, i % 2 ? '#33422A' : '#5C7042', rx, ry, 3, 1);
    }
    if(ruido(x, y, 52) > .72){                  // burbuja de barro
      const bx = ox + 3 + Math.floor(ruido(x, y, 53) * 9);
      const by = oy + 4 + Math.floor(ruido(x, y, 54) * 8);
      pinta(ctx, '#6E8450', bx, by, 3, 2);
      pinta(ctx, '#93AA6B', bx + 1, by, 1, 1);
    }
    if(ruido(x, y, 56) > .86){                  // juncos
      const jx = ox + 2 + Math.floor(ruido(x, y, 57) * 11);
      pinta(ctx, '#6F8A46', jx, oy + 6, 1, 7);
      pinta(ctx, '#8AA75C', jx + 2, oy + 8, 1, 5);
    }
    if(ruido(x, y, 58) > .9){                   // hoja de nenúfar, suelta
      const lx = ox + 3 + Math.floor(ruido(x, y, 59) * 9);
      const ly = oy + 3 + Math.floor(ruido(x, y, 60) * 9);
      pinta(ctx, '#4C6E38', lx, ly, 4, 3);
      pinta(ctx, '#6F8A46', lx + 1, ly, 2, 1);
    }
  },
  /* El casillero con un objeto tirado (pokébola o moneda) se pinta con el
     terreno de sus VECINOS caminables. Con un pintor fijo quedaba un
     cuadrado de pasto en medio de la roca de la cueva, y después otro en
     medio del camino de piedra del pueblo. */
  pisoObjeto(ctx, ox, oy, x, y){
    const cuenta = {};
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const t = ADV_TILE[charEn(x + dx, y + dy)];
      if(!t || !t.walk || t.item) return;
      cuenta[t.pinta] = (cuenta[t.pinta] || 0) + 1;
    });
    const cual = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a])[0];
    const porDefecto = (advMapa === 'cueva' || advMapa === 'mina') ? PINTORES.pisoCueva : PINTORES.pasto;
    (PINTORES[cual] || porDefecto)(ctx, ox, oy, x, y);
  },
  nieve(ctx, ox, oy, x, y){
    textura3(ctx, ox, oy, x, y, 1, '#D3E3EC', '#E0EDF4', '#EAF3F8');
    for(let i = 0; i < 7; i++){
      const rx = ox + Math.floor(ruido(x, y, i) * 15);
      const ry = oy + Math.floor(ruido(x, y, i + 40) * 15);
      pinta(ctx, i % 2 ? '#C3D6E2' : '#FFFFFF', rx, ry, 2, 1);
    }
    if(ruido(x, y, 33) > .86){                  // huella o piedra asomando
      const mx = ox + 4 + Math.floor(ruido(x, y, 34) * 8);
      const my = oy + 5 + Math.floor(ruido(x, y, 35) * 7);
      pinta(ctx, '#AEC3D1', mx, my, 3, 1);
      pinta(ctx, '#FFFFFF', mx + 1, my - 1, 1, 1);
    }
    if(ruido(x, y, 47) > .93) pinta(ctx, '#B8D6E8', ox + 6, oy + 9, 2, 2);   // cristal de hielo
  },
  pared(ctx, ox, oy, x, y){
    const t = temaCueva();
    textura3(ctx, ox, oy, x, y, 97, t.paredOscuro, t.pared, t.paredClaro);
    /* Facetas de roca más claras en posición VARIABLE: antes salían siempre
       en la misma esquina de cada casillero, y una pared entera se leía como
       un enrejado de ladrillos idénticos. */
    const fx = 1 + Math.floor(ruido(x, y, 98) * 8);
    const fy = 1 + Math.floor(ruido(x, y, 99) * 6);
    pinta(ctx, t.paredClaro, ox + fx, oy + fy, 5, 4);
    if(ruido(x, y, 100) > .5){
      const gx = 1 + Math.floor(ruido(x, y, 101) * 9);
      const gy = 8 + Math.floor(ruido(x, y, 102) * 5);
      pinta(ctx, t.paredClaro, ox + gx, oy + gy, 4, 3);
    }
    pinta(ctx, t.paredOscuro, ox, oy + 14, 16, 2);
  },
  volcan(ctx, ox, oy, x, y){
    const roca = (cx, cy) => ['V', '^'].includes(charEn(cx, cy));
    textura3(ctx, ox, oy, x, y, 17, '#452719', '#4C3620', '#54301F');
    for(let i = 0; i < 6; i++){                 // piedra quemada
      const rx = ox + Math.floor(ruido(x, y, i + 12) * 13);
      const ry = oy + 1 + Math.floor(ruido(x, y, i + 80) * 13);
      pinta(ctx, i % 2 ? '#331B12' : '#66392A', rx, ry, 3, 2);
    }
    // grietas de lava: sólo en algunas piedras y con forma irregular
    if(ruido(x, y, 90) > .45){
      let gx = ox + 3 + Math.floor(ruido(x, y, 91) * 9);
      let gy = oy + 2 + Math.floor(ruido(x, y, 92) * 4);
      const largo = 4 + Math.floor(ruido(x, y, 93) * 7);
      for(let i = 0; i < largo; i++){
        pinta(ctx, i % 3 ? '#E4622A' : '#F5A623', gx, gy + i, 1, 1);
        if(ruido(x, y, 94 + i) > .6) gx += ruido(x, y, 95 + i) > .5 ? 1 : -1;
      }
    }
    if(!roca(x, y - 1)){                        // boca del cráter
      pinta(ctx, '#7A4630', ox, oy, 16, 2);
      pinta(ctx, '#E4622A', ox + 2, oy + 1, 12, 3);
      pinta(ctx, '#F5A623', ox + 4, oy + 1, 8, 2);
      pinta(ctx, '#FFE07A', ox + 6, oy + 1, 4, 1);
    }
    if(!roca(x, y + 1)) pinta(ctx, '#241009', ox, oy + 14, 16, 2);
    if(!roca(x - 1, y)) pinta(ctx, '#331B12', ox, oy, 1, 16);
    if(!roca(x + 1, y)) pinta(ctx, '#331B12', ox + 15, oy, 1, 16);
  },
  ceniza(ctx, ox, oy, x, y){
    textura3(ctx, ox, oy, x, y, 23, '#63361D', '#6F3E21', '#7C4526');
    for(let i = 0; i < 4; i++){                 // ceniza volada
      const rx = ox + Math.floor(ruido(x, y, i + 5) * 13);
      const ry = oy + Math.floor(ruido(x, y, i + 30) * 14);
      pinta(ctx, '#8A5B38', rx, ry, 3, 1);
    }
    if(ruido(x, y, 41) > .55){                  // grieta
      const gx = ox + 2 + Math.floor(ruido(x, y, 42) * 10);
      const gy = oy + 3 + Math.floor(ruido(x, y, 43) * 8);
      pinta(ctx, '#46240F', gx, gy, 5, 1);
      pinta(ctx, '#46240F', gx + 3, gy + 1, 4, 1);
    }
    if(ruido(x, y, 55) > .82){                  // brasa
      const bx = ox + 3 + Math.floor(ruido(x, y, 56) * 9);
      const by = oy + 4 + Math.floor(ruido(x, y, 57) * 8);
      pinta(ctx, '#E4622A', bx, by, 2, 2);
      pinta(ctx, '#FFC65C', bx, by, 1, 1);
    }
  },
  entradaCueva(ctx, ox, oy, x, y){
    PINTORES.montana(ctx, ox, oy, x, y);
    pinta(ctx, '#151420', ox + 3, oy + 5, 10, 11);
    pinta(ctx, '#151420', ox + 5, oy + 3, 6, 4);
    pinta(ctx, '#000000', ox + 5, oy + 8, 6, 8);
  },
  entradaMina(ctx, ox, oy, x, y){      // boca de mina: madera y piedra con la oscuridad adentro
    PINTORES.montana(ctx, ox, oy, x, y);
    pinta(ctx, '#151420', ox + 3, oy + 4, 10, 12);
    pinta(ctx, '#000000', ox + 5, oy + 7, 6, 9);
    pinta(ctx, '#8a5a2b', ox + 2, oy + 3, 2, 13);   // marco de madera
    pinta(ctx, '#8a5a2b', ox + 12, oy + 3, 2, 13);
    pinta(ctx, '#a8733a', ox + 2, oy + 2, 12, 2);
    pinta(ctx, '#c8d0dc', ox + 7, oy + 9, 2, 1);    // un destello de mineral adentro
  },
  veta(ctx, ox, oy, x, y){              // piso de mina con cristales de mineral
    PINTORES.escombros(ctx, ox, oy, x, y);
    const cols = ['#8fd3ff', '#ffb35c', '#e8eef7', '#c8a4ff'];
    for(let i = 0; i < 3; i++){
      const rx = ox + 2 + Math.floor(ruido(x, y, i + 301) * 11), ry = oy + 3 + Math.floor(ruido(x, y, i + 311) * 9);
      const c = cols[Math.floor(ruido(x, y, i + 321) * cols.length)];
      pinta(ctx, c, rx, ry, 2, 3); pinta(ctx, '#ffffff', rx, ry, 1, 1);
    }
  },
  pisoCueva(ctx, ox, oy, x, y){
    const t = temaCueva();
    textura3(ctx, ox, oy, x, y, 103, t.pisoOscuro, t.piso, t.pisoClaro);
    for(let i = 0; i < 5; i++){
      const rx = ox + Math.floor(ruido(x, y, i + 2) * 15);
      const ry = oy + Math.floor(ruido(x, y, i + 60) * 15);
      pinta(ctx, i % 2 ? t.pisoOscuro : t.pisoClaro, rx, ry, 2, 1);
    }
  },
  /* Piedras sueltas con silueta redondeada (angosta arriba/abajo, ancha al
     medio) y sombra de contacto -antes eran rectángulos lisos con una franja
     clara y otra oscura fijas, que a este tamaño se leían como triangulitos
     flotando en vez de rocas apoyadas en el piso. */
  escombros(ctx, ox, oy, x, y){
    PINTORES.pisoCueva(ctx, ox, oy, x, y);
    const t = temaCueva();
    const n = 2 + Math.floor(ruido(x, y, 96) * 2);
    for(let i = 0; i < n; i++){
      const rx = ox + 1 + Math.floor(ruido(x, y, i + 13) * 10);
      const ry = oy + 2 + Math.floor(ruido(x, y, i + 44) * 10);
      const w = 3 + Math.floor(ruido(x, y, i + 66) * 3);
      pinta(ctx, 'rgba(0,0,0,.25)', rx, ry + w, w + 1, 1);
      pinta(ctx, t.escombroOscuro, rx + 1, ry, w - 1, 1);
      pinta(ctx, t.escombro, rx, ry + 1, w + 1, Math.max(1, w - 2));
      pinta(ctx, t.escombroClaro, rx, ry + 1, Math.ceil((w + 1) / 2), 1);
      pinta(ctx, t.escombroOscuro, rx + 1, ry + w - 1, w - 1, 1);
    }
  },
  /* Relleno de base del tile del altar: la plataforma de verdad (mucho más
     grande, se mete en los vecinos) la pinta dibujarPlataformaAltar() en una
     pasada aparte -ver advFondo()-. Esto sólo evita un hueco si algún
     redondeo del círculo no llega a cubrir el tile entero. */
  altar(ctx, ox, oy){
    pinta(ctx, '#83837A', ox, oy, 16, 16);
  },
  salida(ctx, ox, oy, x, y){
    PINTORES.pisoCueva(ctx, ox, oy, x, y);
    pinta(ctx, '#C6AC7C', ox + 4, oy, 8, 9);
    pinta(ctx, '#EBDCB4', ox + 6, oy, 4, 6);
  },
  arena(ctx, ox, oy, x, y){
    textura3(ctx, ox, oy, x, y, 21, '#D3C08A', '#E8D9A8', '#F5EAC4');
    for(let i = 0; i < 4; i++){
      const rx = ox + Math.floor(ruido(x, y, i + 63) * 15);
      const ry = oy + Math.floor(ruido(x, y, i + 72) * 15);
      pinta(ctx, i % 2 ? '#B39B63' : '#FFF6DE', rx, ry, 2, 1);
    }
  },
  puente(ctx, ox, oy, x, y){
    PINTORES.agua(ctx, ox, oy, x, y);
    pinta(ctx, 'rgba(0,25,60,.30)', ox, oy + 1, 16, 15);                       // sombra sobre el agua
    pinta(ctx, '#8A5F35', ox, oy, 16, 15);
    for(let i = 0; i < 4; i++){ pinta(ctx, '#6B4522', ox, oy + i * 4 + 3, 16, 1); pinta(ctx, '#9C7044', ox, oy + i * 4, 16, 1); }   // tablones
    for(let k = 0; k < 4; k++) pinta(ctx, ruido(x, y, 300 + k) > .5 ? '#7A5230' : '#946A3D', ox + Math.floor(ruido(x, y, 310 + k) * 14), oy + k * 4 + 1, 2, 2);   // vetas
    pinta(ctx, '#5A3A1C', ox, oy + 14, 16, 2);
    pinta(ctx, '#C89B63', ox, oy, 16, 1);
    for(let px = 1; px < 16; px += 5){ pinta(ctx, '#4A2F16', ox + px, oy, 2, 15); pinta(ctx, '#B88A55', ox + px, oy, 1, 15); }    // vigas / postes de baranda
  },
  /* Bahía de Pesca: playa de arena clarita, muelle de tablones (con postes del lado del agua) y bote de madera */
  playa(ctx, ox, oy, x, y){
    textura3(ctx, ox, oy, x, y, 41, '#E1CE98', '#EEDFB0', '#F7ECCB');
    for(let i = 0; i < 3; i++){
      const rx = ox + 1 + Math.floor(ruido(x, y, i + 83) * 13), ry = oy + 1 + Math.floor(ruido(x, y, i + 92) * 13);
      pinta(ctx, i % 2 ? '#CDB77C' : '#FFFBEB', rx, ry, 2, 1);
    }
    if(ruido(x, y, 99) > .93){ pinta(ctx, '#F4B6C2', ox + 6, oy + 9, 3, 2); pinta(ctx, '#FFFFFF', ox + 7, oy + 9, 1, 1); }   // una conchita
    if(charEn(x, y - 1) === '~'){ pinta(ctx, '#BFE0FF', ox, oy, 16, 1); pinta(ctx, '#C9B987', ox, oy + 1, 16, 1); }              // orilla mojada
    if(charEn(x, y + 1) === '~'){ pinta(ctx, '#C9B987', ox, oy + 14, 16, 1); pinta(ctx, '#BFE0FF', ox, oy + 15, 16, 1); }
    if(charEn(x - 1, y) === '~'){ pinta(ctx, '#C9B987', ox, oy, 1, 16); pinta(ctx, '#BFE0FF', ox, oy, 1, 16); }
    if(charEn(x + 1, y) === '~'){ pinta(ctx, '#C9B987', ox + 15, oy, 1, 16); pinta(ctx, '#BFE0FF', ox + 15, oy, 1, 16); }
  },
  muelle(ctx, ox, oy, x, y){
    const esAgua = (a, b) => { const c = charEn(a, b); return c === '~' || c === '&'; };
    const norte = esAgua(x, y - 1), sur = esAgua(x, y + 1), oeste = esAgua(x - 1, y), este = esAgua(x + 1, y);
    PINTORES.agua(ctx, ox, oy, x, y);
    pinta(ctx, 'rgba(0,25,60,.32)', ox + 1, oy + 2, 16, 15);                         // sombra sobre el agua
    pinta(ctx, '#A87843', ox, oy, 16, 16);
    const vertical = norte && sur;                                                   // tramo horizontal: tablones a lo ancho; si no, a lo largo
    if(vertical || (!oeste && !este && (norte || sur))){
      for(let i = 0; i < 4; i++){ pinta(ctx, '#7A5230', ox + i * 4 + 3, oy, 1, 16); pinta(ctx, '#BC8A52', ox + i * 4, oy, 1, 16); }
    } else {
      for(let i = 0; i < 4; i++){ pinta(ctx, '#7A5230', ox, oy + i * 4 + 3, 16, 1); pinta(ctx, '#BC8A52', ox, oy + i * 4, 16, 1); }
    }
    for(let k = 0; k < 3; k++) pinta(ctx, ruido(x, y, 320 + k) > .5 ? '#946A3D' : '#B58049', ox + 1 + Math.floor(ruido(x, y, 330 + k) * 12), oy + 1 + Math.floor(ruido(x, y, 340 + k) * 12), 2, 1);
    // barandas bajas + postes del lado del agua (el T queda marcado)
    if(norte){ pinta(ctx, '#5A3A1C', ox, oy, 16, 2); pinta(ctx, '#C89B63', ox, oy, 16, 1); }
    if(sur){ pinta(ctx, '#5A3A1C', ox, oy + 14, 16, 2); pinta(ctx, '#8A5F35', ox, oy + 13, 16, 1); }
    if(oeste){ pinta(ctx, '#5A3A1C', ox, oy, 2, 16); pinta(ctx, '#C89B63', ox, oy, 1, 16); }
    if(este){ pinta(ctx, '#5A3A1C', ox + 14, oy, 2, 16); pinta(ctx, '#8A5F35', ox + 13, oy, 1, 16); }
    if((x + y) % 3 === 0){
      if(norte && !oeste) pinta(ctx, '#3E2812', ox + 1, oy - 1, 3, 4);
      if(sur) pinta(ctx, '#3E2812', ox + 12, oy + 12, 3, 4);
    }
  },
  bote(ctx, ox, oy, x, y){
    PINTORES.agua(ctx, ox, oy, x, y);
    dibujarBote(ctx, ox, oy, 'todo');
  },
  torii(ctx, ox, oy, x, y){
    PINTORES.pasto(ctx, ox, oy, x, y);
    pinta(ctx, '#8F231D', ox, oy + 1, 16, 2);   // dintel superior
    pinta(ctx, '#C0392B', ox, oy + 3, 16, 2);
    pinta(ctx, '#C0392B', ox + 2, oy + 6, 12, 2);
    pinta(ctx, '#C0392B', ox + 3, oy + 5, 2, 11); // columnas
    pinta(ctx, '#C0392B', ox + 11, oy + 5, 2, 11);
    pinta(ctx, '#8F231D', ox + 4, oy + 5, 1, 11);
    pinta(ctx, '#8F231D', ox + 12, oy + 5, 1, 11);
  },
  cartel(ctx, ox, oy, x, y){
    PINTORES.pasto(ctx, ox, oy, x, y);
    pinta(ctx, '#6B4A2A', ox + 7, oy + 9, 2, 6);
    pinta(ctx, '#B98A50', ox + 2, oy + 3, 12, 7);
    pinta(ctx, '#8A6033', ox + 2, oy + 3, 12, 1);
    pinta(ctx, '#8A6033', ox + 2, oy + 9, 12, 1);
    pinta(ctx, '#6B4A2A', ox + 4, oy + 5, 8, 1);
    pinta(ctx, '#6B4A2A', ox + 4, oy + 7, 6, 1);
  },
  /* El Centro Pokémon ocupa 2x2 casilleros: techo arriba (p q) y paredes
     abajo (P r). La puerta está en la P, que es la que abre la tienda. */
  techoIzq(ctx, ox, oy, x, y){
    PINTORES.camino(ctx, ox, oy, x, y);
    pinta(ctx, '#8F231D', ox, oy + 1, 16, 3);
    pinta(ctx, '#C0392B', ox + 1, oy + 4, 15, 10);
    pinta(ctx, '#D9564D', ox + 3, oy + 5, 9, 2);
    pinta(ctx, '#A32A24', ox + 1, oy + 9, 15, 1);
    pinta(ctx, '#8F231D', ox, oy + 14, 16, 2);
  },
  techoDer(ctx, ox, oy, x, y){
    PINTORES.camino(ctx, ox, oy, x, y);
    pinta(ctx, '#8F231D', ox, oy + 1, 16, 3);
    pinta(ctx, '#C0392B', ox, oy + 4, 15, 10);
    pinta(ctx, '#D9564D', ox + 4, oy + 5, 8, 2);
    pinta(ctx, '#A32A24', ox, oy + 9, 15, 1);
    pinta(ctx, '#8F231D', ox, oy + 14, 16, 2);
    pinta(ctx, '#FFFFFF', ox + 8, oy + 5, 5, 5);   // pokébola pintada en el techo
    pinta(ctx, '#EE1515', ox + 8, oy + 5, 5, 3);
    pinta(ctx, '#2A2A34', ox + 8, oy + 7, 5, 1);
  },
  paredDer(ctx, ox, oy, x, y){
    PINTORES.camino(ctx, ox, oy, x, y);
    pinta(ctx, '#EFE7D5', ox, oy, 15, 14);
    pinta(ctx, '#DCD2BC', ox, oy + 12, 15, 2);
    pinta(ctx, '#7FA8D8', ox + 3, oy + 3, 7, 6);   // ventana
    pinta(ctx, '#5C86B8', ox + 3, oy + 3, 7, 1);
    pinta(ctx, '#EFE7D5', ox + 6, oy + 3, 1, 6);
    pinta(ctx, '#C9BFA6', ox, oy + 14, 15, 2);
  },
  centro(ctx, ox, oy, x, y){
    PINTORES.camino(ctx, ox, oy, x, y);
    pinta(ctx, '#EFE7D5', ox + 1, oy, 15, 14);
    pinta(ctx, '#DCD2BC', ox + 1, oy + 12, 15, 2);
    pinta(ctx, '#6B4A2A', ox + 7, oy + 4, 7, 10);  // puerta
    pinta(ctx, '#8A6033', ox + 8, oy + 5, 5, 9);
    pinta(ctx, '#F0B400', ox + 12, oy + 9, 1, 2);  // picaporte
    pinta(ctx, '#C9BFA6', ox + 1, oy + 14, 15, 2);
  }
};


/* ---------- Jujuy: cada región del mapa tiene su clima (colores y detalles propios) ----------
   Las 6 franjas del mundo siguen siendo las 6 regiones del juego (qué Pokémon salen, altares, reglas del
   servidor): acá sólo cambia cómo se ven. Valles = San Salvador (verde, como siempre), Yungas = selva,
   Quebrada = Tilcara/Purmamarca, Alta Quebrada = Humahuaca/Hornocal, Puna = Abra Pampa/Salinas/La Quiaca.
   Las cuevas (otro mapa) no cambian. Los pintores originales se conservan en PINTORES_BASE. */
const CLIMA_DE_REGION = {kanto:'valles', johto:'yungas', hoenn:'quebrada', sinnoh:'altaquebrada', unova:'puna', kalos:'puna', alola:'yungas'};
function climaDe(x, y){ return advMapa === 'overworld' ? (CLIMA_DE_REGION[regionDe(x, y)] || 'valles') : 'valles'; }
const PINTORES_BASE = Object.assign({}, PINTORES);

/* Oscurece (f<0) o aclara (f>0) un color '#RRGGBB'. */
function tono(hex, f){
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

const SECO = {
  yungas:       {pasto:['#2F7F2A', '#378A30', '#409637'], trazo:['#276B24', '#4BAA45']},
  quebrada:     {pasto:['#A89451', '#B5A05A', '#C2AE67'], trazo:['#8F7C3F', '#D3C07A']},
  altaquebrada: {pasto:['#B09556', '#BDA261', '#CAAF6E'], trazo:['#957B40', '#DCC580']},
  puna:         {pasto:['#BFA766', '#CBB473', '#D6C181'], trazo:['#A38B4D', '#E6D596']}
};
PINTORES.pasto = (ctx, ox, oy, x, y) => {
  const c = SECO[climaDe(x, y)];
  if(!c) return PINTORES_BASE.pasto(ctx, ox, oy, x, y);
  textura3(ctx, ox, oy, x, y, 1, c.pasto[0], c.pasto[1], c.pasto[2]);
  for(let i = 0; i < 7; i++){
    const rx = ox + Math.floor(ruido(x, y, i) * 15), ry = oy + Math.floor(ruido(x, y, i + 40) * 15);
    pinta(ctx, c.trazo[i % 2], rx, ry, 2, 1);
  }
  if(ruido(x, y, 33) > .84){                       // matita seca
    const mx = ox + 4 + Math.floor(ruido(x, y, 34) * 8), my = oy + 5 + Math.floor(ruido(x, y, 35) * 7);
    pinta(ctx, c.trazo[0], mx, my, 3, 1); pinta(ctx, c.trazo[1], mx + 1, my - 1, 1, 1);
  }
  if(ruido(x, y, 36) > .92){                       // piedrita
    const px = ox + 3 + Math.floor(ruido(x, y, 37) * 9), py = oy + 4 + Math.floor(ruido(x, y, 38) * 8);
    pinta(ctx, '#8D8576', px, py, 2, 2); pinta(ctx, '#B7AE9C', px, py, 1, 1);
  }
};

/* Hierba alta: misma forma que la original (con borde dentado), distinto color según la región. */
const HIERBA_PAL = {
  yungas:       {fondo:'#1F6A28', hoja:['#2E8A35', '#4BB04A'], borde:'#2A7C30', sombra:'#154B1C'},
  quebrada:     {fondo:'#6E7438', hoja:['#8E9648', '#B2B965'], borde:'#8A9146', sombra:'#4E5326'},
  altaquebrada: {fondo:'#7A7339', hoja:['#9C9347', '#C2B864'], borde:'#948B43', sombra:'#555022'},
  puna:         {fondo:'#9A8230', hoja:['#BC9F3F', '#E2C961'], borde:'#B39638', sombra:'#6D5A1E'}
};
PINTORES.hierba = (ctx, ox, oy, x, y) => {
  const p = HIERBA_PAL[climaDe(x, y)];
  if(!p) return PINTORES_BASE.hierba(ctx, ox, oy, x, y);
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, p.fondo, ox, oy, 16, 16);
  for(let i = 0; i < 14; i++){
    const rx = ox + Math.floor(ruido(x, y, i) * 15), alto = 3 + Math.floor(ruido(x, y, i + 11) * 4);
    const ry = oy + 4 + Math.floor(ruido(x, y, i + 55) * 10);
    pinta(ctx, p.hoja[i % 3 ? 0 : 1], rx, ry - alto, 1, alto);
  }
  const esHierba = (cx, cy) => charEn(cx, cy) === '"';
  if(!esHierba(x, y - 1)){
    for(let i = 0; i < 16; i++){
      const h = 1 + Math.floor(ruido(x * 16 + i, y, 71) * 3);
      pinta(ctx, p.borde, ox + i, oy, 1, h); pinta(ctx, p.sombra, ox + i, oy + h, 1, 1);
    }
  }
  if(!esHierba(x, y + 1)) pinta(ctx, p.sombra, ox, oy + 15, 16, 1);
  if(!esHierba(x - 1, y)) for(let i = 0; i < 16; i++) if(ruido(x, y * 16 + i, 72) > .5) pinta(ctx, p.borde, ox, oy + i, 1, 1);
  if(!esHierba(x + 1, y)) for(let i = 0; i < 16; i++) if(ruido(x, y * 16 + i, 73) > .5) pinta(ctx, p.borde, ox + 15, oy + i, 1, 1);
};

/* Árbol: en el Valle, el de siempre (con lapachos rosados); en las Yungas, selva cerrada; de la Quebrada
   para arriba, el cardón. */
function copaArbol(ctx, ox, oy, x, y, hoja, claro, oscuro){
  const jitter = i => Math.floor(ruido(x, y, 110 + i) * 3) - 1;
  pinta(ctx, 'rgba(0,0,0,.25)', ox + 2, oy + 13, 12, 2);
  const tx = 7 + jitter(20);
  pinta(ctx, '#5A3E22', ox + tx, oy + 10, 3, 5); pinta(ctx, '#3F2B16', ox + tx + 2, oy + 10, 1, 5);
  const base = [8, 12, 14, 15, 16, 16, 15, 13, 8];
  const forma = base.map((w, i) => Math.max(5, Math.min(16, w + jitter(i))));
  silueta(ctx, ox, oy, forma.map(w => Math.min(16, w + 2)), oscuro, 0);
  silueta(ctx, ox, oy, forma, hoja, 1);
  const hx = 3 + jitter(21), hy = 2 + jitter(22);
  pinta(ctx, claro, ox + hx, oy + hy + 1, 5, 2); pinta(ctx, claro, ox + hx + 6, oy + hy + 4, 4, 2);
  pinta(ctx, oscuro, ox + 5, oy + 8, 6, 2);
}
function cardon(ctx, ox, oy, x, y){
  const j = i => Math.floor(ruido(x, y, 130 + i) * 3) - 1;
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 3, oy + 13, 10, 2);
  const tx = 7 + j(0), cima = 1 + Math.floor(ruido(x, y, 131) * 3);
  const verde = '#5E8A4E', luz = '#82B06C', sombra = '#3F6636';
  pinta(ctx, verde, tx, oy + cima, 3, 14 - cima); pinta(ctx, luz, tx, oy + cima, 1, 14 - cima); pinta(ctx, sombra, tx + 2, oy + cima, 1, 14 - cima);
  pinta(ctx, luz, tx, oy + cima - 1, 2, 1);
  if(ruido(x, y, 132) > .25){                       // brazo izquierdo
    const by = oy + 6 + Math.floor(ruido(x, y, 133) * 3);
    pinta(ctx, verde, tx - 4, by, 5, 2); pinta(ctx, verde, tx - 4, by - 4, 2, 5); pinta(ctx, luz, tx - 4, by - 4, 1, 5);
  }
  if(ruido(x, y, 134) > .4){                        // brazo derecho
    const by = oy + 8 + Math.floor(ruido(x, y, 135) * 3);
    pinta(ctx, verde, tx + 2, by, 5, 2); pinta(ctx, verde, tx + 5, by - 4, 2, 5); pinta(ctx, sombra, tx + 6, by - 4, 1, 5);
  }
  for(let i = 0; i < 5; i++) pinta(ctx, '#EFE7C6', tx + (i % 3), oy + cima + 2 + i * 2, 1, 1);   // espinas
}
PINTORES.arbol = (ctx, ox, oy, x, y) => {
  const c = climaDe(x, y);
  if(c === 'valles') return PINTORES_BASE.arbol(ctx, ox, oy, x, y);
  PINTORES.pasto(ctx, ox, oy, x, y);
  if(c === 'yungas'){
    const flor = ruido(x, y, 91) > .85;
    copaArbol(ctx, ox, oy, x, y, flor ? '#2C7A3A' : '#1F6B2B', flor ? '#4FA85A' : '#36923D', '#0F4018');
    if(flor){ pinta(ctx, '#F2A1C0', ox + 5, oy + 4, 2, 2); pinta(ctx, '#F2A1C0', ox + 10, oy + 7, 2, 2); }
  } else cardon(ctx, ox, oy, x, y);
};

/* Casas: del Valle (paredes claras y tejas), de las Yungas (pasteles) y de adobe en la Quebrada y la Puna. */
PINTORES.casa = (ctx, ox, oy, x, y) => {
  const c = climaDe(x, y);
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.25)', ox + 1, oy + 14, 15, 2);
  if(c === 'valles' || c === 'yungas'){
    const paredes = c === 'valles' ? ['#F2E8D0', '#F4DDB8', '#E9C4B5', '#CFE0E6', '#F1EBC9'] : ['#F7E3B4', '#BFE0C2', '#F2C6B4', '#CBE3EC'];
    const pared = paredes[Math.floor(ruido(x, y, 121) * paredes.length)];
    pinta(ctx, pared, ox + 1, oy + 7, 14, 7);
    pinta(ctx, tono(pared, -.14), ox + 1, oy + 12, 14, 2);
    const teja = c === 'valles' ? '#B5412F' : '#9C4A2E';
    [[5, 8], [3, 10], [2, 12], [1, 14], [0, 16], [0, 16]].forEach(([dx, w], i) => {
      pinta(ctx, i % 2 ? tono(teja, -.18) : teja, ox + dx, oy + 2 + i, w, 1);
    });
    pinta(ctx, tono(teja, .25), ox + 6, oy + 2, 4, 1);
    pinta(ctx, '#6B4A2A', ox + 7, oy + 10, 3, 4); pinta(ctx, '#F0B400', ox + 9, oy + 12, 1, 1);
    pinta(ctx, '#7FA8D8', ox + 3, oy + 9, 3, 3); pinta(ctx, '#7FA8D8', ox + 11, oy + 9, 3, 3);
    pinta(ctx, '#FFFFFF', ox + 4, oy + 9, 1, 3); pinta(ctx, '#FFFFFF', ox + 12, oy + 9, 1, 3);
  } else {                                           // adobe
    const adobes = ['#C9A57A', '#BE9A6E', '#D2B088', '#C4A07E'];
    const pared = adobes[Math.floor(ruido(x, y, 122) * adobes.length)];
    pinta(ctx, pared, ox + 1, oy + 5, 14, 9);
    pinta(ctx, tono(pared, -.16), ox + 1, oy + 12, 14, 2);
    pinta(ctx, tono(pared, .14), ox + 1, oy + 5, 14, 1);
    pinta(ctx, '#8E6A47', ox, oy + 3, 16, 3);          // techo plano de torta de barro
    pinta(ctx, '#A57F58', ox, oy + 3, 16, 1);
    for(let i = 0; i < 4; i++) pinta(ctx, '#5B3F25', ox + 1 + i * 4, oy + 6, 2, 1);   // cabezas de las vigas
    if(ruido(x, y, 123) > .55){ pinta(ctx, '#B8573A', ox + 11, oy + 1, 2, 3); }          // ristra de ají/chimenea
    pinta(ctx, '#F2EBDD', ox + 6, oy + 8, 5, 6);       // marco encalado de la puerta
    pinta(ctx, '#4A3320', ox + 7, oy + 9, 3, 5);
    pinta(ctx, '#2F4E78', ox + 2, oy + 8, 3, 3); pinta(ctx, '#2F4E78', ox + 12, oy + 8, 2, 3);   // ventanitas
  }
};

/* El Cerro de los Siete Colores (Quebrada) y la Serranía del Hornocal (Alta Quebrada, 14 colores):
   estratos inclinados, surcos de erosión y una falda de tierra. Cada casillero 'M' pinta SU parte del
   mismo cerro con las coordenadas del mundo, así que las franjas siguen de un casillero al otro. */
const SIETE_COLORES = ['#B5573A', '#E6CC9A', '#C9798D', '#8E6DAE', '#86A56E', '#D9A441', '#A8503A'];
const CATORCE_COLORES = ['#B04A32', '#E0A33C', '#D9762F', '#EFD9A8', '#C8668A', '#8A5FA0', '#B8523C', '#E8C873', '#A9775A', '#F0B8A0', '#7FA061', '#D18A3A', '#9C4B6B', '#E4D2B0'];
PINTORES.cerroColores = (ctx, ox, oy, x, y) => {
  const alta = climaDe(x, y) !== 'quebrada';
  const cols = alta ? CATORCE_COLORES : SIETE_COLORES, grosor = alta ? 9 : 17;
  PINTORES.pasto(ctx, ox, oy, x, y);
  const hay = (cx, cy) => charEn(cx, cy) === 'M';
  const arriba = hay(x, y - 1), abajo = hay(x, y + 1), izq = hay(x - 1, y), der = hay(x + 1, y);
  for(let py = 0; py < 16; py++){
    for(let px = 0; px < 16; px++){
      const wx = x * 16 + px, wy = y * 16 + py;
      if(!arriba && py < Math.floor(ruidoValor(wx / 4, y, 140) * 6)) continue;          // cresta irregular
      if(!izq && px < Math.floor(ruido(wy >> 1, x, 142) * 3)) continue;
      if(!der && px > 15 - Math.floor(ruido(wy >> 1, x + 1, 142) * 3)) continue;
      let col;
      if(!abajo && py > 11 - Math.floor(ruido(wx >> 1, y, 141) * 3)){                  // falda de derrubio
        col = ruido(wx, wy, 144) > .5 ? '#A88A64' : '#8E7250';
      } else {
        const t = (wy * .92 + wx * .3 + Math.sin(wx * .08) * 6 + Math.sin(wx * .21) * 2) / grosor;
        col = cols[((Math.floor(t) % cols.length) + cols.length) % cols.length];
        const surco = ruidoValor(wx / 2.3, 7, 143);
        if(surco > .8) col = tono(col, -.12);
        else if(surco < .14) col = tono(col, .08);
        if(py > 8) col = tono(col, -.06 * ((py - 8) / 4));
      }
      pinta(ctx, col, ox + px, oy + py, 1, 1);
    }
  }
};

/* Montaña con paleta propia de cada región (la del Valle es la original). */
const MONT_PAL = {
  yungas:       {a:'#3F6B3C', b:'#4A7A45', c:'#57884F', lo:'#365E34', hi:'#78A66A', cr1:'#9CC88A', cr2:'#2A4B28', t1:'#A9D49A', t2:'#78A66A', b1:'#2E5230', b2:'#1D361F'},
  quebrada:     {a:'#9A5B3C', b:'#A9684A', c:'#B8775A', lo:'#8A4F33', hi:'#C98B6B', cr1:'#E0B08C', cr2:'#6E3E28', t1:'#E3B793', t2:'#C98B6B', b1:'#7A4630', b2:'#4F2C1D'},
  altaquebrada: {a:'#8E5A52', b:'#9C6860', c:'#AB776F', lo:'#7C4B44', hi:'#C08F85', cr1:'#E2B7AA', cr2:'#633A34', t1:'#E6C0B2', t2:'#C08F85', b1:'#6E423C', b2:'#472623'},
  puna:         {a:'#7F6C5C', b:'#8C7867', c:'#9A8573', lo:'#6F5D4F', hi:'#B09A86', cr1:'#CDB9A4', cr2:'#58493E', t1:'#D2BFA9', t2:'#B09A86', b1:'#5E5044', b2:'#3D332B'}
};
PINTORES.montana = (ctx, ox, oy, x, y) => {
  const p = MONT_PAL[climaDe(x, y)];
  if(!p) return PINTORES_BASE.montana(ctx, ox, oy, x, y);
  const roca = (cx, cy) => ['^', 'V', 'C'].includes(charEn(cx, cy));
  textura3(ctx, ox, oy, x, y, 61, p.a, p.b, p.c);
  for(let i = 0; i < 6; i++){
    const rx = ox + Math.floor(ruido(x, y, i + 8) * 14), ry = oy + 3 + Math.floor(ruido(x, y, i + 70) * 10);
    pinta(ctx, i % 2 ? p.lo : p.hi, rx, ry, 3, 1);
  }
  if(ruido(x, y, 62) > .55 && roca(x, y - 1) && roca(x, y + 1)){
    const largo = 5 + Math.floor(ruido(x, y, 66) * 4), cx0 = ox + 1 + Math.floor(ruido(x, y, 63) * (15 - largo));
    const altoMax = 2 + Math.floor(ruido(x, y, 65) * 3), pico = Math.floor(ruido(x, y, 67) * largo);
    const baseY = oy + 8 + Math.floor(ruido(x, y, 68) * 3);
    for(let i = 0; i < largo; i++){
      const h = Math.max(0, altoMax - Math.abs(i - pico));
      pinta(ctx, p.cr1, cx0 + i, baseY - h, Math.max(1, 3 - (i % 2)), 1);
      if(h > 0) pinta(ctx, p.cr2, cx0 + i, baseY - h + 1, 2, Math.min(2, h));
    }
  }
  if(!roca(x, y - 1)){ pinta(ctx, p.t1, ox, oy, 16, 2); pinta(ctx, p.t2, ox, oy + 2, 16, 1); }
  if(!roca(x, y + 1)){ pinta(ctx, p.b1, ox, oy + 12, 16, 3); pinta(ctx, p.b2, ox, oy + 15, 16, 1); }
  if(!roca(x - 1, y)) pinta(ctx, p.b1, ox, oy, 1, 16);
  if(!roca(x + 1, y)) pinta(ctx, p.b1, ox + 15, oy, 1, 16);
};

/* Salinas Grandes: en la Puna la "nieve" es la costra blanca de sal, con su red de grietas. */
PINTORES.nieve = (ctx, ox, oy, x, y) => {
  if(climaDe(x, y) !== 'puna') return PINTORES_BASE.nieve(ctx, ox, oy, x, y);
  textura3(ctx, ox, oy, x, y, 1, '#E4DFD2', '#EDE9DD', '#F6F3EA');
  for(let i = 0; i < 4; i++){
    const gx = ox + Math.floor(ruido(x, y, i + 150) * 12), gy = oy + Math.floor(ruido(x, y, i + 160) * 12);
    const h = ruido(x, y, i + 170) > .5;
    pinta(ctx, '#CFC8B4', gx, gy, h ? 6 : 1, h ? 1 : 6);
    pinta(ctx, '#CFC8B4', gx + (h ? 5 : 0), gy + (h ? 0 : 5), h ? 1 : 3, h ? 3 : 1);
  }
  if(ruido(x, y, 47) > .9) pinta(ctx, '#BFD9E4', ox + 6, oy + 9, 3, 2);            // charquito de agua salada
};

/* El suelo "volcánico" cambia de color con la región: tierra colorada en el Valle y la Quebrada. */
const CENIZA_PAL = {
  valles:       ['#8E4A28', '#9C5530', '#AA6038', '#6E3416'],
  yungas:       ['#7C4A2C', '#8A5636', '#98623F', '#5E3320'],
  quebrada:     ['#A9502E', '#B85C36', '#C76A40', '#7B3418'],
  altaquebrada: ['#9E5A44', '#AC664F', '#BA735A', '#74382A']
};
PINTORES.ceniza = (ctx, ox, oy, x, y) => {
  const p = CENIZA_PAL[climaDe(x, y)];
  if(!p) return PINTORES_BASE.ceniza(ctx, ox, oy, x, y);
  textura3(ctx, ox, oy, x, y, 23, p[0], p[1], p[2]);
  for(let i = 0; i < 4; i++){
    const rx = ox + Math.floor(ruido(x, y, i + 5) * 13), ry = oy + Math.floor(ruido(x, y, i + 30) * 14);
    pinta(ctx, tono(p[2], .12), rx, ry, 3, 1);
  }
  if(ruido(x, y, 41) > .55){
    const gx = ox + 2 + Math.floor(ruido(x, y, 42) * 10), gy = oy + 3 + Math.floor(ruido(x, y, 43) * 8);
    pinta(ctx, p[3], gx, gy, 5, 1); pinta(ctx, p[3], gx + 3, gy + 1, 4, 1);
  }
};
/* Tierra ardiente (zonas de fuego): la ceniza de siempre con más brasas encendidas, para que se note que ahí salen los de fuego. */
PINTORES.brasa = (ctx, ox, oy, x, y) => {
  PINTORES.ceniza(ctx, ox, oy, x, y);
  for(let i = 0; i < 3; i++){
    const bx = ox + 1 + Math.floor(ruido(x, y, 60 + i) * 12), by = oy + 1 + Math.floor(ruido(x, y, 70 + i) * 12);
    pinta(ctx, '#C8431A', bx - 1, by - 1, 4, 3);
    pinta(ctx, '#F28A2E', bx, by, 2, 1);
    pinta(ctx, '#FFD36A', bx, by, 1, 1);
  }
};

/* Campo eléctrico: parque solar en la Quebrada y la Puna (paneles sobre tierra seca). */
PINTORES.campoElectrico = (ctx, ox, oy, x, y) => {
  const c = climaDe(x, y);
  if(c === 'valles' || c === 'yungas') return PINTORES_BASE.campoElectrico(ctx, ox, oy, x, y);
  PINTORES.pasto(ctx, ox, oy, x, y);
  [[1, 1], [9, 1], [1, 9], [9, 9]].forEach(([dx, dy]) => {
    pinta(ctx, '#9AA3AD', ox + dx - 1, oy + dy - 1, 7, 6);            // marco
    pinta(ctx, '#1F3B6B', ox + dx, oy + dy, 5, 4);
    pinta(ctx, '#3F67A8', ox + dx, oy + dy, 5, 1);
    pinta(ctx, '#5A86C8', ox + dx + 2, oy + dy, 1, 4);
    pinta(ctx, '#5A86C8', ox + dx, oy + dy + 2, 5, 1);
  });
  if(ruido(x, y, 44) > .8) pinta(ctx, '#FFF07A', ox + 7, oy + 7, 2, 2);   // destello
};


/* ---------- Lugares emblemáticos de Jujuy ----------
   Un casillero cada uno (no se camina), con un cartel al lado que dice qué es. G/K/D = Plaza Belgrano
   (Casa de Gobierno, Catedral, Cabildo), I = iglesia (adobe encalado en la Quebrada, blanca en la Puna),
   O = Monumento a la Independencia de Humahuaca, W = Ingenio Ledesma, j = llama, f = flamenco. */
PINTORES.gobierno = (ctx, ox, oy) => {                // Casa de Gobierno: palacio francés
  PINTORES.camino(ctx, ox, oy, ox >> 4, oy >> 4);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  pinta(ctx, '#E9D6B4', ox + 1, oy + 7, 14, 7);
  pinta(ctx, '#CDB78F', ox + 1, oy + 12, 14, 2);
  pinta(ctx, '#6D7885', ox + 1, oy + 4, 14, 3);        // mansarda gris
  pinta(ctx, '#8794A3', ox + 1, oy + 4, 14, 1);
  pinta(ctx, '#E9D6B4', ox + 6, oy + 1, 4, 6);         // torre central
  pinta(ctx, '#6D7885', ox + 5, oy + 0, 6, 2);
  pinta(ctx, '#8AC2E8', ox + 11, oy + 0, 1, 1);        // banderita celeste y blanca
  pinta(ctx, '#8AC2E8', ox + 12, oy + 0, 3, 1); pinta(ctx, '#FFFFFF', ox + 12, oy + 1, 3, 1);
  pinta(ctx, '#7FA8D8', ox + 3, oy + 8, 2, 3); pinta(ctx, '#7FA8D8', ox + 11, oy + 8, 2, 3);
  pinta(ctx, '#5B3A22', ox + 7, oy + 9, 2, 5);
  pinta(ctx, '#7FA8D8', ox + 7, oy + 3, 2, 2);
};
PINTORES.catedral = (ctx, ox, oy) => {                // Catedral: fachada colonial con torre y cruz
  PINTORES.camino(ctx, ox, oy, ox >> 4, oy >> 4);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  pinta(ctx, '#EFE2B8', ox + 2, oy + 6, 12, 8);
  pinta(ctx, '#D3C28F', ox + 2, oy + 12, 12, 2);
  pinta(ctx, '#EFE2B8', ox + 2, oy + 1, 4, 6);         // torre
  pinta(ctx, '#7A5A38', ox + 3, oy + 2, 2, 2);         // campanario
  pinta(ctx, '#B5412F', ox + 2, oy + 0, 4, 1);
  pinta(ctx, '#7A5A38', ox + 3, oy - 0, 1, 1);
  pinta(ctx, '#EFE2B8', ox + 7, oy + 3, 6, 3);         // frontón
  pinta(ctx, '#EFE2B8', ox + 8, oy + 2, 4, 1);
  pinta(ctx, '#C9A24A', ox + 9, oy + 0, 1, 3); pinta(ctx, '#C9A24A', ox + 8, oy + 1, 3, 1);   // cruz dorada
  pinta(ctx, '#5B3A22', ox + 8, oy + 9, 3, 5);         // portón con arco
  pinta(ctx, '#5B3A22', ox + 9, oy + 8, 1, 1);
  pinta(ctx, '#7FA8D8', ox + 4, oy + 9, 2, 3); pinta(ctx, '#7FA8D8', ox + 12, oy + 9, 1, 3);
};
PINTORES.cabildo = (ctx, ox, oy) => {                 // Cabildo: arcos blancos y torre del reloj
  PINTORES.camino(ctx, ox, oy, ox >> 4, oy >> 4);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  pinta(ctx, '#F4F1E8', ox + 1, oy + 7, 14, 7);
  pinta(ctx, '#D9D3C2', ox + 1, oy + 12, 14, 2);
  for(let i = 0; i < 4; i++){ pinta(ctx, '#5A4A3A', ox + 2 + i * 3, oy + 9, 2, 5); pinta(ctx, '#5A4A3A', ox + 3 + i * 3, oy + 8, 1, 1); }   // galería de arcos
  pinta(ctx, '#B5412F', ox + 1, oy + 5, 14, 2);
  pinta(ctx, '#F4F1E8', ox + 6, oy + 0, 4, 6);         // torre con reloj
  pinta(ctx, '#B5412F', ox + 5, oy - 0, 6, 1);
  pinta(ctx, '#2F3A55', ox + 7, oy + 2, 2, 2); pinta(ctx, '#F4F1E8', ox + 8, oy + 3, 1, 1);
};
/* ---------- Estadio 23 de Agosto (la cancha del Lobo) visto desde arriba, como en el satélite ----------
   Los casilleros '3' forman un rectángulo: cada uno pinta su pedazo del óvalo (tribunas celestes y blancas como en las fotos,
   techo gris arriba, la cancha con sus líneas y una torre de luz en cada esquina). */
function bloqueEstadio(){
  if(bloqueEstadio._b !== undefined) return bloqueEstadio._b;
  const rows = ADV_MAPS.overworld.rows, caja = () => ({x0: 1e9, y0: 1e9, x1: -1, y1: -1}), afuera = caja(), cancha = caja();
  const sumar = (c, x, y) => { c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y); };
  rows.forEach((f, y) => { for(let x = 0; x < f.length; x++){ if(f[x] === '3' || f[x] === '6') sumar(afuera, x, y); if(f[x] === '6') sumar(cancha, x, y); } });
  return bloqueEstadio._b = afuera.x1 < 0 ? null : {afuera, cancha};
}
PINTORES.estadio = (ctx, ox, oy, x, y) => {
  PINTORES.pasto(ctx, ox, oy, x, y);
  const b = bloqueEstadio(); if(!b) return;
  const A = b.afuera, C = b.cancha;
  const cx = (A.x0 + A.x1 + 1) * 8, cy = (A.y0 + A.y1 + 1) * 8, rx = (A.x1 - A.x0 + 1) * 8, ry = (A.y1 - A.y0 + 1) * 8;
  const ax = (C.x1 - C.x0 + 1) * 8 - 3, ay = (C.y1 - C.y0 + 1) * 8 - 3;      // la cancha (con un margen de pasto)
  for(let py = 0; py < 16; py++) for(let px = 0; px < 16; px++){
    const wx = x * 16 + px + .5, wy = y * 16 + py + .5, dx = wx - cx, dy = wy - cy;
    const e = (Math.abs(dx) / rx) ** 4 + (Math.abs(dy) / ry) ** 4;           // rectángulo con las esquinas redondeadas
    let col = null;
    const torre = [[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([sx, sy]) => Math.abs(dx - sx * rx * .86) < 2.2 && Math.abs(dy - sy * ry * .82) < 2.2);
    if(torre) col = (Math.abs(dy) > ry * .82 + .5) ? '#7D838D' : '#FFE680';   // torres de luz
    else if(e > 1) continue;
    else if(Math.abs(dx) <= ax + 3 && Math.abs(dy) <= ay + 3){
      if(Math.abs(dx) > ax || Math.abs(dy) > ay){ col = '#3E8C39'; }
      else {                                                                     // césped a franjas con las líneas de cal
        const borde = Math.abs(Math.abs(dx) - ax) < .8 || Math.abs(Math.abs(dy) - ay) < .8;
        const media = Math.abs(dx) < .6, circ = Math.abs(Math.hypot(dx, dy) - ay * .36) < .6, punto = Math.hypot(dx, dy) < 1.2;
        const area = (Math.abs(Math.abs(dx) - ax * .78) < .6 && Math.abs(dy) < ay * .52) || (Math.abs(Math.abs(dy) - ay * .52) < .6 && Math.abs(dx) > ax * .78);
        const arco = Math.abs(dx) > ax - 1.5 && Math.abs(dx) < ax + 2 && Math.abs(dy) < ay * .14;
        col = arco ? '#FFFFFF' : (borde || media || circ || area || punto) ? '#F4F8F1' : (Math.floor((dx + ax) / 9) % 2 ? '#4FA64A' : '#46993F');
      }
    }
    else if(e > .88) col = (dy < 0) ? '#A6AFBC' : '#8C96A3';                     // borde y techo de la tribuna
    else {                                                                       // butacas: celestes y blancas, como en las fotos
      const ang = Math.atan2(dy / ry, dx / rx), seg = Math.floor((ang + Math.PI) / (Math.PI / 16));
      const fila = Math.floor(Math.max(Math.abs(dx) - ax, Math.abs(dy) - ay) / 2.4);
      col = (seg % 2 === 0) ? (fila % 2 ? '#79BDEB' : '#8FCBF2') : (fila % 2 ? '#F2F6FA' : '#E4EBF2');
    }
    pinta(ctx, col, ox + px, oy + py, 1, 1);
  }
};
/* ---------- Asfalto: avenida de 2 carriles; la línea doble amarilla queda entre los dos casilleros ---------- */
PINTORES.asfalto = (ctx, ox, oy, x, y) => {
  const f = ADV_MAPS.overworld.rows, izq = f[y][x - 1] === '9', der = f[y][x + 1] === '9';
  pinta(ctx, '#4B4E55', ox, oy, 16, 16);
  for(let i = 0; i < 6; i++) pinta(ctx, '#55585F', ox + ((x * 5 + y * 3 + i * 7) % 15), oy + ((x * 3 + y * 11 + i * 5) % 15), 2, 1);
  if(!izq) pinta(ctx, '#C9C9C9', ox, oy, 1, 16);                 // cordón de la vereda
  if(!der) pinta(ctx, '#C9C9C9', ox + 15, oy, 1, 16);
  if(der) pinta(ctx, '#E8B923', ox + 14, oy, 1, 16);             // doble amarilla en el medio
  if(izq) pinta(ctx, '#E8B923', ox + 1, oy, 1, 16);
  if(!izq && !der) pinta(ctx, '#E8B923', ox + 7, oy + ((y % 2) * 8), 2, 8);
};
/* ---------- Guaridas de las incursiones: recinto de piedra con piso oscuro y puerta de rejas ---------- */
PINTORES.guarida = (ctx, ox, oy, x, y) => {                              // el claro de la guarida: verde o de fuego según la región
  const g = GUARIDAS.find(k => x >= k.x0 && x < k.x0 + (k.w || 5) && y >= k.y0 && y < k.y0 + (k.h || 4));
  if(g && g.suelo === 'fuego' && PINTORES.brasa) return PINTORES.brasa(ctx, ox, oy, x, y);
  PINTORES.pasto(ctx, ox, oy, x, y);
  if((x * 7 + y * 3) % 5 === 0) pinta(ctx, '#F4D35E', ox + 6, oy + 7, 2, 2);
};
PINTORES.puertaGuarida = (ctx, ox, oy, x, y) => { PINTORES.camino(ctx, ox, oy, x, y); };   // la tranquera (abierta o cerrada) la dibuja dibujarGuaridas
/* ---------- Plaza Belgrano y Parque San Martín en detalle (sacado de las fotos) ----------
   FUENTES = las mismas del generador (genmundo4.py): [centro x, centro y, radio en casilleros, con reja]. La fuente
   se dibuja pixel a pixel con la distancia al centro, así los casilleros 'X' arman un círculo continuo. */
const FUENTES = [[87.0, 146.0, 2, false], [60.0, 137.0, 1.7, true]];
PINTORES.fuente = (ctx, ox, oy, x, y) => {
  PINTORES.camino(ctx, ox, oy, x, y);
  const f = FUENTES.reduce((m, c) => Math.hypot(x + .5 - c[0], y + .5 - c[1]) < Math.hypot(x + .5 - m[0], y + .5 - m[1]) ? c : m);
  const R = f[2] * 16, reja = f[3];
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const gotas = new Set();                               // chorros: 8 hilos que salen del centro y caen en arco
  for(let k = 0; k < 8; k++){
    const ang = k * Math.PI / 4 + .2;
    for(let t = 5; t <= 13; t += .8) gotas.add(Math.round(f[0] * 16 + Math.cos(ang) * t) + ',' + Math.round(f[1] * 16 + Math.sin(ang) * t));
  }
  for(let py = 0; py < 16; py++) for(let px = 0; px < 16; px++){
    const wx = x * 16 + px, wy = y * 16 + py;
    const dx = wx + .5 - f[0] * 16, dy = wy + .5 - f[1] * 16, d = Math.hypot(dx, dy);
    if(d > R + .6) continue;
    let col;
    if(d > R){ col = 'rgba(0,0,0,.28)'; }                                                   // sombra del borde
    else if(reja && d > R - 1.6){ const poste = Math.floor((Math.atan2(dy, dx) + Math.PI) * R / 3.4) % 2 === 0 && Math.abs(((Math.atan2(dy, dx) + Math.PI) * R / 3.4) % 1 - .5) < .22; col = poste ? '#8E95A3' : '#1E2026'; }     // reja de hierro negra: aro liso con postes
    else if(reja && d > R - 3.2) col = '#8A8F97';
    else if(d > R - 1.2) col = '#6F6C63';                                                    // contorno de piedra
    else if(d > R - 3.4){                                                                    // borde claro, armado con bloques de piedra
      const bloque = Math.floor((Math.atan2(dy, dx) + Math.PI) * R / 5.2), junta = Math.abs(((Math.atan2(dy, dx) + Math.PI) * R / 5.2) % 1 - .5) > .46;
      col = junta ? '#A8A496' : (dy < 0 ? (bloque % 2 ? '#F6F3E8' : '#EDEADD') : (bloque % 2 ? '#DAD6C7' : '#E3DFD0'));   // luz desde arriba
    }
    else if(d > R - 4.6) col = '#B3AFA2';                                                    // cara interior del borde
    else if(d < 2.4) col = (dx + dy < -.5) ? '#B2C49B' : '#7E906C';                              // estatua de bronce verdoso, con luz
    else if(d < 4.2) col = '#EDEADF';                                                        // taza de arriba
    else if(d < 6.4) col = d > 5.4 ? '#9C998D' : '#CFCBBD';                                  // pedestal escalonado
    else if(gotas.has(wx + ',' + wy)) col = '#FFFFFF';                                       // chorros
    else {
      const h = hash(wx, wy), ring = Math.sin(d * 1.7);
      const hondo = Math.max(0, (d - R * .55) / (R * .45));                               // más oscura hacia el borde (profundidad)
      col = h > .985 ? '#E3F4FF' : (h > .94 ? '#9ED3F3' : (h < .03 ? '#468CC6' : (ring > .72 ? '#79BCEA' : (hondo > .72 ? '#4C9AD2' : '#62AEE3'))));   // agua con brillitos chicos
      if(d > 12.5 && d < 14 && h > .55) col = '#EAF7FF';                                     // espuma donde cae el agua
    }
    pinta(ctx, col, ox + px, oy + py, 1, 1);
  }
};
PINTORES.ecuestre = (ctx, ox, oy, x, y) => {          // monumento ecuestre a Belgrano: caballo en dos patas sobre pedestal
  PINTORES.camino(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  pinta(ctx, '#9A988E', ox + 2, oy + 11, 12, 4); pinta(ctx, '#B9B7AB', ox + 2, oy + 11, 12, 1);          // base escalonada
  pinta(ctx, '#B9B7AB', ox + 3, oy + 8, 10, 4); pinta(ctx, '#7C7A70', ox + 3, oy + 11, 10, 1);
  pinta(ctx, '#3E3B33', ox + 5, oy + 9, 6, 2);                                                          // placa de bronce
  pinta(ctx, '#4A5A3E', ox + 4, oy + 5, 7, 3);                                                          // cuerpo del caballo
  pinta(ctx, '#4A5A3E', ox + 3, oy + 3, 2, 3); pinta(ctx, '#4A5A3E', ox + 2, oy + 2, 2, 2);             // pecho y cabeza
  pinta(ctx, '#4A5A3E', ox + 3, oy + 6, 1, 3); pinta(ctx, '#4A5A3E', ox + 5, oy + 7, 1, 2);             // patas
  pinta(ctx, '#4A5A3E', ox + 9, oy + 7, 1, 2); pinta(ctx, '#4A5A3E', ox + 11, oy + 7, 1, 2);
  pinta(ctx, '#4A5A3E', ox + 11, oy + 4, 2, 3);                                                         // cola
  pinta(ctx, '#2F3B27', ox + 7, oy + 1, 2, 4);                                                          // el prócer
  pinta(ctx, '#2F3B27', ox + 8, oy + 0, 2, 1); pinta(ctx, '#2F3B27', ox + 9, oy + 1, 3, 1);             // sombrero y brazo en alto
};
PINTORES.palmera = (ctx, ox, oy, x, y) => {           // palmera alta de la plaza
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.2)', ox + 3, oy + 13, 10, 3);
  pinta(ctx, '#8B6B47', ox + 7, oy + 6, 2, 9); pinta(ctx, '#6E5236', ox + 7, oy + 8, 2, 1); pinta(ctx, '#6E5236', ox + 7, oy + 11, 2, 1);
  pinta(ctx, '#2F8F46', ox + 1, oy + 3, 14, 2); pinta(ctx, '#2F8F46', ox + 3, oy + 1, 10, 2);
  pinta(ctx, '#3FAE5A', ox + 5, oy + 0, 6, 2); pinta(ctx, '#1F6B2B', ox + 1, oy + 5, 3, 2); pinta(ctx, '#1F6B2B', ox + 12, oy + 5, 3, 2);
  pinta(ctx, '#6E5236', ox + 7, oy + 5, 2, 2);
};
PINTORES.cedro = (ctx, ox, oy, x, y) => {             // cedro / araucaria: conífera alta y oscura
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 3, oy + 13, 11, 3);
  pinta(ctx, '#5B3A22', ox + 7, oy + 11, 2, 4);
  pinta(ctx, '#17502B', ox + 1, oy + 8, 14, 4); pinta(ctx, '#1D6636', ox + 3, oy + 4, 10, 4);
  pinta(ctx, '#17502B', ox + 5, oy + 1, 6, 3); pinta(ctx, '#2A8048', ox + 6, oy + 0, 4, 2);
  pinta(ctx, '#2A8048', ox + 3, oy + 8, 4, 1); pinta(ctx, '#2A8048', ox + 8, oy + 5, 3, 1);
};
PINTORES.farol = (ctx, ox, oy, x, y) => {             // farol de hierro (sobre pasto si está al costado del camino, sobre piedra si está en la plaza)
  const f = ADV_MAPS.overworld.rows, pasto = f[y][x - 1] === ',' || f[y][x + 1] === ',' || f[y - 1][x] === ',' || f[y + 1][x] === ',';
  if(pasto) PINTORES.pasto(ctx, ox, oy, x, y); else PINTORES.camino(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.2)', ox + 5, oy + 13, 7, 2);
  pinta(ctx, '#2F3239', ox + 7, oy + 4, 2, 11); pinta(ctx, '#2F3239', ox + 5, oy + 13, 6, 2);
  pinta(ctx, '#2F3239', ox + 5, oy + 2, 6, 2);
  pinta(ctx, '#FFE9A0', ox + 6, oy + 3, 4, 1); pinta(ctx, '#FFD25E', ox + 7, oy + 3, 2, 1);
  pinta(ctx, '#2F3239', ox + 7, oy + 0, 2, 2);
};
PINTORES.banco = (ctx, ox, oy, x, y) => {             // banco de plaza (listones de madera sobre patas de hierro)
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.2)', ox + 1, oy + 13, 14, 2);
  pinta(ctx, '#2F3239', ox + 2, oy + 10, 1, 4); pinta(ctx, '#2F3239', ox + 13, oy + 10, 1, 4);
  pinta(ctx, '#A87445', ox + 1, oy + 8, 14, 2); pinta(ctx, '#C58F58', ox + 1, oy + 8, 14, 1);
  pinta(ctx, '#A87445', ox + 1, oy + 5, 14, 2); pinta(ctx, '#8A5C34', ox + 1, oy + 6, 14, 1);
};
PINTORES.gobiernoAla = (ctx, ox, oy) => {             // ala de la Casa de Gobierno: pared crema, mansarda gris y ventanas
  PINTORES.camino(ctx, ox, oy, ox >> 4, oy >> 4);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 0, oy + 14, 16, 2);
  pinta(ctx, '#E9D6B4', ox + 0, oy + 7, 16, 7); pinta(ctx, '#CDB78F', ox + 0, oy + 12, 16, 2);
  pinta(ctx, '#6D7885', ox + 0, oy + 3, 16, 4); pinta(ctx, '#8794A3', ox + 0, oy + 3, 16, 1);
  pinta(ctx, '#7FA8D8', ox + 3, oy + 4, 2, 2); pinta(ctx, '#7FA8D8', ox + 11, oy + 4, 2, 2);      // lucarnas
  pinta(ctx, '#7FA8D8', ox + 2, oy + 8, 3, 4); pinta(ctx, '#7FA8D8', ox + 11, oy + 8, 3, 4);      // ventanas
  pinta(ctx, '#B79F78', ox + 7, oy + 8, 2, 5);
};
PINTORES.cabildoArcos = (ctx, ox, oy) => {            // galería de arcos del Cabildo
  PINTORES.camino(ctx, ox, oy, ox >> 4, oy >> 4);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 0, oy + 14, 16, 2);
  pinta(ctx, '#F4F1E8', ox + 0, oy + 7, 16, 7); pinta(ctx, '#D9D3C2', ox + 0, oy + 12, 16, 2);
  for(let i = 0; i < 3; i++){ pinta(ctx, '#5A4A3A', ox + 1 + i * 5, oy + 9, 3, 5); pinta(ctx, '#5A4A3A', ox + 2 + i * 5, oy + 8, 1, 1); }
  pinta(ctx, '#B5412F', ox + 0, oy + 5, 16, 2);
};
PINTORES.catedralNave = (ctx, ox, oy) => {            // nave lateral de la Catedral
  PINTORES.camino(ctx, ox, oy, ox >> 4, oy >> 4);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 0, oy + 14, 16, 2);
  pinta(ctx, '#EFE2B8', ox + 0, oy + 5, 16, 9); pinta(ctx, '#D3C28F', ox + 0, oy + 12, 16, 2);
  pinta(ctx, '#B5412F', ox + 0, oy + 3, 16, 2);
  pinta(ctx, '#7FA8D8', ox + 3, oy + 7, 3, 4); pinta(ctx, '#7FA8D8', ox + 10, oy + 7, 3, 4);
  pinta(ctx, '#C9A24A', ox + 7, oy + 8, 2, 1);
};
/* ---------- Purmamarca y el Tren Solar de la Quebrada ---------- */
PINTORES.via = (ctx, ox, oy, x, y) => {               // vía de trocha angosta sobre balasto (este-oeste)
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, '#B9A98A', ox, oy + 2, 16, 12); pinta(ctx, '#9C8D70', ox, oy + 2, 16, 1); pinta(ctx, '#9C8D70', ox, oy + 13, 16, 1);
  for(let i = 1; i < 16; i += 4) pinta(ctx, '#6B4A2B', ox + i, oy + 3, 2, 10);              // durmientes
  pinta(ctx, '#7D838C', ox, oy + 5, 16, 1); pinta(ctx, '#7D838C', ox, oy + 10, 16, 1);       // rieles
  pinta(ctx, '#C9CED6', ox, oy + 5, 16, 1); pinta(ctx, '#C9CED6', ox, oy + 10, 16, 1);
};
PINTORES.viaNS = (ctx, ox, oy, x, y) => {             // vía norte-sur (la grilla 3x3 del mundo v7 la usa para bajar de una celda a otra)
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, '#B9A98A', ox + 2, oy, 12, 16); pinta(ctx, '#9C8D70', ox + 2, oy, 1, 16); pinta(ctx, '#9C8D70', ox + 13, oy, 1, 16);
  for(let i = 1; i < 16; i += 4) pinta(ctx, '#6B4A2B', ox + 3, oy + i, 10, 2);
  pinta(ctx, '#C9CED6', ox + 5, oy, 1, 16); pinta(ctx, '#C9CED6', ox + 10, oy, 1, 16);
};
PINTORES.viaCruce = (ctx, ox, oy, x, y) => {          // giro o cruce de vías
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, '#B9A98A', ox + 2, oy + 2, 12, 12);
  for(let i = 3; i < 14; i += 4) pinta(ctx, '#6B4A2B', ox + i, oy + 3, 2, 10);
  pinta(ctx, '#C9CED6', ox, oy + 5, 16, 1); pinta(ctx, '#C9CED6', ox, oy + 10, 16, 1);
  pinta(ctx, '#C9CED6', ox + 5, oy, 1, 16); pinta(ctx, '#C9CED6', ox + 10, oy, 1, 16);
};
PINTORES.estacionSolar = (ctx, ox, oy, x, y) => {      // estación con techo de paneles solares
  PINTORES.camino(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  pinta(ctx, '#F2EBDD', ox + 2, oy + 7, 12, 7); pinta(ctx, '#D9CFBA', ox + 2, oy + 12, 12, 2);
  pinta(ctx, '#5B3A22', ox + 6, oy + 9, 3, 5);                                              // puerta
  pinta(ctx, '#7FA8D8', ox + 3, oy + 8, 2, 3); pinta(ctx, '#7FA8D8', ox + 11, oy + 8, 2, 3);
  pinta(ctx, '#1F3A5F', ox + 0, oy + 3, 16, 5);                                              // techo de paneles solares
  for(let i = 0; i < 16; i += 4) pinta(ctx, '#3B66A1', ox + i, oy + 3, 3, 2);
  for(let i = 0; i < 16; i += 4) pinta(ctx, '#2A528C', ox + i, oy + 5, 3, 2);
  pinta(ctx, '#F4C430', ox + 3, oy + 1, 10, 2);                                              // cartel amarillo
};
PINTORES.casaAdobe = (ctx, ox, oy, x, y) => {          // casa de adobe: pared de barro, techo plano, cardón en la puerta
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  const t = ruido(x, y, 215);
  pinta(ctx, t > .5 ? '#C8946A' : '#BE8A5E', ox + 1, oy + 5, 14, 9); pinta(ctx, '#A87448', ox + 1, oy + 12, 14, 2);
  pinta(ctx, '#8A5C34', ox + 0, oy + 4, 16, 2); pinta(ctx, '#6E4524', ox + 2, oy + 3, 2, 1); pinta(ctx, '#6E4524', ox + 7, oy + 3, 2, 1); pinta(ctx, '#6E4524', ox + 12, oy + 3, 2, 1);   // vigas del techo
  pinta(ctx, '#4A3320', ox + (t > .5 ? 3 : 10), oy + 8, 3, 6);                              // puerta
  pinta(ctx, '#7FA8D8', ox + (t > .5 ? 9 : 3), oy + 8, 3, 3);
};
PINTORES.puestoArtesanias = (ctx, ox, oy, x, y) => {   // puesto del mercado: toldo a rayas y mantas tejidas
  PINTORES.camino(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.2)', ox + 1, oy + 14, 15, 2);
  const cols = ['#D9453B', '#F4C430', '#2F7FC1', '#3FA55B'], a = Math.floor(ruido(x, y, 220) * 4);
  for(let i = 0; i < 7; i++) pinta(ctx, cols[(i + a) % 4], ox + 1 + i * 2, oy + 3, 2, 4);   // toldo a rayas
  pinta(ctx, '#7A5A38', ox + 2, oy + 7, 1, 7); pinta(ctx, '#7A5A38', ox + 13, oy + 7, 1, 7);
  pinta(ctx, '#A87445', ox + 2, oy + 10, 12, 3);
  for(let i = 0; i < 4; i++) pinta(ctx, cols[(i + a + 1) % 4], ox + 3 + i * 3, oy + 8, 2, 2);   // mantas y ponchos
};

/* Tren Solar (v7, grilla 3x3): recorre TODAS las regiones por un trazado de puntos (TREN_DATOS, lo escribe genmundo7.py).
   Ciclo de paradas: Capital > Yungas > Humahuaca > La Quiaca > Puna > Quebrada > Capital > Alola, y vuelve. Es el mismo para
   todos (depende sólo de la hora). */
const TREN_DATOS = {"paradas": [{"n": "San Salvador", "x": 84, "y": 163, "baja": [84, 162]}, {"n": "Volcán", "x": 138, "y": 163, "baja": [138, 162]}, {"n": "Humahuaca", "x": 134, "y": 43, "baja": [134, 42]}, {"n": "La Quiaca", "x": 82, "y": 43, "baja": [82, 42]}, {"n": "Abra Pampa", "x": 28, "y": 43, "baja": [28, 42]}, {"n": "Purmamarca", "x": 26, "y": 163, "baja": [26, 162]}, {"n": "San Pedro de Jujuy", "x": 79, "y": 252, "baja": [78, 252]}], "ciclo": [0, 1, 2, 3, 4, 5, 0, 6], "tramos": [[[84, 163], [138, 163]], [[138, 163], [122, 163], [122, 123], [135, 123], [135, 112], [133, 112], [133, 43], [134, 43]], [[134, 43], [82, 43]], [[82, 43], [28, 43]], [[28, 43], [32, 43], [32, 118], [28, 118], [28, 131], [13, 131], [13, 163], [26, 163]], [[26, 163], [84, 163]], [[84, 163], [100, 163], [100, 237], [79, 237], [79, 252]], [[79, 252], [79, 237], [100, 237], [100, 163], [84, 163]]]};
const TREN_V = 4, TREN_PARADA = 8000;                   // casilleros/seg y ms parado
const TREN_TRAMOS = (() => {
  const T = TREN_DATOS, n = T.ciclo.length, tramos = [];
  for(let i = 0; i < n; i++){
    const pts = T.tramos[i], segs = []; let largo = 0;
    for(let k = 0; k < pts.length - 1; k++){ const l = Math.abs(pts[k + 1][0] - pts[k][0]) + Math.abs(pts[k + 1][1] - pts[k][1]); if(l > 0){ segs.push({a: pts[k], b: pts[k + 1], l, desde: largo}); largo += l; } }
    tramos.push({de: T.ciclo[i], a: T.ciclo[(i + 1) % n], pts, segs, largo, ms: largo / TREN_V * 1000});
  }
  return tramos;
})();
const TREN_CICLO = TREN_TRAMOS.reduce((s, t) => s + t.ms + TREN_PARADA, 0);
const TREN_NOMBRES = TREN_DATOS.paradas.map(p => p.n);
function trenRumbo(tr){ const s = tr.segs[0]; return s ? [Math.sign(s.b[0] - s.a[0]), Math.sign(s.b[1] - s.a[1])] : [1, 0]; }
function trenEstado(ahora){                             // {x, y, hx, hy, parado, est, sig}: x/y en casilleros, (hx,hy) = rumbo
  let t = ahora % TREN_CICLO;
  for(const tr of TREN_TRAMOS){
    const p0 = TREN_DATOS.paradas[tr.de];
    if(t < TREN_PARADA){ const r = trenRumbo(tr); return {x: p0.x, y: p0.y, hx: r[0], hy: r[1], parado: true, est: tr.de, sig: tr.a}; }
    t -= TREN_PARADA;
    if(t < tr.ms){
      const d = t / tr.ms * tr.largo;
      const s = tr.segs.find(sg => d <= sg.desde + sg.l) || tr.segs[tr.segs.length - 1];
      const f = (d - s.desde) / s.l;
      return {x: s.a[0] + (s.b[0] - s.a[0]) * f, y: s.a[1] + (s.b[1] - s.a[1]) * f, hx: Math.sign(s.b[0] - s.a[0]), hy: Math.sign(s.b[1] - s.a[1]), parado: false, est: -1, sig: tr.a};
    }
    t -= tr.ms;
  }
  const p = TREN_DATOS.paradas[TREN_DATOS.ciclo[0]];
  return {x: p.x, y: p.y, hx: 1, hy: 0, parado: true, est: TREN_DATOS.ciclo[0], sig: TREN_DATOS.ciclo[1]};
}
const TREN_ESCALA = 1.5, TREN_ANCHO = 2.1;
function dibujarTren(ctx, camX, camY, vw, vh){          // visto desde arriba, con la librea real: crema, franja naranja con montañas blancas
  const e = trenEstado(Date.now());
  const px = Math.round(e.x * ADV_PX + 8 - camX), py = Math.round(e.y * ADV_PX + 8 - camY);
  if(py < -20 || py > vh + 20 || px < -60 || px > vw + 60) return;
  ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(-e.hx, e.hy)); ctx.scale(TREN_ANCHO, TREN_ESCALA);   // se arma parado, se gira hacia el este; más ancho (2,8 m reales frente a un personaje de 1,7 m)
  const cx = 0, cy = 0;
  const L = 64, top = cy - L / 2, naranja = '#E8631F', crema = '#F1EADB';
  pinta(ctx, 'rgba(0,0,0,.28)', cx - 5, top + 3, 12, L);
  pinta(ctx, naranja, cx - 6, top + 2, 12, L - 4);                                     // flancos naranjas
  for(let i = 4; i < L - 4; i += 6){                                                   // montañitas blancas de la librea
    pinta(ctx, '#FFFFFF', cx - 6, top + i, 1, 2); pinta(ctx, '#FFFFFF', cx + 5, top + i, 1, 2);
    pinta(ctx, '#FFFFFF', cx - 6, top + i + 2, 2, 1); pinta(ctx, '#FFFFFF', cx + 4, top + i + 2, 2, 1);
  }
  pinta(ctx, crema, cx - 4, top + 2, 8, L - 4);                                         // techo crema
  pinta(ctx, '#DDD5C2', cx - 1, top + 6, 2, L - 12);                                    // lomo del techo
  for(const k of [0, 1]){ const y0 = top + 14 + k * (L / 2 - 4); pinta(ctx, '#243A5C', cx - 3, y0, 6, L / 2 - 12); pinta(ctx, '#3F63A0', cx - 3, y0, 1, L / 2 - 12); pinta(ctx, '#3F63A0', cx + 2, y0, 1, L / 2 - 12); }   // paneles solares del techo
  for(let i = 0; i < 2; i++){                                                           // rejillas de ventilación
    const y0 = top + 10 + i * (L / 2 - 4);
    for(let k = 0; k < 4; k++) pinta(ctx, '#B9B2A1', cx - 3, y0 + k * 2, 6, 1);
  }
  pinta(ctx, '#2A2E36', cx - 5, top + L / 2 - 1, 10, 2);                                // fuelle entre los dos coches
  pinta(ctx, naranja, cx - 6, top + L / 2 - 1, 1, 2); pinta(ctx, naranja, cx + 5, top + L / 2 - 1, 1, 2);
  for(const lado of [0, 1]){                                                            // las dos cabinas (el tren anda para los dos lados)
    const adelante = lado === 1;
    const y0 = lado === 0 ? top : top + L - 12, signo = lado === 0 ? 1 : -1;
    const base = lado === 0 ? top : top + L;                                            // punta
    pinta(ctx, '#14161B', cx - 5, lado === 0 ? top : top + L - 6, 10, 6);               // frente negro
    pinta(ctx, '#1B2430', cx - 4, lado === 0 ? top + 6 : top + L - 12, 8, 6);           // parabrisas grande
    pinta(ctx, '#3C4A5E', cx - 3, lado === 0 ? top + 7 : top + L - 11, 3, 1);
    pinta(ctx, '#FF5A3C', cx - 2, lado === 0 ? top + 12 : top + L - 13, 4, 1);          // cartel de destino
    for(let k = 0; k < 6; k++) pinta(ctx, k % 2 ? '#14161B' : naranja, cx - 6 + k * 2, lado === 0 ? top - 1 : top + L, 2, 1);   // paragolpes rayado
    pinta(ctx, adelante ? '#FFF6C2' : '#E53935', cx - 5, lado === 0 ? top + 1 : top + L - 3, 2, 2);
    pinta(ctx, adelante ? '#FFF6C2' : '#E53935', cx + 3, lado === 0 ? top + 1 : top + L - 3, 2, 2);
    pinta(ctx, adelante ? '#FFFFFF' : '#BFD2F2', cx - 1, lado === 0 ? top + 1 : top + L - 3, 2, 2);
  }
  ctx.restore();
};
/* ---------- Algarrobos de Purmamarca ----------
   ALGARROBOS = [centro x, centro y, media anchura de la reja en casilleros] (igual que genmundo4.py). El Algarrobo
   Histórico se dibuja pixel a pixel sobre sus casilleros 'A': copa irregular, ramas retorcidas, tronco grueso y la reja. */
const ALGARROBOS = [[30.0, 170.0, 2]];
PINTORES.algarrobo = (ctx, ox, oy, x, y) => {           // algarrobo común de la plaza: copa ancha y verde grisácea
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.2)', ox + 2, oy + 12, 13, 4);
  pinta(ctx, '#5B3F26', ox + 7, oy + 8, 2, 7); pinta(ctx, '#3E2A18', ox + 8, oy + 9, 1, 6);
  pinta(ctx, '#3F6B3A', ox + 1, oy + 3, 14, 7); pinta(ctx, '#4F8144', ox + 3, oy + 1, 10, 5);
  pinta(ctx, '#2F5230', ox + 2, oy + 7, 12, 3); pinta(ctx, '#6A9A58', ox + 5, oy + 2, 3, 1); pinta(ctx, '#6A9A58', ox + 10, oy + 5, 3, 1);
  pinta(ctx, '#6B4A2B', ox + 4, oy + 5, 1, 2); pinta(ctx, '#6B4A2B', ox + 11, oy + 4, 1, 3);
};
PINTORES.algarroboHistorico = (ctx, ox, oy, x, y) => {
  PINTORES.pasto(ctx, ox, oy, x, y);                                                     // jardín cercado: pasto y tierra
  const A = ALGARROBOS.reduce((m, c) => Math.hypot(x + .5 - c[0], y + .5 - c[1]) < Math.hypot(x + .5 - m[0], y + .5 - m[1]) ? c : m);
  const cxp = A[0] * 16, cyp = A[1] * 16, H = A[2] * 16, Rc = H * .9;
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  for(let py = 0; py < 16; py++) for(let px = 0; px < 16; px++){
    const wx = x * 16 + px, wy = y * 16 + py, dx = wx + .5 - cxp, dy = wy + .5 - cyp, d = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx), borde = Rc * (.8 + .2 * Math.sin(ang * 4 + 1.3) + .1 * Math.sin(ang * 9));
    const h = hash(wx, wy);
    let col = null;
    if(Math.max(Math.abs(dx), Math.abs(dy)) > H - 1.2){                                 // reja de hierro forjado negra
      col = ((wx + wy) % 4 === 0) ? '#5A5F6B' : '#1E2026';
    } else if(d < 6.5 + 1.5 * Math.sin(ang * 3)){ col = d < 3.5 ? '#3E2A18' : (h > .5 ? '#6B4A2B' : '#523820'); }   // tronco ancho y retorcido
    else if(d < borde){
      const giro = Math.sin(ang * 6 + d * .085 + Math.sin(ang * 2) * 2);                // ramas que se enroscan al salir del tronco
      if(giro > .8 && d < borde * .95) col = giro > .93 ? '#6B4A2B' : '#523820';
      else if(h < .62) col = h < .12 ? '#2A4A2B' : (h < .36 ? '#3F6B3A' : (h < .55 ? '#4F8144' : '#6A9A58'));   // hojas
    }
    if(!col && d < borde + 3 && d >= borde * .55 && Math.max(Math.abs(dx), Math.abs(dy)) <= H - 3.2) col = 'rgba(0,0,0,.18)';   // sombra de la copa
    if(col) pinta(ctx, col, ox + px, oy + py, 1, 1);
  }
};
/* ---- Viajar en el Tren Solar ----
   Con el tren parado en una estación y el jugador cerca de la vía aparece el botón "Subir". Arriba, el personaje va
   pegado al tren (la cámara lo sigue) y cruza las regiones solo; en cada parada aparece "Bajar". No cuenta como
   caminata (no suma pasos ni dispara encuentros) y el servidor no interviene: la posición sólo la ven los demás. */
let advTrenAbordo = false;
function trenSiguiente(e){ return TREN_NOMBRES[e.sig]; }           // nombre de la próxima estación
function trenEstacionActual(e){ return e.parado ? e.est : -1; }
function trenCerradoPorEvento(){ const ev = eventoActivo(); return !!(ev && ev.mapaCerradoRegiones); }
function trenBoton(){
  let b = document.getElementById('advTrenBtn');
  if(!b){
    b = document.createElement('button'); b.id = 'advTrenBtn'; b.hidden = true;
    b.style.cssText = 'position:absolute;left:50%;bottom:215px;transform:translateX(-50%);z-index:6;min-height:48px;padding:10px 20px;border-radius:14px;border:2px solid #FFD25E;background:rgba(232,99,31,.94);color:#fff;font-family:"Baloo 2",sans-serif;font-weight:800;font-size:16px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4);';
    b.addEventListener('click', ev => { ev.stopPropagation(); trenAccion(); });
    b.addEventListener('pointerdown', ev => ev.stopPropagation());
    document.getElementById('advOverlay').appendChild(b);
  }
  return b;
}
function trenAccion(){
  const e = trenEstado(Date.now());
  if(advTrenAbordo){
    if(!e.parado) return;
    advTrenAbordo = false;
    const baja = TREN_DATOS.paradas[e.est].baja;
    advPonerEn(baja[0], baja[1]);                         // baja al camino que corre al lado de la vía
    advDir = 'abajo'; advPaso = 0; advEje = {x: 0, y: 0};
    advMensaje('🚉 Bajaste en la estación <b>' + TREN_NOMBRES[trenEstacionActual(e)] + '</b>');
    return;
  }
  if(!trenPuedeSubir(e)) return;
  if(trenCerradoPorEvento()){ advMensaje('🚆 El Tren Solar no sale mientras dura el evento.'); return; }
  advTrenAbordo = true; advEje = {x: 0, y: 0};
  advMensaje('🚆 ¡Subiste al <b>Tren Solar</b>! Próxima parada: <b>' + trenSiguiente(e) + '</b>');
}
function trenPuedeSubir(e){
  return advMapa === 'overworld' && e.parado && Math.abs((advPx + 8) / ADV_PX - 0.5 - e.x) <= 3.4 && Math.abs(advY - e.y) <= 1.5;
}
/* Entran 8 a la vez: 4 a lo largo del tren y 2 a lo ancho. Cada uno ocupa un lugar fijo según su nombre, así todos
   se ven repartidos en el tren y no apilados en el mismo punto. */
let trenPlazaN = null;
function trenPlaza(){
  if(trenPlazaN === null){
    let h = 0; try{ const n = localStorage.getItem(NAME_KEY) || ''; for(let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0; }catch(e){}
    trenPlazaN = h % 8;
  }
  return {dx: ((trenPlazaN % 4) - 1.5) * 14, dy: (trenPlazaN >> 2) ? 4 : -4};
}
function trenActualizar(){                              // se llama en cada cuadro: mueve al viajero y muestra el botón que toque
  const b = trenBoton();
  if(advMapa !== 'overworld'){ advTrenAbordo = false; b.hidden = true; return; }
  const e = trenEstado(Date.now());
  if(advTrenAbordo){
    const pl = trenPlaza();
    const along = pl.dx, across = pl.dy;                  // el lugar en el tren se reparte a lo largo y a lo ancho según el rumbo
    advPx = e.x * ADV_PX + along * e.hx - across * e.hy; advPy = e.y * ADV_PX - 3 + along * e.hy + across * e.hx;
    advX = Math.floor((advPx + 8) / ADV_PX); advY = Math.round(e.y);
    advDir = e.hx > 0 ? 'der' : e.hx < 0 ? 'izq' : e.hy < 0 ? 'arriba' : 'abajo'; advPaso = 0;
    advRegion = regionDe(advX, advY);
    if(advRegion !== advRegionAnterior){ advRegionAnterior = advRegion; advCartelRegion(advRegion); }
    b.hidden = false;
    b.textContent = e.parado ? '🚉 Bajar en ' + TREN_NOMBRES[trenEstacionActual(e)] : '🚆 Viajando a ' + trenSiguiente(e) + '…';
    b.style.opacity = e.parado ? '1' : '.75';
  } else if(trenPuedeSubir(e)){
    b.hidden = false; b.style.opacity = '1';
    b.textContent = '🚆 Subir al Tren Solar (' + TREN_NOMBRES[trenEstacionActual(e)] + ')';
  } else b.hidden = true;
}
/* ---------- Diques de El Carmen (sacado de las fotos de Zeta) ---------- */
PINTORES.pasarela = (ctx, ox, oy, x, y) => {          // pasarela de hierro blanca, ancha (3 casilleros): baranda sólo en los bordes
  PINTORES.agua(ctx, ox, oy, x, y);
  const arriba = 'wU'.includes(charEn(x, y - 1)), abajo = 'wU'.includes(charEn(x, y + 1));
  const y0 = arriba ? 0 : 3, y1 = abajo ? 16 : 13;
  pinta(ctx, 'rgba(0,0,0,.18)', ox, oy + y1 - 1, 16, 2);
  pinta(ctx, '#C4B05A', ox, oy + y0, 16, y1 - y0);                                           // tablones amarillentos
  for(let i = 0; i < 16; i += 4) pinta(ctx, '#8C7A3A', ox + i, oy + y0, 1, y1 - y0);
  pinta(ctx, '#B09C4C', ox, oy + (y0 + y1) / 2 | 0, 16, 1);
  if(!arriba){ pinta(ctx, '#F2F2EE', ox, oy + 2, 16, 2); for(let i = 0; i < 16; i += 4) pinta(ctx, '#C9CCD2', ox + i, oy + 2, 1, 2); }      // barandas blancas
  if(!abajo){ pinta(ctx, '#F2F2EE', ox, oy + 12, 16, 2); for(let i = 0; i < 16; i += 4) pinta(ctx, '#C9CCD2', ox + i, oy + 12, 1, 2); }
};
PINTORES.torreToma = (ctx, ox, oy, x, y) => {         // torre de toma de piedra con arcos y volantes amarillos
  PINTORES.agua(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.25)', ox + 2, oy + 13, 14, 3);
  pinta(ctx, '#B7AE96', ox + 1, oy + 4, 14, 10); pinta(ctx, '#8E866F', ox + 1, oy + 11, 14, 3);   // base de piedra
  pinta(ctx, '#D8D1BC', ox + 1, oy + 1, 14, 4); pinta(ctx, '#A39B84', ox + 1, oy + 4, 14, 1);     // cornisa
  pinta(ctx, '#2A2E33', ox + 3, oy + 6, 3, 6); pinta(ctx, '#2A2E33', ox + 10, oy + 6, 3, 6);      // arcos oscuros
  pinta(ctx, '#2A2E33', ox + 4, oy + 5, 1, 1); pinta(ctx, '#2A2E33', ox + 11, oy + 5, 1, 1);
  pinta(ctx, '#E5B93E', ox + 4, oy + 8, 1, 4); pinta(ctx, '#E5B93E', ox + 3, oy + 9, 3, 1);        // volantes de las compuertas
  pinta(ctx, '#E5B93E', ox + 11, oy + 8, 1, 4); pinta(ctx, '#E5B93E', ox + 10, oy + 9, 3, 1);
};
PINTORES.usina = (ctx, ox, oy, x, y) => {             // Usina Eléctrica La Ciénaga: edificio de piedra con techo gris y chimenea
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  pinta(ctx, '#CFC8B4', ox + 1, oy + 7, 14, 7); pinta(ctx, '#A8A18C', ox + 1, oy + 12, 14, 2);
  pinta(ctx, '#6D7885', ox + 0, oy + 4, 16, 4); pinta(ctx, '#8794A3', ox + 0, oy + 4, 16, 1);
  pinta(ctx, '#7FA8D8', ox + 3, oy + 9, 2, 3); pinta(ctx, '#7FA8D8', ox + 11, oy + 9, 2, 3);
  pinta(ctx, '#5B3A22', ox + 7, oy + 9, 2, 5);
  pinta(ctx, '#B5573A', ox + 12, oy + 0, 3, 5); pinta(ctx, '#2B2B2B', ox + 12, oy + 0, 3, 1);  // chimenea
  pinta(ctx, '#F4C430', ox + 4, oy + 5, 3, 2);                                                  // rayo de electricidad
};
PINTORES.panelSolar = (ctx, ox, oy, x, y) => {         // hilera de paneles solares sobre la estepa
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 12, 15, 3);
  pinta(ctx, '#7D838C', ox + 7, oy + 10, 2, 4);
  pinta(ctx, '#1F3A5F', ox + 1, oy + 2, 14, 9); pinta(ctx, '#2F5C9A', ox + 2, oy + 3, 12, 7);
  for(let i = 5; i < 14; i += 4) pinta(ctx, '#7FA8D8', ox + i, oy + 3, 1, 7);
  pinta(ctx, '#7FA8D8', ox + 2, oy + 6, 12, 1);
};
PINTORES.iglesia = (ctx, ox, oy, x, y) => {           // iglesia: adobe encalado (Quebrada) o blanca (Puna)
  PINTORES.camino(ctx, ox, oy, x, y);
  const blanca = climaDe(x, y) === 'puna';
  const pared = blanca ? '#F5F1E6' : '#E4D2AA', sombra = blanca ? '#D8D2C0' : '#C4AE80';
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  pinta(ctx, pared, ox + 2, oy + 6, 10, 8); pinta(ctx, sombra, ox + 2, oy + 12, 10, 2);
  pinta(ctx, '#8E6A47', ox + 1, oy + 5, 12, 2);        // techo de paja y barro
  pinta(ctx, pared, ox + 11, oy + 1, 4, 13);           // campanario
  pinta(ctx, sombra, ox + 14, oy + 1, 1, 13);
  pinta(ctx, '#3B2A1A', ox + 12, oy + 3, 2, 3);        // arco con campana
  pinta(ctx, '#E5B93E', ox + 12, oy + 4, 2, 1);
  pinta(ctx, '#8E6A47', ox + 11, oy + 0, 4, 1);
  pinta(ctx, '#5B3A22', ox + 5, oy + 9, 3, 5);         // puerta de cardón
  pinta(ctx, '#C9A24A', ox + 6, oy + 2, 1, 4); pinta(ctx, '#C9A24A', ox + 5, oy + 3, 3, 1);    // cruz
};
PINTORES.monumento = (ctx, ox, oy, x, y) => {         // Monumento a la Independencia: escalinata y figura de bronce
  PINTORES.camino(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  for(let i = 0; i < 4; i++) pinta(ctx, i % 2 ? '#A9A79B' : '#BEBCAF', ox + 1 + i, oy + 14 - i * 2, 14 - i * 2, 2);   // escalinata
  pinta(ctx, '#8E8C82', ox + 5, oy + 5, 6, 4); pinta(ctx, '#A9A79B', ox + 5, oy + 5, 6, 1);                           // pedestal
  pinta(ctx, '#4F7D5C', ox + 7, oy + 1, 2, 4);         // figura de bronce
  pinta(ctx, '#6FA37E', ox + 7, oy + 0, 2, 1);
  pinta(ctx, '#4F7D5C', ox + 9, oy + 1, 3, 1); pinta(ctx, '#4F7D5C', ox + 11, oy - 0, 1, 1);   // brazo en alto
};
PINTORES.ingenio = (ctx, ox, oy, x, y) => {          // Ingenio Ledesma: chimenea de ladrillo y galpón
  PINTORES.pasto(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.22)', ox + 1, oy + 14, 15, 2);
  pinta(ctx, '#9AA3AD', ox + 1, oy + 8, 10, 6); pinta(ctx, '#7B858F', ox + 1, oy + 8, 10, 1); pinta(ctx, '#7B858F', ox + 1, oy + 12, 10, 2);
  pinta(ctx, '#B5573A', ox + 11, oy + 2, 3, 12); pinta(ctx, '#8E3F29', ox + 13, oy + 2, 1, 12); pinta(ctx, '#2B2B2B', ox + 11, oy + 2, 3, 1);
  pinta(ctx, '#E8E8E8', ox + 10, oy + 0, 3, 1); pinta(ctx, '#D2D2D2', ox + 12, oy - 1, 3, 1);   // humo
  pinta(ctx, '#5E7A9C', ox + 3, oy + 10, 2, 2); pinta(ctx, '#5E7A9C', ox + 7, oy + 10, 2, 2);
};
PINTORES.llama = (ctx, ox, oy, x, y) => {             // llama, blanca, marrón o manchada
  PINTORES.pasto(ctx, ox, oy, x, y);
  const v = ruido(x, y, 180), cuerpo = v > .66 ? '#F2EBDD' : v > .33 ? '#B98B5E' : '#7A5638', sombra = tono(cuerpo, -.2);
  pinta(ctx, 'rgba(0,0,0,.2)', ox + 3, oy + 14, 11, 2);
  pinta(ctx, cuerpo, ox + 4, oy + 7, 9, 5); pinta(ctx, sombra, ox + 4, oy + 11, 9, 1);
  pinta(ctx, cuerpo, ox + 3, oy + 2, 2, 7);            // cuello largo
  pinta(ctx, cuerpo, ox + 2, oy + 1, 3, 2);            // cabeza
  pinta(ctx, '#3A2A1E', ox + 2, oy + 1, 1, 1);
  pinta(ctx, cuerpo, ox + 4, oy + 0, 1, 2);            // orejas
  [5, 7, 10, 12].forEach(dx => pinta(ctx, sombra, ox + dx, oy + 12, 1, 3));   // patas
  if(v > .33 && v < .5) pinta(ctx, '#F2EBDD', ox + 7, oy + 8, 3, 2);
  pinta(ctx, '#D84C4C', ox + 5, oy + 7, 1, 2);         // arete de lana colorida
};
PINTORES.flamenco = (ctx, ox, oy, x, y) => {          // flamenco rosado en la orilla
  PINTORES.arena(ctx, ox, oy, x, y);
  pinta(ctx, 'rgba(0,0,0,.15)', ox + 4, oy + 14, 8, 1);
  pinta(ctx, '#F28BA8', ox + 5, oy + 6, 6, 4); pinta(ctx, '#E0627F', ox + 5, oy + 9, 6, 1);
  pinta(ctx, '#F28BA8', ox + 4, oy + 2, 2, 5);         // cuello en S
  pinta(ctx, '#F28BA8', ox + 4, oy + 1, 3, 1);
  pinta(ctx, '#2B2B2B', ox + 6, oy + 1, 2, 1);         // pico
  pinta(ctx, '#E05A7A', ox + 7, oy + 10, 1, 5);        // patas
  if(ruido(x, y, 181) > .5) pinta(ctx, '#E05A7A', ox + 9, oy + 10, 1, 3);
};

/* Plataforma del altar: un círculo grande de piedra/cemento centrado en el
   tile del altar, que se mete adentro de los casilleros vecinos -así se ve
   como una losa ceremonial de verdad y no un cuadradito de 16px-. Gris de
   cemento a propósito (no el morado místico de antes): así no le compite el
   color a NINGÚN legendario, sea del tono que sea. Se pinta en una pasada
   aparte después de todos los tiles (ver advFondo) para que los vecinos no
   la tapen. */
/* Los grises son los MISMOS de la montaña del mapa (PINTORES.montana), no
   una paleta nueva: así el altar se lee como piedra de este mundo y no como
   un parche pegado encima. */
const PIEDRA_ALTAR = {
  base:   '#8E8C82',
  claro:  '#A9A79B',
  oscuro: '#6E6C64',
  borde:  '#4C4A44',
  junta:  '#7C7A72',
  canto:  '#5C5A54'
};

const ALTAR_LADO = 44;                      // losa cuadrada de 44x44 (casi 3 tiles)

/* Dibuja la losa en coordenadas propias (0,0 = esquina de la losa). */
function dibujarLosaAltar(ctx){
  const P = PIEDRA_ALTAR, lado = ALTAR_LADO;
  pinta(ctx, P.borde, 0, 0, lado, lado);
  pinta(ctx, P.base,  1, 1, lado - 2, lado - 2);

  // baldosas: juntas cada 11px, igual criterio que el camino de piedra
  for(let i = 11; i < lado - 1; i += 11){
    pinta(ctx, P.junta, i, 1, 1, lado - 2);
    pinta(ctx, P.junta, 1, i, lado - 2, 1);
  }
  // manchas de desgaste, mismo truco de ruido que el resto de los pintores
  for(let i = 0; i < 22; i++){
    const rx = 2 + Math.floor(ruido(i, 0, 91 + i) * (lado - 6));
    const ry = 2 + Math.floor(ruido(0, i, 130 + i) * (lado - 6));
    pinta(ctx, i % 2 ? P.claro : P.oscuro, rx, ry, 2, 1);
  }
  // canto iluminado arriba y sombreado abajo (luz desde arriba a la izquierda)
  pinta(ctx, P.claro,  1, 1, lado - 2, 1);
  pinta(ctx, P.oscuro, 1, lado - 2, lado - 2, 1);

  // una columna en cada esquina
  const dentro = 4, ancho = 6, alto = 14;
  [[dentro, dentro],
   [lado - dentro - ancho, dentro],
   [dentro, lado - dentro - alto],
   [lado - dentro - ancho, lado - dentro - alto]]
    .forEach(([px, py]) => dibujarColumnaAltar(ctx, px, py));

  // pedestal central: es donde se para el legendario
  const c = lado / 2;
  pinta(ctx, P.borde,  c - 8, c - 6, 16, 13);
  pinta(ctx, P.oscuro, c - 7, c - 5, 14, 11);
  pinta(ctx, P.claro,  c - 6, c - 4, 12, 2);
  pinta(ctx, P.base,   c - 6, c - 2, 12, 7);
}

/* Se arma en un canvas propio (coordenadas locales, más fácil de leer) y se
   pega entero sobre el fondo del mundo.
   ⚠️ Se probó recortarla contra el agua para que no se meta en el lago del
   altar de la Cima de la Sierra, pero ahí la losa queda cortada al medio y
   pierde dos de las cuatro columnas: se ve rota, no prolija. Entre eso y que
   el borde de piedra pise un poco la orilla -que lee como un muelle-, se
   eligió lo segundo: el altar es igual de cuadrado y simétrico en los 6. */
function dibujarPlataformaAltar(ctx, ox, oy){
  const lado = ALTAR_LADO;
  const losa = document.createElement('canvas');
  losa.width = losa.height = lado;
  dibujarLosaAltar(losa.getContext('2d'));
  ctx.drawImage(losa, ox + 8 - lado / 2, oy + 8 - lado / 2);
}

/* Columna de 6x14: base, fuste con cara iluminada y canto oscuro, capitel y
   sombra sobre la losa. Mismo lenguaje que el torii y los árboles del mapa,
   que también se dibujan como elementos verticales con sombra al pie. */
function dibujarColumnaAltar(ctx, x, y){
  const P = PIEDRA_ALTAR;
  pinta(ctx, 'rgba(0,0,0,.25)', x + 1, y + 13, 8, 2);   // sombra al pie
  pinta(ctx, P.oscuro, x - 1, y,      8, 3);            // capitel
  pinta(ctx, P.claro,  x - 1, y,      8, 1);
  pinta(ctx, P.base,   x,     y + 3,  6, 9);            // fuste
  pinta(ctx, P.claro,  x,     y + 3,  2, 9);            // cara iluminada
  pinta(ctx, P.canto,  x + 5, y + 3,  1, 9);            // canto sombreado
  pinta(ctx, P.oscuro, x - 1, y + 11, 8, 3);            // base
  pinta(ctx, P.borde,  x - 1, y + 13, 8, 1);
}

/* Contorno oscuro genérico: los sprites de Pokémon (entrenador y overworld)
   siempre llevan un borde de 1px separándolos del fondo -si no, un sprite
   chico se funde con el pasto-. Se agrega por post-proceso leyendo el alpha
   del canvas ya dibujado, así no hay que tocar el diseño pixel por pixel.
   Requiere que el canvas NO esté "tainted": las imágenes cross-origin deben
   cargarse con crossOrigin='anonymous' (jsdelivr manda Access-Control-Allow-
   Origin: *, así que funciona). */
function agregarBordeCanvas(origen, colorBorde){
  const w = origen.width, h = origen.height;
  const octx0 = origen.getContext('2d');
  let data;
  try{ data = octx0.getImageData(0, 0, w, h).data; }
  catch(e){ return origen; }   // canvas tainted (CORS): se muestra sin contorno
  const out = document.createElement('canvas');
  out.width = w + 2; out.height = h + 2;
  const octx = out.getContext('2d');
  const opaco = (x, y) => {
    if(x < 0 || y < 0 || x >= w || y >= h) return false;
    return data[(y * w + x) * 4 + 3] > 10;
  };
  for(let y = 0; y < h; y++){
    for(let x = 0; x < w; x++){
      if(opaco(x, y)) continue;
      /* Un borde de verdad tiene 1 o 2 vecinos opacos (un canto o una
         esquina). En un hueco angosto -las piernas separadas al caminar,
         por ejemplo- el pixel transparente queda rodeado por 3 o 4 lados:
         si a ESE también se le pinta el borde, el hueco entero (2-4px)
         termina pintado del color del borde y las dos piernas se ven
         fundidas en una sola mancha negra. Con 3+ vecinos opacos se deja
         el hueco transparente en vez de taparlo. */
      const vecinosOpacos = (opaco(x - 1, y) ? 1 : 0) + (opaco(x + 1, y) ? 1 : 0) +
                             (opaco(x, y - 1) ? 1 : 0) + (opaco(x, y + 1) ? 1 : 0);
      if(vecinosOpacos === 1 || vecinosOpacos === 2){
        pinta(octx, colorBorde, x + 1, y + 1);
      }
    }
  }
  octx.drawImage(origen, 1, 1);
  return out;
}

/* Sprite del entrenador: hoja real de Red (4 direcciones x 4 cuadros de
   caminata) que pasó Zeta, recortada a una grilla prolija de 48x72 por
   cuadro en images/red_walk.png. Local (mismo origen que el juego en
   GitHub Pages), así que no hace falta crossOrigin para leerle los
   píxeles. Reemplaza al dibujo a mano de antes -Zeta pidió explícitamente
   usar una imagen real, como con las pokébolas-. */
/* Personajes elegibles (se elige UNA vez, como el nombre). May (Rubí/Zafiro,
   pañuelo y ropa roja) la pidió Zeta para las chicas: hoja de FireRed armada
   con la misma grilla 4x4 de 48x72 que la de Red. Se guarda en el celular y,
   con servidor, también en la cuenta (POST /avatar) para que lo vean los demás
   y no se pregunte de nuevo en otro celular. */
const AVATARES = {
  red: {src: 'images/red_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true},
  may: {src: 'images/may_walk.png', fw: 16, fh: 21, w: 16, h: 21, suave: false},   // ya viene a tamaño real: se copia pixel por pixel
  sadir: {src: 'images/sadir_walk.png', fw: 128, fh: 192, w: 14, h: 21, suave: true, npc: true},   // el Gobernador (NPC de la Aventura): no se puede elegir
  /* Admins de la Aventura (Gunzack, JokeR, El Mago): NPC que recorren todo el mapa. No se pueden elegir. Hojas 4x4 de 128x192 de la carpeta "Sprite" de Zeta */
  zeta:  {src: 'images/zeta_walk.png',  fw: 128, fh: 192, w: 14, h: 21, suave: true, npc: true},
  mago:  {src: 'images/mago_walk.png',  fw: 128, fh: 192, w: 14, h: 21, suave: true, npc: true},
  joker: {src: 'images/joker_walk.png', fw: 128, fh: 192, w: 14, h: 21, suave: true, npc: true},
  /* NPC de la Aventura que regalan pokébolas (como el Gobernador): no se pueden elegir */
  millon: {src: 'images/millon_walk.png', fw: 128, fh: 192, w: 14, h: 21, suave: true, npc: true},
  chuli:  {src: 'images/chuli_walk.png',  fw: 128, fh: 192, w: 14, h: 21, suave: true, npc: true},
  /* Modo historia (14/11): el Profesor y los líderes de gimnasio. Figuras provisorias hasta que Zeta mande las suyas */
  profesor: {src: 'images/profesor_walk.png', fw: 128, fh: 192, w: 14, h: 21, suave: true, npc: true},
  rosa:     {src: 'images/rosa_walk.png',     fw: 128, fh: 192, w: 14, h: 21, suave: true, npc: true},
  /* Los otros 18 líderes de gimnasio (etapa 2). Provisorios: recoloreos de Rosa (hombres) y de May (mujeres) hasta tener las figuras de Gemini. Se hacen con herramientas/lideres_recolor.py */
  lider2: {src: 'images/lider2_bicho_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider3: {src: 'images/lider3_roca_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider4: {src: 'images/lider4_lucha_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider5: {src: 'images/lider5_electrico_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider6: {src: 'images/lider6_hielo_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider7: {src: 'images/lider7_psiquico_walk.png', fw: 16, fh: 21, w: 16, h: 21, suave: false, npc: true},
  lider8: {src: 'images/lider8_siniestro_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider9: {src: 'images/lider9_acero_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider10: {src: 'images/lider10_agua_walk.png', fw: 16, fh: 21, w: 16, h: 21, suave: false, npc: true},
  lider11: {src: 'images/lider11_veneno_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider12: {src: 'images/lider12_normal_walk.png', fw: 16, fh: 21, w: 16, h: 21, suave: false, npc: true},
  lider13: {src: 'images/lider13_fuego_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider14: {src: 'images/lider14_rayo_walk.png', fw: 16, fh: 21, w: 16, h: 21, suave: false, npc: true},
  lider15: {src: 'images/lider15_tormenta_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider16: {src: 'images/lider16_zenta_walk.png', fw: 16, fh: 21, w: 16, h: 21, suave: false, npc: true},
  lider17: {src: 'images/lider17_sombras_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true},
  lider18: {src: 'images/lider18_cielo_walk.png', fw: 16, fh: 21, w: 16, h: 21, suave: false, npc: true},
  lider19: {src: 'images/lider19_sol_walk.png', fw: 48, fh: 72, w: 14, h: 21, suave: true, npc: true}
};
let avatarActual = 'red';
const esElegible = a => !!(AVATARES[a] && !AVATARES[a].npc);   // los NPC (Sadir, Millón, Chuli, admins) no se pueden elegir
try{ if(esElegible(localStorage.getItem('album-avatar'))) avatarActual = localStorage.getItem('album-avatar'); }catch(e){}
/* las dos hojas cargadas siempre: en la Aventura en vivo se ven Reds y Mays a la vez */
const HOJAS = {};
/* 15/11 (sitio más liviano para la compartida): las hojas de los NPC/líderes (~3 MB entre todas) ya no se bajan al abrir el juego, sino la primera vez
   que se dibujan o cuando se abre la Aventura (precargarHojasNpc). Los jugadores elegibles (Red, May) siguen cargando de entrada. */
for(const a in AVATARES){
  if(!AVATARES[a].npc){ HOJAS[a] = new Image(); HOJAS[a].src = AVATARES[a].src; continue; }
  let img = null;
  Object.defineProperty(HOJAS, a, {enumerable: true, configurable: true, get(){ if(!img){ img = new Image(); img.src = AVATARES[a].src; } return img; }});
}
function precargarHojasNpc(){ for(const a in AVATARES) if(AVATARES[a].npc) void HOJAS[a]; }
function fijarAvatar(a, subir = true){
  avatarActual = a;
  try{ localStorage.setItem('album-avatar', a); }catch(e){}
  if(subir) subirAvatar(a);
}
function subirAvatar(a){
  if(MODO_SERVIDOR && typeof api === 'function' && tokenServidor) api('/avatar', {avatar: a})
    .then(res => { if(res && esElegible(res.avatar) && res.avatar !== avatarActual) fijarAvatar(res.avatar, false); })   // la cuenta ya tenía otro: manda ése
    .catch(() => {});
}
/* Zeta 25/10: que cada chico elija personaje al crear su nombre, y los que ya
   tenían cuenta también (una sola vez, al entrar). `luego` sigue con lo que
   venía (p. ej. ofrecer el PIN) cuando ya eligió. */
function pedirAvatarSiFalta(luego, delServidor){
  // el de la cuenta manda (eligió en otro celular)
  if(esElegible(delServidor)){ if(delServidor !== avatarActual) fijarAvatar(delServidor, false); luego && luego(); return; }
  let elegido = null;
  try{ elegido = localStorage.getItem('album-avatar'); }catch(e){ elegido = 'red'; }   // sin almacenamiento no se puede recordar: no molestar
  // ya había elegido en este celular antes de que se guardara en el servidor: se sube solo
  if(esElegible(elegido)){ if(delServidor === null) subirAvatar(elegido); luego && luego(); return; }
  const ov = document.getElementById('avatarOverlay');
  ov.querySelectorAll('.avatar-op').forEach(b => b.onclick = () => {
    fijarAvatar(b.dataset.avatar);
    ov.classList.remove('show');
    luego && luego();
  });
  ov.classList.add('show');
}
const RED_FILA = {abajo: 0, izq: 1, der: 2, arriba: 3};

/* Sólo hay 16 combinaciones (4 direcciones x 4 cuadros), así que el recorte
   + suavizado + contorno se hace una sola vez por combinación y se cachea. */
const JUGADOR_SPRITE_CACHE = {};
function spriteJugadorCacheado(dir, paso, av = avatarActual){
  if(!AVATARES[av]) av = 'red';
  const clave = av + '|' + dir + '|' + paso;
  if(JUGADOR_SPRITE_CACHE[clave]) return JUGADOR_SPRITE_CACHE[clave];
  const HOJA = HOJAS[av];
  if(!HOJA.complete || !HOJA.naturalWidth) return null;   // todavía cargando
  const fila = RED_FILA[dir] ?? 0;
  const A = AVATARES[av];
  const cv = document.createElement('canvas');
  cv.width = A.w; cv.height = A.h;
  const cctx = cv.getContext('2d');
  cctx.imageSmoothingEnabled = false;
  if(!A.suave){
    cctx.drawImage(HOJA, paso * A.fw, fila * A.fh, A.fw, A.fh, 0, 0, A.w, A.h);
  }else{
  /* Reducir de 48x72 a 14x21 de UN salto con suavizado mezclaba de golpe
     brazos y piernas que en la hoja original están separados, y el
     resultado eran manchas grises/negras confusas -sobre todo en los
     cuadros de caminar (izq/der), que es justo donde se ven las piernas
     cruzadas-. Mismo arreglo que ya se usó para los legendarios y los
     íconos de pokébola: paso intermedio CON suavizado (conserva la
     silueta general) y recién ahí el final SIN suavizado (nitidez
     pixel-art, sin la mezcla de la reducción grande). */
  const inter = document.createElement('canvas');
  inter.width = A.fw / 2; inter.height = A.fh / 2;
  const ictx = inter.getContext('2d');
  ictx.imageSmoothingEnabled = true;
  ictx.drawImage(HOJA,
    paso * A.fw, fila * A.fh, A.fw, A.fh,
    0, 0, inter.width, inter.height);
  cctx.drawImage(inter, 0, 0, A.w, A.h);
  }
  const sprConBorde = agregarBordeCanvas(cv, '#1A1310');
  JUGADOR_SPRITE_CACHE[clave] = sprConBorde;
  return sprConBorde;
}

/* Personajes en alta resolución: se dibuja el cuadro de la hoja original (Red 48x72) sin achicarlo a 14x21.
   May es de 16x21: se agranda con píxeles nítidos (nearest) y recién después se ajusta a la pantalla. */
const HD_AVATAR = {red: {dw: 11.3, dh: 17, up: 1}, may: {dw: 12.4, dh: 16.4, up: 8}, sadir: {dw: 11.7, dh: 17.5, up: 1}, zeta: {dw: 11.7, dh: 17.5, up: 1}, millon: {dw: 11.7, dh: 17.5, up: 1}, chuli: {dw: 11.7, dh: 17.5, up: 1}, mago: {dw: 11.7, dh: 17.5, up: 1}, joker: {dw: 11.7, dh: 17.5, up: 1}, profesor: {dw: 11.7, dh: 17.5, up: 1}, rosa: {dw: 11.7, dh: 17.5, up: 1}, lider2: {dw: 11.7, dh: 17.5, up: 1}, lider3: {dw: 11.7, dh: 17.5, up: 1}, lider4: {dw: 11.7, dh: 17.5, up: 1}, lider5: {dw: 11.7, dh: 17.5, up: 1}, lider6: {dw: 11.7, dh: 17.5, up: 1}, lider7: {dw: 12.4, dh: 16.4, up: 8}, lider8: {dw: 11.7, dh: 17.5, up: 1}, lider9: {dw: 11.7, dh: 17.5, up: 1}, lider10: {dw: 12.4, dh: 16.4, up: 8}, lider11: {dw: 11.7, dh: 17.5, up: 1}, lider12: {dw: 12.4, dh: 16.4, up: 8}, lider13: {dw: 11.7, dh: 17.5, up: 1}, lider14: {dw: 12.4, dh: 16.4, up: 8}, lider15: {dw: 11.7, dh: 17.5, up: 1}, lider16: {dw: 12.4, dh: 16.4, up: 8}, lider17: {dw: 11.7, dh: 17.5, up: 1}, lider18: {dw: 12.4, dh: 16.4, up: 8}, lider19: {dw: 11.7, dh: 17.5, up: 1}};   // ~1 casillero de alto (antes 1,5): el terreno pesa más
const HD_CACHE = {};
function spriteHD(av, dir, paso){
  if(!HD_AVATAR[av]) av = 'red';
  const k = av + '|' + dir + '|' + paso;
  if(HD_CACHE[k]) return HD_CACHE[k];
  const HOJA = HOJAS[av], A = AVATARES[av], H = HD_AVATAR[av];
  if(!HOJA || !HOJA.complete || !HOJA.naturalWidth) return null;
  const fila = RED_FILA[dir] ?? 0;
  const c = document.createElement('canvas');
  c.width = A.fw * H.up; c.height = A.fh * H.up;
  const cc = c.getContext('2d');
  cc.imageSmoothingEnabled = H.up === 1;   // Red ya es arte suave; May es pixel art
  cc.drawImage(HOJA, paso * A.fw, fila * A.fh, A.fw, A.fh, 0, 0, c.width, c.height);
  return HD_CACHE[k] = {c, dw: H.dw, dh: H.dh, av};
}
/* Sombra redonda y suave en el piso */
function sombraSuave(ctx, cx, cy, rx, ry, a){
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(10,14,8,${a})`); g.addColorStop(.55, `rgba(10,14,8,${(a * .62).toFixed(3)})`); g.addColorStop(1, 'rgba(10,14,8,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function dibujarEntrenador(ctx, ox, oy, dir, paso, av){
  ox = Math.round(ox); oy = Math.round(oy);
  sombraSuave(ctx, ox + 8, oy + 15, 5, 1.9, .40);
  const h = spriteHD(av, dir, paso);
  if(h){
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(h.c, ox + 8 - h.dw / 2, oy + 16 - h.dh, h.dw, h.dh);
    ctx.imageSmoothingEnabled = false;
    return;
  }
  const spr = spriteJugadorCacheado(dir, paso, av);
  if(spr) ctx.drawImage(spr, ox - (spr.width - 16) / 2, oy - 7);   // mientras carga la hoja: el de siempre
}
/* ---------- Monturas (tienda de diamantes) ----------
   Abierta a todos los jugadores (29/10). El precio que vale es el del servidor (juego.js, MONTURAS); acá es para mostrarlo.
   Se dibujan con el arte oficial (grande y claro) en una sola pose, espejada según hacia dónde caminás.
   alto = alto en el mapa (px de mundo; el entrenador mide ~17) · asiento = [x, y] del lugar donde se sienta, como fracción del dibujo
   mira = hacia dónde mira el arte original ('izq'/'der'; null = de frente) · vuela = flota en el aire con sombra abajo
   detras = el arte mira de frente: el jinete va sentado DETRÁS (asoma por encima) para no taparle la cara
   surfea = Lapras/Gyarados: cruzan el agua y arriba del agua les salen Pokémon de agua (sólo a ellos)
   parado = Snorlax: el arte lo trae sentado, se le arman las patas para que camine parado. */
const MONTURAS = {
  arcanine:  {id: 59,  nombre: 'Arcanine',  precio: 100, alto: 25, mira: 'izq', asiento: [.50, .30]},
  entei:     {id: 244, nombre: 'Entei',     precio: 100, alto: 27, mira: null,  asiento: [.50, .22], detras: true},
  snorlax:   {id: 143, nombre: 'Snorlax',   precio: 100, alto: 30, mira: null,  asiento: [.27, .13], parado: true, hombro: true},
  lapras:    {id: 131, nombre: 'Lapras',    precio: 100, alto: 24, mira: 'izq', asiento: [.60, .34], surfea: true},
  gyarados:  {id: 130, nombre: 'Gyarados',  precio: 120, alto: 31, mira: 'izq', asiento: [.50, .46], surfea: true},
  charizard: {id: 6,   nombre: 'Charizard', precio: 150, alto: 28, mira: null,  asiento: [.50, .20], vuela: true, detras: true},
  dragonite: {id: 149, nombre: 'Dragonite', precio: 150, alto: 29, mira: null,  asiento: [.50, .20], vuela: true, detras: true},
  hooh:      {id: 250, nombre: 'Ho-Oh',     precio: 200, alto: 28, mira: 'der', asiento: [.52, .42], vuela: true}
};
const MONTURA_VEL = 1.45;                    // montado se camina más rápido
let diamantes = 0, monturas = {}, montura = null;   // montura = clave de la que está puesta, o null
const tiendaDiamantes = () => MODO_SERVIDOR;
const MONTURA_IMG = {};
function monturaImagen(m){
  if(!MONTURA_IMG[m.id]){
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.src = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/' + m.id + '.png';
    MONTURA_IMG[m.id] = {im, cuerpo: null};
    im.onload = () => { MONTURA_IMG[m.id].cuerpo = cuerpoDeSprite(im) || {l: 0, r: im.naturalWidth, t: 0, b: im.naturalHeight}; };
    im.onerror = () => { if(im.src.includes('cdn.jsdelivr.net')) im.src = im.src.replace('https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/'); };
  }
  return MONTURA_IMG[m.id];
}
let montadoMiraIzq = true;   // hacia dónde mira el jinete: se queda con el último lado al que caminó
/* Jinete SENTADO: tronco del cuadro de la hoja (de frente / de espaldas / de perfil) + dos piernitas colgando a los costados */
function dibujarJineteSentado(ctx, cx, cy, escala, dir, av, sinPiernas){
  const h = spriteHD(av, dir, 0);
  if(!h) return;
  const dw = h.dw * escala, dh = h.dh * escala, tronco = .70;     // se usa el 70% de arriba del cuadro: cabeza + tronco
  const alt = dh * tronco, top = cy - alt;
  const pierna = (x, y, ang) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = '#6a7fb3'; ctx.strokeStyle = '#1A1310'; ctx.lineWidth = .6;
    ctx.beginPath(); ctx.roundRect(-1.2 * escala, 0, 2.4 * escala, 4 * escala, 1.1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1f1a18'; ctx.beginPath(); ctx.roundRect(-1.5 * escala, 3.4 * escala, 3.2 * escala, 1.8 * escala, .8); ctx.fill();
    ctx.restore();
  };
  if(sinPiernas){}
  else if(dir === 'izq' || dir === 'der'){ pierna(cx + (dir === 'izq' ? -.3 : .3), cy - 1, dir === 'izq' ? .35 : -.35); }
  else { pierna(cx - dw * .28, cy - 1.2, .55); pierna(cx + dw * .28, cy - 1.2, -.55); }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(h.c, 0, 0, h.c.width, h.c.height * tronco, cx - dw / 2, top, dw, alt);
  ctx.imageSmoothingEnabled = false;
}
/* Snorlax parado: el torso del arte (sin los pies sentados) arriba y dos patas con pie crema abajo */
function dibujarSnorlaxParado(ctx, sp, cx, pie, alto, ancho, camina){
  const c = sp.cuerpo, cw = c.r - c.l, ch = c.b - c.t;
  const pata = alto * .2, torso = alto - pata;
  const swing = camina ? Math.sin(advCamino / 3.2) * 1.4 : 0;
  ctx.lineWidth = .8; ctx.strokeStyle = '#1A1310';
  // torso: el arte hasta la panza (sin los pies sentados), apoyado sobre las patas
  ctx.drawImage(sp.im, c.l, c.t, cw, ch * .8, cx - ancho / 2, pie - alto, ancho, torso * 1.03);
  [-1, 1].forEach(lado => {
    const px = cx + lado * ancho * .21, dy = lado * swing * .5;
    ctx.fillStyle = '#356f8c';
    ctx.beginPath(); ctx.roundRect(px - ancho * .075, pie - pata - 1 + Math.min(0, dy), ancho * .15, pata, 1.4); ctx.fill();
    ctx.fillStyle = '#ead8b0';
    ctx.beginPath(); ctx.ellipse(px + lado * .5, pie - 1.5 - Math.max(0, -dy), ancho * .125, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8c6a55'; ctx.beginPath(); ctx.ellipse(px + lado * .5, pie - 1.3 - Math.max(0, -dy), ancho * .06, .7, 0, 0, Math.PI * 2); ctx.fill();
  });
}
/* Monturas dibujadas a mano (Gemini, pedido de Zeta 28/10): el Pokémon CON el entrenador sentado, 3 vistas, alas en capa aparte para
   que aleteen. Archivos en images/monturas/<montura>-<avatar>-<vista>-<cuerpo|alas>.png (salen de herramientas/montura-capas.py).
   piv = hombros (fracción del dibujo) sobre los que giran las alas. Si no hay dibujo para ese personaje, queda el armado de abajo. */
const MONTURA_HD = {
  /* alto medido para que el chico mida lo mismo que a pie (gorra ~7,8 px de mundo) */
  'charizard-red': {alto: 34, vistas: {frente: {w: 347, h: 300, piv: [[.35, .40], [.65, .40]]},
                                       lado:   {w: 336, h: 300, piv: [[.52, .40]]},
                                       espalda:{w: 281, h: 300, piv: [[.38, .40], [.62, .40]]}}},
  'charizard-may': {alto: 34, vistas: {frente: {w: 347, h: 300, piv: [[.35, .31], [.65, .31]]},
                                       lado:   {w: 317, h: 300, piv: [[.52, .40]]},
                                       espalda:{w: 300, h: 300, piv: [[.38, .40], [.62, .40]]}}},
  /* de tierra (sinAlas): un solo dibujo por vista y trota al avanzar. alto sale de medir la gorra en la vista de frente */
  'entei-red': {alto: 42, sinAlas: true, patas: .3, vistas: {frente: {w: 185, h: 300}, lado: {w: 319, h: 300}, espalda: {w: 167, h: 300}}},
  'entei-may': {alto: 35, sinAlas: true, patas: .3, vistas: {frente: {w: 180, h: 300}, lado: {w: 331, h: 300}, espalda: {w: 175, h: 300}}},
  'gyarados-red': {alto: 48, sinAlas: true, vistas: {frente: {w: 197, h: 300}, lado: {w: 300, h: 300}, espalda: {w: 159, h: 300}}},
  'gyarados-may': {alto: 42, sinAlas: true, vistas: {frente: {w: 199, h: 300}, lado: {w: 278, h: 300}, espalda: {w: 178, h: 300}}},
  /* 08/11: arcanine, snorlax, lapras, dragonite, hooh: jinete y Pokémon dibujados juntos (gpt-image-2); alto = px de mundo de la vista de frente */
  'arcanine-red': {alto: 40, sinAlas: true, patas: .3, vistas: {frente: {w: 140, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 290, h: 269, piv: [[0.52,0.4]]}, espalda: {w: 128, h: 274, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'arcanine-may': {alto: 40, sinAlas: true, patas: .3, vistas: {frente: {w: 137, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 285, h: 272, piv: [[0.52,0.4]]}, espalda: {w: 126, h: 272, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'snorlax-red': {alto: 56, sinAlas: true, patas: .13, vistas: {frente: {w: 217, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 151, h: 294, piv: [[0.52,0.4]]}, espalda: {w: 205, h: 290, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'snorlax-may': {alto: 56, sinAlas: true, patas: .13, vistas: {frente: {w: 219, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 152, h: 297, piv: [[0.52,0.4]]}, espalda: {w: 207, h: 295, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'lapras-red': {alto: 44, sinAlas: true, vistas: {frente: {w: 270, h: 270, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 297, h: 259, piv: [[0.52,0.4]]}, espalda: {w: 254, h: 252, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'lapras-may': {alto: 44, sinAlas: true, vistas: {frente: {w: 287, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 301, h: 272, piv: [[0.52,0.4]]}, espalda: {w: 258, h: 272, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'dragonite-red': {alto: 46, fundir: .3, vistas: {frente: {w: 269, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 255, h: 279, piv: [[0.52,0.4]]}, espalda: {w: 272, h: 302, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'dragonite-may': {alto: 46, fundir: .3, vistas: {frente: {w: 270, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 256, h: 290, piv: [[0.52,0.4]]}, espalda: {w: 273, h: 303, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'hooh-red': {alto: 60, vistas: {frente: {w: 314, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 263, h: 328, piv: [[0.52,0.4]]}, espalda: {w: 297, h: 306, piv: [[0.38,0.4],[0.62,0.4]]}}},
  'hooh-may': {alto: 60, vistas: {frente: {w: 314, h: 300, piv: [[0.35,0.4],[0.65,0.4]]}, lado: {w: 264, h: 328, piv: [[0.52,0.4]]}, espalda: {w: 297, h: 305, piv: [[0.38,0.4],[0.62,0.4]]}}}
};
/* 29/11 Zeta: su Charizard de montura es SHINY (mismos dibujos recoloreados: images/monturas/charizardshiny-*). Los demás lo ven así cuando se lo cruzan. */
const MONTURA_SHINY = {charizard: ['zeta centeno']};
['red', 'may'].forEach(av => { MONTURA_HD['charizardshiny-' + av] = MONTURA_HD['charizard-' + av]; });
const claveHD = (clave, av, nombre) => ((MONTURA_SHINY[clave] || []).includes(claveNombre(nombre || '')) ? clave + 'shiny' : clave) + '-' + av;
const MONTURA_HD_IMG = {};
function capaHD(clave, vista, capa){
  const k = clave + '-' + vista + '-' + capa;
  if(!MONTURA_HD_IMG[k]){ const im = new Image(); im.src = 'images/monturas/' + k + '.png'; MONTURA_HD_IMG[k] = im; }
  const im = MONTURA_HD_IMG[k];
  return im.complete && im.naturalWidth ? im : null;
}
/* ---- Animación de las monturas SIN CORTES (10/11, Zeta: "parece que se rompen") ----
   Antes las alas giraban como una capa suelta (se despegaban del cuerpo) y las patas se levantaban recortando la franja de abajo
   (se veía el corte). Ahora cada cuadro se arma UNA vez deformando el dibujo pixel por pixel, de forma continua:
   · patas (de tierra): la parte de abajo se acorta alternando un lado y el otro; arriba de las patas no se toca nada.
   · alas de frente/espalda: cada columna del ala sube o baja según qué tan lejos está de la raíz (pegada al cuerpo: ahí no se mueve).
   · ala de costado: se estira/encoge hacia arriba desde su raíz.
   · fundir (Dragonite: sus capas de alas salieron mal recortadas): cuerpo y alas en un solo dibujo; el centro queda quieto y las puntas aletean.
   Son 8 pasos por ciclo con sólo 5 dibujos distintos por vista; se guardan en memoria. */
const MONT_FASES = [0, .7, 1, .7, 0, -.7, -1, -.7];
const MONT_CUADROS = {};
const suaveEsc = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / ((b - a) || 1e-6))); return t * t * (3 - 2 * t); };
function datosDeImagen(im){
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0);
  return x.getImageData(0, 0, c.width, c.height);
}
/* mueve cada columna con su propia función fila-de-destino → fila-de-origen (o -1 = vacío) */
function deformarColumnas(src, origenDe){
  const W = src.width, H = src.height, out = new ImageData(W, H), a = src.data, b = out.data;
  for(let x = 0; x < W; x++){
    const f = origenDe(x);
    if(!f) { for(let y = 0; y < H; y++){ const i = (y * W + x) * 4; b[i] = a[i]; b[i + 1] = a[i + 1]; b[i + 2] = a[i + 2]; b[i + 3] = a[i + 3]; } continue; }
    for(let y = 0; y < H; y++){
      const sy = Math.round(f(y));
      if(sy < 0 || sy >= H) continue;
      const i = (y * W + x) * 4, j = (sy * W + x) * 4;
      b[i] = a[j]; b[i + 1] = a[j + 1]; b[i + 2] = a[j + 2]; b[i + 3] = a[j + 3];
    }
  }
  return out;
}
function cajaDe(d){
  const W = d.width, H = d.height, a = d.data; let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) if(a[(y * W + x) * 4 + 3] > 40){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
  return x1 < 0 ? null : {x0, x1, y0, y1};
}
function cuadroPaso(d, s, patas){
  const c = cajaDe(d); if(!c) return d;
  const h = c.y1 - c.y0 + 1, yc = c.y1 - patas * h, cx = (c.x0 + c.x1) / 2, m = (c.x1 - c.x0) * .1, L = c.y1 - yc;
  return deformarColumnas(d, x => {
    const wI = 1 - suaveEsc(cx - m, cx + m, x), lev = .05 * h * (Math.max(0, s) * wI + Math.max(0, -s) * (1 - wI));
    if(lev < .5) return null;
    return y => y <= yc ? y : (yc + (y - yc) * L / (L - lev) <= c.y1 ? yc + (y - yc) * L / (L - lev) : -1);
  });
}
function cuadroAlas(d, s){            // capa de alas, de frente o de espalda
  const W = d.width, H = d.height, a = d.data, cx = W / 2, hay = x => { for(let y = 0; y < H; y++) if(a[(y * W + x) * 4 + 3] > 40) return true; return false; };
  const cols = []; for(let x = 0; x < W; x++) if(hay(x)) cols.push(x);
  if(!cols.length) return d;
  const izq = cols.filter(x => x < cx), der = cols.filter(x => x >= cx);
  const lim = l => l.length ? [Math.min.apply(null, l), Math.max.apply(null, l)] : null, I = lim(izq), D = lim(der);
  return deformarColumnas(d, x => {
    let f = 0;
    if(x < cx && I) f = (I[1] - x) / ((I[1] - I[0]) || 1); else if(x >= cx && D) f = (x - D[0]) / ((D[1] - D[0]) || 1);
    const dy = Math.round(-s * .1 * H * Math.pow(Math.max(0, f), 1.3));
    return dy ? (y => y - dy) : null;
  });
}
function cuadroTodo(d, s, quieto){    // cuerpo y alas en un solo dibujo
  const c = cajaDe(d); if(!c) return d;
  const cx = (c.x0 + c.x1) / 2, medio = (c.x1 - c.x0) / 2 || 1, H = d.height;
  return deformarColumnas(d, x => { const dy = Math.round(-s * .07 * H * suaveEsc(quieto, 1, Math.abs(x - cx) / medio)); return dy ? (y => y - dy) : null; });
}
function cuadroAlaLado(d, s){
  const c = cajaDe(d); if(!c) return d;
  const k = 1 + s * .16;
  return deformarColumnas(d, () => (y => y > c.y1 ? -1 : c.y1 - (c.y1 - y) / k));
}
/* El dibujo completo (cuerpo + alas) de esa vista en la fase s. Devuelve un canvas, o null si no se pudo (se dibuja quieto). */
function cuadroMontura(clave, vista, hd, cuerpo, alas, s){
  const k = clave + '|' + vista + '|' + s;
  if(k in MONT_CUADROS) return MONT_CUADROS[k];
  let lienzo = null;
  try{
    const W = cuerpo.naturalWidth, H = cuerpo.naturalHeight;
    lienzo = document.createElement('canvas'); lienzo.width = W; lienzo.height = H;
    const x = lienzo.getContext('2d'), tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
    const poner = datos => { tmp.getContext('2d').putImageData(datos, 0, 0); x.drawImage(tmp, 0, 0); };
    if(hd.sinAlas) poner(hd.patas && s ? cuadroPaso(datosDeImagen(cuerpo), s, hd.patas) : datosDeImagen(cuerpo));
    else if(hd.fundir){
      x.drawImage(alas, 0, 0, W, H); x.drawImage(cuerpo, 0, 0);
      if(vista !== 'lado' && s){ const d = cuadroTodo(x.getImageData(0, 0, W, H), s, hd.fundir); x.clearRect(0, 0, W, H); poner(d); }
    } else {
      const da = datosDeImagen(alas);
      poner(!s ? da : vista === 'lado' ? cuadroAlaLado(da, s) : cuadroAlas(da, s));
      x.drawImage(cuerpo, 0, 0);
    }
  }catch(e){ lienzo = null; }
  return (MONT_CUADROS[k] = lienzo);
}
function dibujarMontadoOtro(ctx, ox, oy, o, camina){
  const m = MONTURAS[o.mo];
  if(!m) return false;
  VO = {nombre: o.n, x: o.x, y: o.y, camina, camino: performance.now() / 70, dir: o.d, miraIzq: o.d === 'izq' ? true : o.d === 'der' ? false : (o.miraIzq !== false)};
  o.miraIzq = VO.miraIzq;
  try{ return dibujarMontado(ctx, ox, oy, o.d, 0, o.av, o.mo); }
  catch(e){ return false; }
  finally{ VO = null; }
}
/* Ho-Oh: al pasar deja un arcoíris leve detrás (7 franjas que se desvanecen y ondulan un poco) */
const ARCOIRIS = ['#FF4B4B', '#FF9A3C', '#FFE14A', '#5FD068', '#4FB6FF', '#6A6CFF', '#B46BFF'];
function arcoirisHoOh(ctx, cx, cy, dir, t){
  const bx = dir === 'izq' ? 1 : dir === 'der' ? -1 : 0, by = dir === 'arriba' ? 1 : dir === 'abajo' ? -1 : 0;   // hacia atrás
  const largo = 46, ancho = 2;
  ctx.save();
  for(let i = 0; i < ARCOIRIS.length; i++){
    const off = (i - 3) * ancho;
    ctx.fillStyle = ARCOIRIS[i];
    for(let d = 4; d < largo; d += 2){
      const f = d / largo, onda = Math.sin(t * 5 - d * .35) * .7 * f;
      ctx.globalAlpha = .55 * (1 - f * .85);
      const px = cx + bx * d + (by ? off + onda : 0), py = cy + by * d + (bx ? off + onda : 0);
      ctx.fillRect(Math.round(px * 2) / 2, Math.round(py * 2) / 2, bx ? 2 : ancho, by ? 2 : ancho);
    }
  }
  ctx.restore();
}
function dibujarMontadoHD(ctx, ox, oy, dir, m, clave){
  const hd = MONTURA_HD[clave];
  ['frente', 'lado', 'espalda'].forEach(v => { capaHD(clave, v, 'cuerpo'); if(!hd.sinAlas) capaHD(clave, v, 'alas'); });   // se cargan todas de entrada
  const vista = dir === 'arriba' ? 'espalda' : (dir === 'izq' || dir === 'der') ? 'lado' : 'frente';
  const cuerpo = capaHD(clave, vista, 'cuerpo'), alas = hd.sinAlas ? null : capaHD(clave, vista, 'alas');
  if(!cuerpo || (!hd.sinAlas && !alas)) return false;
  /* alto = px de mundo de una capa de 300 px (mismo factor para las 3 vistas: el jinete mide igual en todas y IGUAL que a pie); cada vista trae su h */
  const V = hd.vistas[vista], kk = hd.alto / 300, alto = V.h * kk, ancho = V.w * kk;
  const t = performance.now() / 1000;
  const camina = VO ? VO.camina : !!(advEje.x || advEje.y);
  const camino = VO ? VO.camino : advCamino;
  const flota = m.vuela ? 8 + Math.sin(t * 2.2) * 1.6 : 0;
  const trote = !m.vuela && camina ? Math.abs(Math.sin(camino / 3.4)) * 1.8 : 0;   // de tierra: saltitos al avanzar
  const nada = nadandoEnAgua(m);
  const hundir = nada ? alto * HUNDE_EN_AGUA + Math.sin(t * 2.6) * .8 : 0;           // los de agua van metidos en el agua (Zeta 10/11: SE HUNDEN, así tiene que ser)   // de frente/espalda casi no se hunde: si no la montura queda tapada por el agua           // los de agua van metidos en el agua
  const cx = Math.round(ox) + 8, suelo = Math.round(oy) + 16, pie = suelo - flota - (nada ? 0 : trote) + hundir;
  if(!nada) sombraSuave(ctx, cx, suelo - 1, (vista === 'lado' ? ancho * .36 : ancho * .3) * (1 - flota * .012), 2.4, m.vuela ? .32 : .42);
  if(clave.startsWith('hooh') && camina) arcoirisHoOh(ctx, cx, pie - alto * .38, dir, t);
  ctx.save();
  if(nada){ ctx.beginPath(); ctx.rect(cx - ancho * 2, suelo - alto * 3, ancho * 4, alto * 3); ctx.clip(); }   // lo que queda abajo de la línea del agua no se ve
  /* fase del ciclo: los que vuelan aletean siempre; los de tierra pisan sólo mientras avanzan */
  const fase = m.vuela ? MONT_FASES[Math.floor(t * 9) % 8] : (hd.patas && camina && !nada ? MONT_FASES[((Math.floor(camino / 3.4 * 8 / (Math.PI * 2)) % 8) + 8) % 8] : 0);
  const cuadro = cuadroMontura(clave, vista, hd, cuerpo, alas, fase);
  ctx.save();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.translate(cx, pie);
  if(dir === 'der') ctx.scale(-1, 1);                           // la vista de costado mira a la izquierda: a la derecha se espeja
  if(!m.vuela && !nada && camina) ctx.rotate(Math.sin(camino / 3.4) * .03);   // de tierra: se balancea apenas al caminar
  const x0 = -ancho / 2, y0 = -alto;
  if(cuadro) ctx.drawImage(cuadro, x0, y0, ancho, alto);
  else { if(alas) ctx.drawImage(alas, x0, y0, ancho, alto); ctx.drawImage(cuerpo, x0, y0, ancho, alto); }   // sin cuadros: quieto, pero entero
  ctx.restore();
  ctx.restore();
  ctx.imageSmoothingEnabled = false;
  if(nada){
    /* la parte hundida se adivina bajo el agua (no desaparece cortada con una raya) */
    if(cuadro){
      ctx.save();
      ctx.beginPath(); ctx.rect(cx - ancho * 2, suelo, ancho * 4, alto); ctx.clip();
      ctx.globalAlpha = .2 + Math.sin(t * 2.2) * .04; ctx.imageSmoothingEnabled = true;
      ctx.translate(cx + Math.sin(t * 3.1) * .5, pie); if(dir === 'der') ctx.scale(-1, 1);
      ctx.drawImage(cuadro, x0, y0, ancho, alto);
      ctx.restore(); ctx.imageSmoothingEnabled = false;
    }
    aguaDeFrente(ctx, cx, suelo, vista === 'lado' ? ancho * .36 : ancho * .27, t, camina, dir);   // el mismo efecto en las 4 direcciones
  }
  return true;
}
/* Surfeando arriba del agua: la montura se hunde un poco (HUNDE_EN_AGUA del alto) */
const HUNDE_EN_AGUA = .3;
/* Montura de OTRO jugador (lo ven montado en la Aventura): mientras se lo dibuja, VO reemplaza lo que sale del jugador propio */
let VO = null;
function nadandoEnAgua(m){
  if(VO){
    if(!m || !m.surfea) return false;
    const t = advTileEn(Math.floor((VO.x + 8) / ADV_PX), Math.floor((VO.y + 11) / ADV_PX));
    return !!(t && t.pinta === 'agua');
  }
  if(!m || !m.surfea || !montadoSurfea()) return false;
  const t = advTileEn(Math.floor((advPx + 8) / ADV_PX), Math.floor((advPy + 11) / ADV_PX));
  return !!(t && t.pinta === 'agua');
}
/* Agua que se abre al avanzar: estela en V finita detrás, ola chica adelante (la proa empuja) y un borde de espuma
   sobre la línea donde el cuerpo se mete en el agua, para que no se vea cortado. Sólo mientras te movés. */
/* Quieto en el agua (10/11 Zeta): leve pero se siente el movimiento. Dos ondas que se abren desde la línea del agua y se apagan,
   y unas motas de espuma que suben y bajan pegadas al cuerpo. */
function ondasEnAgua(ctx, cx, y, rx, t){
  ctx.save();
  ctx.lineWidth = 1;
  for(let k = 0; k < 2; k++){
    const f = (t * .45 + k * .5) % 1, r = rx * (.75 + f * .75);
    ctx.strokeStyle = `rgba(255,255,255,${(.5 * (1 - f)).toFixed(3)})`;
    ctx.beginPath(); ctx.ellipse(cx, y - .5, r, r * .3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const n = Math.max(5, Math.round(rx * 1.1));
  for(let i = 0; i < n; i++){
    const u = (i + .5) / n, x = cx + (u - .5) * rx * 1.9, v = Math.sin(t * 2.4 + i * 1.9);
    if(v < -.1) continue;
    ctx.fillStyle = `rgba(255,255,255,${(.35 + v * .3).toFixed(3)})`;
    ctx.fillRect(Math.round(x), Math.round(y - 1 + (v > .6 ? -1 : 0)), v > .3 ? 2 : 1, 1);
  }
  ctx.restore();
}
/* Agua para las vistas de frente y de espalda (10/11 Zeta): el cuerpo SALE del agua. Un collar de espuma lo abraza por delante
   (media elipse, con velo de agua encima de la base), ondas que se abren, y al avanzar dos olas de proa que se abren en V hacia atrás
   con gotitas que saltan. Leve, pero se siente. */
function aguaDeFrente(ctx, cx, y, rx, t, camina, dir){
  const lado = dir === 'izq' || dir === 'der', ry = rx * (lado ? .26 : .34);
  const atras = dir === 'arriba' ? 1 : -1, bx = dir === 'izq' ? 1 : dir === 'der' ? -1 : 0;   // hacia dónde queda "atrás" en pantalla
  ctx.save();
  // velo de agua sobre la base del cuerpo (media elipse de adelante)
  const g = ctx.createLinearGradient(0, y - 1, 0, y + ry + 1);
  g.addColorStop(0, 'rgba(150,205,255,.42)'); g.addColorStop(1, 'rgba(90,150,235,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, y - .5, rx * 1.02, ry, 0, 0, Math.PI); ctx.fill();
  // ondas que se abren
  ctx.lineWidth = 1;
  for(let k = 0; k < 2; k++){
    const f = (t * (camina ? .8 : .42) + k * .5) % 1, r = rx * (1.05 + f * .8);
    ctx.strokeStyle = `rgba(255,255,255,${(.42 * (1 - f)).toFixed(3)})`;
    ctx.beginPath(); ctx.ellipse(cx + (lado && camina ? bx * f * 5 : 0), y - .5 - (lado ? 0 : atras * f * (camina ? 3 : 0)), r, r * (lado ? .26 : .34), 0, 0, Math.PI * 2); ctx.stroke();
  }
  // collar de espuma: motas sobre la media elipse de adelante, que laten y corren
  const n = Math.max(9, Math.round(rx * 2.2));
  for(let i = 0; i <= n; i++){
    const a = i / n * Math.PI, v = Math.sin(t * (camina ? 7 : 3) - i * 1.3) * .5 + .5;
    if(v < .25) continue;
    const x = cx + Math.cos(a) * rx * 1.02, yy = y - .5 + Math.sin(a) * ry * (1 + v * .12);
    ctx.fillStyle = `rgba(255,255,255,${(.45 + v * .5).toFixed(3)})`;
    ctx.fillRect(Math.round(x - .5), Math.round(yy - (v > .75 ? 1 : 0)), v > .5 ? 2 : 1, v > .85 ? 2 : 1);
  }
  if(camina){
    // olas de proa: dos curvas que nacen a los costados y se abren hacia atrás, desfasadas
    ctx.lineCap = 'round';
    for(let k = 0; k < 2; k++){
      const f = (t * 1.1 + k * .5) % 1, largo = rx * (.6 + f * .9), al = .65 * (1 - f);
      [-1, 1].forEach(l => {
        let x0, y0, x1, y1, qx, qy;
        if(lado){   // de costado: nacen en la proa y se abren hacia atrás, una por arriba y otra por abajo
          x0 = cx - bx * rx * .95; y0 = y + l * ry * .35;
          x1 = x0 + bx * largo * 1.5; y1 = y0 + l * largo * .32; qx = x0 + bx * largo * .5; qy = y0 + l * largo * .3;
        } else {
          x0 = cx + l * rx * 1.0; y0 = y + ry * .25;
          x1 = x0 + l * largo; y1 = y0 + atras * largo * .55; qx = x0 + l * largo * .7; qy = y0 + atras * largo * .12;
        }
        ctx.strokeStyle = `rgba(255,255,255,${al.toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(qx, qy, x1, y1); ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${(al * .9).toFixed(3)})`; ctx.fillRect(Math.round(x1), Math.round(y1), 1, 1);
      });
    }
    // gotitas que saltan del collar
    for(let i = 0; i < 5; i++){
      const f = (t * 1.6 + i * .21) % 1, l = i % 2 ? 1 : -1;
      const x = lado ? cx - bx * rx * (.95 - i * .16) + bx * f * 4 : cx + l * rx * (.35 + i * .13) + l * f * 3, yy = y + ry * .5 - Math.sin(f * Math.PI) * (4 + i % 3 * 1.5);
      ctx.fillStyle = `rgba(225,243,255,${(.85 * (1 - f)).toFixed(3)})`; ctx.fillRect(Math.round(x), Math.round(yy), 1, 1);
    }
  }
  ctx.restore();
}
function espumaAlMoverse(ctx, cx, y, rx, t){
  const dirE = VO ? VO.dir : advDir;
  const bx = dirE === 'izq' ? 1 : dirE === 'der' ? -1 : 0, by = dirE === 'arriba' ? 1 : dirE === 'abajo' ? -1 : 0;   // hacia atrás
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineWidth = 1;
  // 1) estela de atrás (+ ola de adelante, más chica y más abierta)
  [[1, 1.05, 5, 13, .3], [-1, 1.0, 3, 7, .6]].forEach(([sentido, desde, base, extra, abre0]) => {
    const ox = cx + sentido * bx * rx * desde, oy = y - 1.5 + sentido * by * 2;
    for(let k = 0; k < 2; k++){                                                         // dos desfasadas: una nace mientras la otra se apaga
      const f = (t * .9 + k * .5) % 1, largo = base + f * extra, ang = abre0 + f * .3;
      [-1, 1].forEach(lado => {
        const c = Math.cos(ang * lado), sn = Math.sin(ang * lado), sx = sentido * bx, sy = sentido * by;
        const dx = sx * c - sy * sn, dy = (sx * sn + sy * c) * .6;                      // .6: el agua se ve en perspectiva, más aplastada
        const ex = ox + dx * largo, ey = oy + dy * largo;
        ctx.strokeStyle = `rgba(255,255,255,${((sentido > 0 ? .7 : .6) * (1 - f)).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${(.75 * (1 - f)).toFixed(3)})`;
        ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1);
      });
    }
  });
  // 2) borde de espuma sobre la línea del agua (tapa el corte del cuerpo)
  const n = Math.max(6, Math.round(rx * 1.6));
  for(let i = 0; i < n; i++){
    const u = (i + .5) / n, x = cx + (u - .5) * rx * 2.3;
    const v = Math.sin(t * 6 + i * 1.7);
    if(v < -.35) continue;                                                              // algunos huecos: se ve como espuma, no como una raya
    ctx.fillStyle = `rgba(255,255,255,${(.55 + v * .25).toFixed(3)})`;
    ctx.fillRect(Math.round(x), Math.round(y - 1 + (v > .5 ? -1 : 0)), v > .2 ? 2 : 1, 1);
  }
  ctx.restore();
}
function dibujarMontado(ctx, ox, oy, dir, paso, av, clave){
  const hdk = claveHD(clave, av, VO ? VO.nombre : jugador);
  if(MONTURA_HD[hdk] && dibujarMontadoHD(ctx, ox, oy, dir, MONTURAS[clave], hdk)) return true;
  const m = MONTURAS[clave];
  const sp = m && monturaImagen(m);
  if(!sp || !sp.cuerpo) return false;                 // todavía cargando: se ve el entrenador a pie
  ox = Math.round(ox); oy = Math.round(oy);
  if(!VO){ if(dir === 'izq') montadoMiraIzq = true; else if(dir === 'der') montadoMiraIzq = false; }
  const miraIzq = VO ? VO.miraIzq : montadoMiraIzq;
  const c = sp.cuerpo, cw = c.r - c.l, ch = c.b - c.t;
  const k = m.alto / ch, w = cw * k;
  const camina = VO ? VO.camina : !!(advEje.x || advEje.y);
  const camino = VO ? VO.camino : advCamino;
  const t = performance.now() / 1000;
  const flota = m.vuela ? 7 + Math.sin(t * 3) * 1.4 : 0;                                   // los voladores van en el aire
  const rebote = !m.vuela && camina ? Math.abs(Math.sin(camino / 3.2)) * -1.5 : 0;     // los de tierra saltan al avanzar
  const aleteo = m.vuela ? 1 + Math.sin(t * 13) * .035 : 1;
  const nada = nadandoEnAgua(m), hundir = nada ? m.alto * HUNDE_EN_AGUA + Math.sin(t * 2.6) * .8 : 0;
  const cx = ox + 8, suelo = oy + 16, pie = suelo - flota + (nada ? hundir : rebote);
  if(!nada) sombraSuave(ctx, cx, suelo - 1, w * (m.vuela ? .3 : .42) * (1 - flota * .012), m.vuela ? 2.2 : 3, m.vuela ? .3 : .42);
  const espejo = m.mira ? ((m.mira === 'izq') !== miraIzq) : false;
  // asiento (si el arte está espejado, el asiento también)
  const ax = (espejo ? 1 - m.asiento[0] : m.asiento[0]) - .5;
  const jinete = () => dibujarJineteSentado(ctx, cx + ax * w, pie - m.alto * (1 - m.asiento[1]), m.hombro ? .62 : .86, dir, av, m.detras);
  if(m.detras) jinete();   // antes que el Pokémon: queda detrás
  ctx.save();
  if(nada){ ctx.beginPath(); ctx.rect(cx - w * 2, suelo - m.alto * 3, w * 4, m.alto * 3); ctx.clip(); }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.translate(cx, pie);
  ctx.scale(espejo ? -1 : 1, aleteo);
  if(m.parado) dibujarSnorlaxParado(ctx, sp, 0, 0, m.alto, w, camina);
  else ctx.drawImage(sp.im, c.l, c.t, cw, ch, -w / 2, -m.alto, w, m.alto);
  ctx.restore();
  ctx.imageSmoothingEnabled = false;
  if(!m.detras) jinete();
  if(nada && camina) espumaAlMoverse(ctx, cx, suelo, w * .38, t);
  else if(nada) ondasEnAgua(ctx, cx, suelo, w * .38, t);
  return true;
}
function dibujarJugador(ctx, ox, oy){
  if(typeof enBote !== 'undefined' && enBote){   // en el bote de la Bahía de Pesca: casco atrás, entrenador sentado y borde adelante
    const mece = Math.sin(Date.now() / 420) * .7;   // el bote se mece; el entrenador va sentado (no camina, rema)
    dibujarBote(ctx, ox, oy + 3 + mece, 'atras');
    dibujarEntrenador(ctx, ox, oy - 3 + mece, advDir, 0, avatarActual);
    dibujarBote(ctx, ox, oy + 3 + mece, 'frente');
    return;
  }
  if(montura && tiendaDiamantes() && dibujarMontado(ctx, ox, oy, advDir, advPaso, avatarActual, montura)) return;
  dibujarEntrenador(ctx, ox, oy, advDir, advPaso, avatarActual);
}
function actualizarBotonMontura(){   // botón de montura en la Aventura: sólo con la tienda abierta para esta cuenta y al menos una montura comprada
  const b = document.getElementById('advMontBtn');
  if(!b) return;
  b.hidden = !(tiendaDiamantes() && Object.keys(monturas).length);
  b.classList.toggle('puesta', !!montura);
  const clave = montura || monturaPreferida();
  const m = clave && MONTURAS[clave];
  if(m && b.dataset.id !== String(m.id)){
    b.dataset.id = m.id;
    b.innerHTML = `<img src="https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-vii/icons/${m.id}.png" alt="">`;
  }
  b.setAttribute('aria-label', montura ? 'Bajarte de ' + MONTURAS[montura].nombre : 'Subirte a ' + (m ? m.nombre : 'tu montura'));
}
function monturaPreferida(){
  let ultima = null; try{ ultima = localStorage.getItem('album-montura-ultima'); }catch(e){}
  return monturas[ultima] ? ultima : Object.keys(monturas)[0];
}
(() => { const b = document.getElementById('advMontBtn'); if(b) b.onclick = () => {
  if(montura){
    if(montadoVolando() || montadoSurfea()){
      const montadoAntes = montura; montura = null;
      const choca = advChoca(advPx, advPy); montura = montadoAntes;
      if(choca) return advMensaje(`🌊 Estás arriba del agua: ${montadoVolando() ? 'volá' : 'nadá'} hasta la orilla para bajarte.`);
    }
    return monturaElegirServidor(null);
  }
  if(Object.keys(monturas).length > 1) return monturaMenuAbrir(b);   // 01/12 Zeta: con más de una, se elige ahí mismo cuál ponerse
  monturaElegirServidor(monturaPreferida());
}; })();
function monturaMenuCerrar(){ const m = document.getElementById('advMontMenu'); if(m) m.remove(); }
function monturaMenuAbrir(btn){
  if(document.getElementById('advMontMenu')) return monturaMenuCerrar();
  const menu = document.createElement('div'); menu.id = 'advMontMenu'; menu.className = 'adv-montmenu';
  Object.keys(monturas).forEach(clave => {
    const m = MONTURAS[clave]; if(!m) return;
    const o = document.createElement('button'); o.type = 'button'; o.setAttribute('aria-label', 'Subirte a ' + m.nombre);
    o.innerHTML = `<img src="https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-vii/icons/${m.id}.png" alt=""><span>${m.nombre}</span>`;
    o.onclick = ev => { ev.stopPropagation(); monturaMenuCerrar(); try{ localStorage.setItem('album-montura-ultima', clave); }catch(e){} monturaElegirServidor(clave); };
    menu.appendChild(o);
  });
  btn.parentNode.appendChild(menu);
  setTimeout(() => document.addEventListener('pointerdown', function f(ev){ if(!menu.contains(ev.target)){ monturaMenuCerrar(); document.removeEventListener('pointerdown', f); } }), 0);
}

/* Qué pokébola hay tirada en cada casillero. Sale por rareza, pero de forma
   DETERMINÍSTICA (a partir de la posición, con el mismo ruido que usa el
   resto del mapa): es un objeto tirado en el mundo, no una tómbola, así que
   tiene que ser el mismo cada vez que volvés. */
const BOLA_PISO_RAREZA = [['roja', 66], ['azul', 24], ['ultra', 9], ['maestra', 1]];
/* Durante un evento con boostPokebolasPiso: no se puede cambiar CUÁNTOS
   casilleros tienen un ítem tirado (eso es geometría fija del mapa
   generado), pero sí la rareza de lo que sale en esas mismas posiciones. */
const BOLA_PISO_RAREZA_EVENTO = [['roja', 35], ['azul', 35], ['ultra', 22], ['maestra', 8]];
function bolaDelPiso(x, y){
  const ev = eventoActivo();
  const tabla = (ev && ev.boostPokebolasPiso) ? BOLA_PISO_RAREZA_EVENTO : BOLA_PISO_RAREZA;
  const total = tabla.reduce((a, [, peso]) => a + peso, 0);
  let tiro = ruido(x, y, 77) * total;
  for(const [tipo, peso] of tabla){
    tiro -= peso;
    if(tiro < 0) return tipo;
  }
  return 'roja';
}

/* Cuánto vale cada moneda tirada en el piso. Igual criterio que las
   pokébolas: sale por posición, no al azar en cada visita.
   Valores chicos a propósito: las monedas se ganan en el quiz (15 por
   acierto) y en la pelea; lo del piso es un extra de una sola vez, no una
   fuente que compita con esos dos. Juntarlas TODAS da ~155, o sea un sobre. */
const MONEDA_PISO_VALORES = [[5, 60], [10, 30], [20, 10]];
function monedasDelPiso(x, y){
  const total = MONEDA_PISO_VALORES.reduce((a, [, peso]) => a + peso, 0);
  let tiro = ruido(x, y, 91) * total;
  for(const [valor, peso] of MONEDA_PISO_VALORES){
    tiro -= peso;
    if(tiro < 0) return valor;
  }
  return 25;
}

/* Las pokébolas y las monedas del piso se muestran como <img> encima del mapa, no dibujadas
   adentro del canvas. Motivo: el canvas del mundo se dibuja en baja resolución
   y se agranda por CSS, así que una bola de 13px terminaba con 13 píxeles
   estirados 3x -cuadriculada-. Como <img> usa la misma imagen y la misma
   nitidez que las pastillas del HUD, que es lo que pidió Zeta.
   Se reciclan los mismos elementos entre cuadros (nunca se recrean). */
function sincronizarObjetos(visibles, escala){
  const caja = document.getElementById('advObjetos');
  if(!caja) return;
  while(caja.children.length < visibles.length) caja.appendChild(document.createElement('span'));
  const lado = Math.round(ADV_PX * escala * .8);
  [...caja.children].forEach((el, i) => {
    const o = visibles[i];
    if(!o){ el.style.display = 'none'; return; }
    if(el.dataset.tipo !== o.tipo){
      el.dataset.tipo = o.tipo;
      /* La moneda usa el mismo emoji que el contador del HUD; las pokébolas,
         su imagen real. */
      el.innerHTML = o.tipo === 'moneda' ? '🪙' : o.tipo === 'calabaza' ? `<img src="${CALABAZA_IMG}" alt="Calabaza" style="image-rendering:pixelated">` : `<img src="${BOLAS[o.tipo].img}" alt="">`;
    }
    el.style.display = 'block';
    el.style.fontSize = lado + 'px';
    el.style.left = Math.round((o.px + ADV_PX / 2) * escala) + 'px';
    el.style.top  = Math.round((o.py + ADV_PX / 2) * escala) + 'px';
    const im = el.firstElementChild;
    if(im) im.style.width = im.style.height = lado + 'px';
  });
}

function advTileEn(x, y){
  const mapa = ADV_MAPS[advMapa];
  if(y < 0 || y >= mapa.rows.length || x < 0 || x >= mapa.cols) return null;
  const t = ADV_TILE[mapa.rows[y][x]] || null;
  return t && t.walk && cerradoPorEvento(x, y) ? TILE_CERRADO : t;
}

/* ---------- Evento con mapa cerrado (Halloween) ----------
   Las regiones de mapaCerradoRegiones están clausuradas: no se camina y en los
   pasos de la frontera hay calabazas. Se lee como un cartel al chocarlo. */
const TILE_CERRADO = {walk:false, cartel:true, label:'Clausurado por el evento'};
function cerradoPorEvento(x, y){
  const ev = eventoActivo();
  return !!(ev && ev.mapaCerradoRegiones && advMapa === 'overworld' && ev.mapaCerradoRegiones.includes(regionDe(x, y)));
}
/* calabazas en los pasos de la frontera: cada casillero caminable abierto que toca (de costado) uno clausurado */
function calabazasDelEvento(){
  const ev = eventoActivo();
  if(!ev || !ev.mapaCerradoRegiones || advMapa !== 'overworld') return [];
  if(calabazasDelEvento._ev !== ev.slug){
    const rows = ADV_MAPS.overworld.rows, lista = [], cerrada = (x, y) => ev.mapaCerradoRegiones.includes(regionDe(x, y));
    const camina = (x, y) => { const t = ADV_TILE[(rows[y] || '')[x]]; return !!(t && t.walk); };
    for(let y = 0; y < rows.length; y++) for(let x = 0; x < rows[y].length; x++){
      if(!camina(x, y) || !cerrada(x, y)) continue;
      if([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => camina(x + dx, y + dy) && !cerrada(x + dx, y + dy))) lista.push({x, y});
    }
    calabazasDelEvento._ev = ev.slug; calabazasDelEvento._lista = lista;
  }
  return calabazasDelEvento._lista;
}
/* si quedó parado del lado clausurado (abrió la aventura antes del evento), vuelve al inicio */
function sacarDeZonaCerrada(){
  const ev = eventoActivo();
  if(!ev || !ev.mapaCerradoRegiones) return;
  const enCuevaCerrada = advMapa !== 'overworld' && ev.mapaCerradoRegiones.includes(advRegion);
  if(enCuevaCerrada || (advMapa === 'overworld' && ev.mapaCerradoRegiones.includes(regionDe(advX, advY)))){
    advMapa = 'overworld';
    const inicio = advBuscarTile('overworld', '@');
    advPonerEn(inicio.x, inicio.y);
    advMensaje('🎃 Durante el <b>' + ev.nombre + '</b> sólo se puede andar por Kanto y Johto.');
  }
}
/* calabaza pixel-art 16x16 (se dibuja una vez) */
const CALABAZA_IMG = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const g = c.getContext('2d');
  const px = (col, pts) => { g.fillStyle = col; pts.forEach(([x, y, w, h]) => g.fillRect(x, y, w || 1, h || 1)); };
  px('#5A2A0A', [[3,5,10,1],[2,6,1,7],[13,6,1,7],[3,13,10,1],[1,7,1,5],[14,7,1,5],[4,14,8,1]]);
  px('#F28C28', [[3,6,10,7],[2,7,12,5],[4,13,8,1]]);
  px('#C2571A', [[6,6,1,7],[9,6,1,7]]);
  px('#FFB347', [[4,7,1,2],[11,7,1,2]]);
  px('#2B1B0E', [[4,8,2,2],[10,8,2,2],[5,11,6,1],[6,12,1,1],[9,12,1,1]]);
  px('#3E8E2F', [[7,2,2,4],[9,3,2,1]]);
  return c.toDataURL();
})();

function advBuscarTile(mapaId, chars){
  const mapa = ADV_MAPS[mapaId];
  for(let y = 0; y < mapa.rows.length; y++){
    for(let x = 0; x < mapa.cols; x++){
      if(chars.includes(mapa.rows[y][x])) return {x, y};
    }
  }
  return {x:1, y:1};
}

/* El HUD muestra la Poké Ball siempre y las demás sólo si tenés alguna: con
   cuatro pastillas fijas no entraban en la pantalla del celular. */
function advSyncHud(){
  const c = document.getElementById('advCoins');
  if(!c) return;
  c.textContent = coins;
  const caja = document.getElementById('advBolasHud');
  const visibles = Object.keys(BOLAS).filter(t => t === 'roja' || bolas[t] > 0);
  const firma = visibles.map(t => t + bolas[t]).join('|') + '|inc' + incBolas;
  if(caja.dataset.firma !== firma){
    caja.dataset.firma = firma;
    caja.innerHTML = visibles.map(t =>
      `<span class="pill"><img src="${BOLAS[t].img}" alt="${BOLAS[t].nombre}"> <b>${bolas[t]}</b></span>`).join('') +
      (incBolas > 0 ? `<span class="pill" title="${INC_BALL.nombre}: sólo para el legendario de la incursión"><img src="${INC_BALL.img}" alt="${INC_BALL.nombre}"> <b>${incBolas}</b></span>` : '');
  }
  const sc = document.getElementById('shopCoins');
  if(sc) sc.textContent = coins;
  actualizarBotonMontura();
}

function advMensaje(txt){
  const box = document.getElementById('advZona');
  if(advZonaTimer){ clearTimeout(advZonaTimer); advZonaTimer = null; }
  if(!txt){ box.classList.remove('ver'); return; }
  box.innerHTML = txt;
  box.classList.add('ver');
  advZonaTimer = setTimeout(() => { advZonaTimer = null; box.classList.remove('ver'); }, 2800);
}

/* Cartel grande al cruzar una frontera: antes las regiones estaban pegadas y
   no se notaba en cuál estabas. */
function advCartelRegion(region){
  const box = document.getElementById('advZona');
  if(advZonaTimer){ clearTimeout(advZonaTimer); advZonaTimer = null; }
  box.innerHTML = `<span class="adv-region">🏞️ Entrás a ${NOMBRE_REGION[region] || region}</span>` +
    `<br><span style="opacity:.85">Acá salen los Pokémon de ${NOMBRE_REGION[region] || region}</span>`;
  box.classList.add('ver', 'grande');
  advCartelHasta = Date.now() + 3200;
  advZonaTimer = setTimeout(() => {
    advZonaTimer = null;
    box.classList.remove('ver', 'grande');
  }, 3200);
}

function advZonaDe(x, y){
  const zonas = ADV_MAPS[advMapa].zonas || [];
  const z = zonas.find(z => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1);
  return z ? z.n : ADV_MAPS[advMapa].nombre;
}

/* ---------- Fondo pre-dibujado ----------
   Con 90x54 casilleros, repintar tile por tile en cada cuadro del movimiento
   fluido era carísimo. El mapa se dibuja UNA vez en un canvas aparte y cada
   cuadro sólo copia el pedazo visible. */
const advFondos = {};

function advFondo(mapaId){
  /* La cueva se pinta distinto según la región de la entrada (temaCueva),
     así que su fondo pre-dibujado no puede cachearse sólo por mapaId: si no,
     la primera región que entra deja su paleta pegada para siempre. Mismo
     motivo para el estado del evento: bolaDelPiso() depende de él, así que
     si no entra en la clave, arrancar/terminar el evento deja pegada la
     rareza vieja de pokébolas hasta recargar la página. */
  const ev = eventoActivo();
  const boostBolas = (ev && ev.boostPokebolasPiso) ? 'evB' : 'evN';
  const clave = ((mapaId === 'cueva' || mapaId === 'mina') ? mapaId + ':' + advRegion : mapaId) + ':' + boostBolas;
  if(advFondos[clave]) return advFondos[clave];
  const mapa = ADV_MAPS[mapaId];
  const cv = document.createElement('canvas');
  cv.width  = mapa.cols * ADV_PX;
  cv.height = mapa.rows.length * ADV_PX;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const antes = advMapa;
  advMapa = mapaId;                       // los pintores miran vecinos con charEn
  const altares = [];
  mapa.rows.forEach((fila, y) => {
    [...fila].forEach((ch, x) => {
      const t = ADV_TILE[ch] || ADV_TILE['.'];
      if(ch === 'L') altares.push([x, y]);
      (PINTORES[t.pinta] || PINTORES.pasto)(ctx, x * ADV_PX, y * ADV_PX, x, y);
    });
  });
  /* La plataforma del altar se pinta en una pasada aparte, DESPUÉS de todos
     los tiles: se mete adentro de los casilleros vecinos (por eso queda más
     grande e imponente) y si se pintara tile por tile, el vecino de abajo o
     de la derecha -que todavía no se dibujó- la taparía con su propio fondo. */
  altares.forEach(([x, y]) => dibujarPlataformaAltar(ctx, x * ADV_PX, y * ADV_PX));
  advMapa = antes;
  /* 14/11: el fondo entero (hasta 2592x4800 = 50 MB) pasa el tamaño máximo de imagen que aceptan las placas de video de muchos
     celulares (4096 px): el navegador lo dejaba en memoria común y en cada cuadro lo subía otra vez -> tirones. Se corta en
     baldosas de 512 px y en cada cuadro se copian sólo las 2-6 que se ven. Se ve exactamente igual. */
  const T = ADV_BALDOSA, baldosas = [];
  for(let by = 0; by < cv.height; by += T){
    const fila = [];
    for(let bx = 0; bx < cv.width; bx += T){
      const b = document.createElement('canvas');
      b.width = Math.min(T, cv.width - bx); b.height = Math.min(T, cv.height - by);
      b.getContext('2d').drawImage(cv, bx, by, b.width, b.height, 0, 0, b.width, b.height);
      fila.push(b);
    }
    baldosas.push(fila);
  }
  const fondo = {width: cv.width, height: cv.height, baldosas};
  cv.width = cv.height = 0;   // se libera la imagen grande
  for(const k in advFondos) if(k.split(':')[0] === clave.split(':')[0] && k !== clave) delete advFondos[k];   // cueva/mina de otra región o evento viejo: no se acumulan
  advFondos[clave] = fondo;
  return fondo;
}
const ADV_BALDOSA = 512;
/* Copia al lienzo sólo las baldosas del fondo que entran en la cámara. */
function advPintarFondo(ctx, fondo, camX, camY, vw, vh){
  const T = ADV_BALDOSA, B = fondo.baldosas;
  const by0 = Math.max(0, Math.floor(camY / T)), by1 = Math.min(B.length - 1, Math.floor((camY + vh) / T));
  for(let by = by0; by <= by1; by++){
    const fila = B[by];
    const bx0 = Math.max(0, Math.floor(camX / T)), bx1 = Math.min(fila.length - 1, Math.floor((camX + vw) / T));
    for(let bx = bx0; bx <= bx1; bx++) ctx.drawImage(fila[bx], bx * T - camX, by * T - camY);
  }
}

/* El avistamiento activo (si lo hay) para el mapa que se está por dibujar. */
function avistamientoActivo(){
  return (legendarioVisible && legendarioVisible.mapa === advMapa && Date.now() < legendarioVisible.hasta)
    ? legendarioVisible : null;
}

/* Zoom: casilleros grandes (el juego ocupa toda la pantalla, así que se ve un
   pedazo del mapa y la cámara sigue al jugador). */
function advEscala(ancho, alto){
  const chico = Math.min(ancho, alto);
  let base = (chico < 420 ? 1.55 : chico < 700 ? 1.85 : 2.3) * 1.012;   // 22/11 Zeta: cámara 10 % más cerca (0,92 → 1,012) porque no se veían los Pokémon;   // 22/11 Zeta: cámara 15 % más lejos y luego un poco más cerca (0,85 → 0,92) para que los botones no tapen el mapa para que los botones no tapen el mapa   // 13/11 Zeta: la cámara un poco más lejos todavía (antes 1,85 / 2,2 / 2,7): se ven menos los defectos de los compañeros y más terreno   // 12/11 Zeta: la cámara un poco más lejos (antes 2,3 / 2,7 / 3,2)   // Zeta 27/10: con mejor gráfico se ve más terreno (antes 3 / 3,4 / 4)
  /* El avistamiento ya no pasa siempre pegado al altar (RADIO_AVISTAMIENTO):
     la cámara se aleja lo que haga falta para que jugador y altar-plataforma
     entren los dos en pantalla, con aire, en vez de un alejamiento fijo que
     sólo alcanzaba para la distancia de "parado encima". */
  const avist = avistamientoActivo();
  if(avist){
    const MARGEN = 5 * ADV_PX;
    const distX = Math.abs(avist.x * ADV_PX - advPx) + MARGEN;
    const distY = Math.abs(avist.y * ADV_PX - advPy) + MARGEN;
    base = Math.min(base * 0.72, ancho / distX, alto / distY);
    base = Math.max(base, 1.3);   // piso: que no se achique tanto que deje de leerse
  }
  return base;
}

/* ---------- Pokémon con sprite animado (los mismos de la Arena) ----------
   Se dibujan como <img> sobre el mapa: un GIF animado no se mueve si se pinta en un canvas. Los de la
   1ª a la 5ª generación tienen su versión animada; el resto cae al arte oficial (quieto, pero grande y nítido). */
/* Altura real de cada especie en decímetros (PokeAPI), índice = número de Pokédex - 1 */
const ALTURA_DM = [7,10,20,6,11,17,5,10,16,3,7,11,3,6,10,3,11,15,3,7,3,12,20,35,4,8,6,10,4,8,13,5,9,14,6,13,6,11,5,10,8,16,5,8,12,3,10,10,15,2,7,4,10,8,17,5,10,7,19,6,10,13,9,13,15,8,15,16,7,10,17,9,16,4,10,14,10,17,12,16,3,10,8,14,18,11,17,9,12,3,15,13,16,15,88,10,16,4,13,5,12,4,20,4,10,15,14,12,6,12,10,19,11,10,22,4,12,6,13,8,11,13,15,14,11,13,15,14,9,65,25,3,3,10,8,9,8,4,10,5,13,18,21,17,16,20,18,40,22,20,4,9,12,18,5,9,17,6,11,23,8,18,7,16,10,14,5,11,18,5,12,3,3,3,3,6,2,15,6,8,14,4,4,8,12,11,4,6,8,8,3,8,12,4,14,9,10,5,20,7,5,13,15,6,12,15,11,92,6,14,5,18,6,15,9,6,18,7,8,4,11,6,6,9,9,21,17,6,14,18,5,11,6,14,12,7,14,4,6,7,12,15,19,21,20,6,12,20,52,38,6,5,9,17,4,9,19,4,7,15,5,10,4,5,3,6,10,7,12,5,12,15,5,10,13,3,7,6,12,4,8,16,5,8,4,12,8,14,20,5,8,8,6,10,15,10,23,2,10,6,11,5,6,4,9,21,6,13,6,15,4,4,7,6,3,4,17,8,18,20,145,7,19,5,7,9,11,7,11,20,4,13,4,11,13,27,10,12,4,9,6,11,5,15,10,15,7,15,6,62,3,10,6,11,8,16,20,6,12,6,7,15,8,11,14,4,17,18,10,6,6,11,15,6,12,16,17,18,19,14,20,45,35,70,3,17,4,11,22,5,9,12,4,8,17,3,6,12,5,10,3,10,5,9,14,2,9,9,16,5,13,2,5,9,3,12,4,7,11,4,5,3,9,12,4,12,4,12,9,9,5,10,2,4,10,5,13,5,6,6,5,10,7,14,19,6,7,12,8,20,8,13,7,13,14,4,12,10,10,22,11,12,17,24,20,18,16,15,19,10,8,20,25,9,16,14,22,13,3,3,3,3,54,42,17,37,45,15,4,3,15,2,32,4,6,8,33,5,10,16,5,8,15,5,11,4,9,12,4,11,6,11,6,10,6,10,6,11,3,6,12,8,16,4,9,17,4,9,3,7,11,6,12,14,5,8,15,13,14,3,5,12,4,12,25,3,7,5,11,10,7,10,15,6,13,10,3,14,6,11,14,5,17,7,12,5,14,6,19,7,16,4,5,4,7,15,3,6,10,5,13,4,11,13,6,19,4,5,10,2,6,12,22,12,1,8,6,10,3,6,6,2,12,21,5,10,3,6,10,6,10,18,5,26,11,4,8,7,9,14,16,10,28,5,16,16,5,15,5,12,14,3,8,14,18,11,16,21,19,20,15,15,32,29,15,30,14,6,15,4,7,16,4,10,15,3,6,15,4,10,3,7,12,3,3,12,6,15,1,2,11,9,17,6,21,12,3,6,8,8,17,2,8,4,8,4,15,5,13,5,18,5,13,5,10,8,25,13,27,10,8,2,3,3,8,20,2,4,15,4,9,10,20,5,15,30,58,50,7,5,17,3,7,16,4,7,18,4,6,18,3,6,11,4,7,4,5,15,6,17,6,1,2,5,8,2,4,7,10,25,3,18,3,9,2,10,6,12,5,21,3,7,12,1,15,20,5,20,5,13,3,19,23,3,4,20,3,2,9,30,39,6,12,16,18,12,19,13,2,1,34,40,12,24,18,38,92,3,55,24,10,7,6,36,55,18,15,2,25,3,7,21,3,6,14,3,7,19,3,6,2,8,22,4,4,4,6,12,4,5,6,13,3,10,3,10,3,11,28,2,3,4,22,38,8,5,13,4,16,7,30,6,16,1,2,4,6,21,4,8,15,16,8,10,8,15,16,2,3,30,3,3,13,25,14,9,3,12,30,18,23,23,20,18,5,14,30,28,29,200,6,19,18,12,21,22,20,11,18,18,24,30,13,25,16,4,9,15,4,10,16,5,12,18,5,10,3,10,2,10,3,4,9,3,3,3,5,3,6,14,6,4,6,23,6,15,16,3,12,4,14,5,11,2,7,6,12,9,19,13,3,9,2,3,2,19,4,7,7,12,12,15,13,13,10,18,16,25,7,15,6,20,16,12,45,25,120,3,12,18,32,36,20,22,12,12,14,32,23,9,6,18,13,12,16,5,8,21,3,12,15,19,27,4,20,14,25,35,35,15,4,1,2,18,10,14,12,20,18,35,52,15,16,2,3];
const GIF_ANIM = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white/animated/';
/* Rectángulo del dibujo sin el margen transparente (primer cuadro), para poder darle el tamaño real */
function cuerpoDeSprite(im){
  try{
    const w = im.naturalWidth, h = im.naturalHeight;
    if(!w || !h) return null;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', {willReadFrequently: true});
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, w, h).data;
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) if(d[(y * w + x) * 4 + 3] > 24){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    return x1 < 0 ? null : {l: x0, r: x1 + 1, t: y0, b: y1 + 1};
  }catch(e){ return null; }
}
function sincronizarSprites(lista, escala, idCaja){
  const caja = document.getElementById(idCaja || 'advSprites');
  if(!caja) return;
  while(caja.children.length < lista.length){
    const im = document.createElement('img');
    im.alt = ''; im.draggable = false;
    im.crossOrigin = 'anonymous';   // el CDN lo permite: hace falta para medir el cuerpo real del sprite (sin el margen transparente)
    im.onerror = () => { if(im.dataset.fallo !== '1'){ im.dataset.fallo = '1'; im._bb = null; im.style.imageRendering = 'auto'; im.src = im.dataset.arte; } };
    im.onload = () => { im._bb = cuerpoDeSprite(im); };
    caja.appendChild(im);
  }
  const t = Date.now() / 1000;
  [...caja.children].forEach((im, i) => {
    const o = lista[i];
    if(!o){ im.style.display = 'none'; return; }
    const clave = String(o.p.id) + (o.espalda ? 'b' : 'f');
    if(im.dataset.id !== clave){
      im.dataset.id = clave; im.dataset.fallo = ''; im.dataset.arte = o.p.img || '';
      im.style.imageRendering = 'pixelated';
      im.src = o.p.id <= 649 ? GIF_ANIM + (o.espalda ? 'back/' : '') + o.p.id + '.gif' : (o.p.img || '');
      if(o.p.id > 649) im.style.imageRendering = 'auto';
    }
    const nw = im.naturalWidth || 96, nh = im.naturalHeight || 96;
    /* tamaño real: un entrenador mide 17 px de mundo (1,7 m); los demás salen de su altura (con curva suave: Pikachu
       queda chico y los gigantes no se comen el mapa). Se mide el CUERPO del sprite, no el cuadro con márgenes. */
    const m = ((ALTURA_DM[o.p.id - 1] || 12) / 10);
    const hMundo = Math.max(6.5, Math.min((o.tope || 34) * (o.mult || 1), 17 * Math.pow(m / 1.7, .62) * (o.mult || 1)));
    const bb = im._bb || {l: 0, r: nw, t: 0, b: nh};
    const z = hMundo * escala / Math.max(1, bb.b - bb.t);
    const flota = (o.flota ? Math.sin(t * (o.frec || 2.4)) * (o.bob || 1.6) * escala : 0) + ((o.salto || 0) * Math.abs(Math.sin(t * 9)) * 2.4 * escala);   // salto: el compañero da saltitos al caminar
    im.style.display = 'block';
    im.style.width = Math.round(nw * z) + 'px'; im.style.height = Math.round(nh * z) + 'px';
    im.style.left = Math.round((o.px + 8) * escala + (nw / 2 - (bb.l + bb.r) / 2) * z) + 'px';
    im.style.top = Math.round((o.py + 14.5 - (o.alza || 0)) * escala + (nh - bb.b) * z - flota) + 'px';
    im.style.opacity = o.parpadea && Math.floor(t * 4) % 2 === 0 ? '.45' : '1';
    im.style.transform = 'translate(-50%,-100%) ' + (o.flip ? 'scaleX(-1) ' : '') + (o.giro ? 'rotate(' + o.giro.toFixed(1) + 'deg) ' : '') + (o.sy && o.sy !== 1 ? 'scaleY(' + o.sy.toFixed(3) + ')' : '');   // el translate es el del CSS (.adv-sprites img): sin él salta
    im.style.transformOrigin = '50% 100%';
  });
}

/* ---------- Capa "alta": copas de árboles por ENCIMA de los personajes ----------
   El mapa es una grilla de casilleros de 16 px, pero un árbol real es mucho más alto que una persona.
   Los árboles siguen ocupando UN casillero (la colisión no cambia), pero su copa se dibuja grande, hacia
   arriba, en un canvas aparte que va encima de los personajes: caminás "por detrás" de los árboles.
   Si el jugador o un Pokémon quedan tapados, la copa se vuelve semitransparente. */
const ALTA_S = 4;   // resolución con la que se pre-dibujan las copas (píxeles por píxel de mundo)
const ALTA_CACHE = {};
function rngSemilla(n){ let a = (n * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function lienzoAlto(w, h){ const c = document.createElement('canvas'); c.width = Math.ceil(w * ALTA_S); c.height = Math.ceil(h * ALTA_S); const g = c.getContext('2d'); g.scale(ALTA_S, ALTA_S); return [c, g]; }
/* nube de follaje: círculos con degradé (luz arriba a la izquierda), contorno oscuro y puntitos de hojas */
function follaje(g, W, H, cx, cy, rx, ry, pal, rng, n){
  const blobs = [];
  for(let i = 0; i < n; i++){
    const a = (i / n) * Math.PI * 2 + rng() * .6, d = .55 + rng() * .35;
    blobs.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d * .9, Math.min(rx, ry) * (.42 + rng() * .22)]);
  }
  blobs.push([cx, cy - ry * .12, Math.min(rx, ry) * .8]);
  g.fillStyle = pal.oscuro;
  blobs.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + .9, 0, Math.PI * 2); g.fill(); });
  blobs.forEach(([x, y, r]) => {
    const gr = g.createRadialGradient(x - r * .35, y - r * .45, r * .08, x, y, r);
    gr.addColorStop(0, pal.claro); gr.addColorStop(.5, pal.hoja); gr.addColorStop(1, pal.medio);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  });
  g.save(); g.globalCompositeOperation = 'source-atop';
  const sombra = g.createLinearGradient(0, cy - ry * .1, 0, cy + ry);
  sombra.addColorStop(0, 'rgba(0,25,0,0)'); sombra.addColorStop(1, 'rgba(0,25,0,.38)');
  g.fillStyle = sombra; g.fillRect(0, 0, W, H);
  for(let i = 0; i < n * 9; i++){
    const x = cx + (rng() * 2 - 1) * rx * .85, y = cy + (rng() * 2 - 1) * ry * .8;
    const arriba = y < cy;
    g.fillStyle = arriba ? pal.claro : pal.oscuro; g.globalAlpha = .35 + rng() * .3;
    g.beginPath(); g.ellipse(x, y, .8 + rng() * 1.2, .5 + rng() * .6, rng() * 3, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
let COPA_HIST = null;
/* Algarrobo Histórico (fotos de Zeta): tronco ancho y retorcido, ramas muy gruesas que se enroscan y se bifurcan,
   y hojas finas y ralas en los extremos: se ven las ramas, el cielo y el piso entre medio. */
function copaHistorica(){
  if(COPA_HIST) return COPA_HIST;
  const W = 124, H = 104, [c, g] = lienzoAlto(W, H), rng = rngSemilla(4242);
  const cx = W / 2, cy = H / 2 + 6, puntas = [];
  g.lineCap = 'round'; g.lineJoin = 'round';
  const rama = (x, y, ang, largo, ancho, prof) => {
    const n = Math.max(3, Math.round(largo / 5)), pts = [[x, y]];
    let a = ang, px = x, py = y;
    for(let k = 1; k <= n; k++){
      a += (rng() - .5) * .9 + Math.sin(k * 1.3 + ang * 3) * .22;          // se retuerce
      px += Math.cos(a) * largo / n; py += Math.sin(a) * largo / n * .82;
      pts.push([px, py]);
    }
    const trazo = (col, k, desvio) => {
      g.strokeStyle = col; g.lineWidth = Math.max(.8, ancho * k); g.beginPath();
      pts.forEach(([qx, qy], i) => { const w = ancho * (1 - i / pts.length * .55); i ? g.lineTo(qx + desvio, qy + desvio) : g.moveTo(qx + desvio, qy + desvio); });
      g.stroke();
    };
    trazo('#2A1B10', 1.28, .8);       // sombra
    trazo('#4F3722', 1, 0);           // corteza
    trazo('#7A5A3A', .55, -.7);       // luz de arriba
    if(ancho > 2.2){ g.strokeStyle = '#2E1F12'; g.lineWidth = .7; for(let i = 1; i < pts.length - 1; i += 2){ g.beginPath(); g.moveTo(pts[i][0] - ancho * .2, pts[i][1] - 1); g.lineTo(pts[i + 1][0] + ancho * .15, pts[i + 1][1] + 1); g.stroke(); } }   // grietas
    const fin = pts[pts.length - 1];
    if(prof > 0){
      const hijas = prof > 1 ? 2 + (rng() < .5 ? 1 : 0) : 2;
      for(let h = 0; h < hijas; h++){
        const at = pts[Math.max(1, Math.floor(pts.length * (.45 + h * .25)))];
        rama(at[0], at[1], a + (h % 2 ? 1 : -1) * (.5 + rng() * .6), largo * (.55 + rng() * .15), ancho * .6, prof - 1);
      }
    } else puntas.push(fin);
  };
  for(let i = 0; i < 7; i++) rama(cx + (rng() - .5) * 5, cy + (rng() - .5) * 3, (i / 7) * Math.PI * 2 + rng() * .5, 26 + rng() * 6, 9.5, 3);   // ramas madre muy gruesas
  g.fillStyle = '#3E2A18'; g.beginPath(); g.ellipse(cx, cy, 9, 7.5, 0, 0, 6.3); g.fill();                                                   // cima del tronco
  g.fillStyle = '#5E442B'; g.beginPath(); g.ellipse(cx - 1.5, cy - 1.5, 6.5, 5, 0, 0, 6.3); g.fill();
  g.strokeStyle = '#2A1B10'; g.lineWidth = .8; for(let i = 0; i < 6; i++){ const a = i * 1.05; g.beginPath(); g.moveTo(cx + Math.cos(a) * 2, cy + Math.sin(a) * 2); g.lineTo(cx + Math.cos(a + .5) * 8, cy + Math.sin(a + .5) * 6.5); g.stroke(); }
  const hoja = (x, y, r) => {                                                     // racimo ralo de hojitas finas
    for(let i = 0; i < 5; i++){
      const a = rng() * 6.28, d = rng() * r, lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * .8;
      g.fillStyle = ['#6E9A52', '#86B060', '#4F7A3E', '#9CC274'][i % 4]; g.globalAlpha = .9;
      g.beginPath(); g.ellipse(lx, ly, 2.3 + rng() * 1.2, 1 + rng() * .5, rng() * 3.1, 0, 6.3); g.fill();
    }
    g.globalAlpha = 1;
  };
  puntas.forEach(([x, y]) => { if(rng() < .8) hoja(x, y, 5.5); });
  return COPA_HIST = {c, w: W, h: H};
}
function copaAlta(tipo, variante){
  const k = tipo + variante;
  if(ALTA_CACHE[k]) return ALTA_CACHE[k];
  const rng = rngSemilla(variante * 977 + tipo.charCodeAt(0) * 31 + 7);
  let W, H, c, g, ancla;   // ancla = y (en el lienzo) donde la copa toca el casillero
  if(tipo === 'arbol' || tipo === 'cerezo'){
    W = 28; H = 30; [c, g] = lienzoAlto(W, H);
    const pal = tipo === 'cerezo' ? {hoja: '#D9578A', claro: '#F9B6CC', medio: '#B84673', oscuro: '#8E2F57'} : {hoja: '#2F7C2C', claro: '#62BE52', medio: '#256B24', oscuro: '#164A18'};
    follaje(g, W, H, W / 2, 14.5, 12.6, 13.4, pal, rng, 9);
    if(tipo === 'cerezo'){ g.fillStyle = '#FFFFFF'; for(let i = 0; i < 9; i++){ g.globalAlpha = .75; g.beginPath(); g.arc(5 + rng() * 18, 4 + rng() * 18, .8 + rng() * .6, 0, 6.3); g.fill(); } g.globalAlpha = 1; }
    ancla = 28.5;
  } else if(tipo === 'algarrobo' || tipo === 'historico'){
    const gr = tipo === 'historico';
    W = gr ? 46 : 38; H = gr ? 44 : 36; [c, g] = lienzoAlto(W, H);
    const pal = {hoja: '#5F8A4A', claro: '#9CBF76', medio: '#4A7240', oscuro: '#2F4D2C'};
    g.fillStyle = '#4E3520'; g.fillRect(W / 2 - (gr ? 3 : 2), H - 16, gr ? 6 : 4, 16);   // tronco
    follaje(g, W, H, W / 2, H * .44, W * .46, H * .4, pal, rng, gr ? 12 : 10);
    ancla = H;
  } else if(tipo === 'cedro'){
    W = 22; H = 46; [c, g] = lienzoAlto(W, H);
    g.fillStyle = '#4E3520'; g.fillRect(W / 2 - 1.5, H - 9, 3, 9);
    const cols = ['#1B4D2A', '#22603A', '#2A7447', '#33885A'];
    for(let t = 0; t < 5; t++){                                 // pisos de la conífera, de abajo hacia arriba
      const y1 = H - 8 - t * 7.4, y0 = y1 - 11, w = 10.5 - t * 1.6;
      const gr = g.createLinearGradient(W / 2 - w, 0, W / 2 + w, 0);
      gr.addColorStop(0, cols[Math.min(3, t)]); gr.addColorStop(.45, '#3E9966'); gr.addColorStop(1, '#14402A');
      g.fillStyle = '#0F3320'; g.beginPath(); g.moveTo(W / 2, y0 - .8); g.lineTo(W / 2 + w + .9, y1 + .5); g.lineTo(W / 2 - w - .9, y1 + .5); g.closePath(); g.fill();
      g.fillStyle = gr; g.beginPath(); g.moveTo(W / 2, y0); g.lineTo(W / 2 + w, y1); g.lineTo(W / 2 - w, y1); g.closePath(); g.fill();
    }
    ancla = H;
  } else {   // palmera
    W = 34; H = 48; [c, g] = lienzoAlto(W, H);
    g.strokeStyle = '#8A6A44'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(W / 2 - 1, H); g.quadraticCurveTo(W / 2 + 4, H * .55, W / 2 + 1, 15); g.stroke();
    g.strokeStyle = '#5E4528'; g.lineWidth = 1; for(let y = H - 4; y > 18; y -= 4){ g.beginPath(); g.moveTo(W / 2 - 1 + (H - y) * .05, y); g.lineTo(W / 2 + 2 + (H - y) * .05, y - 1); g.stroke(); }
    for(let i = 0; i < 8; i++){                                  // hojas largas y caídas
      const a = (i / 8) * Math.PI * 2 + .2, lx = Math.cos(a) * 14, ly = Math.sin(a) * 6;
      g.strokeStyle = i % 2 ? '#2E8B3A' : '#3EA64B'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(W / 2 + 1, 15); g.quadraticCurveTo(W / 2 + 1 + lx * .6, 15 - 7 + ly * .3, W / 2 + 1 + lx, 15 + 3 + Math.abs(ly) * .8); g.stroke();
    }
    g.fillStyle = '#6B4A2A'; g.beginPath(); g.arc(W / 2 + 1, 16, 2.2, 0, 6.3); g.fill();
    ancla = H;
  }
  return ALTA_CACHE[k] = {c, w: W, h: H, ancla};
}
/* ---------- Edificios altos (misma capa que las copas) ----------
   Las construcciones del mapa son de 1 casillero de alto (una catedral = 1,7 m). Se dibujan como fachadas mucho más
   altas, hacia arriba, sin tocar el mapa ni la colisión (no se crea ningún espacio muerto). Si alguien camina detrás
   de la parte alta, el edificio se vuelve semitransparente, igual que los árboles. */
const EDIF_FAMILIAS = [['gobierno', 'GQ', 1], ['catedral', 'KJ', 5], ['cabildo', 'Dd', 3], ['municipalidad', '1', 3], ['concejo', '2', 2], ['terminal', '4', 2], ['torres', '5', 4], ['iglesia', 'I', 3], ['centro', 'pqrP', 1], ['adobe', 'h', 1], ['estacion', 'Y', 1]];
const EDIF_CACHE = {};   // por mapa: lista de {tipo, x0, y0, w, h, extra}
function edificiosDe(mapaId){
  if(EDIF_CACHE[mapaId]) return EDIF_CACHE[mapaId];
  const mapa = ADV_MAPS[mapaId], H = mapa.rows.length, W = mapa.cols, lista = [], visto = new Set();
  if(mapaId === 'overworld') for(const [tipo, chars, extra] of EDIF_FAMILIAS){
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
      if(!chars.includes(mapa.rows[y][x]) || visto.has(x + ',' + y)) continue;
      const pila = [[x, y]]; visto.add(x + ',' + y);
      let x0 = x, x1 = x, y0 = y, y1 = y;
      while(pila.length){
        const [a, b] = pila.pop();
        x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
        for(const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
          const nx = a + dx, ny = b + dy;
          if(nx >= 0 && ny >= 0 && nx < W && ny < H && chars.includes(mapa.rows[ny][nx]) && !visto.has(nx + ',' + ny)){ visto.add(nx + ',' + ny); pila.push([nx, ny]); }
        }
      }
      lista.push({tipo, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, extra});
    }
  }
  return EDIF_CACHE[mapaId] = lista;
}
function rectG(g, x, y, w, h, c0, c1){ const gr = g.createLinearGradient(x, y, x + w, y); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x, y, w, h); }
function ventana(g, x, y, w, h, marco){ g.fillStyle = marco; g.fillRect(x - .6, y - .6, w + 1.2, h + 1.2); const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#9CC7E8'); gr.addColorStop(1, '#3E6A93'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + .5, y + .5, w * .35, h * .3); }
function techoTejas(g, x, y, w, h, c0, c1, c2){ rectG(g, x, y, w, h, c0, c1); g.fillStyle = c2; for(let i = 2; i < h; i += 2.6) g.fillRect(x, y + i, w, .5); }
function puerta(g, x, y, w, h, c, arco){ g.fillStyle = c; if(arco){ g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.fill(); } else g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + w / 2 - .3, y + 2, .6, h - 2); }
function fachada(e){
  const k = e.tipo + e.w + 'x' + e.h + '/' + (e.x0 * 7 + e.y0 * 13) % 3;
  if(ALTA_CACHE[k]) return ALTA_CACHE[k];
  /* Municipalidad y Concejo Deliberante se dibujan con el estilo del Cabildo y de la Casa de Gobierno, con otro tono para distinguirlos */
  const ALIAS = {municipalidad: ['civico', null], concejo: ['civico', 'rgba(70,120,210,.16)'], terminal: ['estacion', 'rgba(60,170,110,.32)']}, tipo = ALIAS[e.tipo] ? ALIAS[e.tipo][0] : e.tipo;
  const base = e.h * ADV_PX, alto = base + e.extra * ADV_PX, W = e.w * ADV_PX + 6, H = alto + 8;
  const [c, g] = lienzoAlto(W, H);
  const x0 = 3, xr = W - 3, wb = xr - x0, yb = H;                // yb = piso (borde inferior del edificio)
  const sombraLado = (x, y, w, h) => { g.fillStyle = 'rgba(40,20,10,.16)'; g.fillRect(x, y, w, h); };
  const var_ = (e.x0 * 7 + e.y0 * 13) % 3;
  if(tipo === 'gobierno'){            // neoclásico: crema, columnata, frontón con bandera, techo azul pizarra
    const top = yb - alto + 9;
    rectG(g, x0, top + 5, wb, yb - top - 5, '#F3D9C6', '#DDBBA3');   // fachada rosada y crema (foto de la Casa de Gobierno)
    techoTejas(g, x0 - 2, top - 2, wb + 4, 8, '#B9C3CF', '#8E9AA9', 'rgba(255,255,255,.25)');   // mansarda de pizarra gris clara
    g.fillStyle = '#F7E9DA'; g.beginPath(); g.moveTo(W / 2 - 12, top + 5); g.lineTo(W / 2, top - 7); g.lineTo(W / 2 + 12, top + 5); g.closePath(); g.fill();   // frontón
    g.strokeStyle = '#B9A672'; g.lineWidth = .8; g.stroke();
    g.fillStyle = '#C0392B'; g.fillRect(W / 2 - .4, top - 14, .8, 8); g.fillStyle = '#74ACDF'; g.fillRect(W / 2 + .4, top - 14, 5, 1.6); g.fillStyle = '#FFF'; g.fillRect(W / 2 + .4, top - 12.4, 5, 1.6); g.fillStyle = '#74ACDF'; g.fillRect(W / 2 + .4, top - 10.8, 5, 1.6);   // bandera
    const cols = Math.max(4, Math.round(wb / 9));
    for(let i = 0; i < cols; i++){ const cx = x0 + 4 + i * ((wb - 8) / (cols - 1)); rectG(g, cx - 1.3, top + 8, 2.6, yb - top - 14, '#FFF8E4', '#CFC096'); }
    for(let r = 0; r < 2; r++) for(let i = 0; i < cols - 1; i++){ const cx = x0 + 4 + (i + .5) * ((wb - 8) / (cols - 1)); ventana(g, cx - 1.6, top + 11 + r * 11, 3.2, 6, '#FFF8E4'); }
    puerta(g, W / 2 - 2.5, yb - 12, 5, 12, '#5B3A22', true);
    g.fillStyle = '#C9B98A'; g.fillRect(x0 - 1, yb - 2, wb + 2, 2);
  } else if(tipo === 'catedral'){     // dos torres con campanario y cúpula, rosetón central
    const top = yb - alto + 4, tw = 12;
    rectG(g, x0 + 2, top + 22, wb - 4, yb - top - 22, '#EFE3C8', '#CDBB93');
    for(const tx of [x0, xr - tw]){
      rectG(g, tx, top + 8, tw, yb - top - 8, '#F4E9D0', '#C9B68B');
      g.fillStyle = '#8C5A3C'; g.beginPath(); g.moveTo(tx - 1, top + 9); g.lineTo(tx + tw / 2, top - 4); g.lineTo(tx + tw + 1, top + 9); g.closePath(); g.fill();   // aguja
      g.fillStyle = '#E8D9B0'; g.fillRect(tx + tw / 2 - .5, top - 9, 1, 6); g.fillRect(tx + tw / 2 - 2, top - 7.5, 4, 1);   // cruz
      puerta(g, tx + 3.5, top + 13, 5, 9, '#2E2118', true);
      ventana(g, tx + 4, top + 28, 4, 8, '#F7EBCB');
    }
    g.fillStyle = '#E3D2A6'; g.beginPath(); g.moveTo(x0 + 8, top + 22); g.lineTo(W / 2, top + 8); g.lineTo(xr - 8, top + 22); g.closePath(); g.fill();
    g.fillStyle = '#4E7A9A'; g.beginPath(); g.arc(W / 2, top + 26, 4.2, 0, 6.3); g.fill(); g.strokeStyle = '#F7EBCB'; g.lineWidth = .9; g.stroke();
    puerta(g, W / 2 - 3, yb - 14, 6, 14, '#4A2F1C', true);
  } else if(tipo === 'cabildo'){      // colonial: blanco con arcadas y torre de reloj, teja roja
    const top = yb - alto + 10;
    rectG(g, x0, top + 6, wb, yb - top - 6, '#FBF6EA', '#DDD3BC');
    techoTejas(g, x0 - 1.5, top, wb + 3, 7, '#B8553A', '#8E3F2B', 'rgba(0,0,0,.2)');
    const n = Math.max(3, Math.round(wb / 8));
    for(let i = 0; i < n; i++){ const cx = x0 + 3 + i * ((wb - 6) / (n - 1)) - 2.4; puerta(g, cx, yb - 12, 4.8, 12, '#8C7A5E', true); ventana(g, cx + 1, top + 11, 2.8, 5, '#FFF'); }
    rectG(g, W / 2 - 5, top - 12, 10, 18, '#FBF6EA', '#D5CAB0'); techoTejas(g, W / 2 - 6, top - 17, 12, 5, '#B8553A', '#8E3F2B', 'rgba(0,0,0,.2)');
    g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, top - 7, 3, 0, 6.3); g.fill(); g.strokeStyle = '#3B3A36'; g.lineWidth = .7; g.stroke();
    g.beginPath(); g.moveTo(W / 2, top - 7); g.lineTo(W / 2, top - 9); g.moveTo(W / 2, top - 7); g.lineTo(W / 2 + 1.6, top - 6.4); g.stroke();
  } else if(tipo === 'iglesia'){      // capilla blanca con campanario
    const top = yb - alto + 8;
    rectG(g, x0 + 1, top + 12, wb - 2, yb - top - 12, '#F7F1E3', '#D9CFB8');
    rectG(g, W / 2 - 4, top, 8, 14, '#F7F1E3', '#D2C7AE');
    g.fillStyle = '#9B4A32'; g.beginPath(); g.moveTo(W / 2 - 5, top + 1); g.lineTo(W / 2, top - 8); g.lineTo(W / 2 + 5, top + 1); g.closePath(); g.fill();
    g.fillStyle = '#E8D9B0'; g.fillRect(W / 2 - .4, top - 13, .8, 6); g.fillRect(W / 2 - 1.6, top - 11.4, 3.2, .8);
    puerta(g, W / 2 - 1.4, top + 4, 2.8, 5, '#2E2118', true);
    techoTejas(g, x0, top + 11, wb, 4, '#B8553A', '#8E3F2B', 'rgba(0,0,0,.2)');
    puerta(g, W / 2 - 2, yb - 8, 4, 8, '#4A2F1C', true);
  } else if(tipo === 'centro'){       // Centro Pokémon: techo rojo, paredes blancas, pokébola
    const top = yb - alto + 6;
    rectG(g, x0, top + 12, wb, yb - top - 12, '#FFFFFF', '#E1E4EA');
    techoTejas(g, x0 - 2, top, wb + 4, 14, '#E5484D', '#B8262C', 'rgba(255,255,255,.22)');
    g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, top + 7, 4, 0, 6.3); g.fill(); g.fillStyle = '#E5484D'; g.beginPath(); g.arc(W / 2, top + 7, 4, Math.PI, 0); g.fill();
    g.strokeStyle = '#2B2F3A'; g.lineWidth = .7; g.beginPath(); g.arc(W / 2, top + 7, 4, 0, 6.3); g.moveTo(W / 2 - 4, top + 7); g.lineTo(W / 2 + 4, top + 7); g.stroke();
    ventana(g, x0 + 3, top + 17, 5, 6, '#fff'); ventana(g, xr - 8, top + 17, 5, 6, '#fff');
    puerta(g, W / 2 - 3, yb - 10, 6, 10, '#6FA8DC', false);
  } else if(tipo === 'civico'){         // edificio público moderno (Municipalidad / Concejo): 3 pisos claros con bandas de ventanas, alero y bandera
    const top = yb - alto + 12;
    rectG(g, x0, top, wb, yb - top, '#EEE8DC', '#CDC4B2');
    g.fillStyle = '#9C9282'; g.fillRect(x0 - 1, top - 2, wb + 2, 3);                          // cornisa
    for(let r = 0; r < 3; r++){ const y = top + 5 + r * 9; g.fillStyle = '#2F4C6A'; g.fillRect(x0 + 3, y, wb - 6, 4.6);
      g.fillStyle = 'rgba(255,255,255,.38)'; for(let i = x0 + 5; i < xr - 4; i += 5) g.fillRect(i, y, 1, 4.6); }
    g.fillStyle = '#5A6470'; g.fillRect(W / 2 - 10, yb - 12, 20, 2.2);                        // alero de la entrada
    g.fillStyle = '#8FB8D8'; g.fillRect(W / 2 - 5, yb - 9.8, 10, 9.8); g.fillStyle = '#5E7F99'; g.fillRect(W / 2 - .4, yb - 9.8, .8, 9.8);
    g.fillStyle = '#C9CED6'; g.fillRect(xr - 5, top - 16, 1, 16);                              // mástil con la bandera
    g.fillStyle = '#74ACDF'; g.fillRect(xr - 4, top - 16, 6, 1.4); g.fillStyle = '#FFF'; g.fillRect(xr - 4, top - 14.6, 6, 1.4); g.fillStyle = '#74ACDF'; g.fillRect(xr - 4, top - 13.2, 6, 1.4);
  } else if(tipo === 'torres'){         // Torres del Alto: tres torres de departamentos, blancas con ventanas
    const top = yb - alto + 2, n = 3, ancho = (wb - 4) / n;
    for(let k = 0; k < n; k++){
      const tx = x0 + k * (ancho + 2), tt = top + (k === 1 ? 0 : 7);
      rectG(g, tx, tt, ancho, yb - tt, '#F4F4F0', '#C8CAC4');
      g.fillStyle = '#9EA3A8'; g.fillRect(tx - .5, tt - 1.5, ancho + 1, 2);
      g.fillStyle = '#3E5E7E'; for(let wy = tt + 4; wy < yb - 6; wy += 4) for(let wx = tx + 2; wx < tx + ancho - 2; wx += 3.2) g.fillRect(wx, wy, 1.8, 2);
    }
    puerta(g, W / 2 - 2, yb - 7, 4, 7, '#5B4B3A', false);
  } else if(tipo === 'estadio'){        // 23 de Agosto (el Lobo): tribuna blanca con franjas azules, techo gris y torres de luz
    const top = yb - alto + 8;
    rectG(g, x0, top + 8, wb, yb - top - 8, '#F1F4F9', '#C7CEDB');
    g.fillStyle = '#2A5FA8'; for(let i = 0; i < 3; i++) g.fillRect(x0, top + 13 + i * 6, wb, 2.4);
    rectG(g, x0 - 1, top + 4, wb + 2, 5, '#A3AEC0', '#6F7B8E');
    for(const tx of [x0 + 3, xr - 5]){ g.fillStyle = '#7D838D'; g.fillRect(tx, top - 8, 2, 20); g.fillStyle = '#FFF6C2'; g.fillRect(tx - 3, top - 12, 8, 4); g.fillStyle = '#E9D98A'; g.fillRect(tx - 3, top - 9.4, 8, .8); }
    for(let i = 0; i < 3; i++) puerta(g, W / 2 - 11 + i * 8, yb - 11, 6, 11, '#1D3557', true);
    g.fillStyle = '#1D3557'; g.fillRect(W / 2 - 12, top + 9.4, 24, 3.2); g.fillStyle = '#FFFFFF'; g.fillRect(W / 2 - 10, top + 10.4, 20, 1.2);
  } else if(tipo === 'estacion'){     // estación del Tren Solar
    const top = yb - alto + 8;
    rectG(g, x0, top + 7, wb, yb - top - 7, '#F1EADB', '#D5CDB8');
    techoTejas(g, x0 - 2, top, wb + 4, 8, '#E8631F', '#C24E12', 'rgba(255,255,255,.25)');
    ventana(g, x0 + 3, top + 12, 4, 5, '#fff'); ventana(g, xr - 7, top + 12, 4, 5, '#fff');
    g.fillStyle = '#2A2E36'; g.fillRect(W / 2 - 4, top + 2, 8, 3.4); g.fillStyle = '#FFD166'; g.fillRect(W / 2 - 3, top + 3, 6, 1.2);
    puerta(g, W / 2 - 2.2, yb - 9, 4.4, 9, '#3A4B5E', false);
  } else {                              // casa de adobe: ocre con techo plano y vigas
    const top = yb - alto + 4, tonos = [['#D9A66C', '#B98450'], ['#CF9A62', '#AE7A48'], ['#E0B07A', '#C08C58']][var_];
    rectG(g, x0, top + 4, wb, yb - top - 4, tonos[0], tonos[1]);
    g.fillStyle = '#9A6B3E'; g.fillRect(x0 - 1, top + 1, wb + 2, 4);
    g.fillStyle = '#6B4A2A'; for(let i = 0; i < Math.floor(wb / 5); i++) g.fillRect(x0 + 1.5 + i * 5, top + 3, 1.6, 2.4);   // cabezas de viga
    puerta(g, W / 2 - 2, yb - 8, 4, 8, '#5B3A22', false);
    if(wb > 20) ventana(g, x0 + 3, top + 10, 3.6, 4.2, '#7A5330');
    sombraLado(xr - 3, top + 5, 3, yb - top - 5);
  }
  if(ALIAS[e.tipo] && ALIAS[e.tipo][1]){ g.globalCompositeOperation = 'source-atop'; g.fillStyle = ALIAS[e.tipo][1]; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x0, yb - 1.2, wb, 1.2);
  return ALTA_CACHE[k] = {c, w: W, h: H, ancla: H, base, alto};
}
const ALTA_TIPOS = {'#': 'arbol', 'n': 'palmera', 'g': 'cedro', 's': 'algarrobo', 'A': 'historico'};
const altaAlfa = {};
/* ---------- Noche (Zeta 31/10) ----------
   Cuando es de noche en Jujuy (CLIMA.noche, que decide el servidor con el sol real) el mapa se cubre con un manto azul oscuro parejo y cada
   farol (también los dos de la puerta de cada guarida) deja un círculo de luz cálida. El manto sube y baja de a poco (atardecer/amanecer).
   Se dibuja en un canvas propio (#advNoche) a media resolución, con las mismas coordenadas que la capa de las copas. */
let nocheNivel = null, nocheT = 0;
const NOCHE_MANTO = 'rgba(6,12,50,.60)', LUZ_CACHE = {};
function luzCirculo(r, rgb, a){        // círculo de luz: parejo adentro y con borde suave (r en píxeles de mundo)
  const k = r + '|' + rgb + '|' + a;
  if(LUZ_CACHE[k]) return LUZ_CACHE[k];
  const c = document.createElement('canvas'), d = Math.ceil(r * 2) + 2; c.width = c.height = d;
  const g = c.getContext('2d'), gr = g.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.55, `rgba(${rgb},${(a * .85).toFixed(3)})`); gr.addColorStop(.85, `rgba(${rgb},${(a * .35).toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, d, d);
  return LUZ_CACHE[k] = c;
}
const FAROL_RADIO = 3.4 * ADV_PX;
/* ---------- Reflectores del Estadio 23 de Agosto (12/11 Zeta): 4 torres altas, una en cada esquina, que de noche alumbran
   bien toda la cancha y un poco afuera. reflectoresEstadio() da dónde está el foco de cada una y el centro de la cancha (px de mundo). */
function reflectoresEstadio(){
  if(reflectoresEstadio._r !== undefined) return reflectoresEstadio._r;
  const b = bloqueEstadio(); if(!b) return reflectoresEstadio._r = null;
  const A = b.afuera, C = b.cancha, T = ADV_PX;
  const cx = (C.x0 + C.x1 + 1) * T / 2, cy = (C.y0 + C.y1 + 1) * T / 2, rx = (C.x1 - C.x0 + 1) * T / 2, ry = (C.y1 - C.y0 + 1) * T / 2;
  const torres = [[A.x0, A.y0], [A.x1, A.y0], [A.x0, A.y1], [A.x1, A.y1]].map(([x, y]) => ({bx: x * T + 8, by: y * T + 13, fx: x * T + 8, fy: y * T + 13 - 30}));
  return reflectoresEstadio._r = {cx, cy, rx, ry, torres};
}
function dibujarReflectores(ctx, camX, camY, vw, vh){
  const R = reflectoresEstadio(); if(!R) return;
  for(const t of R.torres){
    const x = Math.round(t.bx - camX), y = Math.round(t.by - camY);
    if(x < -20 || x > vw + 20 || y < -4 || y - 40 > vh) continue;
    const haciaDer = t.fx < R.cx ? 1 : -1;
    pinta(ctx, 'rgba(0,0,0,.28)', x - 4, y, 9, 2);                         // sombra al pie
    pinta(ctx, '#5B616C', x - 3, y - 3, 7, 3);                             // base de hormigón
    pinta(ctx, '#8B929E', x - 1, y - 30, 3, 28);                           // el poste
    pinta(ctx, '#B9C0CB', x - 1, y - 30, 1, 28);
    for(let k = 0; k < 4; k++) pinta(ctx, '#6C727D', x - 2, y - 8 - k * 6, 5, 1);   // travesaños
    pinta(ctx, '#3D424B', x - 6, y - 38, 13, 9);                           // el panel de focos, inclinado hacia la cancha
    for(let i = 0; i < 3; i++) for(let j = 0; j < 2; j++) pinta(ctx, CLIMA.noche ? '#FFF6C8' : '#E6E9EE', x - 5 + i * 4, y - 37 + j * 4, 3, 3);
    pinta(ctx, '#2B2F36', haciaDer > 0 ? x + 6 : x - 7, y - 36, 1, 6);
  }
}
function nocheRender(mapa, camX, camY, vw, vh, kk, cw, chh){
  const cv = document.getElementById('advNoche');
  if(!cv) return;
  const ahora = performance.now(), objetivo = CLIMA.noche ? 1 : 0;
  if(nocheNivel === null) nocheNivel = objetivo;
  else nocheNivel += Math.max(-1, Math.min(1, objetivo - nocheNivel)) * Math.min(.05, (ahora - nocheT) / 1000 / 40);   // ~40 s de atardecer/amanecer
  nocheT = ahora;
  if(advMapa !== 'overworld' || nocheNivel < .01){ if(cv.style.display !== 'none') cv.style.display = 'none'; return; }
  const f = nocheNivel, sc = .5, w = Math.ceil(cw * sc), h = Math.ceil(chh * sc);
  if(cv.style.display !== 'block') cv.style.display = 'block';
  if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
  g.setTransform(kk * sc, 0, 0, kk * sc, 0, 0);
  g.globalAlpha = f; g.fillStyle = NOCHE_MANTO; g.fillRect(0, 0, vw, vh); g.globalAlpha = 1;      // el manto
  const luces = [];
  const x0 = Math.max(0, Math.floor(camX / ADV_PX) - 4), x1 = Math.min(mapa.cols - 1, Math.ceil((camX + vw) / ADV_PX) + 4);
  const y0 = Math.max(0, Math.floor(camY / ADV_PX) - 4), y1 = Math.min(mapa.rows.length - 1, Math.ceil((camY + vh) / ADV_PX) + 4);
  for(let y = y0; y <= y1; y++){ const fila = mapa.rows[y]; for(let x = x0; x <= x1; x++) if(fila[x] === 'l') luces.push([x * ADV_PX - camX + 8, y * ADV_PX - camY + 4]); }
  if(typeof GUARIDAS !== 'undefined') for(const gu of GUARIDAS){          // los dos faroles de la puerta de cada guarida
    const dx = gu.puerta[0] * ADV_PX - camX, dy = gu.puerta[1] * ADV_PX - camY;
    luces.push([dx - 1.5, dy + 3], [dx + 17.5, dy + 3]);
  }
  const parp = 1 + Math.sin(ahora / 260) * .025;
  for(const [x, y] of luces){
    const r = FAROL_RADIO * parp;
    g.globalCompositeOperation = 'destination-out';      // el círculo deja ver el mapa más claro…
    const hoyo = luzCirculo(r, '255,255,255', .6 * f); g.drawImage(hoyo, x - hoyo.width / 2, y - hoyo.height / 2);
    g.globalCompositeOperation = 'source-over';          // …y se le suma un tono cálido
    const calido = luzCirculo(r, '255,200,100', .2 * f); g.drawImage(calido, x - calido.width / 2, y - calido.height / 2);
  }
  /* los 4 reflectores del estadio: la cancha queda bien iluminada (y un poco alrededor) y se ven los haces desde cada torre */
  const RF = reflectoresEstadio();
  if(RF && RF.cx - camX > -RF.rx * 2.2 && RF.cx - camX < vw + RF.rx * 2.2 && RF.cy - camY > -RF.ry * 3 && RF.cy - camY < vh + RF.ry * 3){
    const ox = RF.cx - camX, oy = RF.cy - camY, rad = Math.max(RF.rx, RF.ry) + ADV_PX * 2.6;
    g.save(); g.translate(ox, oy); g.scale(1, (RF.ry + ADV_PX * 2.6) / rad);
    g.globalCompositeOperation = 'destination-out';
    let gr = g.createRadialGradient(0, 0, rad * .45, 0, 0, rad);
    gr.addColorStop(0, `rgba(255,255,255,${.92 * f})`); gr.addColorStop(.72, `rgba(255,255,255,${.7 * f})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rad, 0, 7); g.fill();
    g.restore();
    g.globalCompositeOperation = 'source-over';
    for(const t of RF.torres){
      const lx = t.fx - camX, ly = t.fy - 4 - camY, tx = ox + (t.fx - RF.cx) * .28, ty = oy + (t.fy + 30 - RF.cy) * .28;
      const dx = tx - lx, dy = ty - ly, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ab = RF.ry * .95;
      const haz = g.createLinearGradient(lx, ly, tx, ty);
      haz.addColorStop(0, `rgba(255,246,205,${.5 * f})`); haz.addColorStop(.6, `rgba(255,246,205,${.16 * f})`); haz.addColorStop(1, 'rgba(255,246,205,0)');
      g.fillStyle = haz; g.beginPath(); g.moveTo(lx - nx * 3, ly - ny * 3); g.lineTo(lx + nx * 3, ly + ny * 3); g.lineTo(tx + nx * ab, ty + ny * ab); g.lineTo(tx - nx * ab, ty - ny * ab); g.closePath(); g.fill();
      g.globalCompositeOperation = 'destination-out';
      const hoyo = luzCirculo(FAROL_RADIO * .8, '255,255,255', .8 * f); g.drawImage(hoyo, lx - hoyo.width / 2, ly - hoyo.height / 2);
      g.globalCompositeOperation = 'source-over';
      const brillo = luzCirculo(FAROL_RADIO * .55, '255,244,190', .55 * f); g.drawImage(brillo, lx - brillo.width / 2, ly - brillo.height / 2);
    }
  }
  g.globalCompositeOperation = 'source-over';
  camGuia.x = camX; camGuia.y = camY; dibujarGuiaIncursion(g);   // la flecha de las incursiones va arriba del manto
}

/* 14/11: las copas y fachadas están pre-dibujadas a 4 px por píxel de mundo y se achicaban con calidad "alta" en CADA cuadro
   (decenas por cuadro): era lo más caro de toda la Aventura. Ahora se achican UNA vez al tamaño exacto de la pantalla
   (misma calidad alta) y cada cuadro sólo se copian 1:1. Se ven igual. */
function altaPintar(g, s, dx, dy, kk){
  if(s._kk !== kk){
    const w = Math.max(1, Math.round(s.w * kk)), h = Math.max(1, Math.round(s.h * kk));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(s.c, 0, 0, w, h);
    s._e = c; s._kk = kk;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(s._e, Math.round(dx * kk), Math.round(dy * kk));
  g.setTransform(kk, 0, 0, kk, 0, 0);
}
function advAltoRender(mapa, camX, camY, vw, vh, kk, cw, chh, tapa){
  const cv = document.getElementById('advAlto');
  if(!cv) return;
  if(cv.width !== cw || cv.height !== chh){ cv.width = cw; cv.height = chh; }
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  if(advMapa !== 'overworld') return;   // las letras de la cueva significan otra cosa
  g.setTransform(kk, 0, 0, kk, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const x0 = Math.max(0, Math.floor(camX / ADV_PX) - 2), x1 = Math.min(mapa.cols - 1, Math.ceil((camX + vw) / ADV_PX) + 2);
  const y0 = Math.max(0, Math.floor(camY / ADV_PX) - 1), y1 = Math.min(mapa.rows.length - 1, Math.ceil((camY + vh) / ADV_PX) + 4);
  const vistos = {};
  for(const e of edificiosDe('overworld')){
    const f = fachada(e);
    const dx = e.x0 * ADV_PX - camX - 3, dy = (e.y0 + e.h) * ADV_PX - camY - f.h;
    if(dx > vw + 8 || dx + f.w < -8 || dy > vh + 8 || dy + f.h < -8) continue;
    let alvo = 1;
    const altoSobre = f.h - f.base;   // la parte que sobresale por encima del casillero original
    for(const t of tapa){ if(t.x1 > dx + 1 && t.x0 < dx + f.w - 1 && t.y1 > dy + 2 && t.y0 < dy + altoSobre - 2){ alvo = .4; break; } }
    const key = 'e' + e.x0 + ',' + e.y0;
    const a = altaAlfa[key] === undefined ? alvo : altaAlfa[key] + (alvo - altaAlfa[key]) * .3;
    vistos[key] = a;
    g.globalAlpha = a;
    altaPintar(g, f, dx, dy, kk);
  }
  for(let y = y0; y <= y1; y++){
    const fila = mapa.rows[y];
    for(let x = x0; x <= x1; x++){
      let tipo = ALTA_TIPOS[fila[x]];
      if(!tipo || tipo === 'historico') continue;   // el histórico se dibuja una sola vez, abajo
      if(tipo === 'algarrobo' && ((x + y) & 1)) continue;   // las plazas son densas: una de cada dos, así no se amontonan las copas
      const r = ruido(x, y, 91), v = Math.floor(ruido(x, y, 17) * 4);
      if(tipo === 'arbol' && r > .78) tipo = 'cerezo';
      const copa = copaAlta(tipo, v);
      const ox = x * ADV_PX - camX, oy = y * ADV_PX - camY;
      const dx = ox + 8 - copa.w / 2, dy = oy + 11.5 - copa.ancla;
      // ¿hay alguien detrás de la copa? entonces se hace transparente (suave)
      let alvo = 1;
      for(const t of tapa){ if(t.x1 > dx + 2 && t.x0 < dx + copa.w - 2 && t.y1 > dy + 2 && t.y0 < dy + copa.ancla - 2 && t.pie < oy + 12){ alvo = .38; break; } }
      const key = x + ',' + y;
      const a = altaAlfa[key] === undefined ? alvo : altaAlfa[key] + (alvo - altaAlfa[key]) * .3;
      vistos[key] = a;
      g.globalAlpha = a;
      altaPintar(g, copa, dx, dy, kk);
    }
  }
  for(const A of ALGARROBOS){                          // Algarrobo Histórico: UNA copa enorme sobre toda la reja
    const copa = copaHistorica();
    const dx = A[0] * ADV_PX - camX - copa.w / 2, dy = A[1] * ADV_PX - camY - copa.h / 2 - 8;
    if(dx > vw + 8 || dx + copa.w < -8 || dy > vh + 8 || dy + copa.h < -8) continue;
    let alvo = 1;
    for(const t of tapa){ if(t.x1 > dx + 8 && t.x0 < dx + copa.w - 8 && t.y1 > dy + 8 && t.y0 < dy + copa.h - 14){ alvo = .38; break; } }
    const key = 'h' + A[0] + ',' + A[1];
    const a = altaAlfa[key] === undefined ? alvo : altaAlfa[key] + (alvo - altaAlfa[key]) * .3;
    vistos[key] = a; g.globalAlpha = a;
    altaPintar(g, copa, dx, dy, kk);
  }
  g.globalAlpha = 1;
  for(const k in altaAlfa) delete altaAlfa[k];
  Object.assign(altaAlfa, vistos);
  dibujarPuertasGuaridas(g, camX, camY, vw, vh);
  if(typeof dibujarDuoLugares === 'function') dibujarDuoLugares(g, camX, camY, vw, vh);
  camGuia.x = camX; camGuia.y = camY;
  if(!(nocheNivel >= .01)) dibujarGuiaIncursion(g);     // de noche la flecha se dibuja arriba del manto (nocheRender)
}

/* Realce del piso (cada cuadro, sólo lo que se ve): sombras suaves de árboles, montañas y edificios,
   y brillos que se mueven en el agua. El mapa de fondo sigue siendo el de siempre. */
const ALTO_SOMBRA = {'#': [9.5, 3.4, .30], 'H': [11, 3.4, .30], 'G': [11, 3.6, .30], 'K': [11, 3.6, .30], 'D': [11, 3.6, .30], 'I': [11, 3.6, .30],
  'O': [9, 3, .28], '^': [11, 3.6, .30], 'Z': [11, 3.6, .30], 'V': [11, 3.6, .30], 'M': [10, 3.4, .26], 'T': [8, 2.6, .26], 'i': [5.5, 2, .24], 'p': [10, 3, .26], 'q': [10, 3, .26], 'r': [10, 3, .26]};
const SOMBRA_ESC = 4, SOMBRAS_C = {};
function spriteSombra(ch, sh){
  if(SOMBRAS_C[ch]) return SOMBRAS_C[ch];
  const rx = sh[0], ry = sh[1], w = Math.ceil(rx * 2 * SOMBRA_ESC) + 2, h = Math.ceil(ry * 2 * SOMBRA_ESC) + 2;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.translate(w / 2, h / 2); g.scale(SOMBRA_ESC, SOMBRA_ESC);
  sombraSuave(g, 0, 0, rx, ry, sh[2]);
  return SOMBRAS_C[ch] = c;
}
const OLA_COLOR = [.14, .22, .30, .38].map(a => `rgba(235,248,255,${a})`);
function advRealce(ctx, mapa, camX, camY, vw, vh){
  const t = Date.now() / 1000, olas = [];
  ctx.imageSmoothingEnabled = true;
  const x0 = Math.max(0, Math.floor(camX / ADV_PX) - 1), x1 = Math.min(mapa.cols - 1, Math.ceil((camX + vw) / ADV_PX) + 1);
  const y0 = Math.max(0, Math.floor(camY / ADV_PX) - 1), y1 = Math.min(mapa.rows.length - 1, Math.ceil((camY + vh) / ADV_PX) + 1);
  for(let y = y0; y <= y1; y++){
    const fila = mapa.rows[y], abajo = mapa.rows[y + 1];
    for(let x = x0; x <= x1; x++){
      const ch = fila[x], ox = x * ADV_PX - camX, oy = y * ADV_PX - camY;
      const sh = ALTO_SOMBRA[ch];
      if(sh && !(abajo && ALTO_SOMBRA[abajo[x]])){   // cae hacia abajo y un poco a la derecha
        const sp = spriteSombra(ch, sh);   // 13/11: sombra ya pintada una vez (antes: un degradado nuevo por árbol por cuadro)
        ctx.drawImage(sp, ox + 9 - sp.width / 2 / SOMBRA_ESC, oy + ADV_PX + 1.5 - sp.height / 2 / SOMBRA_ESC, sp.width / SOMBRA_ESC, sp.height / SOMBRA_ESC);
      }
      else if(ch === '~'){
        const f = (x * 7 + y * 13) % 5, ph = t * .9 + x * 1.3 + y * .7;
        for(let k = 0; k < 2; k++){
          const a = (Math.sin(ph + k * 2.4) + 1) / 2;
          if(a < .35) continue;
          const nivel = Math.min(3, Math.floor((a - .35) / .65 * 4));   // 13/11: 4 niveles de brillo, un solo trazo por nivel (antes: un trazo y un color nuevos por cada ola)
          const ex = ox + 3 + ((f * 3 + k * 7) % 11), ey = oy + 4 + ((f * 5 + k * 6) % 9);
          (olas[nivel] || (olas[nivel] = [])).push(ex, ey);
        }
      }
    }
  }
  for(let n = 0; n < olas.length; n++){
    const L = olas[n]; if(!L) continue;
    ctx.fillStyle = OLA_COLOR[n]; ctx.beginPath();
    for(let i = 0; i < L.length; i += 2){ ctx.moveTo(L[i] + 2.3, L[i + 1]); ctx.ellipse(L[i], L[i + 1], 2.3, .55, 0, 0, Math.PI * 2); }
    ctx.fill();
  }
  ctx.imageSmoothingEnabled = false;
}

function advRender(){
  advRepone();
  const cv = document.getElementById('advMap');
  const mapa = ADV_MAPS[advMapa];
  const anchoCss = cv.clientWidth  || window.innerWidth;
  const altoCss  = cv.clientHeight || window.innerHeight;
  const dprE = advDprLienzo();
  /* cada píxel de mundo = un número ENTERO de píxeles del dispositivo: el piso queda parejo y nítido */
  const escala = Math.max(1, Math.round(advEscala(anchoCss, altoCss) * dprE)) / dprE;

  /* Resolución real de pantalla: el canvas tiene los píxeles del dispositivo y el dibujo se hace en
     "píxeles de mundo" con una transformación. Así los personajes y los Pokémon salen nítidos (no
     achicados a 14 px) y las sombras y la luz son suaves; el piso sigue siendo pixel art. */
  const dpr = dprE;
  const vw = Math.ceil(anchoCss / escala);
  const vh = Math.ceil(altoCss  / escala);
  const cw = Math.round(anchoCss * dpr), chh = Math.round(altoCss * dpr);
  if(cv.width !== cw || cv.height !== chh){ cv.width = cw; cv.height = chh; }
  const pix = advNivel > 0 ? 'pixelated' : '';   // nivel liviano: el lienzo es más chico y se agranda SIN desenfoque (queda nítido, estilo píxel)
  if(cv._pix !== pix){ cv._pix = pix; cv.style.imageRendering = pix; const al = document.getElementById('advAlto'); if(al) al.style.imageRendering = pix; }
  const kk = escala * dpr;

  // durante el avistamiento la cámara no sigue solo al jugador: se centra
  // en el punto medio entre el jugador y el altar, para que entren los dos.
  const avist = avistamientoActivo();
  const centroX = avist ? (advPx + 8 + avist.x * ADV_PX + 8) / 2 : advPx + 8;
  const centroY = avist ? (advPy + 8 + avist.y * ADV_PX + 8) / 2 : advPy + 8;

  const mundoW = mapa.cols * ADV_PX, mundoH = mapa.rows.length * ADV_PX;
  let camX = Math.round(centroX - vw / 2);
  let camY = Math.round(centroY - vh / 2);
  camX = mundoW <= vw ? Math.round((mundoW - vw) / 2) : Math.max(0, Math.min(mundoW - vw, camX));
  camY = mundoH <= vh ? Math.round((mundoH - vh) / 2) : Math.max(0, Math.min(mundoH - vh, camY));

  const ctx = cv.getContext('2d');
  ctx.setTransform(kk, 0, 0, kk, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0B1020';
  ctx.fillRect(0, 0, vw + 1, vh + 1);
  advPintarFondo(ctx, advFondo(advMapa), camX, camY, vw, vh);
  advRealce(ctx, mapa, camX, camY, vw, vh);   // sombras, brillos del agua y luz sobre el piso

  // pokébolas tiradas en el piso (las que todavía no levantó)
  const objetos = [];
  /* 03/11: sólo se miran los casilleros que entran en pantalla (antes se recorría TODO el mapa en cada cuadro y el juego iba lento en los celulares) */
  const vx0 = Math.max(0, Math.floor((camX - 16) / ADV_PX) - 1), vx1 = Math.ceil((camX + vw) / ADV_PX) + 1;
  const vy0 = Math.max(0, Math.floor((camY - 16) / ADV_PX) - 1), vy1 = Math.min(mapa.rows.length - 1, Math.ceil((camY + vh) / ADV_PX) + 1);
  for(let y = vy0; y <= vy1; y++){
    const fila = mapa.rows[y];
    for(let x = vx0, xf = Math.min(fila.length - 1, vx1); x <= xf; x++){
      const t = ADV_TILE[fila.charAt(x)];
      if(!t || !t.item || advTomados.has(advMapa + ':' + x + ',' + y)) continue;
      const px0 = x * ADV_PX - camX, py0 = y * ADV_PX - camY;
      if(px0 < -16 || py0 < -16 || px0 > vw || py0 > vh) continue;
      objetos.push({tipo: t.item === 'moneda' ? 'moneda' : bolaDelPiso(x, y), px: px0, py: py0});
    }
  }
  calabazasDelEvento().forEach(({x, y}) => {
    const px0 = x * ADV_PX - camX, py0 = y * ADV_PX - camY;
    if(px0 >= -16 && py0 >= -16 && px0 <= vw && py0 <= vh) objetos.push({tipo: 'calabaza', px: px0, py: py0});
  });
  sincronizarObjetos(objetos, escala);

  if(legendarioVisible && legendarioVisible.mapa === advMapa && Date.now() < legendarioVisible.hasta){
    dibujarLegendario(ctx, legendarioVisible.p, legendarioVisible.x * ADV_PX - camX, legendarioVisible.y * ADV_PX - camY);
  } else if(legendarioVisible && Date.now() >= legendarioVisible.hasta){
    const p = legendarioVisible.p;
    legendarioVisible = null;
    advMensaje(`💨 <b>${p.name}</b> se fue antes de que llegaras.`);
  }

  salvajesVencer();
  const sprites = [];
  salvajesActivos().forEach(sv => {
    dibujarSalvaje(ctx, sv, sv.x * ADV_PX - camX, sv.y * ADV_PX - camY);
    sprites.push({p: sv.p, px: sv.x * ADV_PX - camX, py: sv.y * ADV_PX - camY, parpadea: sv.hasta - Date.now() < 5000});
  });
  if(legendarioVisible && legendarioVisible.mapa === advMapa && Date.now() < legendarioVisible.hasta)
    sprites.push({p: legendarioVisible.p, px: legendarioVisible.x * ADV_PX - camX, py: legendarioVisible.y * ADV_PX - camY, mult: 1.3, flota: true});
  companeroActualizar(camX, camY);
  { const cs = companeroSprite(); sincronizarSprites(cs ? [cs] : [], escala, 'advCompa'); if(cs){ sombraSuave(ctx, Math.round(cs.px + 8), Math.round(cs.py + 15), cs.vuela ? 3.6 : 4.4, cs.vuela ? 1.3 : 1.7, cs.vuela ? .28 : .38); } }
  sincronizarSprites(sprites, escala);

  if(advMapa === 'overworld') dibujarTren(ctx, camX, camY, vw, vh);
  if(advMapa === 'overworld') dibujarGuaridas(ctx, camX, camY, vw, vh);
  if(advMapa === 'overworld') dibujarReflectores(ctx, camX, camY, vw, vh);
  botonIncursion();
  if(typeof dibujarOtros === 'function') dibujarOtros(ctx, camX, camY, vw, vh, escala);   // Aventura en vivo (servidor.js)
  dibujarJugador(ctx, advPx - camX, advPy - camY);
  if(typeof pescaDibujar === 'function') pescaDibujar(ctx, camX, camY);   // caña, boya y chispas de la pesca (servidor.js)
  // quiénes pueden quedar tapados por una copa: yo y los Pokémon salvajes (los demás entrenadores también)
  const tapa = [{x0: advPx - camX + 1, x1: advPx - camX + 15, y0: advPy - camY - 2, y1: advPy - camY + 16, pie: advPy - camY + 16}];
  sprites.forEach(sp => tapa.push({x0: sp.px - 1, x1: sp.px + 17, y0: sp.px === undefined ? 0 : sp.py - 8, y1: sp.py + 15, pie: sp.py + 15}));
  if(typeof MUNDO !== 'undefined' && MUNDO.otros) for(const id in MUNDO.otros){ const o = MUNDO.otros[id]; if(o.m === advMapa) tapa.push({x0: o.x - camX + 1, x1: o.x - camX + 15, y0: o.y - camY - 2, y1: o.y - camY + 16, pie: o.y - camY + 16}); }
  advAltoRender(mapa, camX, camY, vw, vh, kk, cw, chh, tapa);
  nocheRender(mapa, camX, camY, vw, vh, kk, cw, chh);
  dibujarMini();
  advDibujado = true;
}

/* ---------- Minimapa ----------
   Versión chiquita del mundo (2 px por casillero) con las fronteras marcadas y
   un punto donde estás. Sirve para saber en qué región andás. */
let advMiniFondo = null;
const MINI_PX = 2;

function miniFondo(){
  if(advMiniFondo) return advMiniFondo;
  const mapa = ADV_MAPS.overworld;
  const cv = document.createElement('canvas');
  cv.width = mapa.cols * MINI_PX;
  cv.height = mapa.rows.length * MINI_PX;
  const ctx = cv.getContext('2d');
  const color = {'~':'#2C68C8', 'a':'#E8D9A8', 'B':'#8A5F35', '#':'#2E7A2C', '"':'#2F7A2A',
                 '^':'#8E8C82', 'V':'#54301F', 'F':'#6F3E21', '%':'#B5481F', '.':'#C6AC7C', 'P':'#C0392B',
                 'p':'#C0392B', 'q':'#C0392B', 'r':'#EFE7D5', 'C':'#151420', 'L':'#C6A6FF',
                 'T':'#C0392B', 'v':'#6B5A44', 'Y':'#3B66A1', 'i':'#B98A50', 'b':'#FFFFFF', 'c':'#F0B400'};
  mapa.rows.forEach((fila, y) => {
    [...fila].forEach((ch, x) => {
      ctx.fillStyle = color[ch] || '#4E9E33';
      ctx.fillRect(x * MINI_PX, y * MINI_PX, MINI_PX, MINI_PX);
    });
  });
  // líneas de frontera + inicial de cada región
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for(let i = 1; i < 3; i++){ ctx.fillRect(i * GRILLA.ancho * MINI_PX, 0, 1, cv.height); ctx.fillRect(0, i * GRILLA.alto * MINI_PX, cv.width, 1); }
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.65)';
  ctx.textAlign = 'center';
  [['U', 27, 14], ['K', 81, 14], ['S', 135, 14], ['H', 27, 134], ['C', 81, 134], ['J', 135, 134], ['A', 81, 254]].forEach(([letra, col, fila]) => {
    ctx.strokeText(letra, col * MINI_PX, fila * MINI_PX); ctx.fillText(letra, col * MINI_PX, fila * MINI_PX);
  });
  advMiniFondo = cv;
  return cv;
}

function dibujarMini(){
  const cv = document.getElementById('advMini');
  if(!cv) return;
  if(advMapa !== 'overworld'){ cv.hidden = true; return; }   // adentro de la cueva no sirve
  cv.hidden = false;
  const fondoMini = miniFondo();
  if(cv.width !== fondoMini.width || cv.height !== fondoMini.height){ cv.width = fondoMini.width; cv.height = fondoMini.height; }   // el lienzo tiene que medir lo mismo que el mapa
  if(!cv._tocable){
    cv._tocable = true;
    cv.addEventListener('pointerdown', ev => ev.stopPropagation());
    cv.addEventListener('click', ev => { ev.stopPropagation(); cv.classList.toggle('grande'); });
  }
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.drawImage(fondoMini, 0, 0);
  const px = (advPx / ADV_PX) * MINI_PX, py = (advPy / ADV_PX) * MINI_PX;
  const te = trenEstado(Date.now());
  ctx.fillStyle = '#E8631F'; ctx.fillRect(te.x * MINI_PX - 3, te.y * MINI_PX - 3, 6, 6);        // el tren en el minimapa
  /* guaridas con la incursión abierta: ⚔️ con aro dorado que late */
  if(typeof GUARIDAS !== 'undefined'){
    const lat = (Math.sin(Date.now() / 300) + 1) / 2, ahoraMini = Date.now();
    for(const gu of GUARIDAS){
      if(!aperturaIncursion(cfgIncursion(gu.region), ahoraMini).abierta) continue;
      const gx = (gu.puerta[0] + .5) * MINI_PX, gy = (gu.puerta[1] - 2) * MINI_PX;
      ctx.fillStyle = `rgba(255,210,70,${(.35 + .3 * lat).toFixed(2)})`; ctx.beginPath(); ctx.arc(gx, gy, 14 + lat * 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#B3212C'; ctx.beginPath(); ctx.arc(gx, gy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('⚔', gx, gy + 1);
    }
  }
  /* los otros que están en la Aventura (personas y bots): puntos celestes; vos: punto rojo con aro blanco que late */
  if(typeof MUNDO !== 'undefined' && MUNDO.otros){
    for(const id in MUNDO.otros){
      const o = MUNDO.otros[id];
      if(o.m !== 'overworld') continue;
      const ox = (o.x / ADV_PX) * MINI_PX, oy = (o.y / ADV_PX) * MINI_PX;
      const npc = !!o.npc;   // 14/11: los NPC y los líderes de gimnasio se ven ROJOS (los jugadores, celestes)
      ctx.fillStyle = '#0B1020'; ctx.beginPath(); ctx.arc(ox, oy, npc ? 4.2 : 8.5, 0, Math.PI * 2); ctx.fill();   // 14/11 Zeta: los rojos más chicos (2.ª vuelta)
      ctx.fillStyle = npc ? '#FF2D3A' : '#19E0FF'; ctx.beginPath(); ctx.arc(ox, oy, npc ? 2.9 : 6.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  const latido = (Math.sin(Date.now() / 260) + 1) / 2;
  ctx.fillStyle = `rgba(255,255,255,${(.25 + .25 * latido).toFixed(2)})`;
  ctx.beginPath(); ctx.arc(px, py, 16 + latido * 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0B1020'; ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(px, py, 9.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#E5232B'; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
}

/* Hay una cueva por región y todas dan al mismo interior, así que se guarda
   por dónde se bajó para devolver al jugador a ESA entrada. */
let advVuelta = null;

function advIrA(mapaId){
  if(mapaId === 'cueva'){
    advVuelta = {x:advX, y:advY, region:advRegion};
    advMapa = 'cueva';
    const boca = advBuscarTile('cueva', 'E');
    advPonerEn(boca.x, boca.y + 1);
    advMensaje('🕳️ Entraste a la <b>Cueva Secreta</b>. Dicen que al fondo hay un altar…');
  } else if(mapaId === 'mina'){
    advVuelta = {x:advX, y:advY, region:advRegion};
    advMapa = 'mina';
    const boca = advBuscarTile('mina', 'E');
    advPonerEn(boca.x, boca.y + 1);
    advMensaje('⛏️ Entraste a una <b>Mina de Minerales</b>. Acá abundan los Pokémon de roca, tierra y acero.');
  } else {
    advMapa = 'overworld';
    const v = advVuelta || advBuscarTile('overworld', '@');
    const libre = advLugarLibre(v.x, v.y);
    advPonerEn(libre.x, libre.y);
    advRegion = regionDe(advX, advY);
    advMensaje('☀️ Volviste a la superficie');
  }
  advZonaActual = '';
  advRender();
}

function advPonerEn(x, y){
  const t = advTileEn(x, y);
  if(!t || !t.walk){ const libre = advLugarLibre(x, y); x = libre.x; y = libre.y; }
  advX = x; advY = y;
  advPx = x * ADV_PX; advPy = y * ADV_PX;
  rastroReiniciar();
  if(advMapa === 'overworld') advRegion = regionDe(x, y);
}

/* Casillero caminable al lado de (x,y) que NO sea una puerta: al volver de la
   cueva, caer justo sobre la entrada te hacía entrar de nuevo, en bucle.
   22/11 (cueva "a la izquierda" donde se quedaban atrapados): la mina de (115,184) está rodeada de montaña y el casillero de abajo
   es un pasillo cerrado cuya única salida es la propia entrada: al salir caías ahí y pisarla te volvía a meter. Ahora, en la superficie,
   sólo se elige un casillero CONECTADO con el resto del mapa sin pasar por ninguna entrada (si el de al lado no lo es, el más cercano que sí). */
let ADV_CONEXO = null;
function advConexoSuperficie(){
  if(ADV_CONEXO) return ADV_CONEXO;
  const guardar = advMapa; advMapa = 'overworld';
  try{
    const ini = advBuscarTile('overworld', '@'), vis = new Set([ini.x + ',' + ini.y]), cola = [[ini.x, ini.y]];
    while(cola.length){
      const [x, y] = cola.pop();
      for(const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
        if(vis.has(k)) continue;
        const t = advTileEn(nx, ny);
        if(!t || !t.walk || t.entra) continue;
        vis.add(k); cola.push([nx, ny]);
      }
    }
    ADV_CONEXO = vis;
  } finally { advMapa = guardar; }
  return ADV_CONEXO;
}
function advLugarLibre(x, y){
  const cerca = [[0,1], [0,-1], [-1,0], [1,0], [1,1], [-1,1], [0,2]];
  const conexo = advMapa === 'overworld' ? advConexoSuperficie() : null;
  for(const [dx, dy] of cerca){
    const t = advTileEn(x + dx, y + dy);
    if(t && t.walk && !t.entra && (!conexo || conexo.has((x + dx) + ',' + (y + dy)))) return {x:x + dx, y:y + dy};
  }
  if(conexo){   // ninguno de los de al lado sirve: el casillero conectado más cercano
    let mejor = null, md = 1e9;
    for(let r = 1; r <= 14 && !mejor; r++){
      for(let dy = -r; dy <= r; dy++) for(let dx = -r; dx <= r; dx++){
        if(Math.max(Math.abs(dx), Math.abs(dy)) !== r || !conexo.has((x + dx) + ',' + (y + dy))) continue;
        const d = dx * dx + dy * dy; if(d < md){ md = d; mejor = {x:x + dx, y:y + dy}; }
      }
    }
    if(mejor) return mejor;
  }
  return {x, y:y + 1};
}

function advOcupado(){
  return document.getElementById('encOverlay').classList.contains('show')
      || document.getElementById('shopOverlay').classList.contains('show')
      || document.getElementById('overlay').classList.contains('show')
      || document.getElementById('specialOverlay').classList.contains('show');
  // el avistamiento YA NO frena al jugador: hay que caminar hasta el altar
}

/* ---------- Motor de movimiento ----------
   El jugador se mueve en píxeles, no de a casilleros. La caja de choque son
   los pies (10x7): así se puede pasar rozando un árbol, como en los cenitales
   de consola, en vez de quedar trabado por la cabeza. */
const ADV_VEL = 58;                        // píxeles de mundo por segundo
const CAJA = {x:3, y:8, w:10, h:7};
let advEje = {x:0, y:0};                   // hacia dónde empuja el teclado o el joystick

function advChoca(px, py){
  const x0 = px + CAJA.x, y0 = py + CAJA.y;
  const esquinas = [[x0, y0], [x0 + CAJA.w - 1, y0], [x0, y0 + CAJA.h - 1], [x0 + CAJA.w - 1, y0 + CAJA.h - 1]];
  return esquinas.some(([cx, cy]) => {
    const t = advTileEn(Math.floor(cx / ADV_PX), Math.floor(cy / ADV_PX));
    if(typeof enBote !== 'undefined' && enBote) return !(t && (t.pinta === 'agua' || t.pinta === 'bote') && enZonaPescaTile(Math.floor(cx / ADV_PX), Math.floor(cy / ADV_PX)));   // en bote: sólo se navega el agua de la Bahía
    return !t || (!t.walk && !(t.pinta === 'agua' && (montadoVolando() || montadoSurfea())));   // volando o surfeando se pasa por arriba del agua
  });
}
function montadoVolando(){ return !!(montura && tiendaDiamantes() && MONTURAS[montura] && MONTURAS[montura].vuela); }
function montadoSurfea(){ return !!(montura && tiendaDiamantes() && MONTURAS[montura] && MONTURAS[montura].surfea); }
/* Qué tipo de encuentro da un casillero: el agua sólo da Pokémon si vas surfeando (el servidor lo vuelve a chequear) */
function encuentroDe(t){ return t && (t.encuentro || (t.pinta === 'agua' && montadoSurfea() && !(typeof enZonaPescaTile === 'function' && enZonaPescaTile(Math.floor((advPx + 8) / ADV_PX), Math.floor((advPy + 11) / ADV_PX))) ? 'agua' : null)); }   // en la Bahía de Pesca nadar no da salvajes

/* ====================== COMPAÑERO (13/11 Zeta) ======================
   Un Pokémon de tu álbum te sigue por la Aventura, caminando detrás tuyo por el mismo camino (el rastro de tus pasos), con saltitos al andar
   y de espaldas / espejado según hacia dónde vas. Se elige desde la ficha del Pokémon. Sólo los que tienen animación limpia (Gen 1-5) y no son gigantes. */
let companero = null, companeroHabs = {};   // companeroHabs = {id: true}: las especies habilitadas (cada una se paga una vez, según su rareza)
try{ const c = Number(localStorage.getItem('album-companero')); if(c) companero = c; companeroHabs = JSON.parse(localStorage.getItem('album-companero-habs') || '{}') || {}; }catch(e){}
/* Compañeros: lista CORTA (198) de los más conocidos y los que mejor se ven en el mapa (revisados a ojo el 13/11): caminan en 2 o 4 patas, o vuelan con las alas desplegadas.
   Nada de sentados / echados / posados / sin patas, ni peces, ni gigantes, ni los que ya son monturas. Misma lista en el servidor (COMPANERO_OK). */
const COMPANERO_OK = new Set([1,2,3,4,5,7,8,9,12,15,22,25,26,31,34,35,36,37,39,40,41,42,52,53,55,56,57,58,66,67,68,77,78,92,93,94,106,107,112,113,115,123,124,125,126,127,128,133,135,136,137,142,144,145,146,150,151,152,153,154,155,156,157,158,159,160,169,172,175,176,179,180,181,183,184,185,186,196,197,212,214,215,217,227,228,229,243,245,246,248,251,252,253,254,255,256,257,258,259,260,280,281,282,302,304,305,306,309,310,329,330,333,334,335,354,359,371,373,374,375,376,380,381,383,387,388,389,390,391,392,393,394,395,396,397,398,403,404,405,407,443,444,445,447,448,461,464,466,467,468,469,470,471,472,473,475,485,487,488,491,493,494,495,498,499,500,501,502,503,510,523,530,534,549,567,570,571,586,587,609,610,611,612,623,625,628,633,634,635,637,641,642,643,644,645,646,647,649]);
const COMPANERO_PRECIOS = {'Común': 5000, 'Poco Común': 8000, 'Rara': 15000, 'Épico': 30000, 'Legendario': 60000};   // por rareza (el precio que vale es el del servidor)
const puedeCompanero = id => COMPANERO_OK.has(id);
const companeroPrecioDe = id => COMPANERO_PRECIOS[(DATA.find(p => p.id === id) || {}).rarity] || 15000;
let advRastro = [], advRastroS = 0, advFollow = {x: 0, y: 0, dir: 'abajo', mueve: false, listo: false};
const COMPA_DIST = 12;   // px de mundo que va detrás tuyo (los grandes van un poco más lejos: ver companeroDist)
const alturaMundoPoke = id => Math.max(6.5, Math.min(34, 17 * Math.pow(((ALTURA_DM[id - 1] || 12) / 10) / 1.7, .62)));   // alto en px de mundo (el entrenador mide 17): igual que sincronizarSprites
const companeroDist = () => 10 + alturaMundoPoke(companero || 1) * .75;   // los grandes van un poco más lejos
function rastroReiniciar(){
  /* 13/11 Zeta: el compañero va SIEMPRE atrás, nunca al costado: al arrancar (o después de entrar a un mapa) se pone detrás tuyo según hacia dónde mirás */
  advRastro = []; advRastroS = 0; advFollow.listo = false;
  const v = {abajo: [0, 1], arriba: [0, -1], izq: [-1, 0], der: [1, 0]}[advDir] || [0, 1], d = companeroDist();
  advRastro.push({x: advPx - v[0] * d, y: advPy - v[1] * d, s: -d});
  advRastro.push({x: advPx, y: advPy, s: 0});
}
function rastroAvanzar(){
  const ult = advRastro[advRastro.length - 1];
  if(!ult){ advRastro.push({x: advPx, y: advPy, s: 0}); advRastroS = 0; return; }
  const d = Math.hypot(advPx - ult.x, advPy - ult.y);
  if(d < .25) return;
  advRastroS += d; advRastro.push({x: advPx, y: advPy, s: advRastroS});
  if(advRastro.length > 400) advRastro.splice(0, 200);
}
function companeroActualizar(camX, camY){
  if(!companero || !companeroHabs[companero] || !state[companero] || !state[companero].got || montura || advTrenAbordo){ advFollow.listo = false; return; }
  if(!advRastro.length) advRastro.push({x: advPx, y: advPy, s: advRastroS});
  const ultR = advRastro[advRastro.length - 1], sCabeza = advRastroS + Math.hypot(advPx - ultR.x, advPy - ultR.y);
  advRastro.push({x: advPx, y: advPy, s: sCabeza});   // cabeza provisoria = donde estás ahora (se saca al final)
  const objetivo = sCabeza - companeroDist();
  let a = advRastro[0], b = a;
  for(let i = advRastro.length - 1; i >= 0; i--){ if(advRastro[i].s <= objetivo){ a = advRastro[i]; b = advRastro[Math.min(advRastro.length - 1, i + 1)]; break; } }
  let x, y;
  if(objetivo <= advRastro[0].s){ x = advPx; y = advPy + (advRastro.length < 2 ? COMPA_DIST * .6 : 0); if(advRastro.length >= 2){ x = advRastro[0].x; y = advRastro[0].y; } }
  else { const f = b.s > a.s ? (objetivo - a.s) / (b.s - a.s) : 0; x = a.x + (b.x - a.x) * f; y = a.y + (b.y - a.y) * f; }
  advRastro.pop();
  const ahora = performance.now();
  if(!advFollow.listo){ advFollow.x = x; advFollow.y = y; advFollow.listo = true; advFollow.rx = x - advPx; advFollow.ry = y - advPy; advFollow.k = 0; advFollow.tMov = 0; }
  else {
    const dx = x - advFollow.x, dy = y - advFollow.y, mov = Math.hypot(dx, dy);
    if(mov > .05){ advFollow.tMov = ahora; advFollow.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'izq' : 'der') : (dy < 0 ? 'arriba' : 'abajo'); }
    advFollow.x = x; advFollow.y = y;
    /* dónde está respecto del personaje: se suaviza, así no hereda el redondeo de cada cuadro (la causa del temblor, sobre todo en diagonal) */
    advFollow.rx += (x - advPx - advFollow.rx) * .3; advFollow.ry += (y - advPy - advFollow.ry) * .3;
  }
  /* "se mueve" con memoria: no se apaga entre cuadros (antes el saltito se prendía y apagaba cada tanto) y sube/baja de a poco */
  advFollow.mueve = ahora - advFollow.tMov < 220;
  advFollow.k += ((advFollow.mueve ? 1 : 0) - advFollow.k) * .2;
  /* posición en pantalla: pegada a donde se DIBUJA el personaje (en píxeles de mundo enteros) más el desfase suave */
  advFollow.sx = Math.round(advPx - camX) + advFollow.rx; advFollow.sy = Math.round(advPy - camY) + advFollow.ry;
}
/* El compañero se ve SIEMPRE de frente (espejado hacia donde camina): el dibujo de espalda de muchos Pokémon es otro estilo y otro tamaño. Los voladores y fantasmas flotan un poquito. */
const COMPANERO_FLOTA = id => { const p = DATA.find(d => d.id === id); return !!p && (tiposDe(p).includes('flying') || p.type === 'ghost' || [81, 82, 109, 110, 358, 425, 426, 437, 436, 479, 560].includes(id)); };
/* Arma el sprite de un compañero (el mío o el de otro jugador). La posición va REDONDEADA a píxel de mundo, igual que el personaje en el canvas: si no, se veía temblar
   respecto de él al caminar (el personaje se dibuja en píxeles enteros y el compañero en píxeles sueltos). El vuelo es un vaivén suave, sin vibrar. */
function companeroSpriteDe(id, sx, sy, dir, k){
  const p = DATA.find(d => d.id === id); if(!p) return null;
  const t = Date.now() / 1000, vuela = COMPANERO_FLOTA(id), flip = dir === 'der';
  k = Math.max(0, Math.min(1, k || 0));   // 0 = quieto · 1 = caminando/volando (cambia de a poco, nunca de golpe)
  let giro = 0, sy2 = 1;
  if(vuela) giro = (flip ? 1 : -1) * 5 * k + Math.sin(t * 4) * 1.5 * k;
  else { giro = Math.sin(t * 8) * 4 * k; sy2 = 1 - Math.abs(Math.cos(t * 8)) * .05 * k; }
  return {p, px: sx, py: sy, espalda: false, flip, salto: vuela ? 0 : k, alza: vuela ? 4.5 + 2 * k : 0,
          flota: vuela, frec: 2.2 + 1.2 * k, bob: 1.0 + .5 * k, giro, sy: sy2, mult: 1, tope: 34, vuela};   // mismo tamaño que el Pokémon salvaje del mapa (curva suave de su altura real respecto a los 17 px / 1,7 m del entrenador)
}
function companeroSprite(){
  if(!advFollow.listo || !companero) return null;
  return companeroSpriteDe(companero, advFollow.sx, advFollow.sy, advFollow.dir, advFollow.k);
}
const companeroTextoBoton = id => !companeroHabs[id] ? `🐾 Habilitar de compañero · ${companeroPrecioDe(id).toLocaleString('es-AR')} 🪙` : (companero === id ? '🐾 Dejar de llevarlo de compañero' : '🐾 Llevar de compañero en la Aventura');
const RAREZA_ORDEN = {'Común': 0, 'Poco Común': 1, 'Rara': 2, 'Épico': 3, 'Legendario': 4};
let compSoloMios = true;
function abrirCompaneros(){ compSoloMios = true; renderCompaneros(); document.getElementById('compOverlay').classList.add('show'); }
/* 13/11 Zeta: lista de los Pokémon que pueden ser compañeros, con su estado: no lo tenés / habilitar (precio por rareza) / llevar / llevando */
function renderCompaneros(){
  const lista = document.getElementById('compList'); if(!lista) return;
  document.getElementById('compCoins').textContent = coins.toLocaleString('es-AR');
  const todos = DATA.filter(p => COMPANERO_OK.has(p.id)).sort((a, b) => (RAREZA_ORDEN[a.rarity] - RAREZA_ORDEN[b.rarity]) || (a.id - b.id));
  const mios = todos.filter(p => state[p.id] && state[p.id].got);
  document.getElementById('compTabMios').textContent = 'Los que tengo (' + mios.length + ')';
  document.getElementById('compTabTodos').textContent = 'Todos (' + todos.length + ')';
  document.getElementById('compTabMios').classList.toggle('on', compSoloMios); document.getElementById('compTabTodos').classList.toggle('on', !compSoloMios);
  const ver = compSoloMios ? mios : todos;
  lista.innerHTML = '';
  if(!ver.length){ lista.innerHTML = '<p class="comp-vacio">Todavía no tenés ninguno de la lista. Abrí sobres o atrapá Pokémon salvajes y vuelve.</p>'; return; }
  let ultima = null;
  ver.forEach(p => {
    if(p.rarity !== ultima){ ultima = p.rarity; const t = document.createElement('div'); t.className = 'comp-rareza'; t.innerHTML = `${p.rarity} <small>· habilitar cuesta ${COMPANERO_PRECIOS[p.rarity].toLocaleString('es-AR')} 🪙</small>`; lista.appendChild(t); }
    const tiene = !!(state[p.id] && state[p.id].got), hab = !!companeroHabs[p.id], lleva = companero === p.id, precio = COMPANERO_PRECIOS[p.rarity] || 15000;
    const c = document.createElement('div'); c.className = 'comp-card' + (lleva ? ' lleva' : '') + (tiene ? '' : ' sin');
    c.innerHTML = `<img loading="lazy" alt="" src="https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/${p.id}.png"><b>${p.name}</b>`;
    const bt = document.createElement('button'); bt.className = 'open-btn comp-btn';
    if(!tiene){ bt.textContent = 'No lo tenés'; bt.disabled = true; }
    else if(!hab){ bt.textContent = precio.toLocaleString('es-AR') + ' 🪙'; bt.disabled = coins < precio; bt.onclick = () => companeroHabilitar(p.id); }
    else if(lleva){ bt.textContent = '✔ Lo llevás · dejar'; bt.classList.add('sec'); bt.onclick = () => companeroElegir(null); }
    else { bt.textContent = 'Llevar'; bt.classList.add('sec'); bt.onclick = () => companeroElegir(p.id); }
    c.appendChild(bt); lista.appendChild(c);
  });
}
document.getElementById('compTabMios').onclick = () => { compSoloMios = true; renderCompaneros(); };
document.getElementById('compTabTodos').onclick = () => { compSoloMios = false; renderCompaneros(); };
document.getElementById('compCloseBtn').onclick = () => document.getElementById('compOverlay').classList.remove('show');
function companeroRefrescarUI(){
  if(document.getElementById('compOverlay').classList.contains('show')) renderCompaneros();
  const cb = document.getElementById('detalleCompBtn'); if(cb) cb.textContent = companeroTextoBoton(Number(cb.dataset.id));
  if(document.getElementById('shopOverlay').classList.contains('show')) renderTienda();
}
function companeroElegir(id){
  if(id && !companeroHabs[id]) return;
  if(MODO_SERVIDOR) return companeroElegirServidor(id || null);
  companero = id || null;
  try{ if(id) localStorage.setItem('album-companero', String(id)); else localStorage.removeItem('album-companero'); }catch(e){}
  rastroReiniciar(); companeroRefrescarUI();
}
function companeroHabilitar(id){
  if(!puedeCompanero(id) || companeroHabs[id]) return;
  const precio = companeroPrecioDe(id), nombre = (DATA.find(p => p.id === id) || {}).name || '';
  if(coins < precio){ if(typeof avisoServidor === 'function') avisoServidor('sin_monedas'); const f = document.getElementById('shopFeedback'); if(f) f.textContent = 'Te faltan monedas: habilitar a ' + nombre + ' de compañero cuesta ' + precio.toLocaleString('es-AR') + ' 🪙'; return; }
  if(!confirm('¿Habilitar a ' + nombre + ' como compañero de aventura por ' + precio.toLocaleString('es-AR') + ' monedas? (cada Pokémon se habilita una sola vez; no se devuelve)')) return;
  if(MODO_SERVIDOR) return companeroHabilitarServidor(id);
  coins -= precio; companeroHabs[id] = true;
  try{ localStorage.setItem('album-companero-habs', JSON.stringify(companeroHabs)); }catch(e){}
  updateCoins(); saveProgress(); companeroRefrescarUI();
}

function advPaso1(dt){
  trenActualizar();
  if(advTrenAbordo) return;                                            // viajando en el tren: no se camina
  if(advOcupado()){ advPaso = 0; return; }
  /* 15/11 red de seguridad (aviso de un jugador: el personaje "entra al agua"): si por cualquier motivo los pies quedaron en un casillero que no se puede pisar
     (agua sin montura que nade, árbol…), se lo pasa al casillero caminable más cercano en vez de dejarlo metido o trabado */
  if(advChoca(advPx, advPy)){
    const sx = Math.floor((advPx + 8) / ADV_PX), sy = Math.floor((advPy + 12) / ADV_PX), visto = new Set([sx + ',' + sy]), cola = [[sx, sy]];
    for(let i = 0; i < cola.length && i < 900; i++){
      const [x, y] = cola[i], t = advTileEn(x, y);
      if(t && t.walk && !t.entra && !t.cartel){ advPx = x * ADV_PX; advPy = y * ADV_PX; advX = x; advY = y; rastroReiniciar(); advMensaje('🌊 Saliste del agua: para nadar necesitás una montura que surfee.'); break; }
      for(const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const k = (x + dx) + ',' + (y + dy); if(!visto.has(k)){ visto.add(k); cola.push([x + dx, y + dy]); } }
    }
    return;
  }
  let vx = advEje.x, vy = advEje.y;
  const largo = Math.hypot(vx, vy);
  if(largo < .15){ advPaso = 0; advCamino = 0; return; }
  if(largo > 1){ vx /= largo; vy /= largo; }

  advDir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'izq' : 'der') : (vy < 0 ? 'arriba' : 'abajo');

  const paso = ADV_VEL * (montura && tiendaDiamantes() ? MONTURA_VEL : 1) * dt;
  const antesX = advPx, antesY = advPy;
  const nx = advPx + vx * paso;
  if(!advChoca(nx, advPy)) advPx = nx;
  const ny = advPy + vy * paso;
  if(!advChoca(advPx, ny)) advPy = ny;

  const mapa = ADV_MAPS[advMapa];
  advPx = Math.max(0, Math.min(mapa.cols * ADV_PX - ADV_PX, advPx));
  advPy = Math.max(0, Math.min(mapa.rows.length * ADV_PX - ADV_PX, advPy));

  const anduvo = Math.hypot(advPx - antesX, advPy - antesY);
  if(anduvo > 0){
    rastroAvanzar();
    advCamino += anduvo;
    advPaso = Math.floor(advCamino / 7) % 4;   // los 4 cuadros de caminata de la hoja de Red
  }

  // casillero donde están los pies
  const cx = Math.floor((advPx + 8) / ADV_PX), cy = Math.floor((advPy + 11) / ADV_PX);
  const cambioCasillero = cx !== advX || cy !== advY;
  advX = cx; advY = cy;
  if(advMapa === 'overworld') advRegion = regionDe(cx, cy);

  // si el paso quedó frenado contra un cartel, se lee solo
  if(cambioCasillero === false && anduvo < paso * .4){
    const mira = advDir === 'izq' ? [-1,0] : advDir === 'der' ? [1,0] : advDir === 'arriba' ? [0,-1] : [0,1];
    const frente = advTileEn(cx + mira[0], cy + mira[1]);
    if(frente && frente.cartel) advLeerCartel(cx + mira[0], cy + mira[1]);
  }

  const zona = advZonaDe(cx, cy);
  if(advRegion !== advRegionAnterior && advMapa === 'overworld'){
    advRegionAnterior = advRegion;
    advZonaActual = zona;
    advCartelRegion(advRegion);
  } else if(zona !== advZonaActual){
    advZonaActual = zona;
    /* El cartel de la región tiene prioridad: si se anuncia la zona apenas
       cruzás, el "Entrás a JOHTO" dura dos pasos y no se llega a leer. */
    if(Date.now() > advCartelHasta) advMensaje(`📍 <b>${zona}</b>`);
  }

  const t = advTileEn(cx, cy);
  if(!t) return;
  if(cambioCasillero) advPisar(t, cx, cy);

  // llegaste al altar donde está esperando el legendario avistado: a pelear.
  const avist = avistamientoActivo();
  if(avist && cx === avist.x && cy === avist.y){
    legendarioVisible = null;
    llegarAlAltar(avist.p);
    return;
  }

  const sv = salvajeTocado();
  if(sv){ elegirSalvaje(sv); return; }

  if(advDescanso > 0){ advDescanso -= anduvo; return; }   // recién salió uno: dejalo caminar
  if(avist) return;   // ya hay uno esperando: no tirar otro altar ni cruzarlo con un encuentro salvaje
  if(salvajesActivos().length) return;   // hay Pokémon a la vista: primero elegí uno
  if(advCamino >= 16){
    const cerca = altarMasCercano(cx, cy);
    if(cerca && cerca.dist <= RADIO_AVISTAMIENTO){
      advCamino = 0;
      tirarAltar(cerca.santuario, cerca.x, cerca.y, cx, cy);
      return;
    }
    const enc = encuentroDe(t);
    if(enc){
      advCamino = 0;
      if(Math.random() <= probEncuentro(enc)){
        advDescanso = DESCANSO_ENCUENTRO;
        salirEncuentro(enc === t.encuentro ? t : Object.assign({}, t, {encuentro: enc}), cx, cy);
      }
    }
  }
}

/* Los legendarios SÓLO salen en los altares, uno por día CADA UNO: el mismo
   altar puede seguir dando otro legendario distinto de su lista el mismo día.
   Ya no hace falta pisar el altar: se llama con el más cercano dentro de
   RADIO_AVISTAMIENTO, así que (x,y) puede quedar lejos de donde está parado
   el jugador. */
/* Racha de mala suerte: cada tiro fallado cerca de un altar sube un poco la
   chance del siguiente, para que no dependa solo de acertar el 12% justo al
   pisar el altar. Sube despacio a propósito (a diferencia del radio y la
   base, esto NO se bajó): la idea es que siga siendo raro en general, pero
   que si te quedás dando vueltas pegado al altar no sea eterno. Se resetea
   al acertar. */
let avistamientoPity = {};

function tirarAltar(santuario, x, y, px, py){
  if(MODO_SERVIDOR) return tirarAltarServidor(santuario, x, y, px, py);
  if(!santuario) return;
  if(legendariosAgotadosHoy(santuario)){
    const evLeg = eventoVistaActiva();
    const ningunoDeKJ = evLeg && !santuario.pokes.some(n => {
      const p = ADV_DATA.find(d => d.name === n);
      return p && IDS_KANTO_JOHTO.has(p.id);
    });
    if(ningunoDeKJ){
      advMensaje('✨ El altar está en silencio. Durante el evento sólo aparecen legendarios de Kanto y Johto.');
      advDescanso = DESCANSO_ENCUENTRO * 4;
      return;
    }
    const salidos = santuario.pokes.filter(n => legendarioYaSalioHoy(n));
    const cierre = (evLeg && evLeg.cooldownLegendarioMin)
      ? `Volvé a probar en ${evLeg.cooldownLegendarioMin} minutos.`
      : 'Volvé mañana.';
    advMensaje(`✨ El altar está en silencio. Ya aparecieron <b>${salidos.join('</b>, <b>')}</b> acá. ${cierre}`);
    advDescanso = DESCANSO_ENCUENTRO * 4;
    return;
  }
  const fallos = avistamientoPity[santuario.n] || 0;
  const prob = Math.min(.6, ADV_PROB.legendario + fallos * .08);
  if(Math.random() > prob){
    avistamientoPity[santuario.n] = fallos + 1;
    return;
  }
  avistamientoPity[santuario.n] = 0;
  const p = legendarioDelAltar(santuario);
  if(!p) return;
  anotarLegendario(p, santuario);
  advDescanso = DESCANSO_ENCUENTRO;
  advMensaje(`✨ <b>${santuario.n}</b> se ilumina… ¡acercate al altar!`);
  mostrarLegendarioEnMapa(p, x, y);
  /* Ya no arranca la pelea solo con avistarlo: hay que caminar hasta el
     altar (ver el chequeo de llegada en advPaso1/advMover). Si no llega a
     tiempo, advRender() lo hace desaparecer solo al vencer legendarioVisible.hasta. */
}

function advPisar(t, x, y){
  if(t.entra){ advIrA(t.entra); return; }
  if(t.item){
    const clave = advMapa + ':' + x + ',' + y;
    if(advTomados.has(clave)) return;
    advTomados.add(clave);
    if(MODO_SERVIDOR) return levantarServidor(advMapa, x, y);
    if(t.item === 'moneda'){
      const valor = monedasDelPiso(x, y);
      coins += valor;
      updateCoins(); saveProgress(); advSyncHud(); enviarPuntaje();
      advMensaje(`Encontraste <b>${valor}</b> monedas 🪙`);
      return;
    }
    const tipo = bolaDelPiso(x, y);
    bolas[tipo] += 1;
    saveProgress(); advSyncHud();
    advMensaje(`Encontraste una <b>${BOLAS[tipo].nombre}</b> en el piso`);
  }
}

/* Los carteles no se pisan (son postes): el mensaje sale al chocarlos. */
function advLeerCartel(x, y){
  const gu = advMapa === 'overworld' && guaridaEn(x, y);
  if(gu){
    const cfg = cfgIncursion(gu.region), ap = aperturaIncursion(cfg, Date.now()), p = DATA.find(d => d.id === jefeGuarida(cfg, ap).id) || {name: 'un legendario'};
    advMensaje(ap.abierta
      ? `⚔️ <b>¡La guarida de ${p.name} está abierta!</b> ${ap.hasta - Date.now() > 12 * 3600e3 ? 'Cambia de legendario a las ' + horaJujuy(ap.cambia) + '.' : 'Hasta las ' + horaJujuy(ap.hasta) + '.'} Tocá <b>Incursión</b>: hasta 6 entrenadores (con 4 o más se le puede ganar).`
      : `🔒 <b>Guarida de ${p.name}</b> (nivel 90-100). Hay 4 turnos por día (09:00, 14:00, 19:00 y 23:00, hora de Jujuy) y en cada uno abren 5 de las 9 guaridas. A esta le toca el ${diaHoraJujuy(ap.proxima)}.`);
    return;
  }
  if(cerradoPorEvento(x, y)){
    const ev = eventoActivo();
    const fin = new Date(ev.fin).toLocaleTimeString('es-AR', {timeZone: ZONA_HORARIA, hour: '2-digit', minute: '2-digit', hour12: false});
    advMensaje('🎃 <b>Clausurado por el ' + ev.nombre.replace(/!$/, '') + '.</b> Hasta las ' + fin + ' sólo se puede andar por Kanto y Johto.');
    return;
  }
  const txt = (ADV_MAPS[advMapa].carteles || {})[x + ',' + y];
  if(txt) advMensaje(txt);
}

/* 13/11 (Zeta: "muy tildado", y después "bajó la calidad de imagen"): calidad adaptativa en 3 niveles.
   Nivel 0 = resolución completa. Nivel 1 = el lienzo tiene la MITAD de píxeles por lado y nivel 2 un TERCIO; se agrandan sin desenfoque
   (image-rendering: pixelated), así el piso queda igual de nítido y los personajes se ven un poco más "de píxel" en vez de borrosos.
   Si el teléfono no llega a ~30 cuadros por segundo caminando, sube un nivel UNA vez y lo recuerda (localStorage 'adv-nivel'): no vuelve a pegar el tirón en cada partida.
   Parado (sin caminar) se dibuja a 30 cuadros en vez de 60. */
let advNivel = 0, advLentos = 0, advMedia = 16, advPosPrev = '', advQuietoDesde = 0, advSalto = false, advAbiertoT = 0;
try{ advNivel = Math.max(0, Math.min(2, Number(localStorage.getItem('adv-nivel')) || 0)); }catch(e){}
function advDprLienzo(){
  const real = window.devicePixelRatio || 1;
  if(advNivel <= 0) return Math.min(real, 2);   // 24/11: tope 2 (antes 2,5): en celulares de 2,75-3 la diferencia no se nota y cuesta 36 % menos de píxeles por cuadro
  return Math.max(1, real / (advNivel + 1));
}
let advArenaEl, advPanelT = 0, advPanelAbierto = false;
/* 24/11: medición oculta (el mapa queda lento después de una incursión): guarda en 'adv-diag' los ms por cuadro caminando antes de abrir la arena y ~6 s después de cerrarla */
/* 29/11: la medición es sólo de cuadros CAMINANDO: la base (antes de la arena) y 150 cuadros después de volver de una incursión; se manda al servidor */
let diagBase = 16, diagN = 0, diagAntes = null, diagDespues = null;
function diagArena(fase){
  if(fase === 'abre'){ diagAntes = diagN > 60 ? Math.round(diagBase * 10) / 10 : null; diagDespues = null; }
}
function diagMedirDespues(antes, recargo){ diagDespues = {antes, recargo, n: 0, suma: 0}; }
function diagRevisar(ms){
  ms = Math.min(ms, 200);
  const d = diagDespues;
  if(!d){ diagN++; diagBase += (ms - diagBase) * .02; return; }
  if(++d.n <= 30) return;   // los primeros cuadros no cuentan
  d.suma += ms;
  if(d.n < 180) return;
  diagDespues = null;
  const dato = {antes: d.antes, despues: Math.round(d.suma / 150 * 10) / 10, recargo: d.recargo, nivel: advNivel,
    mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null, ua: navigator.userAgent.slice(0, 120)};
  try{
    const l = JSON.parse(localStorage.getItem('adv-diag') || '[]');
    l.push(Object.assign({t: new Date().toISOString().slice(0, 16)}, dato));
    localStorage.setItem('adv-diag', JSON.stringify(l.slice(-15)));
  }catch(e){}
  try{ if(typeof enviarDiag === 'function') enviarDiag(dato); }catch(e){}
}
function advCiclo(ahora){
  if(!advAbierto){ advRaf = null; advAbiertoT = 0; return; }
  const real = (ahora - advUltimo) || 16;
  const dt = Math.min(.05, real / 1000 || 0);
  advUltimo = ahora;
  advRaf = requestAnimationFrame(advCiclo);
  /* 16/11 (incursiones "tildadas" / lentas al terminar): con la arena encima el mapa de la Aventura seguía dibujándose ~30 veces por segundo a escondidas
     (y en la pantalla de resultado también). Mientras la arena esté abierta se espera sin dibujar; al cerrarla sigue igual (advUltimo se actualiza arriba: sin saltos). */
  if(advArenaEl === undefined) advArenaEl = document.getElementById('arenaOverlay');
  if(advArenaEl && advArenaEl.classList.contains('show')){ advMedia = 16; advAbiertoT = 0; return; }
  /* 22/11: con un panel tapando el mapa (Pokédex, ranking, preguntas, tienda…) no se dibuja a escondidas: así nada se pone lento ni se calienta el celular */
  if(AVENTURA_CENTRAL){   // 24/11: se revisa 5 veces por segundo, no en cada cuadro (querySelector sobre todo el documento)
    if(ahora - advPanelT > 200){ advPanelT = ahora; advPanelAbierto = !!document.querySelector('.overlay.show, .special-overlay.show'); }
    if(advPanelAbierto){ advMedia = 16; advAbiertoT = 0; return; }
  }
  const pos = advPx + ',' + advPy;
  if(pos !== advPosPrev){ advPosPrev = pos; advQuietoDesde = ahora; }
  const quieto = ahora - advQuietoDesde > 400;
  if(quieto){ advSalto = !advSalto; if(advSalto){ try{ advPaso1(dt); }catch(e){ console.error('advCiclo', e); } return; } }
  else {
    advMedia += (Math.min(real, 200) - advMedia) * .08;
    diagRevisar(real);
    if(!advAbiertoT) advAbiertoT = ahora;
    const puedeBajar = advNivel < 2 && advDprLienzo() > 1 && ahora - advAbiertoT > 3000;   // los primeros segundos no cuentan (se están armando el mapa y los dibujos)
    if(advMedia > 34 && puedeBajar){
      if(++advLentos > 60){ advLentos = 0; advMedia = 16; advNivel++; try{ localStorage.setItem('adv-nivel', String(advNivel)); }catch(e){} }
    } else advLentos = 0;
  }
  try{ advPaso1(dt); advRender(); }catch(e){ console.error('advCiclo', e); }
}

/* Compatibilidad con el modo de a pasos: mueve un casillero entero. */
function advMover(dx, dy){
  if(!advAbierto || advOcupado() || advTrenAbordo) return;
  advDir = dy < 0 ? 'arriba' : dy > 0 ? 'abajo' : dx < 0 ? 'izq' : 'der';
  const nx = advX + dx, ny = advY + dy;
  const t = advTileEn(nx, ny);
  if(!t || !t.walk){
    if(t && t.cartel) advLeerCartel(nx, ny);
    advRender();
    return;
  }
  advPonerEn(nx, ny);
  advCamino = 16;
  advRender();
  advPisar(t, nx, ny);

  const avist = avistamientoActivo();
  if(avist && nx === avist.x && ny === avist.y){
    legendarioVisible = null;
    llegarAlAltar(avist.p);
    return;
  }

  const sv = salvajeTocado();
  if(sv){ elegirSalvaje(sv); return; }

  if(advDescanso > 0){ advDescanso -= ADV_PX; return; }
  if(avist) return;
  if(salvajesActivos().length) return;
  const cerca = altarMasCercano(nx, ny);
  if(cerca && cerca.dist <= RADIO_AVISTAMIENTO){ tirarAltar(cerca.santuario, cerca.x, cerca.y, nx, ny); return; }
  if(t.encuentro && Math.random() <= probEncuentro(t.encuentro)){
    advDescanso = DESCANSO_ENCUENTRO;
    salirEncuentro(t, nx, ny);
  }
}

/* ---------- Encuentro y captura ---------- */
let encuentro = null;

/* Quién sale en el encuentro: lo sortea el juego o, con servidor, el servidor. */
function salirEncuentro(t, x, y){
  if(MODO_SERVIDOR) return encuentroServidor(x, y);
  const pool = poolBioma(juntoAAgua(x, y) ? 'agua' : t.encuentro, undefined, juntoAArbol(x, y)), sale = [elegirPesado(pool)];
  for(let i = 0; i < 8 && sale.length < 3; i++){ const q = elegirPesado(pool); if(!sale.includes(q)) sale.push(q); }
  aparecerSalvajes(sale, x, y);
}

/* 16/11 (Zeta): al llegar al altar el legendario ya no se atrapa directo: primero hay que ganarle una pelea (su nivel sale del rango del jugador; 3 oportunidades).
   Sin servidor (modo viejo / pruebas de archivo) se atrapa como siempre. */
function llegarAlAltar(p){
  if(MODO_SERVIDOR && typeof retarAltar === 'function') retarAltar(p);
  else iniciarEncuentro(p);
}
function iniciarEncuentro(p){
  encuentro = {p, tiros:0};
  document.getElementById('encTitle').textContent = `¡Un ${p.name} salvaje!`;
  document.getElementById('encImg').src = p.img;
  document.getElementById('encName').textContent = p.name;
  document.getElementById('encInfo').innerHTML =
    `<span style="color:${colorLegible(TYPE_COLORS[p.type])};font-weight:700;">${TYPE_LABEL[p.type]}</span>` +
    ` · <span style="color:${colorLegible(RAREZA_COLOR[p.rarity] || '#CFE0FF')};font-weight:700;">${p.rarity}</span>`;
  document.getElementById('encFeedback').textContent = totalBolas() === 0
    ? 'No te quedan pokébolas. Comprá en el Centro Pokémon 🏥'
    : 'Elegí con qué pokébola tirar.';
  document.getElementById('encCloseBtn').textContent = 'Huir';
  renderEncuentro();
  // fogonazo en el mapa, como cuando arranca un combate
  const cv = document.getElementById('advMap');
  cv.classList.remove('flash');
  void cv.offsetWidth;
  cv.classList.add('flash');
  document.getElementById('encOverlay').classList.add('show');
  advMensaje(`¡Apareció un <b>${p.name}</b>!`);
}

function totalBolas(){ return Object.keys(BOLAS).reduce((a, t) => a + (bolas[t] || 0), 0); }

function renderEncuentro(){
  if(!encuentro) return;
  const tiros = document.getElementById('encTiros');
  tiros.innerHTML = '';
  for(let i = 0; i < ENC_TIROS; i++){
    const b = document.createElement('img');
    b.src = BOLAS.roja.img;
    b.alt = 'tiro';
    b.style.cssText = 'width:20px;height:20px;image-rendering:pixelated;';
    if(i < encuentro.tiros) b.className = 'usado';
    tiros.appendChild(b);
  }
  const box = document.getElementById('encBolas');
  box.innerHTML = '';
  Object.keys(BOLAS).forEach(tipo => {
    const b = BOLAS[tipo];
    const btn = document.createElement('button');
    btn.className = 'bola-btn';
    btn.disabled = bolas[tipo] <= 0;
    btn.innerHTML = `<img class="bola-ico" src="${b.img}" alt=""><b>${b.nombre}</b>` +
      `<span>x${bolas[tipo]}</span><span>${BOLAS[tipo].seguro ? 'seguro' : chanceCaptura(encuentro.p, tipo) + '% de atraparlo'}</span>`;
    btn.onclick = () => tirarBola(tipo);
    box.appendChild(btn);
  });
}

function cerrarEncuentro(){
  if(MODO_SERVIDOR && encuentro) accionServidor('huir').catch(() => {});
  encuentro = null;
  document.getElementById('encOverlay').classList.remove('show');
}

function tirarBola(tipo){
  if(MODO_SERVIDOR) return tirarBolaServidor(tipo);
  if(!encuentro || bolas[tipo] <= 0) return;
  const p = encuentro.p;
  bolas[tipo]--;
  encuentro.tiros++;
  const chance = chanceCaptura(p, tipo);
  const atrapado = Math.random() * 100 < chance;
  saveProgress();
  advSyncHud();
  renderEncuentro();

  const fb = document.getElementById('encFeedback');
  if(atrapado){ capturar(p); return; }

  if(encuentro.tiros >= ENC_TIROS || totalBolas() === 0){
    fb.innerHTML = totalBolas() === 0 && encuentro.tiros < ENC_TIROS
      ? `Te quedaste sin pokébolas y <b>${p.name}</b> se escapó 💨`
      : `<b>${p.name}</b> se soltó por última vez y se escapó 💨`;
    document.getElementById('encCloseBtn').textContent = 'Seguir explorando';
    encuentro = null;
    document.getElementById('encBolas').innerHTML = '';
    return;
  }
  fb.innerHTML = `¡Casi! <b>${p.name}</b> se soltó. Te quedan ${ENC_TIROS - encuentro.tiros} tiro(s).`;
}

function capturar(p){
  const s = state[p.id];
  const isNew = !s.got;
  if(isNew){ s.got = true; } else { s.dup += 1; }
  renderGrid();
  updateProgress();
  saveProgress();
  capturarVista(p, isNew);
}
function capturarVista(p, isNew){
  enviarPuntaje();
  encuentro = null;

  document.getElementById('encFeedback').innerHTML =
    `¡Atrapaste a <b>${p.name}</b>! ${isNew ? 'Nueva figurita 🎉' : 'Ya la tenías: suma repetida.'}`;
  document.getElementById('encBolas').innerHTML = '';
  setTimeout(() => {
    cerrarEncuentro();
    const pull = [{p, isNew}];
    if(isSpecial(p)) playSpecialSequence(pull, 0, () => showReveal(pull, '¡Lo atrapaste!'));
    else showReveal(pull, '¡Lo atrapaste!');
  }, 900);
}

/* ---------- Tienda (13/11: botón 🛒 de la Aventura; el Centro Pokémon del mapa quedó sólo de adorno) ---------- */
function abrirTienda(){
  document.getElementById('shopFeedback').textContent = '';
  renderTienda();
  document.getElementById('shopOverlay').classList.add('show');
}

function renderTienda(){
  const lista = document.getElementById('shopList');
  lista.innerHTML = '';
  advSyncHud();
  const evTienda = eventoActivo();
  const textoCooldown = (evTienda && evTienda.cooldownCompraMaestraMin)
    ? `cada ${evTienda.cooldownCompraMaestraMin} min durante el evento`
    : 'por día';
  const comprables = Object.keys(BOLAS).filter(t => t === 'roja' || (t === 'maestra' && evTienda && evTienda.cooldownCompraMaestraMin));
  const titC = document.createElement('div');
  titC.style.cssText = "font-family:'Baloo 2',sans-serif;font-size:13px;margin:2px 0 8px;";
  titC.innerHTML = '🪙 Comprar <span class="shop-saldo">' + coins.toLocaleString('es-AR') + ' monedas</span>';
  lista.appendChild(titC);
  comprables.forEach(tipo => {
    const b = BOLAS[tipo];
    const fila = document.createElement('div');
    fila.className = 'shop-row';
    fila.innerHTML = `<img class="bola-ico" src="${b.img}" alt="">
      <span class="txt"><b>${b.nombre}${b.cantidad > 1 ? ` x${b.cantidad}` : ''}</b>${b.desc}<br>Tenés ${bolas[tipo]}${b.porDia ? ' · ' + (compradasHoy(tipo) >= b.porDia ? '<b>ya compraste la de ' + textoCooldown + '</b>' : 'se vende 1 ' + textoCooldown) : ''}</span>`;
    const btn = document.createElement('button');
    btn.className = 'open-btn';
    btn.style.padding = '9px 14px';
    const agotadaHoy = b.porDia && compradasHoy(tipo) >= b.porDia;
    btn.textContent = agotadaHoy ? 'no' : `${b.precio} 🪙`;
    btn.title = agotadaHoy ? 'Sólo se vende una ' + textoCooldown : '';
    btn.disabled = !puedeComprar(tipo);
    btn.onclick = () => comprarBola(tipo);
    fila.appendChild(btn);
    lista.appendChild(fila);
  });
  if(piedrasVisibles()){   // 29/11 Zeta: las Piedras de poder también se compran en la Tienda
    const sec = document.createElement('div');
    sec.innerHTML = `<div style="font-family:'Baloo 2',sans-serif;font-size:13px;margin:14px 0 8px;">💠 Piedras de poder · ${PIEDRA_PRECIO} 💎 cada una · tenés <b>${diamantes}</b> diamantes</div><div class="tienda-piedras">` +
      Object.keys(TYPE_LABEL).map(t => `<button type="button" class="tienda-piedra" data-piedra-comprar="${t}" aria-label="Comprar piedra de ${TYPE_LABEL[t]} por ${PIEDRA_PRECIO} diamantes"${diamantes < PIEDRA_PRECIO ? ' disabled' : ''}>${iconoPiedra(t, 46)}<b>${TYPE_LABEL[t]}</b><small>Tenés ${piedras[t] || 0}</small></button>`).join('') + '</div>';
    lista.appendChild(sec);
  }
  if(megasVisibles()){
    const sec = document.createElement('div');
    const mias = listaMegas().filter(m => state[m.base] && state[m.base].got);
    sec.innerHTML = `<details class="tienda-megas"${renderTienda.megasAbierto ? ' open' : ''}><summary>🔮 Megapiedras · ${MEGA_PRECIO} 💎 cada una (${mias.length} para tus Pokémon)</summary>${mias.map(m => filaMega(m, 'comprar')).join('') || '<p class="mochila-nota">Conseguí primero un Pokémon que pueda mega evolucionar.</p>'}</details>`;
    sec.firstElementChild.addEventListener('toggle', e => { renderTienda.megasAbierto = e.target.open; });
    lista.appendChild(sec);
  }
  if(typeof pescaVisible === 'function' && pescaVisible()) lista.appendChild(pescaTiendaSeccion());   // 02/12 cañas de la Bahía de Pesca (servidor.js)
  /* 13/11 Zeta: las azules, ultra y maestra ya no se compran: se CAMBIAN por las de abajo (CANJES_BOLAS, igual que el servidor) */
  const titX = document.createElement('div');
  titX.style.cssText = "font-family:'Baloo 2',sans-serif;font-size:13px;margin:14px 0 8px;";
  titX.innerHTML = '🔁 Cambiar pokébolas <span class="shop-sub">las mejores se consiguen cambiando las de abajo</span>';
  lista.appendChild(titX);
  CANJES_BOLAS.forEach(c => {
    const de = BOLAS[c.de], a = BOLAS[c.a], quedan = c.a === 'maestra' ? Math.max(0, CANJE_MAESTRA_POR_DIA - maestrasCambiadasHoy()) : Infinity, max = Math.min(Math.floor((bolas[c.de] || 0) / c.cuesta), quedan);
    const fila = document.createElement('div');
    fila.className = 'shop-row';
    fila.innerHTML = `<img class="bola-ico" src="${a.img}" alt="">
      <span class="txt"><b>${c.cuesta} ${de.nombre} → 1 ${a.nombre}</b>Tenés ${bolas[c.de]} ${de.nombre} y ${bolas[c.a]} ${a.nombre}${c.a === 'maestra' ? '<br><b style="display:inline">' + (quedan > 0 ? 'Hoy podés cambiar ' + quedan + ' más (máx. ' + CANJE_MAESTRA_POR_DIA + ' por día)' : 'Hoy ya cambiaste las ' + CANJE_MAESTRA_POR_DIA + ' del día · volvé mañana') + '</b>' : ''}</span>`;
    const caja = document.createElement('span'); caja.style.cssText = 'display:flex;flex-direction:column;gap:4px;';
    const b1 = document.createElement('button'); b1.className = 'open-btn'; b1.style.padding = '7px 12px'; b1.textContent = 'Cambiar 1'; b1.disabled = max < 1; b1.onclick = () => canjearBolas(c.de, 1);
    caja.appendChild(b1);
    if(max > 1){ const bt = document.createElement('button'); bt.className = 'open-btn sec'; bt.style.padding = '5px 12px'; bt.textContent = 'Cambiar ' + max; bt.onclick = () => canjearBolas(c.de, max); caja.appendChild(bt); }
    fila.appendChild(caja);
    lista.appendChild(fila);
  });
  /* 13/11 Zeta: habilitar al compañero de aventura (cuesta caro, una sola vez) */
  const titK = document.createElement('div');
  titK.style.cssText = "font-family:'Baloo 2',sans-serif;font-size:13px;margin:14px 0 8px;";
  titK.innerHTML = '🐾 Compañero de aventura';
  lista.appendChild(titK);
  { const fila = document.createElement('div'); fila.className = 'shop-row';
    const cuantos = Object.keys(companeroHabs).length;
    const chips = [['Común', 'Común'], ['Poco común', 'Poco Común'], ['Rara', 'Rara'], ['Épico', 'Épico'], ['Legendario', 'Legendario']].map(([t, k]) => `<span class="shop-chip">${t} <b>${COMPANERO_PRECIOS[k].toLocaleString('es-AR')}</b></span>`).join('');
    fila.innerHTML = `<span class="bola-ico" style="font-size:30px;display:flex;align-items:center;justify-content:center;">🐾</span>
      <span class="txt"><b>Compañero de aventura</b>Un Pokémon tuyo te sigue por el mapa. Se habilita <b style="display:inline">una vez por Pokémon</b> desde su ficha (📖 Pokédex) y el precio sale de su rareza (en 🪙):<span class="shop-chips">${chips}</span>${cuantos ? 'Ya habilitaste ' + cuantos : ''}</span>`;
    const bv = document.createElement('button'); bv.className = 'open-btn'; bv.style.cssText = 'padding:9px 14px;margin-top:8px;width:100%;'; bv.textContent = '🐾 Ver los Pokémon que podés elegir';
    bv.onclick = () => abrirCompaneros(); fila.querySelector('.txt').appendChild(bv);
    lista.appendChild(fila); }
  if(tiendaDiamantes()){
    const tit = document.createElement('div');
    tit.style.cssText = "font-family:'Baloo 2',sans-serif;font-size:13px;margin:14px 0 8px;";
    tit.innerHTML = `💎 Monturas · tenés <b>${diamantes}</b> diamantes`;
    lista.appendChild(tit);
    Object.keys(MONTURAS).forEach(clave => {
      const m = MONTURAS[clave], mia = !!monturas[clave];
      const fila = document.createElement('div');
      fila.className = 'shop-row';
      fila.innerHTML = `<img class="bola-ico" src="https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${m.id}.png" alt="" style="width:48px;height:48px;object-fit:contain;">
        <span class="txt"><b>${m.nombre}</b>${m.hombro ? 'Te lleva sentado en su hombro' : 'Subite a su espalda'} · vas más rápido${mia && montura === clave ? '<br><b style="display:inline">Puesta ✔</b>' : ''}</span>`;
      const btn = document.createElement('button');
      btn.className = 'open-btn'; btn.style.padding = '9px 14px';
      if(mia){ btn.textContent = montura === clave ? 'Bajar' : 'Usar'; btn.onclick = () => monturaElegirServidor(montura === clave ? null : clave); }
      else { btn.textContent = `${m.precio} 💎`; btn.disabled = diamantes < m.precio; btn.onclick = () => monturaComprarServidor(clave); }
      fila.appendChild(btn);
      lista.appendChild(fila);
    });
  }
}

/* 13/11 Zeta: cambiar pokébolas (copia de CANJES_BOLAS del servidor, juego.js): 10 rojas → 1 azul · 6 azules → 1 ultra · 5 ultras → 1 maestra (300 rojas = 1 maestra: tienen que ser DIFÍCILES) */
/* Tope diario de maestras cambiadas (Zeta 13/11): 5 por día. canjesDia = {claveDeDía: cuántas}, como comprasDia. */
const CANJE_MAESTRA_POR_DIA = 5;
let canjesDia = {};
try{ canjesDia = JSON.parse(localStorage.getItem('album-canjes-dia') || '{}') || {}; }catch(e){}
const maestrasCambiadasHoy = () => (canjesDia && canjesDia[claveCooldownCompra()]) || 0;
const CANJES_BOLAS = [{de: 'roja', a: 'azul', cuesta: 10}, {de: 'azul', a: 'ultra', cuesta: 6}, {de: 'ultra', a: 'maestra', cuesta: 5}];
function canjearBolas(de, veces){
  if(MODO_SERVIDOR) return canjearBolasServidor(de, veces);
  const c = CANJES_BOLAS.find(x => x.de === de); if(!c) return;
  const n = Math.max(1, Math.min(100, veces | 0)), gasto = c.cuesta * n;
  if((bolas[de] || 0) < gasto) return;
  if(c.a === 'maestra' && maestrasCambiadasHoy() + n > CANJE_MAESTRA_POR_DIA) return;
  bolas[de] -= gasto; bolas[c.a] = (bolas[c.a] || 0) + n;
  if(c.a === 'maestra'){ canjesDia = {[claveCooldownCompra()]: maestrasCambiadasHoy() + n}; try{ localStorage.setItem('album-canjes-dia', JSON.stringify(canjesDia)); }catch(e){} }
  saveProgress(); renderTienda();
  document.getElementById('shopFeedback').innerHTML = `Cambiaste ${gasto} <b>${BOLAS[de].nombre}</b> por ${n} <b>${BOLAS[c.a].nombre}</b>`;
}
function comprarBola(tipo){
  if(MODO_SERVIDOR) return comprarBolaServidor(tipo);
  const b = BOLAS[tipo];
  if(!puedeComprar(tipo)) return;
  coins -= b.precio;
  bolas[tipo] += b.cantidad;
  if(b.porDia){
    const hoy = claveCooldownCompra();
    comprasDia = {[hoy]: Object.assign({}, comprasDia[hoy])};   // sólo se guarda la clave actual
    comprasDia[hoy][tipo] = (comprasDia[hoy][tipo] || 0) + 1;
  }
  updateCoins();
  saveProgress();
  renderTienda();
  const evComp = eventoActivo();
  const proxima = (evComp && evComp.cooldownCompraMaestraMin)
    ? `en ${evComp.cooldownCompraMaestraMin} min`
    : 'mañana';
  document.getElementById('shopFeedback').innerHTML =
    `Compraste ${b.cantidad > 1 ? b.cantidad + ' ' : ''}<b>${b.nombre}</b>` +
    (b.porDia ? ' · la próxima, ' + proxima : '');
}

/* ---------- Abrir / cerrar la aventura ---------- */
function abrirAventura(){
  if(AVENTURA_CENTRAL && advAbierto){ if(typeof cerrarMenuCentral === 'function') cerrarMenuCentral(); return; }   // ya estás en la Aventura: "Ir a la aventura" sólo cierra el menú
  advAbierto = true;
  document.getElementById('advOverlay').classList.add('show');
  /* pantalla de carga: se muestra YA (antes del trabajo pesado) para que no parezca que se colgó, y se retira sola cuando el mapa está dibujado */
  const car = document.getElementById('advCargando'), t0 = performance.now(), primera = !advDibujado;
  if(car){ clearTimeout(car._t); car.hidden = false; car.classList.remove('fuera'); }
  // pantalla completa de verdad donde el navegador lo permita (tiene que pedirse dentro del toque)
  try{
    const el = document.documentElement;
    if(!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => {});
  }catch(e){}
  const terminar = () => {
    if(!car) return;
    const falta = Math.max(0, (primera ? 900 : 450) - (performance.now() - t0));   // que la animación se llegue a ver
    car._t = setTimeout(() => { car.classList.add('fuera'); car._t = setTimeout(() => { car.hidden = true; }, 420); }, falta);
  };
  requestAnimationFrame(() => setTimeout(() => {
    if(!advAbierto){ if(car) car.hidden = true; return; }      // cerró la Aventura mientras cargaba
    try{ abrirAventuraAhora(); } finally { requestAnimationFrame(() => requestAnimationFrame(terminar)); }
  }, 40));
}
/* red de seguridad: true si el personaje está en un pozo cerrado (menos de 400 casilleros alcanzables) y no puede salir */
function advEncerrado(){
  const sx = Math.floor(advPx / ADV_PX), sy = Math.floor(advPy / ADV_PX);
  const visto = new Set([sx + ',' + sy]), cola = [[sx, sy]];
  while(cola.length){
    const [x, y] = cola.pop();
    for(const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if(visto.has(k)) continue;
      const t = advTileEn(nx, ny);
      if(!t || !t.walk) continue;
      visto.add(k); cola.push([nx, ny]);
      if(visto.size >= 400) return false;
    }
  }
  return true;
}
function abrirAventuraAhora(){
  try{ precargarHojasNpc(); }catch(e){}   // 15/11: recién ahora se bajan las hojas de los NPC y líderes
  /* 11/11: se usa advInicioHecho y NO advDibujado: el pedido de pantalla completa dispara un 'resize' en el celular que llama a advRender() antes de acá, marcaba el mapa como dibujado y el personaje quedaba trabado en la esquina (1,1) */
  if(!advInicioHecho && AVENTURA_CENTRAL){   // 22/11: volver al mismo lugar donde estabas (si fue hace menos de 12 h y es un lugar válido)
    try{
      const g = JSON.parse(localStorage.getItem(ADV_POS_KEY) || 'null');
      advMapa = 'overworld';
      const t = g && advTileEn(g.x, g.y);
      if(g && Date.now() - g.t < 12 * 3600e3 && t && t.walk && !t.entra){ advPonerEn(g.x, g.y); advZonaActual = ''; }
    }catch(e){}
  }
  const _t0 = advTileEn(Math.floor(advPx / ADV_PX), Math.floor(advPy / ADV_PX));
  const _volvio = AVENTURA_CENTRAL && !advInicioHecho && advPx !== 16 && advPy !== 16;   // ya se la puso en el lugar guardado
  if(!_volvio && (!advInicioHecho || (advMapa === 'overworld' && (!_t0 || !_t0.walk || advEncerrado())))){
    const inicio = advBuscarTile('overworld', '@');
    advPonerEn(inicio.x, inicio.y);
    advZonaActual = '';
  }
  advInicioHecho = true;
  sacarDeZonaCerrada();
  advRender();
  advSyncHud();
  advMensaje((textoAvisoClima() || 'Caminá hasta la <b>hierba alta</b> o el <b>lago</b> para que salgan Pokémon') + '<br>' + avisoIncursiones());
  actualizarClima();
  // la ayuda de los mandos se retira sola: después tapa el mapa
  const ayuda = document.querySelector('.adv-ayuda');
  if(ayuda){ ayuda.classList.remove('oculta'); clearTimeout(abrirAventura._t); abrirAventura._t = setTimeout(() => ayuda.classList.add('oculta'), 9000); }
  advUltimo = performance.now();
  if(!advRaf) advRaf = requestAnimationFrame(advCiclo);
  actualizarPuntoIncursion();
  if(typeof mundoEntrar === 'function') mundoEntrar();
}

function cerrarAventura(){
  if(AVENTURA_CENTRAL) return;   // en el modo central la Aventura es la pantalla principal: no se cierra
  advAbierto = false; advTrenAbordo = false;
  advEje = {x:0, y:0};
  if(advRaf){ cancelAnimationFrame(advRaf); advRaf = null; }
  sincronizarObjetos([], 1);        // esconder las pokébolas del piso al salir
  salvajes = [];
  if(typeof mundoSalir === 'function') mundoSalir();
  document.getElementById('advOverlay').classList.remove('show');
  { const car = document.getElementById('advCargando'); if(car){ clearTimeout(car._t); car.hidden = true; } cerrarPanelIncursiones(); }
  try{ if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); }catch(e){}
}

/* ---------- Teclado (se mantiene apretada la tecla) ---------- */
const TECLAS = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0],
                w:[0,-1], s:[0,1], a:[-1,0], d:[1,0]};
const teclasApretadas = new Set();

function ejeDeTeclado(){
  let x = 0, y = 0;
  teclasApretadas.forEach(k => { const d = TECLAS[k]; if(d){ x += d[0]; y += d[1]; } });
  return {x:Math.max(-1, Math.min(1, x)), y:Math.max(-1, Math.min(1, y))};
}

const escribiendo = e => e.target && e.target.closest && e.target.closest('input, textarea');   // chat: las letras no mueven al personaje
document.addEventListener('keydown', e => {
  if(!advAbierto || escribiendo(e) || document.querySelector('.overlay.show')) return;   // con la Pokédex o los códigos abiertos, las flechas no mueven al personaje
  const k = TECLAS[e.key] ? e.key : (e.key || '').toLowerCase();
  if(!TECLAS[k]) return;
  e.preventDefault();
  teclasApretadas.add(k);
  if(!stickActivo) advEje = ejeDeTeclado();
});
document.addEventListener('keyup', e => {
  if(escribiendo(e)){ teclasApretadas.clear(); if(!stickActivo) advEje = ejeDeTeclado(); return; }
  const k = TECLAS[e.key] ? e.key : (e.key || '').toLowerCase();
  if(!TECLAS[k]) return;
  teclasApretadas.delete(k);
  if(!stickActivo) advEje = ejeDeTeclado();
});

/* ---------- Joystick ---------- */
const RADIO_STICK = 48;
let stickActivo = false;
let stickPuntero = null;

function moverKnob(dx, dy){
  const knob = document.getElementById('advKnob');
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
}

function stickDesde(ev){
  let dx = ev.clientX - stickCentro.x, dy = ev.clientY - stickCentro.y;
  const largo = Math.hypot(dx, dy);
  if(largo > RADIO_STICK){ dx = dx / largo * RADIO_STICK; dy = dy / largo * RADIO_STICK; }
  moverKnob(dx, dy);
  const vx = dx / RADIO_STICK, vy = dy / RADIO_STICK;
  const fuerza = Math.hypot(vx, vy);
  advEje = fuerza < .22 ? {x:0, y:0} : {x:vx, y:vy};   // zona muerta
}

function soltarStick(){
  stickActivo = false;
  stickPuntero = null;
  moverKnob(0, 0);
  document.getElementById('advStick').classList.remove('activo');
  advEje = ejeDeTeclado();
}

/* Joystick flotante: se toca en cualquier lado de la pantalla y el control aparece ahí mismo */
const stickEl = document.getElementById('advStick');
const zonaToque = document.getElementById('advOverlay');
let stickCentro = {x:0, y:0};
zonaToque.addEventListener('pointerdown', ev => {
  if(stickActivo || ev.target.closest('button, .adv-chatbar')) return;
  ev.preventDefault();
  stickActivo = true;
  stickPuntero = ev.pointerId;
  try{ zonaToque.setPointerCapture(ev.pointerId); }catch(e){}
  const r = stickEl.offsetWidth / 2;
  const pr = zonaToque.getBoundingClientRect();
  const x = Math.min(Math.max(ev.clientX, pr.left + r), pr.right - r);   // que el aro no se salga de la pantalla
  const y = Math.min(Math.max(ev.clientY, pr.top + r), pr.bottom - r);
  stickCentro = {x, y};
  stickEl.style.left = (x - pr.left - r) + 'px';
  stickEl.style.top = (y - pr.top - r) + 'px';
  stickEl.classList.add('activo');
  stickDesde(ev);
});
zonaToque.addEventListener('pointermove', ev => {
  if(!stickActivo || ev.pointerId !== stickPuntero) return;
  ev.preventDefault();
  stickDesde(ev);
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(tipo => {
  zonaToque.addEventListener(tipo, ev => { if(ev.pointerId === stickPuntero) soltarStick(); });
});

let advResizeRaf = 0;
window.addEventListener('resize', () => {
  /* 22/11: el teclado del chat achica la pantalla: no se redibuja el mapa por eso (se hace al cerrarlo); y los 'resize' seguidos se juntan en uno por cuadro */
  if(advAbierto && document.body.classList.contains('chat-abierto')){ if(typeof chatTecladoAjustar === 'function') chatTecladoAjustar(); return; }   // con el teclado abierto el ajuste se hace una sola vez, al terminar
  if(!advAbierto || advResizeRaf) return;
  advResizeRaf = requestAnimationFrame(() => { advResizeRaf = 0; if(advAbierto && !document.body.classList.contains('chat-abierto')) advRender(); });
});
/* 22/11 Zeta: "salí a mandar un WhatsApp, volví y se cerró todo / se tilda". Se guarda dónde estás (para volver al mismo lugar aunque el celular cierre la pestaña por falta de memoria)
   y al volver a la app se retoma: reloj sin saltos, mundo reconectado y mapa redibujado. */
const ADV_POS_KEY = 'album-aventura-pos';
function advGuardarPos(){
  if(!advAbierto || !advInicioHecho) return;
  try{
    const v = advMapa === 'overworld' ? {x: advX, y: advY} : advVuelta;   // adentro de una cueva se vuelve a la entrada
    if(v) localStorage.setItem(ADV_POS_KEY, JSON.stringify({x: v.x, y: v.y, t: Date.now()}));
  }catch(e){}
}
setInterval(advGuardarPos, 4000);
window.addEventListener('pagehide', advGuardarPos);
document.addEventListener('visibilitychange', () => {
  if(document.hidden){ advGuardarPos(); return; }
  if(!advAbierto) return;
  advUltimo = performance.now(); advMedia = 16; advAbiertoT = 0;   // sin saltos de tiempo ni bajar la calidad por lo que pasó en segundo plano
  if(!advRaf) advRaf = requestAnimationFrame(advCiclo);
  requestAnimationFrame(() => { try{ advRender(); }catch(e){} });
  if(typeof mundoRevivir === 'function') mundoRevivir();
});
window.addEventListener('pageshow', ev => { if(ev.persisted && advAbierto){ advUltimo = performance.now(); if(!advRaf) advRaf = requestAnimationFrame(advCiclo); if(typeof mundoRevivir === 'function') mundoRevivir(); } });

document.getElementById('advBtn').onclick = abrirAventura;
document.getElementById('advCloseBtn').onclick = cerrarAventura;
document.getElementById('encCloseBtn').onclick = cerrarEncuentro;
document.getElementById('shopCloseBtn').onclick = () => document.getElementById('shopOverlay').classList.remove('show');
document.getElementById('repetidasBtn').onclick = () => { document.getElementById('repetidasOverlay').classList.add('show'); document.getElementById('repetidasCloseBtn').focus({preventScroll:true}); };
document.getElementById('repetidasCloseBtn').onclick = () => { document.getElementById('repetidasOverlay').classList.remove('show'); document.getElementById('repetidasBtn').focus({preventScroll:true}); };
document.getElementById('repetidasAtrasBtn').onclick = () => document.getElementById('repetidasCloseBtn').click();
document.getElementById('evolucionarBtn').onclick = abrirEvolucion;
document.getElementById('evolucionCloseBtn').onclick = () => document.getElementById('evolucionOverlay').classList.remove('show');
document.getElementById('evolucionAtrasBtn').onclick = () => document.getElementById('evolucionCloseBtn').click();
document.getElementById('intercambioBtn').onclick = abrirIntercambio;
/* atajos de la Aventura: la Pokédex y los códigos se abren encima del mapa (los paneles tienen más z-index que la Aventura) */
document.getElementById('advTiendaBtn').onclick = () => { teclasApretadas.clear(); advEje = {x: 0, y: 0}; abrirTienda(); };
document.getElementById('advPokedexBtn').onclick = () => { teclasApretadas.clear(); advEje = {x: 0, y: 0}; if(gridSucio) renderGrid(); document.getElementById('pokedexOverlay').classList.add('show'); };
document.getElementById('advCodigosBtn').onclick = () => { teclasApretadas.clear(); advEje = {x: 0, y: 0}; abrirIntercambio(); };
document.getElementById('advIncInfoBtn').onclick = abrirPanelIncursiones;
document.getElementById('advIncCerrar').onclick = cerrarPanelIncursiones;
setInterval(() => { if(advAbierto) actualizarPuntoIncursion(); }, 15000);
document.getElementById('intercambioCloseBtn').onclick = () => document.getElementById('intercambioOverlay').classList.remove('show');
document.getElementById('intercambioAtrasBtn').onclick = () => document.getElementById('intercambioCloseBtn').click();
document.getElementById('canjeCodigoBtn').onclick = canjearCodigoInput;
document.getElementById('codigoCardCerrarBtn').onclick = () => document.getElementById('codigoCardOverlay').classList.remove('show');
document.getElementById('codigoCardCancelarBtn').onclick = () => {
  const b = document.getElementById('codigoCardCancelarBtn');
  cancelarCodigo(document.getElementById('codigoCardTexto').textContent, b, (ok, txt) => {
    document.getElementById('codigoCardOverlay').classList.remove('show');
    b.disabled = false; b.textContent = 'Cancelar código';
    avisoIntercambio(ok, txt);
  });
};
/* Intercambio: botón "Arriba" que aparece al bajar por la lista */
(() => {
  const panel = document.getElementById('intercambioOverlay').querySelector('.reveal-panel');
  const arriba = document.getElementById('intercambioArribaBtn');
  panel.addEventListener('scroll', () => { arriba.hidden = panel.scrollTop < 240; }, {passive:true});
  arriba.onclick = () => panel.scrollTo({top:0, behavior:'smooth'});
})();
document.getElementById('codigoCardWhatsBtn').onclick = () => {
  const cod = document.getElementById('codigoCardTexto').textContent;
  compartirCodigoWhatsApp(cod, Number(document.getElementById('codigoCardOverlay').dataset.pokemonId) || 0);
};
document.getElementById('codigoCardCopiarBtn').onclick = () => copiarTexto(document.getElementById('codigoCardTexto').textContent, document.getElementById('codigoCardCopiarBtn'));
document.getElementById('canjeCodigoInput').addEventListener('keydown', e => { if(e.key === 'Enter') canjearCodigoInput(); });

document.getElementById('closeBtn').onclick = () => document.getElementById('overlay').classList.remove('show');
document.getElementById('pokedexBtn').onclick = () => { if(gridSucio) renderGrid(); document.getElementById('pokedexOverlay').classList.add('show'); };
document.getElementById('pokedexCloseBtn').onclick = () => document.getElementById('pokedexOverlay').classList.remove('show');
document.getElementById('quizCloseBtn').onclick = () => { ocultarReloj(); document.getElementById('quizOverlay').classList.remove('show'); };
document.getElementById('quizNextBtn').onclick = startQuiz;
document.getElementById('openBtn').onclick = openPack;
document.getElementById('canjeBtn').onclick = canjearRepetidas;
document.getElementById('battleBtn').onclick = () => abrirArena();
document.getElementById('battleCloseBtn').onclick = () => { ocultarReloj(); document.getElementById('battleOverlay').classList.remove('show'); };
document.getElementById('battleNextBtn').onclick = () => document.getElementById('battleCloseBtn').click();
document.getElementById('earnBtn').onclick = startQuiz;
document.getElementById('resetBtn').onclick = resetProgress;

document.getElementById('packSize').textContent = PACK_SIZE;
document.getElementById('packCost').textContent = PACK_COST;

loadProgress();
renderRegionFilters();
renderEstadoFilters();
renderFilters();
renderGrid();
updateProgress();
updateCoins();

/* =================== RANKING COMPARTIDO =================== */
const API_BASE   = 'https://n8n.consultorarz.com/webhook';
const NAME_KEY   = 'album-kanto-jugador';
const DEVICE_KEY = 'album-kanto-dispositivo';
let dispositivo  = '';
try{ dispositivo = localStorage.getItem(DEVICE_KEY) || ''; }catch(e){}
if(!dispositivo){
  dispositivo = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  try{ localStorage.setItem(DEVICE_KEY, dispositivo); }catch(e){}
}
let jugador      = '';

/* Regalos puntuales de monedas. Se aplican UNA sola vez por dispositivo y sólo
   al entrenador que corresponde; los ids ya cobrados quedan en localStorage.
   Sirve para reconocer algo fuera del juego sin tocar el localStorage a mano. */
const REGALOS_KEY = 'album-kanto-regalos';
const REGALOS = [
  { id: 'zeta-2000-20260906',  para: 'zeta centeno', monedas: 2000 },
  { id: 'todos-900-20260906', para: '*',            monedas: 900  },
  { id: 'compensacion-sobres-20261102', para: '*', monedas: 900 },   // 3 sobres de regalo a las cuentas existentes por la suba de precios (31/10: una sola vez)
  { id: 'agusg-1200-20260906', para: 'agus g.',      monedas: 1200 },
  { id: 'agusg-legendaria-20260906', para: 'agus g.', monedas: 0, legendarias: 1 },
  { id: 'zeta-2legendarias-20260906', para: 'zeta centeno', monedas: 0, legendarias: 2 },
  { id: 'zeta-legendaria-prueba-20260906', para: 'zeta centeno', monedas: 0, legendarias: 1 },
  { id: 'zeta-legendaria-prueba2-20260906', para: 'zeta centeno', monedas: 0, legendarias: 1 },
  { id: 'todos-legendaria-20260906', para: '*',    monedas: 0, legendarias: 1 },
  { id: 'agusg-2000-20260906', para: 'agus g.',      monedas: 2000 },
  { id: 'zeta-1500-aventura-20260906', para: 'zeta centeno', monedas: 1500 },
  { id: 'zeta-bolas-aventura-20260907', para: 'zeta centeno', monedas: 0,
    bolas: {roja: 200, azul: 100, ultra: 100, maestra: 50}, aventura: true },
  { id: 'todos-bolas-aventura-20260907', para: '*', monedas: 0,
    bolas: {roja: 50, azul: 50, ultra: 50, maestra: 2}, aventura: true,
    excluir: ['zeta centeno'] },
  { id: 'mostaza-4000-20260907', para: ['mostaza', 'el mostaza'], monedas: 4000 },
  /* 22/10/2026: pedido de Zeta para El Mostaza — 5 shiny fuertes y un Mewtwo de fuerza 100
     (el Mewtwo "acorazado" no existe como figurita: es el 150 normal). */
  { id: 'mostaza-5shiny-mewtwo-20261022', para: ['mostaza', 'el mostaza'], monedas: 0,
    ejemplares: [{id:6, f:100, s:true}, {id:149, f:98, s:true}, {id:130, f:96, s:true}, {id:94, f:95, s:true}, {id:65, f:94, s:true}, {id:150, f:100}] },
  /* 22/10/2026: pedido de Zeta para sí mismo — 50.000 monedas, 10 shiny poderosos y un Mewtwo de
     fuerza 100 (el "acorazado" no existe como figurita: es el 150 normal). */
  { id: 'zeta-50000-10shiny-mewtwo-20261022', para: 'zeta centeno', monedas: 50000,
    ejemplares: [{id:6, f:100, s:true}, {id:149, f:99, s:true}, {id:130, f:98, s:true}, {id:94, f:97, s:true}, {id:65, f:96, s:true},
                 {id:248, f:95, s:true}, {id:373, f:94, s:true}, {id:445, f:93, s:true}, {id:376, f:92, s:true}, {id:9, f:91, s:true},
                 {id:150, f:100}] },
  /* 22/10/2026: Zeta pidió el Mewtwo Acorazado para él, poderoso y APARTE del Mewtwo común:
     figurita especial (ver ESPECIALES), se usa en la Arena. */
  /* 22/10/2026: Zeta pidió sacar el Mewtwo shiny común de fuerza 100 que le llegó con el regalo viejo
     'zeta-mewtwo-acorazado-20261022' (antes de que el Acorazado fuera figurita aparte). Sólo se quita
     si ese regalo llegó a cobrarse; si no, no hay nada que sacar. */
  /* 22/10/2026: Zeta pidió otro Charizard y otro Gengar shiny, poderosos. */
  { id: 'zeta-charizard-gengar-shiny-20261022', para: 'zeta centeno', monedas: 0,
    ejemplares: [{id:6, f:100, s:true}, {id:94, f:100, s:true}] },
  /* 26/10/2026: Zeta pidió 6 Pokémon nuevos para pelear (los más fuertes de la Arena, shiny, fuerza 100) con ataques puestos a mano
     [corto, medio, largo; 'Nombre|efecto' fuerza el efecto]: Lucario de lucha con los tres puños (fuego, trueno y hielo), Gengar con
     Meteoros, y a su Mewtwo le cambia el ataque largo por Onda Mental (rayo en línea). */
  { id: 'zeta-equipo-cheto-20261026', para: 'zeta centeno', monedas: 0,
    ejemplares: [
      {id:448, f:100, s:true, m:['Puño Fuego', 'Puño Trueno|rayito', 'Puño Hielo|embestida|cristal']},
      {id:94,  f:100, s:true, m:['Puño Sombra', 'Meteoros', 'Comesueños']},
      {id:493, f:100, s:true, m:['Velocidad Extrema', 'Tierra Viva', 'Hiperrayo']},
      {id:384, f:100, s:true, m:['Garra Dragón', 'Pulso Dragón', 'Ascenso Draco']},
      {id:483, f:100, s:true, m:['Cabeza de Hierro', 'Cañón Resplandor', 'Distorsión']},
      {id:484, f:100, s:true, m:['Hidroariete', 'Pulso Dragón', 'Corte Vacío']}],
    ajustar: [{id:150, m:[null, null, 'Onda Mental']}] },
  /* 26/10/2026: Zeta pidió entrar a jugar con su equipo ya armado en los favoritos de la Arena (el primero sale primero):
     Arceus, Dialga, Mewtwo, Rayquaza, Lucario y Gengar. */
  { id: 'zeta-favoritos-20261026', para: 'zeta centeno', monedas: 0, favoritos: [493, 483, 150, 384, 448, 94] },
  { id: 'zeta-quitar-mewtwo-shiny-20261022', para: 'zeta centeno', monedas: 0,
    quitar: [{id:150, f:100, s:true}], siCobro: 'zeta-mewtwo-acorazado-20261022' },
  { id: 'zeta-acorazado-especial-20261022', para: 'zeta centeno', monedas: 0, especiales: [{id:10150, f:100}] },
  /* 13/11/2026: Pikachu de Ash (edición especial, 6 ataques) SÓLO para la cuenta principal de Zeta (la del Mostaza se sacó a pedido: no llegó y prefirió no arriesgar mandárselo a otra persona). */
  /* 29/11: las 56 megas para que Zeta las pruebe antes de liberarlas */
  { id: 'zeta-megas-prueba-20261129', para: 'zeta centeno', monedas: 0, especiales: [
    {id:10033, f:100}, {id:10035, f:100}, {id:10036, f:100}, {id:10090, f:100}, {id:10073, f:100}, {id:10278, f:100}, {id:10037, f:100}, {id:10279, f:100}, {id:10071, f:100}, {id:10038, f:100}, {id:10039, f:100}, {id:10280, f:100}, {id:10040, f:100}, {id:10041, f:100}, {id:10042, f:100}, {id:10281, f:100}, {id:10043, f:100}, {id:10044, f:100}, {id:10282, f:100}, {id:10283, f:100}, {id:10045, f:100}, {id:10072, f:100}, {id:10046, f:100}, {id:10047, f:100}, {id:10284, f:100}, {id:10048, f:100}, {id:10049, f:100}, {id:10065, f:100}, {id:10050, f:100}, {id:10064, f:100}, {id:10051, f:100}, {id:10066, f:100}, {id:10052, f:100}, {id:10053, f:100}, {id:10054, f:100}, {id:10055, f:100}, {id:10070, f:100}, {id:10087, f:100}, {id:10067, f:100}, {id:10056, f:100}, {id:10057, f:100}, {id:10074, f:100}, {id:10089, f:100}, {id:10076, f:100}, {id:10062, f:100}, {id:10063, f:100}, {id:10079, f:100}, {id:10088, f:100}, {id:10058, f:100}, {id:10059, f:100}, {id:10060, f:100}, {id:10068, f:100}, {id:10285, f:100}, {id:10286, f:100}, {id:10069, f:100}, {id:10075, f:100}] },
  { id: 'pikachu-ash-zeta-mostaza-20261113', para: 'zeta centeno', monedas: 0, especiales: [{id:10156, f:100}] },
  /* 13/11/2026: pedido de Zeta — 20.000 monedas para El Mago, El Pela y JokeR (nombres confirmados en la base: 'el mago', 'el pela', 'joker'; sin variantes para no mandarle a otra persona). */
  { id: 'monedas-20000-mago-pela-joker-20261113', para: ['el mago', 'el pela', 'joker'], monedas: 20000 },
  { id: 'todos-2500-bolas-20260907', para: '*', monedas: 2500,
    bolas: {roja: 25, azul: 50, ultra: 20, maestra: 10}, aventura: true },
  { id: 'matias-bolas-kanto-20260908', para: 'matias', monedas: 0,
    bolas: {roja: 50, azul: 50, ultra: 50, maestra: 5}, aventura: true },
  { id: 'matias-pikachu-20260908', para: 'matias', monedas: 0, especies: [25] },
  { id: 'matias-faltante2-20260908', para: 'matias', monedas: 0, faltantes: 1 },
  { id: 'matias-monedas-20260908', para: 'matias', monedas: 1000 },
  { id: 'zeta-5000-20260908', para: 'zeta centeno', monedas: 5000 },
  { id: 'evento-bienvenida-aniversario-pachamanga-2026-10', para: '*', monedas: 1500,
    legendarias: 1, bolas: {roja: 20, azul: 15, ultra: 8, maestra: 1},
    soloDuranteEvento: 'aniversario-pachamanga-2026-10' }
];

/* Misma normalización que usa el registro de nombres en el servidor:
   sin tildes, en minúsculas y con los espacios colapsados. */
function claveNombre(n){
  return (n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

function avisoRegalo(txt){
  document.getElementById('battleTitle').textContent = '¡Regalo!';
  document.getElementById('battleStage').innerHTML = '<div class="bat-aviso">' + txt + '</div>';
  document.getElementById('battleFeedback').textContent = '';
  document.getElementById('battleOverlay').classList.add('show');
}

/* Regala una legendaria: primero de las que le faltan al álbum; si ya las
   tiene todas, entra como repetida (sirve para el canje). */
function regalarLegendaria(){
  let legendarias = DATA_LIBRE.filter(p => p.rarity === 'Legendario');
  /* Durante un evento soloRegion12 esto también respeta Kanto/Johto, salvo
     que el jugador ya tenga las de esas dos regiones y no quede ninguna
     para elegir — ahí se prioriza NO perder el regalo (ver aplicarRegalos:
     el regalo se marca usado pase lo que pase) por sobre la restricción. */
  const ev = eventoVistaActiva();
  if(ev){
    const soloKJ = legendarias.filter(p => IDS_KANTO_JOHTO.has(p.id));
    if(soloKJ.length) legendarias = soloKJ;
  }
  if(!legendarias.length) return null;
  const faltan = legendarias.filter(p => !state[p.id].got);
  const lista  = faltan.length ? faltan : legendarias;
  const p = lista[Math.floor(Math.random() * lista.length)];
  const isNew = !state[p.id].got;
  if(isNew) state[p.id].got = true;
  else state[p.id].dup++;
  /* Mismo formato que usa openPack(), así entra directo en la carta dorada. */
  return {p, isNew};
}

/* Regala una figurita al azar de las que le faltan al álbum (cualquier
   rareza/región), igual mecánica que regalarLegendaria() pero sin filtrar
   por rareza. Si ya lo tiene todo, entra como repetida. */
function regalarFaltante(){
  let universo = DATA_LIBRE;
  const ev = eventoVistaActiva();
  if(ev){
    const soloKJ = DATA_LIBRE.filter(p => IDS_KANTO_JOHTO.has(p.id));
    if(soloKJ.length) universo = soloKJ;
  }
  const faltan = universo.filter(p => !state[p.id].got);
  const lista  = faltan.length ? faltan : universo;
  const p = lista[Math.floor(Math.random() * lista.length)];
  const isNew = !state[p.id].got;
  if(isNew) state[p.id].got = true;
  else state[p.id].dup++;
  return {p, isNew};
}

/* Regala una figurita puntual por id (ej. Pikachu = 25), no una rareza al
   azar. Si ya la tiene entra como repetida, igual que el resto de regalos. */
function regalarEspecie(id){
  const p = DATA.find(p => p.id === id);
  if(!p) return null;
  const isNew = !state[p.id].got;
  if(isNew) state[p.id].got = true;
  else state[p.id].dup++;
  return {p, isNew};
}

/* Regala UN ejemplar concreto (fuerza y shiny a medida), no uno al azar. */
/* Ataques fijos de un ejemplar: [corto, medio, largo], cada uno 'Nombre', 'Nombre|efecto' o null (null = el de siempre). */
const movsOk = m => Array.isArray(m) && m.length === 3 && m.every(x => x == null || (typeof x === 'string' && x.length <= 40));
function regalarEjemplar(id, f, shiny, movs){
  const p = DATA.find(d => d.id === id);
  if(!p) return null;
  ejemplares(id);   // completa lo que ya tenía antes de sumar éste
  const isNew = !state[id].got;
  if(isNew) state[id].got = true; else state[id].dup++;
  const e = nuevoEjemplar(f);
  if(shiny) e.s = true;
  if(movsOk(movs)) e.m = movs;
  state[id].ej.push(e);
  return {p, isNew};
}

/* Saca UN ejemplar concreto (misma fuerza y shiny). Si era el único, la figurita vuelve a faltar. */
function quitarEjemplar(id, f, shiny){
  if(!state[id]) return false;
  const l = ejemplares(id), i = l.findIndex(e => e.f === f && !!e.s === !!shiny);
  if(i < 0) return false;
  l.splice(i, 1);
  if(state[id].dup > 0) state[id].dup--; else { state[id].got = false; state[id].dup = 0; }
  return true;
}

function aplicarRegalos(){
  if(MODO_SERVIDOR) return cobrarRegalosServidor();
  let usados = [];
  try{ usados = JSON.parse(localStorage.getItem(REGALOS_KEY) || '[]'); }catch(e){}
  if(!Array.isArray(usados)) usados = [];

  /* Sin nombre todavía no hay entrenador: el regalo espera a que se registre,
     así no se lo lleva la pantalla de bienvenida antes de elegir nombre. */
  const clave = claveNombre(jugador);
  if(!clave) return;

  let total = 0;
  let esAventura = false;
  let esEvento = null;
  const regaladas = [];
  const ejPulls = [];
  const bolasGanadas = {};
  const espPulls = [];
  let quitados = 0;
  REGALOS.forEach(r => {
    /* 'para' puede ser un nombre, '*' (todos) o una LISTA de nombres: sirve
       cuando no se sabe con cuál variante se registró (a "El Mostaza" no le
       llegaba el regalo porque estaba puesto para "mostaza" a secas). */
    const destinos = Array.isArray(r.para) ? r.para : [r.para];
    if(!destinos.includes('*') && !destinos.includes(clave)) return;
    if(r.excluir && r.excluir.indexOf(clave) !== -1) return;
    if(usados.indexOf(r.id) !== -1) return;
    /* Regalo de bienvenida a UN evento puntual: si ese evento no está
       activo ahora, no se entrega NI se marca usado — así queda esperando
       a que el jugador entre durante la ventana correcta, en vez de
       perderse para siempre por haber entrado antes o después. */
    if(r.soloDuranteEvento){
      const ev = eventoActivo();
      if(!ev || ev.slug !== r.soloDuranteEvento) return;
      esEvento = ev;
    }
    /* Quitar un ejemplar puntual que se regaló de más: sólo si el regalo de origen se cobró. */
    if(r.quitar){
      if(r.siCobro && usados.indexOf(r.siCobro) !== -1) r.quitar.forEach(x => { if(quitarEjemplar(x.id, x.f, x.s)) quitados++; });
      usados.push(r.id);
      return;
    }
    coins += (r.monedas || 0);
    for(let i = 0; i < (r.legendarias || 0); i++){
      const pull = regalarLegendaria();
      if(pull) regaladas.push(pull);
    }
    (r.especies || []).forEach(id => {
      const pull = regalarEspecie(id);
      if(pull) regaladas.push(pull);
    });
    (r.especiales || []).forEach(x => {
      const e = ESPECIAL_POR_ID[x.id];
      if(!e) return;
      const nueva = !especiales[x.id];
      if(nueva || x.f > especiales[x.id].f) especiales[x.id] = {f:x.f, c:nuevoEjemplar(x.f).c};
      espPulls.push({p:e, isNew:nueva});
    });
    (r.ejemplares || []).forEach(x => {
      const pull = regalarEjemplar(x.id, x.f, x.s, x.m);
      if(pull) ejPulls.push(pull);
    });
    if(Array.isArray(r.favoritos)){       // equipo favorito de la Arena (un regalo lo puede dejar armado)
      try{ localStorage.setItem('arena-favoritos', JSON.stringify(r.favoritos.filter(Number.isInteger).slice(0, 6))); }catch(e){}
    }
    (r.ajustar || []).forEach(x => {       // cambia los ataques del ejemplar más fuerte que ya tenía
      if(!state[x.id] || !state[x.id].got || !movsOk(x.m)) return;
      const mejor = ejemplares(x.id).reduce((m, e) => (!m || e.f > m.f || (e.f === m.f && e.s)) ? e : m, null);
      if(mejor) mejor.m = x.m;
    });
    for(let i = 0; i < (r.faltantes || 0); i++){
      const pull = regalarFaltante();
      if(pull) regaladas.push(pull);
    }
    if(r.bolas){
      Object.keys(r.bolas).forEach(t => {
        bolas[t] = (bolas[t] || 0) + r.bolas[t];
        bolasGanadas[t] = (bolasGanadas[t] || 0) + r.bolas[t];
      });
    }
    if(r.aventura) esAventura = true;
    usados.push(r.id);
    total += (r.monedas || 0);
  });
  const totalBolas = Object.keys(bolasGanadas).reduce((a, t) => a + bolasGanadas[t], 0);
  if(quitados){
    try{ localStorage.setItem(REGALOS_KEY, JSON.stringify(usados)); }catch(e){}
    saveProgress(); renderGrid(); updateProgress(); enviarPuntaje();
  }
  if(total === 0 && !regaladas.length && !totalBolas && !ejPulls.length && !espPulls.length){
    try{ localStorage.setItem(REGALOS_KEY, JSON.stringify(usados)); }catch(e){}
    return;
  }

  try{ localStorage.setItem(REGALOS_KEY, JSON.stringify(usados)); }catch(e){}
  saveProgress();
  updateCoins();
  if(regaladas.length || ejPulls.length){
    renderGrid();
    updateProgress();
  }
  enviarPuntaje();
  mostrarRegalos({total, regaladas, ejPulls, espPulls, bolasGanadas, esAventura, esEvento});
}

/* El cartel "¡Regalo!" con las cartas de lo que llegó. */
function mostrarRegalos({total, regaladas, ejPulls, espPulls, bolasGanadas, esAventura, esEvento, esBienvenida, mensaje, diamantesGanados, monturasGanadas}){
  const totalBolas = Object.keys(bolasGanadas).reduce((a, t) => a + bolasGanadas[t], 0);
  const partes = [];
  if(total) partes.push('<b>' + total + '</b> monedas');
  if(ejPulls.length) partes.push(ejPulls.map(pull => '<b>' + pull.p.name + '</b>').join(', '));
  if(espPulls.length) partes.push('la figurita especial ' + espPulls.map(pull => '<b>' + pull.p.name + '</b>').join(', '));
  renderEspeciales();
  if(regaladas.length) partes.push((regaladas.length > 1 ? 'las figuritas <b>' : 'la figurita <b>')
    + regaladas.map(pull => pull.p.name).join('</b> y <b>') + '</b>');
  if(totalBolas){
    const nombreBola = {roja: 'Poké Ball', azul: 'Súper Ball', ultra: 'Ultra Ball', maestra: 'Master Ball'};
    partes.push('<b>' + Object.keys(bolasGanadas)
      .map(t => bolasGanadas[t] + ' ' + nombreBola[t])
      .join('</b>, <b>') + '</b>');
  }
  if(monturasGanadas && monturasGanadas.length) partes.push((monturasGanadas.length > 1 ? 'las monturas <b>' : 'la montura <b>')
    + monturasGanadas.map(id => (MONTURAS[id] || {nombre: id}).nombre).join('</b> y <b>') + '</b> 🐴');
  if(diamantesGanados) partes.push('<b>' + diamantesGanados + '</b> 💎 diamantes');
  const cartelAventura = esAventura
    ? '<br><br>🗺️ <b>¡Regalo por el nuevo modo Aventura!</b> Salí a recorrer el mundo y usalas para atrapar Pokémon.'
    : '';
  const cartelEvento = esEvento
    ? '<br><br><b>¡Bienvenido al ' + esEvento.nombre + '!</b> Durante el evento sólo cuentan figuritas de Kanto y Johto.'
    : '';
  const aviso = () => avisoRegalo(esBienvenida
    ? '<b>¡Bienvenido a Entrenadores RZ!</b><br><br>Arrancás con <b>' + coins + '</b> monedas, <b>' + bolas.roja + '</b> Poké Ball y ' +
      (regaladas.length ? 'la figurita <b>' + regaladas[0].p.name + '</b>' : 'tu primera figurita') + '. Abrí sobres, salí de aventura y peleá en la Arena. ¡A jugar!'
    : mensaje ? '<b>' + mensaje + '</b><br><br>Tu premio: ' + partes.join(' y ') + '. ¡Felicitaciones!'
    : 'Te regalaron ' + partes.join(' y ') + '.' + cartelAventura + cartelEvento + ' ¡A jugar!');

  /* La legendaria regalada se muestra con la misma carta dorada del sobre,
     una por una; recién después aparece el cartel del regalo. */
  /* los ejemplares regalados se muestran como cartas (con su ✨ Shiny y su nivel) */
  /* un premio (con mensaje) muestra sus cartas y, al cerrarlas, el cartel de felicitación */
  const cartas = () => {
    showReveal(ejPulls, mensaje ? '¡Tu premio!' : '¡Te regalaron!');
    if(!mensaje) return;
    const ov = document.getElementById('overlay');
    const obs = new MutationObserver(() => { if(!ov.classList.contains('show')){ obs.disconnect(); aviso(); } });
    obs.observe(ov, {attributes:true, attributeFilter:['class']});
  };
  const mostrar = () => espPulls.length ? mostrarEspeciales(espPulls, ejPulls.length ? cartas : aviso)
                                        : ejPulls.length ? cartas() : aviso();
  if(regaladas.length) playSpecialSequence(regaladas, 0, mostrar);
  else mostrar();
}
let rankTab      = 'hoy';
let ultimoTop    = null;
let ultimoEnvio  = 0;
let enviosPend   = null;

function figuritasObtenidas(){
  return Object.values(state).filter(s => s.got).length;
}

function setStatus(txt, esError){
  const el = document.getElementById('rankStatus');
  el.textContent = txt || '';
  el.className = 'rank-status' + (esError ? ' err' : '');
}

/* Se manda como text/plain a propósito: evita el preflight CORS del navegador. */
function enviarPuntaje(){
  if(MODO_SERVIDOR){ clearTimeout(enviosPend); enviosPend = setTimeout(cargarTop, 1500); return; }
  if(!jugador) return;
  const ahora = Date.now();
  if(ahora - ultimoEnvio < 3000){
    clearTimeout(enviosPend);
    enviosPend = setTimeout(enviarPuntaje, 3000 - (ahora - ultimoEnvio));
    return;
  }
  ultimoEnvio = ahora;
  const cuerpo = {
    jugador: jugador,
    figuritas: figuritasObtenidas(),
    total: DATA.length,
    monedas: coins
  };
  fetch(API_BASE + '/pokemon-score', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify(cuerpo)
  }).then(r => {
    if(!r.ok) throw new Error('HTTP ' + r.status);
    return cargarTop();
  }).catch(() => setStatus('sin conexión con el ranking', true));

  enviarPuntajeEvento();
}

/* =================== RANKING DE MAESTROS =================== */
/* Se manda después de cada pelea de la arena (el acumulado, no la pelea
   suelta): el servidor se queda con la fila de más puntos de cada uno. */
let ultimoTopMaestro = null, topMaestroFallo = false;
function enviarMaestro(){
  if(MODO_SERVIDOR) return cargarTopMaestro();
  if(!jugador || !maestro.peleas) return Promise.resolve();
  return fetch(API_BASE + '/pokemon-maestro-score', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({jugador: jugador, pts: maestro.pts, ganadas: maestro.ganadas, peleas: maestro.peleas})
  }).then(r => {
    if(!r.ok) throw new Error('HTTP ' + r.status);
    return cargarTopMaestro();
  }).catch(() => {});
}
let ultimoTopSemana = null, subMaestro = 'semana';
function cargarTopSemana(){
  if(!MODO_SERVIDOR) return Promise.resolve();
  return fetch(SERVIDOR_URL + '/semana-top' + qYo(), {cache: 'no-store'})
    .then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(d => { ultimoTopSemana = d; if(rankTab === 'maestro' || rankTab === 'hoy') renderRank(); })
    .catch(() => {});
}
function cargarTopMaestro(){
  cargarTopSemana();
  return fetch(MODO_SERVIDOR ? SERVIDOR_URL + '/maestro-top' + qYo() : API_BASE + '/pokemon-maestro-top', {cache: 'no-store'})
    .then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(data => { ultimoTopMaestro = data; topMaestroFallo = false; if(rankTab === 'maestro') renderRank(); })
    .catch(() => { topMaestroFallo = true; if(rankTab === 'maestro') renderRank(); });
}

/* Maestros tiene tres vistas: la semana de la Arena, los coleccionistas de la semana (sobres) y el histórico de siempre.
   Lo de la semana arranca de cero cada lunes 00:00; el histórico, los rangos y el álbum no se tocan. */
const semanalActivo = () => MODO_SERVIDOR && !!ultimoTopSemana && ultimoTopSemana.activa !== false;
function pintarSubMaestro(){
  let sub = document.getElementById('rankSub');
  if(!sub){
    sub = document.createElement('div');
    sub.id = 'rankSub'; sub.className = 'rank-sub-tabs';
    document.getElementById('rankList').parentNode.insertBefore(sub, document.getElementById('rankAyuda') || document.getElementById('rankList'));
  }
  sub.hidden = rankTab !== 'hoy' || !semanalActivo();   // 12/11 Zeta: las vistas de la semana van SÓLO en Semanal (en Maestros se repetían)
  if(sub.hidden) return;
  /* La pestaña Semanal (antes "Hoy") sólo tiene las dos vistas de la semana; el histórico queda en Maestros. */
  const op = [['semana', '⚔️ Arena'], ['colec', '📦 Sobres']];
  if(subMaestro === 'historico') subMaestro = 'semana';
  sub.innerHTML = op.map(o => '<button type="button" class="rank-subchip' + (subMaestro === o[0] ? ' on' : '') + '" data-sub="' + o[0] + '">' + o[1] + '</button>').join('');
  sub.querySelectorAll('button').forEach(b => b.onclick = () => { subMaestro = b.dataset.sub; renderRank(); });
}
function textoFaltaSemana(fin){
  const ms = new Date(fin).getTime() - Date.now();
  if(!(ms > 0)) return 'cierra en este momento';
  const d = Math.floor(ms / 86400e3), h = Math.floor(ms % 86400e3 / 3600e3), m = Math.floor(ms % 3600e3 / 60e3);
  return 'cierra el lunes 00:00 · faltan ' + (d ? d + ' d ' : '') + h + ' h' + (d ? '' : ' ' + m + ' min');
}
function esc(t){ return String(t).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])); }
/* 1°, 2° y 3° con premio propio y del 4° al 10° el mismo: se muestra agrupado ("4°–10°") para que sea corto y claro */
function agruparPremios(textos){
  const gr = [];
  textos.forEach((t, i) => { const g = gr[gr.length - 1]; if(g && g.t === t) g.hasta = i + 1; else gr.push({t, desde: i + 1, hasta: i + 1}); });
  return gr;
}
/* 18/11 (Zeta): "dónde está cada jugador". El servidor devuelve el puesto del jugador en cada ranking (`yo`, se pide con ?yo=nombre). */
const qYo = () => (typeof jugador === 'string' && jugador ? '?yo=' + encodeURIComponent(jugador) : '');
const AYUDA_RANK = {
  semana: '⚔️ <b>Arena</b>: gana quien suma más puntos peleando esta semana. Se reinicia cada lunes y hay premios.',
  colec: '📦 <b>Sobres</b>: gana quien abre más cartas esta semana. Se reinicia cada lunes y hay premios.',
  historico: '📖 Quién tiene <b>más figuritas</b> en su álbum, de siempre. El premio grande es completar la Pokédex.',
  maestro: '🏅 Puntos de la <b>Arena de todos los tiempos</b>. De ellos sale tu rango de Maestro.',
  liga: '🏟️ Los <b>10 primeros</b> en reunir las <b>19 medallas</b> de los gimnasios clasifican a la Liga de Jujuy.',
  hoy: '📅 Quién sumó más figuritas <b>hoy</b>.',
  evento: '🎉 El ranking del evento que está en juego.',
  salon: '🏛️ Quienes completaron la Pokédex.'
};
function pintarAyudaRank(clave){ const el = document.getElementById('rankAyuda'); if(el){ el.innerHTML = AYUDA_RANK[clave] || ''; el.hidden = !AYUDA_RANK[clave]; } }
/* Tarjeta "Vos vas N.º X": puesto, cuánto falta para pasar al de adelante y qué hacer si todavía no estás. `yo` viene del servidor; `unidad` = 'pts', 'cartas' o 'figuritas'. */
function pintarYoRank(yo, unidad, comoEntrar){
  const el = document.getElementById('rankYo'); if(!el) return;
  if(!MODO_SERVIDOR || !yo){ el.hidden = true; return; }
  el.hidden = false;
  if(!yo.puesto){ el.innerHTML = '<span class="yo-pos">📍</span><div><b>Todavía no estás en este ranking</b><small>' + esc(comoEntrar) + '</small></div>'; return; }
  const sube = yo.puesto === 1 ? '🎉 ¡Vas <b>primero</b>!' : yo.faltan === 0 ? 'Empatás con el <b>' + (yo.puesto - 1) + '.º</b>: con un poco más lo pasás.' : (yo.faltan === 1 ? 'Te falta <b>1 ' + unidad.replace(/s$/, '') : 'Te faltan <b>' + yo.faltan + ' ' + unidad) + '</b> para pasar al <b>' + (yo.puesto - 1) + '.º</b>.';
  el.innerHTML = '<span class="yo-pos">' + yo.puesto + '.º</span><div><b>Vos vas ' + yo.puesto + '.º de ' + yo.total + '</b><small>' + yo.valor + ' ' + unidad + (yo.ganadas !== undefined ? ' · ' + yo.ganadas + ' ganada' + (yo.ganadas === 1 ? '' : 's') : '') + ' · ' + sube + '</small></div>';
}
/* Si el jugador no entra en el top 10, su fila aparece abajo (separada por "···") para que se vea dónde está */
function agregarMiFila(lista, yo, textoScore){
  if(!MODO_SERVIDOR || !yo || !yo.puesto || yo.puesto <= TOPE_RANKING) return;
  const sep = document.createElement('div'); sep.className = 'rank-sep'; sep.textContent = '· · ·'; lista.appendChild(sep);
  const row = document.createElement('div'); row.className = 'rank-row rank-row-ma me';
  row.innerHTML = '<div class="rank-pos"><span>' + yo.puesto + '</span></div><div class="rank-name"><span></span><small class="rank-rango">Vos</small></div><div class="rank-score">' + textoScore + '</div>';
  row.querySelector('.rank-name span').textContent = jugador;
  lista.appendChild(row);
}
function renderRankSemana(lista, cont, done){
  const d = ultimoTopSemana, colec = subMaestro === 'colec';
  if(!d){ lista.innerHTML = '<div class="rank-empty">Cargando la semana…</div>'; cont.hidden = true; done.innerHTML = ''; return; }
  const filas = (colec ? d.colec : d.arena).slice(0, TOPE_RANKING), cfg = colec ? d.premios.colec : d.premios.arena;
  cont.hidden = true;
  const miSem = d.yo && (colec ? d.yo.colec : d.yo.arena);
  pintarAyudaRank(colec ? 'colec' : 'semana');
  pintarYoRank(miSem, colec ? 'cartas' : 'pts', colec ? 'Abrí un sobre para sumar cartas y entrar al ranking de la semana.' : 'Ganá una pelea en la Arena para entrar al ranking de la semana.');
  if(!filas.length) lista.innerHTML = '<div class="rank-empty">' + (colec ? 'Nadie abrió sobres todavía esta semana. ¡Abrí uno y sé el primero!' : 'Nadie ganó todavía esta semana en la Arena. ¡Ganá una pelea y sé el primero!') + '</div>';
  filas.forEach(f => {
    const row = document.createElement('div');
    row.className = 'rank-row rank-row-ma' + (f.jugador === jugador ? ' me' : '');
    row.innerHTML = '<div class="rank-pos">' + iconoPuesto(f.puesto) + '<span>' + f.puesto + '</span></div>' +
      '<div class="rank-name"><span></span><small class="rank-rango"></small></div>' +
      '<div class="rank-score">' + (colec ? f.nuevas + ' <span class="rank-sub">cartas abiertas</span>' : f.pts + ' <span class="rank-sub">pts · ' + f.ganadas + ' ganadas</span>') + '</div>';
    row.querySelector('.rank-name span').textContent = f.jugador;
    row.querySelector('.rank-rango').remove();
    lista.appendChild(row);
  });
  if(miSem) agregarMiFila(lista, miSem, colec ? miSem.valor + ' <span class="rank-sub">cartas abiertas</span>' : miSem.valor + ' <span class="rank-sub">pts · ' + (miSem.ganadas || 0) + ' ganada' + ((miSem.ganadas || 0) === 1 ? '' : 's') + '</span>');
  const ant = d.anterior && (colec ? d.anterior.colec : d.anterior.arena);
  done.innerHTML = '<div class="rank-cierre">⏳ ' + textoFaltaSemana(d.termina) + '</div><details class="hof-det"><summary>🎁 Premios de la semana</summary>' +
    '<div class="hof-sub">' + (colec ? 'Gana el que abre más cartas en sobres: todas cuentan, aunque ya las tengas.' : 'Gana el que suma más puntos peleando en la Arena.') +
    ' Todos arrancan de cero cada lunes.<br>Los premios te llegan solos al entrar al juego.</div>' +
    agruparPremios(cfg.textos).map(g => '<div class="hof-row rango premio-sem"><span class="rango-pts">' + (g.desde === g.hasta ? g.desde + '°' : g.desde + '°–' + g.hasta + '°') + '</span><div class="hof-name">' + esc(g.t) + '</div></div>').join('') +
    '<div class="hof-row rango premio-sem"><span class="rango-pts">+</span><div class="hof-name"><b>Participar</b><br><small>' + (colec ? cfg.minimo + ' cartas abiertas' : cfg.minimo + ' peleas') + ' en la semana: ' + esc(cfg.textoMinimo) + '</small></div></div>' +
    (ant && ant.length ? '<div class="hof-title" style="margin-top:14px">🏅 La semana pasada</div>' + ant.map(g => '<div class="hof-row"><span class="rango-pts">' + g.puesto + '°</span><div class="hof-name"><b>' + esc(g.nombre) + '</b></div></div>').join('') : '') + '</details>';
}
/* Ranking de la Liga de Jujuy (18/11, pedido de Zeta): los clasificados (19 medallas) y la carrera de quién va con cuántas. */
let ultimoLiga = null, ligaFallo = false;
function cargarLigaRank(){
  if(!MODO_SERVIDOR) return Promise.resolve();
  return fetch(SERVIDOR_URL + '/liga' + qYo(), {cache: 'no-store'}).then(r => r.json())
    .then(d => { if(d && d.ok){ ultimoLiga = d; ligaFallo = false; } else ligaFallo = true; if(rankTab === 'liga') renderRank(); })
    .catch(() => { ligaFallo = true; if(rankTab === 'liga') renderRank(); });
}
function renderRankLiga(lista, cont, done){
  cont.hidden = true; done.innerHTML = '';
  pintarAyudaRank('liga');
  if(!MODO_SERVIDOR){ pintarYoRank(null); lista.innerHTML = '<div class="rank-empty">La Liga se juega con tu cuenta: entrá con tu usuario.</div>'; return; }
  if(!ultimoLiga){
    pintarYoRank(null);
    lista.innerHTML = ligaFallo ? '<div class="rank-empty">No se pudo cargar la Liga.<br><button type="button" class="close-btn" id="rankReintentarLiga" style="margin-top:10px;padding:10px 18px;">Reintentar</button></div>' : '<div class="rank-empty">Cargando la Liga…</div>';
    const b = document.getElementById('rankReintentarLiga'); if(b) b.onclick = () => cargarLigaRank();
    return;
  }
  const d = ultimoLiga, cupos = d.cupos || 10, clas = d.clasificados || [], tot = d.total || 19;
  const yo = d.yo || null;
  const soyClas = clas.some(c => (c.nombre || '').toLowerCase() === (jugador || '').toLowerCase());
  if(soyClas){ const el = document.getElementById('rankYo'); el.hidden = false; el.innerHTML = '<span class="yo-pos">🏟️</span><div><b>¡Ya estás clasificado a la Liga!</b><small>Entraste entre los ' + cupos + ' primeros con las ' + tot + ' medallas.</small></div>'; }
  else pintarYoRank(yo, 'medallas', 'Ganale al primer líder de gimnasio en la Aventura para entrar a la carrera.');
  /* 1) la carrera de medallas (lo que hoy tiene movimiento) */
  const h2 = document.createElement('div'); h2.className = 'rank-sec'; h2.innerHTML = '🏅 La carrera: medallas de cada uno';
  lista.appendChild(h2);
  const car = d.carrera || [];
  if(!car.length) lista.insertAdjacentHTML('beforeend', '<div class="rank-empty">Todavía nadie ganó una medalla. ¡Vencé al primer líder y arrancá la carrera!</div>');
  car.forEach(f => {
    const row = document.createElement('div');
    row.className = 'rank-row rank-row-ma' + ((f.nombre || '').toLowerCase() === (jugador || '').toLowerCase() ? ' me' : '');
    row.innerHTML = '<div class="rank-pos"><span>' + f.puesto + '</span></div><div class="rank-name"><span></span><small class="rank-rango">' + (f.clasificado ? 'Clasificado ✅' : '') + '</small></div><div class="rank-score">' + f.medallas + '<span class="rank-sub">de ' + tot + ' medallas</span></div>';
    row.querySelector('.rank-name span').textContent = f.nombre;
    if(!f.clasificado) row.querySelector('.rank-rango').remove();
    lista.appendChild(row);
  });
  if(yo && yo.puesto && yo.puesto > 10 && !soyClas){
    const sep = document.createElement('div'); sep.className = 'rank-sep'; sep.textContent = '· · ·'; lista.appendChild(sep);
    const row = document.createElement('div'); row.className = 'rank-row rank-row-ma me';
    row.innerHTML = '<div class="rank-pos"><span>' + yo.puesto + '</span></div><div class="rank-name"><span></span><small class="rank-rango">Vos</small></div><div class="rank-score">' + yo.valor + '<span class="rank-sub">de ' + tot + ' medallas</span></div>';
    row.querySelector('.rank-name span').textContent = jugador;
    lista.appendChild(row);
  }
  /* 2) los clasificados, aparte y abajo: sin nadie es una sola línea; con clasificados se listan sólo los que ya están */
  const h1 = document.createElement('div'); h1.className = 'rank-sec rank-sec-clas'; h1.innerHTML = '🏟️ Clasificados a la Liga <b>' + clas.length + '/' + cupos + '</b>';
  lista.appendChild(h1);
  if(!clas.length) lista.insertAdjacentHTML('beforeend', '<div class="rank-empty rank-empty-clas">Todavía no hay clasificados: los ' + cupos + ' lugares están libres. Entra quien reúna primero las ' + tot + ' medallas.</div>');
  else{
    clas.slice().sort((x, y) => x.puesto - y.puesto).forEach(c => {
      const row = document.createElement('div');
      row.className = 'rank-row rank-row-ma' + ((c.nombre || '').toLowerCase() === (jugador || '').toLowerCase() ? ' me' : '');
      row.innerHTML = '<div class="rank-pos">' + iconoPuesto(c.puesto) + '<span>' + c.puesto + '</span></div><div class="rank-name"><span></span><small class="rank-rango"></small></div><div class="rank-score">✅</div>';
      row.querySelector('.rank-name span').textContent = c.nombre;
      const hr = row.querySelector('.rank-rango'); if(typeof horaLiga === 'function') hr.textContent = horaLiga(c.ts); else hr.remove();
      lista.appendChild(row);
    });
    if(clas.length < cupos) lista.insertAdjacentHTML('beforeend', '<div class="rank-empty rank-empty-clas">Quedan <b>' + (cupos - clas.length) + '</b> lugar' + (cupos - clas.length === 1 ? '' : 'es') + ' libre' + (cupos - clas.length === 1 ? '' : 's') + '.</div>');
  }
}
function renderRankMaestro(lista, cont, done){
  /* 12/11 Zeta: Maestros muestra sólo el ranking de siempre de la Arena; lo de la semana (Arena y Sobres) está en Semanal y no se repite acá */
  return renderRankMaestroHistorico(lista, cont, done);
}
function renderRankMaestroHistorico(lista, cont, done){
  if(!ultimoTopMaestro){
    lista.innerHTML = topMaestroFallo
      ? '<div class="rank-empty">No se pudo cargar el ranking de Maestros.<br><button type="button" class="close-btn" id="rankReintentarMa" style="margin-top:10px;padding:10px 18px;">Reintentar</button></div>'
      : '<div class="rank-empty">Cargando el ranking de Maestros…</div>';
    const b = document.getElementById('rankReintentarMa');
    if(b) b.onclick = () => cargarTopMaestro();
    cont.hidden = true;
  } else {
    const filas = (ultimoTopMaestro.top || []).slice(0, TOPE_RANKING);
    document.getElementById('rankCountNum').textContent = (ultimoTopMaestro.jugadores || 0) + ENTRENADORES_EXTRA;
    cont.hidden = false;
    if(!filas.length){
      lista.innerHTML = '<div class="rank-empty">Todavía nadie ganó en la Arena. ¡Ganá una batalla y sé el primer Maestro!</div>';
    }
    filas.forEach(f => {
      const row = document.createElement('div');
      row.className = 'rank-row rank-row-ma' + (f.jugador === jugador ? ' me' : '');
      row.innerHTML =
        '<div class="rank-pos">' + iconoPuesto(f.puesto) + '<span>' + f.puesto + '</span></div>' +
        '<div class="rank-name"><span></span><small class="rank-rango"></small></div>' +
        '<div class="rank-score">' + f.pts + ' <span class="rank-sub">pts · ' + f.ganadas + ' ganadas</span></div>';
      row.querySelector('.rank-name span').textContent = f.jugador;
      row.querySelector('.rank-rango').textContent = RANGOS_MAESTRO[rangoMaestro(f.pts)].nombre;
      lista.appendChild(row);
    });
    pintarAyudaRank('maestro');
    pintarYoRank(ultimoTopMaestro.yo, 'pts', 'Ganá una pelea en la Arena para sumar puntos de Maestro.');
    if(ultimoTopMaestro.yo) agregarMiFila(lista, ultimoTopMaestro.yo, ultimoTopMaestro.yo.valor + ' <span class="rank-sub">pts · ' + (ultimoTopMaestro.yo.ganadas || 0) + ' ganadas</span>');
  }
  /* abajo: en qué rango estás y qué premio destraba cada uno */
  const mio = rangoPropio(), sig = RANGOS_MAESTRO[mio + 1];
  /* Emperador: el servidor decide quién ocupa los 4 puestos; acá se reclama el premio del mes y se elige la montura de regalo */
  const NOM_MONT = {gyarados: 'Gyarados', entei: 'Entei', charizard: 'Charizard'};
  const emp = (MODO_SERVIDOR && emperador && emperador.dir) ? '<div class="hof-title">👑 Emperador del ' + esc(emperador.dir) + '</div><div class="hof-sub">' +
    (emperador.montura_pendiente ? 'Elegí tu <b>montura de regalo</b> (una sola vez):<br>' + Object.keys(NOM_MONT).map(k => '<button type="button" class="open-btn sec emp-mont" data-id="' + k + '" style="margin:6px 4px;">' + NOM_MONT[k] + '</button>').join('') + '<br>' : '') +
    'Cada mes que conservás el trono te llevás 10 Master Ball, 15 Ultra, 20 Súper, 30 Poké Ball, 5000 monedas y 25 diamantes.<br>' +
    '<button type="button" class="open-btn" id="empReclamarBtn" style="margin-top:8px;">Reclamar el premio del mes</button><div id="empMsg" style="min-height:18px;margin-top:6px;font-size:12px;"></div></div>' : '';
  done.innerHTML = emp + '<div class="hof-title">⚔️ Rangos de Maestro</div>' +
    '<div class="hof-sub">Sumás puntos ganando en la Arena (más si tumbás a todos y no perdés a ninguno).<br>' +
    'Vos: <b>' + RANGOS_MAESTRO[mio].nombre + '</b> · ' + maestro.pts + ' pts' +
    (sig ? ' · te faltan ' + (sig.pts - maestro.pts) + ' para ' + sig.nombre : ' · ¡llegaste al máximo!') + '</div>' +
    RANGOS_MAESTRO.slice(1).map((x, i) => '<div class="hof-row rango' + (i + 1 <= maestro.nivel ? ' ok' : '') + '">' +
      '<span class="rango-pts">' + x.pts + '</span><div class="hof-name"><b>' + x.nombre + '</b><br><small>' + (x.texto || textoPremioRango(x.premio)) + '</small></div>' +
      '<div class="hof-date">' + (i + 1 <= maestro.nivel ? '✅' : '🔒') + '</div></div>').join('');
  const msg = (t, ok) => { const el = document.getElementById('empMsg'); if(el){ el.style.color = ok ? '#3DAA5B' : '#E3453B'; el.textContent = t; } };
  const rec = document.getElementById('empReclamarBtn');
  if(rec) rec.onclick = () => { rec.disabled = true; api('/emperador/reclamar', {}).then(res => {
      if(res.progreso) aplicarProgreso(res.progreso, false);
      if(res.ok){ const r = res.resultado; msg('¡Listo! +' + r.monedas + ' monedas, +' + r.diamantes + ' diamantes y las pokébolas del mes 👑', true); renderRank(); }
      else msg(res.motivo === 'ya_reclamado_este_mes' ? 'Ya reclamaste el premio de este mes. Volvé el mes que viene.' : res.motivo === 'no_sos_emperador' ? 'Ya no tenés el trono: te superaron en puntos.' : 'No se pudo reclamar: ' + res.motivo);
    }).catch(() => msg('Sin conexión. Probá de nuevo.')).then(() => { rec.disabled = false; }); };
  done.querySelectorAll('.emp-mont').forEach(b => b.onclick = () => accionServidor('emperadorMontura', {id: b.dataset.id}).then(res => {
    if(res.ok) renderRank(); else msg('No se pudo elegir: ' + res.motivo);
  }).catch(() => msg('Sin conexión. Probá de nuevo.')));
}

/* =================== RANKING DE EVENTO =================== */
/* "Todos arrancan de 0" sin tocar el ranking de siempre: en vez de borrar
   pokemon_ranking, cada dispositivo guarda cuántas figuritas tenía la
   PRIMERA vez que vio el evento activo (su "base"), y lo que manda al
   ranking de evento es sólo la diferencia desde ahí. El ranking histórico
   de toda la vida queda intacto. Quien ya completó el álbum (ver
   [[project_pokemon_album]], Salón de la Fama) no tiene mucho margen para
   sumar figuritas nuevas durante el evento, así que naturalmente no
   encabeza este ranking sin necesidad de excluirlo a mano. */
const EVENTO_BASE_KEY = 'album-kanto-evento-base';

function eventoBase(ev){
  let base = {};
  try{ base = JSON.parse(localStorage.getItem(EVENTO_BASE_KEY) || '{}'); }catch(e){ base = {}; }
  if(typeof base[ev.slug] !== 'number'){
    base[ev.slug] = figuritasObtenidas();
    try{ localStorage.setItem(EVENTO_BASE_KEY, JSON.stringify(base)); }catch(e){}
  }
  return base[ev.slug];
}

/* Mismo criterio que eventoBase() pero por figurita puntual, no por conteo:
   el id de cada Pokémon que el dispositivo YA tenía la primera vez que vio
   el evento activo. Lo usan renderGrid()/updateProgress() para que la
   Pokédex "arranque de 0" durante el evento sin tocar state[] para nada —
   se fija en el mismo momento que eventoBase() (desde sincronizarEvento()),
   así ambas quedan cortadas en el mismo instante. */
const EVENTO_BASE_IDS_KEY = 'album-kanto-evento-base-ids';

function eventoBaseIds(ev){
  if(MODO_SERVIDOR){
    const e = eventosServidor[ev.slug];
    return new Set(e ? e.baseIds : DATA.filter(p => state[p.id].got).map(p => p.id));
  }
  let base = {};
  try{ base = JSON.parse(localStorage.getItem(EVENTO_BASE_IDS_KEY) || '{}'); }catch(e){ base = {}; }
  if(!Array.isArray(base[ev.slug])){
    base[ev.slug] = DATA.filter(p => state[p.id].got).map(p => p.id);
    try{ localStorage.setItem(EVENTO_BASE_IDS_KEY, JSON.stringify(base)); }catch(e){}
  }
  return new Set(base[ev.slug]);
}

/* Qué figuritas se ven "conseguidas" en el álbum del evento. En el evento por puntos (Halloween) el
   servidor guarda las que salieron EN EL EVENTO (vistos), aunque ya estuvieran en el álbum de siempre;
   en los otros eventos, las que no tenía cuando empezó. */
function eventoTiene(ev){
  const e = MODO_SERVIDOR && eventosServidor[ev.slug];
  if(e && Array.isArray(e.vistos)){ const v = new Set(e.vistos); return id => v.has(id); }
  if(MODO_SERVIDOR && ev.ranking === 'capturas') return () => false;
  const base = eventoBaseIds(ev);
  return id => state[id].got && !base.has(id);
}

function figuritasEvento(ev){
  return Math.max(0, figuritasObtenidas() - eventoBase(ev));
}

/* Marca de tiempo de cuándo este dispositivo empezó a contar para el
   evento — mismo momento que eventoBase()/eventoBaseIds() (se fijan
   juntas desde sincronizarEvento()). Sirve para medir cuánto tardó en
   completar Kanto+Johto, para el Salón de la Fama del evento. */
const EVENTO_INICIO_KEY = 'album-kanto-evento-inicio';

function eventoInicioMs(ev){
  let base = {};
  try{ base = JSON.parse(localStorage.getItem(EVENTO_INICIO_KEY) || '{}'); }catch(e){ base = {}; }
  if(typeof base[ev.slug] !== 'number'){
    base[ev.slug] = Date.now();
    try{ localStorage.setItem(EVENTO_INICIO_KEY, JSON.stringify(base)); }catch(e){}
  }
  return base[ev.slug];
}

function enviarPuntajeEvento(){
  const ev = eventoActivo();
  if(MODO_SERVIDOR){ if(ev && !ev.torneo) cargarTopEvento(ev); return; }
  if(!ev || !jugador) return;
  const vista = eventoVistaActiva();
  let completo = false, duracionMs = 0;
  if(vista){
    /* Se fija (o se lee, si ya existía) en CADA llamada, no sólo cuando ya
       completó — si no, "inicio" y "fin" quedarían en el mismo instante y
       la duración siempre daría ~0. */
    const inicio = eventoInicioMs(vista);
    const baseIds = eventoBaseIds(vista);
    const listaEvento = DATA.filter(p => IDS_KANTO_JOHTO.has(p.id));
    const gotEvento = listaEvento.filter(p => state[p.id].got && !baseIds.has(p.id)).length;
    if(gotEvento === listaEvento.length){
      completo = true;
      duracionMs = Date.now() - inicio;
    }
  }
  fetch(API_BASE + '/pokemon-evento-score', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({ jugador: jugador, evento: ev.slug, figuritas: figuritasEvento(ev), completo: completo, duracionMs: duracionMs })
  }).then(() => cargarTopEvento(ev)).catch(() => {});
}

let ultimoTopEvento = null;

function cargarTopEvento(ev){
  return fetch((MODO_SERVIDOR ? SERVIDOR_URL + '/evento-top' : API_BASE + '/pokemon-evento-top') + '?evento=' + encodeURIComponent(ev.slug), {cache: 'no-store'})
    .then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(data => { ultimoTopEvento = data; if(rankTab === 'evento') renderRank(); })
    .catch(() => {});
}

/* Muestra/oculta el banner y la pestaña "Evento" según si hay uno activo
   ahora mismo, y arranca el ranking de evento la primera vez que lo ve.
   Se llama al cargar y después cada un minuto, así el banner desaparece
   solo cuando termina la ventana sin necesitar recargar la página. */
let eventoYaIniciado = null;
let proximoEvento = null;      // evento que todavía no empezó (se muestra con cuenta regresiva)
function actualizarCuentaAtras(){
  const p = proximoEvento;
  if(!p) return;
  const falta = new Date(p.inicio).getTime() - Date.now();
  if(falta <= 0){ proximoEvento = null; sincronizarEvento(); return; }
  const hh = h => new Date(h).toLocaleTimeString('es-AR', {timeZone: ZONA_HORARIA, hour: '2-digit', minute: '2-digit', hour12: false});
  const s = Math.floor(falta / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), seg = s % 60;
  const t = (h ? h + ' h ' : '') + (h || m ? String(m).padStart(h ? 2 : 1, '0') + ' min ' : '') + String(seg).padStart(2, '0') + ' s';
  document.getElementById('eventoBannerSub').textContent = 'Empieza hoy a las ' + hh(p.inicio) + ' y dura hasta las ' + hh(p.fin) + ' · faltan ' + t + '. Mientras tanto, jugá y aprendé cómo funciona: cuando arranca, todo se reinicia para el evento.';
}
setInterval(actualizarCuentaAtras, 1000);   // slug del evento cuyo top ya se pidió, para no repetir el fetch cada minuto

/* true cuando la última vez que se corrió esto la Pokédex estaba mostrando
   la vista acotada a Kanto+Johto — para re-renderizar grid/filtros/progreso
   SÓLO al cruzar esa frontera (arranca o termina el evento), no en cada
   poll de 60s. */
let vistaEventoPrevia = false;

/* Decoración del Pachamanga Fest Halloween, todo estático y dentro del flujo (no tapa nada):
   un Gengar asomando en el banner del evento y, arriba del logo de Pachamanga, una
   fila de Pokémon fantasma con calabazas. */
function decorarHalloween(on){
  const viejo = document.querySelectorAll('.dh-asoma, #decorHalloween');
  if(!on){ viejo.forEach(n => n.remove()); return; }
  if(viejo.length) return;
  const art = id => 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/' + id + '.png';
  const banner = document.getElementById('eventoBanner');
  if(banner){
    const g = document.createElement('img');
    g.className = 'dh-asoma'; g.alt = ''; g.src = art(200);
    banner.appendChild(g);
  }
  const pie = document.querySelector('.firma-colab');
  if(pie){
    const d = document.createElement('div');
    d.id = 'decorHalloween'; d.setAttribute('aria-hidden', 'true');
    const calab = '<img class="dh-calabaza" alt="" src="' + CALABAZA_IMG + '">';
    d.innerHTML = calab + '<img alt="" src="' + art(92) + '">' + calab + '<img alt="" src="' + art(93) + '">' + calab + '<img class="dh-grande" alt="" src="' + art(94) + '">' + calab;
    pie.parentNode.insertBefore(d, pie);
  }
}

function sincronizarEvento(){
  const ev = eventoActivo();
  const banner = document.getElementById('eventoBanner');
  const tab = document.getElementById('tabEvento');
  const vistaActual = !!(ev && ev.soloRegion12);

  const prox = ev ? null : EVENTOS.find(e => e.tema === 'halloween' && Date.now() < new Date(e.inicio).getTime());
  decorarHalloween(!!((ev && ev.tema === 'halloween') || prox));
  /* En el Halloween el ranking se reduce a Evento, Maestros y Salón de la Fama */
  const soloEvento = !!(ev && ev.tema === 'halloween');
  document.getElementById('tabHoy').hidden = soloEvento;
  document.getElementById('tabHist').hidden = soloEvento;
  document.getElementById('tabSalon').hidden = !soloEvento;
  if(soloEvento && (rankTab === 'hoy' || rankTab === 'historico')) activarRankTab('evento');
  if(!soloEvento && rankTab === 'salon') activarRankTab('hoy');
  if(prox){
    proximoEvento = prox;
    banner.classList.add('evento-halloween');
    document.getElementById('eventoBannerNombre').textContent = prox.nombre;
    actualizarCuentaAtras();
    banner.hidden = false;
  }
  if(!ev){
    if(!prox){ banner.hidden = true; proximoEvento = null; }
    tab.hidden = true;
    if(rankTab === 'evento') activarRankTab('hoy');
    eventoYaIniciado = null;
    if(vistaEventoPrevia){
      vistaEventoPrevia = false;
      currentRegion = 'all';
      renderRegionFilters();
      renderGrid();
      updateProgress();
    }
    return;
  }

  const fin = new Date(ev.fin);
  const hora = fin.toLocaleTimeString('es-AR', {timeZone: ZONA_HORARIA, hour: '2-digit', minute: '2-digit', hour12: false});
  const nomEl = document.getElementById('eventoBannerNombre');
  nomEl.textContent = ev.nombre;
  document.getElementById('eventoBannerSub').textContent = ev.subtitulo
    ? ev.subtitulo + ' · termina a las ' + hora
    : 'Ranking propio del evento · los legendarios reaparecen cada ' + ev.cooldownLegendarioMin + ' min · termina a las ' + hora;
  banner.classList.toggle('evento-halloween', ev.tema === 'halloween');
  banner.hidden = false;
  if(advAbierto) sacarDeZonaCerrada();
  tab.hidden = !!ev.torneo;   // la Liga del Fest (modo torneo) no tiene ranking de evento: su carrera se ve en Mi Liga

  if(eventoYaIniciado !== ev.slug){
    eventoYaIniciado = ev.slug;
    if(!ev.torneo){
      cargarTopEvento(ev);
      if(jugador) enviarPuntajeEvento();
    }
  }

  if(vistaActual !== vistaEventoPrevia){
    vistaEventoPrevia = vistaActual;
    currentRegion = 'all';
    renderRegionFilters();
    renderGrid();
    updateProgress();
  }
}

let topFallo = false;   // el último intento de traer el ranking falló
function cargarTop(){
  topFallo = false;
  setStatus('actualizando...');
  return fetch(MODO_SERVIDOR ? SERVIDOR_URL + '/top' + qYo() : API_BASE + '/pokemon-top', {cache: 'no-store'})
    .then(r => {
      if(!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(data => {
      ultimoTop = data;
      setStatus(MODO_SERVIDOR ? 'Actualizado ' + new Date().toLocaleTimeString('es-AR', {hour: '2-digit', minute: '2-digit'}) : '');
      cargarTopSemana();
      renderRank();
    })
    .catch(() => {
      topFallo = true;
      setStatus('sin conexión con el ranking', true);
      if(!ultimoTop) renderRank();
    });
}

/* Top 3: medalla en el ranking de Hoy, corona en el Histórico. Del 4º
   puesto en adelante no lleva ícono. */
function iconoPuesto(puesto){
  if(puesto > 3) return '';
  const nivel = puesto === 1 ? 'oro' : puesto === 2 ? 'plata' : 'bronce';
  if(rankTab === 'hoy' || rankTab === 'evento'){
    return '<img class="rank-medal" src="images/medal-' + nivel + '.svg" alt="Medalla de ' + nivel + '">';
  }
  return '<img class="rank-medal" src="images/crown-' + nivel + '.svg" alt="Corona de ' + nivel + '">';
}

/* Entrenadores de más que se suman al contador, y a los en línea reales se les suma un extra según la hora. */
const ENTRENADORES_EXTRA = 87;
/* El extra que se suma a los en línea reales va variando siempre entre 3, 7, 8, 10 y 2 (nunca el mismo dos veces seguidas):
   cambia solo cada 30-70 segundos mientras el ranking está a la vista. */
const EN_LINEA_VALORES = [3, 7, 8, 10, 2];
let EN_LINEA_EXTRA = EN_LINEA_VALORES[Math.floor(Math.random() * EN_LINEA_VALORES.length)];
function sortearEnLineaExtra(){
  const otros = EN_LINEA_VALORES.filter(v => v !== EN_LINEA_EXTRA);
  EN_LINEA_EXTRA = otros[Math.floor(Math.random() * otros.length)];
  try{ pintarEnLinea(); }catch(e){}
  setTimeout(sortearEnLineaExtra, 30000 + Math.random() * 40000);
}
setTimeout(sortearEnLineaExtra, 30000 + Math.random() * 40000);

function pintarEnLinea(){
  const el = document.getElementById('rankOnline');
  if(!el) return;
  const n = ultimoTop && Number.isFinite(ultimoTop.enLinea) ? ultimoTop.enLinea : null;
  el.hidden = n === null;
  if(n !== null) document.getElementById('rankOnlineNum').textContent = n + EN_LINEA_EXTRA;
}

/* Los rankings muestran sólo los 10 primeros (el servidor puede mandar más). */
const TOPE_RANKING = 10;
let hofAbierto = false;

function renderRank(){
  pintarEnLinea();
  if(rankTab !== 'hoy'){ const sb = document.getElementById('rankSub'); if(sb) sb.hidden = true; }
  const lista = document.getElementById('rankList');
  const done  = document.getElementById('rankDone');
  const cont  = document.getElementById('rankCount');
  lista.innerHTML = '';

  /* "Hoy" ya no existe: la primera pestaña es el ranking SEMANAL (Arena y Sobres, premios y ganadores de la semana pasada). */
  if(rankTab === 'hoy' && MODO_SERVIDOR && (!ultimoTopSemana || semanalActivo())){
    pintarSubMaestro();
    if(Number.isFinite(ultimoTop && ultimoTop.jugadores)){
      document.getElementById('rankCountNum').textContent = ultimoTop.jugadores + ENTRENADORES_EXTRA;
    }
    renderRankSemana(lista, cont, done);
    if(Number.isFinite(ultimoTop && ultimoTop.jugadores)) cont.hidden = false;
    return;
  }

  if(rankTab === 'maestro'){
    renderRankMaestro(lista, cont, done);
    return;
  }

  if(rankTab === 'liga'){ renderRankLiga(lista, cont, done); return; }

  if(rankTab === 'salon'){
    pintarAyudaRank('salon'); pintarYoRank(null);
    cont.hidden = true;
    if(!ultimoTop) lista.innerHTML = '<div class="rank-empty">Cargando…</div>';
    else renderSalonDeLaFama(done);
    return;
  }

  if(rankTab === 'evento'){
    pintarAyudaRank('evento'); pintarYoRank(null);
    renderRankEvento(lista, cont);
    const evA = eventoActivo();
    if(evA && evA.premios) renderPremiosEvento(done, evA);
    else renderSalonDeLaFamaEvento(done);
    return;
  }

  if(!ultimoTop){
    if(topFallo){
      lista.innerHTML = '<div class="rank-empty">No se pudo cargar el ranking. Revisá la conexión y probá de nuevo.<br>' +
        '<button type="button" class="close-btn" id="rankReintentar" style="margin-top:10px;padding:10px 18px;">Reintentar</button></div>';
      document.getElementById('rankReintentar').onclick = () => cargarTop();
    } else {
      lista.innerHTML = '<div class="rank-empty">Cargando el ranking…</div>';
    }
    done.innerHTML = '';
    cont.hidden = true;
    return;
  }

  /* Cantidad total de entrenadores que jugaron alguna vez (no es un tab: es
     un dato fijo al lado de Hoy/Histórico). */
  if(Number.isFinite(ultimoTop.jugadores)){
    document.getElementById('rankCountNum').textContent = ultimoTop.jugadores + ENTRENADORES_EXTRA;
    cont.hidden = false;
  } else {
    cont.hidden = true;
  }

  const filas = ((rankTab === 'hoy' ? ultimoTop.hoy : ultimoTop.historico) || []).slice(0, TOPE_RANKING);
  const miFig = ultimoTop.yo && (rankTab === 'hoy' ? ultimoTop.yo.hoy : ultimoTop.yo.historico);
  pintarAyudaRank(rankTab === 'hoy' ? 'hoy' : 'historico');
  pintarYoRank(miFig, 'figuritas', 'Abrí un sobre para sumar figuritas y entrar al ranking.');
  if(filas.length === 0){
    lista.innerHTML = '<div class="rank-empty">Todavía no hay nadie en el ranking' +
      (rankTab === 'hoy' ? ' hoy' : '') + '. ¡Abrí un sobre y sé el primero!</div>';
  } else {
    filas.forEach(f => {
      const row = document.createElement('div');
      row.className = 'rank-row' + (f.jugador === jugador ? ' me' : '');
      /* El % SIEMPRE se mide contra el álbum actual, nunca contra el 'total'
         que mandó el cliente: las filas viejas quedaron guardadas con 493 y
         hacían que el 2º puesto mostrara más porcentaje que el 1º. */
      const pct = Math.round((f.figuritas / DATA.length) * 100);
      row.innerHTML =
        '<div class="rank-pos">' + f.puesto + '</div>' +
        '<div class="rank-name"></div>' +
        iconoPuesto(f.puesto) +
        '<div class="rank-score">' + f.figuritas + ' <span style="font-size:10px;color:var(--ink-dim);font-family:\'Space Mono\',monospace;">(' + pct + '%)</span></div>';
      row.querySelector('.rank-name').textContent = f.jugador;
      lista.appendChild(row);
    });
  }
  if(miFig) agregarMiFila(lista, miFig, miFig.valor + ' <span style="font-size:10px;color:var(--ink-dim);font-family:\'Space Mono\',monospace;">(' + Math.round(miFig.valor / DATA.length * 100) + '%)</span>');

  renderSalonDeLaFama(done);
  /* el Salón de la Fama y los ganadores de eventos van plegados: el ranking queda corto y se ve de un vistazo */
  const det = document.createElement('details');
  det.className = 'hof-det'; det.open = hofAbierto;
  det.innerHTML = '<summary>🏆 Salón de la Fama y ganadores de eventos</summary>';
  while(done.firstChild) det.appendChild(done.firstChild);
  det.addEventListener('toggle', () => { hofAbierto = det.open; });
  done.appendChild(det);
  /* cada ranking dice qué regala (Zeta 31/10): el Histórico premia con el álbum completo; los premios por puntos están en Semanal y en Maestros */
  const nota = document.createElement('div');
  nota.innerHTML = '<div class="hof-title">🎁 Qué regala este ranking</div><div class="hof-sub">Es el ranking de siempre: quién tiene más figuritas. El premio grande es <b>completar el álbum</b>: te llevás una carta especial (Mewtwo Acorazado, Zeraora, Mega Charizard X y más) y entrás al Salón de la Fama. Los premios por puntos de cada semana están en <b>Semanal</b> y los de rangos, en <b>Maestros</b>.</div>';
  done.insertBefore(nota, done.firstChild);
}

/* Salón de la Fama · Edición Halloween: completaron Kanto+Johto durante el Pachamanga Fest.
   Se pide una vez al cargar, así sigue visible cuando el evento termina. */
let topHalloween = null;
function cargarTopHalloween(){
  const ev = EVENTOS.find(e => e.tema === 'halloween');
  if(!ev || !MODO_SERVIDOR) return;
  fetch(SERVIDOR_URL + '/evento-top?evento=' + encodeURIComponent(ev.slug), {cache: 'no-store'}).then(r => r.json())
    .then(d => { topHalloween = d; if(rankTab === 'salon') renderRank(); }).catch(() => {});
}

function renderSalonDeLaFama(done){
  const comp = (ultimoTop && ultimoTop.completaron) || [];
  if(comp.length > 0){
    done.innerHTML = '<div class="hof-title">🏆 Salón de la Fama</div>' +
      '<div class="hof-sub">(Completaron el álbum)</div>' +
      comp.map(c => {
        const fecha = (c.dia || '').split('-').reverse().join('/');
        return '<div class="hof-row"><img class="hof-crown" src="images/crown-oro.svg" alt="">' +
          '<div class="hof-name"></div><div class="hof-date">' + fecha + '</div></div>';
      }).join('');
    done.querySelectorAll('.hof-name').forEach((el, i) => { el.textContent = comp[i].jugador; });
  } else {
    done.innerHTML = '<div class="rank-done-empty"><b style="color:var(--ink);font-family:\'Baloo 2\',sans-serif;">Nadie completó el álbum todavía.</b><br>' +
      'El primero que junte las ' + DATA.length + ' figuritas queda en esta lista para siempre.</div>';
  }
  const hal = (topHalloween && topHalloween.completaron) || [];
  if(hal.length){
    const caja = document.createElement('div');
    caja.innerHTML = '<div class="hof-title" style="margin-top:14px">🏆 Salón de la Fama</div>' +
      '<div class="hof-sub">Edición Halloween · completaron Kanto+Johto</div>' +
      hal.map(() => '<div class="hof-row"><img class="hof-crown" src="images/crown-oro.svg" alt=""><div class="hof-name"></div><div class="hof-date"></div></div>').join('');
    caja.querySelectorAll('.hof-name').forEach((el, i) => { el.textContent = hal[i].jugador; });
    caja.querySelectorAll('.hof-date').forEach((el, i) => { el.textContent = formatearDuracion(hal[i].duracionMs); });
    done.appendChild(caja);
  }
  /* Ganadores de eventos especiales: quedan para siempre */
  const gan = (ultimoTop && ultimoTop.eventos) || [];
  if(gan.length){
    const caja = document.createElement('div');
    caja.innerHTML = '<div class="hof-title" style="margin-top:14px">Ganadores de eventos</div>';
    const eventos = [...new Set(gan.map(g => g.evento))];
    eventos.forEach(evNombre => {
      const tit = document.createElement('div');
      tit.style.cssText = 'text-align:center;font-family:"Baloo 2",sans-serif;font-weight:700;font-size:14px;color:#5B4300;margin:10px 0 8px';
      tit.textContent = evNombre;
      caja.appendChild(tit);
      gan.filter(g => g.evento === evNombre).forEach(g => {
        const fila = document.createElement('div');
        fila.className = 'hof-row';
        /* medalla sólo para el 1.º, 2.º y 3.º: del 4.º en adelante va el lugar vacío (si no, parecía que tenían bronce) */
        fila.innerHTML = (g.puesto >= 1 && g.puesto <= 3
          ? '<img class="hof-crown" src="images/medal-' + ['oro', 'plata', 'bronce'][g.puesto - 1] + '.svg" alt="' + g.puesto + 'º">'
          : '<span class="hof-crown hof-sin" aria-hidden="true"></span>') + '<div class="hof-name"></div><div class="hof-date"></div>';
        fila.querySelector('.hof-name').textContent = g.nombre;
        const pu = fila.querySelector('.hof-date');
        pu.textContent = g.puesto + 'º'; pu.style.fontSize = '14px'; pu.style.fontWeight = '700';
        caja.appendChild(fila);
      });
    });
    done.appendChild(caja);
  }
}

function formatearDuracion(ms){
  const totalMin = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h}h ${m}min` : `${m} min`;
}

/* Salón de la fama PROPIO del evento: quién completó las 251 de Kanto+Johto
   DURANTE la ventana, ordenado por cuánto tardó (no por orden de llegada —
   lo arma así el servidor en Armar Top Evento). Vive aparte del Salón de la
   Fama normal: completar el evento no completa el álbum real de 1025, y
   viceversa. */
function renderSalonDeLaFamaEvento(done){
  const comp = (ultimoTopEvento && ultimoTopEvento.completaron) || [];
  if(comp.length > 0){
    done.innerHTML = '<div class="hof-title">🏆 Salón de la Fama del evento</div>' +
      '<div class="hof-sub">(Completaron Kanto+Johto durante el evento)</div>' +
      comp.map(c => {
        return '<div class="hof-row"><img class="hof-crown" src="images/crown-oro.svg" alt="">' +
          '<div class="hof-name"></div><div class="hof-date">' + formatearDuracion(c.duracionMs) + '</div></div>';
      }).join('');
    done.querySelectorAll('.hof-name').forEach((el, i) => { el.textContent = comp[i].jugador; });
  } else {
    done.innerHTML = '<div class="rank-done-empty"><b style="color:var(--ink);font-family:\'Baloo 2\',sans-serif;">Nadie completó Kanto+Johto todavía.</b><br>' +
      'El más rápido en juntar las 251 figuritas queda acá.</div>';
  }
}

function renderRankEvento(lista, cont){
  if(!ultimoTopEvento){
    lista.innerHTML = '<div class="rank-empty">Cargando el ranking del evento...</div>';
    cont.hidden = true;
    return;
  }
  const filas = (ultimoTopEvento.top || []).slice(0, TOPE_RANKING);
  if(Number.isFinite(ultimoTopEvento.jugadores)){
    document.getElementById('rankCountNum').textContent = ultimoTopEvento.jugadores + ENTRENADORES_EXTRA;
    cont.hidden = false;
  } else {
    cont.hidden = true;
  }
  const evR = EVENTOS.find(e => e.slug === ultimoTopEvento.evento) || {};
  const capturas = evR.ranking === 'capturas';
  if(filas.length === 0){
    lista.innerHTML = capturas ? '<div class="rank-empty">Todavía nadie sumó puntos en el evento. ¡Abrí sobres o salí de aventura y sé el primero!</div>'
      : '<div class="rank-empty">Todavía nadie sumó figuritas en el evento. ¡Arrancá vos!</div>';
    return;
  }
  filas.forEach(f => {
    const row = document.createElement('div');
    row.className = 'rank-row' + (f.jugador === jugador ? ' me' : '');
    row.innerHTML =
      '<div class="rank-pos">' + f.puesto + '</div>' +
      '<div class="rank-name"></div>' +
      iconoPuesto(f.puesto) +
      '<div class="rank-score">' + f.figuritas + ' <span style="font-size:10px;color:var(--ink-dim);font-family:\'Space Mono\',monospace;">' + (capturas ? 'puntos' : 'nuevas') + '</span></div>';
    row.querySelector('.rank-name').textContent = f.jugador;
    lista.appendChild(row);
  });
}

/* Premios del evento (los que tienen premio): se muestran en la pestaña del evento */
function renderPremiosEvento(done, ev){
  done.innerHTML = '<div class="hof-title">Premios del ' + ev.nombre + '</div>' +
    '<div class="hof-sub">(Se entregan solos al terminar, a las ' +
    new Date(ev.fin).toLocaleTimeString('es-AR', {timeZone: ZONA_HORARIA, hour: '2-digit', minute: '2-digit', hour12: false}) + ')</div>' +
    ev.premios.map((p, i) => '<div class="hof-row hof-premio">' + (i < 3 ? '<img class="hof-crown" src="images/medal-' + ['oro', 'plata', 'bronce'][i] + '.svg" alt="' + (i + 1) + 'º">' : '<span class="hof-crown"></span>') +
      '<div class="hof-name"><b>' + (i + 1) + 'º</b> ' + p.texto + '</div></div>').join('');
}

/* =================== INTERCAMBIO ENTRE JUGADORES =================== */
/* Generás un código a partir de una figurita que tengas repetida (siempre
   te queda 1 en el álbum, el código sale de las copias de más). El dup
   local recién se resta cuando el servidor confirma el alta del código:
   a diferencia del nombre, acá no tiene sentido dejar jugar "offline" -
   si no hay conexión el código no existe en ningún lado, así que no sirve
   de nada regalar algo que nadie puede canjear.
   El canje lo resuelve el servidor con un update atómico filtrado por
   {codigo, usado:false}: si dos entrenadores canjean el mismo código a la
   vez, sólo uno de los dos matchea esa fila. */
const CODIGOS_KEY = 'album-kanto-codigos-generados';

function misCodigos(){
  try{ return JSON.parse(localStorage.getItem(CODIGOS_KEY) || '[]'); }catch(e){ return []; }
}
function guardarCodigoGenerado(codigo, pokemonId){
  const lista = misCodigos();
  lista.unshift({codigo, pokemonId, creado: Date.now()});
  try{ localStorage.setItem(CODIGOS_KEY, JSON.stringify(lista)); }catch(e){}
}

function copiarTexto(txt, btn){
  const textoOriginal = btn.textContent;
  const hecho = () => { btn.textContent = '¡Copiado!'; setTimeout(() => { btn.textContent = textoOriginal; }, 1500); };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(hecho).catch(() => {});
  } else {
    const ta = document.createElement('textarea');
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); hecho(); }catch(e){}
    document.body.removeChild(ta);
  }
}

/* Compartir por WhatsApp: abre el chat con el mensaje ya escrito (wa.me
   funciona igual en celular y en la compu). El código viaja en el texto. */
function compartirCodigoWhatsApp(codigo, pokemonId){
  const p = DATA.find(d => d.id === pokemonId);
  const nombre = p ? p.name : 'una figurita';
  const msg = '¡Te regalo a ' + nombre + ' en Entrenadores RZ! 🎁\n' +
    'Entrá a Intercambio, pegá este código y es tuya:\n*' + codigo + '*\n' +
    'https://entrenadoresrz.com/';
  window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
}

function renderIntercambioDup(){
  const cont = document.getElementById('intercambioList');
  cont.innerHTML = '';
  const todasDup = DATA.filter(p => state[p.id].dup > 0);
  const conDup = todasDup.filter(p => pasaFiltroLista(document.getElementById('intercambioFiltro'), p));
  if(!conDup.length){
    cont.innerHTML = '<div style="font-size:11px;color:var(--ink-dim);">' + (todasDup.length ? 'Ninguna repetida coincide con ese filtro.' : 'Todavía no tenés ninguna repetida.') + '</div>';
    return;
  }
  /* Cada repetida es un ejemplar con su fuerza: elegís cuál regalar y cuál
     te quedás. Viene marcado el más débil; el más fuerte es el de la Arena. */
  conDup.forEach(p => {
    const lista = ejemplares(p.id).slice().sort((a, b) => b.f - a.f);
    let elegido = lista[lista.length - 1].c;
    const fila = document.createElement('div');
    fila.className = 'shop-row ej-fila';
    fila.innerHTML = `<img src="${p.img}" alt="" style="width:34px;height:34px;object-fit:contain;flex:0 0 auto;">
      <span class="txt"><b>${p.name}</b>Tenés ${lista.length}: elegí cuál dar</span>
      <div class="ej-lista" role="radiogroup" aria-label="Ejemplares de ${p.name}">${lista.map((e, i) =>
        `<button type="button" class="ej-chip ${claseFuerza(e.f)}" title="${nivelFuerza(e.f)}" data-c="${e.c}" role="radio">
          <b>${e.s ? '✨ ' : ''}<i class="nv">NV</i> ${e.f}</b><small>N.º ${e.c}${e.s ? ' · shiny' : ''}${i === 0 ? ' · ⭐ Arena' : ''}</small></button>`).join('')}</div>`;
    const btn = document.createElement('button');
    btn.className = 'open-btn';
    btn.style.padding = '9px 14px';
    btn.textContent = 'Generar código';
    const marcar = () => fila.querySelectorAll('.ej-chip').forEach(ch => {
      const on = ch.dataset.c === elegido;
      ch.classList.toggle('on', on); ch.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    fila.querySelectorAll('.ej-chip').forEach(ch => ch.onclick = () => { elegido = ch.dataset.c; marcar(); });
    marcar();
    btn.onclick = () => generarCodigo(p.id, btn, elegido);
    fila.appendChild(btn);
    cont.appendChild(fila);
  });
}

/* Cancelar un código generado: el servidor lo anula sólo si es tuyo y nadie lo canjeó todavía
   (update atómico), y te devuelve la figurita con la misma fuerza (y shiny) que tenía.
   Pide confirmar con un segundo toque para no cancelar sin querer. */
function cancelarCodigo(codigo, btn, alTerminar){
  if(MODO_SERVIDOR) return cancelarCodigoServidor(codigo, btn, alTerminar);
  if(!jugador) return;
  if(btn.dataset.confirmar !== '1'){
    btn.dataset.confirmar = '1';
    btn.dataset.texto = btn.textContent;
    btn.textContent = '¿Seguro? Tocá de nuevo';
    setTimeout(() => { if(btn.dataset.confirmar === '1'){ btn.dataset.confirmar = ''; btn.textContent = btn.dataset.texto; } }, 3500);
    return;
  }
  btn.dataset.confirmar = '';
  btn.disabled = true;
  btn.textContent = 'Cancelando...';
  const sacarDeLista = () => {
    try{ localStorage.setItem(CODIGOS_KEY, JSON.stringify(misCodigos().filter(i => i.codigo !== codigo))); }catch(e){}
  };
  fetch(API_BASE + '/pokemon-cancelar-codigo', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({jugador, dispositivo, codigo})
  })
  .then(r => r.json())
  .then(res => {
    const p = res && res.ok ? DATA.find(d => d.id === res.pokemonId) : null;
    if(!p){
      /* ya lo canjeó otro entrenador (o no es tuyo): no vuelve nada y deja de figurar */
      sacarDeLista();
      renderMisCodigos();
      if(alTerminar) alTerminar(false, 'No se pudo cancelar: ese código ya lo canjeó otro entrenador.');
      return;
    }
    const isNew = !state[p.id].got;
    ejemplares(p.id).push(nuevoEjemplar(res.fuerza));   // vuelve con la fuerza que tenía
    if(isNew) state[p.id].got = true; else state[p.id].dup += 1;
    sacarDeLista();
    renderGrid();
    updateProgress();
    saveProgress();
    enviarPuntaje();
    renderIntercambioDup();
    renderMisCodigos();
    if(alTerminar) alTerminar(true, 'Código ' + codigo + ' cancelado: ' + p.name + ' volvió a tu álbum.');
  })
  .catch(() => {
    btn.disabled = false;
    btn.textContent = 'Sin conexión, probá de nuevo';
    setTimeout(() => { btn.textContent = btn.dataset.texto || 'Cancelar'; }, 2500);
  });
}

/* Aviso corto arriba de la lista de códigos (resultado de cancelar). */
function avisoIntercambio(ok, txt){
  const fb = document.getElementById('canjeCodigoFeedback');
  fb.style.color = ok ? 'var(--poke-blue)' : 'var(--red)';
  fb.textContent = txt;
  document.getElementById('intercambioOverlay').querySelector('.reveal-panel').scrollTo({top:0, behavior:'smooth'});
}

function renderMisCodigos(){
  const wrap = document.getElementById('intercambioMisCodigosWrap');
  const cont = document.getElementById('misCodigosList');
  const lista = misCodigos();
  wrap.hidden = lista.length === 0;
  cont.innerHTML = '';
  lista.forEach(item => {
    const p = DATA.find(d => d.id === item.pokemonId);
    const fila = document.createElement('div');
    fila.className = 'shop-row';
    fila.innerHTML = `<span class="txt"><b style="font-family:'Space Mono',monospace;letter-spacing:2px;font-size:14px;">${item.codigo}</b>${p ? p.name : '?'} · queda disponible hasta que alguien lo use</span>`;
    const btn = document.createElement('button');
    btn.className = 'open-btn';
    btn.style.padding = '9px 14px';
    btn.textContent = 'Copiar';
    btn.onclick = () => copiarTexto(item.codigo, btn);
    const wa = document.createElement('button');
    wa.className = 'btn-whats';
    wa.textContent = 'WhatsApp';
    wa.setAttribute('aria-label', 'Compartir el código ' + item.codigo + ' por WhatsApp');
    wa.onclick = () => compartirCodigoWhatsApp(item.codigo, item.pokemonId);
    const cancelar = document.createElement('button');
    cancelar.className = 'btn-cancelar-codigo';
    cancelar.textContent = 'Cancelar';
    cancelar.setAttribute('aria-label', 'Cancelar el código ' + item.codigo + ' y recuperar la figurita');
    cancelar.onclick = () => cancelarCodigo(item.codigo, cancelar, avisoIntercambio);
    const caja = document.createElement('div');
    caja.className = 'acciones-codigo';
    caja.appendChild(btn); caja.appendChild(wa); caja.appendChild(cancelar);
    fila.appendChild(caja);
    cont.appendChild(fila);
  });
}

function abrirIntercambio(){
  document.getElementById('intercambioArribaBtn').hidden = true;
  document.getElementById('intercambioOverlay').querySelector('.reveal-panel').scrollTop = 0;
  document.getElementById('canjeCodigoInput').value = '';
  document.getElementById('canjeCodigoFeedback').textContent = '';
  iniciarFiltroLista(document.getElementById('intercambioFiltro'), renderIntercambioDup);
  renderIntercambioDup();
  renderMisCodigos();
  document.getElementById('intercambioOverlay').classList.add('show');
}

function generarCodigo(pokemonId, btn, serie){
  if(MODO_SERVIDOR) return generarCodigoServidor(pokemonId, btn, serie);
  if(!jugador || state[pokemonId].dup < 1) return;
  const lista = ejemplares(pokemonId);
  const ej = lista.find(e => e.c === serie) || lista.slice().sort((a, b) => a.f - b.f)[0];
  btn.disabled = true;
  btn.textContent = 'Generando...';
  fetch(API_BASE + '/pokemon-generar-codigo', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({jugador, dispositivo, pokemonId, fuerza: codigoFuerza(ej)})
  })
  .then(r => r.json())
  .then(res => {
    if(!res || res.ok === false || !res.codigo) throw new Error('sin código');
    const i = lista.indexOf(ej);
    if(i >= 0) lista.splice(i, 1);   // se va ESE ejemplar, no el más débil
    state[pokemonId].dup -= 1;
    renderGrid();
    updateProgress();
    saveProgress();
    enviarPuntaje();
    guardarCodigoGenerado(res.codigo, pokemonId);
    renderIntercambioDup();   // reconstruye la lista entera; este btn queda descartado
    renderMisCodigos();
    mostrarCartaCodigo(pokemonId, res.codigo, ej.f, ej.s);
  })
  .catch(() => {
    btn.disabled = false;
    btn.textContent = 'Sin conexión, probá de nuevo';
    setTimeout(() => { btn.textContent = 'Generar código'; }, 2500);
  });
}

/* Misma carta giratoria que usa playSpecialSequence() para legendarias/épicas
   (reusa las clases .special-overlay/.special-card), pero con el código en
   vez del cartel "¡Nueva!"/"Repetida" — acá lo importante no es si es nueva,
   es que el código se vea grande y fácil de copiar. */
function mostrarCartaCodigo(pokemonId, codigo, fuerza, shiny){
  const p = DATA.find(d => d.id === pokemonId);
  if(!p) return;
  const card = document.getElementById('codigoCardWrap');
  card.style.animation = 'none';
  void card.offsetWidth;
  card.style.animation = '';

  const imgCodigo = document.getElementById('codigoCardImg');
  imgCodigo.removeAttribute('data-rs'); imgCodigo.onerror = shiny ? () => respaldoShiny(imgCodigo) : null;
  imgCodigo.src = shiny ? imgVario(p) : p.img;
  document.getElementById('codigoCardName').textContent = (shiny ? '✨ ' : '') + p.name + (fuerza ? ' · NV ' + fuerza : '');
  document.getElementById('codigoCardOverlay').dataset.pokemonId = p.id;
  document.getElementById('codigoCardTexto').textContent = codigo;
  card.style.background = `linear-gradient(160deg, ${TYPE_COLORS[p.type]}33, #12172B)`;
  document.getElementById('codigoCardOverlay').classList.add('show');
}

function canjearCodigoInput(){
  if(MODO_SERVIDOR) return canjearCodigoServidor();
  const inp = document.getElementById('canjeCodigoInput');
  const btn = document.getElementById('canjeCodigoBtn');
  const fb  = document.getElementById('canjeCodigoFeedback');
  const codigo = inp.value.trim().toUpperCase();
  if(!codigo){ fb.style.color = 'var(--red)'; fb.textContent = 'Escribí un código.'; return; }
  if(!jugador) return;

  const textoBtn = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Canjeando...';
  fb.textContent = '';

  fetch(API_BASE + '/pokemon-canjear-codigo', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({jugador, dispositivo, codigo})
  })
  .then(r => r.json())
  .then(res => {
    if(!res || res.ok === false){
      const motivo = res && res.motivo;
      fb.style.color = 'var(--red)';
      fb.textContent = motivo === 'propio' ? 'Ese código lo generaste vos: no te lo podés canjear a vos mismo.'
        : motivo === 'usado' ? 'Ese código ya lo usó otro entrenador.'
        : motivo === 'no_existe' ? 'Ese código no existe. Revisalo bien.'
        : 'No se pudo canjear. Revisá el código.';
      btn.disabled = false;
      btn.textContent = textoBtn;
      return;
    }
    /* figurita especial (Mewtwo Acorazado): va a las especiales, no al álbum; si ya la tenía
       se queda con la más fuerte, igual que con los regalos */
    const esp = ESPECIAL_POR_ID[res.pokemonId];
    if(esp){
      const f = res.fuerza >= 1 && res.fuerza <= 100 ? res.fuerza : 100;
      const nueva = !especiales[esp.id];
      if(nueva || f > especiales[esp.id].f) especiales[esp.id] = {f, c:nuevoEjemplar(f).c};
      saveProgress();
      renderEspeciales();
      inp.value = '';
      btn.disabled = false;
      btn.textContent = textoBtn;
      document.getElementById('intercambioOverlay').classList.remove('show');
      mostrarEspeciales([{p:esp, isNew:nueva}]);
      return;
    }
    const p = DATA.find(d => d.id === res.pokemonId);
    if(!p){
      fb.style.color = 'var(--red)';
      fb.textContent = 'Código canjeado pero la figurita no se reconoce.';
      btn.disabled = false;
      btn.textContent = textoBtn;
      return;
    }
    const isNew = !state[p.id].got;
    ejemplares(p.id).push(nuevoEjemplar(res.fuerza));   // llega con la fuerza que tenía (los códigos viejos: sorteo)
    if(isNew) state[p.id].got = true; else state[p.id].dup += 1;
    renderGrid();
    updateProgress();
    saveProgress();
    enviarPuntaje();
    inp.value = '';
    btn.disabled = false;
    btn.textContent = textoBtn;
    document.getElementById('intercambioOverlay').classList.remove('show');
    const pull = [{p, isNew}];
    if(isSpecial(p)) playSpecialSequence(pull, 0, () => showReveal(pull, 'Canjeaste un código'));
    else showReveal(pull, 'Canjeaste un código');
  })
  .catch(() => {
    fb.style.color = 'var(--red)';
    fb.textContent = 'Sin conexión. Probá de nuevo en un rato.';
    btn.disabled = false;
    btn.textContent = textoBtn;
  });
}

// Solo se llama al entrar por primera vez: una vez elegido, el nombre es definitivo.
function pedirNombre(){
  const inp = document.getElementById('nameInput');
  inp.value = '';
  document.getElementById('nameOverlay').classList.add('show');
  setTimeout(() => inp.focus(), 100);
}

/* Escotilla para CORREGIR un nombre ya elegido: abrir el juego con
   ?jugador=Nombre lo cambia por única vez y limpia la dirección. No hay botón
   en la pantalla a propósito: jugando, el nombre sigue sin poder cambiarse.
   Igual pasa por el registro, así que no sirve para robar el nombre de otro. */
function fijarNombreDesdeLink(nuevo){
  if(MODO_SERVIDOR) return;   // con servidor el nombre no se cambia por link
  fetch(API_BASE + '/pokemon-registrar', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({ jugador: nuevo, dispositivo: dispositivo })
  })
  .then(r => r.json())
  .then(res => {
    if(res && res.ok === false) return;   // ocupado por otro: se queda como estaba
    jugador = nuevo;
    try{ localStorage.setItem(NAME_KEY, jugador); }catch(e){}
    document.getElementById('playerName').textContent = jugador;
    enviarPuntaje();
    aplicarRegalos();
  })
  .catch(() => {});
}

function aceptarNombre(val){
  jugador = val;
  try{ localStorage.setItem(NAME_KEY, jugador); }catch(e){}
  document.getElementById('playerName').textContent = jugador;
  document.getElementById('nameOverlay').classList.remove('show');
  enviarPuntaje();
  aplicarRegalos();
  pedirAvatarSiFalta();
}

/* Reserva el nombre en el servidor: dos entrenadores no pueden llamarse igual
   (se compara sin tildes ni mayúsculas). Como text/plain para evitar el preflight. */
function guardarNombre(){
  if(MODO_SERVIDOR) return guardarNombreServidor();
  const inp = document.getElementById('nameInput');
  const btn = document.getElementById('nameSaveBtn');
  const err = document.getElementById('nameError');
  const val = inp.value.replace(/[<>]/g, '').trim().slice(0, 20);
  if(!val){ err.textContent = 'Escribí un nombre.'; inp.focus(); return; }
  if(jugador){ document.getElementById('nameOverlay').classList.remove('show'); return; }

  const textoBtn = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Verificando...';
  err.textContent = '';

  fetch(API_BASE + '/pokemon-registrar', {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=UTF-8'},
    body: JSON.stringify({ jugador: val, dispositivo: dispositivo })
  })
  .then(r => r.json())
  .then(res => {
    if(res && res.ok === false){
      err.textContent = res.motivo === 'vacio'
        ? 'Escribí un nombre.'
        : 'Ese nombre ya lo está usando otro entrenador. Elegí otro.';
      inp.focus(); inp.select();
      return;
    }
    aceptarNombre(val);
  })
  .catch(() => {
    /* Sin conexión no lo dejamos afuera del juego: juega igual,
       pero el nombre no queda reservado hasta que vuelva la señal. */
    aceptarNombre(val);
  })
  .then(() => { btn.disabled = false; btn.textContent = textoBtn; });
}

document.getElementById('nameSaveBtn').onclick = guardarNombre;
document.getElementById('nameInput').addEventListener('keydown', e => {
  if(e.key === 'Enter') guardarNombre();
});
function activarRankTab(valor){
  rankTab = valor;
  ['tabEvento', 'tabHoy', 'tabHist', 'tabMaestro', 'tabLiga', 'tabSalon'].forEach(id => {
    const el = document.getElementById(id);
    const on = (id === 'tabEvento' && valor === 'evento')
      || (id === 'tabMaestro' && valor === 'maestro')
      || (id === 'tabLiga' && valor === 'liga')
      || (id === 'tabSalon' && valor === 'salon')
      || (id === 'tabHoy' && valor === 'hoy')
      || (id === 'tabHist' && valor === 'historico');
    el.classList.toggle('active', on);
    el.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  if(valor === 'maestro') cargarTopMaestro();
  if(valor === 'liga') cargarLigaRank();
  if(valor === 'salon') cargarTopHalloween();
  renderRank();
}
document.getElementById('tabMaestro').onclick = () => activarRankTab('maestro');
document.getElementById('tabLiga').onclick = () => activarRankTab('liga');
document.getElementById('tabEvento').onclick = () => activarRankTab('evento');
document.getElementById('tabSalon').onclick = () => activarRankTab('salon');
document.getElementById('tabHoy').onclick = () => activarRankTab('hoy');
document.getElementById('tabHist').onclick = () => activarRankTab('historico');
document.querySelectorAll('.rank-tab').forEach(t => t.addEventListener('keydown', e => {
  if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); t.click(); return; }
  if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
    const tabs = [...document.querySelectorAll('.rank-tab')].filter(x => !x.hidden);
    const sig = tabs[(tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    e.preventDefault(); sig.focus(); sig.click();
  }
}));

/* ====================== CLIMA REAL DE JUJUY ======================
   El servidor consulta el clima de San Salvador de Jujuy (Open-Meteo, caché de 15 min) y lo manda por /clima; el juego lo MUESTRA (capa de gotas,
   niebla, calor, viento, noche) en el mapa y en las batallas, y avisa. Quien decide qué Pokémon salen es el servidor. No se puede apagar. */
const CLIMA_INFO = {
  lluvia:  {ico: '🌧️', aviso: 'Está lloviendo en Jujuy',  tipos: 'Agua y Eléctrico'},
  calor:   {ico: '🔥', aviso: 'Hace mucho calor en Jujuy', tipos: 'Fuego'},
  viento:  {ico: '💨', aviso: 'Sopla viento en Jujuy',     tipos: 'Volador'},
  niebla:  {ico: '🌫️', aviso: 'Hay niebla en Jujuy',       tipos: 'Fantasma y Hada'},
  nublado: {ico: '☁️', aviso: 'Está nublado en Jujuy',     tipos: 'Normal y Planta'}
};
const CLIMA_TIPOS_JS = {lluvia: ['water', 'electric'], calor: ['fire'], viento: ['flying'], niebla: ['ghost', 'fairy'], nublado: ['normal', 'grass']};
function nochePorHora(){ const h = (new Date().getUTCHours() + 21) % 24; return h >= 20 || h < 6; }   // Jujuy = UTC-3
let CLIMA = {condicion: 'despejado', noche: nochePorHora()};
function tiposDelClimaActual(){ return (CLIMA_TIPOS_JS[CLIMA.condicion] || []).concat(CLIMA.noche ? ['ghost', 'dark'] : []); }
function textoAvisoClima(){
  const partes = [];
  const c = CLIMA_INFO[CLIMA.condicion];
  if(c) partes.push(c.ico + ' ' + c.aviso + ': al aire libre salen más Pokémon de <b>' + c.tipos + '</b>.');
  if(CLIMA.noche) partes.push('🌙 Es de noche en Jujuy: salen más Pokémon <b>Fantasma y Siniestro</b>.');
  return partes.join('<br>');
}
function avisarClima(){
  const t = textoAvisoClima();
  if(t && advAbierto) advMensaje(t);
}
function actualizarClima(){
  if(!(typeof MODO_SERVIDOR !== 'undefined' && MODO_SERVIDOR && SERVIDOR_URL)){ CLIMA.noche = nochePorHora(); return Promise.resolve(); }
  return fetch(SERVIDOR_URL + '/clima', {cache: 'no-store'}).then(r => r.json()).then(d => {
    if(!d || !d.ok) return;
    const cambio = d.condicion !== CLIMA.condicion || d.noche !== CLIMA.noche;
    CLIMA = {condicion: d.condicion, noche: !!d.noche, temp: d.temp, viento: d.viento};
    if(cambio) avisarClima();
  }).catch(() => { CLIMA.noche = nochePorHora(); });
}
/* Capa visual: un canvas por encima de la Aventura y de las batallas (no tapa Pokédex, tienda ni demás paneles) */
const climaCv = document.createElement('canvas');
climaCv.id = 'climaCanvas';
climaCv.setAttribute('aria-hidden', 'true');
climaCv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none;display:none;';
document.body.appendChild(climaCv);
const climaCtx = climaCv.getContext('2d');
const CLIMA_ESC = 2;   // el canvas es de la mitad de la pantalla: más liviano en celulares
let climaPart = [], climaT0 = 0, climaPaso = 0, climaQ = {t: -1e9, v: false};
function climaVisible(){
  if(document.hidden) return false;
  /* 03/11: el clima (y la noche) SOLO se ven en el mapa de la Aventura mientras recorrés; no en encuentros, peleas ni incursiones */
  if(!document.querySelector('#advOverlay.show')) return false;
  if(advMapa === 'cueva' || advMapa === 'mina') return false;   // 01/12 Zeta: adentro de las cuevas no llueve
  if(document.querySelector('#encOverlay.show, #arenaOverlay.show, #battleOverlay.show')) return false;
  return !document.querySelector('#pokedexOverlay.show, #intercambioOverlay.show, #shopOverlay.show, #compOverlay.show, #detalleOverlay.show, #specialOverlay.show, #codigoCardOverlay.show, #quizOverlay.show, #novedadesOverlay.show, #evolucionOverlay.show, #repetidasOverlay.show, #nameOverlay.show, #pinOverlay.show');
}
function climaReiniciar(w, h){
  const n = CLIMA.condicion === 'lluvia' ? Math.round(w * h / 2200) : CLIMA.condicion === 'viento' ? Math.round(w * h / 9000) : CLIMA.condicion === 'niebla' ? 7 : CLIMA.condicion === 'calor' ? 26 : 0;
  climaPart = Array.from({length: n}, () => ({x: Math.random() * w, y: Math.random() * h, v: .6 + Math.random() * .8, r: Math.random()}));
}
function climaDibujar(ahora){
  requestAnimationFrame(climaDibujar);
  if(ahora - climaQ.t > 250){ climaQ = {t: ahora, v: !!((CLIMA.noche || CLIMA.condicion === 'lluvia' || CLIMA.condicion === 'viento') && climaVisible())}; }   // 03/11: se revisa 4 veces por segundo, no en cada cuadro
  const quiere = climaQ.v;
  if(!quiere){ if(climaCv.style.display !== 'none') climaCv.style.display = 'none'; return; }
  if(ahora - climaT0 < 40) return;   // ~25 cuadros por segundo alcanzan
  climaT0 = ahora;
  const w = Math.max(1, Math.round(innerWidth / CLIMA_ESC)), h = Math.max(1, Math.round(innerHeight / CLIMA_ESC));
  if(climaCv.style.display !== 'block'){ climaCv.style.display = 'block'; climaPaso = 0; }
  const clave = CLIMA.condicion + '|' + w + 'x' + h;
  if(climaCv.width !== w || climaCv.height !== h || climaCv._k !== clave){ climaCv.width = w; climaCv.height = h; climaCv._k = clave; climaReiniciar(w, h); }
  const g = climaCtx; g.clearRect(0, 0, w, h);
  climaPaso++;
  const c = CLIMA.condicion;
  if(c === 'lluvia'){
    g.fillStyle = 'rgba(28,46,86,.20)'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(214,232,255,.82)'; g.lineWidth = 1.2; g.beginPath();
    for(const p of climaPart){ p.y += 9 * p.v; p.x -= 2.4 * p.v; if(p.y > h){ p.y = -10; p.x = Math.random() * (w + 40); } g.moveTo(p.x, p.y); g.lineTo(p.x - 2, p.y + 8 + 5 * p.v); }
    g.stroke();
  }
  if(c === 'calor'){
    const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,140,40,.08)'); gr.addColorStop(.6, 'rgba(255,170,70,.03)'); gr.addColorStop(1, 'rgba(255,200,90,.015)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,214,140,.16)';
    for(const p of climaPart){ p.y -= .7 * p.v; p.x += Math.sin((climaPaso + p.r * 90) / 14) * .6; if(p.y < -4){ p.y = h + 4; p.x = Math.random() * w; } g.fillRect(p.x, p.y, 1.6, 1.6); }
    for(let k = 0; k < 5; k++){ const y = h * (.2 + k * .17) + Math.sin(climaPaso / 18 + k) * 3; g.fillStyle = 'rgba(255,255,255,.015)'; g.fillRect(0, y, w, 6); }   // ondas de calor
  }
  if(c === 'viento'){
    g.strokeStyle = 'rgba(235,245,250,.38)'; g.lineWidth = 1; g.beginPath();
    for(const p of climaPart){ p.x += 11 * p.v; p.y += Math.sin(climaPaso / 9 + p.r * 6) * .6; if(p.x > w + 30){ p.x = -40; p.y = Math.random() * h; } g.moveTo(p.x, p.y); g.lineTo(p.x - 18 * p.v, p.y); }
    g.stroke();
  }
  const soloMapa = document.querySelector('#advOverlay.show') && !document.querySelector('#encOverlay.show, #arenaOverlay.show, #battleOverlay.show');
  if(CLIMA.noche && !soloMapa){ g.fillStyle = 'rgba(6,12,50,.44)'; g.fillRect(0, 0, w, h); }   // en el mapa de la Aventura la noche la dibuja nocheRender
}
requestAnimationFrame(climaDibujar);
actualizarClima();
setInterval(actualizarClima, 5 * 60e3);

/* ---------- Foco de los paneles ----------
   Al abrir un panel el foco entra en él, Tab no se escapa a la página de
   atrás (queda inerte) y al cerrar vuelve al botón que lo abrió. */
(function(){
  const paneles = [...document.querySelectorAll('.overlay, .special-overlay, .name-overlay')];
  const principal = document.getElementById('main');
  const abiertos = () => paneles.filter(p => p.classList.contains('show'));
  const enfocables = p => [...p.querySelectorAll('button, input, [tabindex="0"]')]
    .filter(el => !el.disabled && !el.hidden && el.offsetParent !== null);
  const memoria = new Map();

  const obs = new MutationObserver(muts => {
    // primero el estado de la página de atrás: un elemento inerte no recibe foco
    if(principal){ if(abiertos().length) principal.setAttribute('inert', ''); else principal.removeAttribute('inert'); }
    muts.forEach(m => {
      const p = m.target;
      const abierto = p.classList.contains('show');
      const estaba = memoria.has(p);
      if(abierto && !estaba){
        memoria.set(p, document.activeElement);
        setTimeout(() => {
          if(p.contains(document.activeElement)) return;
          const f = enfocables(p);
          // preventScroll: si no, el navegador corre el panel hasta el primer
          // botón y en el celular acostado se pierden el título y la imagen.
          if(f.length) f[0].focus({preventScroll:true});
          p.querySelectorAll('.reveal-panel, .pokedex-body').forEach(x => { x.scrollTop = 0; });
        }, 60);
      } else if(!abierto && estaba){
        const antes = memoria.get(p);
        memoria.delete(p);
        /* el foco vuelve al botón de origen si no queda ningún panel abierto o si ese botón está en uno que sigue abierto (ej: Repetidas → Intercambio) */
        if(antes && document.contains(antes) && antes.focus && (!abiertos().length || abiertos().some(o => o.contains(antes)))) antes.focus();
      }
    });
  });
  paneles.forEach(p => obs.observe(p, {attributes:true, attributeFilter:['class']}));

  document.addEventListener('keydown', e => {
    if(e.key !== 'Tab') return;
    const arriba = abiertos().sort((a, b) =>
      (parseInt(getComputedStyle(b).zIndex) || 0) - (parseInt(getComputedStyle(a).zIndex) || 0))[0];
    if(!arriba) return;
    const f = enfocables(arriba);
    if(!f.length) return;
    const primero = f[0], ultimo = f[f.length - 1];
    if(e.shiftKey && (document.activeElement === primero || !arriba.contains(document.activeElement))){ e.preventDefault(); ultimo.focus(); }
    else if(!e.shiftKey && document.activeElement === ultimo){ e.preventDefault(); primero.focus(); }
  });
})();
// Escape cierra el panel abierto (sólo los que ya tienen botón Cerrar)
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && advAbierto){
    const encima = document.querySelector('.overlay.show, .special-overlay.show');
    if(!encima) cerrarAventura();
    return;
  }
  if(e.key !== 'Escape' || advAbierto) return;
  const cierres = ['novPiedrasCierraBtn','novedadesCierraBtn','compCloseBtn','detalleCloseBtn','evolucionCloseBtn','intercambioCloseBtn','shopCloseBtn','pokedexCloseBtn','closeBtn','quizCloseBtn','battleCloseBtn','repetidasCloseBtn'];
  for(const id of cierres){
    const b = document.getElementById(id);
    const ov = b && b.closest('.overlay');
    if(ov && ov.classList.contains('show')){ b.click(); return; }
  }
});

try{ jugador = localStorage.getItem(NAME_KEY) || ''; }catch(e){ jugador = ''; }

let nombreDelLink = '';
try{
  nombreDelLink = (new URLSearchParams(location.search).get('jugador') || '')
    .replace(/[<>]/g, '').trim().slice(0, 20);
  if(nombreDelLink) history.replaceState(null, '', location.pathname);
}catch(e){ nombreDelLink = ''; }

if(!MODO_SERVIDOR){   // con servidor, el arranque lo hace servidor.js (arrancarServidor)
document.getElementById('playerName').textContent = jugador || '-';
aplicarRegalos();
cargarTop();
cargarTopHalloween();
enviarMaestro();   // por si la última pelea no llegó a mandarse
sincronizarEvento();
sincronizarDiaTematico();
setInterval(sincronizarEvento, 60000);

if(nombreDelLink && nombreDelLink !== jugador){
  fijarNombreDesdeLink(nombreDelLink);
} else if(jugador){
  if(figuritasObtenidas() > 0) enviarPuntaje();
  pedirAvatarSiFalta();
} else {
  pedirNombre();
}
window.addEventListener('online', () => { if(topFallo) cargarTop(); });
}


/* 15/11: Safari de iPhone ignora user-scalable=no. Se frena el pellizco (gesture*) y el zoom con dos dedos; el doble toque lo frena touch-action:manipulation del CSS. Los toques y botones siguen igual. */
(function noZoomIOS(){
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(n => document.addEventListener(n, e => e.preventDefault(), {passive: false}));
  document.addEventListener('touchmove', e => { if(e.touches && e.touches.length > 1) e.preventDefault(); }, {passive: false});
})();


/* ====================== AVENTURA CENTRAL (22/11) ======================
   - Al cerrar la portada se entra directo a la Aventura (una sola vez).
   - Los botones del Inicio de antes viven en el mapa: Preguntas, Arena, Ranking, Pokédex, Tienda, Misiones, Incursión y ☰ Más.
   - Guía paso a paso (una vez por dispositivo) y cartel de novedades para los que ya jugaban. */
(() => {
  if(!AVENTURA_CENTRAL) return;
  const $ = id => document.getElementById(id);
  const libre = () => { teclasApretadas.clear(); advEje = {x: 0, y: 0}; };
  const eraNuevo = (() => { try{ return !localStorage.getItem(NAME_KEY); }catch(e){ return false; } })();

  /* --- el Inicio de antes se muda: avisos y firma al panel de Misiones, rankings a su panel --- */
  const caja = document.querySelector('#advMisPanel .adv-mis-caja');
  const avisos = document.createElement('div'); avisos.id = 'advMenuAvisos'; caja.insertBefore(avisos, caja.querySelector('h4'));
  ['eventoBanner', 'diaTematico', 'proximoPaso'].forEach(id => { const e = $(id); if(e) avisos.appendChild(e); });
  { const f = document.querySelector('footer.firma'); if(f){ const w = document.createElement('div'); w.id = 'advMenuFirma'; w.appendChild(f); caja.insertBefore(w, $('advMisCerrar')); } }
  $('rankHost').appendChild(document.querySelector('.rank-panel'));
  { // Códigos pasa a la fila de arriba
    const c = $('advCodigosBtn'), fila = $('advAtajos');
    if(c){ c.className = 'adv-atajo adv-solo-central'; c.innerHTML = '<span aria-hidden="true"><img class="ico-item ico-anime" src="images/iconos/ticket.png" alt="" width="32" height="32"></span><small>Códigos</small>'; fila.insertBefore(c, $('advRegaloBtn')); }
  }

  /* --- botones --- */
  $('advQuizBtn').onclick  = () => { libre(); $('earnBtn').click(); };
  $('advArenaBtn').onclick = () => { libre(); abrirArena(); };
  $('advRankBtn').onclick  = () => { libre(); $('rankOverlay').classList.add('show'); try{ cargarTop(); }catch(e){} };
  $('rankCloseBtn').onclick = () => $('rankOverlay').classList.remove('show');
  $('rankAtrasBtn').onclick = () => $('rankCloseBtn').click();
  window.cerrarMenuCentral = () => { $('advMisPanel').hidden = true; $('advLigaGuiaPanel').hidden = true; };   // "Ir a la aventura" del próximo paso: ya estás acá
  $('advSobreBtn').onclick = () => { libre(); if(coins < PACK_COST){ advMensaje('Un sobre cuesta <b>' + PACK_COST + '</b> monedas: te faltan <b>' + (PACK_COST - coins) + '</b>. Ganalas con <b>Preguntas</b> o peleando.'); return; } $('openBtn').click(); };
  $('advRepBtn').onclick   = () => { libre(); $('repetidasBtn').click(); };
  $('advEvoBtn').onclick   = () => { libre(); abrirEvolucion(); };
  $('advRegaloBtn').onclick = () => { libre(); $('calBtn').click(); };
  setInterval(() => { const box = $('calBox'); $('advRegaloPunto').hidden = !(box && !box.hidden && box.classList.contains('cal-listo')); }, 2000);

  /* --- guía paso a paso --- */
  const TOUR_KEY = 'album-tour-aventura';
  const tourHecho = () => { try{ return !!localStorage.getItem(TOUR_KEY); }catch(e){ return false; } };
  const PASOS = [
    {sel: '#advStick',    t: 'Moverte', d: 'Arrastrá el joystick para caminar (en la compu, las flechas o WASD). Pasá por la <b>hierba alta</b> y el <b>lago</b> para encontrar Pokémon.'},
    {sel: () => $('advCoins') && $('advCoins').parentElement, t: 'Tus monedas', d: 'Acá ves cuántas monedas tenés. Sirven para abrir sobres, comprar en la tienda y mejorar a tus Pokémon.'},
    {sel: '#advQuizBtn',  t: 'Preguntas', d: 'Respondé preguntas rápidas sobre Pokémon y <b>ganá monedas</b>.'},
    {sel: '#advArenaBtn', t: 'Arena', d: 'Peleá en tiempo real con tu equipo, hacé duelos con amigos o sumate a las incursiones contra legendarios.'},
    {sel: '#advRankBtn',  t: 'Ranking', d: 'Mirá todos los rankings: semanal, histórico, Maestros y Liga. Ahí ves tu puesto.'},
    {sel: '#advPokedexBtn', t: 'Pokédex', d: 'Tus figuritas. Tocá una para ver su ficha, entrenarla y mejorarla.'},
    {sel: '#advTiendaBtn', t: 'Tienda', d: 'Comprá pokébolas y monturas.'},
    {sel: '#advMisBtn',   t: 'Misiones', d: 'Las misiones del día para ganar premios y los avisos de eventos.'},
    {sel: '#advLigaGrupo', t: 'La Liga', d: '<b>Liga</b> pone una flecha que te guía hasta tu próximo objetivo. <b>Mi Liga</b> muestra tus medallas y qué te falta hacer.'},
    {sel: '#advIncInfoBtn', t: 'Incursión', d: 'Te dice dónde hay una incursión abierta y te guía hasta ahí.'},
    {sel: '#advSobreBtn', t: 'Tu colección', d: 'Desde <b>Sobre</b> hacia abajo tenés los <b>sobres</b>, las <b>repetidas</b>, <b>evolucionar</b>, los <b>códigos</b> y tus <b>regalos</b> del día.'},
    {sel: '#advDuoBtn', t: 'Dúo', d: 'Buscá un compañero: hay <b>misiones de a dos</b> y sus Pokémon suben de nivel sin gastar monedas.'},
    {sel: '#advInvitaBtn', t: 'Invitá y ganá', d: 'Mandá tu link por WhatsApp. Con <b>10 amigos nuevos</b> te llevás un <b>Charizard shiny</b>.'},
    {sel: '#advGuiaBtn',  t: 'Guía', d: 'Si te olvidás de algo, tocá acá y te lo explico de nuevo.'}
  ];
  let tourPasos = [], tourI = 0, tourActivo = false;
  const elDe = p => typeof p.sel === 'function' ? p.sel() : document.querySelector(p.sel);
  const visible = e => { if(!e) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden'; };
  function tourPintar(){
    const p = tourPasos[tourI], e = elDe(p), r = e.getBoundingClientRect();
    const foco = $('advTourFoco'), card = $('advTourCard'), pad = 6;
    foco.style.left = (r.left - pad) + 'px'; foco.style.top = (r.top - pad) + 'px';
    foco.style.width = (r.width + pad * 2) + 'px'; foco.style.height = (r.height + pad * 2) + 'px';
    $('advTourPaso').textContent = 'Paso ' + (tourI + 1) + ' de ' + tourPasos.length;
    $('advTourTit').textContent = p.t; $('advTourTxt').innerHTML = p.d;
    $('advTourSig').textContent = tourI === tourPasos.length - 1 ? '¡A jugar!' : 'Siguiente';
    const W = window.innerWidth, H = window.innerHeight, cw = Math.min(300, W - 20), ch = card.offsetHeight || 150;
    let x, y;
    if(r.left < W * 0.3){ x = r.right + 14; y = r.top + r.height / 2 - ch / 2; }                      // botones del costado: la tarjeta va a la derecha
    else { x = r.left + r.width / 2 - cw / 2; y = r.top > H / 2 ? r.top - ch - 14 : r.bottom + 14; }
    card.style.left = Math.max(10, Math.min(W - cw - 10, x)) + 'px';
    card.style.top = Math.max(10, Math.min(H - ch - 10, y)) + 'px';
  }
  function tourTerminar(){
    tourActivo = false; $('advTour').hidden = true;
    try{ localStorage.setItem(TOUR_KEY, '1'); }catch(e){}
  }
  window.empezarGuiaAventura = () => {
    if(tourActivo) return;
    libre();
    tourPasos = PASOS.filter(p => visible(elDe(p)));
    if(!tourPasos.length) return;
    tourI = 0; tourActivo = true; $('advTour').hidden = false; tourPintar();
  };
  $('advTourSig').onclick = () => { if(tourI >= tourPasos.length - 1) tourTerminar(); else { tourI++; tourPintar(); } };
  $('advTourSaltar').onclick = tourTerminar;
  window.addEventListener('resize', () => { if(tourActivo) tourPintar(); });
  $('advGuiaBtn').onclick = () => { empezarGuiaAventura(); };
  { const b = $('novedadesInvitaBtn'); if(b) b.onclick = () => { $('novedadesCierraBtn').click(); $('advInvitaBtn').click(); }; }

  /* la guía de los nuevos arranca sola cuando ya no hay carteles (nombre, personaje, PIN…) ni pantalla de carga */
  function guiaAutomatica(intentos){
    if(tourHecho() || tourActivo) return;
    if(navigator.webdriver && !localStorage.getItem('album-tour-test')) return;
    const car = $('advCargando');
    const ocupado = document.querySelector('.overlay.show, .special-overlay.show, .name-overlay.show, .adv-incpanel:not([hidden])') || (car && !car.hidden);
    if(ocupado){ if(intentos < 120) setTimeout(() => guiaAutomatica(intentos + 1), 1000); return; }
    empezarGuiaAventura();
  }

  /* --- entrar directo a la Aventura --- */
  let entro = false;
  function entrar(){
    if(entro) return; entro = true;
    if(eraNuevo){ try{ NOVEDADES.forEach(n => { localStorage.setItem(n.clave + '-id', n.id); localStorage.setItem(n.clave + '-veces', String(n.veces)); }); }catch(e){} }   // los nuevos ven la guía, no los carteles de novedades
    abrirAventura();
    if(eraNuevo) setTimeout(() => guiaAutomatica(0), 1500);
  }
  document.addEventListener('portada-cerrada', entrar);
})();
