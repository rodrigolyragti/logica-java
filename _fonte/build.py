# -*- coding: utf-8 -*-
"""Gera a página de apoio às aulas de Lógica de Programação com Java.

Como usar (precisa do Python 3 instalado):
    python _fonte/build.py
O script lê:
  - _fonte/curso.json        -> dados do curso e das aulas
  - _fonte/exercicios.json   -> enunciados dos exercícios (EX001...EX256)
  - _fonte/slides/aula-NN.html -> os slides de cada aula (só as <section>)
  - _fonte/paginas/*.html    -> conteúdo das páginas Início, Instalação e Recursos
e grava os arquivos .html na pasta do site.
"""
import hashlib, json, os, html, re

TEMA_HTML = """<div class="tema" role="group" aria-label="Tema de cores">
      <button type="button" data-tema="claro" aria-pressed="false" title="Tema claro" aria-label="Tema claro"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></svg></button>
      <button type="button" data-tema="escuro" aria-pressed="false" title="Tema escuro" aria-label="Tema escuro"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg></button>
      <button type="button" data-tema="sistema" aria-pressed="false" title="Igual ao sistema" aria-label="Tema igual ao do sistema"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></button>
    </div>"""

AQUI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(AQUI)

def ler(caminho):
    with open(os.path.join(AQUI, caminho), encoding="utf-8") as f:
        return f.read()

def ler_icones():
    """Lê icones.svg sem o bloco <metadata> (não precisa ir para cada página)."""
    svg = ler("icones.svg")
    svg = re.sub(r"<metadata>.*?</metadata>", "", svg, flags=re.S)
    return svg.replace(' xmlns:c2pa="http://c2pa.org/manifest"', "")

def versao(m):
    """Acrescenta ?v=<hash> aos CSS e JS para o navegador não usar uma cópia antiga depois de uma mudança."""
    arq = os.path.join(SITE, "assets", m.group(2), m.group(3))
    if not os.path.exists(arq):
        return m.group(0)
    with open(arq, "rb") as f:
        h = hashlib.md5(f.read()).hexdigest()[:8]
    return '%sassets/%s/%s?v=%s"' % (m.group(1), m.group(2), m.group(3), h)

VERSAO_RE = re.compile(r'((?:href|src)="[./]*)assets/(css|js)/([\w.-]+\.(?:css|js))"')

def gravar(rel, texto):
    if rel.endswith(".html"):
        texto = VERSAO_RE.sub(versao, texto)
    destino = os.path.join(SITE, rel)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    with open(destino, "w", encoding="utf-8", newline="\n") as f:
        f.write(texto)
    print("gerado:", rel)

CURSO = json.loads(ler("curso.json"))
EXS = json.loads(ler("exercicios.json"))
QUIZ = json.loads(ler("quiz.json"))
AULAS = CURSO["aulas"]
URL = CURSO["url"].rstrip("/")

MENU = [
    ("Início", "index.html"),
    ("Instalação", "instalacao.html"),
    ("Aulas", "logica-java/index.html"),
    ("Exercícios", "exercicios.html"),
    ("Quiz", "quiz.html"),
    ("Recursos", "recursos.html"),
]

def cabecalho(raiz, titulo, descricao, atual, caminho, corpo_attr=""):
    itens = "".join(
        '<a href="{r}{h}"{c}>{t}</a>'.format(r=raiz, h=h, t=t, c=' aria-current="page"' if h == atual else "")
        for t, h in MENU)
    return """<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{desc}">
<meta name="author" content="{prof}">
<meta name="theme-color" content="#032a77">
<link rel="canonical" href="{url}/{caminho}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{url}/assets/img/og.png">
<meta property="og:image:alt" content="Lógica de Programação com Java · Prof. Rodrigo Lyra · Treina Recife">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{raiz}assets/img/favicon.png">
<link rel="stylesheet" href="{raiz}assets/css/fontes.css">
<link rel="stylesheet" href="{raiz}assets/css/site.css">
<script src="{raiz}assets/js/tema.js"></script>
</head>
<body{attr}>
<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<header class="topo">
  <div class="container">
    <a class="marca" href="{raiz}index.html"><img src="{raiz}assets/img/treina-recife.png" alt="Treina Recife">
      <span>Lógica com Java<small>Prof. Rodrigo Lyra · Treina Recife</small></span></a>
    <button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu">Menu ☰</button>
    <nav class="menu" id="menu" aria-label="Principal">{itens}</nav>
    <div class="tema" role="group" aria-label="Tema de cores">
      <button type="button" data-tema="claro" aria-pressed="false" title="Tema claro" aria-label="Tema claro"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></svg></button>
      <button type="button" data-tema="escuro" aria-pressed="false" title="Tema escuro" aria-label="Tema escuro"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg></button>
      <button type="button" data-tema="sistema" aria-pressed="false" title="Igual ao sistema" aria-label="Tema igual ao do sistema"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></button>
    </div>
  </div>
</header>
<main id="conteudo">
""".format(titulo=html.escape(titulo), desc=html.escape(descricao), prof=CURSO["professor"], url=URL,
           caminho=caminho.replace("index.html", ""), raiz=raiz, attr=corpo_attr, itens=itens)

def rodape(raiz):
    return """</main>
<footer class="rodape">
  <div class="container">
    <div class="esq"><img src="{raiz}assets/img/treina-recife.png" alt="Treina Recife">
      <div><strong>Lógica de Programação com Java</strong><br>{prof} · Treina Recife</div></div>
    <div>Dúvidas? Pergunte no grupo da turma no WhatsApp.<br>
      <a href="https://github.com/rodrigolyragti" rel="noopener">GitHub do professor</a> ·
      <a href="https://www.instagram.com/treina_recife/" rel="noopener">@treina_recife</a> ·
      <a href="https://treinarecife.com.br" rel="noopener">treinarecife.com.br</a></div>
  </div>
</footer>
<script src="{raiz}assets/js/realce.js"></script>
<script src="{raiz}assets/js/site.js"></script>
</body>
</html>
""".format(raiz=raiz, prof=CURSO["professor"])

def obrigatorios(aula):
    return [e for e in aula["exercicios"] if not e.endswith("*")]

def progresso_modulo():
    return ",".join("aula-%s:%d" % (a["num"], len(obrigatorios(a))) for a in AULAS)

def lista_aulas(raiz):
    itens = []
    for a in AULAS:
        dados = dict(raiz=raiz, n=a["num"], titulo=html.escape(a["titulo"]), resumo=html.escape(a["resumo"]), tot=len(obrigatorios(a)))
        if a.get("status", "disponivel") == "disponivel":
            itens.append("""<li><a class="aula-item" href="{raiz}logica-java/aula-{n}/index.html" data-progresso-aula="aula-{n}" data-total="{tot}">
  <span class="mini"><b>{n}</b><img src="{raiz}assets/img/aulas/aula-{n}.svg" alt=""></span>
  <span><h3>{titulo}</h3><p>{resumo}</p></span>
  <span class="selo">{tot} exercícios</span></a></li>""".format(**dados))
        else:
            itens.append("""<li><div class="aula-item bloqueada">
  <span class="mini"><b>{n}</b><img src="{raiz}assets/img/aulas/aula-{n}.svg" alt=""></span>
  <span><h3>{titulo}</h3><p>{resumo}</p></span>
  <span class="selo breve">🔒 em breve</span></div></li>""".format(**dados))
    itens.append("""<li><div class="aula-item fim"><span class="mini">🏆</span>
  <span><h3>Módulo concluído</h3><p>Terminou as sete aulas? Você tem a base para SQL, POO e todo o resto da formação.</p></span></div></li>""")
    return '<ol class="aulas">' + "\n".join(itens) + "</ol>"

def substituir(texto, raiz):
    return (texto.replace("{{RAIZ}}", raiz)
                 .replace("{{LISTA_AULAS}}", lista_aulas(raiz))
                 .replace("{{PROGRESSO_MODULO}}", progresso_modulo())
                 .replace("{{TOTAL_AULAS}}", str(len(AULAS)))
                 .replace("{{CARGA}}", CURSO["carga_horaria"]))

# ---------- páginas simples ----------
PAGINAS = [
    ("index.html", "inicio.html", CURSO["titulo"] + " · " + CURSO["professor"], CURSO["descricao"]),
    ("instalacao.html", "instalacao.html", "Instalação: prepare seu computador · Lógica com Java", "Passo a passo para instalar o JDK 25 e o VS Code e rodar seu primeiro programa Java."),
    ("recursos.html", "recursos.html", "Recursos e glossário · Lógica com Java", "Listas de exercícios em PDF, sites recomendados, glossário e material de apoio do curso."),
    ("logica-java/index.html", "modulo.html", "Aulas do módulo · Lógica com Java", "As sete aulas do módulo de Lógica de Programação com Java, com slides, código e exercícios."),
]
for destino, fonte, titulo, desc in PAGINAS:
    raiz = "../" * destino.count("/")
    conteudo = substituir(ler("paginas/" + fonte), raiz)
    if "{i:" in conteudo:
        conteudo = ler_icones() + re.sub(r"\{i:([a-z]+)\}", lambda m: '<svg class="ic"><use href="#i-%s"/></svg>' % m.group(1), conteudo)
    gravar(destino, cabecalho(raiz, titulo, desc, destino, destino) + conteudo + rodape(raiz))

# ---------- página com todos os exercícios ----------
def pagina_exercicios():
    raiz = ""
    partes = ["""<section class="cab-aula"><div class="container"><div>
<span class="etiqueta" style="background:rgba(255,255,255,.12);color:#ffd2b5">cadernos de exercícios</span>
<h1>Exercícios do curso</h1>
<p>São 256 exercícios em sete cadernos, um por tema. Em cada aula há uma seleção mínima para marcar como resolvida; aqui estão os cadernos completos para baixar e treinar mais.</p>
</div></div></section>
<div class="container" style="padding:34px 22px 60px">
<div class="grade g3">"""]
    for a in AULAS:
        lista = a["lista"]
        partes.append("""<div class="cartao"><div class="num">{n}</div><h3>{tema}</h3>
<p>{q} exercícios · {ini} a {fim}</p>
<p class="botoes" style="margin-top:12px"><a class="botao primario pequeno" href="downloads/{pdf}" download>Baixar PDF</a>
<a class="botao secundario pequeno" href="logica-java/aula-{n}/index.html#exercicios">Seleção da aula {n}</a></p></div>""".format(
            n=a["num"], tema=html.escape(lista["tema"]), q=lista["qtd"], ini=lista["de"], fim=lista["ate"], pdf=lista["pdf"]))
    partes.append("""</div>
<div class="nota" style="margin-top:24px"><strong>Como usar os cadernos:</strong> cada exercício traz uma tabela de teste (entrada e saída esperada). Rode seu programa com aqueles valores e compare. Se a saída bater, o exercício está resolvido.</div>
</div>""")
    return cabecalho(raiz, "Exercícios · Lógica com Java", "Cadernos de exercícios do curso Lógica de Programação com Java em PDF.", "exercicios.html", "exercicios.html") + "\n".join(partes) + rodape(raiz)
gravar("exercicios.html", pagina_exercicios())

# ---------- quiz ----------
def pagina_quiz():
    from collections import Counter
    cont = Counter(q["aula"] for q in QUIZ)
    aulas = {a["num"]: a["titulo"].split(":")[0] for a in AULAS}
    dados = json.dumps(QUIZ, ensure_ascii=False).replace("</", "<\\/")
    corpo = """<section class="cab-aula"><div class="container"><div>
<span class="etiqueta">quiz</span>
<h1>Quiz de Lógica com Java</h1>
<p>São {total} perguntas para treinar o que vimos nas aulas: múltipla escolha, verdadeiro ou falso e leitura de código. Escolha uma aula, responda e veja a explicação de cada resposta.</p>
</div></div></section>
<div class="container qz-area">
<noscript><p class="nota">Ative o JavaScript para usar o quiz.</p></noscript>
<div id="quiz" aria-live="polite"></div>
</div>
<script type="application/json" id="quiz-dados">{dados}</script>
<script type="application/json" id="quiz-aulas">{aulas}</script>
<script src="assets/js/quiz.js"></script>
""".format(total=len(QUIZ), dados=dados, aulas=json.dumps(aulas, ensure_ascii=False))
    return cabecalho("", "Quiz · Lógica com Java", "Quiz com %d perguntas de lógica de programação com Java, separadas por aula, com correção e explicação." % len(QUIZ), "quiz.html", "quiz.html") + corpo + rodape("")
gravar("quiz.html", pagina_quiz())


ICONES = ler_icones()
ICONE_RE = re.compile(r"\{i:([a-z]+)\}")

def icone(m):
    return '<svg class="ic"><use href="#i-%s"/></svg>' % m.group(1)

PASSO_RE = re.compile(r'(<div class="passo(?: [^"]*)?"[^>]*>)(.*?)(</div>)', re.S)
INICIO_RE = re.compile(r'^\s*(<span class="(?:bola[^"]*|num)"[^>]*>.*?</span>)', re.S)
FIM_RE = re.compile(r'(<span class="num(?: fragmento)?"[^>]*>[^<]*</span>)\s*$', re.S)

def embrulhar_passo(m):
    abre, miolo, fecha = m.group(1), m.group(2), m.group(3)
    ini = INICIO_RE.match(miolo)
    a = ini.group(1) if ini else ""
    resto = miolo[ini.end():] if ini else miolo
    fim = FIM_RE.search(resto)
    z = fim.group(1) if fim else ""
    meio = resto[:fim.start()] if fim else resto
    if not meio.strip():
        return m.group(0)
    return abre + a + '<span class="tx">' + meio.strip() + '</span>' + z + fecha

def montar_slides(a, raiz):
    n = a["num"]
    fonte = ler("slides/aula-%s.html" % n).replace("{{RAIZ}}", raiz)
    rodape = ('<img class="s-logo" src="%sassets/img/treina-recife.png" alt="Treina Recife">' % raiz +
              '<footer class="s-rodape"><span>Prof. Rodrigo Lyra ©</span><span>@treina_recife</span><span>treinarecife.com.br</span></footer>')
    partes = []
    for m in re.finditer(r'<section class="slide([^"]*)"([^>]*)>(.*?)</section>', fonte, re.S):
        classes, attrs, miolo = m.group(1), m.group(2), m.group(3)
        at = dict(re.findall(r'data-(\w+)="([^"]*)"', attrs))
        extra = re.sub(r'\s*data-\w+="[^"]*"', "", attrs)
        if "secao" in classes:
            partes.append('<section class="slide%s"%s>%s%s</section>' % (classes, extra, miolo, rodape))
            continue
        cab = '<div class="s-cab">'
        if at.get("n"):
            cab += '<span class="n">%s</span>' % at["n"]
        cab += '<div><span class="rot">%s</span><h2>%s</h2></div></div>' % (at.get("rot", ""), at.get("titulo", ""))
        corpo = '<div class="corpo%s">%s</div>' % ((" " + at["corpo"]) if at.get("corpo") else "", miolo)
        partes.append('<section class="slide%s"%s>%s%s%s</section>' % (classes, extra, cab, corpo, rodape))
    corpo = ICONE_RE.sub(icone, "\n".join(partes))
    corpo = PASSO_RE.sub(embrulhar_passo, corpo)
    temas = a.get("temas_capa", [])
    capa = """<section class="slide capa">
  <div class="capa-cod">while (sonho) {{
    aprender();
    evoluir();
}}</div>
  <div class="capa-esq">
    <img class="marca" src="{raiz}assets/img/marca-treina-branca.png" alt="Treina Recife">
    <div class="chip"><i>&lt;/&gt;</i> Aula {n} · Lógica com Java</div>
    <h1>Lógica de<br><span>Programação</span><br>com Java</h1>
    <p class="sub">{titulo}</p>
  </div>
  <div class="capa-mao">Pense<br>Analise<br>Resolva<br>Conquiste</div>
  <div class="capa-dir">
    <img class="foto" src="{raiz}assets/img/rodrigo.png" alt="Prof. Rodrigo Lyra">
    <div class="nome">Prof. Rodrigo Lyra</div>
    <div class="cargo">Professor e Mentor de Programação</div>
  </div>
  <div class="capa-temas">{temas}</div>
  <footer class="s-rodape"><span>Prof. Rodrigo Lyra ©</span><span>@treina_recife</span><span>treinarecife.com.br</span></footer>
</section>
""".format(raiz=raiz, n=n, titulo=html.escape(a["titulo"]),
           temas="".join('<span>{i:%s} %s</span>' % (ic, html.escape(t)) for ic, t in temas))
    capa = ICONE_RE.sub(icone, capa)
    return """<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Slides · Aula {n} · {titulo}</title>
<link rel="icon" href="../../assets/img/favicon.png">
<link rel="stylesheet" href="../../assets/css/fontes.css">
<link rel="stylesheet" href="../../assets/css/slides.css">
<script src="../../assets/js/tema.js"></script>
</head>
<body>
{icones}
<div class="s-barra"><i></i></div>
<div class="s-relogio" hidden></div>
<main class="palco"><div class="deck">
{capa}{slides}
</div></main>
<a class="s-fechar" href="index.html" data-s-fechar aria-label="Fechar os slides e voltar para a aula" title="Fechar (Esc)"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></a>
<button class="s-nav ant" type="button" data-s-voltar aria-label="Slide anterior">‹</button>
<button class="s-nav prox" type="button" data-s-avancar aria-label="Próximo slide">›</button>
<div class="s-ui">
  <a href="index.html">← <span class="rotulo-bt">voltar para a aula</span></a>
  <span class="esp"></span>
  <button class="bt ferr" type="button" data-s-tela aria-label="Tela cheia" title="Tela cheia (F)"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span class="rotulo-ferr" data-rotulo>Tela cheia</span></button>
  <button class="bt ferr" type="button" data-s-crono aria-pressed="false" aria-label="Cronômetro" title="Cronômetro (T)"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M19 6l1.5-1.5"/></svg><span class="rotulo-ferr" data-crono-txt>Cronômetro</span></button>
  <a class="bt ferr" href="../../downloads/slides/aula-{n}.pdf" download="Slides - Aula {n} - {titulo_arq}.pdf" aria-label="Baixar os slides em PDF" title="Baixar os slides em PDF"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg><span class="rotulo-ferr">Baixar PDF</span></a>
  {tema_html}
  <button class="bt" type="button" data-s-voltar aria-label="Slide anterior">‹ <span class="rotulo-bt">Anterior</span></button>
  <span class="s-contador"></span>
  <button class="bt" type="button" data-s-avancar aria-label="Próximo slide"><span class="rotulo-bt">Próximo</span> ›</button>
</div>
<script src="../../assets/js/realce.js"></script>
<script src="../../assets/js/slides.js"></script>
</body>
</html>
""".format(n=n, titulo=html.escape(a["titulo"]), titulo_arq=html.escape(re.sub(r'[\\/:*?"<>|]+', "-", a["titulo"]).strip()), icones=ICONES, capa=capa, slides=corpo, tema_html=TEMA_HTML)

# ---------- aulas ----------
# Botão "pedir correção à IA" nos exercícios. Desligado até o professor decidir;
# para reativar, troque para True e rode o build de novo.
CORRECAO_IA = False
DICA_IA = """    <p class="dica-ia">🤖 <strong>Novo:</strong> terminou um exercício? Use <em>pedir correção à IA</em>: cole seu código e o site monta um pedido para você colar no Claude, ChatGPT ou Gemini. A IA diz se está certo e, se não estiver, onde e por que errou, sem entregar a resposta.</p>
    """
def bloco_exercicio(eid):
    opcional = eid.endswith("*")
    cod = eid.rstrip("*")
    ex = EXS[cod]
    return """<li class="ex" data-ex="{id}"{opc}>
  <div><span class="cod">{cod}</span><strong>{t}</strong>{estrela}<p>{corpo}</p></div>
  <div class="ex-acoes"><button class="marcar" type="button" aria-pressed="false">marcar como resolvido</button></div>
</li>""".format(id=eid, opc=" data-opcional" if opcional else "", cod=cod, t=html.escape(ex["t"]),
                 estrela='<span class="opc">★ opcional</span>' if opcional else "", corpo=html.escape(ex["body"]))

for i, a in enumerate(AULAS):
    n = a["num"]
    raiz = "../../"
    caminho = "logica-java/aula-%s/index.html" % n
    ant = AULAS[i - 1] if i > 0 else None
    prox = AULAS[i + 1] if i + 1 < len(AULAS) else None
    obr = obrigatorios(a)
    opc = len(a["exercicios"]) - len(obr)
    vimos = "".join("<li>%s</li>" % t for t in a["vimos"])
    codigos = "".join('<h3>%s</h3>\n<pre><code>%s</code></pre>\n' % (html.escape(c["titulo"]), html.escape(c["codigo"])) for c in a["codigos"])
    exs = "\n".join(bloco_exercicio(e) for e in a["exercicios"])
    vistos = AULAS[:i + 1]
    correcao = json.dumps({
        "aula": "Aula %s: %s" % (n, a["titulo"]),
        "vistos": ("aulas 01 a %s (%s)" % (n, "; ".join(x["titulo"] for x in vistos))) if i else "aula 01 (%s)" % a["titulo"],
    }, ensure_ascii=False).replace("</", "<\\/")
    nav_ant = '<a class="botao secundario" href="../aula-%s/index.html">← Aula %s</a>' % (ant["num"], ant["num"]) if ant else '<a class="botao secundario" href="../index.html">← Todas as aulas</a>'
    nav_prox = '<a class="botao primario" href="../aula-%s/index.html">Aula %s →</a>' % (prox["num"], prox["num"]) if prox else '<a class="botao primario" href="../../recursos.html">Recursos do curso →</a>'
    corpo = """
<section class="cab-aula"><div class="container"><div>
  <div class="migalhas"><a href="../index.html">Lógica com Java</a> · aula {n} de {tot}</div>
  <h1>{titulo}</h1>
  <p>{desc}</p>
  <div class="meta"><span>{nobr} exercícios{nopc}</span><span>slides em HTML</span><span>{lista_tema}</span></div>
  <div class="acoes">
    <a class="botao primario" href="slides.html">▶ Abrir os slides</a>
    <a class="botao secundario" href="#exercicios">Exercícios da aula</a>
    <a class="botao secundario" href="../../quiz.html#aula-{n}">Quiz da aula</a>
    <a class="botao secundario" href="#codigo">Código da aula</a>
    <a class="botao secundario" href="../../downloads/{pdf}" download>Caderno completo (PDF)</a>
  </div></div>
  <div class="ilustra"><img src="../../assets/img/aulas/aula-{n}.svg" alt=""></div>
</div></section>
<div class="container layout-aula">
<div class="conteudo">
  <section id="vimos"><h2>O que vimos na aula</h2>
    <div class="frase"><span class="lamp">💡</span><div><strong>Em uma frase</strong><p>{frase}</p></div></div>
    <ul class="vimos">{vimos}</ul></section>
  <section id="codigo"><h2>Código da aula</h2>
    <p>Os exemplos feitos em sala. Clique em <em>copiar</em>, cole no VS Code e rode. O nome do arquivo precisa ser igual ao nome da classe (ex.: <code>Main.java</code>).</p>
    {codigos}
    <p><a class="botao secundario" href="https://github.com/rodrigolyragti/logica-java-exemplos/tree/main/src/main/java/aula{n}" rel="noopener">Ver o código da aula {n} no GitHub</a></p></section>
  <section id="exercicios"><h2>Exercícios da aula</h2>
    <p>Resolva pelo menos os {nobr} obrigatórios. Os marcados com ★ são desafios opcionais. Não vale nota: a marcação serve só para você acompanhar seu progresso. Os testes de entrada e saída de cada exercício estão no <a href="../../downloads/{pdf}" download>caderno em PDF</a>.</p>
{dica_ia}<ul class="ex-lista">{exs}</ul>
{correcao_js}  </section>
  <section id="quiz"><h2>Quiz da aula</h2>
    <p>Teste o que ficou da aula com {nquiz} perguntas de múltipla escolha, verdadeiro ou falso e leitura de código. Cada resposta vem com a explicação.</p>
    <p><a class="botao primario" href="../../quiz.html#aula-{n}">Fazer o quiz da aula {n} →</a></p>
  </section>
  <section id="roteiro"><h2>Roteiro para resolver um exercício</h2>
    <p>Use os três passos em todo exercício. Eles evitam começar a programar sem saber aonde chegar.</p>
    <ol><li><strong>Análise: entenda o problema.</strong> O que entra (dados)? O que sai (resultado)? Quais são as regras? Use a tabela de teste do caderno como exemplo.</li>
    <li><strong>Construção: planeje e programe.</strong> Escreva os passos em português, depois decida: vai precisar de decisão (<code>if</code>, <code>switch</code>)? De repetição (<code>for</code>, <code>while</code>)? Quais variáveis?</li>
    <li><strong>Teste: confira e corrija.</strong> Rode com os valores da tabela, depois com casos limite (0, negativos, o maior valor) e com entradas estranhas. Corrigiu? Teste de novo.</li></ol>
  </section>
  <section id="travou"><h2>Travou? Faça nesta ordem</h2>
    <ol><li><strong>Leia a primeira linha do erro.</strong> Ela diz o arquivo, a linha e o motivo (ex.: <code>';' expected</code> = faltou ponto e vírgula).</li>
    <li><strong>Compare com o código da aula e com os slides.</strong> Quase sempre é uma chave, um ponto e vírgula ou uma letra maiúscula fora do lugar.</li>
    <li><strong>Pergunte no grupo da turma.</strong> Mande o print do erro <em>e</em> do código. Explicar a dúvida já ajuda a resolver.</li></ol>
  </section>
  <section id="revisar"><h2>Slides para revisão</h2>
    <p>Os slides são uma página web: use <kbd>→</kbd> e <kbd>←</kbd> para navegar, <kbd>F</kbd> para tela cheia. Para guardar em PDF, abra os slides e use <kbd>Ctrl</kbd> + <kbd>P</kbd> → “Salvar como PDF”.</p>
    <p><a class="botao secundario" href="slides.html">Abrir os slides da aula {n}</a></p>
  </section>
  <div class="nav-aulas">{nav_ant}{nav_prox}</div>
</div>
<aside>
  <div class="painel"><h3>Seu progresso</h3>
    <p class="sem-js aviso-js">Ative o JavaScript para marcar seu progresso.</p>
    <div class="com-js" hidden><div class="grande" data-contador>0 / {nobr}</div>
    <div class="progresso"><i data-barra></i></div>
    <div class="status" data-status>Ainda não começou</div></div>
  </div>
  <div class="painel"><h3>Nesta página</h3><ol>
    <li><a href="#vimos">O que vimos</a></li><li><a href="#codigo">Código da aula</a></li>
    <li><a href="#exercicios">Exercícios</a></li><li><a href="#quiz">Quiz</a></li><li><a href="#roteiro">Roteiro</a></li><li><a href="#travou">Travou?</a></li><li><a href="#revisar">Slides</a></li></ol></div>
</aside>
</div>
""".format(n=n, tot=len(AULAS), titulo=html.escape(a["titulo"]), desc=html.escape(a["descricao"]), nobr=len(obr),
           nopc=(" + %d opcionais" % opc) if opc else "", lista_tema=html.escape(a["lista"]["tema"]), pdf=a["lista"]["pdf"],
           nquiz=sum(1 for q in QUIZ if q["aula"] == n), vimos=vimos, frase=html.escape(a["frase"]), codigos=codigos, exs=exs,
           dica_ia=DICA_IA if CORRECAO_IA else "",
           correcao_js=('    <script type="application/json" id="correcao-dados">%s</script>\n    <script src="../../assets/js/correcao.js" defer></script>\n' % correcao) if CORRECAO_IA else "",
           nav_ant=nav_ant, nav_prox=nav_prox)
    gravar(caminho, cabecalho(raiz, "Aula %s · %s · Lógica com Java" % (n, a["titulo"]), a["descricao"], "logica-java/index.html", caminho,
                              ' data-aula="aula-%s"' % n) + corpo + rodape(raiz))

    # slides
    gravar("logica-java/aula-%s/slides.html" % n, montar_slides(a, raiz))

# ---------- página 404, sitemap e robots ----------
# A 404 pode aparecer em qualquer endereço do site, por isso usa caminhos absolutos.
RAIZ_ABS = "/" + URL.split("/", 3)[3].strip("/") + "/" if URL.count("/") >= 3 else "/"
corpo_404 = """<section class="cab-aula"><div class="container"><div>
<span class="etiqueta">página não encontrada</span>
<h1>Ops! Esta página não existe</h1>
<p>O endereço pode ter mudado ou ter sido digitado com algum erro. Use os botões abaixo para voltar.</p>
<div class="acoes">
  <a class="botao primario" href="{r}index.html">Ir para o início</a>
  <a class="botao secundario" href="{r}logica-java/index.html">Ver as aulas</a>
  <a class="botao secundario" href="{r}exercicios.html">Exercícios</a>
</div></div></div></section>
""".format(r=RAIZ_ABS)
gravar("404.html", cabecalho(RAIZ_ABS, "Página não encontrada · Lógica com Java", "Página não encontrada.", "", "404.html").replace('<link rel="canonical" href="%s/404.html">\n' % URL, '<meta name="robots" content="noindex">\n') + corpo_404 + rodape(RAIZ_ABS))

paginas_mapa = ["", "instalacao.html", "logica-java/", "exercicios.html", "quiz.html", "recursos.html"] + ["logica-java/aula-%s/" % a["num"] for a in AULAS]
gravar("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
       "".join("  <url><loc>%s/%s</loc></url>\n" % (URL, c) for c in paginas_mapa) + "</urlset>\n")
print("pronto.")
