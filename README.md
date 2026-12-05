# Lógica de Programação com Java

Portal do curso **Lógica de Programação com Java** (Treina Recife · Formação da base ao Full Stack com IA), do Prof. Rodrigo Lyra.

🌐 **Site:** https://rodrigolyragti.github.io/logica-java/

☕ **Código das aulas em Java:** [logica-java-exemplos](https://github.com/rodrigolyragti/logica-java-exemplos)

## O que tem no site

- Página de cada aula com resumo, código e exercícios (com marcação de progresso)
- Botão "pedir correção à IA" em cada exercício: monta um pedido com o enunciado e o código do aluno para colar no Claude, ChatGPT ou Gemini (o site não envia nada)
- Slides em HTML: ← → para navegar, F tela cheia, Ctrl+P para salvar em PDF
- Instalação do ambiente (JDK 25 + VS Code)
- Cadernos de exercícios em PDF, glossário e resumo da sintaxe
- Tema claro, escuro ou igual ao do sistema

## Para o professor: como editar

O conteúdo fica na pasta `_fonte`:

| Arquivo | O que tem |
|---|---|
| `curso.json` | dados do curso, das aulas e dos exercícios escolhidos |
| `slides/aula-NN.html` | os slides de cada aula |
| `paginas/*.html` | Início, Instalação, Recursos e Módulo |
| `exercicios.json` | enunciados dos exercícios |

Depois de editar, gere as páginas de novo (precisa do Python 3):

```
python _fonte/build.py
```

## Licença

- Conteúdo didático (textos, slides, exercícios e PDFs): [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)
- Código do site (`build.py`, JS e CSS): [MIT](LICENSE-MIT)
- Marcas da Treina Recife, foto do professor e fontes não estão incluídas nessas licenças. Detalhes em [LICENSE.md](LICENSE.md).
