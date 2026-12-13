"""Gera os PDFs dos slides (downloads/slides/aula-NN.pdf) a partir das páginas já montadas pelo build.py.

Uso, na pasta do repositório:
    python _fonte/build.py
    python _fonte/gerar_pdfs.py

Precisa do Playwright com o Chromium (pip install playwright && python -m playwright install chromium).
Rode de novo sempre que mudar algum slide.
"""
import asyncio, functools, glob, http.server, os, re, threading
from playwright.async_api import async_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, "downloads", "slides")


def servidor():
    class Silencioso(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Silencioso, directory=RAIZ)
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def main():
    os.makedirs(SAIDA, exist_ok=True)
    srv = servidor(); porta = srv.server_address[1]
    paginas = sorted(p for p in glob.glob(os.path.join(RAIZ, "*", "aula-*", "slides.html")))
    async with async_playwright() as p:
        nav = await p.chromium.launch()
        pg = await nav.new_page(color_scheme="light")
        for arq in paginas:
            rel = os.path.relpath(arq, RAIZ).replace(os.sep, "/")
            n = re.search(r"aula-(\d+)", rel).group(1)
            await pg.goto("http://127.0.0.1:%d/%s" % (porta, rel), wait_until="networkidle")
            await pg.evaluate("document.fonts.ready")
            destino = os.path.join(SAIDA, "aula-%s.pdf" % n)
            await pg.pdf(path=destino, width="1280px", height="720px", print_background=True, prefer_css_page_size=True)
            print("gerado: downloads/slides/aula-%s.pdf (%d KB)" % (n, os.path.getsize(destino) // 1024))
        await nav.close()
    srv.shutdown()


asyncio.run(main())
