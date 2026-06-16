/* ============================================================================
   app-calculos.js — Calculadoras: estequiometria (reagente limitante),
   gás ideal e pH / ácido-base. Manual Vols. IV, V e VIII.
   ============================================================================ */
(function () {
  const R_GAS = 0.082057; // atm·L/(mol·K) — Manual, constantes

  /* ---------- 1) Estequiometria com reagente limitante (Vol. IV) ---------- */
  const stEq = document.getElementById("st-eq");
  const stCampos = document.getElementById("st-campos");
  const stSaida = document.getElementById("st-resultado");
  if (!stEq) return;

  let stEstado = null; // {reagentes, produtos, coef}

  function stPrepara() {
    const partes = stEq.value.split(/->|=>|→|=/);
    if (partes.length !== 2) { stCampos.innerHTML = ""; stSaida.innerHTML = `<div class="aviso-box err">Formato: <code class="inline">reagentes -> produtos</code></div>`; return; }
    const lado = s => s.split("+").map(x => x.trim()).filter(Boolean);
    const reagentes = lado(partes[0]), produtos = lado(partes[1]);
    for (const f of [...reagentes, ...produtos]) {
      for (const el in parseFormula(f)) if (!elemento(el)) {
        stSaida.innerHTML = `<div class="aviso-box err">Elemento desconhecido em ${f}: "${el}".</div>`; return;
      }
    }
    const res = balancear(reagentes, produtos);
    if (!res.ok) { stCampos.innerHTML = ""; stSaida.innerHTML = `<div class="aviso-box warn">Não balanceável: ${res.motivo}</div>`; return; }
    stEstado = { reagentes, produtos, coef: res.coef };

    stCampos.innerHTML = `
      <div class="eq" style="font-size:1.05rem">${montarEquacao(reagentes, produtos, res.coef)}</div>
      <p style="color:var(--txt-2);font-size:.85rem;margin:6px 0">Informe a quantidade <b>de cada reagente</b> (massa em g ou quantidade em mol):</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        ${reagentes.map((f,i)=>`
          <label class="campo">${formatarFormula(f)} <span style="color:var(--txt-2)">(M=${(massaMolar(f)||0).toFixed(2)} g/mol)</span>
            <div style="display:flex;gap:4px">
              <input type="number" step="any" id="st-q${i}" placeholder="quantidade" style="flex:1">
              <select id="st-u${i}"><option value="mol">mol</option><option value="g">g</option></select>
            </div>
          </label>`).join("")}
      </div>
      <button class="btn" id="st-calcular" style="margin-top:10px">Calcular produtos</button>`;
    document.getElementById("st-calcular").addEventListener("click", stCalcula);
    stSaida.innerHTML = "";
  }

  function stCalcula() {
    const { reagentes, produtos, coef } = stEstado;
    const nR = reagentes.length;
    // mols de cada reagente
    const mols = reagentes.map((f,i) => {
      const q = parseFloat(document.getElementById(`st-q${i}`).value);
      if (isNaN(q)) return null;
      const u = document.getElementById(`st-u${i}`).value;
      return u === "g" ? q / (massaMolar(f)) : q;
    });
    if (mols.some(m => m === null || m < 0)) { stSaida.innerHTML = `<div class="aviso-box warn">Preencha todas as quantidades dos reagentes (valores ≥ 0).</div>`; return; }

    // razão mol/coef → o menor define o reagente limitante
    const razoes = mols.map((m,i) => m / coef[i]);
    const minRaz = Math.min(...razoes);
    const iLim = razoes.indexOf(minRaz);

    // produtos formados (mol e g) com base no limitante
    const linhasProd = produtos.map((f,j) => {
      const c = coef[nR+j];
      const molP = c * minRaz;
      const gP = molP * (massaMolar(f)||0);
      return `<tr><td>${formatarFormula(f)}</td><td>${molP.toFixed(4)} mol</td><td>${gP.toFixed(3)} g</td></tr>`;
    }).join("");

    // excesso dos demais reagentes
    const linhasExc = reagentes.map((f,i) => {
      if (i === iLim) return `<tr><td>${formatarFormula(f)} <span class="tag aviso">limitante</span></td><td>${mols[i].toFixed(4)} mol</td><td>0 (consumido)</td></tr>`;
      const consumido = coef[i] * minRaz;
      const sobra = mols[i] - consumido;
      const gSobra = sobra * (massaMolar(f)||0);
      return `<tr><td>${formatarFormula(f)}</td><td>${mols[i].toFixed(4)} mol</td><td>${sobra.toFixed(4)} mol (${gSobra.toFixed(3)} g) em excesso</td></tr>`;
    }).join("");

    stSaida.innerHTML = `
      <div class="aviso-box good">Reagente limitante: <b>${formatarFormula(reagentes[iLim])}</b> — é ele que define o quanto de produto se forma.</div>
      <table class="dados"><tr><th>Produto</th><th>Quantidade (mol)</th><th>Massa</th></tr>${linhasProd}</table>
      <div style="font-weight:600;margin-top:12px">Reagentes — consumo e excesso</div>
      <table class="dados"><tr><th>Reagente</th><th>Inicial</th><th>Situação</th></tr>${linhasExc}</table>
      <div class="nota-manual"><b>Manual (Vol. IV):</b> o reagente limitante é o que se esgota primeiro (menor razão mol/coeficiente); os demais sobram. Toda a estequiometria parte dele.</div>`;
  }
  document.getElementById("st-preparar").addEventListener("click", stPrepara);
  stEq.value = "N2 + H2 -> NH3";
  stPrepara();

  /* ---------- 2) Gás ideal PV = nRT (Vol. V) ---------- */
  const gasIds = ["gas-p","gas-v","gas-n","gas-t"];
  const gasSaida = document.getElementById("gas-resultado");
  function gasCalcula() {
    const vals = gasIds.map(id => { const v = parseFloat(document.getElementById(id).value); return isNaN(v) ? null : v; });
    const [P,V,n,T] = vals;
    const vazios = vals.filter(x => x === null).length;
    if (vazios !== 1) { gasSaida.innerHTML = `<div class="aviso-box warn">Deixe <b>exatamente um</b> campo vazio — é o que será calculado. (R = ${R_GAS} atm·L/mol·K)</div>`; return; }
    let alvo, valor, unidade;
    if (P === null) { alvo="Pressão"; valor = (n*R_GAS*T)/V; unidade="atm"; }
    else if (V === null) { alvo="Volume"; valor = (n*R_GAS*T)/P; unidade="L"; }
    else if (n === null) { alvo="Quantidade de matéria"; valor = (P*V)/(R_GAS*T); unidade="mol"; }
    else { alvo="Temperatura"; valor = (P*V)/(n*R_GAS); unidade="K"; }
    if (!isFinite(valor) || valor < 0) { gasSaida.innerHTML = `<div class="aviso-box err">Valores inconsistentes (divisão por zero ou negativo).</div>`; return; }
    gasSaida.innerHTML = `
      <div class="eq">${alvo} = <b>${valor.toPrecision(5)}</b> ${unidade}</div>
      <div class="nota-manual"><b>Manual (Vol. V):</b> equação de estado do gás ideal <code class="inline">P·V = n·R·T</code>, com R = ${R_GAS} atm·L·mol⁻¹·K⁻¹. Use T em kelvin (K = °C + 273,15).</div>`;
  }
  document.getElementById("gas-calcular").addEventListener("click", gasCalcula);

  /* ---------- 3) pH / ácido-base (Vol. VIII) ---------- */
  const phTipo = document.getElementById("ph-tipo");
  const phConc = document.getElementById("ph-conc");
  const phKaWrap = document.getElementById("ph-ka-wrap");
  const phKa = document.getElementById("ph-ka");
  const phSaida = document.getElementById("ph-resultado");

  function phAtualizaCampos() {
    const t = phTipo.value;
    phKaWrap.style.display = (t === "acido-fraco" || t === "base-fraca") ? "flex" : "none";
  }
  function phCalcula() {
    const C = parseFloat(phConc.value);
    if (isNaN(C) || C <= 0) { phSaida.innerHTML = `<div class="aviso-box warn">Informe uma concentração C &gt; 0 (mol/L).</div>`; return; }
    const t = phTipo.value;
    let pH, detalhe;
    if (t === "acido-forte") {
      pH = -Math.log10(C);
      detalhe = `Ácido forte ioniza totalmente: [H⁺] = C = ${C} mol/L → pH = −log[H⁺].`;
    } else if (t === "base-forte") {
      const pOH = -Math.log10(C);
      pH = 14 - pOH;
      detalhe = `Base forte: [OH⁻] = C → pOH = ${pOH.toFixed(2)}; pH = 14 − pOH.`;
    } else if (t === "acido-fraco") {
      const Ka = parseFloat(phKa.value);
      if (isNaN(Ka) || Ka <= 0) { phSaida.innerHTML = `<div class="aviso-box warn">Informe o Ka (&gt; 0) do ácido fraco.</div>`; return; }
      const H = Math.sqrt(Ka * C); // aproximação [H+]≈√(Ka·C)
      pH = -Math.log10(H);
      detalhe = `Ácido fraco (aproximação): [H⁺] ≈ √(Ka·C) = √(${Ka}·${C}) = ${H.toExponential(2)} mol/L.`;
    } else {
      const Kb = parseFloat(phKa.value);
      if (isNaN(Kb) || Kb <= 0) { phSaida.innerHTML = `<div class="aviso-box warn">Informe o Kb (&gt; 0) da base fraca.</div>`; return; }
      const OH = Math.sqrt(Kb * C);
      const pOH = -Math.log10(OH);
      pH = 14 - pOH;
      detalhe = `Base fraca: [OH⁻] ≈ √(Kb·C) = ${OH.toExponential(2)} mol/L; pOH = ${pOH.toFixed(2)}; pH = 14 − pOH.`;
    }
    const carater = pH < 7 ? "ácida" : (pH > 7 ? "básica" : "neutra");
    const cor = pH < 7 ? "#f0a020" : (pH > 7 ? "#6ea8fe" : "#3fb950");
    // barra de pH 0..14
    const pos = Math.max(0, Math.min(14, pH)) / 14 * 100;
    phSaida.innerHTML = `
      <div class="eq">pH = <b style="color:${cor}">${pH.toFixed(2)}</b> <span style="color:var(--txt-2);font-size:.9rem">(solução ${carater})</span></div>
      <div class="trilho" style="height:18px;background:linear-gradient(90deg,#f85149,#f0a020,#3fb950,#6ea8fe,#6d28d9);border-radius:9px;position:relative;margin:8px 0">
        <div style="position:absolute;top:-4px;left:calc(${pos}% - 2px);width:4px;height:26px;background:#fff;border-radius:2px"></div>
      </div>
      <div style="display:flex;justify-content:space-between;color:var(--txt-2);font-size:.72rem"><span>0 ácido</span><span>7 neutro</span><span>14 básico</span></div>
      <div class="nota-manual"><b>Manual (Vol. VIII):</b> ${detalhe} A 25 °C, pH + pOH = 14.</div>`;
  }
  phTipo.addEventListener("change", phAtualizaCampos);
  document.getElementById("ph-calcular").addEventListener("click", phCalcula);
  phAtualizaCampos();
})();
