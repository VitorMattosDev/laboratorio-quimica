/* ============================================================================
   app-termo.js — Termoquímica: energia livre de Gibbs (espontaneidade) e
   combinação de Hess. Manual Vol. VI.
   ============================================================================ */
(function () {
  /* ---------- 1) Gibbs: ΔG = ΔH − T·ΔS (Vol. VI, eq-gibbs) ---------- */
  const gH = document.getElementById("g-dh");
  const gS = document.getElementById("g-ds");
  const gT = document.getElementById("g-t");
  const gUnidT = document.getElementById("g-unid-t");
  const gSaida = document.getElementById("g-resultado");
  if (!gH) return;

  function gibbsCalcula() {
    const dH = parseFloat(gH.value);     // kJ
    const dS = parseFloat(gS.value);     // J/K
    let T = parseFloat(gT.value);
    if (isNaN(dH) || isNaN(dS) || isNaN(T)) {
      gSaida.innerHTML = `<div class="aviso-box warn">Preencha ΔH (kJ), ΔS (J/K) e T.</div>`; return;
    }
    if (gUnidT.value === "C") T = T + 273.15; // para kelvin
    if (T <= 0) { gSaida.innerHTML = `<div class="aviso-box err">Temperatura absoluta deve ser &gt; 0 K.</div>`; return; }

    const dS_kJ = dS / 1000;             // J/K → kJ/K
    const dG = dH - T * dS_kJ;           // kJ
    const espont = dG < 0 ? "espontânea (exergônica)" : (dG > 0 ? "não espontânea" : "em equilíbrio");
    const cor = dG < 0 ? "#3fb950" : (dG > 0 ? "#f85149" : "#6ea8fe");

    // classificação dos quatro casos
    let caso;
    if (dH < 0 && dS > 0) caso = "ΔH&lt;0 e ΔS&gt;0 → espontânea a <b>qualquer</b> temperatura.";
    else if (dH > 0 && dS < 0) caso = "ΔH&gt;0 e ΔS&lt;0 → <b>nunca</b> espontânea.";
    else if (dH < 0 && dS < 0) caso = "ΔH&lt;0 e ΔS&lt;0 → espontânea a <b>baixa</b> temperatura.";
    else caso = "ΔH&gt;0 e ΔS&gt;0 → espontânea a <b>alta</b> temperatura.";

    // temperatura de inversão (quando ΔH e ΔS têm mesmo sinal)
    let inversao = "";
    if ((dH < 0) === (dS < 0) && dS !== 0) {
      const Tinv = dH / dS_kJ; // K
      inversao = `<div class="aviso-box good">Temperatura de inversão: <b>${Tinv.toFixed(1)} K</b> (${(Tinv-273.15).toFixed(1)} °C) — onde ΔG = 0 (ΔH = T·ΔS).</div>`;
    }

    gSaida.innerHTML = `
      <div class="eq">ΔG = ΔH − T·ΔS = ${dH} − ${T.toFixed(2)}·(${dS_kJ}) = <b style="color:${cor}">${dG.toFixed(2)} kJ</b></div>
      <div style="text-align:center"><span class="tag" style="border:1px solid ${cor};color:${cor}">Reação ${espont}</span></div>
      <div class="nota-manual"><b>Caso (Manual Vol. VI):</b> ${caso}</div>
      ${inversao}`;
  }
  document.getElementById("g-calcular").addEventListener("click", gibbsCalcula);
  gH.value = -92; gS.value = -200; gT.value = 25;
  gibbsCalcula();

  /* ---------- 2) Lei de Hess: combinar etapas (Vol. VI) ---------- */
  const hSaida = document.getElementById("hess-resultado");
  const hLista = document.getElementById("hess-etapas");
  let nEtapas = 0;

  function addEtapa(dh) {
    const i = nEtapas++;
    const div = document.createElement("div");
    div.className = "linha-hess";
    div.style.cssText = "display:grid;grid-template-columns:1fr 90px 90px 36px;gap:8px;align-items:center;margin-bottom:8px";
    div.innerHTML = `
      <input type="text" id="he-eq${i}" placeholder="Equação da etapa (opcional)" >
      <input type="number" step="any" id="he-dh${i}" placeholder="ΔH (kJ)" value="${dh ?? ""}">
      <select id="he-mult${i}" title="multiplicador / inverter">
        <option value="1">×1</option><option value="2">×2</option><option value="3">×3</option>
        <option value="0.5">×½</option><option value="-1">inverter (×−1)</option>
        <option value="-2">inverter ×2</option><option value="-0.5">inverter ×½</option>
      </select>
      <button class="btn sec" title="remover" style="padding:6px 10px">✕</button>`;
    div.querySelector("button").addEventListener("click", () => { div.remove(); hessCalcula(); });
    div.querySelectorAll("input,select").forEach(el => el.addEventListener("input", hessCalcula));
    hLista.appendChild(div);
  }

  function hessCalcula() {
    let total = 0, termos = [];
    hLista.querySelectorAll(".linha-hess").forEach(div => {
      const dh = parseFloat(div.querySelector("[id^=he-dh]").value);
      const mult = parseFloat(div.querySelector("[id^=he-mult]").value);
      if (!isNaN(dh)) { total += dh * mult; termos.push(`(${mult}·${dh})`); }
    });
    if (!termos.length) { hSaida.innerHTML = `<div class="aviso-box warn">Adicione etapas com seus ΔH e ajuste multiplicadores/inversões para montar a reação-alvo.</div>`; return; }
    hSaida.innerHTML = `
      <div class="eq">ΔH<sub>reação</sub> = ${termos.join(" + ")} = <b>${total.toFixed(2)} kJ</b></div>
      <div class="nota-manual"><b>Lei de Hess (Manual Vol. VI):</b> ΔH é função de estado — somando as etapas (invertendo troca o sinal, multiplicar a etapa multiplica o ΔH), obtém-se o ΔH da reação global, independente do caminho.</div>`;
  }
  document.getElementById("hess-add").addEventListener("click", () => { addEtapa(); });
  // exemplo inicial: formação do CO2 via duas etapas
  addEtapa(-393.5); addEtapa(-283.0);
  hessCalcula();
})();
