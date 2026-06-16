/* ============================================================================
   app-solido.js — Estado sólido: células unitárias cúbicas e lei de Bragg.
   Manual Vol. XVI (cap. 3).
   ============================================================================ */
(function () {
  const sel = document.getElementById("cel-tipo");
  const saida = document.getElementById("cel-resultado");
  if (!sel) return;

  const CELULAS = {
    "CS":  { nome:"Cúbica simples (CS)", atomos:1, coord:6,  fep:52, ex:"Po (polônio)",
      conta:"8 vértices × ⅛ = 1 átomo", fepTxt:"≈ 52%" },
    "CCC": { nome:"Cúbica de corpo centrado (CCC)", atomos:2, coord:8, fep:68, ex:"Fe-α, Na, W",
      conta:"8 vértices × ⅛ + 1 centro = 2 átomos", fepTxt:"≈ 68%" },
    "CFC": { nome:"Cúbica de face centrada (CFC)", atomos:4, coord:12, fep:74, ex:"Cu, Al, Au, Ag",
      conta:"8 vértices × ⅛ + 6 faces × ½ = 4 átomos", fepTxt:"≈ 74% (compacta, máximo)" }
  };
  sel.innerHTML = Object.entries(CELULAS).map(([k,v]) => `<option value="${k}">${v.nome}</option>`).join("");

  // desenho esquemático simples da célula cúbica (vértices + centros conforme tipo)
  function svgCelula(tipo) {
    const o = 30, s = 110, d = 36; // origem, lado, deslocamento de perspectiva
    const V = [[o,o+d],[o+s,o+d],[o+s,o+s+d],[o,o+s+d],[o+d,o],[o+s+d,o],[o+s+d,o+s],[o+d,o+s]];
    const arestas = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    const linhas = arestas.map(([a,b]) => `<line x1="${V[a][0]}" y1="${V[a][1]}" x2="${V[b][0]}" y2="${V[b][1]}" stroke="#3a4654" stroke-width="1.5"/>`).join("");
    const vert = V.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#38bd9c" stroke="#0e1116" stroke-width="1.5"/>`).join("");
    let extra = "";
    const cx = (V[0][0]+V[6][0])/2, cy = (V[0][1]+V[6][1])/2;
    if (tipo === "CCC") extra = `<circle cx="${cx}" cy="${cy}" r="10" fill="#6ea8fe" stroke="#0e1116" stroke-width="1.5"/>`;
    if (tipo === "CFC") {
      // centros das 6 faces (média dos 4 vértices de cada face)
      const faces = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[1,2,6,5],[0,3,7,4]];
      extra = faces.map(f => {
        const mx = f.reduce((s,i)=>s+V[i][0],0)/4, my = f.reduce((s,i)=>s+V[i][1],0)/4;
        return `<circle cx="${mx}" cy="${my}" r="9" fill="#6ea8fe" stroke="#0e1116" stroke-width="1.5"/>`;
      }).join("");
    }
    return `<svg viewBox="0 0 200 200" style="width:200px;height:200px">${linhas}${vert}${extra}</svg>`;
  }

  function mostra() {
    const v = CELULAS[sel.value];
    saida.innerHTML = `
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:center">
        ${svgCelula(sel.value)}
        <table class="dados" style="flex:1;min-width:220px">
          <tr><td>Átomos por célula</td><td><b>${v.atomos}</b></td></tr>
          <tr><td>Número de coordenação</td><td>${v.coord}</td></tr>
          <tr><td>Fator de empacotamento</td><td>${v.fepTxt}</td></tr>
          <tr><td>Exemplos</td><td>${v.ex}</td></tr>
        </table>
      </div>
      <div class="nota-manual"><b>Contagem (Manual Vol. XVI):</b> ${v.conta}.
        Estruturas compactas (CFC e hexagonal) atingem ≈74% com coordenação 12 — o máximo para esferas iguais.</div>`;
  }
  sel.addEventListener("change", mostra);
  mostra();

  /* ---------- Lei de Bragg: nλ = 2d·senθ ---------- */
  const bN = document.getElementById("bg-n"), bLam = document.getElementById("bg-lambda");
  const bD = document.getElementById("bg-d"), bTh = document.getElementById("bg-theta");
  const bSaida = document.getElementById("bg-resultado");
  function bragg() {
    const vals = [bN, bLam, bD, bTh].map(el => { const v = parseFloat(el.value); return isNaN(v) ? null : v; });
    const [n, lam, d, th] = vals;
    if (vals.filter(x => x === null).length !== 1) { bSaida.innerHTML = `<div class="aviso-box warn">Preencha 3 campos e deixe 1 vazio (será calculado). λ e d em pm; θ em graus.</div>`; return; }
    let out;
    if (th === null) {           // sen θ = nλ / 2d
      const sen = (n * lam) / (2 * d);
      if (sen > 1 || sen < -1) { bSaida.innerHTML = `<div class="aviso-box err">Sem solução: nλ/2d = ${sen.toFixed(3)} fora de [−1,1].</div>`; return; }
      out = `θ = <b>${(Math.asin(sen)*180/Math.PI).toFixed(2)}°</b>`;
    } else {
      const senTh = Math.sin(th * Math.PI/180);
      if (lam === null)      out = `λ = <b>${(2*d*senTh/n).toFixed(2)} pm</b>`;
      else if (d === null)   out = `d = <b>${(n*lam/(2*senTh)).toFixed(2)} pm</b>`;
      else                   out = `n = <b>${(2*d*senTh/lam).toFixed(3)}</b>`;
    }
    bSaida.innerHTML = `<div class="eq">${out}</div>
      <div class="nota-manual"><b>Lei de Bragg (Manual Vol. XVI):</b> nλ = 2d·senθ — relaciona o ângulo de difração à distância d entre planos atômicos. Base da difração de raios X.</div>`;
  }
  [bN,bLam,bD,bTh].forEach(el => el.addEventListener("input", bragg));
  bN.value = 1; bLam.value = 154; bD.value = 282;
  bragg();
})();
