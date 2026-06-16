/* ============================================================================
   app-construtor.js — Construtor de moléculas livre: adicionar átomos,
   arrastar e formar ligações. Verifica valência e mostra a fórmula molecular.
   ============================================================================ */
(function () {
  const svg = document.getElementById("cons-canvas");
  const info = document.getElementById("cons-info");
  const paleta = document.getElementById("cons-paleta");
  if (!svg) return;

  const PALETA = ["H","C","N","O","F","Cl","Br","S","P"];
  const VB = { w: 600, h: 360 };

  let atomos = [];   // {id, sym, x, y}
  let ligacoes = []; // {a, b}  (ids)
  let proxId = 1;
  let modoLig = false;
  let selId = null;       // átomo selecionado no modo ligação
  let arrastando = null;  // {id, dx, dy}

  // paleta de botões
  paleta.innerHTML = PALETA.map(s => {
    const e = elemento(s);
    return `<button class="chip" data-sym="${s}">
      <span class="cat-${e.categoria}" style="display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:middle;margin-right:4px"></span>${s}</button>`;
  }).join("");
  paleta.querySelectorAll("button").forEach(b => b.addEventListener("click", () => addAtomo(b.dataset.sym)));

  function addAtomo(sym) {
    // posição central com pequena dispersão para não empilhar
    const x = VB.w/2 + (Math.random()-0.5)*160;
    const y = VB.h/2 + (Math.random()-0.5)*120;
    atomos.push({ id: proxId++, sym, x, y });
    render();
  }

  // soma as ORDENS das ligações do átomo (dupla conta 2, tripla 3)
  function ligacoesDoAtomo(id) {
    return ligacoes.filter(l => l.a === id || l.b === id).reduce((s,l) => s + (l.ordem||1), 0);
  }

  function coordsSVG(evt) {
    const r = svg.getBoundingClientRect();
    return {
      x: (evt.clientX - r.left) / r.width * VB.w,
      y: (evt.clientY - r.top) / r.height * VB.h
    };
  }

  function render() {
    const linhas = ligacoes.map((l, idx) => {
      const a = atomos.find(x => x.id === l.a), b = atomos.find(x => x.id === l.b);
      if (!a || !b) return "";
      const ordem = l.ordem || 1;
      const dx = b.x-a.x, dy = b.y-a.y, L = Math.hypot(dx,dy) || 1;
      const ux = -dy/L, uy = dx/L, sep = 5;
      const offs = ordem === 1 ? [0] : ordem === 2 ? [-sep,sep] : [-sep*1.6,0,sep*1.6];
      const traços = offs.map(o =>
        `<line x1="${a.x+ux*o}" y1="${a.y+uy*o}" x2="${b.x+ux*o}" y2="${b.y+uy*o}" stroke="#c8d3de" stroke-width="3.5"/>`).join("");
      // linha de clique (larga e transparente) para alternar a ordem
      const hit = `<line class="lig-hit" data-bidx="${idx}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="transparent" stroke-width="16" style="cursor:pointer"/>`;
      return traços + hit;
    }).join("");

    const bolas = atomos.map(at => {
      const e = elemento(at.sym);
      const val = VALENCIA_LIGACAO[at.sym] || 0;
      const usadas = ligacoesDoAtomo(at.id);
      let stroke = "#0e1116";
      if (usadas === val) stroke = "#3fb950";      // valência satisfeita
      else if (usadas > val) stroke = "#f85149";   // excedida
      else stroke = "#f0a020";                     // faltam ligações
      const sel = at.id === selId ? `<circle cx="${at.x}" cy="${at.y}" r="26" fill="none" stroke="#6ea8fe" stroke-width="2" stroke-dasharray="4 3"/>` : "";
      return `${sel}<circle class="atomo-arrasta cat-${e.categoria}" data-id="${at.id}" cx="${at.x}" cy="${at.y}" r="20" stroke="${stroke}" stroke-width="3" style="cursor:${modoLig?'pointer':'grab'}"/>
        <text x="${at.x}" y="${at.y}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-weight="700" font-size="14" style="pointer-events:none">${at.sym}</text>`;
    }).join("");

    svg.innerHTML = linhas + bolas;
    atualizaInfo();
  }

  // fórmula molecular em notação de Hill (C, H, depois alfabético)
  function formulaHill() {
    const cont = {};
    atomos.forEach(a => cont[a.sym] = (cont[a.sym]||0)+1);
    const syms = Object.keys(cont);
    let ordem;
    if (cont.C) {
      ordem = ["C", ...(cont.H?["H"]:[]), ...syms.filter(s=>s!=="C"&&s!=="H").sort()];
    } else {
      ordem = syms.sort();
    }
    return ordem.map(s => s + (cont[s]>1?cont[s]:"")).join("");
  }

  function atualizaInfo() {
    if (!atomos.length) {
      info.innerHTML = `<div class="resultado vazio">Clique nos átomos da paleta para adicioná-los. Arraste para posicionar. Ative <b>Modo ligação</b> e clique em dois átomos para ligá-los. Clique numa <b>ligação</b> para alterná-la entre simples, dupla e tripla.</div>`;
      return;
    }
    const formula = formulaHill();
    const massa = atomos.reduce((s,a)=> s + elemento(a.sym).massa, 0);
    // checagem de valência
    const status = atomos.map(a => {
      const val = VALENCIA_LIGACAO[a.sym]||0, u = ligacoesDoAtomo(a.id);
      return { sym:a.sym, val, u };
    });
    const insatisf = status.filter(s => s.u !== s.val);
    let aviso;
    if (status.some(s => s.u > s.val)) aviso = `<div class="aviso-box err">Há átomo(s) com <b>ligações em excesso</b> (acima da valência usual).</div>`;
    else if (insatisf.length) aviso = `<div class="aviso-box warn">Faltam ligações em ${insatisf.length} átomo(s) — valências livres (laranja). Uma molécula estável tende a ter todas as valências satisfeitas (verde).</div>`;
    else aviso = `<div class="aviso-box good">Todas as valências estão satisfeitas — estrutura coerente! ✓</div>`;

    info.innerHTML = `
      <div class="eq" style="font-size:1.3rem">${formatarFormula(formula)}</div>
      <table class="dados">
        <tr><td>Átomos</td><td>${atomos.length}</td></tr>
        <tr><td>Ligações</td><td>${ligacoes.length}</td></tr>
        <tr><td>Massa molecular</td><td>${massa.toFixed(2)} u</td></tr>
      </table>
      ${aviso}
      <div class="nota-manual">Valências usuais: H 1 · O 2 · N 3 · C 4 · halogênios 1 · S 2 · P 3.
        Borda <span style="color:#3fb950">verde</span> = satisfeita, <span style="color:#f0a020">laranja</span> = falta ligação, <span style="color:#ff9492">vermelha</span> = excesso.
        Clique numa ligação para torná-la dupla/tripla (conta 2/3 na valência).</div>`;
  }

  // interações de ponteiro (delegação no SVG)
  svg.addEventListener("pointerdown", e => {
    // clique numa ligação alterna a ordem (simples → dupla → tripla → simples)
    const hit = e.target.closest(".lig-hit");
    if (hit) {
      const l = ligacoes[parseInt(hit.dataset.bidx, 10)];
      if (l) { l.ordem = (l.ordem || 1) % 3 + 1; render(); }
      return;
    }
    const alvo = e.target.closest(".atomo-arrasta");
    if (!alvo) return;
    const id = parseInt(alvo.dataset.id, 10);
    if (modoLig) {
      if (selId === null) { selId = id; render(); }
      else if (selId === id) { selId = null; render(); }
      else {
        // cria ligação se ainda não existe
        const existe = ligacoes.some(l => (l.a===selId&&l.b===id)||(l.a===id&&l.b===selId));
        if (!existe) ligacoes.push({ a: selId, b: id, ordem: 1 });
        selId = null; render();
      }
    } else {
      const at = atomos.find(x => x.id === id);
      const p = coordsSVG(e);
      arrastando = { id, dx: p.x - at.x, dy: p.y - at.y };
      svg.setPointerCapture(e.pointerId);
    }
  });
  svg.addEventListener("pointermove", e => {
    if (!arrastando) return;
    const at = atomos.find(x => x.id === arrastando.id);
    const p = coordsSVG(e);
    at.x = Math.max(20, Math.min(VB.w-20, p.x - arrastando.dx));
    at.y = Math.max(20, Math.min(VB.h-20, p.y - arrastando.dy));
    render();
  });
  svg.addEventListener("pointerup", () => { arrastando = null; });
  svg.addEventListener("pointerleave", () => { arrastando = null; });

  // controles
  const btnModo = document.getElementById("cons-modo");
  btnModo.addEventListener("click", () => {
    modoLig = !modoLig; selId = null;
    btnModo.classList.toggle("sec", !modoLig);
    btnModo.textContent = modoLig ? "● Modo ligação (clique 2 átomos)" : "Modo ligação";
    render();
  });
  document.getElementById("cons-limpar").addEventListener("click", () => {
    atomos = []; ligacoes = []; selId = null; render();
  });
  document.getElementById("cons-desfazer").addEventListener("click", () => {
    if (ligacoes.length) ligacoes.pop();
    else if (atomos.length) { const r = atomos.pop(); ligacoes = ligacoes.filter(l=>l.a!==r.id&&l.b!==r.id); }
    selId = null; render();
  });
  // molécula-exemplo inicial: água
  document.getElementById("cons-exemplo").addEventListener("click", () => {
    atomos = [
      { id: 1, sym:"O", x: 300, y: 160 },
      { id: 2, sym:"H", x: 230, y: 230 },
      { id: 3, sym:"H", x: 370, y: 230 }
    ];
    ligacoes = [{a:1,b:2,ordem:1},{a:1,b:3,ordem:1}];
    proxId = 4; selId = null; render();
  });

  render();
})();
