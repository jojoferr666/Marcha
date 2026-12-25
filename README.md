# Marcha

Editor de redes, horários e gráficos de marchas de comboios. O mesmo editor no browser, no computador e no Android, e o mesmo ficheiro de projeto (`.fpl`), que também abre no FPLedit.

**[Abrir o editor](https://jojoferr666.github.io/Marcha/editor/index.html)** · [Site](https://jojoferr666.github.io/Marcha/) · [Documentação](https://jojoferr666.github.io/Marcha/documentacao.html) · [Tutoriais](https://jojoferr666.github.io/Marcha/tutoriais.html) · [Exemplos](https://jojoferr666.github.io/Marcha/exemplos.html) · [Descarregar](https://github.com/jojoferr666/Marcha/releases) · [Manual em PDF](docs/manuais/marcha-manual-pt.pdf)

[Read this in English](README.en.md)

![Um gráfico de marchas à esquerda e a rede com comboios em circulação à direita](docs/imagens/espaco.webp)

## O que faz

| | |
| --- | --- |
| **Rede** | Escreve ou cola várias estações de seguida. Mapa e esquema, como um mapa de metro. Vias com nome, plataforma, comprimento e sentido. |
| **Comboios** | Serviços com cadência e regresso, que se refazem quando mudas a cadência. Arrastar no gráfico, escrever no horário, colar do Excel. |
| **Quadro** | As vias uma a uma, com os comboios a andar. Desvia um comboio só nesse dia ou para sempre. |
| **Material** | Locomotivas, automotoras, carruagens, composições e rotações. Cada composição pode ter outra rotação em cada dia; se acabar longe, há propostas para a trazer. |
| **Pessoal** | Turnos de maquinista, revisor e bar, cada um com as suas regras de condução, pausas e descanso. |
| **Conflitos** | Via única, estações, cantões, margens, material, turnos e ligações. Resolve um de cada vez ou todos ao mesmo tempo. |
| **Atrasos** | Quem espera por quem, onde se ultrapassa e que ligações se perdem. |
| **Tempos e capacidade** | Tempos calculados com forças, rampas e curvas. Capacidade pelo método do Código 406 da UIC. São contas para planear, não certificados. |
| **Calendário** | Dias da semana, feriados, exceções e variantes para obras. |
| **Documentos** | Horário de estação, gráfico, fascículo do maquinista, tabela da linha, horário de composição, folhas de turno, desvios e relatório de tempos. |
| **Dados** | Lê `.fpl`, CSV, Excel, GTFS, OpenStreetMap e o horário exportado do NIMBY Rails. Escreve `.fpl`, CSV, Excel, GTFS, PDF, HTML, SVG e PNG. |
| **Dois aparelhos** | O mesmo ficheiro numa pasta partilhada, com as mudanças dos dois lados juntas. |

O programa, os manuais e os tutoriais estão em português e em inglês. O que falta está em [O que não faz](https://jojoferr666.github.io/Marcha/documentacao.html#falta).

## Pôr a funcionar

| Quero | Preciso de | Faço |
| --- | --- | --- |
| Usar no browser | nada | abrir o endereço em cima; depois da primeira vez abre sem internet |
| O site neste computador | Node.js 22.12 | `npm run site` e abrir o endereço que aparece |
| A aplicação de computador | Node.js 22.12 | `npm install` (só na primeira vez) e `npm start` |
| O instalador do computador | o mesmo | `npm run instalador`; fica em `instaladores/` |
| A aplicação Android | Android Studio | abrir a pasta `android/` e carregar em **Run** |

No PowerShell do Windows escreve `npm.cmd` em vez de `npm`, se aparecer o erro «running scripts is disabled».

## Pastas

```
docs/                 o site (é esta pasta que o GitHub Pages publica)
  index.html          página inicial
  documentacao.html   o manual
  tutoriais.html      34 tutoriais
  exemplos.html       página dos exemplos
  en/                 as mesmas quatro páginas em inglês
  manuais/            o manual em PDF, em português e inglês
  exemplos/           21 projetos .fpl e 5 ficheiros para importar
  editor/             o editor, igual nas três aplicações
  sw.js               deixa o site abrir sem internet
desktop/              janela, menus, ficheiros e PDF no computador (Electron)
android/              janela, ficheiros e impressão no Android (Kotlin)
testes/testa.cjs      os testes do editor
```

O `docs/` não se copia: o Electron e o Android mostram-no a partir daqui. Quem muda o editor muda-o nos três.

## O editor por dentro

Não há compilação nem bibliotecas: são ficheiros JavaScript simples, carregados por ordem no `index.html`.

| Ficheiro | O que tem |
| --- | --- |
| `projeto.js` | O projeto: ler e escrever o `.fpl`, estações, comboios, conflitos, anular |
| `material.js` | Serviços, veículos, composições, rotações, calendário, variantes, tempos de marcha |
| `regras.js` | Regras de aspeto, verificações, atrasos, números da oferta |
| `importa.js` | CSV, Excel, GTFS, NIMBY Rails, OpenStreetMap, comparação, ligação só para ver |
| `vias.js` | Vias e sentidos, via por serviço, desvios, noites na estação |
| `pessoal.js` | Escala das composições, marcha de serviço, funções e turnos |
| `quadro.js` | O Quadro |
| `atrasos.js`, `resolve.js` | Dependências e atrasos; resolver os conflitos todos |
| `tempos.js`, `capacidade.js` | Tempos com forças; capacidade UIC 406 |
| `ligado.js` | O mesmo ficheiro em dois aparelhos |
| `esquema.js`, `rede.js`, `grafico.js` | O desenho do esquema, da rede e do gráfico |
| `base.js`, `separadores.js` | Botões, caixas, menus, definições do aparelho e separadores |
| `vistas.js`, `fichas.js`, `caixas.js`, `listas.js`, `paineis.js`, `documentos.js`, `definicoes.js` | O que aparece em cada separador, ficha e caixa |
| `idioma.js` | A tradução para inglês |
| `app.js` | Comandos, menus, atalhos e arranque |

Para um separador novo, junta uma entrada a `TIPOS`. Para um comando novo, junta-o a `CMD` e a `MENUS`, em `app.js`. O campo `doc` de cada separador é a secção do manual que o botão de ajuda abre.

O ficheiro `.fpl` é o único sítio com os dados do projeto. O que o Marcha acrescenta vai num elemento `<marcha>` e em atributos `marcha-…`; o resto fica como o FPLedit o escreveu.

## Traduzir

O código está escrito em português e `idioma.js` troca os textos no ecrã. Para acrescentar ou corrigir uma frase em inglês, muda `EN` (frases inteiras) ou `EN_COM` (frases com partes que mudam, marcadas com `{}`). Uma frase sem tradução aparece em português. As páginas em inglês estão em `docs/en/`, com os mesmos nomes de secção.

## Testes

```
npm install --no-save playwright
npx playwright install chromium
npm test
```

Os testes abrem o editor num Chrome e experimentam o motor, os formatos, o ecrã, o telemóvel, o inglês e a ligação ao Android. Correm também os da aplicação de computador. O que não experimentam: um Android a sério, macOS, Firefox e Safari.

## Lançar uma versão

1. Sobe o número em `package.json`, em `android/app/build.gradle.kts` (`versionName` e `versionCode`) e em `VERSAO`, no `docs/editor/definicoes.js`.
2. `npm test`.
3. Faz commit e push. O site atualiza-se sozinho em poucos minutos.
4. `npm run instalador` para o `.exe` ou o `.AppImage`. No Android Studio, **Build › Generate Signed App Bundle or APK › APK**.
5. No GitHub, **Releases › Draft a new release**, com a etiqueta `v` e o número (por exemplo `v3.0.0`). Junta os ficheiros e publica.

A página inicial do site encontra a última versão e mostra os botões para descarregar.

## Privacidade

Os projetos ficam no teu aparelho. O Marcha não tem contas nem servidor. Só usa a internet para o mapa e a procura do OpenStreetMap, quando os pedes, e para perguntar ao GitHub qual é a última versão. Nas aplicações, essa pergunta desliga-se em Definições › Aspeto.

## Créditos

- Letra Barlow, licença SIL OFL 1.1 (`docs/editor/letras/`).
- Ícones Lucide, licença ISC.
- Mapas © contribuidores do OpenStreetMap, licença ODbL.
- Formato `.fpl` do FPLedit e do JTrainGraph. O Marcha não usa o código deles nem lhes pertence.

As estações de alguns exemplos são reais. Os horários são inventados.
