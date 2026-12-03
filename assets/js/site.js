/* Progresso do aluno: fica salvo só neste navegador (localStorage). */
(function () {
  var CHAVE = "logica-java-2027";

  function ler() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
  }
  function gravar(dados) {
    try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) { /* navegador sem armazenamento */ }
  }

  // Menu no celular
  var botaoMenu = document.querySelector(".menu-botao");
  var menu = document.querySelector(".menu");
  if (botaoMenu && menu) {
    botaoMenu.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      botaoMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
  }

  // Esconde avisos de "ative o JavaScript"
  document.querySelectorAll(".sem-js").forEach(function (el) { el.hidden = true; });
  document.querySelectorAll(".com-js").forEach(function (el) { el.hidden = false; });

  // Botão "copiar" em cada bloco de código
  document.querySelectorAll("pre").forEach(function (pre) {
    if (pre.closest(".sem-copiar")) return;
    var b = document.createElement("button");
    b.className = "copiar"; b.type = "button"; b.textContent = "copiar";
    b.addEventListener("click", function () {
      var txt = pre.querySelector("code") ? pre.querySelector("code").innerText : pre.innerText;
      navigator.clipboard.writeText(txt).then(function () {
        b.textContent = "copiado!"; setTimeout(function () { b.textContent = "copiar"; }, 1500);
      });
    });
    pre.appendChild(b);
  });

  // Página de aula: marcar exercícios
  var aula = document.body.getAttribute("data-aula");
  if (aula) {
    var dados = ler();
    var feitos = dados[aula] || [];
    var itens = document.querySelectorAll(".ex[data-ex]");
    var obrig = document.querySelectorAll(".ex[data-ex]:not([data-opcional])").length;

    function atualizar() {
      var n = 0;
      itens.forEach(function (li) {
        var id = li.getAttribute("data-ex");
        var ok = feitos.indexOf(id) >= 0;
        li.classList.toggle("feito", ok);
        var b = li.querySelector(".marcar");
        b.textContent = ok ? "✓ resolvido" : "marcar como resolvido";
        b.setAttribute("aria-pressed", ok ? "true" : "false");
        if (ok && !li.hasAttribute("data-opcional")) n++;
      });
      document.querySelectorAll("[data-contador]").forEach(function (el) { el.textContent = n + " / " + obrig; });
      document.querySelectorAll("[data-barra]").forEach(function (el) { el.style.width = (obrig ? (100 * n / obrig) : 0) + "%"; });
      document.querySelectorAll("[data-status]").forEach(function (el) {
        el.textContent = n >= obrig ? "Aula estudada ✓" : (n === 0 ? "Ainda não começou" : "Em andamento");
        el.style.color = n >= obrig ? "var(--verde)" : "";
      });
    }
    itens.forEach(function (li) {
      li.querySelector(".marcar").addEventListener("click", function () {
        var id = li.getAttribute("data-ex");
        var i = feitos.indexOf(id);
        if (i >= 0) feitos.splice(i, 1); else feitos.push(id);
        dados = ler(); dados[aula] = feitos; gravar(dados);
        atualizar();
      });
    });
    atualizar();
  }

  // Páginas com lista de aulas: mostrar progresso de cada aula
  document.querySelectorAll("[data-progresso-aula]").forEach(function (el) {
    var id = el.getAttribute("data-progresso-aula");
    var total = parseInt(el.getAttribute("data-total"), 10);
    var feitos = (ler()[id] || []).filter(function (x) { return x.indexOf("*") < 0; }).length;
    var selo = el.querySelector(".selo");
    if (feitos >= total) { el.classList.add("feita"); selo.textContent = "✓ estudada"; selo.classList.add("ok"); }
    else if (feitos > 0) { selo.textContent = feitos + " / " + total + " exercícios"; }
  });

  // Progresso geral do módulo
  document.querySelectorAll("[data-progresso-modulo]").forEach(function (el) {
    var aulas = el.getAttribute("data-progresso-modulo").split(",");
    var dados = ler(); var estudadas = 0;
    aulas.forEach(function (a) {
      var p = a.split(":");
      var f = (dados[p[0]] || []).filter(function (x) { return x.indexOf("*") < 0; }).length;
      if (f >= parseInt(p[1], 10)) estudadas++;
    });
    var txt = el.querySelector("[data-txt]"); var barra = el.querySelector("i");
    if (txt) txt.textContent = estudadas + " de " + aulas.length + " aulas estudadas";
    if (barra) barra.style.width = (100 * estudadas / aulas.length) + "%";
  });

  // Apagar progresso
  document.querySelectorAll("[data-apagar-progresso]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (window.confirm("Apagar todo o progresso salvo neste navegador?")) {
        try { localStorage.removeItem(CHAVE); } catch (e) {}
        location.reload();
      }
    });
  });
})();

/* Abas (ex.: Windows / macOS / Linux) */
document.querySelectorAll("[data-abas]").forEach(function (grupo) {
  var botoes = grupo.querySelectorAll("[data-aba]");
  botoes.forEach(function (b) {
    b.addEventListener("click", function () {
      var raiz = grupo.parentNode;
      botoes.forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      raiz.querySelectorAll("[data-painel]").forEach(function (p) { p.hidden = p.getAttribute("data-painel") !== b.getAttribute("data-aba"); });
    });
  });
});

/* Busca no glossário */
(function () {
  var campo = document.querySelector("[data-busca-glossario]");
  if (!campo) return;
  var semAcento = function (t) { return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  var vazio = document.querySelector("[data-glossario-vazio]");
  campo.addEventListener("input", function () {
    var q = semAcento(campo.value.trim()), achou = 0;
    document.querySelectorAll("dl.glossario dt").forEach(function (dt) {
      var dd = dt.nextElementSibling;
      var ok = !q || semAcento(dt.textContent + " " + dd.textContent).indexOf(q) >= 0;
      dt.hidden = dd.hidden = !ok; if (ok) achou++;
    });
    if (vazio) vazio.hidden = achou > 0;
  });
})();
