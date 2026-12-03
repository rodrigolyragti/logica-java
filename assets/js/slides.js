/* Motor de slides em HTML puro.
   Teclas: → / espaço avançam · ← volta · F tela cheia · T cronômetro · N notas do professor · Home/End
   Para salvar em PDF: Ctrl+P (cada slide vira uma página). */
(function () {
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  if (!slides.length) return;
  var atual = 0;
  var barra = document.querySelector(".s-barra i");
  var contador = document.querySelector(".s-contador");
  var relogio = document.querySelector(".s-relogio");

  function fragmentos(s) { return s.querySelectorAll(".fragmento"); }
  function ocultos(s) { return s.querySelectorAll(".fragmento:not(.visivel)"); }

  function mostrar(i, doFim) {
    if (i < 0 || i >= slides.length) return;
    slides[atual].classList.remove("ativo");
    atual = i;
    var s = slides[atual];
    s.classList.add("ativo");
    fragmentos(s).forEach(function (f) { f.classList.toggle("visivel", !!doFim); });
    ajustar(s);
    if (barra) barra.style.width = (100 * (atual + 1) / slides.length) + "%";
    if (contador) contador.textContent = (atual + 1) + " / " + slides.length;
    if (history.replaceState) history.replaceState(null, "", "#" + (atual + 1));
    if (typeof estadoBotoes === "function") estadoBotoes();
  }
  // Reduz a fonte de códigos largos e de slides cheios para caber na tela
  function ajustar(s) {
    s.querySelectorAll("pre").forEach(function (p) {
      p.style.fontSize = "";
      var t = 0.74;
      while (p.scrollWidth > p.clientWidth + 1 && t > 0.45) { t -= 0.03; p.style.fontSize = t + "em"; }
    });
    s.style.fontSize = "";
    var base = parseFloat(getComputedStyle(s).fontSize), f = base, i = 0;
    while (s.scrollHeight > s.clientHeight + 1 && i < 12) { f *= 0.95; s.style.fontSize = f + "px"; i++; }
  }
  window.addEventListener("resize", function () { ajustar(slides[atual]); });

  function avancar() {
    var f = ocultos(slides[atual]);
    if (f.length) { f[0].classList.add("visivel"); return; }
    mostrar(atual + 1);
  }
  function voltar() {
    var vis = slides[atual].querySelectorAll(".fragmento.visivel");
    if (vis.length) { vis[vis.length - 1].classList.remove("visivel"); return; }
    mostrar(atual - 1, true);
  }

  // Cronômetro (tecla T)
  var inicio = null, timer = null;
  function alternarRelogio() {
    if (!relogio) return;
    if (timer) { clearInterval(timer); timer = null; relogio.hidden = true; return; }
    inicio = Date.now(); relogio.hidden = false;
    timer = setInterval(function () {
      var s = Math.floor((Date.now() - inicio) / 1000);
      relogio.textContent = "⏱ " + String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }, 250);
  }

  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || k === " " || k === "Enter") { e.preventDefault(); avancar(); }
    else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace") { e.preventDefault(); voltar(); }
    else if (k === "Home") mostrar(0);
    else if (k === "End") mostrar(slides.length - 1, true);
    else if (k === "f" || k === "F") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      else document.exitFullscreen && document.exitFullscreen();
    }
    else if (k === "t" || k === "T") alternarRelogio();
    else if (k === "n" || k === "N") document.body.classList.toggle("com-notas");
  });

  // Botões na tela
  document.querySelectorAll("[data-s-avancar]").forEach(function (b) { b.addEventListener("click", function () { avancar(); b.blur(); }); });
  document.querySelectorAll("[data-s-voltar]").forEach(function (b) { b.addEventListener("click", function () { voltar(); b.blur(); }); });
  function estadoBotoes() {
    var fimFrag = !ocultos(slides[atual]).length;
    document.querySelectorAll(".s-nav.prox").forEach(function (b) { b.disabled = atual === slides.length - 1 && fimFrag; });
    document.querySelectorAll(".s-nav.ant").forEach(function (b) { b.disabled = atual === 0 && !slides[0].querySelector(".fragmento.visivel"); });
  }
  document.addEventListener("click", estadoBotoes);
  document.addEventListener("keyup", estadoBotoes);

  // Toque (celular): deslizar
  var x0 = null;
  document.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) { dx < 0 ? avancar() : voltar(); }
    x0 = null;
  });

  // Quiz: clique na alternativa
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

  var n = parseInt((location.hash || "#1").slice(1), 10);
  slides.forEach(function (s) { s.classList.remove("ativo"); });
  atual = 0; slides[0].classList.add("ativo");
  mostrar(isNaN(n) ? 0 : Math.min(Math.max(n - 1, 0), slides.length - 1));
})();
