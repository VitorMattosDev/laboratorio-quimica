/* ============================================================================
   app-eletro.js — Eletroquímica: célula galvânica, fem (E°célula) e ΔG°.
   Manual Vol. IX (eq-fem, eq-deltag-fem).
   ============================================================================ */
(function () {
  const sel1 = document.getElementById("el-semi1");
  const sel2 = document.getElementById("el-semi2");
  const saida = document.getElementById("el-resultado");
  const tabela = document.getElementById("el-tabela");
  if (!sel1) return;

  // ordena por E° crescente para a tabela de referência
  const ordenados = [...POTENCIAIS].sort((a, b) => a.E - b.E);
  const opts = POTENCIAIS.map(p => `<option value="${p.id}">${p.semi}  (E° = ${p.E >= 0 ? "+" : ""}${p.E.toFixed(2)} V)</option>`).join("");
  sel1.innerHTML = opts; sel2.innerHTML = opts;
  sel1.value = "Zn"; sel2.value = "Cu";

  // tabela de referência
  tabela.innerHTML = `<table class="dados"><tr><th>Semirreação de redução</th><th>E° (V)</th></tr>${
    ordenados.map(p => `<tr><td>${p.semi}</td><td>${p.E >= 0 ? "+" : ""}${p.E.toFixed(2)}</td></tr>`).join("")}</table>`;

  function por(id){ return POTENCIAIS.find(p => p.id === id); }
  function mdcL(a,b){ a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1; }
  function mmcL(a,b){ return Math.abs(a*b)/mdcL(a,b); }

  function calcula() {
    const a = por(sel1.value), b = por(sel2.value);
    if (a.id === b.id) { saida.innerHTML = `<div class="aviso-box warn">Escolha duas semirreações diferentes.</div>`; return; }

    // cátodo = maior E° (reduz); ânodo = menor E° (oxida, semirreação invertida)
    const catodo = a.E >= b.E ? a : b;
    const anodo  = a.E >= b.E ? b : a;
    const Ecel = catodo.E - anodo.E; // eq-fem
    const n = mmcL(catodo.n, anodo.n); // elétrons trocados na reação global
    const dG = -n * FARADAY * Ecel / 1000; // kJ/mol (E em V, F em C/mol)
    const espontaneo = Ecel > 0;

    // equação global (multiplica semirreações para igualar elétrons)
    const fCat = n / catodo.n, fAn = n / anodo.n;
    const mult = (f, s) => f === 1 ? s : `${f}(${s})`;
    const oxAnodo = `${anodo.red} → ${anodo.ox} + ${anodo.n}e⁻`; // invertida (oxidação)
    const redCatodo = `${catodo.ox} + ${catodo.n}e⁻ → ${catodo.red}`;

    saida.innerHTML = `
      <div style="display:flex;justify-content:space-around;gap:10px;flex-wrap:wrap;margin-bottom:10px">
        <div style="text-align:center">
          <div class="tag erro">Ânodo (−) · oxidação</div>
          <div style="margin-top:6px;font-weight:600">${anodo.red}</div>
          <div style="font-size:.82rem;color:var(--txt-2)">${oxAnodo}</div>
          <div style="font-size:.8rem">E° = ${anodo.E >= 0 ? "+" : ""}${anodo.E.toFixed(2)} V</div>
        </div>
        <div style="display:grid;place-items:center;color:var(--acento)">e⁻ →</div>
        <div style="text-align:center">
          <div class="tag ok">Cátodo (+) · redução</div>
          <div style="margin-top:6px;font-weight:600">${catodo.red}</div>
          <div style="font-size:.82rem;color:var(--txt-2)">${redCatodo}</div>
          <div style="font-size:.8rem">E° = ${catodo.E >= 0 ? "+" : ""}${catodo.E.toFixed(2)} V</div>
        </div>
      </div>
      <div class="eq">E°<sub>célula</sub> = E°<sub>cátodo</sub> − E°<sub>ânodo</sub> =
        ${catodo.E.toFixed(2)} − (${anodo.E.toFixed(2)}) = <b style="color:${espontaneo?'#3fb950':'#f85149'}">${Ecel >= 0 ? "+" : ""}${Ecel.toFixed(2)} V</b></div>
      <div style="text-align:center"><span class="tag ${espontaneo?'ok':'erro'}">${espontaneo? "Pilha espontânea (E° > 0)" : "Não espontânea (E° < 0)"}</span></div>
      <table class="dados">
        <tr><th>Elétrons trocados (n)</th><td>${n}</td></tr>
        <tr><th>ΔG° = −n·F·E°</th><td>${dG.toFixed(1)} kJ/mol ${dG < 0 ? "(espontâneo ✓)" : "(não espontâneo)"}</td></tr>
      </table>
      <div class="nota-manual"><b>Manual (Vol. IX):</b> o maior E° reduz (cátodo); o menor oxida (ânodo).
        E°<sub>célula</sub> &gt; 0 ⇔ ΔG° &lt; 0 — as duas linguagens dizem o mesmo. F = 96485 C/mol.</div>`;
  }
  sel1.addEventListener("change", calcula);
  sel2.addEventListener("change", calcula);
  calcula();
})();
