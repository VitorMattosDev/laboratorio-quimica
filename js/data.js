/* ============================================================================
   data.js — Base de dados química do Laboratório Virtual
   Fundamentado no "Manual de Química" (Série Manuais de Ciências).
   Eletronegatividades na escala de Pauling. Massas atômicas padrão (u).
   ============================================================================ */

/* Cada elemento: [Z, símbolo, nome(pt), massa, EN, grupo, período, categoria]
   Categorias: alcalino, alcterroso, transicao, pos-transicao, semimetal,
   ametal, halogenio, nobre, lantanideo, actinideo.
   grupo = null para lantanídeos/actinídeos (bloco f, posicionados à parte). */
const ELEMENTOS_RAW = [
  [1,"H","Hidrogênio",1.008,2.20,1,1,"ametal"],
  [2,"He","Hélio",4.0026,null,18,1,"nobre"],
  [3,"Li","Lítio",6.94,0.98,1,2,"alcalino"],
  [4,"Be","Berílio",9.0122,1.57,2,2,"alcterroso"],
  [5,"B","Boro",10.81,2.04,13,2,"semimetal"],
  [6,"C","Carbono",12.011,2.55,14,2,"ametal"],
  [7,"N","Nitrogênio",14.007,3.04,15,2,"ametal"],
  [8,"O","Oxigênio",15.999,3.44,16,2,"ametal"],
  [9,"F","Flúor",18.998,3.98,17,2,"halogenio"],
  [10,"Ne","Neônio",20.180,null,18,2,"nobre"],
  [11,"Na","Sódio",22.990,0.93,1,3,"alcalino"],
  [12,"Mg","Magnésio",24.305,1.31,2,3,"alcterroso"],
  [13,"Al","Alumínio",26.982,1.61,13,3,"pos-transicao"],
  [14,"Si","Silício",28.085,1.90,14,3,"semimetal"],
  [15,"P","Fósforo",30.974,2.19,15,3,"ametal"],
  [16,"S","Enxofre",32.06,2.58,16,3,"ametal"],
  [17,"Cl","Cloro",35.45,3.16,17,3,"halogenio"],
  [18,"Ar","Argônio",39.948,null,18,3,"nobre"],
  [19,"K","Potássio",39.098,0.82,1,4,"alcalino"],
  [20,"Ca","Cálcio",40.078,1.00,2,4,"alcterroso"],
  [21,"Sc","Escândio",44.956,1.36,3,4,"transicao"],
  [22,"Ti","Titânio",47.867,1.54,4,4,"transicao"],
  [23,"V","Vanádio",50.942,1.63,5,4,"transicao"],
  [24,"Cr","Cromo",51.996,1.66,6,4,"transicao"],
  [25,"Mn","Manganês",54.938,1.55,7,4,"transicao"],
  [26,"Fe","Ferro",55.845,1.83,8,4,"transicao"],
  [27,"Co","Cobalto",58.933,1.88,9,4,"transicao"],
  [28,"Ni","Níquel",58.693,1.91,10,4,"transicao"],
  [29,"Cu","Cobre",63.546,1.90,11,4,"transicao"],
  [30,"Zn","Zinco",65.38,1.65,12,4,"transicao"],
  [31,"Ga","Gálio",69.723,1.81,13,4,"pos-transicao"],
  [32,"Ge","Germânio",72.630,2.01,14,4,"semimetal"],
  [33,"As","Arsênio",74.922,2.18,15,4,"semimetal"],
  [34,"Se","Selênio",78.971,2.55,16,4,"ametal"],
  [35,"Br","Bromo",79.904,2.96,17,4,"halogenio"],
  [36,"Kr","Criptônio",83.798,3.00,18,4,"nobre"],
  [37,"Rb","Rubídio",85.468,0.82,1,5,"alcalino"],
  [38,"Sr","Estrôncio",87.62,0.95,2,5,"alcterroso"],
  [39,"Y","Ítrio",88.906,1.22,3,5,"transicao"],
  [40,"Zr","Zircônio",91.224,1.33,4,5,"transicao"],
  [41,"Nb","Nióbio",92.906,1.60,5,5,"transicao"],
  [42,"Mo","Molibdênio",95.95,2.16,6,5,"transicao"],
  [43,"Tc","Tecnécio",98,1.90,7,5,"transicao"],
  [44,"Ru","Rutênio",101.07,2.20,8,5,"transicao"],
  [45,"Rh","Ródio",102.91,2.28,9,5,"transicao"],
  [46,"Pd","Paládio",106.42,2.20,10,5,"transicao"],
  [47,"Ag","Prata",107.87,1.93,11,5,"transicao"],
  [48,"Cd","Cádmio",112.41,1.69,12,5,"transicao"],
  [49,"In","Índio",114.82,1.78,13,5,"pos-transicao"],
  [50,"Sn","Estanho",118.71,1.96,14,5,"pos-transicao"],
  [51,"Sb","Antimônio",121.76,2.05,15,5,"semimetal"],
  [52,"Te","Telúrio",127.60,2.10,16,5,"semimetal"],
  [53,"I","Iodo",126.90,2.66,17,5,"halogenio"],
  [54,"Xe","Xenônio",131.29,2.60,18,5,"nobre"],
  [55,"Cs","Césio",132.91,0.79,1,6,"alcalino"],
  [56,"Ba","Bário",137.33,0.89,2,6,"alcterroso"],
  [57,"La","Lantânio",138.91,1.10,null,6,"lantanideo"],
  [58,"Ce","Cério",140.12,1.12,null,6,"lantanideo"],
  [59,"Pr","Praseodímio",140.91,1.13,null,6,"lantanideo"],
  [60,"Nd","Neodímio",144.24,1.14,null,6,"lantanideo"],
  [61,"Pm","Promécio",145,null,null,6,"lantanideo"],
  [62,"Sm","Samário",150.36,1.17,null,6,"lantanideo"],
  [63,"Eu","Európio",151.96,null,null,6,"lantanideo"],
  [64,"Gd","Gadolínio",157.25,1.20,null,6,"lantanideo"],
  [65,"Tb","Térbio",158.93,null,null,6,"lantanideo"],
  [66,"Dy","Disprósio",162.50,1.22,null,6,"lantanideo"],
  [67,"Ho","Hólmio",164.93,1.23,null,6,"lantanideo"],
  [68,"Er","Érbio",167.26,1.24,null,6,"lantanideo"],
  [69,"Tm","Túlio",168.93,1.25,null,6,"lantanideo"],
  [70,"Yb","Itérbio",173.05,null,null,6,"lantanideo"],
  [71,"Lu","Lutécio",174.97,1.27,3,6,"lantanideo"],
  [72,"Hf","Háfnio",178.49,1.30,4,6,"transicao"],
  [73,"Ta","Tântalo",180.95,1.50,5,6,"transicao"],
  [74,"W","Tungstênio",183.84,2.36,6,6,"transicao"],
  [75,"Re","Rênio",186.21,1.90,7,6,"transicao"],
  [76,"Os","Ósmio",190.23,2.20,8,6,"transicao"],
  [77,"Ir","Irídio",192.22,2.20,9,6,"transicao"],
  [78,"Pt","Platina",195.08,2.28,10,6,"transicao"],
  [79,"Au","Ouro",196.97,2.54,11,6,"transicao"],
  [80,"Hg","Mercúrio",200.59,2.00,12,6,"transicao"],
  [81,"Tl","Tálio",204.38,1.62,13,6,"pos-transicao"],
  [82,"Pb","Chumbo",207.2,2.33,14,6,"pos-transicao"],
  [83,"Bi","Bismuto",208.98,2.02,15,6,"pos-transicao"],
  [84,"Po","Polônio",209,2.00,16,6,"pos-transicao"],
  [85,"At","Astato",210,2.20,17,6,"halogenio"],
  [86,"Rn","Radônio",222,null,18,6,"nobre"],
  [87,"Fr","Frâncio",223,0.70,1,7,"alcalino"],
  [88,"Ra","Rádio",226,0.90,2,7,"alcterroso"],
  [89,"Ac","Actínio",227,1.10,null,7,"actinideo"],
  [90,"Th","Tório",232.04,1.30,null,7,"actinideo"],
  [91,"Pa","Protactínio",231.04,1.50,null,7,"actinideo"],
  [92,"U","Urânio",238.03,1.38,null,7,"actinideo"],
  [93,"Np","Netúnio",237,1.36,null,7,"actinideo"],
  [94,"Pu","Plutônio",244,1.28,null,7,"actinideo"],
  [95,"Am","Amerício",243,1.13,null,7,"actinideo"],
  [96,"Cm","Cúrio",247,1.28,null,7,"actinideo"],
  [97,"Bk","Berquélio",247,1.30,null,7,"actinideo"],
  [98,"Cf","Califórnio",251,1.30,null,7,"actinideo"],
  [99,"Es","Einstênio",252,1.30,null,7,"actinideo"],
  [100,"Fm","Férmio",257,1.30,null,7,"actinideo"],
  [101,"Md","Mendelévio",258,1.30,null,7,"actinideo"],
  [102,"No","Nobélio",259,1.30,null,7,"actinideo"],
  [103,"Lr","Laurêncio",266,null,3,7,"actinideo"],
  [104,"Rf","Rutherfórdio",267,null,4,7,"transicao"],
  [105,"Db","Dúbnio",268,null,5,7,"transicao"],
  [106,"Sg","Seabórgio",269,null,6,7,"transicao"],
  [107,"Bh","Bóhrio",270,null,7,7,"transicao"],
  [108,"Hs","Hássio",269,null,8,7,"transicao"],
  [109,"Mt","Meitnério",278,null,9,7,"transicao"],
  [110,"Ds","Darmstácio",281,null,10,7,"transicao"],
  [111,"Rg","Roentgênio",282,null,11,7,"transicao"],
  [112,"Cn","Copernício",285,null,12,7,"pos-transicao"],
  [113,"Nh","Nihônio",286,null,13,7,"pos-transicao"],
  [114,"Fl","Fleróvio",289,null,14,7,"pos-transicao"],
  [115,"Mc","Moscóvio",290,null,15,7,"pos-transicao"],
  [116,"Lv","Livermório",293,null,16,7,"pos-transicao"],
  [117,"Ts","Tennesso",294,null,17,7,"halogenio"],
  [118,"Og","Oganessônio",294,null,18,7,"nobre"]
];

const CATEGORIA_LABEL = {
  "alcalino": "Metal alcalino",
  "alcterroso": "Metal alcalinoterroso",
  "transicao": "Metal de transição",
  "pos-transicao": "Metal de pós-transição",
  "semimetal": "Semimetal (metaloide)",
  "ametal": "Ametal (não metal)",
  "halogenio": "Halogênio",
  "nobre": "Gás nobre",
  "lantanideo": "Lantanídeo",
  "actinideo": "Actinídeo"
};

/* --- Configuração eletrônica via ordem de Madelung (Aufbau) ---------------- */
const ORDEM_AUFBAU = [
  ["1s",2],["2s",2],["2p",6],["3s",2],["3p",6],["4s",2],["3d",10],
  ["4p",6],["5s",2],["4d",10],["5p",6],["6s",2],["4f",14],["5d",10],
  ["6p",6],["7s",2],["5f",14],["6d",10],["7p",6]
];

/* Gases nobres para notação abreviada [X] */
const NOBRES = { 2:"He", 10:"Ne", 18:"Ar", 36:"Kr", 54:"Xe", 86:"Rn" };

/* Exceções conhecidas (preenchimento irregular) — configuração de valência final */
const CONFIG_EXCECOES = {
  24: "[Ar] 3d⁵ 4s¹",   // Cr
  29: "[Ar] 3d¹⁰ 4s¹",  // Cu
  41: "[Kr] 4d⁴ 5s¹",   // Nb
  42: "[Kr] 4d⁵ 5s¹",   // Mo
  44: "[Kr] 4d⁷ 5s¹",   // Ru
  45: "[Kr] 4d⁸ 5s¹",   // Rh
  46: "[Kr] 4d¹⁰",      // Pd
  47: "[Kr] 4d¹⁰ 5s¹",  // Ag
  78: "[Xe] 4f¹⁴ 5d⁹ 6s¹", // Pt
  79: "[Xe] 4f¹⁴ 5d¹⁰ 6s¹" // Au
};

const SUP = { "0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹" };
function sup(n){ return String(n).split("").map(d => SUP[d] || d).join(""); }

function configEletronica(Z) {
  if (CONFIG_EXCECOES[Z]) return CONFIG_EXCECOES[Z];
  let restante = Z;
  const orbitais = [];
  for (const [orb, cap] of ORDEM_AUFBAU) {
    if (restante <= 0) break;
    const e = Math.min(cap, restante);
    orbitais.push([orb, e]);
    restante -= e;
  }
  // Abreviar com gás nobre anterior
  let coreZ = 0, coreSym = null;
  for (const g of [86,54,36,18,10,2]) {
    if (Z > g) { coreZ = g; coreSym = NOBRES[g]; break; }
  }
  const partes = [];
  if (coreSym) partes.push(`[${coreSym}]`);
  let acumulado = 0;
  for (const [orb, e] of orbitais) {
    acumulado += e;
    if (acumulado <= coreZ) continue;
    partes.push(orb + sup(e));
  }
  return partes.join(" ");
}

/* Elétrons de valência (camada de maior número quântico principal n, s+p;
   para metais de transição inclui o (n-1)d parcial — aproximação didática). */
function eletronsValencia(Z) {
  let restante = Z;
  const camadas = {}; // n -> elétrons em s e p
  let nMax = 0;
  const ordem = [];
  for (const [orb, cap] of ORDEM_AUFBAU) {
    if (restante <= 0) break;
    const e = Math.min(cap, restante);
    const n = parseInt(orb[0], 10);
    const tipo = orb[1];
    ordem.push([n, tipo, e]);
    if (tipo === "s" || tipo === "p") nMax = Math.max(nMax, n);
    restante -= e;
  }
  let val = 0;
  for (const [n, tipo, e] of ordem) {
    if ((tipo === "s" || tipo === "p") && n === nMax) val += e;
  }
  return val;
}

/* --- Tendências periódicas (texto didático, Manual Vol. II) --- */
const PROP_PERIODICAS = {
  raio: "Cresce para baixo (mais camadas) e para a esquerda (menor carga nuclear efetiva).",
  ei: "Energia de ionização cresce para cima e para a direita.",
  en: "Eletronegatividade cresce para cima e para a direita (máximo no F)."
};

/* --- Monta o array final de elementos --- */
const ELEMENTOS = ELEMENTOS_RAW.map(r => {
  const [numero, simbolo, nome, massa, en, grupo, periodo, categoria] = r;
  return {
    numero, simbolo, nome, massa, en, grupo, periodo, categoria,
    categoriaLabel: CATEGORIA_LABEL[categoria],
    config: configEletronica(numero),
    valencia: eletronsValencia(numero),
    metal: !["ametal","halogenio","nobre","semimetal"].includes(categoria)
  };
});

const POR_SIMBOLO = {};
const POR_Z = {};
ELEMENTOS.forEach(e => { POR_SIMBOLO[e.simbolo] = e; POR_Z[e.numero] = e; });
function elemento(sym){ return POR_SIMBOLO[sym]; }
function elementoPorZ(z){ return POR_Z[z] || null; }

/* Valência de ligação típica (nº de ligações covalentes usuais) — construtor */
const VALENCIA_LIGACAO = {
  "H":1, "C":4, "N":3, "O":2, "F":1, "Cl":1, "Br":1, "I":1,
  "S":2, "P":3, "B":3, "Si":4
};

/* ============================================================================
   Dados químicos — fundamentados no Manual (Vol. III e IV)
   ============================================================================ */

/* Fila de reatividade dos metais (Manual Vol. IV, def-fila-reatividade)
   Do MAIS reativo ao MENOS reativo. H incluído como referência. */
const FILA_REATIVIDADE = ["K","Ca","Na","Mg","Al","Zn","Fe","Pb","H","Cu","Ag","Au"];

/* Critério de classificação da ligação por ΔEN (Manual Vol. III):
   ΔEN = 0           → covalente apolar
   0 < ΔEN < 1,7     → covalente polar
   ΔEN ≥ 1,7         → iônica (limiar didático usual) */
const LIMIAR_IONICA = 1.7;

/* Geometrias VSEPR (Manual Vol. III, cap. 4) — domínios / pares isolados */
const VSEPR = {
  "2-0": { geom: "Linear", angulo: "180°", eletronica: "Linear" },
  "3-0": { geom: "Trigonal plana", angulo: "120°", eletronica: "Trigonal plana" },
  "3-1": { geom: "Angular", angulo: "≈119°", eletronica: "Trigonal plana" },
  "4-0": { geom: "Tetraédrica", angulo: "109,5°", eletronica: "Tetraédrica" },
  "4-1": { geom: "Piramidal", angulo: "≈107°", eletronica: "Tetraédrica" },
  "4-2": { geom: "Angular", angulo: "≈104,5°", eletronica: "Tetraédrica" },
  "5-0": { geom: "Bipirâmide trigonal", angulo: "120°/90°", eletronica: "Bipirâmide trigonal" },
  "6-0": { geom: "Octaédrica", angulo: "90°", eletronica: "Octaédrica" }
};

/* Biblioteca de moléculas (Manual Vol. III). geomKey = "domínios-paresIsolados".
   forcas: força intermolecular predominante. */
const MOLECULAS = [
  { formula:"H2",  nome:"Gás hidrogênio", central:"H", ligantes:["H"], geomKey:"2-0",
    polar:false, forca:"dispersao", peb:-253,
    nota:"Átomos iguais → ligação apolar; molécula apolar." },
  { formula:"O2",  nome:"Gás oxigênio", central:"O", ligantes:["O"], geomKey:"2-0",
    polar:false, forca:"dispersao", peb:-183,
    nota:"Ligação dupla entre átomos iguais → apolar." },
  { formula:"N2",  nome:"Gás nitrogênio", central:"N", ligantes:["N"], geomKey:"2-0",
    polar:false, forca:"dispersao", peb:-196,
    nota:"Tripla ligação N≡N, apolar." },
  { formula:"Cl2", nome:"Gás cloro", central:"Cl", ligantes:["Cl"], geomKey:"2-0",
    polar:false, forca:"dispersao", peb:-34,
    nota:"Halogênio diatômico apolar." },
  { formula:"HCl", nome:"Cloreto de hidrogênio", central:"Cl", ligantes:["H"], geomKey:"2-0",
    polar:true, forca:"dipolo", peb:-85,
    nota:"Ligação polar H–Cl; molécula polar (dipolo-dipolo)." },
  { formula:"H2O", nome:"Água", central:"O", ligantes:["H","H"], geomKey:"4-2",
    polar:true, forca:"hidrogenio", peb:100,
    nota:"Angular (2 pares isolados no O); H ligado a O → ligação de hidrogênio." },
  { formula:"CO2", nome:"Gás carbônico", central:"C", ligantes:["O","O"], geomKey:"2-0",
    polar:false, forca:"dispersao", peb:-78,
    nota:"Linear: os dipolos C=O se cancelam → apolar (Manual exm-co2-h2o)." },
  { formula:"NH3", nome:"Amônia", central:"N", ligantes:["H","H","H"], geomKey:"4-1",
    polar:true, forca:"hidrogenio", peb:-33,
    nota:"Piramidal (1 par isolado no N); faz ligação de hidrogênio." },
  { formula:"CH4", nome:"Metano", central:"C", ligantes:["H","H","H","H"], geomKey:"4-0",
    polar:false, forca:"dispersao", peb:-161,
    nota:"Tetraédrica simétrica → apolar; só dispersão de London." },
  { formula:"BF3", nome:"Trifluoreto de boro", central:"B", ligantes:["F","F","F"], geomKey:"3-0",
    polar:false, forca:"dispersao", peb:-100,
    nota:"Trigonal plana: 3 dipolos a 120° se cancelam → apolar." },
  { formula:"SO2", nome:"Dióxido de enxofre", central:"S", ligantes:["O","O"], geomKey:"3-1",
    polar:true, forca:"dipolo", peb:-10,
    nota:"Angular (par isolado no S) → polar." },
  { formula:"CCl4", nome:"Tetracloreto de carbono", central:"C", ligantes:["Cl","Cl","Cl","Cl"], geomKey:"4-0",
    polar:false, forca:"dispersao", peb:77,
    nota:"Tetraédrica simétrica, ligantes idênticos → apolar." },
  { formula:"CHCl3", nome:"Clorofórmio", central:"C", ligantes:["H","Cl","Cl","Cl"], geomKey:"4-0",
    polar:true, forca:"dipolo", peb:61,
    nota:"Simetria quebrada (1 H entre 3 Cl) → polar." },
  { formula:"H2S", nome:"Sulfeto de hidrogênio", central:"S", ligantes:["H","H"], geomKey:"4-2",
    polar:true, forca:"dipolo", peb:-60,
    nota:"Angular; S pouco eletronegativo → sem ligação de H, só dipolo-dipolo." }
];

const FORCA_LABEL = {
  "dispersao": "Dispersão de London",
  "dipolo": "Dipolo-dipolo (+ dispersão)",
  "hidrogenio": "Ligação de hidrogênio (+ dipolo-dipolo + dispersão)"
};
const FORCA_FORCA = { "dispersao":1, "dipolo":2, "hidrogenio":3 };

/* Regras de solubilidade simplificadas (Manual Vol. IV) para prever precipitados.
   Retorna true se o composto (cátion+ânion) é SOLÚVEL em água. */
const SOLUVEIS_SEMPRE_CATION = ["Na","K","Li","NH4","Rb","Cs"]; // grupo 1 + amônio
function solubilidade(cation, anion) {
  if (SOLUVEIS_SEMPRE_CATION.includes(cation)) return true;
  if (anion === "NO3" || anion === "CH3COO" || anion === "ClO4") return true; // nitratos, acetatos
  if (anion === "Cl" || anion === "Br" || anion === "I") {
    return !["Ag","Pb","Hg"].includes(cation); // haletos: exceto Ag, Pb, Hg
  }
  if (anion === "SO4") {
    return !["Ba","Pb","Ca","Sr"].includes(cation); // sulfatos: exceto Ba, Pb, Ca, Sr
  }
  if (anion === "OH") {
    return ["Na","K","Li","Ba","Sr","NH4"].includes(cation); // hidróxidos
  }
  if (["CO3","PO4","S","SO3","CrO4"].includes(anion)) {
    return SOLUVEIS_SEMPRE_CATION.includes(cation); // carbonatos, fosfatos, sulfetos: em geral insolúveis
  }
  return true;
}

/* Cargas iônicas usuais para cátions e ânions comuns (para montar fórmulas) */
const CARGA_CATION = {
  "H":1,"Li":1,"Na":1,"K":1,"Rb":1,"Cs":1,"Ag":1,"NH4":1,
  "Mg":2,"Ca":2,"Sr":2,"Ba":2,"Zn":2,"Fe":2,"Cu":2,"Pb":2,"Hg":2,"Ni":2,"Mn":2,
  "Al":3
};
const CARGA_ANION = {
  "F":-1,"Cl":-1,"Br":-1,"I":-1,"OH":-1,"NO3":-1,"CH3COO":-1,"ClO4":-1,
  "O":-2,"S":-2,"SO4":-2,"CO3":-2,"SO3":-2,"CrO4":-2,
  "PO4":-3,"N":-3
};

/* ============================================================================
   Eletroquímica — potenciais-padrão de redução E° (V), frente ao EPH = 0 V.
   Manual Vol. IX (def-potencial-padrao). Do mais redutor ao mais oxidante.
   n = elétrons da semirreação. F = constante de Faraday.
   ============================================================================ */
const FARADAY = 96485; // C/mol
const POTENCIAIS = [
  { id:"Li", ox:"Li+",  red:"Li", n:1, E:-3.04, semi:"Li⁺ + e⁻ ⇌ Li" },
  { id:"K",  ox:"K+",   red:"K",  n:1, E:-2.93, semi:"K⁺ + e⁻ ⇌ K" },
  { id:"Ca", ox:"Ca²+", red:"Ca", n:2, E:-2.87, semi:"Ca²⁺ + 2e⁻ ⇌ Ca" },
  { id:"Na", ox:"Na+",  red:"Na", n:1, E:-2.71, semi:"Na⁺ + e⁻ ⇌ Na" },
  { id:"Mg", ox:"Mg²+", red:"Mg", n:2, E:-2.37, semi:"Mg²⁺ + 2e⁻ ⇌ Mg" },
  { id:"Al", ox:"Al³+", red:"Al", n:3, E:-1.66, semi:"Al³⁺ + 3e⁻ ⇌ Al" },
  { id:"Zn", ox:"Zn²+", red:"Zn", n:2, E:-0.76, semi:"Zn²⁺ + 2e⁻ ⇌ Zn" },
  { id:"Fe", ox:"Fe²+", red:"Fe", n:2, E:-0.44, semi:"Fe²⁺ + 2e⁻ ⇌ Fe" },
  { id:"Ni", ox:"Ni²+", red:"Ni", n:2, E:-0.25, semi:"Ni²⁺ + 2e⁻ ⇌ Ni" },
  { id:"Pb", ox:"Pb²+", red:"Pb", n:2, E:-0.13, semi:"Pb²⁺ + 2e⁻ ⇌ Pb" },
  { id:"H",  ox:"H+",   red:"H2", n:2, E: 0.00, semi:"2H⁺ + 2e⁻ ⇌ H₂ (EPH)" },
  { id:"Cu", ox:"Cu²+", red:"Cu", n:2, E:+0.34, semi:"Cu²⁺ + 2e⁻ ⇌ Cu" },
  { id:"Ag", ox:"Ag+",  red:"Ag", n:1, E:+0.80, semi:"Ag⁺ + e⁻ ⇌ Ag" },
  { id:"Hg", ox:"Hg²+", red:"Hg", n:2, E:+0.85, semi:"Hg²⁺ + 2e⁻ ⇌ Hg" },
  { id:"Au", ox:"Au³+", red:"Au", n:3, E:+1.50, semi:"Au³⁺ + 3e⁻ ⇌ Au" },
  { id:"Cl", ox:"Cl2",  red:"Cl-",n:2, E:+1.36, semi:"Cl₂ + 2e⁻ ⇌ 2Cl⁻" },
  { id:"F",  ox:"F2",   red:"F-", n:2, E:+2.87, semi:"F₂ + 2e⁻ ⇌ 2F⁻" }
];

/* ============================================================================
   Química Orgânica — funções (Manual Vol. X). grupo = grupo funcional.
   ============================================================================ */
const FUNCOES_ORGANICAS = [
  { nome:"Hidrocarboneto", grupo:"só C e H", sufixo:"-o (-ano/-eno/-ino)", cor:"#475569",
    exemplo:"Metano", formula:"CH4", regra:"Apenas carbono e hidrogênio." },
  { nome:"Álcool", grupo:"-OH em carbono saturado", sufixo:"-ol", cor:"#1d4ed8",
    exemplo:"Etanol", formula:"C2H6O", estrutura:"CH3CH2-OH", regra:"Hidroxila (-OH) ligada a carbono saturado." },
  { nome:"Fenol", grupo:"-OH em anel aromático", sufixo:"—", cor:"#6d28d9",
    exemplo:"Fenol", formula:"C6H6O", estrutura:"C6H5-OH", regra:"Hidroxila (-OH) ligada diretamente ao anel benzênico." },
  { nome:"Éter", grupo:"C-O-C", sufixo:"-oxi-", cor:"#0f766e",
    exemplo:"Éter dimetílico", formula:"C2H6O", estrutura:"CH3-O-CH3", regra:"Oxigênio entre dois carbonos." },
  { nome:"Aldeído", grupo:"-CHO (carbonila na ponta)", sufixo:"-al", cor:"#b45309",
    exemplo:"Etanal", formula:"C2H4O", estrutura:"CH3-CHO", regra:"Carbonila (C=O) na extremidade, ligada a um H." },
  { nome:"Cetona", grupo:"C-CO-C (carbonila no meio)", sufixo:"-ona", cor:"#c2410c",
    exemplo:"Propanona", formula:"C3H6O", estrutura:"CH3-CO-CH3", regra:"Carbonila (C=O) entre dois carbonos." },
  { nome:"Ácido carboxílico", grupo:"-COOH", sufixo:"-oico", cor:"#9d174d",
    exemplo:"Ácido etanoico", formula:"C2H4O2", estrutura:"CH3-COOH", regra:"Carboxila (-COOH): carbonila + hidroxila no mesmo C." },
  { nome:"Éster", grupo:"-COO-C", sufixo:"-oato de -ila", cor:"#155e63",
    exemplo:"Etanoato de etila", formula:"C4H8O2", estrutura:"CH3-COO-C2H5", regra:"Carbonila ligada a -O-C (deriva de ácido + álcool)." },
  { nome:"Amina", grupo:"-NH2 / -NH- / -N<", sufixo:"-amina", cor:"#0e7490",
    exemplo:"Metilamina", formula:"CH5N", estrutura:"CH3-NH2", regra:"Nitrogênio ligado a carbono(s), derivado da amônia." },
  { nome:"Amida", grupo:"-CO-NH2", sufixo:"-amida", cor:"#3f6212",
    exemplo:"Etanamida", formula:"C2H5NO", estrutura:"CH3-CO-NH2", regra:"Carbonila ligada a nitrogênio." }
];

/* Dados de Lewis para o visualizador (Manual Vol. III).
   bondOrders: ordem de cada ligação central-ligante (paralelo a ligantes).
   Pares isolados do central vêm do geomKey ("dom-iso"). Pares isolados dos
   terminais: 0 para H; senão 4 - ordem da ligação (octeto). */
const LEWIS_EXTRA = {
  "O2":  { bondOrders:[2] },
  "N2":  { bondOrders:[3] },
  "CO2": { bondOrders:[2,2] },
  "SO2": { bondOrders:[2,1], ressonancia:true }
};
