/* ============================================================================
   app-tabela.js — Tabela Periódica interativa (Manual Vol. II)
   ============================================================================ */
(function () {
  const grade = document.getElementById("tabela-periodica");
  const detalhe = document.getElementById("detalhe-elemento");
  if (!grade) return;

  // Calcula posição (linha, coluna) de cada elemento na grade 18 colunas
  function posicao(e) {
    if (e.categoria === "lantanideo" && e.numero >= 58 && e.numero <= 71)
      return { linha: 9, col: 3 + (e.numero - 57) }; // Ce..Lu na linha f
    if (e.categoria === "actinideo" && e.numero >= 90 && e.numero <= 103)
      return { linha: 10, col: 3 + (e.numero - 89) };
    if (e.numero === 57) return { linha: 6, col: 3 };  // La (mostra na linha principal)
    if (e.numero === 89) return { linha: 7, col: 3 };  // Ac
    return { linha: e.periodo, col: e.grupo };
  }

  function montarTabela() {
    grade.innerHTML = "";
    // posiciona elementos
    ELEMENTOS.forEach(e => {
      const { linha, col } = posicao(e);
      const cel = document.createElement("div");
      cel.className = `celula cat-${e.categoria}`;
      cel.style.gridRow = linha;
      cel.style.gridColumn = col;
      cel.dataset.sym = e.simbolo;
      cel.innerHTML = `<span class="z">${e.numero}</span>
        <span class="sym">${e.simbolo}</span>
        <span class="nm">${e.nome}</span>`;
      cel.addEventListener("click", () => selecionar(e.simbolo));
      grade.appendChild(cel);
    });
    // marcadores 57-71 / 89-103
    const ph1 = document.createElement("div");
    ph1.className = "celula placeholder";
    ph1.style.gridRow = 9; ph1.style.gridColumn = 2; ph1.textContent = "Lantanídeos";
    const ph2 = document.createElement("div");
    ph2.className = "celula placeholder";
    ph2.style.gridRow = 10; ph2.style.gridColumn = 2; ph2.textContent = "Actinídeos";
    grade.appendChild(ph1); grade.appendChild(ph2);
  }

  let simSel = null;
  function selecionar(sym) {
    simSel = sym;
    document.querySelectorAll(".celula.realce").forEach(c => c.classList.remove("realce"));
    const cel = grade.querySelector(`[data-sym="${sym}"]`);
    if (cel) cel.classList.add("realce");
    mostrarDetalhe(elemento(sym));
  }

  function mostrarDetalhe(e) {
    const enTxt = e.en === null ? "—" : e.en.toFixed(2);
    detalhe.innerHTML = `
      <div class="cabeca">
        <div class="big-sym cat-${e.categoria}">${e.simbolo}</div>
        <div>
          <div style="font-size:1.3rem;font-weight:700">${e.nome}</div>
          <div style="color:var(--txt-2)">Z = ${e.numero} · ${e.categoriaLabel}</div>
          <div class="tag ${e.metal ? "ionica" : "apolar"}" style="margin-top:6px">${e.metal ? "Metal" : "Não metal / semimetal"}</div>
        </div>
      </div>
      <div class="props">
        <div class="item"><div class="rotulo">Massa atômica</div><div class="valor">${e.massa} u</div></div>
        <div class="item"><div class="rotulo">Eletronegatividade</div><div class="valor">${enTxt}</div></div>
        <div class="item"><div class="rotulo">Grupo</div><div class="valor">${e.grupo ?? "f (bloco)"}</div></div>
        <div class="item"><div class="rotulo">Período</div><div class="valor">${e.periodo}</div></div>
        <div class="item"><div class="rotulo">Elétrons de valência</div><div class="valor">${e.valencia}</div></div>
        <div class="item"><div class="rotulo">Configuração</div><div class="valor" style="font-size:.85rem">${e.config}</div></div>
      </div>
      <div class="nota-manual">
        <b>Tendências periódicas</b> — Raio atômico: ${PROP_PERIODICAS.raio}
        Eletronegatividade: ${PROP_PERIODICAS.en}
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn sec" onclick="LAB.irParaLigacoes('${e.simbolo}')">Usar nas Ligações →</button>
      </div>`;
  }

  // Filtro/realce por busca e por propriedade
  const busca = document.getElementById("tp-busca");
  if (busca) busca.addEventListener("input", () => {
    const q = busca.value.trim().toLowerCase();
    grade.querySelectorAll(".celula:not(.placeholder)").forEach(cel => {
      const e = elemento(cel.dataset.sym);
      const match = !q || e.simbolo.toLowerCase().startsWith(q) ||
        e.nome.toLowerCase().includes(q) || String(e.numero) === q;
      cel.classList.toggle("apagada", !match);
    });
  });

  // Realce por categoria via legenda
  document.querySelectorAll("#legenda-tp span").forEach(sp => {
    sp.addEventListener("click", () => {
      const cat = sp.dataset.cat;
      const jaAtivo = sp.classList.contains("ativo-leg");
      document.querySelectorAll("#legenda-tp span").forEach(s => s.classList.remove("ativo-leg"));
      grade.querySelectorAll(".celula:not(.placeholder)").forEach(cel => {
        const e = elemento(cel.dataset.sym);
        cel.classList.toggle("apagada", !jaAtivo && e.categoria !== cat);
      });
      if (!jaAtivo) sp.classList.add("ativo-leg");
    });
  });

  // gradiente de eletronegatividade (mapa de calor)
  const btnEN = document.getElementById("tp-mapa-en");
  let mapaEN = false;
  if (btnEN) btnEN.addEventListener("click", () => {
    mapaEN = !mapaEN;
    btnEN.classList.toggle("sec", !mapaEN);
    grade.querySelectorAll(".celula:not(.placeholder)").forEach(cel => {
      const e = elemento(cel.dataset.sym);
      if (mapaEN) {
        if (e.en === null) { cel.style.background = "#30363d"; }
        else {
          const t = (e.en - 0.7) / (3.98 - 0.7); // 0..1
          const r = Math.round(40 + t * 200), g = Math.round(120 - t * 80), b = Math.round(180 - t * 140);
          cel.style.background = `rgb(${r},${g},${b})`;
        }
      } else {
        cel.style.background = "";
      }
    });
    btnEN.textContent = mapaEN ? "Cores por categoria" : "Mapa de eletronegatividade";
  });

  montarTabela();
  selecionar("C"); // seleção inicial

  // expõe para navegação cruzada
  window.LAB = window.LAB || {};
  window.LAB.selecionarElemento = selecionar;
})();
