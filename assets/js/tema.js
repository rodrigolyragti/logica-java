/* Tema: claro, escuro ou sistema (segue o computador). Fica salvo neste navegador. */
(function () {
  var CHAVE = "lj-tema";
  function atual() { try { return localStorage.getItem(CHAVE) || "sistema"; } catch (e) { return "sistema"; } }
  function aplicar(t) {
    var r = document.documentElement;
    if (t === "claro" || t === "escuro") r.setAttribute("data-tema", t); else r.removeAttribute("data-tema");
    var bs = document.querySelectorAll(".tema button");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-tema") === t ? "true" : "false");
  }
  aplicar(atual());
  document.addEventListener("DOMContentLoaded", function () {
    aplicar(atual());
    document.querySelectorAll(".tema button").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-tema");
        try { localStorage.setItem(CHAVE, t); } catch (e) {}
        aplicar(t);
      });
    });
  });
})();
