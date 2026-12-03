/* Quiz de Lógica com Java: perguntas por aula, correção imediata e resultado. */
(function () {
  var raiz = document.getElementById("quiz");
  if (!raiz) return;
  var BANCO = JSON.parse(document.getElementById("quiz-dados").textContent);
  var AULAS = JSON.parse(document.getElementById("quiz-aulas").textContent);
  var CHAVE = "lj-quiz";
  var LETRAS = "ABCDEF";

  var PAL = "boolean|break|byte|case|char|class|continue|default|do|double|else|final|float|for|if|import|int|long|new|public|return|short|static|switch|void|while|true|false|null";
  var RE = new RegExp("(\\/\\/[^\\n]*)|(\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])')|\\b(" + PAL + ")\\b|\\b(String|Scanner|System|Math|Arrays|ArrayList|Integer|Double)\\b|\\b(\\d+(?:\\.\\d+)?)\\b", "g");
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function realce(src) {
    var out = "", ult = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(src))) {
      out += esc(src.slice(ult, m.index));
      out += '<span class="' + (m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "t" : "n") + '">' + esc(m[0]) + "</span>";
      ult = RE.lastIndex;
    }
    return out + esc(src.slice(ult));
  }
  function texto(s) { return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>"); }
  function embaralhar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
  function gravar(d) { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {} }
  function nomeAula(n) { return n === "todas" ? "Todas as aulas" : "Aula " + n + " · " + AULAS[n]; }

  BANCO.forEach(function (q, i) { q.id = i; });
  var sel = { aula: "todas", qtd: 10 };
  var rodada = [], pos = 0, acertos = 0, erradas = [], respondida = false;

  var m = location.hash.match(/aula-(\d\d)/);
  if (m && AULAS[m[1]]) sel.aula = m[1];

  function porAula(a) { return BANCO.filter(function (q) { return a === "todas" || q.aula === a; }); }

  function telaInicio() {
    var rec = ler();
    var chips = ["todas"].concat(Object.keys(AULAS)).map(function (a) {
      var r = rec[a];
      return '<button type="button" class="qz-chip" data-aula="' + a + '" aria-pressed="' + (sel.aula === a) + '">' +
        '<b>' + (a === "todas" ? "Todas" : "Aula " + a) + '</b><span>' + (a === "todas" ? "todas as aulas" : esc(AULAS[a])) + '</span>' +
        '<small>' + porAula(a).length + ' perguntas' + (r ? ' · recorde ' + r + '%' : '') + '</small></button>';
    }).join("");
    var qtds = [10, 20, 0].map(function (n) {
      return '<button type="button" class="qz-qtd" data-qtd="' + n + '" aria-pressed="' + (sel.qtd === n) + '">' + (n ? n + " perguntas" : "Todas") + '</button>';
    }).join("");
    raiz.innerHTML = '<div class="qz-cartao">' +
      '<h2>1. Escolha a aula</h2><div class="qz-chips">' + chips + '</div>' +
      '<h2>2. Quantas perguntas?</h2><div class="qz-qtds">' + qtds + '</div>' +
      '<p class="qz-dica">As perguntas e as alternativas vêm em ordem aleatória a cada rodada. Depois de responder, aparece a explicação.</p>' +
      '<button type="button" class="botao primario" data-comecar>Começar o quiz →</button></div>';
    raiz.querySelectorAll(".qz-chip").forEach(function (b) { b.onclick = function () { sel.aula = b.dataset.aula; history.replaceState(null, "", sel.aula === "todas" ? "#" : "#aula-" + sel.aula); telaInicio(); }; });
    raiz.querySelectorAll(".qz-qtd").forEach(function (b) { b.onclick = function () { sel.qtd = +b.dataset.qtd; telaInicio(); }; });
    raiz.querySelector("[data-comecar]").onclick = function () { comecar(porAula(sel.aula)); };
  }

  function comecar(lista) {
    lista = embaralhar(lista);
    if (sel.qtd && lista.length > sel.qtd) lista = lista.slice(0, sel.qtd);
    rodada = lista.map(function (q) {
      var ordem = embaralhar(q.opts.map(function (o, i) { return i; }));
      if (q.opts[0] === "Verdadeiro") ordem = [0, 1];
      return { q: q, ordem: ordem };
    });
    pos = 0; acertos = 0; erradas = [];
    pergunta();
    raiz.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function pergunta() {
    respondida = false;
    var r = rodada[pos], q = r.q;
    var tipo = q.tipo === "vf" ? "Verdadeiro ou falso" : q.tipo === "code" ? "Leitura de código" : "Múltipla escolha";
    raiz.innerHTML = '<div class="qz-cartao">' +
      '<div class="qz-topo"><span>Pergunta ' + (pos + 1) + ' de ' + rodada.length + '</span><span>' + acertos + ' acerto' + (acertos === 1 ? '' : 's') + '</span></div>' +
      '<div class="progresso"><i style="width:' + (pos / rodada.length * 100) + '%"></i></div>' +
      '<div class="qz-tag">Aula ' + q.aula + ' · ' + esc(AULAS[q.aula]) + ' · ' + tipo + '</div>' +
      '<h2 class="qz-pergunta">' + texto(q.q) + '</h2>' +
      (q.code ? '<pre class="qz-codigo"><code>' + realce(q.code) + '</code></pre>' : '') +
      '<div class="qz-opcoes' + (q.tipo === "vf" ? ' vf' : '') + '">' + r.ordem.map(function (i, k) {
        return '<button type="button" class="qz-op" data-i="' + i + '"><span class="qz-letra">' + LETRAS[k] + '</span><span>' + texto(q.opts[i]) + '</span></button>';
      }).join("") + '</div>' +
      '<div class="qz-explica" hidden></div>' +
      '<div class="qz-acoes"><button type="button" class="botao secundario pequeno" data-sair>Sair</button>' +
      '<button type="button" class="botao primario" data-prox hidden>' + (pos + 1 < rodada.length ? 'Próxima →' : 'Ver resultado') + '</button></div></div>';
    raiz.querySelectorAll(".qz-op").forEach(function (b) { b.onclick = function () { responder(+b.dataset.i); }; });
    raiz.querySelector("[data-prox]").onclick = avancar;
    raiz.querySelector("[data-sair]").onclick = telaInicio;
  }

  function responder(i) {
    if (respondida) return;
    respondida = true;
    var q = rodada[pos].q, ok = i === q.a;
    if (ok) acertos++; else erradas.push(q);
    raiz.querySelectorAll(".qz-op").forEach(function (b) {
      var bi = +b.dataset.i; b.disabled = true;
      if (bi === q.a) b.classList.add("certa");
      else if (bi === i) b.classList.add("errada");
    });
    var ex = raiz.querySelector(".qz-explica");
    ex.className = "qz-explica " + (ok ? "ok" : "nao");
    ex.innerHTML = '<strong>' + (ok ? "✔ Isso mesmo!" : "✘ Não foi dessa vez. Resposta: " + texto(q.opts[q.a])) + '</strong><p>' + texto(q.why) + '</p>';
    ex.hidden = false;
    var p = raiz.querySelector("[data-prox]"); p.hidden = false; p.focus();
  }

  function avancar() { pos++; if (pos < rodada.length) pergunta(); else resultado(); }

  function resultado() {
    var pct = Math.round(acertos / rodada.length * 100);
    var rec = ler();
    var antes = rec[sel.aula], novo = antes === undefined || pct > antes;
    if (rodada.length >= 10 && novo) { rec[sel.aula] = pct; gravar(rec); }
    var msg = pct >= 90 ? "Excelente! Você domina esse conteúdo." : pct >= 70 ? "Muito bem! Revise as explicações das que errou." : pct >= 50 ? "Bom caminho. Releia os slides e tente de novo." : "Vale revisar a aula e os slides antes da próxima rodada.";
    var lista = erradas.map(function (q) {
      return '<li><b>' + texto(q.q) + '</b>' + (q.code ? '<pre class="qz-codigo"><code>' + realce(q.code) + '</code></pre>' : '') + '<span>Resposta: ' + texto(q.opts[q.a]) + '. ' + texto(q.why) + '</span></li>';
    }).join("");
    raiz.innerHTML = '<div class="qz-cartao qz-fim">' +
      '<div class="qz-nota"><b>' + pct + '%</b><span>' + acertos + ' de ' + rodada.length + ' acertos · ' + esc(nomeAula(sel.aula)) + '</span></div>' +
      '<p class="qz-msg">' + msg + (rodada.length >= 10 && antes !== undefined && pct > antes ? ' <strong>Novo recorde!</strong>' : '') + '</p>' +
      '<div class="qz-acoes">' + (erradas.length ? '<button type="button" class="botao primario" data-erradas>Refazer as ' + erradas.length + ' que errei</button>' : '') +
      '<button type="button" class="botao secundario" data-nova>Nova rodada</button><button type="button" class="botao secundario" data-inicio>Escolher outra aula</button></div>' +
      (lista ? '<h3>Para revisar</h3><ol class="qz-revisar">' + lista + '</ol>' : '') + '</div>';
    var e = raiz.querySelector("[data-erradas]");
    if (e) e.onclick = function () { var q = sel.qtd; sel.qtd = 0; comecar(erradas); sel.qtd = q; };
    raiz.querySelector("[data-nova]").onclick = function () { comecar(porAula(sel.aula)); };
    raiz.querySelector("[data-inicio]").onclick = telaInicio;
  }

  document.addEventListener("keydown", function (ev) {
    if (!rodada.length || ev.target.closest && ev.target.closest("input,textarea")) return;
    var ops = raiz.querySelectorAll(".qz-op");
    var n = "1234".indexOf(ev.key);
    if (!respondida && n >= 0 && ops[n]) ops[n].click();
  });

  telaInicio();
})();
