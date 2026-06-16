/* ============================================================================
   app-organica.js — Funções orgânicas: identificador por grupo funcional e
   tabela de referência. Manual Vol. X.
   ============================================================================ */
(function () {
  const grade = document.getElementById("org-funcoes");
  const detalhe = document.getElementById("org-detalhe");
  if (!grade) return;

  // cartões das funções
  grade.innerHTML = FUNCOES_ORGANICAS.map((f, i) =>
    `<div class="chip" data-i="${i}" style="border-left:4px solid ${f.cor}">${f.nome}</div>`).join("");
  grade.querySelectorAll(".chip").forEach(ch => ch.addEventListener("click", () => {
    grade.querySelectorAll(".chip").forEach(c => c.classList.remove("sel"));
    ch.classList.add("sel");
    mostrar(FUNCOES_ORGANICAS[+ch.dataset.i]);
  }));

  function mostrar(f) {
    detalhe.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
        <div class="big-sym" style="background:${f.cor};width:64px;height:64px;font-size:1.6rem">${f.nome[0]}</div>
        <div><div style="font-size:1.25rem;font-weight:700">${f.nome}</div>
          <div style="color:var(--txt-2)">Sufixo IUPAC: ${f.sufixo}</div></div>
      </div>
      <div class="props">
        <div class="item"><div class="rotulo">Grupo funcional</div><div class="valor">${f.grupo}</div></div>
        <div class="item"><div class="rotulo">Exemplo</div><div class="valor">${f.exemplo}</div></div>
        <div class="item"><div class="rotulo">Fórmula</div><div class="valor">${formatarFormula(f.formula)}</div></div>
        <div class="item"><div class="rotulo">Estrutura</div><div class="valor">${f.estrutura ? formatarFormula(f.estrutura) : "—"}</div></div>
      </div>
      <div class="nota-manual"><b>Como reconhecer:</b> ${f.regra}</div>`;
  }
  grade.querySelector('[data-i="1"]').classList.add("sel"); // álcool
  mostrar(FUNCOES_ORGANICAS[1]);

  /* ---------- Identificador por estrutura digitada ---------- */
  const inp = document.getElementById("org-input");
  const idSaida = document.getElementById("org-id-resultado");

  // regras heurísticas sobre a estrutura condensada digitada (ex.: CH3-COOH).
  // Trabalha na string compacta em maiúsculas (sem hífens/espaços); a ordem vai
  // do grupo MAIS específico ao mais geral, pois muitos compartilham "CO"/"O".
  function identificar(txt) {
    const aromatico = /C6H5|BENZ|FENIL|PH/i.test(txt);
    const s = txt.replace(/[\s\-]/g, "").toUpperCase();
    if (!s) return null;
    if (/CONH2|CONH|CON\(/.test(s))           return byName("Amida");
    if (/COOH|HOOC/.test(s))                  return byName("Ácido carboxílico");
    if (/COO[C(0-9]/.test(s))                 return byName("Éster");
    if (/CHO/.test(s))                        return byName("Aldeído");
    if (/[A-Z0-9]CO[A-Z]/.test(s))            return byName("Cetona");   // carbonila entre carbonos
    if (/NH2|NH[A-Z]|N\(/.test(s))            return byName("Amina");
    if (/OH/.test(s))                         return byName(aromatico ? "Fenol" : "Álcool");
    if (/[A-Z0-9]O[A-Z]/.test(s))             return byName("Éter");     // O entre carbonos, sem OH
    if (/^[CH0-9()]+$/.test(s))               return byName("Hidrocarboneto");
    return null;
  }
  function byName(n){ return FUNCOES_ORGANICAS.find(f => f.nome === n); }

  function rodarId() {
    const f = identificar(inp.value);
    if (!f) {
      idSaida.innerHTML = `<div class="aviso-box warn">Não reconheci o grupo. Use estrutura condensada, ex.: <code class="inline">CH3-COOH</code>, <code class="inline">CH3-CH2-OH</code>, <code class="inline">CH3-CO-CH3</code>, <code class="inline">CH3-O-CH3</code>, <code class="inline">CH3-NH2</code>.</div>`;
      return;
    }
    idSaida.innerHTML = `
      <div style="text-align:center;margin-bottom:6px"><span class="tag ok" style="background:${f.cor}33;border-color:${f.cor};color:#fff">${f.nome}</span></div>
      <div class="props">
        <div class="item"><div class="rotulo">Grupo funcional</div><div class="valor">${f.grupo}</div></div>
        <div class="item"><div class="rotulo">Sufixo</div><div class="valor">${f.sufixo}</div></div>
      </div>
      <div class="nota-manual"><b>Regra (Manual Vol. X):</b> ${f.regra} A função — não o tamanho da cadeia — dita o comportamento químico.</div>`;
  }
  document.getElementById("org-identificar").addEventListener("click", rodarId);
  inp.addEventListener("keydown", e => { if (e.key === "Enter") rodarId(); });
  // exemplos rápidos
  document.querySelectorAll("[data-org]").forEach(b => b.addEventListener("click", () => { inp.value = b.dataset.org; rodarId(); }));
  inp.value = "CH3-COOH";
  rodarId();
})();
