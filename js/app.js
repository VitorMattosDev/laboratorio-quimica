/* ============================================================================
   app.js — Navegação por abas do Laboratório Virtual
   ============================================================================ */
(function () {
  window.LAB = window.LAB || {};

  const botoes = document.querySelectorAll("nav.abas button");
  const telas = document.querySelectorAll(".tela");

  function abrirAba(id) {
    botoes.forEach(b => b.classList.toggle("ativa", b.dataset.aba === id));
    telas.forEach(t => t.classList.toggle("ativa", t.id === "tela-" + id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  botoes.forEach(b => b.addEventListener("click", () => abrirAba(b.dataset.aba)));
  window.LAB.abrirAba = abrirAba;

  // navegação cruzada: ir para ligações com elemento selecionado já tratada em app-ligacoes
  abrirAba("inicio");
})();
