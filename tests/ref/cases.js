/* Reference reactions, written from published data and not from the simulator's own tables.
   Electrode potentials, solubilities (Ksp) and pKa: CRC Handbook. Organic and thermal reactions: standard textbook outcomes.
   Each case: {id, g (group), r:[[name, n]...], K, wet (waters), spark, want:[species], solid:[plain formula], gone:[species], none:true, ok:[species also allowed]}
   A species is a formula and a charge: 'Zn|2', 'H2|0'. */
const C = [], add = (g, id, r, o) => C.push(Object.assign({g, id, r, K:310, wet:45}, o));
/* ---- a metal in dilute hydrochloric acid: E below 0 V gives hydrogen, above does not */
[['magnesium','Mg|2',1],['aluminium','Al|3',1],['zinc','Zn|2',1],['iron','Fe|2',1],['nickel','Ni|2',1],['cobalt','Co|2',1],['manganese','Mn|2',1],['cadmium','Cd|2',1],['tin','Sn|2',1],['chromium',null,1],['calcium','Ca|2',1],
 ['copper',0],['silver',0],['gold',0],['mercury',0],['platinum',0]].forEach(([m, ion, yes])=>add('metal+acid', m+' + HCl', [[m, 2], ['hydrochloric acid', 8]], yes ? {want:['H2|0'].concat(ion || []), ok:['Cr|2','Cr|3']} : {none:1}));
/* ---- a metal in another metal's salt */
const E0 = [['magnesium','Mg','2',-2.37],['aluminium','Al','3',-1.66],['zinc','Zn','2',-0.76],['iron','Fe','2',-0.44],['nickel','Ni','2',-0.26],['tin','Sn','2',-0.14],['lead','Pb','2',-0.13],['copper','Cu','2',0.34],['silver','Ag','1',0.80]];
const SALT = {Mg:'magnesium nitrate', Al:'aluminium nitrate', Zn:'zinc nitrate', Fe:'iron(II) nitrate', Ni:'nickel(II) nitrate', Sn:'tin(II) chloride', Pb:'lead(II) nitrate', Cu:'copper(II) nitrate', Ag:'silver nitrate'};
for(const a of E0) for(const b of E0){ if(a === b || Math.abs(a[3] - b[3]) < 0.06) continue; const yes = a[3] < b[3];
  add('displacement', a[0]+' + '+SALT[b[1]], [[a[0], 2], [SALT[b[1]], yes && b[1] === 'Ag' ? 2*a[2] : 3]], yes ? b[1] === 'Al' ? {want:[a[1]+'|'+a[2]], any:['Al|0', 'H2|0']} /* water takes the electrons as readily as Al3+ does */ : {want:[a[1]+'|'+a[2], b[1]+'|0']} : {none:1}); }
/* ---- iron(III) and copper */
add('displacement', 'copper + iron(III) chloride', [['copper', 2], ['iron(III) chloride', 4]], {want:['Cu|2', 'Fe|2']});
add('displacement', 'iron + iron(III) chloride', [['iron', 2], ['iron(III) chloride', 4]], {want:['Fe|2'], gone:['Fe|3']});
add('displacement', 'zinc + iron(III) chloride', [['zinc', 2], ['iron(III) chloride', 4]], {want:['Zn|2', 'Fe|2']});
/* ---- precipitation: Ksp at 25 C, or soluble */
const CAT = {Ag:'silver nitrate', Pb:'lead(II) nitrate', Hg:'mercury(II) nitrate', Cu:'copper(II) nitrate', Fe2:'iron(II) nitrate', Fe3:'iron(III) nitrate', Zn:'zinc nitrate', Ni:'nickel(II) nitrate', Co:'cobalt(II) nitrate', Mn:'manganese(II) nitrate', Mg:'magnesium nitrate', Ca:'calcium nitrate', Sr:'strontium nitrate', Ba:'barium nitrate', Al:'aluminium nitrate', Cr:'chromium(III) nitrate', Cd:'cadmium nitrate', Sn:'tin(II) chloride'};
const Z = {Ag:1, Fe3:3, Al:3, Cr:3}, AN = {Cl:['sodium chloride',1], Br:['sodium bromide',1], I:['sodium iodide',1], F:['sodium fluoride',1], SO4:['sodium sulfate',2], CO3:['sodium carbonate',2], OH:['sodium hydroxide',1], PO4:['sodium phosphate',3], S:['sodium sulfide',2], CrO4:['sodium chromate',2], C2O4:['sodium oxalate',2], SO3:['sodium sulfite',2]};
/* I = insoluble, S = soluble, everything else (slight, or a redox or hydrolysis instead) is left out */
const SOL = {
  Cl:{I:'Ag Pb', S:'Cu Fe2 Fe3 Zn Ni Co Mn Mg Ca Sr Ba Al Cd'}, Br:{I:'Ag Pb', S:'Fe2 Zn Ni Co Mn Mg Ca Sr Ba Al Cd'}, I:{I:'Ag Pb Hg', S:'Fe2 Zn Ni Co Mn Mg Ca Sr Ba Al'},
  F:{I:'Mg Ca Sr Ba Pb', S:'Ag'}, SO4:{I:'Ba Pb Sr', S:'Cu Fe2 Zn Ni Co Mn Mg Al Cd'}, CO3:{I:'Ag Pb Cu Fe2 Zn Ni Co Mn Ca Sr Ba Cd', S:''},
  OH:{I:'Pb Cu Fe2 Fe3 Zn Ni Co Mn Mg Al Cr Cd Sn', S:'Ba'}, PO4:{I:'Ag Pb Cu Fe2 Fe3 Zn Ni Co Mn Mg Ca Sr Ba Al Cr Cd', S:''},
  S:{I:'Ag Pb Hg Cu Fe2 Zn Ni Co Mn Cd Sn', S:'Ba'}, CrO4:{I:'Ag Pb Ba', S:'Mg Ca'}, C2O4:{I:'Ag Pb Cu Zn Ni Co Mn Ca Sr Ba Cd', S:''}, SO3:{I:'Ag Pb Ca Sr Ba', S:''}};
const PL = {Fe2:'Fe', Fe3:'Fe'}, poly = {SO4:1, CO3:1, OH:1, PO4:1, CrO4:1, C2O4:1, SO3:1};
const gcd = (a, b) => b ? gcd(b, a%b) : a;
for(const an in SOL) for(const k of ['I', 'S']) SOL[an][k].split(' ').filter(Boolean).forEach(c=>{ const z = Z[c] || 2, q = AN[an][1], g = gcd(z, q), x = q/g, y = z/g, M = PL[c] || c;
  const f = M+(x > 1 ? x : '')+(y > 1 ? (poly[an] ? '('+an+')' : an)+y : an);
  add('precipitation', CAT[c]+' + '+AN[an][0], [[CAT[c], 2*x], [AN[an][0], 2*y]], k === 'I' ? {solid:[f]} : {none:1}); });
/* ---- acid and base */
const ACID = [['hydrochloric acid',1,-6],['nitric acid',1,-1.4],['sulfuric acid',2,-3],['acetic acid',1,4.76],['hydrogen fluoride',1,3.2],['formic acid',1,3.75],['phenol',1,10],['ammonium chloride',1,9.25]];
ACID.forEach(([a, n])=>add('acid+base', a+' + sodium hydroxide', [[a, 3], ['sodium hydroxide', 3*n]], {gone:['HO|-1']}));
ACID.slice(0, 6).forEach(([a])=>add('acid+base', a+' + ammonia', [[a, 3], ['ammonia', 3]], {want:['NH4|1']}));
[['ethylamine','C2H8N|1'],['pyridine','C5H6N|1'],['aniline','C6H8N|1']].forEach(([b, k])=>add('acid+base', b+' + hydrochloric acid', [[b, 3], ['hydrochloric acid', 3]], {want:[k]}));
add('acid+base', 'phenol + sodium hydrogen carbonate', [['phenol', 3], ['sodium hydrogen carbonate', 3]], {none:1});
add('acid+base', 'ethanol + sodium hydroxide', [['ethanol', 3], ['sodium hydroxide', 3]], {none:1});
add('acid+base', 'sodium acetate + hydrochloric acid', [['sodium acetate', 3], ['hydrochloric acid', 3]], {want:['C2H4O2|0']});
add('acid+base', 'sodium fluoride + hydrochloric acid', [['sodium fluoride', 3], ['hydrochloric acid', 3]], {want:['HF|0']});
add('acid+base', 'sodium cyanide + hydrochloric acid', [['sodium cyanide', 3], ['hydrochloric acid', 3]], {want:['CHN|0']});
add('acid+base', 'sodium phosphate + hydrochloric acid', [['sodium phosphate', 2], ['hydrochloric acid', 6]], {want:['H3PO4|0'], ok:['H2PO4|-1']});
/* ---- gas-forming */
['hydrochloric acid','nitric acid'].forEach(a=>{ [['sodium carbonate',2],['sodium hydrogen carbonate',1],['calcium carbonate',2],['magnesium carbonate',2],['copper(II) carbonate',2],['zinc carbonate',2]].forEach(([s, n])=>add('gas', s+' + '+a, [[s, 2], [a, 2*n+1]], {want:['CO2|0']})); });
add('gas', 'acetic acid + sodium hydrogen carbonate', [['acetic acid', 3], ['sodium hydrogen carbonate', 3]], {want:['CO2|0', 'C2H3O2|-1']});
add('gas', 'sodium sulfite + hydrochloric acid', [['sodium sulfite', 2], ['hydrochloric acid', 5]], {any:['SO2|0','H2SO3|0'], gone:['SO3|-2']});
add('gas', 'sodium sulfide + hydrochloric acid', [['sodium sulfide', 2], ['hydrochloric acid', 5]], {want:['H2S|0']});
add('gas', 'iron(II) sulfide + hydrochloric acid', [['iron(II) sulfide', 2], ['hydrochloric acid', 6]], {want:['H2S|0'], gone:['S|-2']});
add('gas', 'copper(II) sulfide + hydrochloric acid', [['copper(II) sulfide', 2], ['hydrochloric acid', 5]], {none:1});
add('gas', 'ammonium chloride + calcium hydroxide', [['ammonium chloride', 4], ['calcium hydroxide', 2]], {want:['NH3|0']});
/* ---- oxides and hydroxides */
[['magnesium oxide','Mg|2',2],['calcium oxide','Ca|2',2],['zinc oxide','Zn|2',2],['copper(II) oxide','Cu|2',2],['iron(II) oxide','Fe|2',4],['nickel(II) oxide','Ni|2',2],['iron(III) oxide','Fe|3',6],['aluminium oxide','Al|3',6],['lead(II) oxide','Pb|2',2],['manganese(II) oxide','Mn|2',2],['cobalt(II) oxide','Co|2',2],['silver oxide','Ag|1',2]].forEach(([o, k, n])=>add('oxide+acid', o+' + nitric acid', [[o, 2], ['nitric acid', 2*n+2]], {dissolves:1, gone:['O|-2', 'HO|-1'], any:[k, k.replace('Fe|2', 'Fe|3')], K:330}));
[['copper(II) hydroxide','Cu|2',2],['magnesium hydroxide','Mg|2',2],['aluminium hydroxide','Al|3',3],['iron(III) hydroxide','Fe|3',3],['zinc hydroxide','Zn|2',2]].forEach(([o, k, n])=>add('oxide+acid', o+' + hydrochloric acid', [[o, 2], ['hydrochloric acid', 2*n+1]], {dissolves:1, gone:['HO|-1'], any:[k]}));
add('oxide+water', 'sodium oxide + water', [['sodium oxide', 2]], {want:['HO|-1'], gone:['O|-2']});
add('oxide+water', 'calcium oxide + water', [['calcium oxide', 2]], {want:['HO|-1'], gone:['O|-2']});
add('oxide+water', 'barium oxide + water', [['barium oxide', 2]], {want:['HO|-1'], gone:['O|-2']});
add('oxide+water', 'copper(II) oxide + water', [['copper(II) oxide', 2]], {none:1});
add('oxide+water', 'iron(III) oxide + water', [['iron(III) oxide', 2]], {none:1});
add('oxide+water', 'sulfur trioxide + water', [['sulfur trioxide', 3]], {gone:['SO3|0']});
add('oxide+water', 'sulfur dioxide + sodium hydroxide', [['sulfur dioxide', 2], ['sodium hydroxide', 4]], {gone:['SO2|0'], want:['SO3|-2']});
add('oxide+water', 'carbon dioxide + sodium hydroxide', [['carbon dioxide', 2], ['sodium hydroxide', 4]], {gone:['CO2|0'], want:['CO3|-2']});
add('oxide+water', 'carbon dioxide + calcium hydroxide', [['carbon dioxide', 3], ['calcium hydroxide', 3]], {solid:['CaCO3']});
/* ---- amphoteric hydroxides in excess alkali; a basic one stays */
const AMPH = ['Al(OH)4|-1','Al(OH)6|-3','Zn(OH)3|-1','Zn(OH)4|-2','Pb(OH)3|-1','Pb(OH)4|-2','Cr(OH)4|-1','Cr(OH)6|-3'], NH = ['CuNH3|2','Cu(NH3)2|2','Cu(NH3)3|2','Cu(NH3)4|2','AgNH3|1','Ag(NH3)2|1'];
[['aluminium hydroxide',1],['zinc hydroxide',1],['copper(II) hydroxide',0],['magnesium hydroxide',0],['iron(III) hydroxide',0]].forEach(([h, y])=>add('amphoteric', h+' + excess sodium hydroxide', [[h, 2], ['sodium hydroxide', 10]], y ? {dissolves:1, cx:AMPH} : {none:1}));
/* ---- ammonia as a ligand */
add('complex', 'copper(II) sulfate + excess ammonia', [['copper(II) sulfate', 2], ['ammonia', 12]], {ligand:['Cu', 'N', 2], cx:NH});
add('complex', 'silver chloride + excess ammonia', [['silver chloride', 2], ['ammonia', 10]], {ligand:['Ag', 'N', 1], cx:NH});
/* ---- halogens */
const HAL = [['fluorine','F'],['chlorine','Cl'],['bromine','Br'],['iodine','I']], HS = {Cl:'potassium chloride', Br:'potassium bromide', I:'potassium iodide'};
HAL.slice(1).forEach(([n, h], i)=>Object.keys(HS).forEach(x=>{ if(x === h) return; const yes = HAL.findIndex(q=>q[1] === x) > i + 1; add('halogen', n+' + '+HS[x], [[n, 2], [HS[x], 4]], yes ? {want:[x+'2|0', h+'|-1'], ok:['OCl','ClO|-1','HClO|0']} : {none:1, ok:['HClO|0','ClO|-1','HCl|0']}); }));
add('halogen', 'chlorine + sodium hydroxide', [['chlorine', 2], ['sodium hydroxide', 5]], {want:['ClO|-1', 'Cl|-1']});
/* ---- redox between solutions */
add('redox', 'chlorine + iron(II) chloride', [['chlorine', 2], ['iron(II) chloride', 4]], {want:['Fe|3', 'Cl|-1'], gone:['Fe|2']});
add('redox', 'iron(III) chloride + potassium iodide', [['iron(III) chloride', 4], ['potassium iodide', 5]], {want:['I2|0', 'Fe|2']});
add('redox', 'copper(II) sulfate + potassium iodide', [['copper(II) sulfate', 2], ['potassium iodide', 5]], {want:['I2|0']});
add('redox', 'iodine + sodium thiosulfate', [['iodine', 2], ['sodium thiosulfate', 4]], {want:['I|-1', 'S4O6|-2'], gone:['I2|0']});
add('redox', 'permanganate + hydrochloric acid', [['potassium permanganate', 2], ['hydrochloric acid', 16]], {want:['Mn|2', 'Cl2|0'], gone:['MnO4|-1']});
add('redox', 'acidified permanganate + iron(II) sulfate', [['potassium permanganate', 1], ['iron(II) sulfate', 5], ['sulfuric acid', 5]], {want:['Mn|2', 'Fe|3'], gone:['MnO4|-1']});
add('redox', 'acidified permanganate + oxalic acid', [['potassium permanganate', 2], ['oxalic acid', 5], ['sulfuric acid', 4]], {want:['Mn|2', 'CO2|0'], K:340});
add('redox', 'acidified permanganate + hydrogen peroxide', [['potassium permanganate', 2], ['hydrogen peroxide', 5], ['sulfuric acid', 4]], {want:['Mn|2', 'O2|0']});
add('redox', 'acidified dichromate + iron(II) sulfate', [['potassium dichromate', 1], ['iron(II) sulfate', 6], ['sulfuric acid', 8]], {want:['Cr|3', 'Fe|3']});
add('redox', 'hydrogen peroxide + acidified iodide', [['hydrogen peroxide', 2], ['potassium iodide', 5], ['sulfuric acid', 4]], {want:['I2|0']});
/* too little of the giver: the oxidant takes what electrons there are. The amounts leave a whole number of manganese or chromium in a state that lasts */
const MNS = ['Mn|2','MnO2|0','MnO4|-1'];
add('redox', 'permanganate + too little iodide', [['potassium permanganate', 2], ['potassium iodide', 6], ['sulfuric acid', 6]], {want:['I2|0'], gone:['I|-1'], ok:MNS});
add('redox', 'permanganate + too little iron(II)', [['potassium permanganate', 2], ['iron(II) sulfate', 5], ['sulfuric acid', 7]], {want:['Fe|3'], gone:['Fe|2'], ok:MNS});
add('redox', 'permanganate + three iron(II)', [['potassium permanganate', 1], ['iron(II) sulfate', 3], ['sulfuric acid', 6]], {want:['Fe|3', 'MnO2|0'], gone:['Fe|2']});
add('redox', 'permanganate + too little peroxide', [['potassium permanganate', 2], ['hydrogen peroxide', 3], ['sulfuric acid', 6]], {want:['O2|0'], gone:['H2O2|0'], ok:MNS});
add('redox', 'permanganate + too little sulfur dioxide', [['potassium permanganate', 2], ['sulfur dioxide', 3], ['sulfuric acid', 4]], {want:['SO4|-2'], gone:['SO2|0', 'H2SO3|0'], ok:MNS});
add('redox', 'one permanganate + plenty of iodide', [['potassium permanganate', 1], ['potassium iodide', 10], ['sulfuric acid', 8]], {want:['I2|0'], gone:['MnO4|-1']});
add('redox', 'two permanganate + too little iodide', [['potassium permanganate', 2], ['potassium iodide', 4], ['sulfuric acid', 6]], {want:['I2|0', 'Mn|3'], gone:['I|-1']});
add('redox', 'dichromate + too little iron(II)', [['potassium dichromate', 1], ['iron(II) sulfate', 3], ['sulfuric acid', 8]], {want:['Fe|3', 'Cr|3'], gone:['Fe|2']});
add('redox', 'dichromate + too little iodide', [['potassium dichromate', 2], ['potassium iodide', 6], ['sulfuric acid', 10]], {want:['I2|0', 'Cr|3'], gone:['I|-1'], ok:['HCrO4|-1']});
add('redox', 'sulfur dioxide + bromine', [['sulfur dioxide', 2], ['bromine', 2]], {want:['Br|-1'], gone:['Br2|0']});
add('redox', 'sulfur dioxide + hydrogen sulfide', [['sulfur dioxide', 2], ['hydrogen sulfide', 4]], {gone:['H2S|0']});
add('redox', 'sodium hypochlorite + hydrochloric acid', [['sodium hypochlorite', 3], ['hydrochloric acid', 7]], {want:['Cl2|0']});
add('redox', 'iron(II) nitrate + sodium chloride', [['iron(II) nitrate', 3], ['sodium chloride', 3]], {none:1});
add('redox', 'bromine + iron(II) sulfate', [['bromine', 2], ['iron(II) sulfate', 4]], {want:['Fe|3', 'Br|-1'], gone:['Br2|0']});
add('redox', 'iodine + iron(II) sulfate', [['iodine', 2], ['iron(II) sulfate', 4]], {none:1});
add('redox', 'iron(III) chloride + potassium bromide', [['iron(III) chloride', 3], ['potassium bromide', 5]], {none:1});
add('redox', 'iron(III) chloride + tin(II) chloride', [['iron(III) chloride', 4], ['tin(II) chloride', 2]], {want:['Fe|2', 'Sn|4'], gone:['Fe|3']});
add('redox', 'iron(III) chloride + hydrogen sulfide', [['iron(III) chloride', 4], ['hydrogen sulfide', 2]], {want:['Fe|2'], gone:['Fe|3']});
add('redox', 'hydrogen peroxide + acidified iron(II) sulfate', [['hydrogen peroxide', 2], ['iron(II) sulfate', 4], ['sulfuric acid', 3]], {want:['Fe|3'], gone:['H2O2|0']});
add('redox', 'chlorine + sulfur dioxide', [['chlorine', 2], ['sulfur dioxide', 2]], {want:['Cl|-1'], gone:['Cl2|0']});
add('redox', 'acidified dichromate + sulfur dioxide', [['potassium dichromate', 1], ['sulfur dioxide', 3], ['sulfuric acid', 3]], {want:['Cr|3']});
add('redox', 'acidified dichromate + potassium iodide', [['potassium dichromate', 1], ['potassium iodide', 7], ['sulfuric acid', 8]], {want:['Cr|3', 'I2|0']});
add('redox', 'acidified permanganate + potassium iodide', [['potassium permanganate', 2], ['potassium iodide', 11], ['sulfuric acid', 9]], {want:['Mn|2', 'I2|0']});
add('redox', 'acidified permanganate + sodium sulfite', [['potassium permanganate', 2], ['sodium sulfite', 5], ['sulfuric acid', 4]], {want:['Mn|2'], gone:['MnO4|-1']});
add('redox', 'iodine + sodium sulfite', [['iodine', 2], ['sodium sulfite', 3]], {want:['I|-1'], gone:['I2|0']});
add('redox', 'silver nitrate + iron(II) sulfate, potassium chloride + iron(II)', [['potassium chloride', 4], ['iron(II) sulfate', 3]], {none:1});
/* ---- hydrogen sulfide, and sulfides in acid */
[['copper(II) sulfate','CuS'],['lead(II) nitrate','PbS'],['silver nitrate','Ag2S'],['cadmium nitrate','CdS']].forEach(([x, f])=>add('sulfide', 'hydrogen sulfide + '+x, [['hydrogen sulfide', 3], [x, 3]], {solid:[f]}));
add('sulfide', 'manganese(II) sulfide + hydrochloric acid', [['manganese(II) sulfide', 2], ['hydrochloric acid', 6]], {want:['H2S|0'], dissolves:1});
add('sulfide', 'mercury(II) sulfide + hydrochloric acid', [['mercury(II) sulfide', 2], ['hydrochloric acid', 6]], {none:1});
/* ---- a solid in acid: the salt of a weak acid dissolves, of a strong one does not */
[['calcium phosphate',1,1],['barium sulfite',2,1],['barium sulfate',2,0],['silver chloride',2,0],['lead(II) sulfate',2,0],['silver iodide',2,0]].forEach(([x, n, y])=>add('solid+acid', x+' + nitric acid', [[x, n], ['nitric acid', 8]], y ? {dissolves:1, s:120} : {none:1}));
/* ---- ligands against solids */
add('complex', 'silver iodide + excess ammonia', [['silver iodide', 2], ['ammonia', 10]], {none:1});
add('complex', 'copper(II) hydroxide + excess ammonia', [['copper(II) hydroxide', 2], ['ammonia', 14]], {ligand:['Cu', 'N', 2], dissolves:1, cx:NH});
add('complex', 'iron(III) hydroxide + excess ammonia', [['iron(III) hydroxide', 2], ['ammonia', 12]], {none:1});
add('complex', 'magnesium hydroxide + excess ammonia', [['magnesium hydroxide', 2], ['ammonia', 12]], {none:1});
add('amphoteric', 'lead(II) hydroxide + excess sodium hydroxide', [['lead(II) hydroxide', 2], ['sodium hydroxide', 12]], {dissolves:1, cx:AMPH});
add('amphoteric', 'chromium(III) hydroxide + excess sodium hydroxide', [['chromium(III) hydroxide', 2], ['sodium hydroxide', 12]], {dissolves:1, cx:AMPH});
add('amphoteric', 'nickel(II) hydroxide + excess sodium hydroxide', [['nickel(II) hydroxide', 2], ['sodium hydroxide', 10]], {none:1});
/* ---- oxidising acids */
add('oxidising acid', 'copper + concentrated nitric acid', [['copper', 2], ['nitric acid', 12]], {want:['Cu|2'], wet:8, any:['NO2|0', 'NO|0', 'N2O4|0']});
add('oxidising acid', 'silver + concentrated nitric acid', [['silver', 2], ['nitric acid', 8]], {want:['Ag|1'], wet:8, any:['NO2|0', 'NO|0', 'N2O4|0']});
add('oxidising acid', 'gold + concentrated nitric acid', [['gold', 2], ['nitric acid', 8]], {none:1, wet:8});
add('oxidising acid', 'copper + hot concentrated sulfuric acid', [['copper', 2], ['sulfuric acid', 10]], {want:['SO2|0'], K:560, wet:0});
add('oxidising acid', 'silver + hot concentrated sulfuric acid', [['silver', 2], ['sulfuric acid', 10]], {want:['SO2|0'], K:560, wet:0});
add('oxidising acid', 'gold + hot concentrated sulfuric acid', [['gold', 2], ['sulfuric acid', 10]], {none:1, K:560, wet:0});
add('oxidising acid', 'copper + cold dilute sulfuric acid', [['copper', 2], ['sulfuric acid', 4]], {none:1});
/* ---- metals and water */
[['lithium','Li|1',2],['sodium','Na|1',2],['potassium','K|1',2],['calcium','Ca|2',2],['barium','Ba|2',2]].forEach(([m, k])=>add('metal+water', m+' + water', [[m, 4]], {want:[k, 'H2|0', 'HO|-1'], K:298}));
['copper','silver','iron','zinc','lead'].forEach(m=>add('metal+water', m+' + cold water', [[m, 3]], {none:1, K:293}));
/* ---- elements together */
add('synthesis', 'sodium + chlorine', [['sodium', 4], ['chlorine', 2]], {s:180, wet:0, K:400, want:['Na|1', 'Cl|-1'], gone:['Na|0']});
add('synthesis', 'magnesium + oxygen', [['magnesium', 4], ['oxygen', 2]], {wet:0, K:900, spark:1, want:['Mg|2', 'O|-2'], gone:['Mg|0']});
add('synthesis', 'aluminium + chlorine', [['aluminium', 2], ['chlorine', 3]], {wet:0, K:600, gone:['Cl2|0'], ok:['Al2Cl6|0','AlCl3|0']});
add('synthesis', 'hydrogen + chlorine', [['hydrogen', 4], ['chlorine', 4]], {wet:0, K:500, spark:1, want:['HCl|0']});
add('synthesis', 'hydrogen + oxygen', [['hydrogen', 8], ['oxygen', 4]], {wet:0, K:400, spark:1, want:['H2O|0']});
add('synthesis', 'hydrogen + oxygen, cold', [['hydrogen', 8], ['oxygen', 4]], {wet:0, K:298, none:1});
add('synthesis', 'nitrogen + oxygen, cold', [['nitrogen', 6], ['oxygen', 6]], {wet:0, K:298, none:1});
add('synthesis', 'hydrogen chloride + ammonia gases', [['hydrochloric acid', 4], ['ammonia', 4]], {wet:0, K:298, want:['NH4|1', 'Cl|-1']});
add('synthesis', 'nitric oxide + oxygen', [['nitric oxide', 6], ['oxygen', 3]], {wet:0, K:298, any:['NO2|0', 'N2O4|0']});
/* ---- burning */
[['methane',2,4],['propane',1,5],['ethanol',2,6],['ethene',2,6],['hydrogen sulfide',2,4],['carbon monoxide',6,3]].forEach(([f, n, o])=>add('combustion', f+' + oxygen', [[f, n], ['oxygen', o+1]], {wet:0, K:450, spark:1, any:f === 'hydrogen sulfide' ? ['SO2|0', 'SO3|0'] : ['CO2|0']}));
/* ---- decomposition */
add('decomposition', 'copper(II) hydroxide, heated', [['copper(II) hydroxide', 3]], {K:365, solid:['CuO']});
add('decomposition', 'hydrogen peroxide with manganese dioxide', [['hydrogen peroxide', 6], ['manganese dioxide', 1]], {want:['O2|0']});
/* ---- organic */
add('organic', 'ethene + bromine', [['ethene', 3], ['bromine', 3]], {wet:0, K:298, want:['C2H4Br2|0']});
add('organic', 'cyclohexene + bromine', [['cyclohexene', 3], ['bromine', 3]], {wet:0, K:298, want:['C6H10Br2|0']});
add('organic', 'propene + hydrogen bromide', [['propene', 3], ['hydrogen bromide', 3]], {wet:0, K:330, want:['C3H7Br|0']});
add('organic', 'ethane + bromine, dark', [['ethane', 4], ['bromine', 4]], {wet:0, K:298, none:1});
add('organic', 'benzene + bromine, no catalyst', [['benzene', 3], ['bromine', 3]], {wet:0, K:298, none:1});
add('organic', 'acetic acid + ethanol, warm with sulfuric acid', [['acetic acid', 5], ['ethanol', 5], ['sulfuric acid', 1]], {wet:0, K:350, want:['C4H8O2|0', 'H2O|0']});
add('organic', 'acetic acid + ethanol, no catalyst', [['acetic acid', 5], ['ethanol', 5]], {wet:0, K:298, none:1});
add('organic', 'sucrose + warm dilute acid', [['sucrose', 2], ['hydrochloric acid', 3]], {wet:40, K:355, want:['C6H12O6|0'], gone:['C12H22O11|0']});
add('organic', 'maltose + warm dilute acid', [['maltose', 1], ['hydrochloric acid', 3]], {wet:40, K:355, want:['C6H12O6|0'], gone:['C12H22O11|0']});
add('organic', 'sucrose + hot water alone', [['sucrose', 2]], {wet:40, K:355, none:1});
add('organic', 'sucrose + cold dilute acid', [['sucrose', 1], ['hydrochloric acid', 3]], {wet:40, K:293, none:1});
add('organic', 'ethanol + acetic acid + acid', [['ethanol', 4], ['acetic acid', 4], ['sulfuric acid', 1]], {s:150, wet:0, K:350, want:['C4H8O2|0']});
add('organic', 'ethyl ethanoate + sodium hydroxide', [['ethyl ethanoate', 3], ['sodium hydroxide', 3]], {K:350, want:['C2H3O2|-1', 'C2H6O|0']});
add('organic', 'bromoethane + sodium hydroxide', [['bromoethane', 3], ['sodium hydroxide', 4]], {K:340, want:['C2H6O|0', 'Br|-1']});
add('organic', 'iodomethane + ammonia', [['iodomethane', 3], ['ammonia', 5]], {K:330, s:120, want:['I|-1'], gone:['CH3I|0']});
add('organic', '2-bromo-2-methylpropane + water', [['2-bromo-2-methylpropane', 3]], {K:330, want:['C4H10O|0', 'Br|-1'], ok:['C4H8|0']});
add('organic', 'chloromethylpropane check: bromoethane + sodium cyanide', [['bromoethane', 3], ['sodium cyanide', 4]], {K:340, want:['C3H5N|0', 'Br|-1']});
add('organic', 'ethanoyl chloride + water', [['ethanoyl chloride', 3]], {want:['C2H4O2|0'], gone:['C2H3ClO|0']});
add('organic', 'ethanoyl chloride + ammonia', [['ethanoyl chloride', 3], ['ammonia', 8]], {wet:0, want:['C2H5NO|0']});
add('organic', 'acetic anhydride + water', [['acetic anhydride', 3]], {K:340, want:['C2H4O2|0'], gone:['C4H6O3|0']});
add('organic', 'sodium + ethanol', [['sodium', 4], ['ethanol', 8]], {wet:0, want:['H2|0', 'C2H5O|-1']});
add('organic', 'ethanal + sodium cyanide + acid', [['ethanal', 3], ['hydrogen cyanide', 3], ['sodium cyanide', 1]], {want:['C3H5NO|0']});
add('organic', 'ethanamide + hydrochloric acid', [['ethanamide', 3], ['hydrochloric acid', 5]], {K:370, want:['C2H4O2|0', 'NH4|1']});
[['1-iodopropane','C3H8O|0','I'],['1-bromobutane','C4H10O|0','Br'],['bromomethane','CH4O|0','Br'],['2-bromopropane','C3H8O|0','Br']].forEach(([x, p, X])=>add('organic', x+' + sodium hydroxide', [[x, 3], ['sodium hydroxide', 5]], {K:345, want:[p, X+'|-1']}));
add('organic', 'bromobenzene + sodium hydroxide', [['bromobenzene', 2], ['sodium hydroxide', 5]], {K:345, none:1});
add('organic', 'chloroethene + sodium hydroxide', [['chloroethene', 2], ['sodium hydroxide', 5]], {K:345, none:1});
add('organic', 'ethylamine + iodomethane', [['iodomethane', 3], ['ethylamine', 4]], {K:330, want:['I|-1']});
add('organic', 'methyl ethanoate + sodium hydroxide', [['methyl ethanoate', 3], ['sodium hydroxide', 4]], {K:350, want:['C2H3O2|-1', 'CH4O|0']});
add('organic', 'methyl benzoate + sodium hydroxide', [['methyl benzoate', 2], ['sodium hydroxide', 4]], {K:350, want:['C7H5O2|-1', 'CH4O|0']});
add('organic', 'ethanamide + sodium hydroxide, hot', [['ethanamide', 3], ['sodium hydroxide', 5]], {K:370, want:['C2H3O2|-1', 'NH3|0']});
add('organic', 'propanone + cyanide', [['propanone', 3], ['hydrogen cyanide', 3], ['sodium cyanide', 1]], {s:120, want:['C4H7NO|0']});
add('organic', 'ethanol + sodium hydroxide', [['ethanol', 3], ['sodium hydroxide', 4]], {none:1, K:330});
add('acid+base', 'sodium cyanide + hydrochloric acid', [['sodium cyanide', 3], ['hydrochloric acid', 3]], {want:['CHN|0'], gone:['CN|-1']});
require('./more.js')(add);
module.exports = C;
