/* ============================================================================
   app-quantica.js — Números quânticos, capacidade de níveis, energia de fóton
   e referência de espectroscopia. Manual Vol. II (cap. 2) e Vol. XV.
   ============================================================================ */
(function () {
  const h = 6.626e-34;   // J·s (Planck)
  const c = 2.998e8;     // m/s
  const eV = 1.602e-19;  // J

  /* ---------- 1) Validador de números quânticos (n, ℓ, mℓ, ms) ---------- */
  const qn = document.getElementById("qn-n"), ql = document.getElementById("qn-l");
  const qm = document.getElementById("qn-ml"), qs = document.getElementById("qn-ms");
  const qSaida = document.getElementById("qn-resultado");
  if (!qn) return;

  const LETRA = { 0:"s", 1:"p", 2:"d", 3:"f", 4:"g" };

  function validaQuanticos() {
    const n = parseInt(qn.value, 10), l = parseInt(ql.value, 10);
    const ml = parseInt(qm.value, 10), ms = parseFloat(qs.value);
    if ([n,l,ml].some(isNaN) || isNaN(ms)) { qSaida.innerHTML = `<div class="aviso-box warn">Preencha n, ℓ, mℓ e ms.</div>`; return; }
    const erros = [];
    if (n < 1) erros.push("n deve ser ≥ 1.");
    if (l < 0 || l > n-1) erros.push(`ℓ deve ir de 0 a n−1 (=${n-1}); ℓ=${l} é inválido.`);
    if (Math.abs(ml) > l) erros.push(`mℓ deve ir de −ℓ a +ℓ (−${l}…+${l}); mℓ=${ml} é inválido.`);
    if (ms !== 0.5 && ms !== -0.5) erros.push("ms deve ser +½ ou −½.");

    if (erros.length) {
      qSaida.innerHTML = `<div class="aviso-box err"><b>Conjunto proibido:</b><ul class="passos">${erros.map(e=>`<li>${e}</li>`).join("")}</ul></div>
        <div class="nota-manual"><b>Regras (Manual Vol. II):</b> 0 ≤ ℓ ≤ n−1 · −ℓ ≤ mℓ ≤ +ℓ · ms = ±½.</div>`;
      return;
    }
    const subnivel = `${n}${LETRA[l]}`;
    qSaida.innerHTML = `
      <div class="aviso-box good">Conjunto <b>válido</b> ✓</div>
      <table class="dados">
        <tr><td>Subnível</td><td><b>${subnivel}</b> (ℓ=${l} → forma "${LETRA[l]}")</td></tr>
        <tr><td>Orbital</td><td>mℓ = ${ml} (1 dos ${2*l+1} orbitais do subnível)</td></tr>
        <tr><td>Spin</td><td>ms = ${ms>0?"+½":"−½"}</td></tr>
      </table>
      <div class="nota-manual"><b>Manual (Vol. II):</b> n = nível/tamanho · ℓ = subnível/forma (s,p,d,f) ·
        mℓ = orientação (2ℓ+1 orbitais) · ms = spin. Pauli: 2 elétrons por orbital, de spins opostos.</div>`;
  }
  [qn,ql,qm,qs].forEach(el => el.addEventListener("input", validaQuanticos));
  qn.value = 2; ql.value = 1; qm.value = -1; qs.value = 0.5;
  validaQuanticos();

  /* ---------- 2) Capacidade de um nível n ---------- */
  const capN = document.getElementById("cap-n");
  const capSaida = document.getElementById("cap-resultado");
  function capacidade() {
    const n = parseInt(capN.value, 10);
    if (isNaN(n) || n < 1 || n > 7) { capSaida.innerHTML = `<div class="aviso-box warn">Informe n de 1 a 7.</div>`; return; }
    const linhas = [];
    for (let l = 0; l < n; l++) linhas.push(`<tr><td>${n}${LETRA[l]}</td><td>${l}</td><td>${2*l+1}</td><td>${2*(2*l+1)}</td></tr>`);
    capSaida.innerHTML = `
      <table class="dados"><tr><th>Subnível</th><th>ℓ</th><th>Orbitais</th><th>Máx. e⁻</th></tr>${linhas.join("")}</table>
      <div class="eq" style="font-size:1.05rem">Total: ${n*n} orbitais (n²) · <b>${2*n*n} elétrons</b> (2n²)</div>
      <div class="nota-manual"><b>Manual (Vol. II):</b> nível n tem n² orbitais e cabe 2n² elétrons — fórmula que reaparece na largura dos períodos.</div>`;
  }
  capN.addEventListener("input", capacidade);
  capN.value = 3; capacidade();

  /* ---------- 3) Energia de fóton ΔE = hc/λ + regiões espectrais ---------- */
  const fLam = document.getElementById("fot-lambda");
  const fSaida = document.getElementById("fot-resultado");
  function fotonCalcula() {
    const lamNm = parseFloat(fLam.value);
    if (isNaN(lamNm) || lamNm <= 0) { fSaida.innerHTML = `<div class="aviso-box warn">Informe λ &gt; 0 (em nm).</div>`; return; }
    const lam = lamNm * 1e-9;
    const E = h * c / lam;       // J
    const E_eV = E / eV;
    let regiao;
    if (lamNm < 10) regiao = "raios X / γ";
    else if (lamNm < 400) regiao = "ultravioleta (UV) — transições eletrônicas";
    else if (lamNm <= 700) regiao = "visível — transições eletrônicas (cor)";
    else if (lamNm < 1e6) regiao = "infravermelho (IR) — vibrações das ligações";
    else regiao = "micro-ondas — rotação molecular";
    fSaida.innerHTML = `
      <div class="eq">ΔE = hc/λ = <b>${E.toExponential(3)} J</b> = ${E_eV.toFixed(3)} eV</div>
      <div style="text-align:center"><span class="tag aviso">${regiao}</span></div>
      <div class="nota-manual"><b>Manual (Vol. XV):</b> uma molécula só absorve o fóton cuja energia hν iguala a diferença ΔE entre dois níveis quantizados. Cada região excita um tipo de transição.</div>`;
  }
  fLam.addEventListener("input", fotonCalcula);
  fLam.value = 500; fotonCalcula();

  /* tabela de referência de IR (impressão digital dos grupos) */
  const ir = document.getElementById("ir-tabela");
  if (ir) ir.innerHTML = `<table class="dados">
    <tr><th>Ligação / grupo</th><th>Banda (cm⁻¹)</th></tr>
    <tr><td>O–H</td><td>~3300 (larga)</td></tr>
    <tr><td>C–H</td><td>~2900</td></tr>
    <tr><td>C=O (carbonila)</td><td>~1700 (forte)</td></tr></table>`;
})();
