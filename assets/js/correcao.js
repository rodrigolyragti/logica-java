/* Pedir correção à IA: monta um pedido com o enunciado e o código do aluno
   para ele colar no Claude, ChatGPT ou Gemini. Nada é enviado pelo site. */
(function () {
  var dadosEl = document.getElementById("correcao-dados");
  var itens = document.querySelectorAll(".ex[data-ex]");
  if (!dadosEl || !itens.length || !window.HTMLDialogElement) return;

  var AULA = JSON.parse(dadosEl.textContent);
  var CHAVE = "logica-java-2027-codigos";

  function lerRascunhos() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
  }
  function gravarRascunho(id, codigo, erro) {
    var r = lerRascunhos();
    if (codigo || erro) r[id] = { c: codigo, e: erro }; else delete r[id];
    try { localStorage.setItem(CHAVE, JSON.stringify(r)); } catch (e) { /* sem armazenamento */ }
  }

  function el(tag, attrs, texto) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (texto) e.textContent = texto;
    return e;
  }

  // ---------- janela ----------
  var dlg = el("dialog", { "class": "correcao", "aria-labelledby": "correcao-titulo" });
  dlg.innerHTML =
    '<form method="dialog" class="correcao-caixa">' +
    '  <div class="correcao-topo"><div><span class="etiqueta">correção com IA</span>' +
    '    <h2 id="correcao-titulo"></h2></div>' +
    '    <button class="correcao-fechar" value="fechar" aria-label="Fechar">×</button></div>' +
    '  <p class="correcao-enunciado"></p>' +
    '  <label for="correcao-codigo"><strong>1. Cole o seu código</strong></label>' +
    '  <textarea id="correcao-codigo" spellcheck="false" autocomplete="off" placeholder="public class Main {\n    public static void main(String[] args) {\n        ...\n    }\n}"></textarea>' +
    '  <label for="correcao-erro"><strong>Deu erro?</strong> Cole a mensagem ou conte o que aconteceu (opcional)</label>' +
    '  <textarea id="correcao-erro" class="baixo" placeholder="Ex.: error: \';\' expected  —  ou: o programa mostra 5 e eu esperava 5.5"></textarea>' +
    '  <p class="correcao-aviso" role="alert" hidden></p>' +
    '  <p><strong>2. Copie o pedido</strong> e <strong>3. cole numa IA</strong>. Ela vai dizer se está certo e, se não estiver, onde e por que você errou, sem entregar a resposta.</p>' +
    '  <div class="correcao-botoes">' +
    '    <button type="button" class="botao primario" data-copiar-pedido>Copiar pedido</button>' +
    '    <a class="botao secundario pequeno" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir Claude</a>' +
    '    <a class="botao secundario pequeno" href="https://chatgpt.com/" target="_blank" rel="noopener">Abrir ChatGPT</a>' +
    '    <a class="botao secundario pequeno" href="https://gemini.google.com/app" target="_blank" rel="noopener">Abrir Gemini</a>' +
    '  </div>' +
    '  <details class="correcao-ver"><summary>Ver o pedido que será copiado</summary><pre class="sem-copiar"><code></code></pre></details>' +
    '  <p class="correcao-rodape">O site não envia nada: o pedido só sai daqui quando você cola na IA. Não cole senhas nem dados pessoais. ' +
    'Lembre: a IA também erra. Se a explicação não fizer sentido, pergunte no grupo da turma.</p>' +
    '</form>';
  document.body.appendChild(dlg);

  var titulo = dlg.querySelector("#correcao-titulo");
  var enunciado = dlg.querySelector(".correcao-enunciado");
  var campoCodigo = dlg.querySelector("#correcao-codigo");
  var campoErro = dlg.querySelector("#correcao-erro");
  var aviso = dlg.querySelector(".correcao-aviso");
  var previa = dlg.querySelector(".correcao-ver code");
  var botaoCopiar = dlg.querySelector("[data-copiar-pedido]");
  var atual = null;

  function montarPedido() {
    var codigo = campoCodigo.value.replace(/\s+$/, "");
    var erro = campoErro.value.trim();
    var linhas = [
      "LINGUAGEM: JAVA (não é C, nem C++, nem C#).",
      "",
      "Você é monitor de um curso de Lógica de Programação com Java para adultos iniciantes (Treina Recife). " +
      "Avalie o código Java que eu, aluno, escrevi para o exercício abaixo.",
      "",
      "Regras para a sua resposta:",
      "- Na primeira linha, diga só: \"Correto\", \"Quase lá\" ou \"Ainda não\".",
      "- Se houver erros, aponte cada um: o trecho ou a linha, o que está errado e por que está errado, em linguagem simples.",
      "- Para cada erro, dê uma dica de como corrigir. NÃO reescreva o programa e NÃO entregue a solução pronta; no máximo uma linha de exemplo.",
      "- Verifique também se o programa faz exatamente o que o enunciado pede (mensagens, entradas e saídas).",
      "- Use só o que a turma já estudou: " + AULA.vistos + ". Não sugira recursos mais avançados.",
      "- Se estiver correto, diga o que ficou bom em uma frase e sugira um teste extra para eu fazer.",
      "- Termine com uma pergunta curta que me ajude a pensar.",
      "- O exercício deve ser resolvido em Java. Todo trecho de código, exemplo ou dica que você mostrar deve ser em Java, nunca em C ou em outra linguagem.",
      "- Responda em português do Brasil. Ambiente: Java (JDK 25) no VS Code.",
      "",
      "Exercício " + atual.cod + " – " + atual.titulo + " (" + AULA.aula + ")",
      "Enunciado: " + atual.enunciado,
      "",
      "Meu código em Java:",
      "```java",
      codigo,
      "```"
    ];
    if (erro) linhas.push("", "O que aconteceu quando rodei: " + erro);
    return linhas.join("\n");
  }

  function atualizarPrevia() {
    previa.textContent = montarPedido();
    if (atual) gravarRascunho(atual.cod, campoCodigo.value, campoErro.value);
  }

  function abrir(li) {
    var cod = li.getAttribute("data-ex").replace("*", "");
    atual = {
      cod: cod,
      titulo: li.querySelector("strong").textContent,
      enunciado: li.querySelector("p").textContent
    };
    var r = lerRascunhos()[cod] || {};
    titulo.textContent = cod + " · " + atual.titulo;
    enunciado.textContent = atual.enunciado;
    campoCodigo.value = r.c || "";
    campoErro.value = r.e || "";
    aviso.hidden = true;
    botaoCopiar.textContent = "Copiar pedido";
    atualizarPrevia();
    dlg.showModal();
    campoCodigo.focus();
  }

  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    return new Promise(function (ok, falha) {
      var t = el("textarea"); t.value = texto; dlg.appendChild(t); t.select();
      try { document.execCommand("copy") ? ok() : falha(); } catch (e) { falha(e); }
      t.remove();
    });
  }

  botaoCopiar.addEventListener("click", function () {
    if (!campoCodigo.value.trim()) {
      aviso.textContent = "Cole o seu código no campo 1 antes de copiar o pedido.";
      aviso.hidden = false; campoCodigo.focus(); return;
    }
    aviso.hidden = true;
    copiar(montarPedido()).then(function () {
      botaoCopiar.textContent = "✓ Pedido copiado! Agora cole na IA";
    }, function () {
      aviso.textContent = "Não consegui copiar automaticamente. Abra \"Ver o pedido\", selecione o texto e copie com Ctrl+C.";
      aviso.hidden = false; dlg.querySelector(".correcao-ver").open = true;
    });
  });

  campoCodigo.addEventListener("input", atualizarPrevia);
  campoErro.addEventListener("input", atualizarPrevia);

  // Tab no campo de código insere 4 espaços em vez de sair do campo
  campoCodigo.addEventListener("keydown", function (e) {
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      var i = campoCodigo.selectionStart, f = campoCodigo.selectionEnd;
      campoCodigo.setRangeText("    ", i, f, "end");
      atualizarPrevia();
    }
  });

  // Fecha ao clicar fora da caixa
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  // ---------- botão em cada exercício ----------
  itens.forEach(function (li) {
    var acoes = li.querySelector(".ex-acoes");
    if (!acoes) return;
    var b = el("button", { type: "button", "class": "corrigir" }, "pedir correção à IA");
    b.addEventListener("click", function () { abrir(li); });
    acoes.appendChild(b);
  });
})();
