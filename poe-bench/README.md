# POE-INGEST-01 — bancada de fidelidade, 22/12/2026

## Estado
Bancada independente e sintética, não uma validação dos conversores de Matthew Pusey. Revisões efetivamente encontradas nos forks e upstream:

- paper-to-markdown: `637c39e31ac958cf3ce37a2c0d3c9e0e1788b9a0`.
- gdag-opt: `9331e82929fab0afb9d01f949ee8b5732d5ddac5`.

## Triagem estática e fronteiras
A revisão de entrada de paper2md.py, pagemarks.py, srcdiff.py, verify.py, pdfpages.py e katex_check.js identificou:
- parser pylatexenc, flags explícitos, uso de .aux/.bbl; a marcação da página depende de PDF; referências e macros não resolvidas devem ser examinadas.
- Resolução de includes relativos e leitura de arquivos locais; não usar entradas arbitrárias em ambiente com credenciais. Chamadas de pdftotext, tesseract e Node dependem da instalação e do PATH. Nenhum bloqueio geral de acesso à árvore de arquivos foi demonstrado.
- O diff de frequência de palavras em srcdiff não é prova de equivalência matemática, preservação de relações ou ordem. A verificação interna de sintaxe também não é prova de equivalência ao original.
- A dependência pylatexenc não estava instalada, nem Cython para gdag. Não foi possível estabelecer sandbox independente sem rede (unshare/bwrap rejeitados pelo ambiente). Não instalei nem executei código upstream. pdflatex existia, mas faltava pdflatex.fmt; portanto o PDF do ensaio foi produzido diretamente com ReportLab a partir da fixture própria, não compilado do .tex.
- gdag-opt contém classificação de grafos generalizados e independências condicionais (enumdags.pyx/closure.pyx); não é um sistema de logs de PulseNet. LICENSE.txt declara MIT, mas bitfuncs.pyx traz cabeçalho GPL-2.0-or-later. Preservar ambos e esclarecer a licença antes de copiar esse arquivo para outro projeto.

## Reprodução local
Requer Python 3 + ReportLab, fonte DejaVu Sans, Poppler pdftotext e Node.js. Sem dependências do fork:
```sh
cd poe-bench
python generate_fixture.py
pdftotext -layout fixture.pdf fixture.txt
node bench.mjs
```
fixture.tex é a especificação LaTeX correspondente, não usada para compilar o PDF. O PDF possui página impressa 7, equação r=-2x+1 (número 1), duas condicionais distintas e referência fictícia [1]. A extração pdftotext foi conferida por asserções; seis candidatos Markdown controlados, um íntegro e cinco adulterados, foram avaliados. Resultado: 1/1 íntegro aceito; 5/5 adulterados rejeitados pelo oráculo literal; o multiconjunto de palavras sozinho aceita 2/5 indevidamente (troca de sinal e inversão das duas condições). Não é teste de sensibilidade em documentos reais nem do srcdiff em si; as mutações são artificiais.

## Causalidade e proveniência
Com envio registrado às 105 e recebimento às 95 em relógios diferentes, o grafo de dependência de mensagens preserva envio → recebimento → próximo evento e sinaliza discrepância de relógio. Não confundir ordem topológica com tempo físico ou causalidade inferida. Uma causa não observada U, binária e equiprovável, com A=B=U, produz P(A=1,B=1)=0,5 e P(A=1)P(B=1)=0,25, sem aresta causal direta A→B. É uma contraprova de inferência de independência por ausência de aresta, não resultado de gdag-opt.

## Critérios da próxima rodada
Isolar dependências aprovadas, executar paper2md no fixture.tex com aux/PDF de mesma origem, testar manifesto e comparação independente com sinal, inequações, numeração, citações, localização de página e condicionais associadas. Não promover saída com campos essenciais ausentes ou flags não resolvidos. Fazer teste cego em corpus sintético maior. Restringir grafo de proveniência a relações observadas; separar hipótese causal com variáveis latentes e condições declaradas. Sem alteração da main, sem PR upstream, sem corpus privado nem credenciais.
