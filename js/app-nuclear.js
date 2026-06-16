/* ============================================================================
   app-nuclear.js — Química nuclear: balanceamento de decaimento (α, β, γ) e
   meia-vida. Manual Vol. XVI.
   ============================================================================ */
(function () {
  /* ---------- 1) Decaimento radioativo ---------- */
  const nSym = document.getElementById("nuc-elem");
  const nA = document.getElementById("nuc-a");
  const nTipo = document.getElementById("nuc-tipo");
  const nSaida = document.getElementById("nuc-resultado");
  if (!nSym) return;

  // popula com elementos comuns + todos por símbolo
  nSym.innerHTML = ELEMENTOS.map(e => `<option value="${e.simbolo}">${e.simbolo} — ${e.nome} (Z=${e.numero})</option>`).join("");
  nSym.value = "U"; nA.value = 238; nTipo.value = "alfa";

  // Cada emissão é uma partícula com seu próprio Z e A. Por conservação:
  // Z(filho) = Z(pai) − pZ ; A(filho) = A(pai) − pA.
  const EMISSAO = {
    alfa: { pZ:2,  pA:4, simbolo:"⁴₂He (α)",        nome:"alfa" },
    beta: { pZ:-1, pA:0, simbolo:"⁰₋₁e (β⁻)",       nome:"beta menos" },
    pos:  { pZ:1,  pA:0, simbolo:"⁰₊₁e (β⁺/pósitron)", nome:"beta mais" },
    gama: { pZ:0,  pA:0, simbolo:"⁰₀γ (gama)",       nome:"gama" }
  };

  function sup(n){ return String(n).split("").map(d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join(""); }
  function sub(n){ return String(n).split("").map(d=>"₀₁₂₃₄₅₆₇₈₉"[d]).join(""); }
  function nuc(sym, Z, A){ return `${sup(A)}${sub(Z)}${sym}`; }

  function decaimento() {
    const pai = elemento(nSym.value);
    const A = parseInt(nA.value, 10);
    const em = EMISSAO[nTipo.value];
    if (!pai || isNaN(A) || A < 1) { nSaida.innerHTML = `<div class="aviso-box warn">Escolha o elemento e um número de massa A válido.</div>`; return; }
    if (A < pai.numero) { nSaida.innerHTML = `<div class="aviso-box warn">A (massa) deve ser ≥ Z (${pai.numero}) — há prótons demais para essa massa.</div>`; return; }
    const Z2 = pai.numero - em.pZ, A2 = A - em.pA;
    if (Z2 < 1) { nSaida.innerHTML = `<div class="aviso-box err">Decaimento resultaria em Z &lt; 1 — não aplicável.</div>`; return; }
    const filho = elementoPorZ(Z2);
    const filhoSym = filho ? filho.simbolo : `Z${Z2}`;
    const filhoNome = filho ? filho.nome : "desconhecido";

    nSaida.innerHTML = `
      <div class="eq">${nuc(pai.simbolo, pai.numero, A)} &rarr; ${nuc(filhoSym, Z2, A2)} + ${em.simbolo}</div>
      <table class="dados">
        <tr><th></th><th>Z (atômico)</th><th>A (massa)</th></tr>
        <tr><td>Núcleo-pai (${pai.nome})</td><td>${pai.numero}</td><td>${A}</td></tr>
        <tr><td>Partícula emitida (${em.nome})</td><td>${em.pZ}</td><td>${em.pA}</td></tr>
        <tr><td>Núcleo-filho (<b>${filhoNome}</b>)</td><td><b>${Z2}</b></td><td><b>${A2}</b></td></tr>
      </table>
      <div class="aviso-box good">Conservação ✓ — massa: ${A} = ${A2} + ${em.pA} &nbsp;·&nbsp; carga: ${pai.numero} = ${Z2} + (${em.pZ})</div>
      <div class="nota-manual"><b>Manual (Vol. XVI):</b> α reduz Z em 2 e A em 4; β⁻ aumenta Z em 1 (A constante); γ não muda Z nem A. Conservam-se a massa A e a carga Z dos dois lados.</div>`;
  }
  [nSym, nA, nTipo].forEach(el => el.addEventListener("change", decaimento));
  nA.addEventListener("input", decaimento);
  decaimento();

  /* ---------- 2) Meia-vida ---------- */
  const mvT12 = document.getElementById("mv-t12");
  const mvTempo = document.getElementById("mv-tempo");
  const mvM0 = document.getElementById("mv-m0");
  const mvSaida = document.getElementById("mv-resultado");

  function meiaVida() {
    const t12 = parseFloat(mvT12.value), t = parseFloat(mvTempo.value);
    const m0 = parseFloat(mvM0.value);
    if (isNaN(t12) || isNaN(t) || t12 <= 0 || t < 0) { mvSaida.innerHTML = `<div class="aviso-box warn">Informe meia-vida (&gt;0) e tempo decorrido (≥0), na mesma unidade.</div>`; return; }
    const n = t / t12;
    const fracao = Math.pow(0.5, n);
    const restante = !isNaN(m0) ? `<tr><td>Quantidade restante</td><td>${(m0*fracao).toPrecision(4)} (de ${m0})</td></tr>` : "";
    mvSaida.innerHTML = `
      <div class="eq">resta (½)<sup>${n.toFixed(3)}</sup> = <b>${(fracao*100).toFixed(2)}%</b> da amostra</div>
      <table class="dados">
        <tr><td>Nº de meias-vidas (t / t<sub>½</sub>)</td><td>${n.toFixed(3)}</td></tr>
        <tr><td>Fração restante</td><td>${fracao.toExponential(3)}</td></tr>
        <tr><td>Fração já decaída</td><td>${((1-fracao)*100).toFixed(2)}%</td></tr>
        ${restante}
      </table>
      <div class="nota-manual"><b>Manual (Vol. XVI):</b> decaimento é de 1ª ordem — após n meias-vidas resta (½)ⁿ, independente da quantidade inicial. Ex.: 24 dias / t½ 8 dias = 3 → resta ⅛ = 12,5%.</div>`;
  }
  [mvT12, mvTempo, mvM0].forEach(el => el.addEventListener("input", meiaVida));
  mvT12.value = 8; mvTempo.value = 24;
  meiaVida();
})();
