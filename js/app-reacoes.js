/* ============================================================================
   app-reacoes.js — Simulador de reações: balanceador, classificador e
   previsor (deslocamento / dupla troca). Manual Vol. IV.
   ============================================================================ */
(function () {
  /* ---------- 1) Balanceador + classificador ---------- */
  const entrada = document.getElementById("rx-entrada");
  const saida = document.getElementById("rx-resultado");
  if (!entrada) return;

  function parseEquacao(txt) {
    // aceita "->", "=>", "→", "="
    const partes = txt.split(/->|=>|→|=/);
    if (partes.length !== 2) return null;
    const lado = s => s.split("+").map(x => x.trim()).filter(Boolean);
    const reagentes = lado(partes[0]);
    const produtos = lado(partes[1]);
    if (!reagentes.length || !produtos.length) return null;
    return { reagentes, produtos };
  }

  function balancearEntrada() {
    const eq = parseEquacao(entrada.value);
    if (!eq) {
      saida.innerHTML = `<div class="aviso-box err">Use o formato <code class="inline">reagentes -> produtos</code>, separando espécies com <code class="inline">+</code>. Ex.: <code class="inline">H2 + O2 -> H2O</code></div>`;
      return;
    }
    // valida fórmulas
    for (const f of [...eq.reagentes, ...eq.produtos]) {
      const comp = parseFormula(f);
      for (const el in comp) if (!elemento(el)) {
        saida.innerHTML = `<div class="aviso-box err">Elemento desconhecido em <b>${f}</b>: "${el}". Verifique a fórmula (maiúsculas/minúsculas importam).</div>`;
        return;
      }
    }
    const res = balancear(eq.reagentes, eq.produtos);
    const cls = classificarReacao(eq.reagentes, eq.produtos);

    if (!res.ok) {
      saida.innerHTML = `<div class="aviso-box warn">Não foi possível balancear: ${res.motivo}</div>
        <div class="nota-manual">Dica: confira se os produtos estão corretos e se todos os elementos aparecem dos dois lados.</div>`;
      return;
    }
    const eqHtml = montarEquacao(eq.reagentes, eq.produtos, res.coef);
    // massa molar de cada espécie (conservação de massa)
    const massaR = eq.reagentes.reduce((s,f,i)=> s + res.coef[i]*(massaMolar(f)||0), 0);
    const massaP = eq.produtos.reduce((s,f,i)=> s + res.coef[eq.reagentes.length+i]*(massaMolar(f)||0), 0);

    saida.innerHTML = `
      <div class="eq">${eqHtml}</div>
      <div style="text-align:center"><span class="tag ok">Balanceada</span>
        <span class="tag aviso" style="margin-left:8px">${cls.label}</span></div>
      <p style="margin:12px 0 4px"><b>Tipo de reação:</b> ${cls.desc}</p>
      <table class="dados">
        <tr><th>Conservação da massa</th><th>Σ massas molares × coef.</th></tr>
        <tr><td>Reagentes</td><td>${massaR.toFixed(3)} g/mol</td></tr>
        <tr><td>Produtos</td><td>${massaP.toFixed(3)} g/mol</td></tr>
      </table>
      ${Math.abs(massaR-massaP) < 0.05
        ? `<div class="aviso-box good">Massa conservada (Lei de Lavoisier): os dois lados têm a mesma massa total. ✓</div>`
        : `<div class="aviso-box warn">As massas não batem — verifique as fórmulas dos produtos.</div>`}
      <div class="nota-manual"><b>Coeficientes</b> obtidos resolvendo o sistema de conservação de átomos (núcleo da matriz, frações exatas).</div>`;
  }

  document.getElementById("rx-balancear").addEventListener("click", balancearEntrada);
  entrada.addEventListener("keydown", e => { if (e.key === "Enter") balancearEntrada(); });
  // exemplos rápidos
  document.querySelectorAll("[data-eq]").forEach(b => b.addEventListener("click", () => {
    entrada.value = b.dataset.eq; balancearEntrada();
  }));
  entrada.value = "H2 + O2 -> H2O";
  balancearEntrada();

  /* ---------- 2) Fila de reatividade — previsor de deslocamento ---------- */
  const selMetal = document.getElementById("rea-metal");
  const selSolucao = document.getElementById("rea-solucao");
  const saidaRea = document.getElementById("rea-resultado");
  const filaWrap = document.getElementById("fila-reatividade");

  // metais disponíveis (os da fila, exceto H) + íons-alvo
  const metais = FILA_REATIVIDADE.filter(s => s !== "H");
  selMetal.innerHTML = metais.map(s => `<option value="${s}">${s} — ${elemento(s).nome}</option>`).join("");
  // soluções: sal de um metal (cátion) ou ácido (H+)
  const ions = [...metais, "H"];
  selSolucao.innerHTML = ions.map(s => s === "H"
    ? `<option value="H">Ácido (H⁺, ex.: HCl)</option>`
    : `<option value="${s}">Solução de sal de ${s} (${elemento(s).nome})</option>`).join("");
  selMetal.value = "Zn"; selSolucao.value = "Cu";

  function renderFila(metalA, alvo) {
    filaWrap.innerHTML = FILA_REATIVIDADE.map((s, i) => {
      let cls = "metal-f";
      if (s === metalA) cls += " r1";
      if (s === alvo) cls += " r2";
      const sep = i < FILA_REATIVIDADE.length - 1 ? '<span class="seta">›</span>' : '';
      return `<span class="${cls}">${s}</span>${sep}`;
    }).join("");
  }

  function preverDeslocamento() {
    const A = selMetal.value, alvo = selSolucao.value;
    renderFila(A, alvo);
    if (A === alvo) {
      saidaRea.innerHTML = `<div class="aviso-box warn">Escolha um metal e uma solução de íons <i>diferentes</i>.</div>`;
      return;
    }
    const desloca = deslocaMetal(A, alvo);
    const nomeA = elemento(A).nome;
    const alvoTxt = alvo === "H" ? "hidrogênio (H⁺)" : elemento(alvo).nome;

    if (desloca) {
      // monta equação ilustrativa com nitrato (NO3) como ânion-espectador, ou HCl para ácido
      let eqTxt;
      if (alvo === "H") {
        const cA = CARGA_CATION[A] || 2;
        eqTxt = `${A} + ${cA} HCl -> ${A}Cl${cA===1?"":cA} + H2`;
      } else {
        eqTxt = `${A} + ${alvo}(NO3)${(CARGA_CATION[alvo]||2)===1?"":(CARGA_CATION[alvo]||2)} -> ${A}(NO3)${(CARGA_CATION[A]||2)===1?"":(CARGA_CATION[A]||2)} + ${alvo}`;
      }
      const eq = parseEquacao(eqTxt);
      const res = eq ? balancear(eq.reagentes, eq.produtos) : { ok:false };
      const eqHtml = (eq && res.ok) ? montarEquacao(eq.reagentes, eq.produtos, res.coef) : formatarFormula(eqTxt);
      saidaRea.innerHTML = `
        <div style="text-align:center"><span class="tag ok">Ocorre reação ✓</span></div>
        <p style="margin:10px 0">O <b>${nomeA}</b> está à <b>esquerda</b> do ${alvoTxt} na fila — é mais reativo e <b>desloca</b>-o de seus íons.</p>
        <div class="eq">${eqHtml}</div>
        <div class="nota-manual"><b>Manual (Vol. IV):</b> um metal desloca da solução os íons de qualquer metal (ou o H⁺) situado à sua <b>direita</b> na fila de reatividade.</div>`;
    } else {
      saidaRea.innerHTML = `
        <div style="text-align:center"><span class="tag erro">Não ocorre reação</span></div>
        <p style="margin:10px 0">O <b>${nomeA}</b> está à <b>direita</b> do ${alvoTxt} na fila — é <b>menos reativo</b>, logo não consegue deslocá-lo. ${A==="Au"||A==="Ag"||A==="Cu"?"(Por isso metais nobres resistem a ácidos comuns.)":""}</p>
        <div class="eq" style="color:var(--txt-2)">${A} + ${alvo==="H"?"HCl":alvo+" (sal)"} &rarr; <span class="tag erro">sem reação</span></div>
        <div class="nota-manual"><b>Manual (Vol. IV):</b> à esquerda na fila → mais reativo; à direita → não reage.</div>`;
    }
  }
  selMetal.addEventListener("change", preverDeslocamento);
  selSolucao.addEventListener("change", preverDeslocamento);
  preverDeslocamento();

  /* ---------- 3) Dupla troca — previsor de precipitado ---------- */
  const selCat1 = document.getElementById("dt-cat1"), selAn1 = document.getElementById("dt-an1");
  const selCat2 = document.getElementById("dt-cat2"), selAn2 = document.getElementById("dt-an2");
  const saidaDT = document.getElementById("dt-resultado");

  const cations = Object.keys(CARGA_CATION).filter(c => c !== "H");
  const anions = Object.keys(CARGA_ANION).filter(a => a !== "O" && a !== "N");
  const nomeIon = { NH4:"amônio", NO3:"nitrato", SO4:"sulfato", CO3:"carbonato", OH:"hidróxido",
    CH3COO:"acetato", PO4:"fosfato", Cl:"cloreto", Br:"brometo", I:"iodeto", F:"fluoreto",
    S:"sulfeto", SO3:"sulfito", CrO4:"cromato", ClO4:"perclorato" };
  function rotuloIon(s){ return nomeIon[s] ? `${s} (${nomeIon[s]})` : (elemento(s) ? `${s} — ${elemento(s).nome}` : s); }

  [selCat1, selCat2].forEach(s => s.innerHTML = cations.map(c => `<option value="${c}">${rotuloIon(c)}</option>`).join(""));
  [selAn1, selAn2].forEach(s => s.innerHTML = anions.map(a => `<option value="${a}">${rotuloIon(a)}</option>`).join(""));
  selCat1.value = "Na"; selAn1.value = "Cl"; selCat2.value = "Ag"; selAn2.value = "NO3";

  function formulaIonica(cat, an) {
    const cc = Math.abs(CARGA_CATION[cat]), ca = Math.abs(CARGA_ANION[an]);
    const l = mmc(cc, ca);
    const nCat = l / cc, nAn = l / ca;
    let s = "";
    s += (cat === "NH4" && nCat > 1) ? `(NH4)${nCat}` : cat + (nCat > 1 ? nCat : "");
    s += (an.length > 1 && nAn > 1) ? `(${an})${nAn}` : an + (nAn > 1 ? nAn : "");
    return s;
  }

  function preverDuplaTroca() {
    const c1 = selCat1.value, a1 = selAn1.value, c2 = selCat2.value, a2 = selAn2.value;
    // produtos: troca de ânions → c1+a2 e c2+a1
    const prod1 = { cat: c1, an: a2 }, prod2 = { cat: c2, an: a1 };
    const sol1 = solubilidade(prod1.cat, prod1.an);
    const sol2 = solubilidade(prod2.cat, prod2.an);
    const formaPrecip = (!sol1) || (!sol2);
    const aguaForma = (a1==="OH"&&c2==="H")||false; // simplificação

    const f1 = formulaIonica(c1, a1), f2 = formulaIonica(c2, a2);
    const fp1 = formulaIonica(prod1.cat, prod1.an), fp2 = formulaIonica(prod2.cat, prod2.an);
    const eqTxt = `${f1} + ${f2} -> ${fp1} + ${fp2}`;
    const eq = parseEquacao(eqTxt);
    const res = eq ? balancear(eq.reagentes, eq.produtos) : { ok:false };
    const eqHtml = (eq && res.ok) ? montarEquacao(eq.reagentes, eq.produtos, res.coef) : formatarFormula(eqTxt);

    const marcaPrecip = (cat, an, sol) => sol ? "" : ` <span class="tag erro">↓ precipita</span>`;

    if (formaPrecip) {
      const quem = [];
      if (!sol1) quem.push(formatarFormula(fp1));
      if (!sol2) quem.push(formatarFormula(fp2));
      saidaDT.innerHTML = `
        <div style="text-align:center"><span class="tag ok">Ocorre reação ✓</span></div>
        <div class="eq">${eqHtml}</div>
        <p style="margin:8px 0"><b>Sai do meio:</b> ${quem.join(", ")} (precipitado insolúvel).</p>
        <div class="nota-manual"><b>Manual (Vol. IV):</b> a dupla troca ocorre quando ao menos um produto sai do meio — um precipitado, um gás ou uma substância pouco ionizada (como a água). A saída "puxa" a reação.</div>`;
    } else {
      saidaDT.innerHTML = `
        <div style="text-align:center"><span class="tag aviso">Sem reação efetiva</span></div>
        <p style="margin:8px 0">Todos os produtos possíveis (${formatarFormula(fp1)}, ${formatarFormula(fp2)}) são <b>solúveis</b> e fortes — os íons apenas convivem em solução, sem reação líquida.</p>
        <div class="nota-manual"><b>Manual (Vol. IV):</b> se nenhum produto sai do meio, não há reação efetiva de dupla troca.</div>`;
    }
  }
  [selCat1,selAn1,selCat2,selAn2].forEach(s => s.addEventListener("change", preverDuplaTroca));
  preverDuplaTroca();
})();
