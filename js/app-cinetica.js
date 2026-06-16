/* ============================================================================
   app-cinetica.js — Cinética: equação de Arrhenius (Ea por dois pontos) e
   lei de velocidade. Manual Vol. VII.
   ============================================================================ */
(function () {
  const R = 8.314; // J·mol⁻¹·K⁻¹

  /* ---------- 1) Arrhenius — dois pontos (eq-arrhenius-dois-pontos) ---------- */
  const aK1 = document.getElementById("ar-k1"), aT1 = document.getElementById("ar-t1");
  const aK2 = document.getElementById("ar-k2"), aT2 = document.getElementById("ar-t2");
  const aSaida = document.getElementById("ar-resultado");
  if (!aK1) return;

  function arrhenius() {
    const k1 = parseFloat(aK1.value), T1 = parseFloat(aT1.value);
    const k2 = parseFloat(aK2.value), T2 = parseFloat(aT2.value);
    if ([k1,T1,k2,T2].some(isNaN) || k1<=0 || k2<=0 || T1<=0 || T2<=0) {
      aSaida.innerHTML = `<div class="aviso-box warn">Preencha k₁, T₁, k₂, T₂ (k &gt; 0, T em kelvin &gt; 0).</div>`; return;
    }
    if (T1 === T2) { aSaida.innerHTML = `<div class="aviso-box err">T₁ e T₂ devem ser diferentes.</div>`; return; }
    // ln(k2/k1) = -Ea/R (1/T2 - 1/T1)  →  Ea = -R·ln(k2/k1)/(1/T2 - 1/T1)
    const Ea = -R * Math.log(k2/k1) / (1/T2 - 1/T1); // J/mol
    const Ea_kJ = Ea / 1000;
    aSaida.innerHTML = `
      <div class="eq">E<sub>a</sub> = <b>${Ea_kJ.toFixed(1)} kJ/mol</b></div>
      <table class="dados">
        <tr><th>ln(k₂/k₁)</th><td>${Math.log(k2/k1).toFixed(4)}</td></tr>
        <tr><th>(1/T₂ − 1/T₁)</th><td>${(1/T2 - 1/T1).toExponential(3)} K⁻¹</td></tr>
      </table>
      <div class="nota-manual"><b>Manual (Vol. VII):</b> de ln(k₂/k₁) = −(Eₐ/R)(1/T₂ − 1/T₁).
        Aquecer aumenta k porque cresce a fração de colisões com energia ≥ Eₐ. Eₐ controla a
        <i>velocidade</i> (altura da barreira); ΔH controla o <i>calor</i>.</div>`;
  }
  document.getElementById("ar-calcular").addEventListener("click", arrhenius);
  aK1.value = 1; aT1.value = 300; aK2.value = 2; aT2.value = 310; // exemplo do manual (~53,6 kJ)
  arrhenius();

  /* ---------- 2) Lei de velocidade v = k·[A]^a·[B]^b ---------- */
  const vK = document.getElementById("v-k");
  const vA = document.getElementById("v-a"), vOa = document.getElementById("v-oa");
  const vB = document.getElementById("v-b"), vOb = document.getElementById("v-ob");
  const vSaida = document.getElementById("v-resultado");

  function velocidade() {
    const k = parseFloat(vK.value);
    const A = parseFloat(vA.value), oa = parseFloat(vOa.value);
    const B = parseFloat(vB.value), ob = parseFloat(vOb.value);
    if (isNaN(k) || isNaN(A) || isNaN(oa)) { vSaida.innerHTML = `<div class="aviso-box warn">Preencha ao menos k, [A] e a ordem em A.</div>`; return; }
    let v = k * Math.pow(A, oa);
    let expr = `${k} · [${A}]<sup>${oa}</sup>`;
    let ordemTotal = oa;
    if (!isNaN(B) && !isNaN(ob)) { v *= Math.pow(B, ob); expr += ` · [${B}]<sup>${ob}</sup>`; ordemTotal += ob; }
    vSaida.innerHTML = `
      <div class="eq">v = ${expr} = <b>${v.toPrecision(4)}</b> mol·L⁻¹·s⁻¹</div>
      <div class="nota-manual"><b>Ordem global da reação:</b> ${ordemTotal}. A lei de velocidade
        v = k·[A]<sup>a</sup>·[B]<sup>b</sup> é determinada experimentalmente; os expoentes não vêm
        dos coeficientes da equação (Manual Vol. VII).</div>`;
  }
  document.getElementById("v-calcular").addEventListener("click", velocidade);
  vK.value = 0.05; vA.value = 2; vOa.value = 1; vB.value = 1; vOb.value = 2;
  velocidade();
})();
