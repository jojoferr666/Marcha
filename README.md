# Marcha

Editor de redes, horários e gráficos de marchas de comboios. O mesmo editor no browser, no computador e no Android, e o mesmo ficheiro de projeto (`.fpl`), que também abre no FPLedit.

**[Abrir o editor](https://jojoferr666.github.io/Marcha/editor/index.html)** · [Site](https://jojoferr666.github.io/Marcha/) · [Documentação](https://jojoferr666.github.io/Marcha/documentacao.html) · [Tutoriais](https://jojoferr666.github.io/Marcha/tutoriais.html) · [Exemplos](https://jojoferr666.github.io/Marcha/exemplos.html) · [Extensões](https://jojoferr666.github.io/Marcha/extensoes.html) · [Descarregar](https://github.com/jojoferr666/Marcha/releases) · [Manual em PDF](docs/manuais/marcha-manual-pt.pdf)

[Read this in English](README.en.md)

![O gráfico, a rede e o Quadro encostados, e o horário numa janela a flutuar](docs/imagens/janelas.webp)

## O que faz

| | |
| --- | --- |
| **Rede** | Escreve ou cola várias estações de seguida. Mapa e esquema, como um mapa de metro. Vias com nome, plataforma, comprimento e sentido. |
| **Comboios** | Serviços com cadência e regresso, que se refazem quando mudas a cadência. Arrastar no gráfico, escrever no horário, colar do Excel. |
| **Pedidos** | Dizes de onde a onde, de quanto em quanto tempo e que ligações queres. O Marcha escolhe os minutos e mostra três horários para comparares. Para começar, em redes simples. |
| **Desafios** | A mesma rede e os mesmos pedidos para ti e para o Marcha. O teu horário mede-se contra o dele e dá pontos. |
| **Quadro** | A rede toda via a via, com os comboios a andar pelos traços e cada linha sempre do mesmo lado. Muda vias, plataformas e mudanças de linha, e desvia comboios. Mostra sinais, caminhos reservados e o material parado. As redes grandes vêm em faixas. |
| **Material** | Locomotivas, automotoras, carruagens, composições e rotações. Cada composição pode ter outra rotação em cada dia; se acabar longe, há propostas para a trazer. |
| **Parque e manobras** | O material está sempre numa via: sai de onde chegou, faz manobras e dorme no parque, na oficina ou num depósito sem fundo. |
| **Pessoal** | Turnos de maquinista, revisor e bar, cada um com as suas regras de condução, pausas e descanso. |
| **Conflitos** | Via única, estações, agulhas, cantões, margens, material, turnos e ligações. Compara várias soluções e o que cada uma causa a seguir: esperar, mudar de via, de percurso ou de dia, ou passar a autocarro. Em último caso propõe suprimir um comboio. Cada par de comboios tem uma linha só, e o que depende de horas calculadas fica como aviso leve. |
| **Atrasos** | Quem espera por quem, onde se ultrapassa e que ligações se perdem. Cinco regras para quem passa primeiro. Quantos chegam a horas em centenas de dias simulados, e onde pôr folgas. Regular um dia: o relógio anda, és tu a decidir quem segue, volta para trás, vai por outro lado ou é suprimido, e no fim tens uma nota. |
| **Tempos e capacidade** | Tempos calculados com forças, rampas e curvas. Capacidade pelo método do Código 406 da UIC. São contas para planear, não certificados. |
| **Minutos nos nós** | A rede com os minutos de cada serviço em cada nó e as esperas ao mudar. |
| **Calendário** | Uma semana de cada vez nos horários com datas. Dias da semana, feriados, exceções e variantes para obras, com horas, percursos, dias e autocarros próprios. |
| **Comparar** | Dois horários, ou duas semanas do mesmo, lado a lado: pontualidade, conflitos, velocidade, composições e tempos de viagem. |
| **Documentos** | Horário de estação, gráfico, fascículo do maquinista, tabela da linha, horário de composição, folhas de turno, desvios, relatório de tempos, chegadas, horário de bolso, aviso de obras, mapa de linhas, folha do parque e folha da composição. |
| **Extensões** | Ficheiros `.marcha`, só com dados, em sete pastas: modelos para imprimir, material, pessoal, aspeto do gráfico, redes, cenários e valores. 58 já vêm feitas, e há mais no site. |
| **Dados** | Lê `.fpl`, CSV, Excel, GTFS (de qualquer tamanho, com vias, traçado e mais do que um no mesmo projeto; quando sai um novo, traz só o que mudou), OpenStreetMap, o registo europeu das linhas (RINF) e o NIMBY Rails. Escreve `.fpl`, CSV, Excel, GTFS (com vias, acessos e traçado), GeoJSON, PDF, HTML, SVG e PNG. |
| **NIMBY Rails** | Traz o horário, o mapa, o jogo gravado, os resultados (`.tsv`) e os mods de comboios. Escreve uma cópia do jogo com as tuas horas, turnos, plataformas, nomes e etiquetas. Mostra o que aconteceu em cada dia, diz que comboios vão cheios e quantos faltam, e deixa experimentar outra frequência antes de mudares. A partir de um GTFS, desenha as vias e as estações em blueprint e depois cria as linhas, as listas e os turnos. Juntas ou tiras vias uma a uma ou por zonas, e vês as linhas em construção, planeadas, desativadas e demolidas. Escreve só na versão 1.20.5 do jogo. |
| **Janelas** | Quantas quiseres: encostam às bordas e umas às outras, ou flutuam. Faixa de ferramentas completa ou numa linha, e painéis que mudam de lado. Guardas as tuas arrumações com um nome. |
| **Comandos** | Um painel onde se escreve `moveTrain(13101, -4)` em vez de carregar, com `\help`, exemplos e o registo de tudo o que se fez, com as horas. Os que repetes juntam-se em botões teus. |
| **Aprender** | 75 tutoriais, 72 deles guiados dentro do editor, com a percentagem do que já fizeste, 12 vídeos curtos e [dois vídeos com voz](https://jojoferr666.github.io/Marcha/videos.html), por capítulos. |
| **Vários projetos** | Abre na página dos projetos. Cada projeto tem a sua janela, e fecha-se sem fechar o Marcha. |
| **Dois aparelhos** | O mesmo ficheiro numa pasta partilhada, com as mudanças dos dois lados juntas. |

O programa, os manuais, os tutoriais e os exemplos estão em português e em inglês. O que falta está em [O que não faz](https://jojoferr666.github.io/Marcha/documentacao.html#falta).

## Instalar

Descarrega o `.exe` (Windows 10 ou 11, 64 bits) ou o `.apk` (Android 8 ou mais recente) em [Releases](https://github.com/jojoferr666/Marcha/releases). Daí para a frente, as duas aplicações procuram versões novas quando abrem e instalam-nas quando mandas.

## Pôr a funcionar a partir do código

| Quero | Preciso de | Faço |
| --- | --- | --- |
| Usar no browser | nada | abrir o endereço em cima; depois da primeira vez abre sem internet |
| O site neste computador | Node.js 22.12 | `npm run site` e abrir o endereço que aparece |
| A aplicação de computador | Node.js 22.12 | `npm install` (só na primeira vez) e `npm start` |
| O instalador do Windows | o mesmo, num computador com Windows | `npm run instalador`; fica em `instaladores/` |
| A aplicação Android | Android Studio | abrir a pasta `android/` e carregar em **Run** |

No PowerShell do Windows escreve `npm.cmd` em vez de `npm`, se aparecer o erro «running scripts is disabled».

## Pastas

```
docs/                 o site (é esta pasta que o GitHub Pages publica)
  index.html          página inicial
  documentacao.html   o manual
  comandos.html       manual do painel de comandos
  onde-esta.html      onde está cada função da 3.5.0
  tutoriais.html      75 tutoriais
  exemplos.html       página dos exemplos
  extensoes.html      página das extensões; os ficheiros estão em extensoes/
  en/                 as mesmas páginas em inglês
  manuais/            o manual e o dos comandos em PDF, em português e inglês
  exemplos/           33 projetos .fpl, 11 ficheiros para importar e uma lista de comandos; en/ tem-nos em inglês
  videos.html         os dois vídeos com voz, por capítulos
  videos/             os capítulos dos vídeos com voz e 12 vídeos curtos, em português e inglês
  editor/             o editor, igual nas três aplicações
  sw.js               deixa o site abrir sem internet
desktop/              janela, menus, ficheiros e PDF no computador (Electron)
android/              janela, ficheiros e impressão no Android (Kotlin)
testes/testa.cjs      os testes do editor
testes/extensoes.cjs  confere as extensões do site e faz a lista delas
.github/workflows/    os testes e a compilação de cada versão, no GitHub
```

O `docs/` não se copia: o Electron e o Android mostram-no a partir daqui. Quem muda o editor muda-o nos três.

## O editor por dentro

Não há compilação nem bibliotecas: são ficheiros JavaScript simples, carregados por ordem no `index.html`.

| Ficheiro | O que tem |
| --- | --- |
| `projeto.js` | O projeto: ler e escrever o `.fpl`, estações, comboios, conflitos, anular |
| `material.js` | Serviços, veículos, composições, rotações, calendário, variantes, tempos de marcha |
| `regras.js` | Regras de aspeto, verificações, atrasos, números da oferta |
| `importa.js` | CSV, Excel, horário do NIMBY Rails, OpenStreetMap, comparação, ligação só para ver |
| `nimby.js`, `fzstd.js` | NIMBY Rails: mods, mapa e leitura rápida do jogo gravado; a descompressão zstd |
| `jogo.js`, `copia.js`, `nojogo.js` | O jogo gravado, registo a registo; a escrita da cópia e a confirmação; o separador «Jogo do NIMBY Rails» |
| `resultado.js`, `vigia.js`, `agulhas.js` | O `.tsv` com o que aconteceu; a pasta do jogo no Windows; as agulhas verdadeiras no Quadro |
| `conselhos.js`, `normas.js` | Procura, lotação, frequência, «E se…?» e os botões com comandos; nomes e etiquetas |
| `obra.js`, `criar.js`, `mlt.js` | Vias tiradas do OpenStreetMap ou do mapa do jogo, blueprints; linhas, listas e turnos; o leitor dos azulejos do mapa |
| `gtfs.js` | Ler um GTFS aos pedaços e juntá-lo ao projeto: estações, traçado, vias, calendário |
| `atualiza.js` | Trazer uma versão nova de um GTFS já importado; escrever um GTFS |
| `pedidos.js`, `desafio.js` | O horário feito a partir de pedidos; os desafios e os pontos |
| `vias.js` | Vias, sentidos e mudanças de linha, via por serviço, desvios, noites na estação |
| `parque.js` | Onde está o material: via herdada, manobras, parque, oficina e depósito sem fundo |
| `desvios.js` | Outro percurso, outros dias e autocarros numa variante |
| `pessoal.js` | Escala das composições, marcha de serviço, funções e turnos |
| `planta.js`, `quadro.js` | O desenho da rede via a via, com o lado de cada linha e os caminhos nas agulhas; o Quadro |
| `atrasos.js`, `resolve.js` | Dependências, atrasos e quem passa primeiro; soluções para um conflito ou para todos |
| `tempos.js`, `capacidade.js` | Tempos com forças; capacidade UIC 406 |
| `rinf.js` | Vias, rampas, curvas e velocidades do registo europeu |
| `nos.js`, `pontual.js` | Minutos nos nós; pontualidade em muitos dias e folgas |
| `regular.js`, `compara.js` | Regular um dia; dois horários lado a lado |
| `impressos.js`, `extensoes.js` | Seis documentos; as extensões e as que já vêm feitas (`EXT0`) |
| `guia.js`, `guiados.js` | Os tutoriais guiados (`GUIADOS`), a lista de todos com o progresso e os vídeos |
| `ligado.js` | O mesmo ficheiro em dois aparelhos |
| `esquema.js`, `rede.js`, `grafico.js` | O desenho do esquema, da rede e do gráfico |
| `base.js` | Botões, caixas, menus e definições do aparelho |
| `separadores.js`, `faixa.js`, `lados.js` | As janelas e os separadores; a faixa de ferramentas; os painéis dos lados |
| `comandos.js` | As funções do painel de comandos, a ajuda delas e o registo |
| `pasta.js` | A pasta do Marcha no Android |
| `vistas.js`, `fichas.js`, `caixas.js`, `listas.js`, `paineis.js`, `documentos.js`, `definicoes.js` | O que aparece em cada separador, ficha e caixa |
| `idioma.js`, `nomes.js` | A tradução para inglês; os nomes dos exemplos em inglês |
| `casa.js` | A página dos projetos, fechar um projeto e as várias janelas |
| `app.js` | Comandos, menus, atalhos e arranque |

Para um separador novo, junta uma entrada a `TIPOS`. Para um comando novo, junta-o a `CMD` e a `MENUS`, em `app.js`, a `FAIXA`, em `faixa.js`, e a `TEXTO_CMD`, em `comandos.js`. Para uma função nova do painel de comandos, junta uma linha a `TEXTO_FN` e a função a `FAZ`; os testes falham se lhe faltar a ajuda, o exemplo ou o lugar no manual. Para um tutorial guiado novo, junta-o a `GUIADOS` e a `TUTORIAIS`, em `guia.js`: cada passo tem o texto, o sítio a mostrar, como se sabe que está feito e como se faz sozinho. O campo `doc` de cada separador é a secção do manual que o botão de ajuda abre.

## Extensões

Um ficheiro `.marcha` é JSON: `{ "marcha": 1, "tipo": …, "nome": …, "nota": …, "dados": … }`. O tipo é `modelo`, `material`, `pessoal`, `aspeto`, `rede`, `cenario` ou `valores`. Um `.zip` pode ter vários, em pastas. Para veres o formato, abre `docs/exemplos/extensoes.zip`. Só levam dados: `leExt`, em `extensoes.js`, confirma cada campo e tira do CSS tudo o que vá à internet.

As que as pessoas partilham estão em `docs/extensoes/`, uma por ficheiro. Alguém propõe uma com um pull request, e `.github/workflows/extensoes.yml` confere-a. Lê sempre o ficheiro antes de aceitar: o teste vê se está bem feito, não se é apropriado. Depois de aceites, aparecem logo no site e no editor. Para as pores também na lista que funciona sem internet, corre `node testes/extensoes.cjs`.

## A pasta do Marcha

No computador, os projetos ficam em `Documentos/Marcha/Projetos/<nome>/`, cada um com as suas `Cópias`, e as extensões em `Documentos/Marcha/Extensões/`, um ficheiro por título: as que já vêm em `Do Marcha` e as tuas em `Minhas`. Não estão na pasta do programa porque o instalador apaga-a em cada atualização. O sítio muda-se em Definições › Ficheiros. No Android escolhe-se uma pasta do telemóvel no mesmo sítio, e fica igual (`Pasta.kt` e `pasta.js`).

O ficheiro `.fpl` é o único sítio com os dados do projeto. O que o Marcha acrescenta vai num elemento `<marcha>` e em atributos `marcha-…`; o resto fica como o FPLedit o escreveu.

## Traduzir

O código está escrito em português e `idioma.js` troca os textos no ecrã. Para acrescentar ou corrigir uma frase em inglês, muda `EN` (frases inteiras) ou `EN_COM` (frases com partes que mudam, marcadas com `{}`). Uma frase sem tradução aparece em português. As páginas em inglês estão em `docs/en/`, com os mesmos nomes de secção.

## Testes

```
npm install --no-save playwright
npx playwright install chromium
npm test
```

Os testes abrem o editor num Chrome e experimentam o motor, os formatos, o ecrã, o telemóvel, o inglês e a ligação ao Android. Correm também os da aplicação de computador. O que não experimentam: um Android a sério, o instalador do Windows, Firefox e Safari.

## Lançar uma versão

1. Sobe o número em `package.json`, em `android/app/build.gradle.kts` (`versionName` e `versionCode`) e em `VERSAO`, no `docs/editor/definicoes.js`.
2. `npm test`.
3. Faz commit e push. O site atualiza-se sozinho em poucos minutos.
4. Cria a etiqueta com o mesmo número e envia-a: `git tag v5.0.0` e `git push origin v5.0.0`.

A etiqueta põe o GitHub a trabalhar (`.github/workflows/lancar.yml`): corre os testes, compila o `Marcha-win.exe` e o `Marcha.apk` e cria a Release com os dois. Se já tiveres criado a Release à mão no site do GitHub, junta-lhe os ficheiros. Se alguma coisa falhar, não há Release. Uma etiqueta acabada em `-teste` (`v5.0.0-teste`) lança uma versão de teste, que as aplicações instaladas não propõem a ninguém. Em **Actions › Lançar versão › Run workflow** faz tudo menos a Release, para experimentar.

O `.apk` só sai assinado se o repositório tiver estes segredos, em **Settings › Secrets and variables › Actions**:

| Segredo | O que é |
| --- | --- |
| `CHAVE_ANDROID` | o ficheiro `.jks` da chave, em base64 |
| `CHAVE_SENHA` | a senha do ficheiro |
| `CHAVE_NOME` | o nome (alias) da chave |
| `CHAVE_NOME_SENHA` | a senha da chave |

Usa sempre a mesma chave: o Android recusa atualizar uma aplicação assinada com outra. Guarda uma cópia dela fora do repositório.

A página inicial do site e as aplicações encontram a última versão por esta Release. O site mostra também o texto que lhe escreveres, em «O que há de novo». Se o texto tiver um título `## English`, a página em inglês mostra o que vem depois dele e a portuguesa o que vem antes.

## Privacidade

Os projetos ficam no teu aparelho. O Marcha não tem contas nem servidor. Só usa a internet para o mapa, a procura e as vias do OpenStreetMap, para o registo europeu das linhas e para as extensões do site, quando os pedes, e para perguntar ao GitHub qual é a última versão. Nas aplicações, essa pergunta desliga-se em Definições › Aspeto. Uma versão nova só se descarrega quando carregas em «Instalar agora».

## Licença

O código é livre, com a [licença MIT](LICENSE): podes usá-lo, mudá-lo e distribuí-lo, desde que mantenhas o aviso de autoria. As letras, os ícones e os mapas têm as licenças deles.

## Créditos

O texto completo das licenças do código está em [LICENCAS.txt](docs/editor/LICENCAS.txt). Na aplicação, a mesma lista está em Definições › Sobre › Ver os créditos.

**Código e letra de outros, dentro do Marcha**

- [fzstd](https://github.com/101arrowz/fzstd), de Arjun Barrett, licença MIT: abre os jogos gravados (`docs/editor/fzstd.js`).
- [@maplibre/mlt](https://github.com/maplibre/maplibre-tile-spec) 1.2.1, do MapLibre, licenças MIT e Apache-2.0: lê o mapa do jogo (`docs/editor/mlt.js`).
- Ícones [Lucide](https://lucide.dev), licença ISC.
- Letra [Barlow](https://github.com/jpt/barlow), de Jeremy Tribby, licença SIL OFL 1.1 (`docs/editor/letras/`).

**Dados**

- Mapas e vias © contribuidores do [OpenStreetMap](https://www.openstreetmap.org/copyright), licença ODbL. O mapa do jogo segue a organização do [OpenMapTiles](https://openmaptiles.org).
- O mapa do Marcha é feito em [Marcha-mapas](https://github.com/jojoferr666/Marcha-mapas), com as cópias por país da [Geofabrik](https://download.geofabrik.de) e, para as linhas demolidas, com o [OpenHistoricalMap](https://www.openhistoricalmap.org).
- Vias, rampas, curvas e velocidades: [RINF](https://rinf.data.era.europa.eu), da Agência Ferroviária da União Europeia e dos gestores das redes.

**Formatos e ideias, sem usar o código deles**

- [FPLedit](https://fahrplan.manuelhu.de) e [JTrainGraph](https://sourceforge.net/projects/jtraingraph/): o ficheiro `.fpl` e o horário em gráfico.
- [Rail Graph](https://railgraph.app): escrever estações depressa. [StellwerkSim](https://www.stellwerksim.de): o Quadro com a rede toda.
- [NIMBY Timetable Toolkit](https://github.com/adaihappyjan/NIMBY-Timetable-Toolkit), de adaihappyjan, licença MIT: serviu para estudar o formato do jogo gravado.
- [Turnout](https://github.com/SuperManifolds/Turnout), de Alex Sørlie, licença MIT: criar vias do jogo a partir do mapa, e o formato dos blueprints.
- NIMBY Timetable Planner: parte dos resultados e dos conselhos, com autorização do autor para servir de inspiração.
- [Ferramentas de mheinzerling](https://mheinzerling.de/nimby): comparar o tempo que os passageiros esperam com o do horário.

**Voz dos vídeos**: M02, uma voz inventada em português de Portugal, do [tiny-voca PT-PT](https://github.com/joseruimemory/tiny-voca-pt-pt) de José Rui, com licença Apache-2.0. É feito sobre o [tiny-voca](https://github.com/n4ze3m/tiny-voca) de Muhammed Nazeem. O modelo não vai dentro do Marcha.

O Marcha não pertence a nenhum destes projetos, nem ao NIMBY Rails, à Weird and Wry ou à Steam, e não tem o apoio deles. Os mods são dos autores deles.

As estações de alguns exemplos são reais. Os horários são inventados.
