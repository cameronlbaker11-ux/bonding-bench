/* the heat shown beside a balanced equation, against data-book values. Run: node tests/heat.js */
const a = new Function(require('./harness.js')+`;return {mixHeat,hfTable,hfOf,benchFormula,qAtoms,PPT,HF_IONS};`)(); let bad = 0;
const row = s => { const m = s.match(/^(\d*)\s*([A-Za-z0-9()]+?)(?:\^(-?\d))?(?:@(.*))?$/), q = +(m[3] || 0); return [{k:a.benchFormula(a.qAtoms(m[2]))+'|'+q, L:{f:m[2], n:m[4] || ''}}, +(m[1] || 1)]; };
const side = s => s.split(' + ').map(row);
/* equation, is there water, kJ expected (null: must stay quiet) */
const T = [['H3O^1 + HO^-1 = 2 H2O', 1, -57.1], ['HCl + HO^-1 = Cl^-1 + H2O', 1, -57.1], ['HCl + H2O = H3O^1 + Cl^-1', 1, -74.9], ['H2SO4 + 2 HO^-1 = SO4^-2 + 2 H2O', 1, -114.2], ['2 Na + 2 H2O = 2 Na^1 + 2 HO^-1 + H2', 1, -366],
  ['Mg + 2 H3O^1 = Mg^2 + H2 + 2 H2O', 1, -466.9], ['Zn + Cu^2 = Zn^2 + Cu', 1, -218.7], ['Ag^1 + Cl^-1 = AgCl', 1, -65.4], ['CaCO3 + 2 H3O^1 = Ca^2 + CO2 + 3 H2O', 1, -14.5], ['NH4^1 + HO^-1 = NH3 + H2O', 1, -4.9],
  ['NH3 + HCl = NH4^1 + Cl^-1', 0, -176.2], ['2 Na + Cl2 = 2 Na^1 + 2 Cl^-1', 0, -822.4], ['2 Mg + O2 = 2 Mg^2 + 2 O^-2', 0, -1203.2], ['2 H2 + O2 = 2 H2O', 1, -571.6], ['CH4 + 2 O2 = CO2 + 2 H2O', 1, -890.5], ['C2H4 + HBr = C2H5Br', 0, -106.2],
  ['C2H4 + Br2 = C2H4Br2@1,2-dibromoethane', 0, -131.6], ['Cu(OH)2 = CuO + H2O', 1, 6.7], ['C2H4O2@acetic acid + C2H6O@ethanol = C4H8O2@ethyl acetate + H2O', 1, -1.7], ['HCO3^-1 + H3O^1 = CO2 + 2 H2O', 1, 12.7], ['N2 + O2 = 2 NO', 0, 182.6], ['C2H4O2@methyl formate + H2O = H3O^1', 1, null], ['Xe + F2 = XeF2', 0, null]];
for(const [e, wet, want] of T){ const [l, r] = e.split(' = '), H = a.mixHeat(side(l), side(r), !!wet); if(want == null ? H != null : H == null || Math.abs(H - want) > 1.6){ console.log('wrong', e, H, 'expected', want); bad++; } }
/* the solids against the bench's own heats of precipitation */
const ion = {}; a.HF_IONS.split(';').forEach(x=>{ const [f, q] = x.split(' '); ion[f+'|'+q] = 1; });
for(const p of Object.values(a.PPT)){ if(p.dH == null) continue; const [c, an] = p.k.split('|'), H = a.hfOf(a.benchFormula(a.qAtoms(p.plain))+'|0', '', false), hc = a.hfOf(c.replace(/\d/g, '')+'|'+p.z, '', true), ha = a.hfOf(a.benchFormula(a.qAtoms(an))+'|'+p.aq, '', true); if(H == null || hc == null || ha == null) continue; const d = H - p.x*hc - p.y*ha; if(Math.abs(d - p.dH) > 3){ console.log('solid', p.plain, d.toFixed(1), 'bench says', p.dH); bad++; } }
console.log(bad ? bad+' wrong' : 'heat ok: '+T.length+' equations'); process.exit(bad ? 1 : 0);
