/* Realce simples de sintaxe Java nos blocos <pre><code>. */
(function () {
  var PAL = "abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|int|interface|long|new|package|private|protected|public|return|short|static|super|switch|this|throw|throws|try|void|while|true|false|null|var";
  var re = new RegExp("(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)|(\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])')|\\b(" + PAL + ")\\b|\\b(String|Scanner|System|Math|Arrays|ArrayList|Integer|Double|Character|Random)\\b|\\b(\\d+(?:\\.\\d+)?)\\b", "g");
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  document.querySelectorAll("pre > code").forEach(function (el) {
    if (el.closest(".sem-cor")) return;
    var src = el.textContent, out = "", ult = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(src))) {
      out += esc(src.slice(ult, m.index));
      var cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "t" : "n";
      out += '<span class="' + cls + '">' + esc(m[0]) + "</span>";
      ult = re.lastIndex;
    }
    el.innerHTML = out + esc(src.slice(ult));
  });
})();
