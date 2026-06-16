/* ============================================================================
   app-equilibrio.js — Equilíbrio: quociente Q vs K, princípio de Le Chatelier
   e produto de solubilidade Kps. Manual Vol. VIII.
   ============================================================================ */
(function () {
  /* ---------- 1) Quociente reacional Q vs K (aA <=> bB simplificado) ---------- */
  const qK = document.getElementById("q-k"), qA = document.getElementById("q-a"), qB = document.getElementById("q-b");
  const qSaida = document.getElementById("q-resultado");
  if (!qK) return;

  function quociente() {
    const K = parseFloat(qK.value), A = parseFloat(qA.value), B = parseFloat(qB.value);
    if ([K,A,B].some(isNaN) || A<=0) { qSaida.innerHTML = `<div class="aviso-box warn">Preencha K, [A] (&gt;0) e [B] para A ⇌ B.</div>`; return; }
    const Q = B / A;
    let dir, cor;
    if (Math.abs(Q-K) < 1e-9) { dir = "Q = K → o sistema já está em <b>equilíbrio</b>."; cor = "#6ea8fe"; }
    else if (Q < K) { dir = "Q &lt; K → faltam produtos: a reação avança para a <b>direita</b> (→)."; cor = "#3fb950"; }
    else { dir = "Q &gt; K → produtos demais: a reação retrocede para a <b>esquerda</b> (←)."; cor = "#f0a020"; }
    qSaida.innerHTML = `
      <div class="eq">Q = [B]/[A] = ${B}/${A} = <b style="color:${cor}">${Q.toFixed(3)}</b> &nbsp; (K = ${K})</div>
      <p style="margin:8px 0">${dir}</p>
      <div class="nota-manual"><b>Manual (Vol. VIII):</b> Q tem a forma de K mas com concentrações de um instante qualquer. Comparar Q com K prevê o sentido da reação.</div>`;
  }
  document.getElementById("q-calcular").addEventListener("click", quociente);
  qK.value = 4; qA.value = 2; qB.value = 2;
  quociente();

  /* ---------- 2) Le Chatelier ---------- */
  const lcMolR = document.getElementById("lc-molr"), lcMolP = document.getElementById("lc-molp");
  const lcDH = document.getElementById("lc-dh"), lcPert = document.getElementById("lc-pert");
  const lcSaida = document.getElementById("lc-resultado");

  function leChatelier() {
    const molR = parseInt(lcMolR.value, 10), molP = parseInt(lcMolP.value, 10);
    const exo = lcDH.value === "exo"; // exotérmica?
    const p = lcPert.value;
    let efeito, mudaK = false;
    switch (p) {
      case "add-reagente": efeito = "Desloca para a <b>direita</b> (produtos) — o sistema consome o reagente adicionado."; break;
      case "add-produto":  efeito = "Desloca para a <b>esquerda</b> (reagentes) — o sistema consome o produto adicionado."; break;
      case "pressao":
        if (molR === molP) efeito = "<b>Sem efeito</b>: os dois lados têm o mesmo número de mols gasosos.";
        else efeito = `Comprimir desloca para o lado de <b>menos</b> mols gasosos → ${molR < molP ? "<b>esquerda</b> (reagentes)" : "<b>direita</b> (produtos)"}.`;
        break;
      case "aquecer":
        mudaK = true;
        efeito = exo ? "Aquecer favorece o sentido <b>endotérmico</b> → <b>esquerda</b> (reagentes). O valor de K <b>diminui</b>."
                     : "Aquecer favorece o sentido <b>endotérmico</b> → <b>direita</b> (produtos). O valor de K <b>aumenta</b>.";
        break;
      case "resfriar":
        mudaK = true;
        efeito = exo ? "Resfriar favorece o sentido <b>exotérmico</b> → <b>direita</b> (produtos). O valor de K <b>aumenta</b>."
                     : "Resfriar favorece o sentido <b>exotérmico</b> → <b>esquerda</b> (reagentes). O valor de K <b>diminui</b>.";
        break;
      case "catalisador":
        efeito = "<b>Não desloca</b> o equilíbrio: o catalisador só apressa a chegada ao equilíbrio (acelera ambos os sentidos igualmente).";
        break;
    }
    lcSaida.innerHTML = `
      <p style="margin:6px 0">${efeito}</p>
      <div class="aviso-box ${mudaK ? "good" : "warn"}">${mudaK
        ? "Só a <b>temperatura</b> altera o valor de K."
        : "Concentração, pressão e catalisador <b>não</b> mudam o valor de K — apenas as concentrações se reajustam."}</div>
      <div class="nota-manual"><b>Princípio de Le Chatelier (Vol. VIII):</b> perturbado, o equilíbrio se desloca no sentido que <i>atenua</i> a perturbação.</div>`;
  }
  [lcMolR, lcMolP, lcDH, lcPert].forEach(el => el.addEventListener("change", leChatelier));
  leChatelier();

  /* ---------- 3) Kps ↔ solubilidade ---------- */
  const kpsTipo = document.getElementById("kps-estequio");
  const kpsModo = document.getElementById("kps-modo");
  const kpsVal = document.getElementById("kps-valor");
  const kpsSaida = document.getElementById("kps-resultado");

  // estequiometrias: x cátions, y ânions  → Kps = (x·s)^x · (y·s)^y
  const ESTEQUIO = {
    "1-1": { x:1, y:1, ex:"AgCl, BaSO₄" },
    "1-2": { x:1, y:2, ex:"PbI₂, CaF₂" },
    "2-1": { x:2, y:1, ex:"Ag₂CrO₄" },
    "1-3": { x:1, y:3, ex:"Fe(OH)₃" },
    "3-2": { x:3, y:2, ex:"Ca₃(PO₄)₂" }
  };
  kpsTipo.innerHTML = Object.entries(ESTEQUIO).map(([k,v]) =>
    `<option value="${k}">${k.replace("-",":")} (${v.ex})</option>`).join("");

  function fatorKps(x, y) { return Math.pow(x, x) * Math.pow(y, y); } // Kps = fator · s^(x+y)

  function kps() {
    const { x, y } = ESTEQUIO[kpsTipo.value];
    const val = parseFloat(kpsVal.value);
    if (isNaN(val) || val <= 0) { kpsSaida.innerHTML = `<div class="aviso-box warn">Informe um valor &gt; 0.</div>`; return; }
    const fator = fatorKps(x, y), n = x + y;
    let out;
    if (kpsModo.value === "s2kps") {
      const Kps = fator * Math.pow(val, n);
      out = `<div class="eq">K<sub>ps</sub> = ${fator===1?"":fator+"·"}s<sup>${n}</sup> = <b>${Kps.toExponential(2)}</b></div>`;
    } else {
      const s = Math.pow(val / fator, 1 / n);
      out = `<div class="eq">s = (K<sub>ps</sub>/${fator})<sup>1/${n}</sup> = <b>${s.toExponential(2)} mol/L</b></div>`;
    }
    kpsSaida.innerHTML = out + `
      <div class="nota-manual"><b>Manual (Vol. VIII):</b> para AₓBᵧ ⇌ x A + y B,
        K<sub>ps</sub> = [A]<sup>x</sup>[B]<sup>y</sup> = (x·s)<sup>x</sup>(y·s)<sup>y</sup> = ${fator===1?"":fator+"·"}s<sup>${n}</sup>.
        Menor K<sub>ps</sub> ⇒ menos solúvel. Se Q &gt; K<sub>ps</sub>, precipita.</div>`;
  }
  [kpsTipo, kpsModo, kpsVal].forEach(el => el.addEventListener("input", kps));
  kpsModo.value = "s2kps"; kpsVal.value = "1.3e-5";
  kps();
})();
