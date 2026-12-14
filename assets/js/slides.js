/* Motor de slides em HTML puro · Prof. Rodrigo Lyra
   O slide tem sempre 1280 x 720 px e é ampliado ou reduzido por inteiro para caber na janela.
   Teclas: → / espaço avançam · ← volta · F tela cheia · T cronômetro · Home/End · Esc fecha
   Para salvar em PDF: Ctrl+P (cada slide vira uma página). */
(function () {
  var deck = document.querySelector(".deck");
  var palco = document.querySelector(".palco");
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  if (!slides.length || !deck) return;
  var atual = 0;
  var barra = document.querySelector(".s-barra i");
  var contador = document.querySelector(".s-contador");
  var relogio = document.querySelector(".s-relogio");

  // Escala: cabe inteiro na área disponível, deixando espaço para as setas laterais
  function escalar() {
    var largura = window.innerWidth, altura = palco.clientHeight;
    var toque = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    var margem = (largura > 640 && !toque) ? 140 : 16;
    var s = Math.min((largura - margem) / 1280, (altura - 24) / 720);
    deck.style.transform = "translate(-50%, -50%) scale(" + Math.max(s, 0.1) + ")";
  }
  window.addEventListener("resize", escalar);
  escalar();

  // Código longo: diminui a letra só daquele bloco até a linha mais comprida caber (mínimo 15 px)
  function ajustarCodigo() {
    slides.forEach(function (s) {
      var blocos = s.querySelectorAll("pre");
      if (!blocos.length) return;
      var antes = s.getAttribute("style") || "";
      s.style.display = "flex"; s.style.visibility = "hidden";
      blocos.forEach(function (pre) {
        pre.style.fontSize = "";
        var t = parseFloat(getComputedStyle(pre).fontSize);
        while (pre.scrollWidth > pre.clientWidth + 1 && t > 15) { t -= 1; pre.style.fontSize = t + "px"; }
      });
      if (antes) s.setAttribute("style", antes); else s.removeAttribute("style");
    });
  }
  ajustarCodigo();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarCodigo);

  // Segurança: se o conteúdo de um slide passar da área útil, reduz só o corpo daquele slide
  function caber(s) {
    var corpo = s.querySelector(".corpo");
    if (!corpo) return;
    corpo.style.transform = ""; corpo.style.transformOrigin = "top center";
    var limite = s.clientHeight - 56; // acima do rodapé
    var r = corpo.getBoundingClientRect(), rs = s.getBoundingClientRect();
    var escala = rs.height / 720 || 1;
    var fundo = (r.bottom - rs.top) / escala;
    if (fundo > limite) {
      var topo = (r.top - rs.top) / escala;
      var f = Math.max(0.72, (limite - topo) / (fundo - topo));
      corpo.style.transform = "scale(" + f + ")";
    }
  }

  function fragmentos(s) { return s.querySelectorAll(".fragmento"); }
  function ocultos(s) { return s.querySelectorAll(".fragmento:not(.visivel)"); }

  function estadoBotoes() {
    var fimFrag = !ocultos(slides[atual]).length;
    document.querySelectorAll(".s-nav.prox").forEach(function (b) { b.disabled = atual === slides.length - 1 && fimFrag; });
    document.querySelectorAll(".s-nav.ant").forEach(function (b) { b.disabled = atual === 0 && !slides[0].querySelector(".fragmento.visivel"); });
  }

  function mostrar(i, doFim) {
    if (i < 0 || i >= slides.length) return;
    slides[atual].classList.remove("ativo");
    atual = i;
    var s = slides[atual];
    s.classList.add("ativo");
    fragmentos(s).forEach(function (f) { f.classList.toggle("visivel", !!doFim); });
    caber(s);
    if (barra) barra.style.width = (100 * (atual + 1) / slides.length) + "%";
    if (contador) contador.textContent = (atual + 1) + " / " + slides.length;
    if (history.replaceState) history.replaceState(null, "", "#" + (atual + 1));
    estadoBotoes();
  }
  function avancar() {
    var f = ocultos(slides[atual]);
    if (f.length) { f[0].classList.add("visivel"); estadoBotoes(); return; }
    mostrar(atual + 1);
  }
  function voltar() {
    var vis = slides[atual].querySelectorAll(".fragmento.visivel");
    if (vis.length) { vis[vis.length - 1].classList.remove("visivel"); estadoBotoes(); return; }
    mostrar(atual - 1, true);
  }

  // Cronômetro (tecla T ou botão da barra)
  var inicio = null, timer = null;
  var btCrono = document.querySelector("[data-s-crono]"), txtCrono = document.querySelector("[data-crono-txt]");
  function tempo() {
    var s = Math.floor((Date.now() - inicio) / 1000);
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  function alternarRelogio() {
    if (timer) {
      clearInterval(timer); timer = null;
      if (relogio) relogio.hidden = true;
      if (btCrono) btCrono.setAttribute("aria-pressed", "false");
      if (txtCrono) txtCrono.textContent = "Cronômetro";
      return;
    }
    inicio = Date.now();
    if (relogio) { relogio.hidden = false; relogio.textContent = "⏱ 00:00"; }
    if (btCrono) btCrono.setAttribute("aria-pressed", "true");
    if (txtCrono) txtCrono.textContent = "00:00";
    timer = setInterval(function () {
      var t = tempo();
      if (relogio) relogio.textContent = "⏱ " + t;
      if (txtCrono) txtCrono.textContent = t;
    }, 250);
  }
  if (btCrono) btCrono.addEventListener("click", function () { alternarRelogio(); btCrono.blur(); });

  // Tela cheia (tecla F ou botão da barra); some onde o navegador não permite (ex.: iPhone)
  var raizDoc = document.documentElement, btTela = document.querySelector("[data-s-tela]");
  function emTelaCheia() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function alternarTela() {
    if (!emTelaCheia()) {
      var pedir = raizDoc.requestFullscreen || raizDoc.webkitRequestFullscreen;
      if (pedir) pedir.call(raizDoc);
    } else {
      var sair = document.exitFullscreen || document.webkitExitFullscreen;
      if (sair) sair.call(document);
    }
  }
  if (btTela) {
    if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) btTela.hidden = true;
    btTela.addEventListener("click", function () { alternarTela(); btTela.blur(); });
    var atualizarTela = function () {
      var r = btTela.querySelector("[data-rotulo]"), on = !!emTelaCheia();
      if (r) r.textContent = on ? "Sair da tela cheia" : "Tela cheia";
      btTela.setAttribute("aria-label", on ? "Sair da tela cheia" : "Tela cheia");
    };
    document.addEventListener("fullscreenchange", atualizarTela);
    document.addEventListener("webkitfullscreenchange", atualizarTela);
  }

  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || k === " " || k === "Enter") { e.preventDefault(); avancar(); }
    else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace") { e.preventDefault(); voltar(); }
    else if (k === "Home") mostrar(0);
    else if (k === "End") mostrar(slides.length - 1, true);
    else if (k === "f" || k === "F") alternarTela();
    else if (k === "t" || k === "T") alternarRelogio();
    else if (k === "Escape") {
      if (emTelaCheia()) alternarTela();
      else fechar();
    }
  });

  function fechar() {
    var b = document.querySelector("[data-s-fechar]");
    location.href = b ? b.getAttribute("href") : "index.html";
  }

  document.querySelectorAll("[data-s-avancar]").forEach(function (b) { b.addEventListener("click", function () { avancar(); b.blur(); }); });
  document.querySelectorAll("[data-s-voltar]").forEach(function (b) { b.addEventListener("click", function () { voltar(); b.blur(); }); });

  // Toque (celular): deslizar
  var x0 = null;
  document.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) { dx < 0 ? avancar() : voltar(); }
    x0 = null;
  });

  // Quiz
  document.querySelectorAll(".quiz").forEach(function (q) {
    q.querySelectorAll(".op").forEach(function (op, i) {
      op.setAttribute("data-l", "ABCDEF".charAt(i));
      op.addEventListener("click", function () {
        if (q.classList.contains("respondido")) return;
        q.classList.add("respondido");
        op.classList.add(op.hasAttribute("data-certa") ? "certa" : "errada");
        var certa = q.querySelector(".op[data-certa]");
        if (certa) certa.classList.add("certa");
        var exp = q.querySelector(".explica");
        if (exp) exp.hidden = false;
      });
    });
  });

  // Cartas que viram
  document.querySelectorAll(".virar").forEach(function (c) {
    c.setAttribute("tabindex", "0");
    c.addEventListener("click", function () { c.classList.toggle("virada"); });
    c.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.stopPropagation(); e.preventDefault(); c.classList.toggle("virada"); } });
  });

  // Fontes carregadas mudam medidas: reavalia o slide atual
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { caber(slides[atual]); });

  var n = parseInt((location.hash || "#1").slice(1), 10);
  slides.forEach(function (s) { s.classList.remove("ativo"); });
  atual = 0; slides[0].classList.add("ativo");
  mostrar(isNaN(n) ? 0 : Math.min(Math.max(n - 1, 0), slides.length - 1));
})();
