/* ============================================================================
   quimica.js — Motor químico: parser de fórmulas, balanceador, classificador
   e previsor de reações. Fundamentado no Manual de Química (Vol. III e IV).
   ============================================================================ */

/* --- Parser de fórmulas: "Ca(OH)2" -> {Ca:1, O:2, H:2} --------------------- */
function parseFormula(formula) {
  let i = 0;
  const s = formula.replace(/\s+/g, "");

  function parseGrupo() {
    const contagem = {};
    while (i < s.length) {
      const c = s[i];
      if (c === "(" || c === "[") {
        i++;
        const interno = parseGrupo();
        if (s[i] === ")" || s[i] === "]") i++;
        const mult = lerNumero();
        for (const el in interno) contagem[el] = (contagem[el] || 0) + interno[el] * mult;
      } else if (c === ")" || c === "]") {
        break;
      } else if (/[A-Z]/.test(c)) {
        let el = c; i++;
        while (i < s.length && /[a-z]/.test(s[i])) { el += s[i]; i++; }
        const n = lerNumero();
        contagem[el] = (contagem[el] || 0) + n;
      } else {
        i++; // ignora caracteres soltos
      }
    }
    return contagem;
  }
  function lerNumero() {
    let num = "";
    while (i < s.length && /[0-9]/.test(s[i])) { num += s[i]; i++; }
    return num === "" ? 1 : parseInt(num, 10);
  }
  return parseGrupo();
}

/* Massa molar de uma fórmula */
function massaMolar(formula) {
  const c = parseFormula(formula);
  let m = 0;
  for (const el in c) {
    const e = elemento(el);
    if (!e) return null;
    m += e.massa * c[el];
  }
  return m;
}

/* --- Frações racionais para o balanceamento exato ------------------------- */
function mdc(a, b){ a=Math.abs(a); b=Math.abs(b); while(b){ [a,b]=[b,a%b]; } return a||1; }
function mmc(a, b){ return Math.abs(a*b)/mdc(a,b); }
class Frac {
  constructor(n, d=1){ if(d<0){n=-n;d=-d;} const g=mdc(n,d)||1; this.n=n/g; this.d=d/g; }
  add(o){ return new Frac(this.n*o.d + o.n*this.d, this.d*o.d); }
  sub(o){ return new Frac(this.n*o.d - o.n*this.d, this.d*o.d); }
  mul(o){ return new Frac(this.n*o.n, this.d*o.d); }
  div(o){ return new Frac(this.n*o.d, this.d*o.n); }
  isZero(){ return this.n === 0; }
}

/* --- Balanceamento por núcleo da matriz (Gauss racional) -------------------
   Recebe { reagentes:[f...], produtos:[f...] }.
   Retorna { coef:[...], ok:true } ou { ok:false, motivo }. */
function balancear(reagentes, produtos) {
  const especies = [...reagentes, ...produtos];
  const composicoes = especies.map(parseFormula);

  // Conjunto de elementos
  const elementos = new Set();
  composicoes.forEach(c => Object.keys(c).forEach(e => elementos.add(e)));
  const listaEl = [...elementos];

  // Matriz: cada linha = elemento; coluna = espécie. Produtos negativos.
  const A = listaEl.map(el =>
    composicoes.map((c, j) => {
      const v = c[el] || 0;
      return new Frac(j < reagentes.length ? v : -v);
    })
  );

  const nCols = especies.length;
  // Eliminação de Gauss
  let linha = 0;
  const pivotCol = [];
  for (let col = 0; col < nCols && linha < A.length; col++) {
    let piv = -1;
    for (let r = linha; r < A.length; r++) if (!A[r][col].isZero()) { piv = r; break; }
    if (piv === -1) continue;
    [A[linha], A[piv]] = [A[piv], A[linha]];
    const pivVal = A[linha][col];
    for (let c = 0; c < nCols; c++) A[linha][c] = A[linha][c].div(pivVal);
    for (let r = 0; r < A.length; r++) {
      if (r !== linha && !A[r][col].isZero()) {
        const f = A[r][col];
        for (let c = 0; c < nCols; c++) A[r][c] = A[r][c].sub(f.mul(A[linha][c]));
      }
    }
    pivotCol.push(col);
    linha++;
  }

  // Variáveis livres
  const isPivot = new Array(nCols).fill(false);
  pivotCol.forEach(c => isPivot[c] = true);
  const livres = [];
  for (let c = 0; c < nCols; c++) if (!isPivot[c]) livres.push(c);
  if (livres.length !== 1) {
    return { ok:false, motivo: livres.length === 0
      ? "Sistema sem solução não trivial — verifique se a reação está correta."
      : "Equação ambígua (mais de um grau de liberdade); especifique melhor as espécies." };
  }

  const livre = livres[0];
  const sol = new Array(nCols).fill(null);
  sol[livre] = new Frac(1);
  for (let r = 0; r < pivotCol.length; r++) {
    const col = pivotCol[r];
    // x_col = - sum(A[r][livre]*x_livre)
    sol[col] = A[r][livre].mul(new Frac(-1));
  }
  for (let c = 0; c < nCols; c++) if (sol[c] === null) sol[c] = new Frac(0);

  // Multiplica pelo MMC dos denominadores → inteiros
  let L = 1;
  sol.forEach(f => L = mmc(L, f.d));
  let coef = sol.map(f => Math.round(f.n * L / f.d));
  // Normaliza sinal e simplifica pelo MDC global
  if (coef.some(x => x < 0)) coef = coef.map(x => -x);
  let g = 0; coef.forEach(x => g = mdc(g, x)); g = g || 1;
  coef = coef.map(x => x / g);
  if (coef.some(x => x <= 0)) return { ok:false, motivo:"Não foi possível balancear com coeficientes positivos." };

  return { ok:true, coef };
}

/* Formata equação balanceada para HTML (com subscritos) */
function formatarFormula(f) {
  return f.replace(/([A-Za-z\)\]])(\d+)/g, "$1<sub>$2</sub>");
}
function montarEquacao(reagentes, produtos, coef) {
  const nR = reagentes.length;
  const termo = (f, c) => (c === 1 ? "" : c) + formatarFormula(f);
  const ladoR = reagentes.map((f,i) => termo(f, coef[i])).join(" + ");
  const ladoP = produtos.map((f,i) => termo(f, coef[nR+i])).join(" + ");
  return `${ladoR} &rarr; ${ladoP}`;
}

/* ============================================================================
   Classificação de reações (Manual Vol. IV, sec-tipos-reacoes)
   ============================================================================ */
function indiceFila(sym){ return FILA_REATIVIDADE.indexOf(sym); }

/* Verifica deslocamento metálico: metal A desloca metal/H de BC?
   A desloca B se A está à ESQUERDA de B na fila (mais reativo). */
function deslocaMetal(metalA, metalDeslocado) {
  const ia = indiceFila(metalA), ib = indiceFila(metalDeslocado);
  if (ia === -1 || ib === -1) return null; // desconhecido
  return ia < ib; // menor índice = mais reativo = à esquerda
}

function classificarReacao(reagentes, produtos) {
  const nR = reagentes.length, nP = produtos.length;
  // Síntese: vários reagentes -> 1 produto
  if (nR >= 2 && nP === 1) return { tipo:"sintese", label:"Síntese (adição)",
    desc:"Duas ou mais substâncias se combinam num único produto (A + B → AB)." };
  // Decomposição: 1 reagente -> vários produtos
  if (nR === 1 && nP >= 2) return { tipo:"decomposicao", label:"Decomposição (análise)",
    desc:"Uma substância se desdobra em duas ou mais (AB → A + B)." };
  // Deslocamento simples: 2 -> 2, com uma substância simples de cada lado
  if (nR === 2 && nP === 2) {
    const simplesR = reagentes.filter(ehSubstanciaSimples);
    const simplesP = produtos.filter(ehSubstanciaSimples);
    if (simplesR.length === 1 && simplesP.length === 1) {
      return { tipo:"deslocamento", label:"Deslocamento (substituição) simples",
        desc:"Uma substância simples desloca um elemento de uma composta (A + BC → AC + B)." };
    }
    return { tipo:"dupla-troca", label:"Dupla troca",
      desc:"Dois compostos trocam seus íons (AB + CD → AD + CB)." };
  }
  return { tipo:"outra", label:"Reação não classificada nos quatro tipos clássicos",
    desc:"Pode ser redox complexa, orgânica ou combinação de tipos." };
}

function ehSubstanciaSimples(formula) {
  const c = parseFormula(formula);
  return Object.keys(c).length === 1; // um só elemento
}
