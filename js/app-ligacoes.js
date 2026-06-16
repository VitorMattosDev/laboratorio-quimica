/* ============================================================================
   app-ligacoes.js — Construtor de ligações intramoleculares + moléculas (VSEPR,
   polaridade) e forças intermoleculares. Manual Vol. III.
   ============================================================================ */
(function () {
  /* ---------- 1) Classificador de ligação entre dois átomos (ΔEN) ---------- */
  const selA = document.getElementById("lig-a");
  const selB = document.getElementById("lig-b");
  const saidaLig = document.getElementById("lig-resultado");
  if (!selA) return;

  // popular selects com elementos que têm EN
  const comEN = ELEMENTOS.filter(e => e.en !== null).sort((x, y) => x.numero - y.numero);
  function popular(sel, padrao) {
    sel.innerHTML = comEN.map(e =>
      `<option value="${e.simbolo}" ${e.simbolo === padrao ? "selected" : ""}>${e.simbolo} — ${e.nome} (EN ${e.en.toFixed(2)})</option>`
    ).join("");
  }
  popular(selA, "H");
  popular(selB, "Cl");

  function classificarLigacao() {
    const a = elemento(selA.value), b = elemento(selB.value);
    const dEN = Math.abs(a.en - b.en);
    let tipo, tagClass, explica;

    const ambosMetais = a.metal && b.metal;
    if (ambosMetais) {
      tipo = "Ligação metálica";
      tagClass = "ionica";
      explica = "Dois metais: os elétrons de valência formam um 'mar de elétrons' deslocalizado (ligação metálica), não um par localizado.";
    } else if (dEN === 0) {
      tipo = "Covalente apolar";
      tagClass = "apolar";
      explica = "Átomos de mesma eletronegatividade compartilham o par igualmente — sem dipolo (ex.: H–H, Cl–Cl).";
    } else if (dEN < LIMIAR_IONICA) {
      tipo = "Covalente polar";
      tagClass = "polar";
      explica = `Eletronegatividades diferentes: o par é atraído para o átomo mais eletronegativo (${a.en > b.en ? a.simbolo : b.simbolo}), criando um dipolo δ⁺/δ⁻.`;
    } else {
      tipo = "Iônica";
      tagClass = "ionica";
      explica = `ΔEN ≥ ${LIMIAR_IONICA.toFixed(1)}: a diferença é tão grande que há transferência efetiva de elétron(s) — forma-se um cátion e um ânion (atração eletrostática).`;
    }

    const maisEN = a.en >= b.en ? a : b;
    const menosEN = a.en >= b.en ? b : a;

    saidaLig.innerHTML = `
      <div class="dipolo">
        <div class="atomo-bola cat-${menosEN.categoria}">${menosEN.simbolo}
          ${dEN > 0 ? '<span class="delta">δ⁺</span>' : ''}</div>
        <div class="lig" title="par de elétrons compartilhado"></div>
        <div class="atomo-bola cat-${maisEN.categoria}">${maisEN.simbolo}
          ${dEN > 0 ? '<span class="delta" style="color:var(--acento-2)">δ⁻</span>' : ''}</div>
      </div>
      <div style="text-align:center;margin:8px 0">
        <span class="tag ${tagClass}">${tipo}</span>
        <span style="margin-left:10px;color:var(--txt-2)">ΔEN = <b style="color:var(--txt)">${dEN.toFixed(2)}</b></span>
      </div>
      <p style="margin:10px 0 0">${explica}</p>
      <div class="nota-manual">
        <b>Critério do Manual (Vol. III):</b> ΔEN = 0 → covalente apolar · 0 &lt; ΔEN &lt; 1,7 → covalente polar · ΔEN ≥ 1,7 → iônica.
        A polaridade da <i>ligação</i> não basta para a polaridade da <i>molécula</i> — a geometria decide (veja o explorador ao lado).
      </div>`;
  }
  selA.addEventListener("change", classificarLigacao);
  selB.addEventListener("change", classificarLigacao);
  document.getElementById("lig-trocar").addEventListener("click", () => {
    const t = selA.value; selA.value = selB.value; selB.value = t; classificarLigacao();
  });
  classificarLigacao();

  /* ---------- 2) Explorador de moléculas (VSEPR + polaridade + SVG) -------- */
  const chipsMol = document.getElementById("mol-chips");
  const saidaMol = document.getElementById("mol-resultado");

  chipsMol.innerHTML = MOLECULAS.map((m, i) =>
    `<div class="chip" data-i="${i}">${formatarFormula(m.formula)}</div>`).join("");
  chipsMol.querySelectorAll(".chip").forEach(ch => {
    ch.addEventListener("click", () => {
      chipsMol.querySelectorAll(".chip").forEach(c => c.classList.remove("sel"));
      ch.classList.add("sel");
      mostrarMolecula(MOLECULAS[+ch.dataset.i]);
    });
  });

  // posições dos ligantes em torno do átomo central (geometria VSEPR)
  function geometria(m) {
    const v = VSEPR[m.geomKey];
    const cx = 160, cy = 120, R = 70;
    let pos = [];
    const n = m.ligantes.length;
    const geom = v.geom;
    if (m.geomKey === "2-0") pos = [[cx - R, cy], [cx + R, cy]];
    else if (geom === "Angular") {
      const ang = m.geomKey === "4-2" ? 52 : 60;
      pos = [
        [cx - R * Math.sin(ang * Math.PI/180), cy + R * Math.cos(ang*Math.PI/180)],
        [cx + R * Math.sin(ang * Math.PI/180), cy + R * Math.cos(ang*Math.PI/180)]
      ];
    } else if (geom === "Trigonal plana") {
      pos = [0,1,2].map(k => { const a = (-90 + k*120) * Math.PI/180; return [cx + R*Math.cos(a), cy + R*Math.sin(a)]; });
    } else if (geom === "Piramidal") {
      pos = [0,1,2].map(k => { const a = (90 + k*120) * Math.PI/180; return [cx + R*Math.cos(a), cy + R*Math.sin(a)*0.7 + 18]; });
    } else if (geom === "Tetraédrica") {
      pos = [[cx, cy - R],[cx + R*0.95, cy + R*0.55],[cx - R*0.95, cy + R*0.55],[cx, cy + R*0.4]].slice(0, n);
    } else {
      pos = [0,1,2,3,4,5].slice(0,n).map(k => { const a = (k * 2*Math.PI/n); return [cx + R*Math.cos(a), cy + R*Math.sin(a)]; });
    }
    return { cx, cy, R, pos };
  }

  // dois pontos (par de elétrons) centrados no ângulo `ang`, ao redor de (x,y)
  function parDots(x, y, ang, raio, cor) {
    const px = Math.cos(ang) * raio, py = Math.sin(ang) * raio;
    const perp = ang + Math.PI/2, d = 4;
    const dots = [[-d,0],[d,0]].map(o => {
      const dx = x + px + Math.cos(perp)*o[0], dy = y + py + Math.sin(perp)*o[0];
      return `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.6" fill="${cor}"/>`;
    });
    return dots.join("");
  }

  // escolhe `qtd` direções (rad) afastadas das direções de ligação `usadas`
  function slotsLivres(usadas, qtd) {
    const cand = [];
    for (let i = 0; i < 12; i++) cand.push(i * Math.PI/6);
    cand.sort((a,b) => dist(b,usadas) - dist(a,usadas)); // mais longe primeiro
    function dist(a, arr){ return arr.length ? Math.min(...arr.map(u => Math.abs(Math.atan2(Math.sin(a-u), Math.cos(a-u))))) : Math.PI; }
    const escolhidos = [];
    for (const c of cand) {
      if (escolhidos.length >= qtd) break;
      if (escolhidos.every(e => Math.abs(Math.atan2(Math.sin(c-e), Math.cos(c-e))) > 0.5)) escolhidos.push(c);
    }
    return escolhidos;
  }

  // estrutura de Lewis: ligações (ordem) + pares isolados como pontos
  function lewisSVG(m) {
    const { cx, cy, pos } = geometria(m);
    const iso = parseInt(m.geomKey.split("-")[1], 10); // pares isolados no central
    const bondOrders = (LEWIS_EXTRA[m.formula] && LEWIS_EXTRA[m.formula].bondOrders) || m.ligantes.map(() => 1);
    const catC = elemento(m.central) ? `cat-${elemento(m.central).categoria}` : "atom-c";

    // ligações com ordem (1=simples, 2=dupla, 3=tripla)
    const bonds = pos.map((p, k) => {
      const ordem = bondOrders[k] || 1;
      const dx = p[0]-cx, dy = p[1]-cy, L = Math.hypot(dx,dy);
      const ux = -dy/L, uy = dx/L; // perpendicular unitário
      const linhas = [];
      const sep = 4;
      const offs = ordem === 1 ? [0] : ordem === 2 ? [-sep, sep] : [-sep*1.4, 0, sep*1.4];
      for (const o of offs)
        linhas.push(`<line class="bond" x1="${(cx+ux*o).toFixed(1)}" y1="${(cy+uy*o).toFixed(1)}" x2="${(p[0]+ux*o).toFixed(1)}" y2="${(p[1]+uy*o).toFixed(1)}" stroke-width="2.5"/>`);
      return linhas.join("");
    }).join("");

    // pares isolados do átomo central (em slots livres das ligações)
    const angsLig = pos.map(p => Math.atan2(p[1]-cy, p[0]-cx));
    const slotsC = slotsLivres(angsLig, iso);
    const lpCentral = slotsC.map(a => parDots(cx, cy, a, 30, "#f0a020")).join("");

    // pares isolados dos terminais (4 - ordem; H = 0)
    const lpTerm = pos.map((p, k) => {
      const sym = m.ligantes[k];
      if (sym === "H") return "";
      const lp = Math.max(0, 4 - (bondOrders[k] || 1));
      const inwards = Math.atan2(cy - p[1], cx - p[0]); // direção para o centro (ocupada)
      const slots = slotsLivres([inwards], lp);
      return slots.map(a => parDots(p[0], p[1], a, 24, "#6ea8fe")).join("");
    }).join("");

    const atomos = pos.map((p, k) => {
      const el = elemento(m.ligantes[k]); const c = el ? el.categoria : "ametal";
      return `<circle cx="${p[0]}" cy="${p[1]}" r="18" class="cat-${c}" style="stroke:#0e1116;stroke-width:2"/>
              <text class="atom-label" x="${p[0]}" y="${p[1]}" font-size="13">${m.ligantes[k]}</text>`;
    }).join("");

    return `<svg class="mol-svg" viewBox="0 0 320 240">
      ${bonds}
      <circle cx="${cx}" cy="${cy}" r="24" class="${catC}" style="stroke:#0e1116;stroke-width:2"/>
      <text class="atom-label" x="${cx}" y="${cy}" font-size="17">${m.central}</text>
      ${atomos}${lpCentral}${lpTerm}
      <text x="12" y="232" fill="#f0a020" font-size="10">● par isolado (central)</text>
      <text x="180" y="232" fill="#6ea8fe" font-size="10">● par isolado (terminal)</text>
    </svg>`;
  }

  function svgMolecula(m) {
    const { cx, cy, R, pos } = geometria(m);
    const cat = elemento(m.central) ? `cat-${elemento(m.central).categoria}` : "atom-c";
    const posLigantes = pos;
    const bonds = posLigantes.map(p => `<line class="bond" x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}"/>`).join("");
    const atomos = posLigantes.map((p, k) => {
      const el = elemento(m.ligantes[k]);
      const c = el ? el.categoria : "ametal";
      return `<circle cx="${p[0]}" cy="${p[1]}" r="20" class="cat-${c}" style="stroke:#0e1116;stroke-width:2"/>
              <text class="atom-label" x="${p[0]}" y="${p[1]}" font-size="14">${m.ligantes[k]}</text>`;
    }).join("");
    const setaDipolo = m.polar
      ? `<line x1="${cx}" y1="${cy+R+24}" x2="${cx}" y2="${cy+R+4}" stroke="#f0a020" stroke-width="3" marker-end="url(#arr)"/>
         <text x="${cx}" y="${cy+R+40}" class="atom-label" fill="#f0a020" font-size="11">μ resultante</text>`
      : `<text x="${cx}" y="${cy+R+40}" class="atom-label" fill="#7ee787" font-size="11">dipolos se cancelam (μ=0)</text>`;
    return `<svg class="mol-svg" viewBox="0 0 320 260">
      <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill="#f0a020"/></marker></defs>
      ${bonds}
      <circle cx="${cx}" cy="${cy}" r="26" class="${cat}" style="stroke:#0e1116;stroke-width:2"/>
      <text class="atom-label" x="${cx}" y="${cy}" font-size="18">${m.central}</text>
      ${atomos}${setaDipolo}
    </svg>`;
  }

  let modoLewis = false;
  let molAtual = null;
  function mostrarMolecula(m) {
    molAtual = m;
    const v = VSEPR[m.geomKey];
    const [dom, iso] = m.geomKey.split("-");
    const ressonancia = LEWIS_EXTRA[m.formula] && LEWIS_EXTRA[m.formula].ressonancia;
    saidaMol.innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;justify-content:center;margin-bottom:6px">
        <span style="font-size:1.4rem;font-weight:700">${formatarFormula(m.formula)}</span>
        <span style="color:var(--txt-2)">— ${m.nome}</span>
      </div>
      <div style="display:flex;gap:6px;justify-content:center;margin-bottom:4px">
        <button class="btn sec" id="btn-geom" style="padding:5px 12px;font-size:.82rem">Geometria 3D</button>
        <button class="btn sec" id="btn-lewis" style="padding:5px 12px;font-size:.82rem">Estrutura de Lewis</button>
      </div>
      <div id="mol-svg-wrap">${modoLewis ? lewisSVG(m) : svgMolecula(m)}</div>
      ${modoLewis && ressonancia ? `<div style="text-align:center;color:var(--txt-2);font-size:.78rem">(estrutura de ressonância — as ligações são equivalentes)</div>` : ""}
      <div class="props" style="margin-top:6px">
        <div class="item"><div class="rotulo">Geometria molecular</div><div class="valor">${v.geom}</div></div>
        <div class="item"><div class="rotulo">Ângulo de ligação</div><div class="valor">${v.angulo}</div></div>
        <div class="item"><div class="rotulo">Domínios eletrônicos</div><div class="valor">${dom} (${iso} par(es) isolado(s))</div></div>
        <div class="item"><div class="rotulo">Polaridade</div><div class="valor">
          <span class="tag ${m.polar ? "polar" : "apolar"}">${m.polar ? "Polar" : "Apolar"}</span></div></div>
      </div>
      <div class="nota-manual"><b>Por quê:</b> ${m.nota}</div>`;

    const bg = document.getElementById("btn-geom"), bl = document.getElementById("btn-lewis");
    (modoLewis ? bl : bg).classList.remove("sec");
    bg.addEventListener("click", () => { if (modoLewis) { modoLewis = false; mostrarMolecula(molAtual); } });
    bl.addEventListener("click", () => { if (!modoLewis) { modoLewis = true; mostrarMolecula(molAtual); } });
  }

  // seleção inicial: água
  const idxAgua = MOLECULAS.findIndex(m => m.formula === "H2O");
  chipsMol.querySelector(`[data-i="${idxAgua}"]`).classList.add("sel");
  mostrarMolecula(MOLECULAS[idxAgua]);

  /* ---------- 3) Forças intermoleculares (Manual Vol. III, cap. 7) -------- */
  const selInter = document.getElementById("inter-selecao");
  const saidaInter = document.getElementById("inter-resultado");
  selInter.innerHTML = MOLECULAS.map((m, i) =>
    `<option value="${i}">${m.formula} — ${m.nome}</option>`).join("");

  function decidirForca(m) {
    // árvore de decisão do Manual
    const passos = [];
    passos.push(`A molécula é polar? <b>${m.polar ? "Sim" : "Não"}</b>`);
    if (!m.polar) {
      passos.push("→ Atua apenas a <b>dispersão de London</b> (única força entre moléculas apolares).");
      return { forca: "dispersao", passos };
    }
    const temH = m.ligantes.includes("H") && ["O","N","F"].includes(m.central);
    passos.push(`Há H ligado a F, O ou N? <b>${temH ? "Sim" : "Não"}</b>`);
    if (temH) passos.push("→ <b>Ligação de hidrogênio</b> (a mais forte das intermoleculares).");
    else passos.push("→ <b>Dipolo-dipolo</b> (+ dispersão).");
    return { forca: temH ? "hidrogenio" : "dipolo", passos };
  }

  function mostrarInter() {
    const m = MOLECULAS[+selInter.value];
    const { forca, passos } = decidirForca(m);
    // comparação de PEB com 3 moléculas de referência ordenadas
    const refs = [MOLECULAS.find(x=>x.formula==="CH4"), MOLECULAS.find(x=>x.formula==="HCl"), MOLECULAS.find(x=>x.formula==="H2O"), m];
    const unicos = [...new Map(refs.map(x=>[x.formula,x])).values()].sort((a,b)=>a.peb-b.peb);
    const minP = Math.min(...unicos.map(x=>x.peb)), maxP = Math.max(...unicos.map(x=>x.peb));
    const barras = unicos.map(x => {
      const t = (x.peb - minP) / ((maxP - minP) || 1);
      const destaque = x.formula === m.formula ? "background:linear-gradient(90deg,var(--aviso),#f0a020)" : "";
      return `<div class="linha-peb">
        <span>${formatarFormula(x.formula)}</span>
        <div class="trilho"><div class="preench" style="width:${10+t*90}%;${destaque}"></div></div>
        <span>${x.peb} °C</span></div>`;
    }).join("");

    saidaInter.innerHTML = `
      <div style="text-align:center;margin-bottom:8px">
        <span class="tag ${m.polar?"polar":"apolar"}">${m.polar?"Polar":"Apolar"}</span>
        <span class="tag ok" style="margin-left:8px">${FORCA_LABEL[forca]}</span>
      </div>
      <div style="font-weight:600;margin-top:6px">Árvore de decisão</div>
      <ul class="passos">${passos.map(p=>`<li>${p}</li>`).join("")}</ul>
      <div style="font-weight:600;margin-top:14px">Ponto de ebulição (comparação)</div>
      <div class="barra-peb">${barras}</div>
      <div class="nota-manual">${m.nota} <br>
        <b>Regra do Manual:</b> quanto mais forte a força intermolecular predominante, mais alto o ponto de ebulição.</div>`;
  }
  selInter.addEventListener("change", mostrarInter);
  mostrarInter();

  /* ---------- navegação cruzada vinda da tabela periódica ---------- */
  window.LAB = window.LAB || {};
  window.LAB.irParaLigacoes = function (sym) {
    window.LAB.abrirAba("ligacoes");
    if (elemento(sym) && elemento(sym).en !== null) { selA.value = sym; classificarLigacao(); }
  };
})();
