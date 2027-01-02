// Idioma do editor. O código está escrito em português; em inglês, este ficheiro troca os textos que aparecem no ecrã.
const IDIOMA = /[?&]idioma=(pt|en)\b/.exec(location.search)?.[1] ?? APP.idioma ?? (/^pt/i.test(navigator.language) ? 'pt' : 'en');
const EN = {
"todos os dias": "every day",
"dias úteis": "weekdays",
"sábados": "Saturdays",
"fim de semana": "weekend",
"sáb": "Sat",
"Locomotiva": "Locomotive",
"Automotora": "Multiple unit",
"Carruagem ou vagão": "Coach or wagon",
"manutenção": "maintenance",
"marcha em vazio": "empty run",
"O serviço precisa de um nome.": "The service needs a name.",
"Mudar serviço": "Change service",
"Criar serviço": "Create service",
"Uma estação deste serviço já não existe.": "A station of this service no longer exists.",
"Não há caminho entre essas estações.": "There is no path between those stations.",
"A velocidade tem de ser maior do que zero.": "The speed must be greater than zero.",
"Escolhe pelo menos um dia.": "Choose at least one day.",
"São mais de 500 comboios. Aumenta o intervalo.": "That is more than 500 trains. Increase the interval.",
"Apagar serviço": "Delete service",
"Juntar ao serviço": "Add to service",
"Num ficheiro de uma só linha o percurso é sempre o mesmo.": "In a single-line file the route is always the same.",
"Mudar percurso": "Change route",
"Refazer horas": "Recalculate times",
"Repartir horas": "Spread times",
"Duplicar comboio": "Duplicate train",
"Elétrica": "Electric",
"Numerar comboios": "Number trains",
"Associar comboio": "Assign train",
"Mudar rotação": "Change roster",
"Tirar da rotação": "Remove from roster",
"Rotação": "Roster",
"Turno": "Shift",
"Rotações automáticas": "Automatic rosters",
"Turnos automáticos": "Automatic shifts",
"Ano Novo": "New Year's Day",
"Sexta-feira Santa": "Good Friday",
"Páscoa": "Easter",
"Dia da Liberdade": "Freedom Day",
"Dia do Trabalhador": "Labour Day",
"Corpo de Deus": "Corpus Christi",
"Dia de Portugal": "Portugal Day",
"Assunção de Nossa Senhora": "Assumption",
"Implantação da República": "Republic Day",
"Todos os Santos": "All Saints",
"Restauração da Independência": "Restoration of Independence",
"Imaculada Conceição": "Immaculate Conception",
"Natal": "Christmas",
"começa por": "starts with",
"acaba em": "ends with",
"contém": "contains",
"é igual a": "is",
"não contém": "does not contain",
"Estação sem nome": "Station without a name",
"Uma estação não tem nome.": "A station has no name.",
"Tem horas em menos de duas estações.": "It has times at fewer than two stations.",
"Uma estação não tem": "One station has no",
"Só tem carruagens ou vagões.": "It only has coaches or wagons.",
"Ao serviço": "In service",
"mais comprida": "longest",
"Guardar o dia com atrasos": "Save the delayed day",
"Sem serviço": "No service",
"O ficheiro não é um .zip válido.": "The file is not a valid .zip.",
"Não encontrei nenhuma folha neste ficheiro de Excel.": "I found no sheet in this Excel file.",
"Vazio": "Empty",
"Começa do zero.": "Start from scratch.",
"Linha com ramal": "Line with a branch",
"Via única, um entroncamento e um serviço de hora a hora.": "Single track, a junction and an hourly service.",
"Linha dupla suburbana": "Double-track suburban line",
"Urbanos de 20 em 20 minutos.": "Commuter trains every 20 minutes.",
"Duas linhas que se cruzam no centro.": "Two lines that cross in the centre.",
"Estação": "Station",
"Dias": "Days",
"Diz qual é a coluna com os nomes das estações.": "Say which column has the station names.",
"Não encontrei nenhuma coluna com horas.": "I found no column with times.",
"Importar tabela": "Import table",
"Nenhuma coluna tem horas em pelo menos duas estações.": "No column has times for at least two stations.",
"Coordenadas": "Coordinates",
"Faltam coordenadas: só as têm as estações importadas do GTFS ou do OpenStreetMap.": "Coordinates are missing: only stations imported from GTFS or OpenStreetMap have them.",
"Posições do mapa": "Positions from the map",
"Trazer material": "Bring rolling stock",
"Estação nova": "New station",
"Estação mudada": "Changed station",
"Estação apagada": "Deleted station",
"Comboio novo": "New train",
"Comboio mudado": "Changed train",
"Comboio apagado": "Deleted train",
"Não consegui ligar ao OpenStreetMap. Confirma que tens internet.": "I could not reach OpenStreetMap. Check your internet connection.",
"O OpenStreetMap está ocupado. Tenta daqui a um minuto.": "OpenStreetMap is busy. Try again in a minute.",
"O OpenStreetMap recusou o pedido.": "OpenStreetMap refused the request.",
"Esta linha não tem as estações por ordem no OpenStreetMap. Escolhe outra.": "This line does not have its stations in order in OpenStreetMap. Choose another.",
"corrijo carateres inválidos": "I fix invalid characters",
"Escreve a hora assim: 13:44.": "Write the time like this: 13:44.",
"O ficheiro está estragado: não é XML válido.": "The file is damaged: it is not valid XML.",
"Isto não é um .fpl do FPLedit nem do jTrainGraph.": "This is not an FPLedit or jTrainGraph .fpl.",
"Há duas estações com o mesmo número interno (fpl-id).": "Two stations have the same internal number (fpl-id).",
"Definições do projeto": "Project settings",
"Caminhos do entroncamento": "Junction paths",
"Escreve o nome da estação.": "Write the station name.",
"Escolhe a estação de onde a linha continua.": "Choose the station the line continues from.",
"Este ficheiro é de uma só linha (JTrainGraph): só dá para continuar a partir da última estação.": "This is a single-line file (JTrainGraph): you can only continue from the last station.",
"Acrescentar estações": "Add stations",
"Pôr estação a meio": "Insert station",
"A estação precisa de um nome.": "The station needs a name.",
"Mudar estação": "Change station",
"Há duas vias com o mesmo nome.": "Two tracks have the same name.",
"Mudar vias": "Change tracks",
"Via habitual": "Usual track",
"Via do comboio": "Train track",
"Paragem": "Stop",
"Escreve o quilómetro só com números, por exemplo 12,5.": "Write the kilometre with digits only, for example 12.5.",
"Esta estação tem um quilómetro à esquerda e outro à direita. Muda-o no JTrainGraph.": "This station has one kilometre on the left and another on the right. Change it in JTrainGraph.",
"Mudar quilómetro": "Change kilometre",
"Mover estação": "Move station",
"Mudar vias do troço": "Change section tracks",
"Dados do troço": "Section data",
"Nota": "Note",
"Nome da linha": "Line name",
"Um ficheiro de uma só linha não se pode separar.": "A single-line file cannot be split.",
"Escolhe uma estação a meio da linha.": "Choose a station in the middle of the line.",
"Separar linha": "Split line",
"Mover estações": "Move stations",
"Apagar estações": "Delete stations",
"Apagar estação": "Delete station",
"Apagar linha": "Delete line",
"Um ficheiro de uma só linha tem sempre um só percurso.": "A single-line file always has just one route.",
"Criar percurso": "Create route",
"Apagar percurso": "Delete route",
"Nome do percurso": "Route name",
"O comboio precisa de um número ou nome.": "The train needs a number or a name.",
"Criar comboios": "Create trains",
"O intervalo tem de ser maior do que zero.": "The interval must be greater than zero.",
"Com esse intervalo não cabe mais nenhum comboio até essa hora.": "With that interval no other train fits before that time.",
"Repetir comboio": "Repeat train",
"Mudar comboio": "Change train",
"Mudar comboios": "Change trains",
"Deslocar comboios": "Shift trains",
"Apagar comboios": "Delete trains",
"Apagar comboio": "Delete train",
"Mover comboio": "Move train",
"A primeira e a última estação precisam de hora.": "The first and last stations need a time.",
"Mudar hora": "Change time",
"Resolver conflito": "Solve conflict",
"Contínuo": "Solid",
"Pontos": "Dots",
"Traços curtos": "Short dashes",
"Traço e ponto": "Dash and dot",
"Traço e dois pontos": "Dash and two dots",
"Traços longos": "Long dashes",
"A desenhar o esquema…": "Drawing the diagram…",
"Segunda": "Monday",
"Terça": "Tuesday",
"Quarta": "Wednesday",
"Quinta": "Thursday",
"Sexta": "Friday",
"Sábado": "Saturday",
"Domingo": "Sunday",
"Fechar": "Close",
"Dias de circulação": "Running days",
"sem cor própria": "no colour of its own",
"cor do ficheiro": "colour from the file",
"Cor": "Colour",
"Outra cor": "Another colour",
"Mostrar comboios de": "Show trains for",
"Todos": "All",
"Todos os dias": "Every day",
"Uma data: conta com feriados e exceções": "A date: takes holidays and exceptions into account",
"Uma data": "A date",
"Cancelar": "Cancel",
"Esta janela não deixa guardar ficheiros. Abre a página no claude.ai, no browser.": "This window does not allow saving files. Open the page on claude.ai, in the browser.",
"Copia este texto": "Copy this text",
"Fica sempre pelo menos um separador aberto.": "At least one tab always stays open.",
"Abre primeiro outro separador, para ficar um de cada lado.": "Open another tab first, so there is one on each side.",
"Nome do separador": "Tab name",
"Mudar o nome": "Rename",
"Duplicar": "Duplicate",
"Passar para o lado esquerdo": "Move to the left side",
"Pôr ao lado": "Put side by side",
"Mais para a esquerda": "Further left",
"Mais para a direita": "Further right",
"Abrir em janela própria": "Open in its own window",
"Ajuda sobre este separador": "Help about this tab",
"Fechar os outros": "Close the others",
"Procurar": "Search",
"Procurar separador": "Search tabs",
"Nenhum separador com esse nome.": "No tab with that name.",
"Abrir separador": "Open tab",
"Opções do separador": "Tab options",
"Mais": "More",
"Outro percurso…": "Another route…",
"Percurso": "Route",
"Situação normal": "Normal situation",
"Variante": "Variant",
"Começa pela linha": "Start with the line",
"Escreve as estações e a distância entre elas, cola uma lista do Excel ou abre um ficheiro .fpl do FPLedit ou do JTrainGraph.": "Write the stations and the distance between them, paste a list from Excel or open an .fpl file from FPLedit or JTrainGraph.",
"Várias estações": "Several stations",
"Abrir ficheiro": "Open file",
"Modelos e exemplos": "Templates and examples",
"Ainda não há comboios": "No trains yet",
"Diz de onde sai, para onde vai e a que horas. O Marcha calcula as horas em cada estação.": "Say where it starts, where it goes and at what time. Marcha works out the times at each station.",
"Novo comboio": "New train",
"Importar horário": "Import timetable",
"Aproximar": "Zoom in",
"Afastar": "Zoom out",
"Esticar as distâncias": "Stretch distances",
"Ver tudo": "See everything",
"Rede": "Network",
"Vistas": "Views",
"Acertar esquema": "Adjust diagram",
"Escolhe primeiro a estação de onde a linha continua.": "First choose the station the line continues from.",
"Carrega em cima de uma linha.": "Click on a line.",
"Não consegui carregar o mapa. Confirma que tens internet.": "I could not load the map. Check your internet connection.",
"Um minuto antes": "One minute earlier",
"Um minuto antes (Shift: dez)": "One minute earlier (Shift: ten)",
"Um minuto depois": "One minute later",
"Um minuto depois (Shift: dez)": "One minute later (Shift: ten)",
"Hora do dia": "Time of day",
"Velocidade": "Speed",
"Velocidade do relógio": "Clock speed",
"Dia": "Day",
"Ir para": "Go to",
"Parar os comboios": "Stop the trains",
"Pôr os comboios a andar": "Run the trains",
"Nenhum comboio": "No trains",
"Localização": "Map",
"Esquema": "Diagram",
"Vista da rede": "Network view",
"Acabar de mover": "Stop moving",
"Acabar de continuar": "Stop extending",
"Acabar de inserir": "Stop inserting",
"Mais opções da rede": "More network options",
"Continuar a linha no mapa": "Extend the line on the map",
"Pôr estação a meio, no mapa": "Insert a station on the map",
"Mostrar comboios": "Show trains",
"Mapa por trás (OpenStreetMap)": "Map behind (OpenStreetMap)",
"Imagem por trás…": "Image behind…",
"Repor o esquema automático": "Restore the automatic diagram",
"Repor esquema": "Restore diagram",
"Posições pelas coordenadas": "Positions from coordinates",
"Quadro em ecrã inteiro": "Full-screen board",
"Guardar como imagem PNG": "Save as PNG image",
"Guardar como desenho SVG": "Save as SVG drawing",
"Arrasta uma estação para outro sítio. Com Shift escolhes várias e andam todas juntas.": "Drag a station somewhere else. Hold Shift to choose several and move them together.",
"Escolhe uma estação e carrega no fundo para acrescentar a seguinte.": "Choose a station and click the background to add the next one.",
"Carrega numa linha, no sítio da estação nova.": "Click on a line, where the new station goes.",
"Agora": "Now",
"Primeira partida do dia": "First departure of the day",
"Próximo conflito": "Next conflict",
"Uma hora…": "A time…",
"Ir para uma hora": "Go to a time",
"Hora": "Time",
"Gráfico": "Graph",
"Gráfico de marchas": "Train graph",
"Criar": "Create",
"Desenhar comboio": "Draw train",
"Carrega na estação de partida, à hora certa, e depois nas seguintes. Duplo clique acaba.": "Click the departure station at the right time, then the following ones. Double-click to finish.",
"Opções do gráfico": "Graph options",
"Tempo na vertical": "Vertical time",
"Estações a espaços iguais": "Evenly spaced stations",
"Mostrar as vias das estações": "Show station tracks",
"Unir comboios da mesma composição": "Link trains of the same trainset",
"Dizer para onde seguem": "Say where they go next",
"Mostrar quilómetros": "Show kilometres",
"Linha da hora": "Time line",
"Número do comboio": "Train number",
"No troço mais comprido": "On the longest section",
"No início": "At the start",
"Nas duas pontas": "At both ends",
"Em todos os troços": "On every section",
"Em lado nenhum": "Nowhere",
"Limites, título e linhas…": "Limits, title and lines…",
"Usar estas opções em todo o projeto": "Use these options in the whole project",
"Opções guardadas no projeto.": "Options saved in the project.",
"Imprimir…": "Print…",
"Um comboio precisa de pelo menos duas estações.": "A train needs at least two stations.",
"O comboio não pode voltar para trás a meio.": "The train cannot turn back halfway.",
"Horário": "Timetable",
"Sentido": "Direction",
"Opções do horário": "Timetable options",
"Mostrar vias": "Show tracks",
"Chegada e partida em todas as estações": "Arrival and departure at every station",
"Mover as seguintes quando mudo uma hora": "Move the following ones when I change a time",
"Exportar CSV": "Export CSV",
"Exportar Excel": "Export Excel",
"Importar horário…": "Import timetable…",
"Imprimir tabela da linha…": "Print line timetable…",
"Tem conflitos": "Has conflicts",
"Paragem facultativa": "Request stop",
"estação": "station",
"estações": "stations",
"Procurar estação": "Search station",
"Linhas": "Lines",
"Seguinte": "Next",
"Primeira": "First",
"Diz de que estação a linha continua.": "Say which station the line continues from.",
"Escreve pelo menos uma estação.": "Write at least one station.",
"estação acrescentada": "station added",
"estações acrescentadas": "stations added",
"Continuar a partir de": "Continue from",
"Vias na estação": "Station tracks",
"Entre estações": "Between stations",
"Via única": "Single track",
"Via dupla": "Double track",
"3 vias": "3 tracks",
"4 vias": "4 tracks",
"Tipo": "Type",
"PK da linha": "Line kilometre",
"Distâncias": "Distances",
"Vias": "Tracks",
"Acrescentar": "Add",
"Colar lista": "Paste list",
"Estações da primeira linha": "Stations of the first line",
"Apeadeiro": "Halt",
"Estação técnica": "Operating point",
"Concordância": "Connecting curve",
"Terminal": "Terminus",
"Oficina": "Workshop",
"Mostrar": "Show",
"Esconder": "Hide",
"Nenhum comboio neste percurso e nestes dias.": "No trains on this route and these days.",
"Filtrar por número ou nota": "Filter by number or note",
"Filtrar comboios": "Filter trains",
"Comboios deste percurso": "Trains on this route",
"Nenhum nestes dias.": "None on these days.",
"comboio está": "train is",
"comboios estão": "trains are",
"Mudar estações": "Change stations",
"Estações mudadas.": "Stations changed.",
"estação escolhida": "station chosen",
"estações escolhidas": "stations chosen",
"Com Shift, carregar numa estação junta-a ou tira-a, e arrastar desenha um retângulo. Com «Mover estações» ligado, andam todas juntas.": "With Shift, clicking a station adds or removes it, and dragging draws a rectangle. With «Move stations» on, they all move together.",
"Vias em todas": "Tracks in all of them",
"Alinhar na horizontal": "Align horizontally",
"Alinhar na vertical": "Align vertically",
"Apagar": "Delete",
"Os comboios que lá passam ficam sem essas paragens.": "Trains that call there lose those stops.",
"Estações apagadas.": "Stations deleted.",
"Nome": "Name",
"Abreviatura": "Abbreviation",
"Menos uma via": "One track fewer",
"Mais uma via": "One more track",
"Conta para os conflitos: não cabem mais comboios ao mesmo tempo.": "Counts for conflicts: no more trains fit at the same time.",
"Sem número, assume-se que há sempre lugar.": "With no number, there is always room.",
"Nomes, comprimentos e via habitual": "Names, lengths and usual track",
"Via": "Track",
"Comprimento (m)": "Length (m)",
"Outra via": "Another track",
"Qualquer via": "Any track",
"A via habitual usa-se nos comboios que não têm via marcada.": "The usual track is used by trains that have no track set.",
"Limite (km/h)": "Limit (km/h)",
"Rampa (‰)": "Gradient (‰)",
"Cantões": "Blocks",
"Quantos comboios cabem seguidos entre as duas estações": "How many trains fit one behind the other between the two stations",
"Com catenária": "Electrified",
"Nota do troço": "Section note",
"Caminhos possíveis": "Possible paths",
"Desliga os que não existem: os comboios novos deixam de passar por eles sem inverter.": "Turn off the ones that do not exist: new trains stop using them without reversing.",
"Mais dados": "More data",
"Coordenadas (latitude, longitude)": "Coordinates (latitude, longitude)",
"Escreve por exemplo 40.6405, -8.6538.": "Write for example 40.6405, -8.6538.",
"Continuar daqui": "Continue from here",
"Cartaz": "Poster",
"Ocupação": "Occupancy",
"Estação acrescentada.": "Station added.",
"Quilómetro": "Kilometre",
"Pôr na linha": "Put on the line",
"comboio usa": "train uses",
"comboios usam": "trains use",
"Vias em toda a linha": "Tracks on the whole line",
"Varia": "Varies",
"Vias mudadas em toda a linha.": "Tracks changed on the whole line.",
"sem limite": "no limit",
"Pôr uma estação a meio": "Insert a station",
"Ver gráfico": "See graph",
"Ver estações": "See stations",
"Apagar a linha?": "Delete the line?",
"comboio que a usa": "train that uses it",
"comboios que a usam": "trains that use it",
"Linha apagada.": "Line deleted.",
"Número": "Number",
"Ver": "View",
"Corrigido à mão: mudar o serviço já não mexe neste comboio.": "Corrected by hand: changing the service no longer touches this train.",
"Muda quando o serviço mudar.": "Changes when the service changes.",
"Editar serviço": "Edit service",
"Soltar": "Release",
"Mudar datas": "Change dates",
"Datas e exceções": "Dates and exceptions",
"Chegada": "Arrival",
"Partida": "Departure",
"Sem hora de chegada, o comboio passa sem parar.": "With no arrival time, the train passes without stopping.",
"Material": "Rolling stock",
"Nenhuma": "None",
"Rotação nova…": "New roster…",
"Carga (t)": "Load (t)",
"Frenagem (%)": "Braking (%)",
"Aparecem no fascículo-horário e no FPLedit. Se houver composição e os campos estiverem vazios, vêm dela.": "Shown in the working timetable and in FPLedit. If there is a trainset and the fields are empty, they come from it.",
"Repetir": "Repeat",
"Mudar o percurso…": "Change the route…",
"Refazer as horas…": "Recalculate times…",
"Juntar a um serviço…": "Add to a service…",
"Simular um atraso…": "Simulate a delay…",
"Fascículo-horário": "Working timetable",
"Horário da composição": "Trainset timetable",
"veículo": "vehicle",
"veículos": "vehicles",
"Sem veículos": "No vehicles",
"lugar sentado": "seat",
"lugares sentados": "seats",
"Soluções": "Solutions",
"Desvia o comboio por outro percurso ou suprime-o nesta variante.": "Divert the train by another route or cancel it in this variant.",
"Muda a hora de um dos comboios ou o número de vias da estação.": "Change the time of one of the trains or the number of station tracks.",
"Fica sem conflitos.": "No conflicts left.",
"Aplicar": "Apply",
"Suprimir nesta variante": "Cancel in this variant",
"Suprimir comboio": "Cancel train",
"Novo projeto": "New project",
"Começar por": "Start with",
"Projeto novo": "New project",
"Lista de estações": "Station list",
"A segunda coluna é o PK (quilómetro da linha), não a distância desde a anterior": "The second column is the line kilometre, not the distance since the previous one",
"estação percebida": "station understood",
"estações percebidas": "stations understood",
"Uma estação por linha: nome, distância e, se quiseres, vias. Serve o que copiares do Excel, um CSV ou texto.": "One station per line: name, distance and, if you like, tracks. You can paste from Excel, a CSV or plain text.",
"Colar uma lista de estações": "Paste a list of stations",
"Abrir ficheiro CSV ou Excel": "Open a CSV or Excel file",
"Usar esta lista": "Use this list",
"Não percebi nenhuma estação.": "I did not understand any station.",
"Primeira estação": "First station",
"Continuar a linha": "Continue the line",
"Esta estação é a ponta de todas as linhas que lá passam.": "This station is the end of every line that passes there.",
"A linha acaba aqui e daí para a frente passa a ser outra. Os comboios continuam a passar nas duas.": "The line ends here and from here on it becomes another one. Trains keep running over both.",
"Linha": "Line",
"Separar": "Split",
"Linha separada.": "Line split.",
"Imagem de fundo": "Background image",
"Imagem por trás da rede": "Image behind the network",
"Uma planta ou uma fotografia de um mapa. Fica dentro do projeto, reduzida a 1600 pontos de largura.": "A plan or a photo of a map. It is kept inside the project, reduced to 1600 pixels wide.",
"Trocar imagem": "Change image",
"Escolher imagem": "Choose image",
"Esquerda": "Left",
"Topo": "Top",
"Largura": "Width",
"Opacidade": "Opacity",
"Tirar imagem": "Remove image",
"Não consegui ler a imagem.": "I could not read the image.",
"Outro percurso": "Another route",
"Para ver no mesmo gráfico comboios que passam por mais de uma linha.": "To see on the same graph trains that run over more than one line.",
"Por (só se houver mais de um caminho)": "Via (only if there is more than one path)",
"Nome (opcional)": "Name (optional)",
"Escolhe as duas pontas do percurso.": "Choose both ends of the route.",
"Percursos": "Routes",
"Cada linha tem o seu percurso. Os outros são os que criaste para juntar várias linhas no mesmo gráfico.": "Each line has its route. The others are the ones you made to join several lines on the same graph.",
"Abrir num gráfico novo": "Open in a new graph",
"Percurso apagado. Os comboios ficam.": "Route deleted. The trains stay.",
"Diz de onde sai e para onde vai.": "Say where it starts and where it goes.",
"Escreve a velocidade em km/h.": "Write the speed in km/h.",
"Escreve a velocidade máxima.": "Write the maximum speed.",
"Escreve o tempo de paragem em minutos.": "Write the stop time in minutes.",
"Escreve o intervalo em minutos.": "Write the interval in minutes.",
"Escreve quantos minutos espera antes de voltar.": "Write how many minutes it waits before returning.",
"Pára em todas as estações": "Stops at every station",
"conflito novo": "new conflict",
"conflitos novos": "new conflicts",
"Sem conflitos novos.": "No new conflicts.",
"corrigido à mão fica": "corrected by hand stays",
"corrigidos à mão ficam": "corrected by hand stay",
"Parte às": "Leaves at",
"Por (opcional)": "Via (optional)",
"Tempos de marcha": "Running times",
"Velocidade média": "Average speed",
"Calculados: automotora": "Calculated: multiple unit",
"Calculados: comboio rebocado": "Calculated: hauled train",
"Velocidade (km/h)": "Speed (km/h)",
"Máxima (km/h)": "Maximum (km/h)",
"Cada paragem (min)": "Each stop (min)",
"Repetir ao longo do dia": "Repeat during the day",
"A cada (min)": "Every (min)",
"Última partida às": "Last departure at",
"Número sobe": "Number goes up by",
"Com regresso": "With return trip",
"Espera antes de voltar (min)": "Wait before returning (min)",
"Achar a melhor": "Find the best",
"Partidas soltas": "Extra departures",
"Outras horas de partida, separadas por vírgulas": "Other departure times, separated by commas",
"Nome do serviço": "Service name",
"Os comboios ficam ligados ao serviço: mudar a cadência refá-los todos.": "The trains stay linked to the service: changing the interval rebuilds them all.",
"Refazer também os que corrigi à mão": "Also rebuild the ones I corrected by hand",
"Guardar": "Save",
"Dá um número ao comboio.": "Give the train a number.",
"Serviço refeito.": "Service rebuilt.",
"comboio criado.": "train created.",
"comboios criados.": "trains created.",
"Serviço apagado.": "Service deleted.",
"Soltar comboios": "Release trains",
"Os comboios ficaram soltos.": "The trains are now loose.",
"Estes comboios vieram de fora e não têm uma cadência que os refaça. O grupo serve para os mostrar, esconder e pintar.": "These trains came from outside and have no interval to rebuild them. The group lets you show, hide and colour them.",
"Mudar grupo": "Change group",
"Juntar a um serviço": "Add to a service",
"Serviço": "Service",
"Nenhum": "None",
"Grupo novo…": "New group…",
"Juntar": "Add",
"Até às": "Until",
"No sentido contrário": "In the opposite direction",
"Comboio duplicado.": "Train duplicated.",
"Onde o caminho fica igual, as horas ficam. No resto calculam-se à velocidade média que o comboio já tinha.": "Where the path stays the same, the times stay. The rest is worked out at the average speed the train already had.",
"Como": "How",
"Tempos calculados (aceleração, limites e rampas)": "Calculated times (acceleration, limits and gradients)",
"Copiar os tempos de outro comboio": "Copy the times of another train",
"Comboio": "Train",
"Velocidade média (km/h)": "Average speed (km/h)",
"Aceleração (m/s²)": "Acceleration (m/s²)",
"Folga (%)": "Allowance (%)",
"A hora de partida e as paragens ficam.": "The departure time and the stops stay.",
"Refazer": "Redo",
"Escreve a velocidade.": "Write the speed.",
"Escreve a aceleração.": "Write the acceleration.",
"Escreve a folga.": "Write the allowance.",
"Horas refeitas.": "Times recalculated.",
"Sem via marcada": "No track set",
"Da via": "From track",
"Para a via": "To track",
"Tirar manobra": "Remove shunting move",
"Via de chegada": "Arrival track",
"Via de partida": "Departure track",
"Esta estação ainda não tem vias definidas. Dá-lhe vias na ficha da estação.": "This station has no tracks yet. Add them in the station panel.",
"Paragem facultativa (só pára a pedido)": "Request stop (only stops on demand)",
"Marca no fascículo (sinal, ordem ou aviso)": "Mark in the working timetable (signal, order or warning)",
"Manobras": "Shunting moves",
"Outra manobra": "Another shunting move",
"Além dos dias da semana. Os feriados do projeto estão em Editar › Calendário.": "Besides the days of the week. The project holidays are in Edit › Calendar.",
"Começa a circular": "Starts running",
"Deixa de circular": "Stops running",
"Circula também a": "Also runs on",
"Não circula a": "Does not run on",
"A data de fim é antes da de início.": "The end date is before the start date.",
"Data": "Date",
"Circula como": "Runs like",
"Tirar": "Remove",
"Ainda sem feriados.": "No holidays yet.",
"Calendário do projeto": "Project calendar",
"Horário válido de": "Timetable valid from",
"Até": "Until",
"Feriados e dias especiais": "Holidays and special days",
"Nesse dia circulam os comboios do dia da semana que escolheres.": "On that day the trains of the weekday you choose will run.",
"Outro dia": "Another day",
"Calendário": "Calendar",
"Ligações entre comboios": "Connections between trains",
"Diz quem espera por quem. Aparecem no gráfico a pontos e as Verificações avisam quando a ligação se perde.": "Say who waits for whom. They appear dotted on the graph and Checks warns you when a connection is missed.",
"sem chegadas": "no arrivals",
"Tirar ligação": "Remove connection",
"Nova ligação": "New connection",
"Para": "To",
"Tempo mínimo (min)": "Minimum time (min)",
"Espera até (min)": "Waits up to (min)",
"Quanto o segundo comboio espera num atraso": "How long the second train waits when there is a delay",
"Precisas de pelo menos dois comboios.": "You need at least two trains.",
"Criar ligação": "Create connection",
"Diz em que estação é a ligação.": "Say which station the connection is in.",
"Escreve o tempo mínimo.": "Write the minimum time.",
"Escreve quanto espera.": "Write how long it waits.",
"Variantes e obras": "Variants and works",
"Uma variante fecha vias, baixa velocidades ou suprime comboios sem copiar o projeto. Escolhe-se no topo do gráfico e da rede.": "A variant closes tracks, lowers speeds or cancels trains without copying the project. Choose it at the top of the graph and the network.",
"troço com menos vias": "section with fewer tracks",
"troços com menos vias": "sections with fewer tracks",
"comboio suprimido": "cancelled train",
"comboios suprimidos": "cancelled trains",
"Ver esta variante": "See this variant",
"Editar": "Edit",
"Apagar variante": "Delete variant",
"Variante nova": "New variant",
"Obras": "Works",
"vias normais": "normal tracks",
"1 via": "1 track",
"2 vias": "2 tracks",
"Vias abertas": "Open tracks",
"Limite de velocidade": "Speed limit",
"Troços": "Sections",
"Juntar troços": "Add sections",
"Comboios suprimidos (números, separados por vírgulas)": "Cancelled trains (numbers, separated by commas)",
"Mudar variante": "Change variant",
"Ainda não há comboios.": "There are no trains yet.",
"A partir de": "Starting at",
"Simular um atraso": "Simulate a delay",
"As ordens de passagem ficam as planeadas. Vês quem mais se atrasa e nada muda no horário.": "The planned order of trains stays. You see who else is delayed and nothing changes in the timetable.",
"Atraso (min)": "Delay (min)",
"Recupera (%)": "Recovers (%)",
"Quanto ganha em cada troço": "How much it makes up on each section",
"Os comboios com ligação esperam": "Connecting trains wait",
"Simular": "Simulate",
"Escreve o atraso em minutos.": "Write the delay in minutes.",
"Escreve a recuperação.": "Write the recovery.",
"As horas atrasadas passaram a ser o horário.": "The delayed times are now the timetable.",
"Título": "Title",
"Começa às (vazio: sozinho)": "Starts at (empty: automatic)",
"Acaba às": "Ends at",
"Linhas de tempo de": "Time lines every",
"Conforme o zoom": "Depends on zoom",
"1 em 1 min": "1 min",
"5 em 5 min": "5 min",
"10 em 10 min": "10 min",
"15 em 15 min": "15 min",
"30 em 30 min": "30 min",
"Hora a hora": "Hour",
"O ficheiro não tem linhas que cheguem.": "The file does not have enough rows.",
"Chegada/partida": "Arrival/departure",
"Ignorar": "Ignore",
"Os comboios entram na rede que está aberta. As estações têm de ter o mesmo nome.": "The trains go into the open network. The stations must have the same name.",
"A primeira coluna com nomes cria a linha; as outras criam os comboios.": "The first column with names creates the line; the others create the trains.",
"Linha com os números dos comboios": "Row with the train numbers",
"Importar": "Import",
"comboio importado.": "train imported.",
"comboios importados.": "trains imported.",
"A ler o GTFS…": "Reading the GTFS…",
"Procurar linha": "Search line",
"elétrico": "tram",
"Importar GTFS": "Import GTFS",
"Entram no projeto aberto.": "They go into the open project.",
"Criar um projeto novo": "Create a new project",
"Escolhe pelo menos uma linha.": "Choose at least one line.",
"Essas linhas não têm viagens com horas.": "Those lines have no trips with times.",
"comboio importado": "train imported",
"comboios importados": "trains imported",
"A procurar…": "Searching…",
"Não encontrei nenhuma linha com esse nome.": "I found no line with that name.",
"Linha do OpenStreetMap": "Line from OpenStreetMap",
"Procura uma linha real pelo nome. Traz as estações e as posições; as distâncias são estimadas a partir do mapa. Precisa de internet.": "Search a real line by name. It brings the stations and their positions; distances are estimated from the map. Needs internet.",
"Dados © contribuidores do OpenStreetMap, licença ODbL.": "Data © OpenStreetMap contributors, ODbL licence.",
"Escolhe uma linha da lista.": "Choose a line from the list.",
"Importar do OpenStreetMap": "Import from OpenStreetMap",
"Exportar GTFS": "Export GTFS",
"Para sites e aplicações de transportes. Cada estação precisa de coordenadas.": "For transport sites and apps. Every station needs coordinates.",
"Nome do operador": "Operator name",
"Exportar": "Export",
"O GTFS pede um endereço que comece por https://.": "GTFS needs an address that starts with https://.",
"Operador": "Operator",
"GTFS exportado.": "GTFS exported.",
"Ainda não há nenhuma linha.": "There is no line yet.",
"Partilhar só para ver": "Share read-only",
"Quem abrir a ligação vê a rede, o gráfico e o horário, sem poder editar. O projeto vai dentro do próprio endereço: não fica guardado em lado nenhum e não muda quando o mudares aqui.": "Whoever opens the link sees the network, the graph and the timetable, without editing. The project travels inside the address itself: it is not stored anywhere and does not change when you change it here.",
"Ligação": "Link",
"Copiar ligação": "Copy link",
"Ligação copiada.": "Link copied.",
"composição": "trainset",
"composições": "trainsets",
"não": "no",
"Ainda está vazia.": "Still empty.",
"Escolher todas": "Choose all",
"Escolher": "Choose",
"Abrir": "Open",
"Mostrar mais": "Show more",
"Nenhuma linha com esse filtro.": "No rows with that filter.",
"Filtrar": "Filter",
"Filtrar a lista": "Filter the list",
"Mudar todas": "Change all",
"Lista exportada.": "List exported.",
"sem cor": "no colour",
"Colar": "Paste",
"célula colada.": "cell pasted.",
"células coladas.": "cells pasted.",
"Sim": "Yes",
"Não": "No",
"O quê": "What",
"Fica com": "Becomes",
"Comboios e dias": "Trains and days",
"Listas": "Lists",
"Parte": "Leaves",
"Chega": "Arrives",
"Composição": "Trainset",
"Frenagem": "Braking",
"Deslocar": "Shift",
"Minutos (negativo: mais cedo)": "Minutes (negative: earlier)",
"Escreve os minutos, por exemplo 5 ou -3.": "Write the minutes, for example 5 or -3.",
"comboio deslocado": "train shifted",
"comboios deslocados": "trains shifted",
"Mais ações": "More actions",
"Rotação nova com estes": "New roster with these",
"Rotação criada.": "Roster created.",
"Refazer com tempos calculados": "Recalculate with calculated times",
"Podes anular com Ctrl+Z.": "You can undo with Ctrl+Z.",
"Comboios apagados.": "Trains deleted.",
"Estações": "Stations",
"Todas as linhas": "All lines",
"Abrev.": "Abbr.",
"Nomes das vias": "Track names",
"Separados por vírgulas": "Separated by commas",
"Vias até à seguinte": "Tracks to the next one",
"Limite km/h": "Limit km/h",
"Rampa ‰": "Gradient ‰",
"Catenária": "Overhead line",
"Facultativa": "On request",
"Ver na rede": "See on network",
"Espessura": "Thickness",
"Traço": "Line style",
"Como no gráfico": "As in the graph",
"Troço mais comprido": "Longest section",
"Estilos das estações": "Station styles",
"Aspeto": "Look",
"Linha no gráfico": "Line on graph",
"Estilo das estações": "Station style",
"Estilos dos comboios": "Train styles",
"Como fica": "Result",
"Regra": "Rule",
"Estilo dos comboios": "Train style",
"o número": "the number",
"o serviço": "the service",
"os dias": "the days",
"o destino": "the destination",
"a composição": "the trainset",
"a nota": "the note",
"Horário de estação": "Station timetable",
"Regras de apresentação": "Display rules",
"Aspeto automático": "Automatic look",
"Cada regra pinta os comboios que a cumprem. Se duas regras mandarem na mesma coisa, vale a que está mais acima.": "Each rule styles the trains that match it. If two rules set the same thing, the one higher up wins.",
"Mudar regra": "Change rule",
"Campo": "Field",
"Condição": "Condition",
"Valor": "Value",
"Subir": "Move up",
"Ordem das regras": "Order of rules",
"Apagar regra": "Delete rule",
"Igual": "Same",
"Esconder no gráfico": "Hide on graph",
"comboio cumpre": "train matches",
"comboios cumprem": "trains match",
"Escreve um valor para a regra valer.": "Write a value for the rule to work.",
"Outra regra": "Another rule",
"Nova regra": "New rule",
"Filtragem dos documentos": "Document filters",
"Esconde comboios ou estações em documentos escolhidos. Nada se apaga do projeto.": "Hides trains or stations in the documents you choose. Nothing is deleted from the project.",
"Mudar filtro": "Change filter",
"cujo nome": "whose name",
"Apagar filtro": "Delete filter",
"Outro filtro": "Another filter",
"Novo filtro": "New filter",
"Bimodo": "Dual mode",
"Bateria": "Battery",
"Hidrogénio": "Hydrogen",
"Vapor": "Steam",
"Parado": "Idle",
"Em manutenção": "In maintenance",
"Tração": "Traction",
"Tensão": "Voltage",
"Potência (kW)": "Power (kW)",
"Esforço (kN)": "Tractive effort (kN)",
"Carga máx. (t)": "Max. load (t)",
"Caixas": "Cars",
"Lugares sentados": "Seats",
"Acopla até": "Couples up to",
"Cadeira de rodas": "Wheelchair",
"Classe ou carga": "Class or cargo",
"Lugares": "Seats",
"Cada veículo tem série, número e os dados que entram nas contas: comprimento, massa, frenagem, velocidade e lugares.": "Each vehicle has a class, a number and the data used in the sums: length, mass, braking, speed and seats.",
"Trazer de outro projeto": "Bring from another project",
"Série": "Class",
"Dono": "Owner",
"Massa (t)": "Mass (t)",
"Massa frenada (t)": "Braked mass (t)",
"Bitola (mm)": "Gauge (mm)",
"Base": "Home depot",
"Estado": "Status",
"Notas": "Notes",
"Mudar veículos": "Change vehicles",
"Duplicar veículos": "Duplicate vehicles",
"Veículos duplicados.": "Vehicles duplicated.",
"Fazer composição": "Make trainset",
"Nova composição": "New trainset",
"Composição criada.": "Trainset created.",
"Apagar veículos": "Delete vehicles",
"Veículos apagados.": "Vehicles deleted.",
"Locomotivas": "Locomotives",
"Nova locomotiva": "New locomotive",
"Automotoras": "Multiple units",
"Nova automotora": "New multiple unit",
"Carruagens e vagões": "Coaches and wagons",
"Nova carruagem ou vagão": "New coach or wagon",
"Para criar vários de uma vez, escreve um intervalo no número, por exemplo 2201 a 2212. Tudo menos o número é opcional.": "To create several at once, write a range in the number, for example 2201 a 2212. Everything but the number is optional.",
"Acessível a cadeira de rodas": "Wheelchair accessible",
"Criar também uma composição por veículo": "Also create a trainset for each vehicle",
"O intervalo não está certo.": "The range is not right.",
"Escreve a série ou o número.": "Write the class or the number.",
"Criar veículos": "Create vehicles",
"veículo criado.": "vehicle created.",
"veículos criados.": "vehicles created.",
"Composições": "Trainsets",
"Uma composição é um conjunto de veículos que anda junto. O comprimento, a massa, os lugares e a velocidade saem dos veículos.": "A trainset is a group of vehicles that run together. Length, mass, seats and speed come from the vehicles.",
"Veículos": "Vehicles",
"Inversão (min)": "Turnaround (min)",
"Tempo mínimo entre dois comboios": "Minimum time between two trains",
"Cabina nas duas pontas": "Cab at both ends",
"Rotações": "Rosters",
"Mudar composições": "Change trainsets",
"Apagar composições": "Delete trainsets",
"Composições apagadas.": "Trainsets deleted.",
"Mais para a frente": "Further forward",
"Junta veículos à composição.": "Add vehicles to the trainset.",
"Juntar veículo": "Add vehicle",
"Escolhe…": "Choose…",
"Cria primeiro os veículos, nos separadores Locomotivas, Automotoras ou Carruagens e vagões.": "Create the vehicles first, in the Locomotives, Multiple units or Coaches and wagons tabs.",
"Inversão mínima (min)": "Minimum turnaround (min)",
"Tem cabina nas duas pontas": "Has a cab at both ends",
"Mudar composição": "Change trainset",
"Dia da semana": "Day of the week",
"Nova rotação": "New roster",
"Novo turno": "New shift",
"Semana": "Week",
"Fazer sozinho": "Do it for me",
"as rotações": "the rosters",
"os turnos": "the shifts",
"as que existem": "the existing ones",
"os que existem": "the existing ones",
"rotações criadas": "rosters created",
"turnos criados": "shifts created",
"Que composição faz cada comboio?": "Which trainset runs each train?",
"Turnos de tripulação": "Crew shifts",
"Uma rotação junta os comboios que a mesma composição faz ao longo do dia. Faz uma à mão ou deixa o Marcha propor todas.": "A roster joins the trains the same trainset runs during the day. Make one by hand or let Marcha propose them all.",
"Um turno junta os comboios de um maquinista ou revisor, sem passar das horas que definires.": "A shift joins the trains of a driver or a guard, within the hours you set.",
"Sem composição": "No trainset",
"Composição da rotação": "Roster trainset",
"Livre neste dia": "Free on this day",
"Horário desta composição": "Timetable of this trainset",
"Mudar nome e limites…": "Change name and limits…",
"Marcha em vazio, manutenção ou reserva…": "Empty run, maintenance or standby…",
"Copiar este dia para os outros dias": "Copy this day to the other days",
"Esvaziar este dia": "Empty this day",
"Esvaziar dia": "Empty day",
"Começar com:": "Start with:",
"Arrasta um comboio para cima, ou usa as sugestões.": "Drag a train up, or use the suggestions.",
"Ainda sem composição": "No trainset yet",
"Duração máxima (horas)": "Maximum length (hours)",
"Escreve a duração máxima em horas.": "Write the maximum length in hours.",
"Se a composição só faz parte do percurso, diz onde se junta e onde se separa.": "If the trainset only runs part of the route, say where it joins and where it leaves.",
"Desde": "From",
"Movimento": "Movement",
"Das": "From",
"Para (se mudar de estação)": "To (if it changes station)",
"Só passam os comboios que circulam nesses dias. O que lá estava é substituído.": "Only trains that run on those days are copied. What was there is replaced.",
"Copiar": "Copy",
"Copiar dia": "Copy day",
"Dia copiado.": "Day copied.",
"Semana do material": "Rolling stock week",
"rotação": "roster",
"rotações": "rosters",
"Imprimir": "Print",
"Ainda não há rotações": "There are no rosters yet",
"Faz uma rotação para ver aqui a semana de cada composição.": "Make a roster to see the week of each trainset here.",
"Abrir Rotações": "Open Rosters",
"sem composição": "no trainset",
"Horário de composição": "Trainset timetable",
"O horário de uma composição sai da rotação que ela faz.": "The timetable of a trainset comes from the roster it runs.",
"Parada.": "Idle.",
"Espera": "Wait",
"Ocupação de vias": "Track occupancy",
"Vias da estação": "Station tracks",
"Cada barra é o tempo que um comboio está na via, até sair o seguinte da mesma composição. Carrega numa para mudar a via.": "Each bar is the time a train stays on the track, until the next one of the same trainset leaves. Click one to change the track.",
"Números da oferta": "Service figures",
"Números": "Figures",
"Verificar": "Check",
"velocidade comercial": "commercial speed",
"rotações em uso": "rosters in use",
"comboios-km na semana": "train-km in the week",
"Por serviço": "By service",
"Comboios": "Trains",
"Comboios-km": "Train-km",
"Velocidade comercial": "Commercial speed",
"Troços mais carregados": "Busiest sections",
"Ocupação: tempo com comboio em 20 horas de serviço, dividido pelas vias.": "Occupancy: time with a train in 20 hours of service, divided by the tracks.",
"Troço": "Section",
"Estações com mais paragens": "Stations with most stops",
"Paragens": "Stops",
"Conflitos": "Conflicts",
"Dados": "Data",
"Ligações": "Connections",
"Verificações": "Checks",
"Regras e margens": "Rules and margins",
"Assunto": "Subject",
"Descrição": "Description",
"Está tudo bem": "All good",
"Não há conflitos, dados que não batem certo nem rotações impossíveis.": "There are no conflicts, inconsistent data or impossible rosters.",
"Registo": "Log",
"Projeto": "Project",
"Guardar versão": "Save version",
"Versão": "Version",
"Versão guardada neste aparelho.": "Version saved on this device.",
"Comparar com um ficheiro": "Compare with a file",
"O que fizeste": "What you did",
"Voltar aqui": "Go back here",
"Ainda não mudaste nada desde que abriste o projeto.": "You have not changed anything since you opened the project.",
"Versões guardadas": "Saved versions",
"guardada por ti": "saved by you",
"automática": "automatic",
"Comparar com agora": "Compare with now",
"Recuperar": "Restore",
"Recuperar esta versão?": "Restore this version?",
"O projeto volta a ficar como estava. Podes anular com Ctrl+Z.": "The project goes back to how it was. You can undo with Ctrl+Z.",
"Recuperar versão": "Restore version",
"Versão recuperada.": "Version restored.",
"Apagar versão": "Delete version",
"Ainda não há nenhuma.": "There are none yet.",
"Avisos e erros": "Notices and errors",
"Nada a assinalar.": "Nothing to report.",
"Comparação": "Comparison",
"Escolher outro ficheiro": "Choose another file",
"Comparar dois horários": "Compare two timetables",
"Escolhe outro .fpl, ou uma versão guardada no Registo, para ver o que mudou.": "Choose another .fpl, or a version saved in the Log, to see what changed.",
"Escolher ficheiro": "Choose file",
"Ver versões": "See versions",
"Diferença": "Difference",
"Comparação exportada.": "Comparison exported.",
"São iguais: mesmas estações, comboios, horas e dias.": "They are the same: same stations, trains, times and days.",
"Primeira linha": "First line",
"Três estações, cadência e regresso": "Three stations, regular interval and return",
"Um conflito em via única": "A single-track conflict",
"Três conflitos": "Three conflicts",
"Um de cada tipo": "One of each kind",
"Rede com ramal": "Network with a branch",
"Entroncamento, via dupla e percurso entre linhas": "Junction, double track and a route across lines",
"Expressos e urbanos": "Express and commuter trains",
"Ultrapassagem numa estação": "Overtaking at a station",
"Dias da semana": "Days of the week",
"Dias úteis, sábado e domingo": "Weekdays, Saturday and Sunday",
"Comboios da noite": "Night trains",
"Passagem da meia-noite": "Crossing midnight",
"Metro de treino": "Practice metro",
"Esquema com quatro linhas": "Diagram with four lines",
"Linha simples": "Simple line",
"Formato do JTrainGraph": "JTrainGraph format",
"Espaço de trabalho": "Workspace",
"Vários percursos para abrir lado a lado": "Several routes to open side by side",
"Cores e regras": "Colours and rules",
"Regras de apresentação, vias com nome e estilos": "Display rules, named tracks and styles",
"Duas automotoras": "Two multiple units",
"Material, rotações e uma semana com manutenção": "Rolling stock, rosters and a week with maintenance",
"Pronto a imprimir": "Ready to print",
"Cartaz, fascículo e tabela com logótipo": "Poster, working timetable and table with a logo",
"Feriados e obras": "Holidays and works",
"Calendário, ligações e uma variante com via fechada": "Calendar, connections and a variant with a closed track",
"Projetos": "Projects",
"Novo": "New",
"Neste aparelho": "On this device",
"Este browser não deixa guardar projetos. Exporta o ficheiro antes de fechares.": "This browser does not allow saving projects. Export the file before closing.",
"Guardados sozinhos enquanto trabalhas. Para passar para outro aparelho, exporta o .fpl.": "Saved on their own while you work. To move to another device, export the .fpl.",
"Apagar deste aparelho": "Delete from this device",
"Este projeto está aberto. Abre outro antes de o apagar.": "This project is open. Open another one before deleting it.",
"Isto não se pode anular. Os ficheiros que exportaste ficam.": "This cannot be undone. The files you exported stay.",
"Exemplos": "Examples",
"Os exemplos estão no site, em Exemplos.": "The examples are on the site, under Examples.",
"Comboios de Portugal (rede grande)": "Comboios de Portugal (large network)",
"gráfico": "graph",
"Imagem guardada.": "Image saved.",
"Desenho guardado.": "Drawing saved.",
"Por horas": "By hour",
"Por ordem de partida": "By departure time",
"Quadro escuro": "Dark board",
"A cores": "In colour",
"A preto": "In black",
"Completo": "Full",
"Só horas": "Times only",
"Carga": "Load",
"Comprimento": "Length",
"Velocidade máxima": "Maximum speed",
"paragem a pedido": "request stop",
"Uma coluna por comboio": "One column per train",
"Compacta": "Compact",
"Documentos": "Documents",
"Pré-visualização": "Preview",
"Primeiro é preciso uma linha com comboios.": "First you need a line with trains.",
"Documento": "Document",
"Todos os comboios": "All trains",
"Todas": "All",
"Todos os serviços": "All services",
"Comboios incluídos": "Trains included",
"Modelo": "Template",
"4 h por folha": "4 h per sheet",
"6 h por folha": "6 h per sheet",
"8 h por folha": "8 h per sheet",
"12 h por folha": "12 h per sheet",
"O dia numa folha": "The day on one sheet",
"Horas por folha": "Hours per sheet",
"Papel": "Paper",
"Ao alto": "Portrait",
"Deitado": "Landscape",
"Orientação": "Orientation",
"PDF guardado.": "PDF saved.",
"Guardar como HTML": "Save as HTML",
"HTML guardado.": "HTML saved.",
"Guardar como SVG": "Save as SVG",
"SVG guardado.": "SVG saved.",
"Aspeto dos documentos…": "Look of documents…",
"Regras de filtragem…": "Filter rules…",
"Esta janela não deixa imprimir. Guarda como HTML e imprime a partir daí.": "This window does not allow printing. Save as HTML and print from there.",
"Separadores que se abrem, movem, mudam de nome e ficam lado a lado": "Tabs you can open, move, rename and put side by side",
"Locomotivas, automotoras, carruagens, composições, rotações e turnos": "Locomotives, multiple units, coaches, trainsets, rosters and shifts",
"Horário de estação, fascículo, tabela da linha e gráfico para imprimir": "Station timetable, working timetable, line table and graph to print",
"Serviços vivos: mudar a cadência refaz os comboios": "Live services: changing the interval rebuilds the trains",
"Vias com nome, estilos, regras de apresentação e margens": "Named tracks, styles, display rules and margins",
"CSV, Excel, GTFS e OpenStreetMap": "CSV, Excel, GTFS and OpenStreetMap",
"Atraso simulado, comparação, versões, feriados e obras": "Delay simulation, comparison, versions, holidays and works",
"Português e inglês": "Portuguese and English",
"Definições": "Settings",
"Grupos de definições": "Settings groups",
"Tema": "Theme",
"Igual ao sistema": "Same as system",
"Claro": "Light",
"Escuro": "Dark",
"Tamanho da letra": "Text size",
"Pequena": "Small",
"Grande": "Large",
"Muito grande": "Very large",
"Idioma": "Language",
"Os manuais estão só em português.": "The manuals are only in Portuguese.",
"Dicas na primeira utilização": "Tips on first use",
"Separadores": "Tabs",
"Abrem num projeto novo": "Open in a new project",
"Barra de baixo no telemóvel": "Bottom bar on the phone",
"Cabem cinco. Tira um primeiro.": "Only five fit. Remove one first.",
"Até cinco; os outros ficam em «Mais».": "Up to five; the others go under «More».",
"Disposição deste projeto": "Layout of this project",
"Repor separadores": "Reset tabs",
"Separadores repostos.": "Tabs reset.",
"Teclado": "Keyboard",
"Carrega aqui e depois nas teclas. Backspace tira o atalho.": "Click here and then press the keys. Backspace removes the shortcut.",
"Ficheiros": "Files",
"Cópia automática a cada": "Automatic copy every",
"5 minutos": "5 minutes",
"10 minutos": "10 minutes",
"20 minutos": "20 minutes",
"1 hora": "1 hour",
"Nunca": "Never",
"Vê e recupera as cópias no separador Registo.": "See and restore the copies in the Log tab.",
"Quantas cópias guardar": "How many copies to keep",
"Pasta das cópias no computador": "Folder for the copies on the computer",
"só dentro do Marcha": "only inside Marcha",
"Horas": "Times",
"Arredondar a": "Round to",
"5 segundos": "5 seconds",
"10 segundos": "10 seconds",
"30 segundos": "30 seconds",
"1 minuto": "1 minute",
"O dia do horário começa às": "The timetable day starts at",
"Os comboios antes desta hora contam para o fim do gráfico e do cartaz.": "Trains before this time count towards the end of the graph and the poster.",
"Comboios novos": "New trains",
"Tempo de paragem": "Stop time",
"Tempo de inversão": "Turnaround time",
"O número sobe": "The number goes up by",
"De um comboio para o seguinte. Com 2, a ida fica com pares ou ímpares e o regresso com os outros.": "From one train to the next. With 2, outward trains get odd or even numbers and returns get the others.",
"Circulação": "Running line",
"Em via dupla circula-se": "On double track, trains run",
"Pela direita": "On the right",
"Pela esquerda": "On the left",
"Vê-se nos comboios a andar na rede.": "You see it on the trains moving on the network.",
"Separação mínima no mesmo sentido": "Minimum headway in the same direction",
"Margem de cruzamento em via única": "Crossing margin on single track",
"Tempo entre a chegada de um comboio e a partida do contrário.": "Time between one train arriving and the opposite one leaving.",
"Via livre antes do seguinte": "Track free before the next one",
"Quanto tempo a via da estação fica vazia entre dois comboios.": "How long the station track stays empty between two trains.",
"Transbordo mínimo": "Minimum connection",
"Frente a frente em via única": "Head-on on single track",
"Um comboio apanha o outro": "One train catches up with another",
"Faltam vias na estação": "Not enough station tracks",
"Dois comboios na mesma via": "Two trains on the same track",
"Dois comboios no mesmo cantão": "Two trains in the same block",
"Separação mínima": "Minimum headway",
"Troço fechado por uma variante": "Section closed by a variant",
"Dados que não batem certo": "Inconsistent data",
"Material: tração, comprimento, velocidade": "Rolling stock: traction, length, speed",
"Rotações e turnos": "Rosters and shifts",
"Tempo": "Time",
"Na horizontal": "Horizontal",
"Na vertical": "Vertical",
"À escala dos quilómetros": "To scale",
"A espaços iguais": "Evenly spaced",
"Linhas de tempo": "Time lines",
"Nome da empresa": "Company name",
"Logótipo": "Logo",
"Tipo de letra": "Typeface",
"Margens": "Margins",
"Regras que se juntam ao modelo.": "Rules added to the template.",
"Exportar definições do aparelho": "Export device settings",
"Definições exportadas.": "Settings exported.",
"Importar definições": "Import settings",
"Definições importadas.": "Settings imported.",
"Este ficheiro não tem definições do Marcha.": "This file has no Marcha settings.",
"Repor todas as definições do aparelho": "Reset all device settings",
"Repor": "Reset",
"Definições repostas.": "Settings reset.",
"Repor as definições deste projeto": "Reset the settings of this project",
"Repor definições": "Reset settings",
"Definições do projeto repostas.": "Project settings reset.",
"Apagar tudo deste aparelho": "Delete everything from this device",
"Projetos, versões e definições. Não se pode anular.": "Projects, versions and settings. This cannot be undone.",
"Apagar tudo": "Delete everything",
"Apagar tudo deste aparelho?": "Delete everything from this device?",
"Apaga todos os projetos e versões guardados aqui. Os ficheiros que exportaste ficam. Não se pode anular.": "Deletes every project and version stored here. The files you exported stay. This cannot be undone.",
"Sobre": "About",
"Licenças": "Licences",
"Comunicar um erro": "Report a problem",
"Copiar informação": "Copy information",
"Informação copiada.": "Information copied.",
"Procurar definição": "Search settings",
"Guarda-se dentro do ficheiro .fpl e vai com o projeto.": "Saved inside the .fpl file, so it goes with the project.",
"Vale só neste aparelho, para todos os projetos.": "Only on this device, for every project.",
"Repor o valor de origem": "Reset to the original value",
"Nenhuma definição com esse nome.": "No setting with that name.",
"Esta ligação é só para ver.": "This link is read-only.",
"Cópia": "Copy",
"Não há espaço para a cópia automática. Exporta o projeto para não perderes alterações.": "There is no room for the automatic copy. Export the project so you do not lose changes.",
"Isto é um GTFS. Usa Ficheiro › Importar › GTFS.": "This is a GTFS. Use File › Import › GTFS.",
"Não há nenhum .fpl dentro do .zip.": "There is no .fpl inside the .zip.",
"Para uma folha de cálculo usa Ficheiro › Importar › Horário.": "For a spreadsheet use File › Import › Timetable.",
"O ficheiro tem problemas": "The file has problems",
"Reparar e abrir": "Repair and open",
"Esse projeto já não está neste aparelho.": "That project is no longer on this device.",
"O ficheiro não está aqui.": "The file is not here.",
"A documentação está no site, em jojoferr666.github.io/Marcha.": "The documentation is on the site, at jojoferr666.github.io/Marcha.",
"Anular": "Undo",
"Mais ninguém se atrasa.": "Nobody else is delayed.",
"Passar para o horário": "Move to the timetable",
"Acabar": "Finish",
"Novo projeto…": "New project…",
"Abrir…": "Open…",
"Projetos e exemplos": "Projects and examples",
"Exportar .fpl": "Export .fpl",
"Guardar como…": "Save as…",
"Horário de CSV ou Excel…": "Timetable from CSV or Excel…",
"Lista de estações…": "Station list…",
"Linha do OpenStreetMap…": "Line from OpenStreetMap…",
"Material de outro projeto…": "Rolling stock from another project…",
"Projeto novo com a rede de outro…": "New project with another one's network…",
"Horário em CSV": "Timetable as CSV",
"Horário em Excel": "Timetable as Excel",
"Ligação só para ver…": "Read-only link…",
"Partilhar ficheiro…": "Share file…",
"Comparar com outro ficheiro…": "Compare with another file…",
"Estações…": "Stations…",
"Comboios…": "Trains…",
"Horário…": "Timetable…",
"Percursos virtuais…": "Virtual routes…",
"Calendário e feriados…": "Calendar and holidays…",
"Ligações entre comboios…": "Connections between trains…",
"Variantes e obras…": "Variants and works…",
"Novo comboio…": "New train…",
"Primeiro é preciso uma linha com duas estações.": "First you need a line with two stations.",
"Gráfico dinâmico": "Dynamic graph",
"Procurar tudo…": "Search everything…",
"Abrir separador…": "Open tab…",
"Fechar separador": "Close tab",
"Separador seguinte": "Next tab",
"Separador anterior": "Previous tab",
"Dividir em dois painéis": "Split into two panes",
"Mostrar ou esconder a lista": "Show or hide the list",
"Pôr os comboios a andar ou parar": "Run or stop the trains",
"Documentação": "Documentation",
"Tutoriais": "Tutorials",
"Atalhos do teclado": "Keyboard shortcuts",
"Sobre o Marcha": "About Marcha",
"Pré-visualizar": "Preview",
"Neste ecrã só cabe um painel.": "Only one pane fits on this screen.",
"Abre outro separador para o pôr ao lado.": "Open another tab to put it alongside.",
"Este browser não deixa pôr em ecrã inteiro.": "This browser does not allow full screen.",
"Estação, comboio, composição ou comando": "Station, train, trainset or command",
"Procurar tudo": "Search everything",
"serviço": "service",
"Nada com esse nome.": "Nothing with that name.",
"O browser não deixou abrir a janela. Autoriza janelas novas para este site.": "The browser did not let the window open. Allow new windows for this site.",
"Mudança noutra janela": "Change in another window",
"Abre mais separadores aqui: listas de material, documentos, definições. Arrasta-os para mudar a ordem ou para os pôr lado a lado.": "Open more tabs here: rolling stock lists, documents, settings. Drag them to reorder or to put them side by side.",
"Os menus têm tudo: importar do Excel, imprimir horários, feriados e obras.": "The menus have everything: importing from Excel, printing timetables, holidays and works.",
"Saltar": "Skip",
"Percebi": "Got it",
"A janela principal já não está aberta. Fecha esta.": "The main window is no longer open. Close this one.",
"Fazer uma cópia para editar": "Make a copy to edit",
"A ligação está incompleta: pede outra a quem ta enviou.": "The link is incomplete: ask whoever sent it for a new one.",
"Alteração": "Change",
"© contribuidores do OpenStreetMap": "© OpenStreetMap contributors",
"(cópia)": "(copy)",
"Pintar pela capacidade": "Colour by capacity",
"Chegada a": "Arrival at",
"Partida de": "Departure from",
"Via habitual de cada sentido": "Usual track for each direction",
"Usa-se nos comboios sem via marcada e nos serviços sem via própria.": "Used for trains with no marked track and for services with no track of their own.",
"Via de cada serviço": "Track of each service",
"Raio da curva mais apertada (m)": "Tightest curve radius (m)",
"Curvas apertadas travam o comboio nos tempos calculados": "Tight curves slow the train in calculated times",
"Positiva se sobe para": "Positive if it climbs towards",
"Vias deste troço": "Tracks of this section",
"Outras": "Other",
"Cada comboio fica com as datas do ficheiro. Onde o horário cruza comboios fora das estações ponho via dupla, e no fim mostro-te a lista para confirmares.": "Each train keeps the dates in the file. Where the timetable has trains meeting outside stations I set double track, and at the end I show you the list to confirm.",
"Confirma as vias duplas": "Confirm the double track",
"O ficheiro não diz quantas vias há. Pus via dupla onde o horário cruza comboios fora das estações. Tira o sinal onde só há uma via.": "The file does not say how many tracks there are. I set double track where the timetable has trains meeting outside stations. Untick the places with only one track.",
"troços": "sections",
"Falta alguma?": "Anything missing?",
"Via dupla de": "Double track from",
"Depois podes mudar cada troço na ficha da estação, em «Troço até…».": "You can change each section later in the station details, under \"Section to…\".",
"Confirmar": "Confirm",
"Vias duplas": "Double track",
"Vias confirmadas.": "Tracks confirmed.",
"(rede)": "(network)",
"O peso do veículo vazio, em toneladas. Entra nos tempos calculados.": "The weight of the empty vehicle, in tonnes. Used in calculated times.",
"Quantas toneladas os travões deste veículo conseguem travar, escrito na placa do freio. Dividida pela massa dá a percentagem de frenagem: com 50 t e 60 t de massa frenada são 120%.": "How many tonnes the brakes of this vehicle can hold, written on the brake plate. Divided by the mass it gives the brake percentage: 50 t with 60 t of braked mass is 120%.",
"Quantos corpos tem a automotora. Uma UTE de três carruagens tem 3. Conta para saber quantos revisores são precisos.": "How many car bodies the unit has. A three-car EMU has 3. Used to work out how many conductors are needed.",
"Quantas unidades destas podem andar engatadas umas às outras. 2 quer dizer duas no máximo; as Verificações avisam se passares.": "How many of these units can run coupled together. 2 means two at most; Checks warns you if you go over.",
"A força máxima ao arrancar, em quilonewton. Vazio: calcula-se pela massa.": "The maximum force when starting, in kilonewtons. Empty: worked out from the mass.",
"A potência nas rodas, em quilowatt. Com a potência e a massa, os tempos passam a contar com forças.": "Power at the wheels, in kilowatts. With power and mass, times are calculated with forces.",
"A resistência ao andar é A + B·V + C·V², em daN por tonelada, com V em km/h. Vazio usa valores típicos.": "Running resistance is A + B·V + C·V², in daN per tonne, with V in km/h. Empty uses typical values.",
"Parte da resistência que cresce com a velocidade.": "The part of resistance that grows with speed.",
"Parte da resistência que cresce com o quadrado da velocidade: o ar.": "The part of resistance that grows with the square of speed: the air.",
"O que a locomotiva pode rebocar, em toneladas.": "What the locomotive can haul, in tonnes.",
"A corrente que a catenária tem de ter.": "The current the overhead line must have.",
"A distância entre carris: 1668 mm na rede ibérica, 1000 mm na via estreita.": "The distance between rails: 1668 mm on the Iberian network, 1000 mm on narrow gauge.",
"A estação ou oficina onde o veículo costuma ficar.": "The station or depot where the vehicle usually stays.",
"O que é isto?": "What is this?",
"Resistência A (daN/t)": "Resistance A (daN/t)",
"Resistência B": "Resistance B",
"Resistência C": "Resistance C",
"Resistência ao andar": "Running resistance",
"Função": "Function",
"Escala": "Schedule",
"Regras": "Rules",
"Outra função": "Another role",
"de trabalho": "of work",
"em comboios": "on trains",
"fora das regras": "outside the rules",
"Ver propostas": "See proposals",
"ao sábado": "on Saturday",
"ao domingo": "on Sunday",
"Ocupação simples: tempo com comboio em 20 horas de serviço, dividido pelas vias.": "Simple occupation: time with a train in 20 hours of service, divided by the tracks.",
"Propor solução": "Propose a solution",
"- Verificações.csv": "- Checks.csv",
"Estação com muitas vias": "Station with many tracks",
"Plataformas, sentidos, via de cada serviço e o Quadro": "Platforms, directions, a track for each service and the Board",
"Noite na estação": "A night at the station",
"Duas composições na mesma via, escala e marcha de serviço por fazer": "Two trainsets on the same track, a schedule and an empty run still to create",
"Turnos do pessoal": "Staff shifts",
"Maquinista, revisor e bar com regras próprias": "Driver, conductor and catering with their own rules",
"Ligações e atrasos": "Connections and delays",
"Quem espera por quem quando o Intercidades se atrasa": "Who waits for whom when the Intercity runs late",
"Muitos conflitos": "Many conflicts",
"Para resolver todos de uma vez": "To solve all at once",
"Suburbana em hora de ponta": "Suburban line at rush hour",
"Capacidade pelo método da UIC": "Capacity with the UIC method",
"Serra dos Ventos": "Windy Ridge",
"Rampas, curvas e tempos calculados com forças": "Gradients, curves and times calculated with forces",
"aberto agora ·": "open now ·",
"Relatório de tempos": "Running time report",
"Sem comboios": "No trains",
"dados médios": "average data",
"Massa": "Mass",
"Potência": "Power",
"Esforço": "Tractive effort",
"Travagem": "Braking",
"Resistência": "Resistance",
"Folga": "Margin",
"Desvios do dia": "Diversions of the day",
"Mudanças de via": "Track changes",
"Folhas de turno": "Shift sheets",
"Uma por turno": "One per shift",
"Quadro com as vias uma a uma, e desvio de comboios só hoje ou para sempre": "A Board with every track, and train diversions for today only or for good",
"Vias com sentido, plataforma e via própria por serviço": "Tracks with direction, platform and their own setting per service",
"Escala: cada composição com uma rotação diferente em cada dia": "Schedule: each trainset with a different roster on each day",
"Turnos com regras para maquinista, revisor e bar": "Shifts with rules for driver, conductor and catering",
"Dependências: quem espera por quem num atraso": "Dependencies: who waits for whom when a train is late",
"Resolver todos os conflitos de uma vez, com três propostas": "Solve all conflicts at once, with three proposals",
"Tempos calculados com forças e capacidade pelo método da UIC": "Times calculated with forces, and capacity with the UIC method",
"O mesmo ficheiro em dois aparelhos": "The same file on two devices",
"GTFS sem limite de comboios": "GTFS with no limit on trains",
"Manuais em português e inglês, também em PDF": "Manuals in Portuguese and English, also as PDF",
"Muda também a língua da ajuda.": "Also changes the language of the help.",
"Capacidade: tipo de linha": "Capacity: type of line",
"Muda os limites recomendados pela UIC nos Números da oferta.": "Changes the UIC recommended limits in Service figures.",
"Capacidade: via tomada antes de entrar": "Capacity: track held before entering",
"Capacidade: via tomada depois de sair": "Capacity: track held after leaving",
"Erro:": "Error:",
"Jogo gravado do NIMBY Rails": "NIMBY Rails saved game",
"O Marcha não lê o ficheiro do jogo gravado. No jogo, abre a janela dos horários e exporta para .json; depois abre aqui esse ficheiro.": "Marcha does not read the saved game file. In the game, open the schedules window and export to .json; then open that file here.",
"Ligar a um ficheiro que já existe…": "Link to an existing file…",
"Ligar a um ficheiro novo…": "Link to a new file…",
"Desligar do ficheiro": "Unlink from the file",
"Juntar com outro ficheiro…": "Merge with another file…",
"Dependências e ligações…": "Dependencies and connections…",
"Resolver os conflitos todos…": "Solve all conflicts…",
"Ctrl K encontra estações, comboios e comandos.": "Ctrl K finds stations, trains and commands.",
"Ida": "Outbound",
"Volta": "Inbound",
"Os dois": "Both",
"Fechada": "Closed",
"Um troço precisa de pelo menos uma via.": "A section needs at least one track.",
"Vias do troço": "Section tracks",
"Via do serviço": "Service track",
"Desviar comboio só nesse dia": "Divert train on that day only",
"Tirar desvio": "Remove diversion",
"A via não tem saída do outro lado.": "The track has no exit at the other end.",
"Carrega para mudar, arrasta para trocar a ordem": "Press to change, drag to reorder",
"Nome da via": "Track name",
"Plataforma": "Platform",
"sem plataforma": "no platform",
"a frente": "forwards",
"trás": "backwards",
"Via sem saída (topo)": "Dead-end track",
"Cabem de noite:": "Fit overnight:",
"Com o comprimento da via e das composições, digo quantas cabem de noite.": "With the length of the track and of the trainsets, I tell you how many fit overnight.",
"Passar para cima": "Move up",
"Passar para baixo": "Move to the bottom",
"Apagar via": "Delete track",
"Os dois sentidos": "Both directions",
"Usar em toda a linha": "Use on the whole line",
"Vias por serviço": "Tracks by service",
"Nenhuma estação tem vias": "No station has tracks",
"Dá vias às estações na ficha de cada uma. Depois dizes aqui em que via pára cada serviço.": "Give stations their tracks in the details of each one. Then say here on which track each service stops.",
"Vale quando o serviço não tem via própria": "Used when the service has no track of its own",
"Reserva": "Standby",
"Maquinista": "Driver",
"Revisor": "Conductor",
"Bar": "Catering",
"O ciclo vai de 1 a 60 dias.": "The cycle goes from 1 to 60 days.",
"Ciclo da escala": "Schedule cycle",
"Faltam rotações ou composições.": "Rosters or trainsets are missing.",
"Rodar as composições pelas rotações": "Rotate trainsets through the rosters",
"Troca na escala": "Schedule swap",
"Nenhuma composição a faz.": "No trainset runs it.",
"Trocar composições": "Swap trainsets",
"do dia seguinte": "the next day",
"Ir engatada": "Go coupled",
"Não cria conflitos.": "It creates no conflicts.",
"Marcha de serviço": "Empty run",
"Regras dos turnos": "Shift rules",
"Apagar função": "Delete role",
"turno comprido": "long shift",
"condução a mais": "too much driving",
"de noite": "at night",
"por dia": "per day",
"falta uma pausa": "a break is missing",
"acaba noutra estação": "ends at another station",
"pouco descanso": "too little rest",
", a dormir fora": ", sleeping away",
"condução a mais em duas semanas": "too much driving in two weeks",
"Escala das composições": "Trainset schedule",
"Que rotação faz cada composição?": "Which roster does each trainset run?",
"Faz primeiro as rotações e as composições. Aqui dizes quem faz o quê em cada dia: uma composição pode ter uma rotação à segunda e outra à terça.": "Make the rosters and trainsets first. Here you say who does what on each day: a trainset can have one roster on Monday and another on Tuesday.",
"Repete a cada": "Repeats every",
"Dias do ciclo": "Days in the cycle",
"Primeiro dia": "First day",
"Rodar por todas": "Rotate through all",
"Rodar as composições?": "Rotate the trainsets?",
"Cada composição faz uma rotação diferente em cada dia, à vez. Substitui a escala. Podes anular com Ctrl+Z.": "Each trainset runs a different roster each day, in turn. It replaces the schedule. You can undo with Ctrl+Z.",
"Rodar": "Rotate",
"Tirar a escala": "Remove the schedule",
"Tirar escala": "Remove schedule",
"Cada rotação volta a ter a sua composição.": "Each roster has its own trainset again.",
"sem comboios": "no trains",
"Escolhe a rotação de cada dia. A vermelho, a composição acaba numa estação e no dia seguinte começa noutra.": "Choose the roster for each day. In red, the trainset ends at one station and starts the next day at another.",
"Ainda não há escala: cada composição faz sempre a sua rotação. A primeira mudança aqui cria a escala.": "There is no schedule yet: each trainset always runs its own roster. The first change here creates the schedule.",
"Trocas numa data": "Swaps on a date",
"Para um dia só, sem mexer no ciclo.": "For one day only, without changing the cycle.",
"Outra troca": "Another swap",
"Troca numa data": "Swap on a date",
"Faz": "Runs",
"Dormem noutra estação": "Overnight at another station",
"Usar": "Use",
"Não há tempo para lá chegar antes da primeira partida. Muda a rotação desse dia ou a hora do primeiro comboio.": "There is no time to get there before the first departure. Change the roster of that day or the time of the first train.",
"Função nova": "New role",
"Vêm com os valores da diretiva europeia 2005/47/CE, que é para pessoal em serviços entre países. Confirma os da tua empresa: o Marcha avisa, mas não garante que a lei é cumprida.": "They come with the values of European directive 2005/47/EC, which covers staff on services between countries. Check those of your company: Marcha warns you, but does not guarantee that the law is met.",
"Tempo de trabalho": "Working time",
"Turno até": "Shift up to",
"Da apresentação à saída": "From sign-on to sign-off",
"Condução por dia": "Driving per day",
"Condução de noite": "Night driving",
"Quando 3 h ou mais são entre as 23:00 e as 6:00": "When 3 h or more fall between 23:00 and 6:00",
"Condução em duas semanas": "Driving in two weeks",
"Descanso em casa": "Rest at home",
"Descanso fora de casa": "Rest away from home",
"Preparação": "Preparation",
"Antes do primeiro comboio": "Before the first train",
"Arrumação": "Closing",
"Depois do último comboio": "After the last train",
"Pausas": "Breaks",
"Se o turno passar de (h)": "If the shift is over (h)",
"Pausa de (min)": "Break of (min)",
"Quantas pessoas": "How many people",
"Por comboio": "Per train",
"Uma por cada": "One for every",
"Conta as caixas da composição; vazio usa o número ao lado": "Counts the cars of the trainset; empty uses the number beside it",
"Só em alguns serviços": "Only on some services",
"Pode acabar noutra estação": "May end at another station",
"Dá um nome à função.": "Give the role a name.",
"Os valores não podem ser negativos.": "Values cannot be negative.",
"Regras guardadas.": "Rules saved.",
"Quadro": "Board",
"Quadro com as vias e os comboios": "Board with the tracks and the trains",
"Comboios e desvios": "Trains and diversions",
"Passa": "It passes",
"(escolhida pelo Marcha)": "(chosen by Marcha)",
"Passar para": "Move to",
"está aqui": "it is here",
"Esta estação não tem vias. Dá-lhe vias na ficha da estação.": "This station has no tracks. Add them in the station details.",
"Ver o comboio": "See the train",
"Simular atraso": "Simulate delay",
"A seguir": "Next",
"acaba aqui": "ends here",
"Mais nenhum comboio hoje.": "No more trains today.",
"comboio na linha": "train on the line",
"comboios na linha": "trains on the line",
"Carrega num comboio, ou arrasta-o para outra via, para o desviar.": "Press a train, or drag it to another track, to divert it.",
"Ir para lá": "Go there",
"Sem conflitos até ao fim do dia.": "No conflicts until the end of the day.",
"Desvios deste dia": "Diversions on this day",
"Desvio tirado.": "Diversion removed.",
"Imprimir desvios": "Print diversions",
"Só uma estação": "One station only",
"Ver a linha toda": "See the whole line",
"O Quadro anda com o relógio do computador. As posições são as do horário.": "The Board follows the computer clock. Positions are those of the timetable.",
"Ir para o primeiro dia com comboios": "Go to the first day with trains",
"Não há comboios no próximo ano.": "There are no trains in the next year.",
"Mudar via habitual": "Change usual track",
"A via está livre a essa hora. Ninguém se atrasa.": "The track is free at that time. Nobody is delayed.",
"e não atrasa mais ninguém": "and delays nobody else",
"Passa a habitual": "Make it usual",
"«Só» neste dia não mexe no horário: fica na lista de desvios do Quadro.": "\"Only\" on this day does not change the timetable: it stays in the list of diversions of the Board.",
"Garantida": "Guaranteed",
"Desejável": "Desirable",
"Só informação": "Information only",
"Ultrapassa": "Overtakes",
"Cruza noutra": "Meets elsewhere",
"Perde-se": "Missed",
"só no dia seguinte": "only the next day",
"não espera": "does not wait",
"Era a última do dia.": "It was the last of the day.",
"É a mesma composição.": "It is the same trainset.",
"Dependências": "Dependencies",
"Ultrapassagens": "Overtaking",
"Atraso": "Delay",
"Onde se pode ultrapassar": "Where trains can overtake",
"Num atraso, um comboio só passa à frente de outro nas estações com sinal.": "In a delay, a train only goes ahead of another at the ticked stations.",
"Ainda não escolheste: num atraso, conta qualquer estação com mais de uma via.": "You have not chosen yet: in a delay, any station with more than one track counts.",
"Estações de ultrapassagem": "Overtaking stations",
"Nenhuma estação tem mais de uma via. Dá-lhes vias na ficha da estação.": "No station has more than one track. Add tracks in the station details.",
"E se um comboio se atrasar?": "What if a train runs late?",
"Escolhe o comboio e os minutos. O Marcha diz quem espera, quem ultrapassa, que ligações se perdem e quanto se atrasam os outros.": "Choose the train and the minutes. Marcha tells you who waits, who overtakes, which connections are missed and how late the others get.",
"comboios atrasados": "delayed trains",
"minutos à chegada, somados": "minutes at arrival, added up",
"ligações perdidas": "missed connections",
"Decisões": "Decisions",
"Não foi preciso decidir nada: ninguém espera e nenhuma ligação se perde.": "Nothing had to be decided: nobody waits and no connection is missed.",
"Quem se atrasa": "Who is delayed",
"Máximo": "Maximum",
"À chegada": "At arrival",
"a horas": "on time",
"Ver no gráfico": "See in the graph",
"Ver no Quadro": "See on the Board",
"Quem espera por quem": "Who waits for whom",
"Uma ligação diz que os passageiros de um comboio mudam para outro. Num atraso, o segundo espera o que disseres.": "A connection says that passengers change from one train to another. In a delay, the second one waits as long as you say.",
"Ainda não há ligações.": "There are no connections yet.",
"Procurar numa estação": "Search at a station",
"Escrever à mão": "Write by hand",
"Importância": "Importance",
"Tempo mínimo para mudar (min)": "Minimum time to change (min)",
"Num atraso, espera até (min)": "In a delay, wait up to (min)",
"Na última do dia, até (min)": "For the last one of the day, up to (min)",
"Garantida e desejável esperam o que escreveres. «Só informação» nunca espera, mas diz-te quando se perde.": "Guaranteed and desirable wait as long as you write. \"Information only\" never waits, but tells you when it is missed.",
"Escreve quanto espera na última.": "Write how long the last one waits.",
"Mudar ligação": "Change connection",
"Ligação nova": "New connection",
"Quem chega": "Who arrives",
"Quem parte": "Who leaves",
"Só os que vão a (opcional)": "Only those going to (optional)",
"Ligação guardada.": "Connection saved.",
"Escreve o tempo máximo.": "Write the maximum time.",
"ligação": "connection",
"ligações": "connections",
"Nenhuma ligação com esses tempos.": "No connection with those times.",
"Procurar ligações": "Search connections",
"Entre (min)": "Between (min)",
"E (min)": "And (min)",
"Juntar as escolhidas": "Add the chosen ones",
"Escolhe pelo menos uma ligação.": "Choose at least one connection.",
"Juntar ligações": "Add connections",
"ligação guardada.": "connection saved.",
"ligações guardadas.": "connections saved.",
"Vês quem mais se atrasa e o que é preciso decidir. Nada muda no horário.": "You see who else gets delayed and what has to be decided. Nothing changes in the timetable.",
"Pode mudar quem passa primeiro nas estações de ultrapassagem": "It may change who goes first at overtaking stations",
"Menos minutos": "Fewer minutes",
"Menos comboios mexidos": "Fewer trains changed",
"Mesma cadência": "Same frequency",
"muda de hora": "changes time",
"Não há conflitos.": "There are no conflicts.",
"Resolver os conflitos todos": "Solve all conflicts",
"O Marcha procura até três propostas completas. Vês o que cada uma muda e só mexe no horário quando escolheres uma.": "Marcha looks for up to three complete proposals. You see what each one changes and the timetable only changes when you choose one.",
"Cada comboio muda até (min)": "Each train may change up to (min)",
"Conflitos de": "Conflicts on",
"Não mexer nestes comboios (números, separados por vírgulas)": "Do not change these trains (numbers, separated by commas)",
"Não mexer nestes serviços": "Do not change these services",
"Não estragar ligações": "Do not break connections",
"Escreve os minutos.": "Write the minutes.",
"Parar": "Stop",
"Procurar outra vez": "Search again",
"Parado.": "Stopped.",
"Não encontrei nenhuma saída com estes limites. Deixa os comboios mudarem mais minutos ou tira proteções.": "I found no way out with these limits. Let trains change by more minutes or remove protections.",
"sem conflitos": "no conflicts",
"O que muda": "What changes",
"Usar esta": "Use this one",
"O horário mudou entretanto. Procura outra vez.": "The timetable changed in the meantime. Search again.",
"Horário sem conflitos.": "Timetable without conflicts.",
"Perfil de velocidade": "Speed profile",
"Perfil": "Profile",
"Dados médios": "Average data",
"A folga vai de 0 a 99%.": "The margin goes from 0 to 99%.",
"Usar no comboio": "Use on the train",
"Relatório": "Report",
"Não dá para fazer este percurso": "This route is not possible",
"Contas com uma aceleração média. Para usar forças, dá potência e massa aos veículos da composição.": "Calculated with an average acceleration. To use forces, give power and mass to the vehicles of the trainset.",
"Calculado": "Calculated",
"No horário": "In the timetable",
"Em andamento": "Moving",
"A vermelho, o horário pede mais do que a composição consegue. São contas para planear: não são tempos certificados, que só o gestor da infraestrutura pode aprovar.": "In red, the timetable asks for more than the trainset can do. These are planning figures: they are not certified times, which only the infrastructure manager can approve.",
"Acertar com uma viagem medida": "Adjust to a measured run",
"Se sabes quanto demora a viagem real, sem contar as paragens, o Marcha acha a folga que dá esse tempo.": "If you know how long the real run takes, without the stops, Marcha finds the margin that gives that time.",
"Tempo medido em andamento (min)": "Measured time moving (min)",
"Acertar a folga": "Adjust the margin",
"Suburbana de passageiros": "Suburban passenger",
"Alta velocidade": "High speed",
"Tráfego misto": "Mixed traffic",
"acima do limite": "over the limit",
"perto do limite": "near the limit",
"com folga": "with room",
"Escreve segundos.": "Write seconds.",
"Capacidade pelo método da UIC (Código 406)": "Capacity with the UIC method (Code 406)",
"Tipo de linha": "Type of line",
"Antes de entrar (s)": "Before entering (s)",
"Depois de sair (s)": "After leaving (s)",
"Secção": "Stretch",
"Ponta (2 h)": "Peak (2 h)",
"Nenhum comboio nesse dia.": "No train on that day.",
"Planeado": "Planned",
"Comprimido": "Compressed",
"O outro ficheiro não é um .fpl válido.": "The other file is not a valid .fpl.",
"Projeto de horários": "Timetable project",
"Não consegui escrever.": "I could not write.",
"Ligar a um ficheiro": "Link to a file",
"Este browser não deixa uma página guardar sempre no mesmo ficheiro. Usa o Chrome ou o Edge no computador, a aplicação de computador ou a de Android. Em qualquer browser podes abrir o ficheiro do outro aparelho com «Juntar com outro ficheiro».": "This browser does not let a page always save to the same file. Use Chrome or Edge on a computer, the desktop app or the Android app. In any browser you can open the file from the other device with \"Merge with another file\".",
"Este ficheiro já tem um projeto": "This file already has a project",
"Abrir esse projeto": "Open that project",
"Juntar com o que tenho aberto": "Merge with what I have open",
"Desligado. O projeto continua guardado neste aparelho.": "Unlinked. The project is still saved on this device.",
"Juntar com o outro aparelho": "Merge with the other device",
"dados diferentes": "different data",
"Mudou dos dois lados": "Changed on both sides",
"Deste aparelho": "From this device",
"Do outro": "From the other",
"Todos deste aparelho": "All from this device",
"Todos do outro": "All from the other",
"Não juntei. Enquanto não juntares, não escrevo no ficheiro ligado.": "I did not merge. Until you merge, I do not write to the linked file.",
"Turno até (h)": "Shift up to (h)",
"Condução por dia (h)": "Driving per day (h)",
"Condução de noite (h)": "Night driving (h)",
"Condução em duas semanas (h)": "Driving in two weeks (h)",
"Descanso em casa (h)": "Rest at home (h)",
"Descanso fora de casa (h)": "Rest away from home (h)",
"Preparação (min)": "Preparation (min)",
"Arrumação (min)": "Closing (min)",
"Por comboio (pessoas)": "Per train (people)",
"Uma por cada (caixas)": "One for every (cars)",
"mais tarde": "later",
"mais cedo": "earlier",
"garantida": "guaranteed",
"desejável": "desirable",
"só informação": "information only",
"minutos e chegada": "minutes",
"Dois aparelhos": "Two devices",
"Apresentação": "Sign-on",
"Saída": "Sign-off",
"Duração": "Duration",
"Em comboios": "On trains",
"Via neste dia": "Track on this day",
"Acumulado": "Running total",
"Limite": "Limit",
"Nenhum desvio neste dia.": "No diversions on this day.",
"Nenhum turno neste dia.": "No shifts on this day.",
"Contas feitas pelo Marcha com os dados acima, para planear. Não substituem os tempos aprovados pelo gestor da infraestrutura.": "Calculated by Marcha with the data above, for planning. They do not replace times approved by the infrastructure manager.",
"mista": "mixed",
"A gráfico": "graph",
"comboio atrasado": "delayed train",
"esperas": "waits",
"Muda dos dois lados": "Changed on both sides",
"no horário": "in the timetable",
"velocidade": "speed",
"limite": "limit",
"dados": "records",
"Menos minutos e menos comboios": "Fewer minutes and fewer trains",
"espera": "wait",
"ligação perdida": "missed connection",
"livre": "free",
"é só de volta": "inbound only",
"é só de ida": "outbound only",
"turnos": "shifts",
"turno": "shift",
"Guia da primeira linha": "Guide to your first line",
"Começar": "Start",
"A minha primeira linha": "My first line",
"Pontualidade…": "Punctuality…",
"Pontualidade": "Punctuality",
"Ainda não há nenhuma versão publicada.": "There is no published version yet.",
"Não há internet. Tenta mais tarde.": "There is no internet. Try again later.",
"Descarrega-a na página das versões e instala por cima. Os teus projetos ficam como estão.": "Download it from the releases page and install over this one. Your projects stay as they are.",
"Versão nova": "New version",
"Instalar agora": "Install now",
"Abrir a página": "Open the page",
"Depois": "Later",
"Saltar esta versão": "Skip this version",
"Descarregado e confirmado. O Android vai perguntar se queres atualizar.": "Downloaded and checked. Android will ask if you want to update.",
"Descarregado e confirmado. O Marcha fecha, instala e volta a abrir.": "Downloaded and checked. Marcha will close, install and open again.",
"O Android precisa da tua autorização: liga «Permitir desta fonte» para o Marcha, volta aqui e carrega outra vez em Instalar.": "Android needs your permission: turn on \"Allow from this source\" for Marcha, come back here and press Install again.",
"Não consegui instalar.": "Could not install.",
"O que mudou": "What changed",
"Versões novas": "New versions",
"O Marcha também procura sozinho quando abre.": "Marcha also checks by itself when it opens.",
"Procurar agora": "Check now",
"comboio com horas próprias": "train with its own times",
"comboios com horas próprias": "trains with their own times",
"Uma variante fecha vias, baixa velocidades, muda horas ou suprime comboios sem copiar o projeto. Escolhe-a no topo do gráfico ou do horário: as horas que mudares a partir daí valem só nela.": "A variant closes tracks, lowers speeds, changes times or cancels trains without copying the project. Choose it at the top of the graph or timetable: times you change from then on apply only to it.",
"Quadro com a linha toda num só desenho, que se arrasta e amplia, e onde se mudam vias, plataformas e estações": "Board with the whole line in one drawing you can drag and zoom, and where you edit tracks, platforms and stations",
"Mudanças de linha em cada ponta de cada estação": "Crossovers at each end of each station",
"Procura e instala versões novas ao abrir, no Windows e no Android": "Finds and installs new versions when it opens, on Windows and Android",
"Horas próprias em cada variante": "Own times in each variant",
"Rampas, curvas e velocidades do registo europeu": "Gradients, curves and speeds from the European register",
"Minutos nos nós: a rede com as chegadas e partidas de cada serviço": "Minutes at nodes: the network with each service's arrivals and departures",
"Pontualidade: centenas de dias com atrasos à sorte": "Punctuality: hundreds of days with random delays",
"Este comboio tem horas próprias nesta variante.": "This train has its own times in this variant.",
"As horas que mudares valem só nesta variante. A situação normal fica como está.": "Times you change apply only to this variant. The normal situation stays as it is.",
"Voltar às horas normais": "Go back to the normal times",
"Podes escrever a chegada e a partida de todas as estações. Sem hora de chegada, o comboio passa sem parar.": "You can type the arrival and departure at every station. Without an arrival time, the train passes without stopping.",
"O guia começa num projeto novo. O que tens aberto fica guardado em Projetos.": "The guide starts in a new project. The one you have open stays saved in Projects.",
"Guia passo a passo": "Step-by-step guide",
"Fechar o guia": "Close the guide",
"Escreve as estações": "Type the stations",
"Nome da primeira e Enter. Depois, o nome de cada uma das seguintes e os quilómetros desde a anterior. No fim, carrega em Acrescentar.": "Name of the first one and Enter. Then the name of each following station and the kilometres from the previous one. At the end, press Add.",
"Cria um comboio": "Create a train",
"Diz de onde sai, para onde vai e a que horas. O Marcha calcula a chegada e a partida em todas as estações.": "Say where it leaves from, where it goes and when. Marcha works out the arrival and departure at every station.",
"Repete-o ao longo do dia": "Repeat it through the day",
"Escolhe o comboio e carrega em Repetir, no painel. Diz de quanto em quanto tempo e até que horas.": "Choose the train and press Repeat in the panel. Say how often and until what time.",
"Acerta as horas": "Adjust the times",
"No Horário, carrega numa hora e escreve outra. Podes mudar a chegada e a partida de qualquer estação.": "In the Timetable, click a time and type another. You can change the arrival and departure at any station.",
"Vê o gráfico": "See the graph",
"Cada risco é um comboio: o tempo anda para a direita e a linha está na vertical. Arrasta um risco para mudar a hora.": "Each stroke is a train: time runs to the right and the line is vertical. Drag a stroke to change its time.",
"Põe os comboios a andar": "Set the trains moving",
"No Quadro, os comboios andam pelas vias à hora da barra de baixo. Carrega no botão de tocar.": "On the Board, trains move along the tracks at the time shown on the bar below. Press the play button.",
"Está feito": "Done",
"Já tens uma linha com horário": "You now have a line with a timetable",
"Guarda o projeto no botão de cima. Os tutoriais, no menu Ajuda, explicam o resto: material, documentos, atrasos e muito mais.": "Save the project with the button at the top. The tutorials, in the Help menu, explain the rest: rolling stock, documents, delays and much more.",
"Faz por mim": "Do it for me",
"Arrumar os nós": "Arrange the nodes",
"Minutos nos nós": "Minutes at nodes",
"Nós": "Nodes",
"Nós da rede": "Network nodes",
"Pormenores do nó": "Node details",
"Passa a sair ao minuto": "New departure minute",
"Para mudar só uma hora de uma estação, abre o comboio.": "To change a single time at one station, open the train.",
"Escreve um minuto de 0 a 59.": "Type a minute from 0 to 59.",
"Nenhum nesta hora.": "None in this hour.",
"Mudar o minuto": "Change the minute",
"Mudar de comboio aqui": "Changing trains here",
"Vem de": "From",
"Vai para": "To",
"Não há mudanças possíveis nesta hora.": "No changes are possible in this hour.",
"Ficha da estação": "Station details",
"Deixar de ser nó": "Stop being a node",
"Ao pé de cada estação: por cima da linha, a negro, o minuto a que se parte; por baixo, o minuto a que se chega.": "Next to each station: above the line, in bold, the minute of departure; below, the minute of arrival.",
"Carrega numa linha para ver os comboios e mudar o minuto, ou numa estação para ver quanto se espera ao mudar de comboio. Arrasta uma estação para a pôr noutro sítio.": "Click a line to see its trains and change the minute, or a station to see how long you wait when changing trains. Drag a station to move it.",
"Mostrar também": "Also show",
"Arrumar sozinho": "Arrange automatically",
"Guardar desenho": "Save drawing",
"Com estes atrasos, nenhum dos dias chegou ao fim: há comboios à espera uns dos outros. Baixa os atrasos ou corrige os conflitos.": "With these delays, none of the days could finish: trains are waiting for each other. Lower the delays or fix the conflicts.",
"Comboios a horas, por hora de chegada": "Trains on time, by hour of arrival",
"A simular": "Simulating",
"A simular os dias…": "Simulating the days…",
"Comboios que se atrasam (%)": "Trains delayed (%)",
"Atraso médio (min)": "Average delay (min)",
"Recuperam (%)": "Recovery (%)",
"A horas até (min)": "On time up to (min)",
"Este horário aguenta atrasos?": "Can this timetable cope with delays?",
"O Marcha repete o dia centenas de vezes. Em cada uma, alguns comboios atrasam-se à sorte e os outros esperam por eles. No fim diz quantos chegam a horas e quais são os mais frágeis.": "Marcha repeats the day hundreds of times. Each time, some trains are delayed at random and the others wait for them. At the end it says how many arrive on time and which are the most fragile.",
"O horário mudou depois desta simulação": "The timetable has changed since this simulation",
"Simula outra vez para comparar: o resultado de agora fica como «antes».": "Simulate again to compare: the current result is kept as \"before\".",
"de atraso médio à chegada": "average delay on arrival",
"das ligações perdem-se": "of connections are missed",
"chegavam a horas antes": "arrived on time before",
"dia simulado": "day simulated",
"dias simulados": "days simulated",
"A horas, por hora de chegada": "On time, by hour of arrival",
"Os comboios mais frágeis": "The most fragile trains",
"A horas": "On time",
"Atraso médio": "Average delay",
"Num dia mau": "On a bad day",
"Ligações que mais se perdem": "Connections missed most often",
"Perde-se em": "Missed on",
"Repetir com outros atrasos": "Repeat with other delays",
"«Num dia mau» é o atraso que só se passa em 5 dias em cada 100. Os atrasos são inventados à sorte com os números de cima: serve para comparar horários, não para prever o que vai acontecer.": "\"On a bad day\" is the delay exceeded on only 5 days in 100. The delays are random, using the numbers above: this is for comparing timetables, not for predicting what will happen.",
"hora": "hour",
"Carrega num comboio para o desviar, ou numa estação ou num troço para mudar as vias. Arrasta o fundo para andar pela linha.": "Click a train to divert it, or a station or section to edit its tracks. Drag the background to move along the line.",
"Mudanças de linha": "Crossovers",
"Da via de cima para a de baixo": "From the upper track to the lower one",
"Da via de baixo para a de cima": "From the lower track to the upper one",
"Nos dois sentidos": "Both ways",
"Não descritas: o Marcha aceita qualquer via.": "Not described: Marcha accepts any track.",
"Deixar de descrever": "Stop describing them",
"Escolher as mudanças": "Choose the crossovers",
"Nome da estação": "Station name",
"Vias e plataformas": "Tracks and platforms",
"Esta estação ainda não tem vias.": "This station has no tracks yet.",
"Carrega numa via para lhe mudar o número, a plataforma, o comprimento ou o sentido.": "Click a track to change its number, platform, length or direction.",
"São as agulhas que ligam as vias entre estações. Quando as escolhes, o Marcha só deixa desviar um comboio para onde ele consegue chegar.": "These are the switches that join the tracks between stations. Once you choose them, Marcha only lets you divert a train to where it can actually get.",
"Só esta estação": "Only this station",
"Ficha completa": "Full details",
"Quantas vias": "How many tracks",
"Única": "Single",
"Dupla": "Double",
"Três": "Three",
"Quatro": "Four",
"Nome e sentido de cada uma": "Name and direction of each one",
"Rampas, curvas e velocidades…": "Gradients, curves and speeds…",
"Rampas, curvas e velocidades": "Gradients, curves and speeds",
"Portugal": "Portugal",
"Espanha": "Spain",
"França": "France",
"Alemanha": "Germany",
"Itália": "Italy",
"Suíça": "Switzerland",
"Áustria": "Austria",
"Bélgica": "Belgium",
"Países Baixos": "Netherlands",
"Luxemburgo": "Luxembourg",
"Dinamarca": "Denmark",
"Suécia": "Sweden",
"Noruega": "Norway",
"Finlândia": "Finland",
"Polónia": "Poland",
"Chéquia": "Czechia",
"Eslováquia": "Slovakia",
"Hungria": "Hungary",
"Eslovénia": "Slovenia",
"Croácia": "Croatia",
"Roménia": "Romania",
"Bulgária": "Bulgaria",
"Grécia": "Greece",
"Estónia": "Estonia",
"Letónia": "Latvia",
"Lituânia": "Lithuania",
"Irlanda": "Ireland",
"Este ficheiro não é uma resposta do registo europeu.": "This file is not a reply from the European register.",
"O registo não devolveu troços para esse país.": "The register returned no sections for that country.",
"Não consegui falar com o registo europeu. Vê a internet, ou usa o ficheiro, aqui em baixo.": "Could not reach the European register. Check your internet, or use the file below.",
"estação sem par no registo": "station without a match in the register",
"estações sem par no registo": "stations without a match in the register",
"Escreve o nome que têm lá, ou deixa assim: o Marcha reparte pelas distâncias.": "Type the name they have there, or leave it: Marcha splits by distance.",
"troço com dados": "section with data",
"troços com dados": "sections with data",
"Nenhum troço com dados. Confirma o país e os nomes das estações.": "No sections with data. Check the country and the station names.",
"No registo": "In the register",
"Rampas": "Gradients",
"Curvas": "Curves",
"Velocidades": "Speeds",
"Curva mais apertada": "Tightest curve",
"reta": "straight",
"rampa": "gradient",
"rampas": "gradients",
"limites": "limits",
"curva": "curve",
"curvas": "curves",
"A vermelho, a distância do registo não bate certo com a tua: confirma se é a mesma linha.": "In red, the register's distance does not match yours: check that it is the same line.",
"Este ficheiro não é JSON.": "This file is not JSON.",
"País": "Country",
"Vêm do registo europeu da infraestrutura (RINF), que os gestores da rede preenchem. Portugal tem limites, rampas e curvas na maior parte das linhas.": "They come from the European Register of Infrastructure (RINF), filled in by the network managers. Portugal has speed limits, gradients and curves for most lines.",
"Não mexer nos valores que já escrevi": "Keep the values I already typed",
"Usar um ficheiro": "Use a file",
"Abre a página do registo já com a pergunta feita, carrega no botão de descarregar os resultados, escolhe JSON e abre aqui esse ficheiro.": "Open the register page with the query already filled in, press the button to download the results, choose JSON and open that file here.",
"Abrir o registo": "Open the register",
"Abrir ficheiro .json": "Open .json file",
"Dados: ERA, Register of Infrastructure. O raio é o da curva mais apertada de cada troço do registo, por isso os tempos calculados ficam do lado seguro.": "Data: ERA, Register of Infrastructure. The radius is that of the tightest curve in each register section, so calculated times are on the safe side.",
"Usar no projeto": "Use in the project",
"Procura primeiro.": "Search first.",
"Escolhe o que queres trazer.": "Choose what you want to bring in.",
"troço preenchido": "section filled in",
"troços preenchidos": "sections filled in",
"Nada mudou: os troços já tinham valores.": "Nothing changed: the sections already had values.",
"Agulhas de cada estação no Quadro e horas próprias durante as obras": "Switches of each station on the Board, and separate times during the works",
"Tutoriais guiados": "Guided tutorials",
"Ler os tutoriais": "Read the tutorials",
"Pela ordem do horário": "Timetable order",
"Quem vinha à frente continua à frente, mesmo atrasado.": "Whoever was ahead stays ahead, even if late.",
"Quem chega primeiro": "First come, first served",
"Passa quem estiver pronto primeiro.": "Whoever is ready first goes first.",
"Quem vem a horas": "On-time trains first",
"Um comboio a horas não espera por um atrasado.": "An on-time train does not wait for a late one.",
"Pela importância do serviço": "By service importance",
"Os serviços de cima passam à frente dos de baixo.": "Services higher up go ahead of those below.",
"Quem dá menos atraso": "Least delay",
"Quem passa primeiro": "Who goes first",
"Ordem dos serviços": "Service order",
"Ainda não há serviços: passam primeiro os comboios mais rápidos.": "There are no services yet: faster trains go first.",
"Quadro com a rede toda, e cada linha sempre do mesmo lado da estação": "The Board shows the whole network, and each line always stays on the same side of the station",
"Conflitos nas agulhas: avisa quando dois comboios se cruzam à entrada ou à saída": "Switch conflicts: a warning when two trains cross each other's path on arrival or departure",
"Soluções comparadas: o que cada uma causa a seguir e, em último caso, que comboio suprimir": "Compared solutions: what each one causes next and, as a last resort, which train to cancel",
"Regras para dizer quem passa primeiro quando há atrasos": "Rules to decide who goes first when trains are late",
"Folgas propostas a partir da pontualidade que queres": "Slack proposed from the punctuality you want",
"Tutoriais guiados, com a percentagem do que já fizeste, e vídeos": "Guided tutorials, with the percentage you have completed, and videos",
"Tempo nas agulhas": "Time on the switches",
"Quanto tempo um comboio ocupa as agulhas ao entrar ou ao sair de uma estação.": "How long a train occupies the switches when it enters or leaves a station.",
"Atraso crítico": "Critical delay",
"Acima disto, o Marcha também propõe suprimir o comboio.": "Above this, Marcha also suggests cancelling the train.",
"Dois comboios nas mesmas agulhas": "Two trains on the same switches",
"Abre as Verificações": "Open Checks",
"Este separador junta tudo o que não bate certo no horário.": "This tab gathers everything that does not add up in the timetable.",
"Muda uma hora": "Change a time",
"Carrega numa hora do Horário, escreve outra e carrega em Enter. As estações seguintes andam o mesmo.": "Click a time in the Timetable, type another and press Enter. The following stations move by the same amount.",
"Volta atrás": "Go back",
"Carrega na seta de anular, em cima, ou em Ctrl+Z. Tudo o que fazes se pode anular.": "Press the undo arrow at the top, or Ctrl+Z. Everything you do can be undone.",
"Muda pelo gráfico": "Change it on the graph",
"Arrasta um risco para o lado. O comboio inteiro passa para mais cedo ou mais tarde.": "Drag a line sideways. The whole train moves earlier or later.",
"Vê um comboio por dentro": "Look inside a train",
"Carrega num risco ou num número. O painel mostra as horas todas, os dias e o material.": "Click a line or a number. The panel shows all the times, the days and the rolling stock.",
"Escolhe um conflito": "Pick a conflict",
"Carrega no primeiro da lista. O Marcha experimenta várias saídas e vê o que cada uma causa a seguir.": "Click the first in the list. Marcha tries several ways out and sees what each one causes next.",
"Aplica uma solução": "Apply a solution",
"No painel, a melhor está em cima. Lê o que muda e carrega em Aplicar.": "In the panel, the best one is at the top. Read what changes and press Apply.",
"Resolve os que faltam": "Solve the rest",
"Repete para cada um, ou carrega em Propor solução para os resolver de uma vez.": "Repeat for each one, or press Propose a solution to solve them all at once.",
"Abre o horário de estação": "Open the station timetable",
"No menu Pré-visualizar, escolhe Horário de estação.": "In the Preview menu, choose Station timetable.",
"Escolhe a estação": "Pick the station",
"Na barra de cima, muda a estação do cartaz.": "In the top bar, change the poster's station.",
"Imprime ou guarda": "Print or save",
"O botão Imprimir abre a janela do sistema. Lá também podes guardar em PDF.": "The Print button opens the system window. You can also save a PDF there.",
"Escolhe a variante": "Pick the variant",
"Em cima do gráfico, troca «Situação normal» pela variante. O troço em obras aparece fechado.": "Above the graph, switch \"Normal situation\" to the variant. The section under works appears closed.",
"Com a via fechada, há comboios que deixam de caber. Estão aqui.": "With the track closed, some trains no longer fit. They are listed here.",
"Resolve só para as obras": "Solve it only for the works",
"Carrega em Propor solução. O que mudares aqui vale só nesta variante.": "Press Propose a solution. What you change here applies only to this variant.",
"Volta à situação normal": "Return to the normal situation",
"Escolhe outra vez «Situação normal». As horas de sempre continuam lá.": "Choose \"Normal situation\" again. The usual times are still there.",
"Atrasa um comboio": "Delay a train",
"Menu Editar, Simular um atraso. Escolhe o comboio e os minutos.": "Edit menu, Simulate a delay. Choose the train and the minutes.",
"Vê o que foi preciso decidir": "See what had to be decided",
"Carrega em + e abre Dependências, na parte Atraso: quem espera, por quem e quanto.": "Press + and open Dependencies, on the Delay part: who waits, for whom and how long.",
"Acaba a simulação": "End the simulation",
"Na faixa de cima, fecha a simulação. O horário não mudou.": "Close the simulation in the top strip. The timetable has not changed.",
"Abre o Quadro": "Open the Board",
"Carrega em + e escolhe Quadro. Vês a rede toda, via a via.": "Press + and choose Board. You see the whole network, track by track.",
"Aproxima-te": "Zoom in",
"Roda do rato, dois dedos ou os botões + e −. Arrasta o fundo para andar pela rede.": "Mouse wheel, two fingers or the + and − buttons. Drag the background to move around the network.",
"Carrega num comboio": "Click a train",
"As vias da próxima paragem mudam de cor: verde está livre, vermelho não dá.": "The tracks at the next stop change colour: green is free, red is not possible.",
"Manda-o para outra via": "Send it to another track",
"Escolhe uma via verde. O Marcha pergunta se é só nesse dia ou para sempre.": "Pick a green track. Marcha asks whether it is just for that day or for good.",
"Vê a rede toda": "See the whole network",
"No Quadro, escolhe Toda a rede e carrega no último botão, em baixo à direita. Cada linha sai sempre do mesmo lado da estação.": "On the Board, choose Whole network and press the last button at the bottom right. Each line always leaves from the same side of the station.",
"Abre o troço de um ramal": "Open a branch section",
"Carrega na linha entre Entroncamento do Lis e Moinho de Vento. O painel mostra as vias e de que lado sai.": "Click the line between Lis Junction and Windmill. The panel shows the tracks and which side it leaves from.",
"Muda o ramal de sítio": "Move the branch",
"Em «Onde sai», escolhe por cima ou por baixo, à esquerda ou à direita. Fica assim em todas as vistas.": "Under \"Where it leaves\", choose above or below, left or right. It stays that way in every view.",
"Põe a rede a andar": "Set the network running",
"Carrega no botão de tocar. Os comboios seguem os traços.": "Press the play button. The trains follow the lines.",
"Abre Santa Comba": "Open St Columba",
"No Quadro, carrega no nome da estação. O painel mostra as vias e as mudanças de linha.": "On the Board, click the station name. The panel shows the tracks and the crossovers.",
"Tira uma mudança de linha": "Remove a crossover",
"Em «Do lado de Ponte do Rio», escolhe —.": "Under \"On the River Bridge side\", choose —.",
"Vê o aviso": "See the warning",
"Abre as Verificações: há comboios que já não chegam à via onde param.": "Open Checks: some trains can no longer reach the track where they stop.",
"Volta a pô-la": "Put it back",
"Ctrl+Z, ou a seta de anular. O aviso desaparece.": "Ctrl+Z, or the undo arrow. The warning goes away.",
"Vê o choque no Quadro": "See the clash on the Board",
"Às 07:16, o 303 sai e o 853 entra em Nó do Vale. Os caminhos cruzam-se à direita da estação, e os dois estão a vermelho.": "At 07:16, 303 leaves and 853 enters Vale Knot. Their paths cross to the right of the station, and both are red.",
"Escolhe um dos cruzamentos": "Pick one of the crossings",
"São os que dizem «cruzam-se nas agulhas».": "They are the ones that say \"cross on the switches\".",
"Muda a via de todos os comboios do ramal": "Change the track of every branch train",
"O ramal sai por baixo, junto à via 5. Em Vias por serviço, na linha do ramal, passa o serviço Ramal para a via 5 em Nó do Vale, nos dois sentidos.": "The branch leaves below, next to track 5. In Tracks by service, on the branch line, move the Ramal service to track 5 at Vale Knot, in both directions.",
"Pede propostas": "Ask for proposals",
"Carrega em Propor solução e em Procurar. O Marcha compara até três propostas: o que muda, o que causa e se aguenta atrasos.": "Press Propose a solution, then Search. Marcha compares up to three proposals: what changes, what it causes and whether it withstands delays.",
"Usa uma delas": "Use one of them",
"Abre «O que muda», escolhe a que preferes e carrega em Usar esta.": "Open \"What changes\", choose the one you prefer and press Use this one.",
"Abre o conflito do 990": "Open the conflict of 990",
"O 990 sai às 10:00 e encontra o 859 na via única. Está nas Verificações.": "990 leaves at 10:00 and meets 859 on the single track. It is in Checks.",
"Compara as saídas": "Compare the ways out",
"Todas mudam um comboio mais de 15 minutos, o atraso crítico. Por isso o Marcha também propõe suprimir.": "They all move a train by more than 15 minutes, the critical delay. So Marcha also suggests cancelling.",
"Escolhe uma": "Choose one",
"Lê o que acontece depois de cada uma e carrega em Aplicar. Podes sempre anular.": "Read what happens after each one and press Apply. You can always undo.",
"Escolhe «Obras na ponte»": "Choose \"Works on the bridge\"",
"Em cima do Horário, troca a situação. O 701 passa a chegar mais tarde a Santa Comba.": "Above the Timetable, switch the situation. 701 now reaches St Columba later.",
"Carrega numa hora e escreve outra. Só muda nesta variante.": "Click a time and type another. It only changes in this variant.",
"Confirma a situação normal": "Check the normal situation",
"Volta a «Situação normal». As horas de sempre estão iguais.": "Go back to \"Normal situation\". The usual times are the same.",
"Abre Minutos nos nós": "Open Minutes at nodes",
"Carrega em + e escolhe Minutos nos nós.": "Press + and choose Minutes at nodes.",
"Vê quanto se espera": "See how long people wait",
"Carrega numa estação. O painel diz quantos minutos se espera ao mudar de comboio.": "Click a station. The panel says how many minutes people wait when changing trains.",
"Abre «Quem passa primeiro»": "Open \"Who goes first\"",
"Carrega em +, abre Dependências e escolhe a segunda parte.": "Press +, open Dependencies and choose the second part.",
"Escolhe outra regra": "Choose another rule",
"Por exemplo, pela importância do serviço: os de cima da lista passam à frente dos de baixo.": "For example, by service importance: those higher in the list go ahead of those below.",
"Mede a diferença": "Measure the difference",
"Na Pontualidade, carrega em Simular e vê quantos chegam a horas com esta regra.": "In Punctuality, press Simulate and see how many arrive on time with this rule.",
"Simula 200 dias": "Simulate 200 days",
"Carrega em Simular. Em cada dia, alguns comboios atrasam-se à sorte.": "Press Simulate. On each day, some trains are delayed at random.",
"Experimenta com mais folga": "Try with more slack",
"Troca «Recuperam» para 10 e simula outra vez. O resultado de antes fica ao lado.": "Change \"Recovery\" to 10 and simulate again. The previous result stays alongside.",
"Primeiro mede: na Pontualidade, carrega em Simular.": "Measure first: in Punctuality, press Simulate.",
"Pede folgas": "Ask for slack",
"Em Folgas, escreve quantos queres a horas e carrega em Propor folgas. Depois, Usar estas folgas.": "Under Slack, type how many you want on time and press Propose slack. Then, Use this slack.",
"Folgas da pontualidade": "Punctuality slack",
"Mede outra vez": "Measure again",
"Simula de novo e compara com o que tinhas antes.": "Simulate again and compare with what you had before.",
"A primeira linha e o primeiro serviço": "Your first line and first service",
"Acertar um horário": "Adjusting a timetable",
"Resolver um conflito": "Solving a conflict",
"Os três conflitos mais comuns": "The three most common conflicts",
"Uma rede com ramal": "A network with a branch",
"Um expresso que ultrapassa": "An express that overtakes",
"Horários diferentes ao fim de semana": "Different timetables at the weekend",
"Comboios que passam a meia-noite": "Trains that run past midnight",
"Montar o teu espaço de trabalho": "Setting up your workspace",
"Levar um projeto para o telemóvel": "Taking a project to your phone",
"Trazer uma rede do FPLedit ou do JTrainGraph": "Bringing a network from FPLedit or JTrainGraph",
"Do Excel à rede em dois minutos": "From Excel to a network in two minutes",
"Importar um horário publicado": "Importing a published timetable",
"Trazer uma rede do NIMBY Rails": "Bringing a network from NIMBY Rails",
"Um GTFS com verão e inverno": "A GTFS file with summer and winter",
"O mesmo projeto em casa e na rua": "The same project at home and on the move",
"Rampas e limites a sério": "Real gradients and limits",
"Dar uma via a cada serviço": "Giving each service a track",
"Desviar um comboio no Quadro": "Diverting a train on the Board",
"A rede toda no Quadro": "The whole network on the Board",
"Escolher as mudanças de linha": "Choosing the crossovers",
"Dezasseis conflitos de uma vez": "Sixteen conflicts at once",
"Quando nenhuma saída é boa": "When no way out is good",
"E se este comboio se atrasar?": "What if this train runs late?",
"Quantos chegam a horas?": "How many arrive on time?",
"Pôr folgas onde fazem falta": "Putting slack where it is needed",
"Feriados e exceções": "Holidays and exceptions",
"Uma via fechada para obras": "A track closed for works",
"Horas só durante as obras": "Times only during the works",
"A primeira rotação": "Your first roster",
"Uma semana com manutenção": "A week with maintenance",
"A noite das composições": "Where trainsets spend the night",
"Maquinista, revisor e bar": "Driver, conductor and catering",
"Os minutos de cada nó": "The minutes at each node",
"Cabe mais um comboio?": "Is there room for one more train?",
"Quanto demora a subir a serra": "How long it takes to climb the hills",
"Uma rede de metro em esquema": "A metro network as a diagram",
"Uma cor por tipo de comboio": "One colour per type of train",
"O cartaz de uma estação": "The poster of a station",
"O horário para o maquinista": "The timetable for the driver",
"Trazer e levar": "Bring in and take out",
"O Quadro e as vias": "The Board and the tracks",
"Conflitos, atrasos e obras": "Conflicts, delays and works",
"Material e pessoal": "Rolling stock and staff",
"Planear e imprimir": "Plan and print",
"Tutorial": "Tutorial",
"Fechar o tutorial": "Close the tutorial",
"Tutorial concluído": "Tutorial completed",
"Tutoriais concluídos": "Tutorials completed",
"Ver todos": "See all",
"Sem som: as explicações estão escritas no próprio vídeo.": "No sound: the explanations are written in the video itself.",
"Os vídeos estão no site, em Tutoriais.": "The videos are on the website, under Tutorials.",
"O tutorial abre um exemplo. O que tens aberto fica guardado em Projetos.": "The tutorial opens an example. What you have open stays saved in Projects.",
"O tutorial começa num projeto novo. O que tens aberto fica guardado em Projetos.": "The tutorial starts in a new project. What you have open stays saved in Projects.",
"Guiados": "Guided",
"Por fazer": "To do",
"Recomeçar tudo": "Start over",
"Recomeçar todos os tutoriais?": "Start all tutorials over?",
"A percentagem volta a zero. Os teus projetos não mudam.": "The percentage goes back to zero. Your projects do not change.",
"Recomeçar": "Start over",
"Concluído": "Completed",
"Para ler": "To read",
"Ler": "Read",
"Já fiz": "Done",
"Entroncamento com agulhas": "Junction with switch conflicts",
"Desenho do Quadro": "Board drawing",
"Folgas": "Slack",
"Propor folgas": "Propose slack",
"Escreve uma percentagem de 1 a 100.": "Type a percentage from 1 to 100.",
"A experimentar folgas…": "Trying slack…",
"Já lá chega: não é preciso juntar folgas.": "It is already there: no slack needed.",
"Não encontrei nenhuma folga que ajude sem causar conflitos ou estragar ligações.": "I found no slack that helps without causing conflicts or breaking connections.",
"Usar estas folgas": "Use this slack",
"Folgas no horário. Simula outra vez para confirmar.": "Slack added to the timetable. Simulate again to confirm.",
"Quero a horas (%)": "I want on time (%)",
"Toda a rede": "Whole network",
"Mudou, mas outra linha obriga-a a ficar deste lado.": "Changed, but another line forces it to stay on this side.",
"Lado da estação": "Side of the station",
"Por cima ou por baixo": "Above or below",
"Carrega num comboio para o desviar, ou numa estação ou num troço para mudar as vias. Arrasta o fundo para andar pela rede.": "Click a train to divert it, or a station or section to change the tracks. Drag the background to move around the network.",
"Não causa mais conflitos.": "Causes no further conflicts.",
"Perde-se uma ligação.": "One connection is lost.",
"Suprime um comboio.": "Cancels one train.",
"Aguenta os atrasos como agora.": "Withstands delays as it does now.",
"A experimentar soluções…": "Trying solutions…",
"a melhor no conjunto": "best overall",
"Causa 1 conflito novo, já resolvido aqui.": "Causes 1 new conflict, already solved here.",
"Causa 1 conflito novo, e um fica por resolver.": "Causes 1 new conflict, which stays unsolved.",
"Compara quanto espera um e quanto espera o outro.": "Compares how long each one would wait.",
"Vale quando há atrasos: ao simular um atraso, na Pontualidade e no Quadro. O horário não muda. Só se troca a ordem nas estações onde se pode ultrapassar ou cruzar.": "It applies when trains are late: when you simulate a delay, in Punctuality and on the Board. The timetable does not change. The order only changes at stations where trains can overtake or cross.",
"Comboios que se cruzam à entrada de uma estação e um que não cabe": "Trains crossing each other's path at a station, and one that does not fit",
"Sem conflitos novos, sem ligações nem rotações estragadas.": "No new conflicts, no broken connections or rosters.",
"Diz quantos queres a horas. O Marcha procura onde um minuto a mais ajuda mais, serviço a serviço, e mostra-te antes de mexer.": "Say how many you want on time. Marcha looks for where an extra minute helps most, service by service, and shows you before changing anything.",
"O Marcha experimentou cada saída e viu o que ela causa a seguir. A melhor está em cima.": "Marcha tried each way out and saw what it causes next. The best is at the top.",
"Não encontrei nenhuma saída. Muda a hora de um dos comboios ou o número de vias da estação.": "I found no way out. Change the time of one of the trains or the number of station tracks.",
"O Marcha procura até três propostas completas, vê o que cada uma causa e compara-as. Só mexe no horário quando escolheres uma.": "Marcha looks for up to three complete proposals, sees what each one causes and compares them. It only changes the timetable when you choose one.",
"Pode suprimir um comboio, em último caso": "May cancel a train, as a last resort",
"Só se a alternativa for mudar mais de (min)": "Only if the alternative is a change of more than (min)",
"Uma estação": "One station",
"1 comboio em circulação": "1 train running",
"0 comboios em circulação": "No trains running",
"Não consegui abrir o vídeo. Está também no site, em Tutoriais.": "Could not open the video. It is also on the website, under Tutorials.",
"Regular um dia…": "Run a day…",
"Comparar dois horários…": "Compare two timetables…",
"Extensões…": "Extensions…",
"Noutras estações ou a outras horas": "At other stations or times",
"Nestes sítios e a estas horas vale outra regra. Conta a primeira da lista que servir.": "Another rule applies at these places and times. The first match in the list counts.",
"Regra só num sítio": "Rule for one place only",
"Escolhe a estação.": "Choose the station.",
"Regra num sítio": "Rule for one place",
"Uma variante fecha vias, baixa velocidades, muda horas, percursos e dias, ou suprime comboios, sem copiar o projeto. Escolhe-a no topo do gráfico ou do horário: o que mudares nos comboios a partir daí vale só nela.": "A variant closes tracks, lowers speeds, changes times, routes and days, or cancels trains, without copying the project. Choose it at the top of the graph or the timetable: whatever you change in the trains from then on applies only there.",
"comboio por outro percurso": "train on another route",
"comboios por outro percurso": "trains on another route",
"com outros dias": "with other days",
"de autocarro": "by bus",
"Comboios nesse dia": "Trains that day",
"Autocarros": "Buses",
"Velocidade comercial (km/h)": "Commercial speed (km/h)",
"Em circulação ao mesmo tempo": "Running at the same time",
"Outros problemas nas Verificações": "Other problems in Checks",
"Chegam a horas num dia com atrasos": "Arrive on time on a day with delays",
"Atraso médio à chegada (min)": "Average delay on arrival (min)",
"Composições precisas": "Trainsets needed",
"Ligações com tempo": "Connections with enough time",
"Lugares-km": "Seat-km",
"Dois horários": "Two timetables",
"Este projeto, situação normal": "This project, normal situation",
"Escolher um ficheiro…": "Choose a file…",
"Primeiro": "First",
"Segundo": "Second",
"Escolhe o ficheiro outra vez.": "Choose the file again.",
"Compara dois horários": "Compare two timetables",
"Escolhe em cima dois horários diferentes: este projeto e uma variante, outro projeto deste aparelho, ou um ficheiro.": "Choose two different timetables above: this project and a variant, another project on this device, or a file.",
"Criar uma variante": "Create a variant",
"A medir os dois horários…": "Measuring both timetables…",
"Empatam nas medidas em que um pode ser melhor do que o outro.": "They tie on every measure where one can be better than the other.",
"Viagens: quantas e quanto demoram em média": "Journeys: how many, and how long they take on average",
"Entre": "Between",
"As percentagens a horas saem de 120 dias com os mesmos atrasos à sorte nos dois horários.": "The on-time percentages come from 120 days with the same random delays in both timetables.",
"Ver o que mudou, comboio a comboio": "See what changed, train by train",
"A lista compara com o projeto aberto.": "The list compares with the open project.",
"Medida": "Measure",
"Tabela exportada.": "Table exported.",
"Tempo de uma manobra": "Time for a shunting move",
"Levar uma composição de uma via para outra.": "Moving a trainset from one track to another.",
"Comboios sem rotação": "Trains without a roster",
"O material fica na via": "The stock stays on the track",
"Desaparecem 5 min depois": "They disappear 5 min later",
"No Quadro e na Ocupação: fica até outro comboio sem rotação sair dali, ou até a via fazer falta.": "On the Board and in Track occupancy: it stays until another train without a roster leaves from there, or until the track is needed.",
"Quanto tempo um comboio ocupa as agulhas ao entrar ou ao sair de uma estação. Na ficha de cada estação podes pôr outro.": "How long a train occupies the switches when entering or leaving a station. You can set another value in each station's details.",
"Itinerário reservado antes da chegada": "Route reserved before arrival",
"O caminho até à via fica preso desde aí. Os outros comboios esperam.": "The path to the platform is locked from then on. Other trains wait.",
"Desviar comboios das obras": "Divert trains around the works",
"O autocarro precisa de duas estações.": "The bus needs two stations.",
"Autocarro de substituição": "Replacement bus",
"Autocarro": "Bus",
"Não causa conflitos novos.": "Causes no new conflicts.",
"O caminho mais curto sem os troços fechados": "The shortest path avoiding the closed sections",
"Comboios desviados": "Diverted trains",
"serve as mesmas estações": "serves the same stations",
"Nenhum comboio tem outro caminho.": "No train has another path.",
"Sem outro caminho": "No other path",
"Passar para autocarro": "Turn into a bus",
"comboio passou a autocarro.": "train is now a bus.",
"comboios passaram a autocarro.": "trains are now buses.",
"Suprimir": "Cancel trains",
"Todas as estações": "All stations",
"Modelos para imprimir": "Print templates",
"Mais um aspeto para um documento.": "One more look for a document.",
"Biblioteca de material": "Rolling stock library",
"Séries e composições, com os dados que entram nas contas.": "Classes and trainsets, with the data used in the calculations.",
"Regras de pessoal": "Staff rules",
"Horas, pausas e descanso de cada função.": "Hours, breaks and rest for each role.",
"Aspeto do gráfico": "Graph look",
"Como se desenha o gráfico e as cores dos serviços.": "How the graph is drawn and the service colours.",
"Redes de partida": "Starter networks",
"Estações e vias já feitas, para começar um projeto.": "Ready-made stations and tracks, to start a project.",
"Este browser não deixa guardar. A extensão vale até fechares a página.": "This browser does not allow saving. The extension lasts until you close the page.",
"O ficheiro não é uma extensão do Marcha.": "The file is not a Marcha extension.",
"Extensão": "Extension",
"dizer de que documento é o modelo": "which document the template is for",
"o material": "the rolling stock",
"pelo menos uma função": "at least one role",
"a rede": "the network",
"Modelo de impressão": "Print template",
"Regras de pessoal no projeto.": "Staff rules added to the project.",
"Não há nenhuma extensão nesse ficheiro.": "There is no extension in that file.",
"grande demais": "too large",
"extensão guardada": "extension saved",
"extensões guardadas": "extensions saved",
"extensão guardada neste aparelho.": "extension saved on this device.",
"extensões guardadas neste aparelho.": "extensions saved on this device.",
"Extensões do Marcha.zip": "Marcha extensions.zip",
"Extensões": "Extensions",
"Pasta": "Folder",
"Exportar todas": "Export all",
"São ficheiros .marcha, só com dados: não correm nada no teu aparelho. As que importas ou crias ficam guardadas aqui e servem em todos os projetos.": "They are .marcha files with data only: they run nothing on your device. The ones you import or create are kept here and work in every project.",
"do Marcha": "from Marcha",
"Começar projeto": "Start project",
"Extensão exportada.": "Extension exported.",
"Sai deste aparelho. Os projetos onde já a usaste não mudam.": "It leaves this device. Projects where you already used it do not change.",
"Rede de um projeto": "Network from a project",
"Sem série": "No class",
"Escolhe as séries. As composições feitas só com elas vão também.": "Choose the classes. Trainsets made only of them go too.",
"Este projeto ainda não tem material.": "This project has no rolling stock yet.",
"Leva também a letra, o papel e as margens das Definições.": "It also takes the font, paper and margins from Settings.",
"Leva as opções do gráfico, as regras de aspeto e as cores dos serviços deste projeto.": "Takes this project's graph options, display rules and service colours.",
"Leva as estações, as linhas e as vias deste projeto. Os comboios e o material não vão.": "Takes this project's stations, lines and tracks. Trains and rolling stock stay out.",
"Parte de": "Based on",
"Criar uma extensão": "Create an extension",
"Autor (opcional)": "Author (optional)",
"Descrição (opcional)": "Description (optional)",
"Dá-lhe um nome.": "Give it a name.",
"Este projeto ainda não tem estações.": "This project has no stations yet.",
"Letras grandes": "Large print",
"Para ler de longe ou por quem vê mal.": "To read from a distance or with poor eyesight.",
"Cartaz clássico": "Classic poster",
"Letra com serifa e filetes duplos.": "Serif type and double rules.",
"Painel azul": "Blue panel",
"Fundo azul-escuro e letras claras.": "Dark blue background and light letters.",
"Poupar tinta": "Save ink",
"Linhas finas e letra pequena, para muitas colunas.": "Thin lines and small type, for many columns.",
"Tabela com faixas": "Striped table",
"Uma faixa a cada duas linhas.": "A stripe every other row.",
"Caderno do maquinista": "Driver's booklet",
"Fascículo em A5, para trazer no bolso.": "Working timetable in A5, to carry in a pocket.",
"Chegadas em grande": "Large arrivals",
"Para a sala de espera, deitado.": "For the waiting room, landscape.",
"Aviso amarelo": "Yellow notice",
"O aviso de obras em fundo amarelo.": "The works notice on a yellow background.",
"Automotora elétrica regional": "Regional electric multiple unit",
"Três caixas, 25 kV. Valores de exemplo.": "Three cars, 25 kV. Sample values.",
"Automotora diesel de via estreita": "Narrow-gauge diesel multiple unit",
"Duas caixas, para ramais. Valores de exemplo.": "Two cars, for branch lines. Sample values.",
"Locomotiva e seis carruagens": "Locomotive and six coaches",
"Comboio rebocado de longo curso. Valores de exemplo.": "Long-distance hauled train. Sample values.",
"Contentores": "Containers",
"Uma locomotiva e um grupo de vagões-plataforma. Valores de exemplo.": "A locomotive and a group of flat wagons. Sample values.",
"Metro de superfície": "Light rail",
"Cinco módulos, 750 V. Valores de exemplo.": "Five modules, 750 V. Sample values.",
"Valores europeus": "European values",
"Maquinista, revisor e bar, como num projeto novo.": "Driver, guard and catering, as in a new project.",
"Só maquinistas": "Drivers only",
"Para linhas de agente único.": "For driver-only lines.",
"Metro ligeiro": "Light metro",
"Turnos curtos, com trocas a meio da linha.": "Short shifts, with changes halfway along the line.",
"Comboio histórico": "Heritage train",
"Fogueiro, maquinista e guarda-freio, num só dia.": "Fireman, driver and brakeman, in a single day.",
"Condutor, Fiscal": "Driver, Inspector",
"Maquinista, Fogueiro, Guarda-freio": "Driver, Fireman, Brakeman",
"Condutor": "Driver",
"Fiscal": "Inspector",
"Fogueiro": "Fireman",
"Guarda-freio": "Brakeman",
"Clássico a preto": "Classic black",
"Traços pretos: rápidos grossos, os outros finos.": "Black lines: thick for fast trains, thin for the others.",
"Expresso": "Express",
"Rápido": "Fast",
"Cores para daltónicos": "Colour-blind safe colours",
"Oito cores que se distinguem com qualquer visão.": "Eight colours anyone can tell apart.",
"Papel milimétrico": "Graph paper",
"Linhas de 5 em 5 minutos e as vias das estações.": "Lines every 5 minutes and the station tracks.",
"Como em muitos gráficos da Europa Central.": "As in many Central European graphs.",
"Estações a espaços iguais e cores vivas.": "Evenly spaced stations and bright colours.",
"Linha de via única": "Single-track line",
"Oito estações, cruzamentos em cinco.": "Eight stations, passing loops at five.",
"Suburbana em via dupla": "Double-track suburban line",
"Doze paragens seguidas e um terminal com quatro vias.": "Twelve stops in a row and a four-track terminus.",
"Rede em anel": "Ring network",
"Duas maneiras de ir de um lado ao outro: boa para experimentar obras.": "Two ways to get across: good for trying out works.",
"Ramal de mercadorias": "Freight branch",
"Uma linha principal, um ramal e um terminal com muitas vias.": "A main line, a branch and a terminal with many tracks.",
"Tempo nas agulhas (s)": "Time on the switches (s)",
"Escreve os segundos.": "Enter the seconds.",
"outro percurso": "another route",
"outras horas": "other times",
"outros dias": "other days",
"autocarro em vez de comboio": "a bus instead of a train",
"dados próprios": "its own data",
"O que mudares no percurso, nas horas e nos dias vale só nesta variante. A situação normal fica como está.": "Whatever you change in the route, times and days applies only in this variant. The normal situation stays as it is.",
"Voltar ao normal": "Back to normal",
"Voltar a ser comboio": "Turn back into a train",
"Voltar a comboio": "Back to a train",
"Desviar todos": "Divert all",
"Sinais e caminhos reservados": "Signals and reserved routes",
"Regular um dia": "Run a day",
"Quando esperar não chega": "When waiting is not enough",
"Um desvio durante as obras": "A diversion during the works",
"Sair da via onde se chegou": "Leave from the track where you arrived",
"Arrumar o material no parque": "Stable the stock in the yard",
"Horário de bolso e outros impressos": "Pocket timetable and other prints",
"Dois horários lado a lado": "Two timetables side by side",
"Guardar uma série para outros projetos": "Save a class for other projects",
"Este passo precisa de um ficheiro que está no site, em Exemplos.": "This step needs a file that is on the website, under Examples.",
"Não encontrei o ficheiro de exemplo.": "Could not find the example file.",
"O 13101 e o 5116 encontram-se onde só há uma via. Está neste separador.": "13101 and 5116 meet where there is only one track. It is in this tab.",
"Vê as soluções": "See the solutions",
"Carrega no conflito. A melhor está em cima.": "Click the conflict. The best one is on top.",
"Aplica uma, ou resolve à mão": "Apply one, or solve it by hand",
"Carrega em Aplicar. Também podes abrir o gráfico e arrastar o 13101 para a esquerda.": "Click Apply. You can also open the graph and drag 13101 to the left.",
"Continua a partir do meio": "Continue from the middle",
"Na Rede, escolhe a estação do meio e carrega em Continuar daqui. Escreve uma ou duas estações do ramal.": "In Network, choose the middle station and click Continue from here. Type one or two stations for the branch.",
"Diz onde há via dupla": "Say where there is double track",
"Escolhe a linha principal na lista e muda «Vias em toda a linha» para via dupla.": "Choose the main line in the list and change \"Tracks on the whole line\" to double track.",
"Cria um comboio direto para o ramal": "Create a through train to the branch",
"Em Novo comboio, vai da primeira estação da linha principal até à última do ramal. O Marcha encontra o caminho.": "In New train, go from the first station of the main line to the last one on the branch. Marcha finds the path.",
"Vê o caminho todo num gráfico": "See the whole path in one graph",
"Na lista de percursos do gráfico, escolhe «Outro percurso…» com as mesmas duas pontas.": "In the graph's route list, choose \"Another route…\" with the same two ends.",
"Vê o problema": "See the problem",
"O 51 é um expresso e apanha o urbano 1013 entre Quinta Velha e Areal. Abre as Verificações.": "Train 51 is an express and catches up with suburban 1013 between Old Farm and Sandbank. Open Checks.",
"Escolhe quem espera": "Choose who waits",
"Carrega no conflito e aplica a primeira solução: o urbano espera e o expresso passa.": "Click the conflict and apply the first solution: the suburban waits and the express passes.",
"Confirma no gráfico": "Check it in the graph",
"Os dois traços cruzam-se agora em cima da linha de Quinta Velha, durante a paragem.": "The two lines now cross on top of the Old Farm line, during the stop.",
"Cria outro expresso": "Create another express",
"Em Novo comboio, põe 110 km/h e abre «Pára em todas as estações» para tirares os vistos.": "In New train, set 110 km/h and open \"Stops at every station\" to untick some.",
"Deixa estes só nos dias úteis": "Keep these on weekdays only",
"Em Comboios e dias, escolhe todos os comboios e tira o sábado e o domingo.": "In Trains and days, select all the trains and remove Saturday and Sunday.",
"Cria o horário de sábado": "Create the Saturday timetable",
"Novo comboio, só com sábado, a repetir de 2 em 2 horas e com outra cor. Começa no 501.": "New train, Saturday only, repeating every 2 hours and in another colour. Start at 501.",
"E o de domingo": "And the Sunday one",
"O mesmo, a cada 3 horas, a partir do 701.": "The same, every 3 hours, from 701.",
"Vê um dia de cada vez": "See one day at a time",
"Na barra do gráfico, carrega na letra de sábado. Em «Todos» vês os três horários por cima uns dos outros.": "In the graph's bar, click the letter for Saturday. With \"All\" you see the three timetables on top of each other.",
"Cria um comboio que passa a meia-noite": "Create a train that runs past midnight",
"Parte às 23:50. Não é preciso dizer que a chegada já é no dia seguinte.": "It leaves at 23:50. No need to say that it arrives the next day.",
"Vê a noite inteira": "See the whole night",
"No gráfico, arrasta o fundo para a esquerda. Depois das 23 vem o 0. O comboio de sexta chega no sábado, e continua a ser de sexta.": "In the graph, drag the background to the left. After 23 comes 0. Friday's train arrives on Saturday and still counts as Friday's.",
"Começa o dia mais tarde": "Start the day later",
"Em Definições, Horas, diz que o dia do horário começa às 3:00. O gráfico e o cartaz passam a acabar de madrugada.": "In Settings, Times, set the timetable day to start at 3:00. The graph and the poster now end in the small hours.",
"Põe o gráfico ao lado da rede": "Put the graph next to the network",
"Abre o Gráfico. Depois arrasta o separador Rede para a metade direita da janela, ou usa Ver, Dois painéis.": "Open the Graph. Then drag the Network tab to the right half of the window, or use View, Split into two panes.",
"Abre outro gráfico": "Open another graph",
"No +, escolhe Gráfico outra vez. Cada separador guarda o seu percurso.": "Under +, choose Graph again. Each tab keeps its own route.",
"Dá-lhe um nome": "Give it a name",
"Duplo clique no nome do separador. Por exemplo «Ramal norte».": "Double-click the tab's name. For example \"North branch\".",
"Ramal norte": "North branch",
"Escolhe os separadores de partida": "Choose the starting tabs",
"Em Definições, Separadores, dizes quais abrem num projeto novo.": "In Settings, Tabs, you say which ones open in a new project.",
"Este ficheiro veio do JTrainGraph": "This file came from JTrainGraph",
"Para abrires o teu: Ficheiro, Abrir, ou larga o .fpl na janela. Vê as estações na Rede.": "To open yours: File, Open, or drop the .fpl on the window. See the stations in Network.",
"Escolhe a linha e muda «Vias em toda a linha». Sem isto, todos os cruzamentos fora das estações contam como conflito.": "Choose the line and change \"Tracks on the whole line\". Without this, every meet outside stations counts as a conflict.",
"Guarda com outro nome": "Save it under another name",
"Em cima, muda o nome do projeto e carrega em Exportar. O ficheiro original fica como estava.": "At the top, change the project's name and click Export. The original file stays as it was.",
"Do Excel à rede": "From Excel to a network",
"Copia as células e cola": "Copy the cells and paste",
"No Excel, copia três colunas: nome, distância desde a anterior e vias. Aqui, clica no primeiro nome de estação e cola.": "In Excel, copy three columns: name, distance from the previous one and tracks. Here, click the first station name and paste.",
"Confirma as estações": "Check the stations",
"Vê se os quilómetros estão certos. Se colaste PK em vez de distâncias, havia um visto para isso.": "See if the kilometres are right. If you pasted line kilometres instead of distances, there was a tick box for that.",
"Faz o mesmo com os comboios": "Do the same with the trains",
"Cria um serviço. Depois, em Comboios e dias, podes colar uma coluna inteira de números, notas ou cargas.": "Create a service. Then, in Trains and days, you can paste a whole column of numbers, notes or loads.",
"Horário publicado": "Published timetable",
"Traz o ficheiro": "Bring in the file",
"Ficheiro, Horário de CSV ou Excel. Se não tiveres nenhum, «Faz por mim» usa o horario.csv dos exemplos.": "File, Timetable from CSV or Excel. If you have none, \"Do it for me\" uses horario.csv from the examples.",
"Vê o que entrou": "See what came in",
"Quatro estações e sete comboios, com o exemplo. As horas estão no Horário.": "Four stations and seven trains, with the example. The times are in the Timetable.",
"Acaba à mão": "Finish by hand",
"Um CSV não diz quantas vias há. Dá vias às estações antes de confiares nos conflitos.": "A CSV does not say how many tracks there are. Give the stations tracks before you trust the conflicts.",
"Do NIMBY Rails": "From NIMBY Rails",
"Abre o ficheiro do jogo": "Open the game's file",
"No jogo: Company and Accounting, Info, Export Timetables. Aqui: Ficheiro, NIMBY Rails. «Faz por mim» abre uma rede inventada.": "In the game: Company and Accounting, Info, Export Timetables. Here: File, NIMBY Rails. \"Do it for me\" opens a made-up network.",
"Confirma as vias": "Check the tracks",
"Escolhe Ribeira Alta. Em «Troço até Cruzeiro» diz via única, se no teu jogo for assim. Onde houver quatro vias, põe quatro.": "Choose Upper Brook. In \"Section to Crossways\" set single track, if that is how it is in your game. Where there are four tracks, set four.",
"Vê o que choca": "See what clashes",
"No jogo, os comboios esperavam num sinal. Aqui vês o conflito antes de acontecer.": "In the game, the trains waited at a signal. Here you see the conflict before it happens.",
"GTFS de verão e inverno": "Summer and winter GTFS",
"Abre o GTFS": "Open the GTFS",
"Ficheiro, GTFS. Escolhe as linhas e carrega em Importar. «Faz por mim» usa o exemplo com verão e inverno.": "File, GTFS. Choose the lines and click Import. \"Do it for me\" uses the example with summer and winter.",
"Vê um dia de inverno": "See a winter day",
"No gráfico, carrega no ícone do calendário e escolhe 4 de janeiro de 2027.": "In the graph, click the calendar icon and choose 4 January 2027.",
"E um domingo de verão": "And a summer Sunday",
"Escolhe 11 de julho de 2027. Andam mais comboios: entram os da praia.": "Choose 11 July 2027. More trains run: the beach ones join in.",
"Rampas a sério": "Real gradients",
"Escreve três estações reais": "Type three real stations",
"Aveiro, Cacia a 6 km e Canelas a 4,7 km. Os nomes têm de ser os verdadeiros.": "Aveiro, Cacia at 6 km and Canelas at 4.7 km. The names must be the real ones.",
"Pergunta ao registo europeu": "Ask the European register",
"Precisas de internet. Ficheiro, Rampas, curvas e velocidades. País: Portugal. Carrega em Procurar e em Usar no projeto.": "You need internet. File, Gradients, curves and speeds. Country: Portugal. Click Search, then Use in the project.",
"Vê a diferença": "See the difference",
"Cria um comboio e abre o Perfil de velocidade. A curva azul mostra a que velocidade consegue ir.": "Create a train and open the Speed profile. The blue curve shows how fast it can go.",
"Vê as vias de Central": "See the tracks at Central",
"Na Rede, escolhe Central. A 1 e a 2 são de ida, a 3 e a 4 de volta. A 6 não tem saída.": "In Network, choose Central. Tracks 1 and 2 are outbound, 3 and 4 inbound. Track 6 is a dead end.",
"Muda a 5": "Change track 5",
"Carrega na 5. Escolhe um sentido, e dá-lhe comprimento e plataforma.": "Click track 5. Choose a direction, and give it a length and a platform.",
"Diz onde pára cada serviço": "Say where each service stops",
"No +, abre Vias por serviço. Para Sul, o Intercidades pára na 1 e o Regional na 2.": "Under +, open Tracks by service. Towards South, the Intercity stops on 1 and the Regional on 2.",
"Experimenta uma troca": "Try a swap",
"Põe o Regional também na 1. Se dois comboios lá estiverem ao mesmo tempo, as Verificações avisam.": "Put the Regional on 1 too. If two trains are there at the same time, Checks warns you.",
"Vê os sinais no Quadro": "See the signals on the Board",
"Cada ponto é um sinal: vermelho manda esperar. Quando um comboio vai entrar ou sair, o seu fica verde e o caminho nas agulhas também.": "Each dot is a signal: red means wait. When a train is about to enter or leave, its signal turns green and so does its path over the switches.",
"Dá mais tempo a uma estação": "Give one station more time",
"Na ficha de Nó do Vale, escreve 90 em «Tempo nas agulhas». As outras continuam com o do projeto.": "In the details of Vale Knot, type 90 in \"Time on the switches\". The others keep the project's value.",
"Reserva o caminho mais cedo": "Reserve the path earlier",
"Em Definições, Verificações, põe 30 segundos em «Itinerário reservado antes da chegada». Desde aí, mais ninguém o pode usar.": "In Settings, Checks, set 30 seconds in \"Route reserved before arrival\". From then on, no one else can use it.",
"Vê o que passou a chocar": "See what clashes now",
"Com caminhos presos durante mais tempo, há mais comboios que se atravessam.": "With paths locked for longer, more trains get in each other's way.",
"Vê as ligações": "See the connections",
"Abre Dependências. O Regional da serra espera até 15 minutos pelo Intercidades; o da praia só até 5.": "Open Dependencies. The Ridge regional waits up to 15 minutes for the Intercity; the Beach one only up to 5.",
"Atrasa o 525 em 20 minutos": "Delay 525 by 20 minutes",
"Carrega em Simular um atraso, escolhe o 525 e 20 minutos.": "Click Simulate a delay, choose 525 and 20 minutes.",
"Vê quem espera e quem perde": "See who waits and who misses out",
"O 5403 espera. O 5605 já não: quem ia para a praia tem de esperar pelo seguinte.": "5403 waits. 5605 does not: anyone going to the beach has to wait for the next one.",
"Dá mais espera a uma ligação": "Let one connection wait longer",
"Em Ligações, abre a do Regional da praia e aumenta «Num atraso, espera até».": "In Connections, open the one for the Beach regional and raise \"In a delay, wait up to\".",
"Começa o dia": "Start the day",
"Menu Editar, Regular um dia. Diz quantos comboios se atrasam e carrega em Começar.": "Edit menu, Run a day. Say how many trains run late and click Start.",
"Toma uma decisão": "Make a decision",
"O relógio para quando há uma escolha: quem segue, quem espera ou que via. «Ir para a próxima escolha» poupa tempo. A dica diz quanto custa cada uma.": "The clock stops when there is a choice: who goes, who waits or which track. \"Go to the next choice\" saves time. The hint tells you what each one costs.",
"Chega ao fim do dia": "Get to the end of the day",
"Continua até acabar. No fim, uma tabela compara-te com o Marcha e com quem nunca troca a ordem.": "Carry on until it ends. Then a table compares you with Marcha and with never changing the order.",
"Acaba": "Finish",
"Carrega em Terminar. O horário ficou como estava.": "Click Finish. The timetable stays as it was.",
"Vê as saídas": "See the ways out",
"Escolhe o conflito do 90101. Além de esperar, o Marcha propõe outro dia: ao sábado a linha está livre.": "Choose the conflict of 90101. Besides waiting, Marcha suggests another day: on Saturdays the line is free.",
"Passa o comboio para outro dia": "Move the train to another day",
"Nas soluções, procura «passa a andar sábados» e carrega em Aplicar.": "In the solutions, look for \"now runs on Saturdays\" and click Apply.",
"Vê os vagões": "See the wagons",
"Em Composições, a Cimento 4001 é uma locomotiva e um grupo de seis vagões. O comprimento e a massa somam tudo.": "In Trainsets, Cement 4001 is a locomotive and a group of six wagons. Length and mass add everything up.",
"Escolhe «Obras na Encosta»": "Choose \"Works at Slopes\"",
"Em cima do gráfico, troca a situação. O troço entre Lameira e Encosta fica fechado.": "Above the graph, change the situation. The section between Meadows and Slopes closes.",
"Vê um desvio": "See a diversion",
"Abre o 201 e, em Mais, Mudar o percurso. O Marcha propõe o caminho por Pedreira e diz o que deixa de servir.": "Open 201 and, under More, Change the route. Marcha suggests the path via Quarry and says what it no longer serves.",
"Desvia os outros": "Divert the others",
"Nas Verificações, abre um «troço fechado» e carrega em Desviar todos.": "In Checks, open a \"closed section\" and click Divert all.",
"Resolve os cruzamentos novos": "Solve the new meets",
"O caminho por Pedreira é de via única. Carrega em Propor solução.": "The path via Quarry is single track. Click Propose a solution.",
"Imprime o aviso": "Print the notice",
"Pré-visualizar, Aviso de obras: uma folha por estação, com o que muda em cada comboio.": "Preview, Works notice: one sheet per station, with what changes for each train.",
"Acrescenta um feriado municipal": "Add a local holiday",
"Editar, Calendário e feriados. Carrega em Outro dia, escreve a data e o nome, «como domingo».": "Edit, Calendar and holidays. Click Another day, type the date and the name, \"like Sunday\".",
"Feriado municipal": "Local holiday",
"Vê esse dia": "See that day",
"No gráfico, carrega no ícone do calendário e escolhe 12 de maio de 2027. Os comboios que só andam nos dias úteis desaparecem.": "In the graph, click the calendar icon and choose 12 May 2027. Trains that only run on weekdays disappear.",
"Tira um comboio só num dia": "Take one train out on a single day",
"Na ficha do 44, «Datas e exceções» já diz que não circula na véspera de Natal. Junta outra data.": "In the details of 44, \"Dates and exceptions\" already says it does not run on Christmas Eve. Add another date.",
"Cria a automotora": "Create the multiple unit",
"No +, abre Automotoras e carrega em Nova automotora. Série 0450, número 0451, 38,6 m, 100 km/h. Deixa o visto na composição.": "Under +, open Multiple units and click New multiple unit. Class 0450, number 0451, 38.6 m, 100 km/h. Leave the trainset box ticked.",
"Deixa o Marcha propor": "Let Marcha suggest",
"Abre Rotações e carrega em Fazer sozinho. Uma composição chega para os comboios todos.": "Open Rosters and click Do it for me. One trainset is enough for all the trains.",
"Escolhe quem a faz": "Choose who works it",
"Na lista «Sem composição» da rotação, escolhe a automotora.": "In the roster's \"No trainset\" list, choose the multiple unit.",
"Vê o horário da composição": "See the trainset's timetable",
"Todos os comboios dela, com as esperas.": "All its trains, with the waits.",
"Vê a semana": "See the week",
"Abre Semana do material. A 0452 tem a oficina ao sábado e está parada ao domingo.": "Open Rolling stock week. 0452 is in the workshop on Saturday and idle on Sunday.",
"Acrescenta uma manutenção": "Add maintenance",
"Em Rotações, à quarta, abre o menu ⋯ da Rotação B e escolhe «Marcha em vazio, manutenção ou reserva». Manutenção, das 21:30 às 23:00.": "In Rosters, on Wednesday, open the ⋯ menu of Roster B and choose \"Empty run, maintenance or standby\". Maintenance, from 21:30 to 23:00.",
"Confirma": "Check it",
"Se a pusesses em cima de comboios, as Verificações diziam que há duas coisas ao mesmo tempo.": "If you put it on top of trains, Checks would say two things happen at the same time.",
"Imprime": "Print",
"No separador da semana, Imprimir abre o horário das composições em folhas.": "In the week tab, Print opens the trainset timetables as sheets.",
"Vê quem dorme onde": "See who sleeps where",
"Abre o Parque e escolhe Ponte Velha. A UDD 451 e a 452 dormem as duas na via 1.": "Open the Yard and choose Oldbridge. UDD 451 and 452 both sleep on track 1.",
"Abre a escala": "Open the roster",
"No +, Escala das composições: que volta faz cada uma em cada dia. Troca-as à vontade.": "Under +, Trainset schedule: which roster each one works on each day. Swap them as you like.",
"A UDD 453 acaba numa estação e no dia seguinte começa noutra. O aviso está aqui.": "UDD 453 ends at one station and starts at another the next day. The warning is here.",
"Usa a marcha de serviço": "Use the empty run",
"Carrega no aviso e em Ver propostas. O Marcha propõe uma marcha sem passageiros à noite, sem conflitos.": "Click the warning and then See proposals. Marcha suggests a run without passengers at night, with no conflicts.",
"Já está resolvido.": "It is already solved.",
"Abre o Parque": "Open the Yard",
"No +, escolhe Parque. Cada faixa é uma via durante 24 horas, e cada barra é material parado.": "Under +, choose Yard. Each strip is a track over 24 hours, and each bar is standing stock.",
"Arrasta uma barra para o parque": "Drag a bar to the yard",
"Leva uma das barras da via 1 para a P1. O Marcha cria a manobra de ida e a de volta.": "Take one of the bars from track 1 to P1. Marcha creates the shunt there and back.",
"Arruma o resto": "Stable the rest",
"Carrega em Arrumar. Só vai para o parque o que cabe, tem tempo e não fica preso.": "Click Stable. Only what fits, has time and does not get blocked in goes to the yard.",
"Imprime a folha do parque": "Print the yard sheet",
"Quem dorme em que via, por que ordem entrou e a que horas sai.": "Who sleeps on which track, in what order they went in and when they leave.",
"O 103 está marcado para sair da via 3, mas a composição dormiu na via 2. É um erro até se resolver.": "103 is set to leave from track 3, but the trainset slept on track 2. It is an error until solved.",
"Resolve": "Solve it",
"Criar manobra muda a composição de via antes da partida. «Sair da via 2» muda a marcação do 103.": "Create a shunt moves the trainset to another track before departure. \"Leave from track 2\" changes what is set for 103.",
"Vê onde ficam os vagões": "See where the wagons are",
"A locomotiva e os contentores estão na via D, um depósito sem fundo: cabe sempre mais um, e lá dentro não se veem.": "The locomotive and the container wagons are on track D, a bottomless depot: there is always room for one more, and you cannot see them inside.",
"Abre os turnos": "Open the shifts",
"No +, Turnos de tripulação.": "Under +, Crew shifts.",
"Faz sozinho": "Do it for me",
"O Marcha reparte os comboios por turnos que cumprem as regras do maquinista.": "Marcha splits the trains into shifts that meet the driver's rules.",
"Ajusta": "Adjust",
"Carrega no × para tirar um comboio de um turno, ou arrasta-o para outro. Se passares das horas, aparece um aviso.": "Click × to take a train out of a shift, or drag it to another. If you go over the hours, a warning appears.",
"Vê os maquinistas": "See the drivers",
"Abre Turnos de tripulação. Nenhum comboio está sem maquinista.": "Open Crew shifts. No train is without a driver.",
"Passa para o bar": "Switch to catering",
"Em cima, carrega em Bar. Só contam os comboios Intercidades.": "At the top, click Catering. Only the Intercity trains count.",
"Muda uma regra": "Change a rule",
"Volta a Maquinista e abre Regras. Troca «Turno até» de 10 para 8 horas. Os turnos compridos ficam assinalados.": "Go back to Driver and open Rules. Change \"Shift up to\" from 10 to 8 hours. The long shifts get marked.",
"Deixa o Marcha refazer": "Let Marcha redo it",
"Fazer sozinho cria turnos dentro da regra nova. São precisos mais, porque cada um é mais curto.": "Do it for me creates shifts within the new rule. More are needed, because each one is shorter.",
"Vê os números": "See the numbers",
"Abre Números da oferta. A secção mais cheia é Quinta do Sol – Vila Franca do Rio: 79% na ponta. O limite para uma suburbana é 85%.": "Open Service figures. The fullest section is Sunny Farm – Freetown River: 79% in the peak. The limit for a suburban line is 85%.",
"Dá uma segunda via a Serradinha": "Give Little Ridge a second track",
"Escolhe Serradinha e carrega em + nas vias. Os comboios já se podem cruzar lá.": "Choose Little Ridge and click + under tracks. Trains can now pass there.",
"A secção partiu-se em duas, e agora a mais cheia é Moinhos – Quinta do Sol. Já sabes onde seria a obra seguinte.": "The section split in two, and now the fullest is Millstone – Sunny Farm. You know where the next works would be.",
"Abre o perfil do 751": "Open the profile of 751",
"No +, Perfil de velocidade, e escolhe o 751. É uma locomotiva com três carruagens.": "Under +, Speed profile, and choose 751. It is a locomotive with three coaches.",
"Lê o desenho": "Read the drawing",
"Vermelho é o limite da linha, azul a velocidade a que consegue ir. Na rampa entre Lapa e Miradouro falta-lhe força.": "Red is the line limit, blue the speed it can reach. On the gradient between Cavern and Viewpoint it lacks power.",
"Usa os tempos": "Use the times",
"Carrega em Usar no comboio. As horas passam a ser as calculadas, com a folga que está em cima.": "Click Use on the train. The times become the calculated ones, with the margin set at the top.",
"Muda para Esquema": "Switch to Diagram",
"Em cima da Rede, carrega em Esquema. O desenho faz-se sozinho.": "Above the Network, click Diagram. The drawing makes itself.",
"Junta uma linha": "Add a line",
"Escolhe uma estação, Continuar daqui, e acaba a lista com o nome de outra que já exista. As duas linhas ficam ligadas.": "Choose a station, Continue from here, and end the list with the name of one that already exists. The two lines join up.",
"Imprime o mapa": "Print the map",
"Pré-visualizar, Mapa de linhas: um traço por serviço, com legenda, em A3.": "Preview, Line map: one line per service, with a legend, in A3.",
"Abre as regras": "Open the rules",
"No +, Regras de apresentação. Cada regra diz quantos comboios a cumprem.": "Under +, Display rules. Each rule says how many trains match it.",
"Junta uma regra": "Add a rule",
"Outra regra: se o número acaba em 1, espessura 4.": "Another rule: if the number ends in 1, thickness 4.",
"Vê no gráfico": "See it in the graph",
"As cores e as espessuras mudam logo, também nos documentos.": "Colours and thicknesses change at once, in the documents too.",
"Abre o fascículo do 701": "Open the working timetable of 701",
"Pré-visualizar, Fascículo-horário, e escolhe o 701.": "Preview, Working timetable, and choose 701.",
"Junta uma marca": "Add a mark",
"Na ficha do 701, abre o menu ⋯ de uma paragem e escreve um aviso. Aparece em Observações.": "In the details of 701, open the ⋯ menu of a stop and type a note. It shows under Remarks.",
"Imprime todos": "Print them all",
"Em vez do 701, escolhe «Todos os comboios»: sai uma folha por comboio.": "Instead of 701, choose \"All trains\": you get one sheet per train.",
"Abre o horário de bolso": "Open the pocket timetable",
"Pré-visualizar, Horário de bolso. Imprime e dobra pelos tracejados.": "Preview, Pocket timetable. Print it and fold along the dashes.",
"Troca de modelo": "Change the template",
"No Modelo, passa para o folheto de uma dobra.": "Under Template, switch to the single-fold leaflet.",
"Vê os outros": "See the others",
"No primeiro campo há mais: chegadas, aviso de obras, mapa de linhas, folha do parque e folha da composição.": "The first field has more: arrivals, works notice, line map, yard sheet and trainset sheet.",
"Abre Dois horários": "Open Two timetables",
"Ficheiro, Comparar dois horários. Escolhe a situação normal e «Obras, já resolvidas».": "File, Compare two timetables. Choose the normal situation and \"Works, already solved\".",
"Lê a tabela": "Read the table",
"A verde está o melhor em cada medida: pontualidade, conflitos, velocidade e composições.": "Green marks the best on each measure: punctuality, conflicts, speed and trainsets.",
"Compara com outro dia": "Compare another day",
"Troca o dia em cima. Também podes escolher outro projeto ou um ficheiro.": "Change the day at the top. You can also choose another project or a file.",
"Abre as Extensões": "Open Extensions",
"No +, Extensões. São ficheiros só com dados, em pastas: modelos para imprimir, material, pessoal, aspeto e redes.": "Under +, Extensions. They are data-only files, in folders: print templates, rolling stock, staff, looks and networks.",
"Guarda uma série tua": "Save a class of your own",
"Criar, Biblioteca de material. Escolhe a série, dá-lhe um nome e carrega em Criar. Fica para todos os projetos.": "Create, Rolling stock library. Choose the class, give it a name and click Create. It is there for every project.",
"Usa um modelo": "Use a template",
"Em Modelos para imprimir, carrega em Ver no «Cartaz clássico».": "In Print templates, click View on \"Classic poster\".",
"Chegadas a uma estação": "Station arrivals",
"Por ordem de chegada": "In order of arrival",
"Nenhum comboio chega aqui.": "No train arrives here.",
"Horário de bolso": "Pocket timetable",
"Folheto de três dobras": "Three-panel leaflet",
"Folheto de uma dobra": "Single-fold leaflet",
"Aviso de obras": "Works notice",
"Uma folha por estação": "One sheet per station",
"Tudo numa lista": "Everything in one list",
"O projeto não tem nenhuma variante. Cria-a em Editar, Variantes e obras.": "The project has no variant. Create one under Edit, Variants and works.",
"Hora normal": "Usual time",
"É feito de autocarro.": "Runs as a bus.",
"Todas as mudanças": "All the changes",
"Nenhum comboio muda.": "No train changes.",
"Nesta estação está tudo na mesma.": "Nothing changes at this station.",
"Mapa de linhas": "Line map",
"Um traço por serviço": "One line per service",
"Um traço por linha": "One line per route",
"Folha do parque": "Yard sheet",
"Quem dorme e a que horas sai": "Who sleeps there and when it leaves",
"O dia todo, via a via": "The whole day, track by track",
"Não fica material parado em nenhuma estação.": "No stock is left standing at any station.",
"véspera": "night before",
"fica": "stays",
"Ordem": "Order",
"Metros": "Metres",
"Chegou com": "Came with",
"Chega com": "Comes with",
"Sai com": "Leaves with",
"Sai às": "Leaves at",
"Para o": "For",
"A ordem 1 é a primeira que entrou na via: a mais longe da entrada.": "Order 1 is the first one that went in: the farthest from the entrance.",
"Ninguém dorme aqui.": "No one sleeps here.",
"Folha da composição": "Trainset sheet",
"Uma por composição": "One per trainset",
"Todas numa tabela": "All in one table",
"O projeto ainda não tem composições.": "The project has no trainsets yet.",
"Parada": "Idle",
"Inversão": "Turnround",
"Quando não anda, fica em": "When idle, it stays at",
"A semana": "The week",
"O que faz": "What it does",
"Dorme em": "Sleeps at",
"Veículo": "Vehicle",
"Quantos": "How many",
"A estação onde o veículo fica quando não anda.": "The station where the vehicle stays when it is not running.",
"A via dessa estação onde ele fica.": "The track at that station where it stays.",
"Para tratar vários vagões iguais como um só grupo, por exemplo 6. O comprimento e a massa são os de cada um.": "To treat several identical wagons as one group, for example 6. Length and mass are those of each one.",
"Via da base": "Home track",
"Fica em": "Stays at",
"Onde fica quando não anda": "Where it stays when idle",
"Na via": "On track",
"Da via (numa manobra)": "From track (for a shunt)",
"A estação": "The station",
"Criar manobra": "Create a shunt",
"Manobra criada.": "Shunt created.",
"Dar-lhes lugar": "Give them a place",
"Ver no Parque": "See in the Yard",
"Parque e manobras": "Yard and shunting",
"Vias de parque, oficina e depósito, e uma composição que sai de outra via": "Yard, workshop and depot tracks, and a trainset that leaves from another track",
"Obras com desvio": "Works with a diversion",
"Um troço fechado, outro caminho e autocarros, por fazer e já resolvido": "A closed section, another path and buses, both unsolved and solved",
"Mercadorias e vagões": "Freight and wagons",
"Locomotiva com um grupo de vagões, e um comboio que cabe melhor noutro dia": "A locomotive with a group of wagons, and a train that fits better on another day",
"Parque": "Yard",
"Depósito sem fundo": "Bottomless depot",
"Os comboios que passam não a usam. Serve para guardar material.": "Passing trains do not use it. It is for stabling stock.",
"Para guardar material que está em manutenção.": "For stock under maintenance.",
"Cabe sempre mais um. O material que lá entra deixa de se ver até voltar a sair.": "There is always room for one more. Stock that goes in disappears from view until it comes out again.",
"Via de saída": "Departure track",
"Lugar do material": "Place of the stock",
"Mudar manobra": "Change shunt",
"Manobra": "Shunt",
"Arrumar no parque": "Stable in the yard",
"Dar lugar ao material": "Give the stock a place",
"Via de parque": "Yard track",
"Arrumar": "Stable",
"Imprimir a folha do parque": "Print the yard sheet",
"Dá vias à estação e diz quais servem para guardar material.": "Give the station tracks and say which ones are for stabling stock.",
"Sem via": "No track",
"Cada barra é material parado. Os traços finos são os comboios que passam.": "Each bar is standing stock. The thin lines are passing trains.",
"Cada barra é material parado. Arrasta-a para outra via para criar uma manobra, ou carrega nela. Os traços finos são os comboios que passam.": "Each bar is standing stock. Drag it to another track to create a shunt, or click it. The thin lines are passing trains.",
"em manutenção": "under maintenance",
"de reserva": "on standby",
"parada o dia todo": "idle all day",
"de véspera": "overnight",
"de véspera – fica": "overnight – stays",
"Fazer uma manobra": "Make a shunt",
"Passar": "Move",
"Por escolher": "Not chosen",
"Mudar": "Change",
"Os comboios que passam não usam estas vias. Servem para guardar material.": "Passing trains do not use these tracks. They are for stabling stock.",
"Para quê": "What for",
"Para que serve": "What it is for",
"Via criada.": "Track created.",
"Cria manobras para as vias de parque e de volta. Só mexe no que cabe e tem tempo; o resto fica onde está.": "Creates shunts to the yard tracks and back. It only touches what fits and has time; the rest stays put.",
"Quando fica parado pelo menos (min)": "When it stands for at least (min)",
"estada arrumada.": "stay stabled.",
"estadas arrumadas.": "stays stabled.",
"Não havia nada para arrumar.": "There was nothing to stable.",
"Onde fica o material parado": "Where idle stock stays",
"Vale para as composições e os veículos que ainda não têm lugar. Depois podes mudar um a um no separador Parque ou nas listas.": "Applies to trainsets and vehicles that have no place yet. You can then change them one by one in the Yard tab or in the lists.",
"Via (opcional)": "Track (optional)",
"lugar dado.": "place given.",
"lugares dados.": "places given.",
"Escreve de 1 a 30 minutos.": "Enter 1 to 30 minutes.",
"No máximo em cada sítio (min)": "At most at each place (min)",
"Regular o dia": "Run the day",
"Está livre.": "It is free.",
"Quem segue primeiro?": "Who goes first?",
"Nesse dia não há comboios.": "There are no trains that day.",
"Com estes números nenhum comboio se atrasa. Aumenta a percentagem.": "With these numbers no train runs late. Raise the percentage.",
"O dia acabou": "The day is over",
"Fizeste melhor do que o Marcha.": "You did better than Marcha.",
"Fizeste tão bem como o Marcha.": "You did as well as Marcha.",
"Tu": "You",
"Pela ordem": "In order",
"Atraso à chegada": "Delay on arrival",
"Ligações perdidas": "Missed connections",
"decisão": "decision",
"decisões": "decisions",
"Repetir os mesmos atrasos": "Repeat the same delays",
"Outros atrasos": "Other delays",
"Terminar": "Finish",
"O que aconteceu": "What happened",
"Dica": "Hint",
"A regular o dia": "Running the day",
"O relógio para quando houver uma escolha.": "The clock stops when there is a choice to make.",
"Ir para a próxima escolha": "Go to the next choice",
"O relógio anda no Quadro e alguns comboios atrasam-se à sorte. Quando for preciso escolher quem segue, quem espera ou para que via vai, o Marcha para e pergunta. No fim compara contigo. O horário não muda.": "The clock runs on the Board and some trains run late at random. When someone has to choose who goes, who waits or which track to use, Marcha stops and asks. At the end it compares itself with you. The timetable does not change.",
"Escreve uma percentagem de 1 a 100 e um atraso de 0,5 a 60 minutos.": "Enter a percentage from 1 to 100 and a delay from 0.5 to 60 minutes.",
"Pode ir por outro percurso, mudar de dia ou passar a autocarro": "May take another route, change day or become a bus",
"O material está sempre em algum lado: sai da via onde chegou, faz manobras e dorme no parque": "Rolling stock is always somewhere: it leaves from the track where it arrived, shunts and sleeps in the yard",
"Outro percurso, outros dias e autocarros só numa variante": "Another route, other days and buses in one variant only",
"Regular um dia: o relógio anda, o Marcha pergunta e no fim compara": "Run a day: the clock runs, Marcha asks and compares at the end",
"Extensões em ficheiros .marcha: modelos, material, pessoal, aspeto e redes": "Extensions as .marcha files: templates, rolling stock, staff, looks and networks",
"Seis impressos novos: chegadas, bolso, obras, mapa, parque e composição": "Six new prints: arrivals, pocket, works, map, yard and trainset",
"Sinais e caminhos reservados no Quadro, com os comboios na cor do serviço": "Signals and reserved routes on the Board, with trains in their service colour",
"Quase todos os tutoriais já são guiados": "Almost every tutorial is now guided",
"Do lado direito": "On the right-hand side",
"segundas": "Mondays",
"terças": "Tuesdays",
"quartas": "Wednesdays",
"quintas": "Thursdays",
"sextas": "Fridays",
"Do Marcha": "From Marcha",
"Minhas": "Mine",
"projeto guardado": "project saved",
"projetos guardados": "projects saved",
"Não guardar": "Don’t save",
"Todos os tipos": "All types",
"Elétrico": "Tram",
"linha escolhida": "line chosen",
"linhas escolhidas": "lines chosen",
"Com mais de 5000 comboios o Marcha fica lento: escolhe menos linhas ou só uma semana.": "With more than 5000 trains Marcha becomes slow: choose fewer lines or only one week.",
"Ainda não escolheste nenhuma linha.": "You have not chosen any line yet.",
"Podes juntá-las ao projeto aberto: as estações com o mesmo nome e no mesmo sítio ligam-se.": "You can add them to the open project: stations with the same name in the same place are joined.",
"Criar um projeto novo, em vez de juntar ao que está aberto": "Create a new project instead of adding to the open one",
"Semana de": "Week of",
"Que dias": "Which days",
"Todo o período do ficheiro": "The whole period of the file",
"Só uma semana": "Only one week",
"Somar às horas (min)": "Add to the times (min)",
"É um ficheiro grande. Uma semana chega para fazer o horário e deixa de fora as variantes do resto do ano.": "It is a big file. One week is enough to build the timetable, and leaves out the variants of the rest of the year.",
"Escreve os minutos a somar, por exemplo -60.": "Write the minutes to add, for example -60.",
"A importar": "Importing",
"Essas linhas não têm comboios nessa semana.": "Those lines have no trains that week.",
"Trago as estações, as vias, o traçado e as datas que o ficheiro tiver. Onde o horário cruza comboios fora das estações ponho via dupla, e no fim mostro-te a lista para confirmares.": "I bring in the stations, tracks, line shapes and dates that the file has. Where the timetable has trains meeting outside stations I set double track, and at the end I show you the list to confirm.",
"Pasta do Marcha": "Marcha folder",
"Tem uma pasta por projeto, e as extensões à parte. Fica nos teus Documentos e não na pasta do programa, porque essa é apagada a cada atualização.": "It has one folder per project, with extensions kept apart. It lives in your Documents and not in the program folder, because that one is wiped at every update.",
"na pasta de cada projeto": "in each project’s folder",
"Cenários": "Scenarios",
"Uma rede e os pedidos do que lá deve andar. Falta fazer o horário.": "A network and requests for what should run on it. The timetable is still to be made.",
"Valores do projeto": "Project defaults",
"Velocidade, paragens, inversões e margens de origem.": "Default speed, stops, turnarounds and margins.",
"pelo menos um valor": "at least one value",
"pelo menos um pedido": "at least one request",
"Ver as do site": "See those on the site",
"Partilhar no site": "Share on the site",
"Este projeto ainda não tem pedidos: fá-los primeiro no separador Pedidos.": "This project has no requests yet: make them first in the Requests tab.",
"Leva a velocidade, os tempos e as margens das Definições deste projeto.": "It takes the speed, times and margins from this project’s Settings.",
"Este projeto ainda não tem pedidos.": "This project has no requests yet.",
"O nome da extensão não é válido.": "The extension name is not valid.",
"Essa extensão já não está no site.": "That extension is no longer on the site.",
"Não consegui chegar ao site. Confirma que tens internet.": "I could not reach the site. Check that you have internet.",
"Extensões do site": "Extensions on the site",
"Feitas por quem usa o Marcha. São só dados: não correm nada no teu aparelho.": "Made by people who use Marcha. They are only data: they run nothing on your device.",
"Guardada": "Saved",
"guardada": "saved",
"Ainda não há nenhuma nesta pasta.": "There is none in this folder yet.",
"Fica nas tuas extensões, neste aparelho. Só traz dados: não corre nada.": "It stays in your extensions, on this device. It only brings data: it runs nothing.",
"Começar já um projeto com ela": "Start a project with it now",
"Usar já no projeto aberto": "Use it now in the open project",
"Precisas de uma conta no GitHub.": "You need a GitHub account.",
"O botão abre lá uma página com o ficheiro já escrito.": "The button opens a page there with the file already written.",
"O ficheiro é grande: copio-o, e colas-o na página que abre (Ctrl+V).": "The file is big: I copy it, and you paste it into the page that opens (Ctrl+V).",
"Em baixo, carrega em «Propose new file» e depois em «Create pull request».": "At the bottom, press “Propose new file” and then “Create pull request”.",
"Quando for aceite, aparece no site e em «Ver as do site».": "Once accepted, it appears on the site and in “See those on the site”.",
"Não tem autor. Se quiseres que se saiba que é tua, cria-a outra vez com o teu nome.": "It has no author. If you want people to know it is yours, create it again with your name.",
"Fica pública, com licença livre. Não ponhas dados de pessoas nem o que não for teu.": "It becomes public, with a free licence. Do not include people’s data or anything that is not yours.",
"Abrir o GitHub": "Open GitHub",
"Extensão copiada. Cola-a na página do GitHub.": "Extension copied. Paste it into the GitHub page.",
"Ecrã da estação": "Station screen",
"Muito grande e amarelo sobre preto, para um monitor.": "Very large, yellow on black, for a monitor.",
"Escola primária": "Primary school",
"Letras grandes e cores alegres, para aprender a ler horas.": "Large letters and cheerful colours, for learning to tell the time.",
"Bolso a azul": "Blue pocket timetable",
"Folheto de três dobras com faixas azuis.": "Three-fold leaflet with blue bands.",
"Turno no bolso": "Shift in your pocket",
"A folha de cada turno em A5.": "The sheet for each shift, in A5.",
"Tabela para anotar": "Table for notes",
"Linhas largas, com espaço para escrever à mão.": "Tall rows, with room to write by hand.",
"Mapa para a parede": "Wall map",
"O mapa de linhas em A3, com pouca margem.": "The line map in A3, with small margins.",
"Oito caixas, 300 km/h. Valores de exemplo.": "Eight cars, 300 km/h. Example values.",
"Automotora a baterias": "Battery multiple unit",
"Duas caixas, para ramais sem catenária. Valores de exemplo.": "Two cars, for branches without overhead wires. Example values.",
"Baterias": "Batteries",
"Suburbano de dois pisos": "Double-deck suburban",
"Quatro caixas para a hora de ponta. Valores de exemplo.": "Four cars for the rush hour. Example values.",
"Comboio noturno": "Night train",
"Locomotiva, camas, beliches, bar e lugares sentados. Valores de exemplo.": "Locomotive, sleepers, couchettes, bar and seats. Example values.",
"Camas": "Sleeper",
"Beliches": "Couchette",
"Noturno": "Night train",
"Comboio histórico a vapor": "Heritage steam train",
"Locomotiva a vapor e quatro carruagens de madeira. Valores de exemplo.": "Steam locomotive and four wooden coaches. Example values.",
"V 14 e quatro": "V 14 and four",
"Cereais a granel": "Bulk grain",
"Duas locomotivas e vinte vagões-tremonha. Valores de exemplo.": "Two locomotives and twenty hopper wagons. Example values.",
"Cereais": "Grain",
"Cereais 4011": "Grain 4011",
"Voluntários ao fim de semana": "Weekend volunteers",
"Turnos curtos e muita preparação, para um museu ou uma associação.": "Short shifts and plenty of preparation, for a museum or a society.",
"Mercadorias de noite": "Night freight",
"Dois maquinistas, para viagens longas sem troca.": "Two drivers, for long journeys without a change.",
"Um tom por tipo de dia": "One colour per kind of day",
"Azul nos dias úteis, laranja ao fim de semana.": "Blue on weekdays, orange at the weekend.",
"Só traços, sem cor": "Lines only, no colour",
"Para fotocopiar: o tipo de traço distingue os serviços.": "For photocopying: the line style tells services apart.",
"Estrela de cinco pontas": "Five-pointed star",
"Uma estação central e cinco linhas, para treinar ligações.": "One central station and five lines, to practise connections.",
"Metro com duas linhas": "Metro with two lines",
"Cruzam-se no centro, com estações a cada quilómetro.": "They cross in the centre, with a station every kilometre.",
"Corredor de alta velocidade": "High-speed corridor",
"Quatro cidades, e uma linha antiga ao lado.": "Four cities, with an old line alongside.",
"Linha de montanha": "Mountain line",
"Cruzamentos afastados e um fim de linha com uma só via.": "Crossing places far apart, and a terminus with a single track.",
"O teu primeiro horário": "Your first timetable",
"Uma linha e um só pedido. Começa por aqui.": "One line and a single request. Start here.",
"Ramal com ligação": "Branch with a connection",
"O comboio do ramal tem de esperar pelo da linha principal.": "The branch train has to wait for the main line one.",
"Expresso e regional em via única": "Express and regional on single track",
"O expresso tem de passar à frente sem parar toda a gente.": "The express has to get past without holding everybody up.",
"Suburbana com expressos": "Suburban line with expresses",
"Via dupla cheia: um comboio que pára em todas e outro que salta.": "A busy double track: one train that stops everywhere and one that skips.",
"Mercadorias entre passageiros": "Freight among passengers",
"Um comboio pesado por dia numa linha com regionais.": "A few heavy trains a day on a line with regionals.",
"Metro em hora de ponta": "Metro at rush hour",
"Duas linhas que se cruzam, com comboios de cinco em cinco minutos.": "Two lines that cross, with trains every five minutes.",
"Verão na montanha": "Summer in the mountains",
"Um regional o ano todo e um panorâmico ao fim de semana.": "A regional all year round and a scenic train at the weekend.",
"Linha A": "Line A",
"Linha B": "Line B",
"Paragens de 25 s, inversões de 3 min e comboios muito seguidos.": "25 s stops, 3 min turnarounds and trains close together.",
"Via única rural": "Rural single track",
"Agulhas mudadas à mão e cruzamentos com folga.": "Switches thrown by hand and unhurried crossings.",
"Paragens de 2 min e quatro minutos entre comboios.": "2 min stops and four minutes between trains.",
"Comboios lentos a arrancar, com manobras de meia hora.": "Trains that are slow to start, with half-hour shunts.",
"Comboios em miniatura": "Model trains",
"Para uma maqueta: tudo depressa e perto.": "For a layout: everything quick and close.",
"A ler o horário": "Reading the timetable",
"A ler os comboios": "Reading the trains",
"A ler o calendário": "Reading the calendar",
"A juntar os comboios iguais": "Merging identical trains",
"sem passageiros": "no passengers",
"só saída": "alighting only",
"só entrada": "boarding only",
"A ler o traçado das linhas": "Reading the line shapes",
"Este ficheiro é de uma só linha (JTrainGraph). Importa para um projeto novo.": "This file has a single line (JTrainGraph). Import into a new project.",
"Um horário a partir de pedidos": "A timetable from requests",
"Duas empresas no mesmo projeto": "Two companies in one project",
"Vias sem saída": "Dead-end tracks",
"Uma rede grande em faixas": "A large network in strips",
"Encurtar, desviar ou suprimir": "Shorten, divert or cancel",
"Um cenário do site": "A scenario from the site",
"O tutorial abre um exemplo no lugar do teu projeto.": "The tutorial opens an example in place of your project.",
"O tutorial começa num projeto novo, no lugar do teu.": "The tutorial starts in a new project, in place of yours.",
"Abre os Pedidos": "Open Requests",
"No +, Pedidos. Já lá estão três: um Regional de hora a hora, um Intercidades e um ramal.": "In +, Requests. Three are already there: an hourly Regional, an Intercity and a branch.",
"Muda um pedido": "Change a request",
"Carrega no Intercidades. Podes mudar o intervalo, as horas e onde pára. «Faz por mim» põe o primeiro às 8:00.": "Click the Intercity. You can change the interval, the hours and where it stops. “Do it for me” sets the first one at 8:00.",
"Pedidos": "Requests",
"Faz o horário": "Make the timetable",
"Carrega em «Fazer o horário». Demora meio minuto. Vês três maneiras, com o gráfico e as medidas de cada uma.": "Press “Make the timetable”. It takes half a minute. You see three ways, each with its graph and measures.",
"Carrega em «Usar este». Os comboios entram no horário como serviços normais: podes mudá-los à mão, ou voltar aqui e pedir outra coisa.": "Press “Use this one”. The trains go into the timetable as normal services: you can change them by hand, or come back here and ask for something else.",
"Duas empresas": "Two companies",
"Importa o primeiro": "Import the first one",
"Ficheiro, Importar, GTFS. Escolhe o «gtfs-com-tracado.zip» dos Exemplos e carrega em Todas e em Importar. «Faz por mim» vai buscá-lo.": "File, Import, GTFS. Choose “gtfs-com-tracado.zip” from the Examples and press All and Import. “Do it for me” fetches it.",
"Vê o traçado": "See the line shape",
"Na Rede, a linha tem curvas: o ficheiro trazia o desenho dela. No menu ⋯ podes desligá-lo.": "In Network, the line has curves: the file came with its shape. You can switch it off in the ⋯ menu.",
"Importa o vizinho": "Import the neighbour",
"Outra vez GTFS, com o «gtfs-do-vizinho.zip». Tira o visto de «Criar um projeto novo». A hora do outro país vem acertada.": "GTFS again, with “gtfs-do-vizinho.zip”. Untick “Create a new project”. The other country’s time is adjusted for you.",
"Confirma a fronteira": "Check the border",
"As duas redes ficaram ligadas na estação com o mesmo nome. Carrega nela: vês comboios das duas empresas.": "The two networks are joined at the station with the same name. Click it: you see trains from both companies.",
"O 409 tem marcada a via 3 de Mercado, que não tem saída para Lagoa. As Verificações dão por isso.": "Train 409 is booked on track 3 at Market, which has no way out to Lagoon. Checks notices it.",
"Vê as vias da estação": "See the station tracks",
"Na ficha de Mercado, a marca vermelha diz de que lado a via acaba. A 3 acaba para um lado e a 4 para o outro.": "In the details of Market, the red mark tells you on which side the track ends. Track 3 ends on one side and track 4 on the other.",
"Muda uma saída": "Change a way out",
"Carrega na via 5 e, em Saídas, diz que não tem saída para um dos lados.": "Click track 5 and, under Ways out, say that it has no way out on one side.",
"Tira o 409 dali": "Move 409 away",
"No Horário ou na ficha do 409, dá-lhe a via 1. O aviso desaparece.": "In the Timetable or in the details of 409, give it track 1. The warning goes away.",
"No +, Quadro. A rede tem centenas de estações: cada linha vem numa faixa, e as muito compridas em várias.": "In +, Board. The network has hundreds of stations: each line comes in a strip, and very long ones in several.",
"Vê tudo": "See everything",
"Carrega no botão de ver tudo, em baixo à direita. Cada faixa tem o nome das pontas.": "Press the see-all button, at the bottom right. Each strip shows the names of its ends.",
"Segue uma seta": "Follow an arrow",
"Onde a linha continua noutra faixa há uma seta amarela com o nome da estação seguinte. Carrega nela e o Quadro vai até lá.": "Where the line continues in another strip there is a yellow arrow with the name of the next station. Click it and the Board goes there.",
"Compara com o desenho corrido": "Compare with the continuous drawing",
"Em cima, «Corrido» põe tudo numa só tira, como numa rede pequena.": "At the top, “Continuous” puts everything on one long strip, as in a small network.",
"Menu Editar, Regular um dia. Com muitos atrasos aparecem mais escolhas.": "Edit menu, Run a day. With many delays, more choices come up.",
"Escolhe um comboio": "Choose a train",
"Carrega num comboio no Quadro e depois em Intervir. O relógio para.": "Click a train on the Board and then Step in. The clock stops.",
"Decide": "Decide",
"Pode seguir, voltar para trás a meio, ir por outro caminho ou ficar suprimido. A dica diz quanto custa cada uma no dia todo.": "It can carry on, turn back midway, go another way or be cancelled. The hint tells you what each one costs over the whole day.",
"Vê a nota": "See the score",
"No fim do dia tens uma nota de 0 a 100: comboios a horas, ligações feitas e paragens servidas. Ao lado está a do Marcha.": "At the end of the day you get a score from 0 to 100: trains on time, connections made and stops served. Marcha’s score is next to it.",
"Cenário do site": "Scenario from the site",
"No +, Extensões. As que já vêm com o Marcha estão em pastas.": "In +, Extensions. The ones that come with Marcha are in folders.",
"Vê as do site": "See those on the site",
"Carrega em «Ver as do site» e guarda «Vale das minas». Fica no teu aparelho, para usares quando quiseres.": "Press “See those on the site” and save “Valley of the mines”. It stays on your device, to use whenever you like.",
"Começa um projeto com ele": "Start a project with it",
"Na pasta Cenários, carrega em «Começar projeto». Traz a rede e os pedidos: falta fazer o horário.": "In the Scenarios folder, press “Start project”. It brings the network and the requests: the timetable is still to be made.",
"Partilha a tua": "Share yours",
"Numa extensão tua, o botão de partilhar abre o GitHub com o ficheiro já escrito. Quando for aceite, aparece no site.": "On an extension of yours, the share button opens GitHub with the file already written. Once accepted, it appears on the site.",
"Não se sabe": "Not known",
"Tem acesso": "Accessible",
"Não tem acesso": "Not accessible",
"Horário a pedido": "Timetable on request",
"Uma rede e três pedidos, à espera de horário": "A network and three requests, waiting for a timetable",
"Terminal com topos": "Terminal with dead ends",
"Vias sem saída de um lado e do outro, e um comboio que lá não devia passar": "Dead-end tracks on either side, and a train that should not pass there",
"Dois GTFS no mesmo projeto, com o traçado da linha": "Two GTFS files in one project, with the line shape",
"Abrir a pasta do Marcha": "Open the Marcha folder",
"Guardar tudo num .zip": "Save everything in a .zip",
"Na pasta do Marcha": "In the Marcha folder",
"Cada projeto tem a sua pasta, com as cópias ao lado. São ficheiros .fpl normais.": "Each project has its own folder, with its backups alongside. They are ordinary .fpl files.",
"Esse ficheiro já não está lá.": "That file is no longer there.",
"Ligações mais curtas": "Shorter connections",
"Viagens mais curtas": "Shorter journeys",
"Menos composições": "Fewer trainsets",
"Horário a partir dos pedidos": "Timetable from the requests",
"Novo pedido": "New request",
"Um comboio a cada (min)": "One train every (min)",
"O primeiro por volta das": "The first around",
"O último por volta das": "The last around",
"Também faz o regresso": "It also runs back",
"Dá um nome ao pedido.": "Give the request a name.",
"Escreve de quantos em quantos minutos.": "Write how many minutes apart.",
"São mais de 200 comboios. Aumenta o intervalo.": "That is more than 200 trains. Increase the interval.",
"Ligação que queres": "Connection you want",
"Quem chega num comboio e muda para outro. O Marcha tenta que a espera seja curta, e faz o mesmo no regresso.": "People who arrive on one train and change to another. Marcha tries to keep the wait short, and does the same on the way back.",
"Quem vem no": "People on the",
"muda para o": "change to the",
"Em": "At",
"Precisa de (min)": "Needs (min)",
"Escolhe dois pedidos diferentes.": "Choose two different requests.",
"Estes dois pedidos não passam por nenhuma estação em comum.": "These two requests have no station in common.",
"Ligação pedida": "Requested connection",
"Pedir uma ligação": "Ask for a connection",
"Fazer o horário": "Make the timetable",
", com regresso": ", and back",
". Não pára em todas": ". Does not stop everywhere",
"Diz o que queres, o Marcha escolhe os minutos": "Say what you want, Marcha picks the minutes",
"Acrescenta um pedido por serviço: de onde a onde, de quanto em quanto tempo e a que horas começa e acaba. É a maneira mais rápida de fazer um primeiro horário numa rede simples.": "Add one request per service: from where to where, how often, and when it starts and ends. It is the fastest way to make a first timetable on a simple network.",
"O que pediste": "What you asked for",
"Apagar pedido": "Delete request",
"Pedido apagado, com os comboios que dele nasceram.": "Request deleted, with the trains that came from it.",
"Três maneiras de o fazer": "Three ways to do it",
"não há vias que cheguem": "there are not enough tracks",
"Nem ao dobro do intervalo coube: falta uma estação para cruzar, ou uma via.": "It did not fit even at twice the interval: a crossing station or a track is missing.",
"Usar este": "Use this one",
"Espera média nas ligações (min)": "Average wait at connections (min)",
"Minutos parado a mais, para cruzar": "Extra minutes standing, to cross",
"Os comboios que já cá estavam ficam como estão.": "The trains that were already here stay as they are.",
"Quando os pedidos estiverem certos, carrega em «Fazer o horário». Demora uns segundos e podes parar a meio. O Marcha experimenta muitos minutos à sorte e fica com os melhores: não garante que seja o melhor de todos.": "When the requests are right, press “Make the timetable”. It takes some seconds and you can stop halfway. Marcha tries many random minutes and keeps the best ones: it does not guarantee the best of all.",
"Intervir": "Step in",
"Em faixas": "In strips",
"Corrido": "Continuous",
"Desenho": "Drawing",
"Traçado:": "Line shape:",
"Fica como está.": "It stays as it is.",
"paragem fica": "stop is left",
"paragens ficam": "stops are left",
"Vai por outro caminho": "Go another way",
"Serve as mesmas estações.": "It serves the same stations.",
"Escolheste intervir.": "You chose to step in.",
"em 100": "out of 100",
"Nota do dia": "Score of the day",
"Paragens servidas": "Stops served",
"O relógio para quando houver uma escolha. Para suprimir, encurtar ou desviar um comboio quando quiseres, carrega nele no Quadro e depois em Intervir.": "The clock stops when there is a choice. To cancel, shorten or divert a train whenever you want, click it on the Board and then Step in.",
"O relógio anda no Quadro e alguns comboios atrasam-se à sorte. Quando for preciso escolher quem segue, quem espera ou para que via vai, o Marcha para e pergunta. No fim dá-te uma nota e compara contigo. O horário não muda.": "The clock runs on the Board and some trains are delayed at random. When someone has to choose who goes, who waits or which track to use, Marcha stops and asks. At the end it gives you a score and compares itself with you. The timetable does not change.",
"Perguntar se um comboio acaba, volta para trás ou é desviado, a partir de (min)": "Ask whether a train ends, turns back or is diverted, from (min)",
"Escreve a partir de quantos minutos: 2 ou mais.": "Write from how many minutes: 2 or more.",
"Saídas": "Ways out",
"Tem saída dos dois lados": "Way out on both sides",
"Sem saída no fim da linha": "No way out at the end of the line",
"Sem saída no princípio da linha": "No way out at the start of the line",
"Só dizer o que quero": "Just say what I want",
"Encolher as distâncias": "Shrink the distances",
"Traçado real das linhas": "Real shape of the lines",
"Horas bloqueadas: arrastar um comboio não o muda. Carrega para desbloquear": "Times locked: dragging a train does not change it. Click to unlock",
"Bloquear as horas, para não mudares um comboio sem querer": "Lock the times, so you do not change a train by accident",
"Horas bloqueadas. Arrastar passa a mover só o gráfico.": "Times locked. Dragging now only moves the graph.",
"Já podes arrastar os comboios para lhes mudar as horas.": "You can drag trains again to change their times.",
"Outra possibilidade": "Another option",
"Pedidos: dizes os serviços que queres e o Marcha escolhe os minutos": "Requests: you say which services you want and Marcha picks the minutes",
"GTFS grandes, com vias, traçado real e barra de progresso, e dois no mesmo projeto": "Large GTFS files, with tracks, real line shapes and a progress bar, and two in one project",
"Quadro em faixas nas redes grandes": "Board in strips for large networks",
"Regular um dia: encurtar, desviar ou suprimir, e uma nota no fim": "Run a day: shorten, divert or cancel, and a score at the end",
"Cadeado no gráfico, para não mudares horas sem querer, e botão de encolher": "Padlock on the graph, so you do not change times by accident, and a shrink button",
"Vias sem saída para um lado ou para o outro": "Tracks with no way out on one side or the other",
"Mais 32 extensões, cenários para resolver e uma página para as partilhar": "32 more extensions, scenarios to solve and a page to share them",
"Pasta do Marcha nos Documentos, com um lugar para cada projeto e cada extensão": "Marcha folder in Documents, with a place for each project and each extension",
"Fechar projeto": "Close project",
"Guardar e fechar o projeto": "Save and close the project",
"Atualizar um GTFS…": "Update a GTFS…",
"Abre primeiro um projeto.": "Open a project first.",
"Atualizar GTFS": "Update GTFS",
"Este projeto ainda não tem nenhum GTFS importado. Usa Ficheiro › Importar › GTFS.": "This project has no imported GTFS yet. Use File › Import › GTFS.",
"Atualizar o GTFS": "Update the GTFS",
"A comparar com o que tens": "Comparing with what you have",
"Compara pelo número do comboio. As vias, as agulhas, o desenho, o material e as rotações ficam. Antes de mudar, mostro-te a lista.": "Trains are compared by number. Tracks, switches, drawing, rolling stock and rosters stay. You see the list before anything changes.",
"Que importação": "Which import",
"Comparar": "Compare",
"Já está tudo atualizado": "Everything is up to date",
"ficam iguais": "stay the same",
"mudam": "change",
"entram": "come in",
"saem": "go out",
"Mexeste nestes à mão. Quais ficam como os deixaste?": "You changed these by hand. Which ones stay as you left them?",
"já não existe no ficheiro": "no longer in the file",
"Mudam": "Change",
"Entram": "Come in",
"Saem": "Go out",
"Atualizar": "Update",
"Semana anterior": "Previous week",
"Carrega para ver só uma semana.": "Click to see a single week.",
"Todas as semanas": "All weeks",
"Esta semana": "This week",
"A semana com mais comboios": "The week with the most trains",
"Escolher uma data…": "Choose a date…",
"Que semana queres ver?": "Which week do you want to see?",
"Uma data dessa semana": "A date in that week",
"Escolhe uma data.": "Choose a date.",
"Todas as semanas juntas": "All weeks together",
"Semana seguinte": "Next week",
"Este projeto já tem comboios desta empresa. Podes trazer só o que mudou.": "This project already has trains from this company. You can bring only what changed.",
"Atualizar em vez de juntar": "Update instead of adding",
"Importado, mas sem o traçado das linhas: não consegui ler o shapes.txt.": "Imported, but without the shape of the lines: shapes.txt could not be read.",
"Para sites e aplicações de transportes. Leva as estações com as vias e a acessibilidade, os comboios, as datas e o traçado das linhas. Cada estação precisa de coordenadas.": "For transport sites and apps. It has the stations with tracks and accessibility, the trains, the dates and the shape of the lines. Each station needs coordinates.",
"Esse projeto já está aberto noutra janela.": "That project is already open in another window.",
"Esse projeto já está aberto noutro separador do browser.": "That project is already open in another browser tab.",
"Página": "Page",
"Abre na página dos projetos, com os recentes. Podes fechar um projeto sem fechar o Marcha, e ter vários abertos": "Opens on the projects page, with the recent ones. You can close a project without closing Marcha, and have several open",
"Uma semana de cada vez nos horários com datas, em todos os separadores": "One week at a time in timetables with dates, in every tab",
"Conflitos a sério: os que dependem de horas calculadas passam a avisos leves, e cada par de comboios tem uma só linha": "Real conflicts: those that depend on estimated times become minor warnings, and each pair of trains has a single line",
"Comboios repetidos nos GTFS: em bocados, em versões ou a andar juntos. Nenhum se apaga": "Repeated trains in GTFS files: in pieces, in versions or running together. None is deleted",
"Atualizar um GTFS já importado, sem perder o que fizeste à mão": "Update a GTFS you already imported, without losing what you did by hand",
"Exportar GTFS com as vias, os acessos e o traçado": "Export GTFS with tracks, access and line shapes",
"Desafios: o teu horário contra o do Marcha, com pontos": "Challenges: your timetable against Marcha’s, with points",
"Redes de um país inteiro muito mais rápidas, e GTFS de qualquer tamanho": "Whole-country networks are much faster, and GTFS files of any size",
"Falta 1 comboio": "1 train is missing",
"comboio vai": "train goes",
"comboios vão": "trains go",
"basta 1": "1 is enough",
"Desafio": "Challenge",
"A preparar…": "Preparing…",
"O Marcha está a fazer o horário dele": "Marcha is making its timetable",
"Não consegui fazer um horário sem conflitos com estes pedidos. Pede menos comboios ou põe mais vias.": "No timetable without conflicts was found for these requests. Ask for fewer trains or add tracks.",
"Preparar desafio": "Prepare challenge",
"Desafio pronto. Agora é contigo.": "Challenge ready. Now it is up to you.",
"Um horário feito por ti, contra o do Marcha": "A timetable made by you, against Marcha’s",
"Um desafio tem uma rede e o que se pede dela: que comboios, de quanto em quanto tempo e que ligações. Escreve os pedidos, ou abre um dos exemplos de desafio.": "A challenge has a network and what is asked of it: which trains, how often and which connections. Write the requests, or open one of the challenge examples.",
"Escrever os pedidos": "Write the requests",
"Ver os exemplos": "See the examples",
"Ver como o Marcha fez": "See how Marcha did it",
"feito pelo Marcha": "made by Marcha",
"Mudar os pedidos": "Change the requests",
"A rede ou os pedidos mudaram": "The network or the requests changed",
"Preparar o desafio": "Prepare the challenge",
"O Marcha faz primeiro o horário dele, para haver com que comparar. Demora uns segundos. Os teus comboios não mudam.": "Marcha makes its own timetable first, so there is something to compare with. It takes a few seconds. Your trains do not change.",
"Preparar": "Prepare",
"A contar os pontos…": "Counting the points…",
"Tão bom como o do Marcha, ou melhor": "As good as Marcha’s, or better",
"falta resolver 1": "1 left to solve",
"Ainda falta cumprir o que se pede": "The requests are not all met yet",
"Faz os comboios que se pedem": "Make the trains that are asked for",
"Os pontos aparecem quando cumprires os pedidos todos, sem conflitos.": "The points appear when you meet every request, with no conflicts.",
"Ver os conflitos": "See the conflicts",
"Onde perdes pontos": "Where you lose points",
"O que se pede": "What is asked",
"As contas": "The figures",
"O teu": "Yours",
"O do Marcha": "Marcha’s",
"Minutos parado a mais, por comboio": "Extra minutes standing, per train",
"Abre primeiro o projeto onde a queres usar.": "First open the project where you want to use it.",
"não anda nos mesmos dias": "does not run on the same days",
"outra versão do mesmo dia": "another version of the same day",
"o bocado que falta": "the missing piece",
"igual em tudo": "identical",
"é um bocado deste": "is a piece of this one",
"este é um bocado dele": "this one is a piece of it",
"Esta versão não conta para os conflitos.": "This version does not count for conflicts.",
"Esta é a versão que conta para os conflitos.": "This is the version that counts for conflicts.",
"Escolher outra vez": "Choose again",
"Versão que conta": "Version that counts",
"Também entre estes dois": "Also between these two",
"É um aviso leve: a hora de passagem não está no ficheiro, foi calculada pela distância. Escreve a hora dos dois comboios nesse sítio para saberes se é mesmo um conflito.": "This is a minor warning: the passing time is not in the file, it was estimated from the distance. Enter the time of both trains at that place to find out if it is a real conflict.",
"É um aviso leve: o ficheiro não diz como são as agulhas desta estação. Descreve-as no Quadro para saberes se é mesmo um conflito.": "This is a minor warning: the file does not say what this station’s switches are like. Describe them on the Board to find out if it is a real conflict.",
"Um desafio: tu contra o Marcha": "A challenge: you against Marcha",
"Dois projetos ao mesmo tempo": "Two projects at the same time",
"Um horário com inverno e verão": "A timetable with winter and summer",
"Trazer o horário novo do operador": "Bring in the operator’s new timetable",
"O tutorial abriu noutra janela.": "The tutorial opened in another window.",
"Abre o Desafio": "Open the Challenge",
"No +, Desafio. Diz o que se pede: um Regional de hora a hora, das 7 às 19, com regresso.": "Under +, Challenge. It says what is asked: a Regional every hour, from 7 to 19, with return trips.",
"Faz os comboios": "Make the trains",
"Em Novo comboio: de Porto Velho a Praia, às 7:00, a cada 60 min até às 19:00, com regresso. «Faz por mim» faz um horário que serve, mas não é o melhor.": "In New train: from Old Harbour to Beach, at 7:00, every 60 min until 19:00, with return. “Do it for me” makes a timetable that works, but it is not the best one.",
"Vê os pontos": "See the points",
"Volta ao Desafio. Por baixo dos pontos está o que os fez perder.": "Go back to the Challenge. Below the points is what cost you some.",
"Resolve os conflitos": "Solve the conflicts",
"Na via única os comboios encontram-se a meio. Carrega em Propor solução: enquanto houver conflitos não há pontos.": "On single track the trains meet between stations. Press Propose a solution: while there are conflicts there are no points.",
"Compara": "Compare them",
"«Ver como o Marcha fez» abre o horário dele. Experimenta outra hora de regresso e volta aqui: cada composição a menos vale 8 pontos.": "“See how Marcha did it” opens its timetable. Try another return time and come back here: each trainset fewer is worth 8 points.",
"Ao lado dos dias está a semana que estás a ver. A seta passa à seguinte. É a mesma em todos os separadores.": "Next to the days is the week you are looking at. The arrow goes to the next one. It is the same in every tab.",
"Vai ao verão": "Go to summer",
"Carrega nas datas, Escolher uma data, e põe 5 de julho de 2027. O 501 passa a sair às 6:05.": "Click the dates, Choose a date, and enter 5 July 2027. Train 501 now leaves at 6:05.",
"Vê os repetidos": "See the repeats",
"Nas Verificações, Repetidos: o 703 vem também em bocado, o 911 e o 912 andam juntos, e o 901 tem duas versões.": "In Checks, Repeats: 703 also comes as a piece, 911 and 912 run together, and 901 has two versions.",
"Escolhe a versão": "Choose the version",
"No 901, carrega na versão que conta. A outra fica guardada, e podes mudar de ideias na ficha.": "On 901, click the version that counts. The other one is kept, and you can change your mind in the panel.",
"Abre o ficheiro novo": "Open the new file",
"Ficheiro, Importar, Atualizar um GTFS. Escolhe o «gtfs-do-ano-novo.zip» dos Exemplos. «Faz por mim» vai buscá-lo.": "File, Import, Update a GTFS. Choose “gtfs-do-ano-novo.zip” from the Examples. “Do it for me” gets it.",
"As linhas que o projeto tem já estão escolhidas. Carrega em Comparar.": "The lines the project already has are selected. Click Compare.",
"Atualiza": "Update it",
"O 707 foi mudado à mão: com o visto, fica como está. Abre as listas para veres o resto e carrega em Atualizar.": "707 was changed by hand: with the tick, it stays as it is. Open the lists to see the rest and click Update.",
"A segunda via de Várzea, posta à mão, continua lá. Anular desfaz a atualização toda.": "The second track at Lowlands, added by hand, is still there. Undo reverts the whole update.",
"Repetidos": "Repeats",
"Avisos leves": "Minor warnings",
"A outra versão fica guardada, mas não conta para os conflitos.": "The other version is kept, but does not count for conflicts.",
"Contam as duas": "Both count",
"Desafio 1: uma linha": "Challenge 1: one line",
"Faz o horário e compara os pontos com o Marcha": "Make the timetable and compare your points with Marcha",
"Desafio 2: regional e expresso": "Challenge 2: regional and express",
"Dois serviços numa via única": "Two services on a single track",
"Desafio 3: ligação no nó": "Challenge 3: connection at the junction",
"Uma linha, um ramal e uma ligação curta": "A line, a branch and a short connection",
"Horário do operador": "Operator’s timetable",
"Um GTFS com inverno e verão, comboios em bocados e em duas versões": "A GTFS with winter and summer, trains in pieces and in two versions",
"Recentes": "Recent",
"Ainda não tens nenhum projeto. Cria um, abre um ficheiro ou experimenta um exemplo.": "You have no projects yet. Create one, open a file or try an example.",
"Abrir noutra janela": "Open in another window",
"Este projeto está aberto. Fecha-o antes de o apagar.": "This project is open. Close it before deleting it.",
"Passam em estações sem hora marcada; lá, a hora é calculada pela distância.": "They pass stations with no set time; there, the time is estimated from the distance.",
"Início": "Home",
"Ferramentas": "Tools",
"Para uma folha de cálculo usa Dados › CSV ou Excel.": "For a spreadsheet, use Data › CSV or Excel.",
"Sem conflitos": "No conflicts",
"Painel de comandos": "Command panel",
"Comandos": "Commands",
"Manual dos comandos": "Command manual",
"Onde está o que havia na 3.5.0": "Where things from 3.5.0 are",
"As ferramentas estão aqui, por abas. A última aba muda com a janela em que estás.": "The tools are here, in tabs. The last tab changes with the window you are in.",
"Arrasta um separador para uma borda e ele encosta, com o tamanho que quiseres.": "Drag a tab to an edge and it docks, at any size you want.",
"Estes botões abrem e fecham os painéis. Arrasta-os para mudarem de lado.": "These buttons open and close the panels. Drag them to change sides.",
"Escreve \\help para veres as funções. O que fizeres à mão também aparece aqui.": "Write \\help to see the functions. What you do by hand also shows up here.",
"Este projeto ainda não tem nenhum GTFS importado. Usa Dados › Importar › GTFS.": "This project has no imported GTFS yet. Use Data › Import › GTFS.",
"Para os passageiros": "For passengers",
"Para o serviço": "For staff",
"Painéis": "Panels",
"Comboios a andar": "Moving trains",
"Cores": "Colours",
"Ajuda": "Help",
"Aprender": "Learn",
"Consultar": "Reference",
"CSV ou Excel": "CSV or Excel",
"Material de outro": "Another’s stock",
"Rede de outro": "Another’s network",
"Só para ver": "View only",
"A um ficheiro novo": "To a new file",
"Com outro ficheiro": "With another file",
"Resolver conflitos": "Solve conflicts",
"Registo europeu": "European register",
"Atalhos": "Shortcuts",
"Andar ou parar": "Start or stop",
"Quadro no ecrã todo": "Board full screen",
"Dividir em duas": "Split in two",
"Filtros": "Filters",
"Uma janela": "One window",
"Duas janelas": "Two windows",
"Quatro vistas": "Four views",
"Como o sistema": "Same as system",
"Mostrar a faixa completa": "Show the full strip",
"Encolher a faixa": "Shrink the strip",
"Faixa de ferramentas": "Tool strip",
"Ver mais ferramentas à esquerda": "See more tools to the left",
"Ver mais ferramentas à direita": "See more tools to the right",
"Todos os comandos": "All commands",
"Todos os comandos, por menus": "All commands, by menu",
"Projetos guardados": "Saved projects",
"Painéis da esquerda e de baixo": "Left and bottom panels",
"Painéis da direita": "Right panels",
"Janelas": "Windows",
"Esta vista tem as opções na própria página.": "This view has its options on the page itself.",
"Em Documentos, na faixa de cima, carrega em Cartaz.": "In Documents, in the strip at the top, press Poster.",
"Em Início, carrega em Simular um atraso. Escolhe o comboio e os minutos.": "In Home, press Simulate a delay. Pick the train and the minutes.",
"Escrever em vez de carregar": "Writing instead of pressing",
"Pede ajuda": "Ask for help",
"Em baixo, no painel Comandos, escreve \\help moveTrain e carrega em Enter. Diz o que faz, os argumentos e um exemplo.": "At the bottom, in the Commands panel, write \\help moveTrain and press Enter. It says what it does, its arguments and an example.",
"Muda um comboio": "Change a train",
"Escreve moveTrain(5101, 5). O 5101 passa a sair 5 minutos mais tarde.": "Write moveTrain(5101, 5). Train 5101 now leaves 5 minutes later.",
"Repete com o rato": "Do it again with the mouse",
"Arrasta um comboio no gráfico. O painel escreve a função que fez o mesmo, com a hora.": "Drag a train on the graph. The panel writes the function that did the same, with the time.",
"Resolve o conflito": "Solve the conflict",
"Escreve conflicts() para o veres e apply(1) para aplicares a melhor solução.": "Write conflicts() to see it and apply(1) to apply the best solution.",
"Guarda o que fizeste": "Keep what you did",
"Carrega no segundo botão do painel para copiares o registo. As linhas servem para repetir tudo noutro projeto.": "Press the second button of the panel to copy the log. You can use the lines to do it all again in another project.",
"Abre o Gráfico. Depois arrasta o separador Rede para a borda direita: encosta sozinho. Também podes usar Ver, Duas janelas.": "Open the Graph. Then drag the Network tab to the right edge: it docks by itself. You can also use View, Two windows.",
"Solta uma janela": "Let a window float",
"Arrasta o separador Rede para o meio do gráfico, com a tecla Shift carregada. Fica a flutuar: puxa as bordas para lhe dares o tamanho que quiseres.": "Drag the Network tab to the middle of the graph while holding Shift. It floats: pull its edges to give it the size you want.",
"Muda um painel de lado": "Move a panel to the other side",
"Arrasta um dos botões da barra da esquerda para a da direita. O painel vai com ele.": "Drag one of the buttons from the left bar to the right one. The panel goes with it.",
"Para abrires o teu: Início, Abrir, ou larga o .fpl na janela. Vê as estações na Rede.": "To open yours: Home, Open, or drop the .fpl on the window. See the stations in the Network.",
"Em Dados, carrega em CSV ou Excel. Se não tiveres nenhum, «Faz por mim» usa o horario.csv dos exemplos.": "In Data, press CSV or Excel. If you have none, «Do it for me» uses horario.csv from the examples.",
"No jogo: Company and Accounting, Info, Export Timetables. Aqui: Dados, NIMBY Rails. «Faz por mim» abre uma rede inventada.": "In the game: Company and Accounting, Info, Export Timetables. Here: Data, NIMBY Rails. «Do it for me» opens a made-up network.",
"Em Dados, Importar, GTFS. Escolhe as linhas e carrega em Importar. «Faz por mim» usa o exemplo com verão e inverno.": "In Data, Import, GTFS. Pick the lines and press Import. «Do it for me» uses the example with summer and winter.",
"Precisas de internet. Em Dados, Registo europeu. País: Portugal. Carrega em Procurar e em Usar no projeto.": "You need the internet. In Data, European register. Country: Portugal. Press Search and then Use in the project.",
"Em Ferramentas, Regular um dia. Diz quantos comboios se atrasam e carrega em Começar.": "In Tools, Run a day. Say how many trains run late and press Start.",
"Em Documentos, Aviso de obras: uma folha por estação, com o que muda em cada comboio.": "In Documents, Works notice: one sheet per station, with what changes for each train.",
"Em Início, Calendário e feriados. Carrega em Outro dia, escreve a data e o nome, «como domingo».": "In Home, Calendar and holidays. Press Another day, write the date and the name, «as Sunday».",
"Em Documentos, Mapa de linhas: um traço por serviço, com legenda, em A3.": "In Documents, Line map: one line per service, with a legend, on A3.",
"Em Documentos, Fascículo-horário, e escolhe o 701.": "In Documents, Working timetable, and pick 701.",
"Em Documentos, Horário de bolso. Imprime e dobra pelos tracejados.": "In Documents, Pocket timetable. Print it and fold along the dashed lines.",
"Em Dados, Dois horários. Escolhe a situação normal e «Obras, já resolvidas».": "In Data, Two timetables. Pick the normal situation and «Works, already solved».",
"Em Dados, Importar, GTFS. Escolhe o «gtfs-com-tracado.zip» dos Exemplos e carrega em Todas e em Importar. «Faz por mim» vai buscá-lo.": "In Data, Import, GTFS. Pick «gtfs-com-tracado.zip» from the Examples and press All and Import. «Do it for me» fetches it.",
"Em Ferramentas, Regular um dia. Com muitos atrasos aparecem mais escolhas.": "In Tools, Run a day. With many delays, more choices show up.",
"Em Dados, Atualizar um GTFS. Escolhe o «gtfs-do-ano-novo.zip» dos Exemplos. «Faz por mim» vai buscá-lo.": "In Data, Update a GTFS. Pick «gtfs-do-ano-novo.zip» from the Examples. «Do it for me» fetches it.",
"Pormenores": "Details",
"Fechar o painel": "Close the panel",
"Abrir o painel": "Open the panel",
"Passar para a esquerda": "Move to the left",
"Passar para a direita": "Move to the right",
"Passar para separador": "Turn into a tab",
"Tirar o botão da barra": "Take the button off the bar",
"Repor os painéis como vieram": "Put the panels back as they came",
"Outros separadores": "Other tabs",
"Abrir mais painéis": "Open more panels",
"Abre noutra janela": "Opens in another window",
"Abre no lugar deste": "Opens instead of this one",
"Todos os projetos": "All projects",
"Nenhum comboio com esse filtro.": "No train matches that filter.",
"Fica sempre uma janela encostada. Abre primeiro outra.": "One window always stays docked. Open another one first.",
"Neste ecrã só cabe uma janela.": "Only one window fits on this screen.",
"Encostar à esquerda": "Dock left",
"Encostar à direita": "Dock right",
"Encostar em cima": "Dock top",
"Encostar em baixo": "Dock bottom",
"Pôr a flutuar": "Make it float",
"No ecrã todo": "Full area",
"Passar para os painéis do lado": "Move to the side panels",
"Voltar a mostrar as outras janelas": "Show the other windows again",
"Mostrar só esta janela": "Show only this window",
"Altura das janelas": "Height of the windows",
"Largura das janelas": "Width of the windows",
"Linhas e estações": "Lines and stations",
"Comboios do percurso": "Trains on the route",
"Desbloquear as horas": "Unlock the times",
"Bloquear as horas": "Lock the times",
"Escrever uma função": "Write a function",
"Ver todas as funções": "See all functions",
"Copiar o registo": "Copy the log",
"Guardar o registo": "Save the log",
"Mostrar ou esconder o que se faz à mão": "Show or hide what is done by hand",
"Nº": "No.",
"Conflito": "Conflict",
"Solução": "Solution",
"Conflitos que sobram": "Conflicts left",
"Resolver todos os conflitos": "Solve all conflicts",
"Juntar outro": "Merge another",
"Onde está tudo": "Where it all is",
"Calendário e feriados": "Calendar and holidays",
"Atualizar um GTFS": "Update a GTFS",
"Partilhar ficheiro": "Share file",
"Guardar como": "Save as",
"Anterior": "Previous",
"Ligação só para ver": "View-only link",
"Material de outro projeto": "Another project’s stock",
"Projeto novo com a rede de outro": "New project with another’s network",
"Aspeto dos documentos": "Look of the documents",
"Comparar com outro ficheiro": "Compare with another file",
"Percursos virtuais": "Virtual routes",
"Horário de CSV ou Excel": "Timetable from CSV or Excel",
"Ligar a um ficheiro novo": "Link to a new file",
"Ligar a um ficheiro que já existe": "Link to an existing file",
"Juntar com outro ficheiro": "Merge with another file",
"Regras de filtragem": "Filter rules",
"Registo europeu: vias, rampas, curvas e velocidades": "European register: tracks, gradients, curves and speeds",
"Registo europeu: vias, rampas, curvas e velocidades…": "European register: tracks, gradients, curves and speeds…",
"Vias, rampas, curvas e velocidades do registo europeu da infraestrutura (RINF), que os gestores da rede preenchem. Portugal tem limites, rampas e curvas na maior parte das linhas.": "Tracks, gradients, curves and speeds from the European Register of Infrastructure (RINF), filled in by the network managers. Portugal has limits, gradients and curves on most lines.",
"Vias que passam a ser outras": "Tracks that will change",
" (postas à mão)": " (set by hand)",
"via única": "single track",
"via dupla": "double track",
"As vias já são as do registo.": "The tracks already match the register.",
"Comparar com outra semana": "Compare with another week",
"Comboios em cada dia": "Trains on each day",
"Só na primeira semana": "Only in the first week",
"Só na segunda semana": "Only in the second week",
"Com outras horas ou outro percurso": "With other times or another route",
"Noutros dias": "On other days",
"muda a meio do percurso": "changes along the way",
"Nas duas semanas andam os mesmos comboios, às mesmas horas.": "The same trains run in both weeks, at the same times.",
"Escolhe em cima dois horários diferentes: este projeto e uma variante, duas semanas, outro projeto deste aparelho, ou um ficheiro.": "Pick two different timetables at the top: this project and a variant, two weeks, another project on this device, or a file.",
"Partilhar": "Share",
"Partilhar este desafio": "Share this challenge",
"Vai a rede e o que se pede dela. Os teus comboios e os teus pontos não vão.": "It takes the network and what is asked of it. Your trains and your points do not go.",
"O que tem de difícil": "What makes it hard",
"Guardar num ficheiro": "Save to a file",
"Quem receber o ficheiro abre-o em Início, Abrir.": "Whoever gets the file opens it with Home, Open.",
"Uma pasta à tua escolha, por exemplo dentro de Documentos. Fica lá um .fpl por projeto, com as cópias ao lado, e as extensões. Podes copiá-la para o computador: é igual.": "A folder of your choice, for example inside Documents. It keeps one .fpl per project, with the backups next to it, and the extensions. You can copy it to the computer: it is the same.",
"por escolher": "not chosen yet",
"Escolher a pasta do Marcha": "Choose the Marcha folder",
"A pasta não responde.": "The folder does not answer.",
"dia diferente": "different day",
"dias diferentes": "different days",
"estação sem nome": "station without a name",
"estações sem nome": "stations without a name",
"Registo copiado.": "Log copied.",
"Abrem no telemóvel": "Open on the phone",
"Janelas que encostam a qualquer lado, ou a flutuar, com o tamanho que quiseres": "Windows that dock to any side, or float, at any size you want",
"Faixa de ferramentas em cima, completa ou numa linha só": "Tool strip at the top, full or on a single line",
"Painéis à volta das janelas: abrem, fecham e mudam de lado": "Panels around the windows: they open, close and change sides",
"Painel de comandos: escreves o que queres fazer, com ajuda, e ficas com o registo de tudo, com as horas": "Command panel: write what you want to do, with help, and keep a log of everything, with the times",
"Comparar duas semanas do mesmo horário": "Compare two weeks of the same timetable",
"Vias do registo europeu, com a lista antes de mudar": "Tracks from the European register, with the list before anything changes",
"Partilhar um desafio num ficheiro ou no site": "Share a challenge in a file or on the site",
"Uma pasta do Marcha no Android, igual à do computador": "A Marcha folder on Android, the same as on the computer",
"Tabelas, mapas e gráficos que cabem no papel em redes grandes": "Tables, maps and graphs that fit the paper on large networks",
"1 estação acrescentada.": "1 station added.",
"1 regra": "1 rule",
"1 cor": "1 colour",
"1 valor": "1 value",
"Leva a rede e 1 pedido. Os comboios não vão.": "It takes the network and 1 request. The trains do not go.",
"1 extensão exportada": "1 extension exported",
"NIMBY Rails: horário, mapa e jogo…": "NIMBY Rails: timetable, map and game…",
"NIMBY Rails: material dos mods…": "NIMBY Rails: rolling stock from mods…",
"Mapa em GeoJSON": "Map as GeoJSON",
"Cópia do jogo do NIMBY Rails…": "Copy of the NIMBY Rails game…",
"Arrumações de janelas…": "Window layouts…",
"Janela em ecrã inteiro": "Full screen window",
"Sair": "Quit",
"NIMBY Rails": "NIMBY Rails",
"Horário, mapa e jogo": "Timetable, map and game",
"Material dos mods": "Stock from mods",
"Gravar cópia": "Save a copy",
"Mapa (GeoJSON)": "Map (GeoJSON)",
"As minhas arrumações": "My layouts",
"Janela no ecrã todo": "Fill the screen",
"Arrumações de janelas com nome": "Window layouts with a name",
"Mudar o horário e voltar ao jogo": "Change the timetable and go back to the game",
"Comboios dos mods do NIMBY Rails": "Trains from NIMBY Rails mods",
"Ver no vídeo": "Watch in the video",
"No jogo: Company and Accounting, Info, Export Timetables. Aqui: NIMBY Rails, Horário, mapa e jogo. «Faz por mim» abre uma rede inventada.": "In the game: Company and Accounting, Info, Export Timetables. Here: NIMBY Rails, Timetable, map and game. \"Do it for me\" opens a made-up network.",
"Caminhos do Vale": "Vale Railways",
"Abre os três ficheiros": "Open the three files",
"O horário, o mapa e o jogo gravado entram juntos: escolhe os três, ou um .zip com eles. «Faz por mim» usa um exemplo inventado.": "The timetable, the map and the saved game come in together: pick all three, or a .zip with them. \"Do it for me\" uses a made-up example.",
"Vê o que veio": "See what came in",
"O traçado é o das vias do jogo: dupla até Ribeira Alta, única daí para cima. Cada comboio trouxe a composição dele.": "The route is that of the tracks in the game: double as far as Ribeira Alta, single beyond. Each train brought its trainset.",
"Escolhe um comboio e acerta a partida. «Faz por mim» atrasa o primeiro cinco minutos.": "Pick a train and set its departure. \"Do it for me\" makes the first one five minutes later.",
"Vê o que vai para o jogo": "See what goes to the game",
"Em NIMBY Rails, Jogo do NIMBY Rails. Em cima está o que muda na cópia. Em baixo, o que não pode ir, e porquê.": "In NIMBY Rails, NIMBY Rails game. At the top is what changes in the copy. At the bottom, what cannot go, and why.",
"Grava a cópia": "Save the copy",
"Sai um ficheiro novo, com « - Marcha» no nome. O teu jogo fica como estava. Põe a cópia ao lado dos outros jogos gravados e abre-a no jogo. A deste exemplo não abre: é inventada.": "You get a new file, with \" - Marcha\" in its name. Your game stays as it was. Put the copy next to your other saved games and open it in the game. This example's copy will not open: it is made up.",
"Comboios de mods": "Trains from mods",
"Abre os mods": "Open the mods",
"Em NIMBY Rails, Material dos mods. Podes dar um .zip com muitas pastas, ou a pasta dos mods da Steam. «Faz por mim» usa quatro mods inventados.": "In NIMBY Rails, Stock from mods. You can give a .zip with many folders, or the Steam mods folder. \"Do it for me\" uses four made-up mods.",
"Escolhe": "Choose",
"O mod das casas ficou de fora, porque não tem comboios. Procura pelo nome e põe o visto nos que queres.": "The houses mod was left out, because it has no trains. Search by name and tick the ones you want.",
"O trator não diz o que é: escolhe Locomotiva. A potência dele vinha mil vezes maior, e foi corrigida. Carrega em Trazer.": "The shunter does not say what it is: choose Locomotive. Its power was a thousand times too high, and was corrected. Press Bring in.",
"Monta uma composição": "Build a trainset",
"As do mod já cá estão. Para uma tua, carrega em Nova composição e junta os veículos.": "The ones from the mod are already here. For one of yours, press New trainset and add the vehicles.",
"Põe as janelas a teu gosto": "Place the windows the way you like",
"Abre o Gráfico ao lado da Rede. «Faz por mim» divide o ecrã em duas.": "Open the Graph next to the Network. \"Do it for me\" splits the screen in two.",
"Guarda com um nome": "Save it with a name",
"Em Ver, As minhas arrumações: escreve o nome e carrega em Guardar. Ficam guardados os separadores, os painéis e a faixa.": "In View, My layouts: write the name and press Save. The tabs, the panels and the strip are saved.",
"Rede e gráfico": "Network and graph",
"Volta a ela": "Go back to it",
"Muda tudo o que quiseres. Quando precisares, escolhe a arrumação na lista, em Ver.": "Change whatever you like. When you need it, pick the layout in the list, in View.",
"sem massa": "no mass",
"sem comprimento": "no length",
"Furgão": "Luggage van",
"Isto não é um jogo gravado do NIMBY Rails.": "This is not a NIMBY Rails saved game.",
"Não consigo abrir este jogo gravado: está comprimido de outra maneira.": "I cannot open this saved game: it is compressed in another way.",
"O jogo gravado está estragado ou incompleto.": "The saved game is damaged or incomplete.",
"Duas mudanças no mesmo sítio do ficheiro.": "Two changes at the same place in the file.",
"Isto não é o mapa exportado do NIMBY Rails.": "This is not the map exported from NIMBY Rails.",
"Este GeoJSON não tem vias do NIMBY Rails.": "This GeoJSON has no NIMBY Rails tracks.",
"As estações deste projeto não têm coordenadas. Só as têm as que vêm do NIMBY Rails, de um GTFS ou do OpenStreetMap.": "The stations in this project have no coordinates. Only those coming from NIMBY Rails, a GTFS or OpenStreetMap have them.",
"As vias deste mapa não passam nas estações do projeto.": "The tracks on this map do not go through the project's stations.",
"Mapa do NIMBY Rails": "NIMBY Rails map",
"As estações deste projeto não têm coordenadas, e sem elas não há mapa.": "The stations in this project have no coordinates, and without them there is no map.",
"Mapa guardado. Abre-se no QGIS, no geojson.io e noutros programas de mapas.": "Map saved. It opens in QGIS, geojson.io and other map programs.",
"A abrir os ficheiros do NIMBY Rails": "Opening the NIMBY Rails files",
"Falta o horário do NIMBY Rails": "The NIMBY Rails timetable is missing",
"Este ficheiro completa o horário, mas não chega sozinho. No jogo, põe em pausa, grava e exporta o horário (Timetables). Depois escolhe os ficheiros todos de uma vez.": "This file adds to the timetable, but is not enough on its own. In the game, pause, save and export the timetable (Timetables). Then pick all the files at once.",
"Escolher os ficheiros": "Choose the files",
"Dá o traçado real e o número de vias de cada troço.": "Gives the real route and the number of tracks of each section.",
"Jogo gravado": "Saved game",
"Dá o material de cada comboio, e deixa-te gravar o horário de volta no jogo.": "Gives the stock of each train, and lets you save the timetable back into the game.",
"Juntar ficheiros": "Add files",
"A importar do NIMBY Rails": "Importing from NIMBY Rails",
"A juntar os ficheiros…": "Joining the files…",
"A desenhar a rede e os comboios…": "Drawing the network and the trains…",
"viagem ligada": "trip linked",
"viagens ligadas": "trips linked",
"Onde o mapa não deixar contar as vias, são deduzidas das plataformas. Confirma-as na ficha da estação, em «Troço até…».": "Where the map does not allow the tracks to be counted, they are worked out from the platforms. Confirm them in the station details, under \"Section to…\".",
"Este projeto não veio de um jogo gravado. Importa o horário e o jogo gravado ao mesmo tempo.": "This project did not come from a saved game. Import the timetable and the saved game at the same time.",
"Este jogo gravado é de outra empresa.": "This saved game belongs to another company.",
"Não está em nenhum comboio do jogo: não vai na cópia. Põe-no numa das rotações que vieram do jogo.": "It is not on any train of the game: it does not go in the copy. Put it in one of the rosters that came from the game.",
"Há dois comboios ligados à mesma ordem do jogo. Só conta o primeiro.": "Two trains are linked to the same order in the game. Only the first one counts.",
"O horário deste jogo mudou desde a importação. Exporta outra vez o horário no jogo e importa tudo de novo.": "The timetable of this game has changed since the import. Export the timetable from the game again and import everything afresh.",
"No jogo é uma viagem de ida e volta. Para a tirares, apaga as duas partes: assim fica como estava.": "In the game this is a round trip. To remove it, delete both parts: like this it stays as it was.",
"Já não faz as mesmas paragens da linha do jogo. As linhas só se mudam no jogo: fica como estava.": "It no longer makes the same stops as the line in the game. Lines can only be changed in the game: it stays as it was.",
"A ida e a volta têm dias diferentes, e no jogo são a mesma viagem. Contam os dias da ida.": "The outward and return parts have different days, and in the game they are the same trip. The days of the outward part count.",
"O tempo entre estações mudou aqui. No jogo quem o calcula é o jogo: vai só a hora de partida.": "The time between stations changed here. In the game, the game works it out: only the departure time goes.",
"Não há no jogo uma linha com estas paragens, por esta ordem. Cria a linha no jogo e importa outra vez.": "The game has no line with these stops, in this order. Create the line in the game and import again.",
"Este comboio novo vai com os tempos de paragem da linha do jogo.": "This new train goes with the dwell times of the line in the game.",
"Ainda não mudaste nada que vá para o jogo.": "You have not changed anything that goes to the game yet.",
"Não encontrei neste jogo o contador dos números novos. Não escrevo nada.": "I did not find the counter for new numbers in this game. I will not write anything.",
"Este horário tem ordens empilhadas, e essas ainda não sei copiar.": "This schedule has stacked orders, and I cannot copy those yet.",
"A cópia não ficou como devia. Não gravei nada.": "The copy did not come out right. I saved nothing.",
"A abrir o jogo gravado": "Opening the saved game",
"A preparar a cópia do jogo": "Preparing the copy of the game",
"A escrever e a conferir…": "Writing and checking…",
"mudança": "change",
"mudanças": "changes",
"Jogo do NIMBY Rails": "NIMBY Rails game",
"Escolher outro jogo gravado": "Choose another saved game",
"Escolher o jogo gravado": "Choose the saved game",
"Este projeto não está ligado a um jogo": "This project is not linked to a game",
"Importa ao mesmo tempo o horário que o jogo exporta e o jogo gravado. Depois mudas aqui as horas, e levas uma cópia de volta para o jogo.": "Import the timetable the game exports and the saved game at the same time. Then change the times here, and take a copy back to the game.",
"Gravar uma cópia do jogo": "Save a copy of the game",
"Outra hora": "Another time",
"Comboios que saem": "Trains that go away",
"Outros dias": "Other days",
"mudança vai": "change goes",
"mudanças vão": "changes go",
"Está tudo igual ao jogo": "Everything matches the game",
"O ficheiro original não se altera. As vias, as linhas e o dinheiro passam como estão.": "The original file is not changed. The tracks, the lines and the money pass through as they are.",
"Ainda não experimentei esta versão do jogo: leio, mas não escrevo, para não estragar.": "I have not tried this version of the game yet: I read it, but do not write, so as not to damage it.",
"Muda a hora ou os dias de um comboio, o tempo de paragem de uma linha, ou põe um comboio novo numa rotação. O que mudares aparece aqui.": "Change the time or the days of a train, the dwell time of a line, or put a new train in a roster. What you change appears here.",
"No jogo": "In the game",
"Não vai, ou precisa de atenção": "Does not go, or needs attention",
"Porquê": "Why",
"Material do NIMBY Rails": "NIMBY Rails rolling stock",
"Escolhe um .zip com mods lá dentro, em quantas pastas quiseres, ou a pasta dos mods da Steam. O Marcha procura os mod.txt e fica só com os que têm comboios. As imagens não vêm.": "Choose a .zip with mods inside, in as many folders as you like, or the Steam mods folder. Marcha looks for the mod.txt files and keeps only those with trains. The images do not come.",
"Ficheiro .zip ou mod.txt": ".zip or mod.txt file",
"Pasta com mods": "Folder with mods",
"A procurar comboios nos mods": "Looking for trains in the mods",
"Não encontrei comboios do NIMBY Rails nesses ficheiros.": "I found no NIMBY Rails trains in those files.",
"Procurar pelo nome": "Search by name",
"mod escolhido": "mod chosen",
"mods escolhidos": "mods chosen",
"Ainda não escolheste nenhum.": "You have not chosen any yet.",
"Por confirmar: o mod não diz o que são": "To confirm: the mod does not say what they are",
"Valores estranhos no mod": "Odd values in the mod",
"composição não entra": "trainset left out",
"composições não entram": "trainsets left out",
"Nenhum mod tem esse nome.": "No mod has that name.",
"Neste projeto": "In this project",
"Nas extensões, para usar em qualquer projeto": "In the extensions, to use in any project",
"Num ficheiro .marcha": "In a .marcha file",
"Nome da extensão": "Name of the extension",
"Comboios do NIMBY Rails": "NIMBY Rails trains",
"mod sem comboios": "mod without trains",
"mods sem comboios": "mods without trains",
"mod.txt vazio": "empty mod.txt",
"mod.txt vazios": "empty mod.txt files",
"mod tem": "mod has",
"mods têm": "mods have",
"Trazer": "Bring in",
"Escolhe pelo menos um mod.": "Choose at least one mod.",
"São mais de 5000 veículos ou 2000 composições. Escolhe menos mods de cada vez.": "That is more than 5000 vehicles or 2000 trainsets. Choose fewer mods at a time.",
"Dá um nome à extensão.": "Give the extension a name.",
"Dos mods do NIMBY Rails. Confere as licenças dos autores antes de a partilhares.": "From NIMBY Rails mods. Check the authors' licences before you share it.",
"Rever conflitos": "Review conflicts",
"Nome da arrumação": "Name of the layout",
"Já há uma com esse nome.": "There is already one with that name.",
"Ainda não guardaste nenhuma. Põe as janelas como gostas, dá um nome e guarda.": "You have not saved any yet. Place the windows as you like, give it a name and save.",
"Arrumações de janelas": "Window layouts",
"Guarda as janelas, os separadores e os painéis que tens abertos. Serve em qualquer projeto.": "Saves the windows, tabs and panels you have open. Works in any project.",
"Guardar a que está aberta com o nome": "Save the open one as",
"Reforço": "Extra",
"Sem comboio": "Without a train",
"Do NIMBY Rails entram juntos o horário, o mapa e o jogo gravado, com traçado, vias e material": "The NIMBY Rails timetable, map and saved game come in together, with route, tracks and rolling stock",
"Mudas o horário no Marcha e levas uma cópia do jogo de volta": "Change the timetable in Marcha and take a copy of the game back",
"Comboios dos mods do NIMBY Rails, de um .zip ou da pasta da Steam": "Trains from NIMBY Rails mods, from a .zip or the Steam folder",
"Exportar a rede em GeoJSON, para programas de mapas": "Export the network as GeoJSON, for map programs",
"Arrumações de janelas com nome, que servem em todos os projetos": "Window layouts with a name, that work in every project",
"Separadores com a cruz em cada um e sempre do mesmo tamanho": "Tabs with a cross on each one and always the same size",
"Redes grandes mais leves a andar e a arrastar": "Large networks run and drag more smoothly",
"Tutoriais guiados com o cartão fora do caminho": "Guided tutorials with the card out of the way",
"Código com licença MIT, © 2026 João Ferreira. Letras Barlow (SIL OFL 1.1). Ícones Lucide (ISC). Descompressão zstd: fzstd, de Arjun Barrett (MIT). O formato do jogo gravado do NIMBY Rails foi estudado com o NIMBY Timetable Toolkit, de adaihappyjan (MIT). Lê e escreve o formato .fpl do FPLedit e do JTrainGraph, sem usar o código deles.": "Code under the MIT licence, © 2026 João Ferreira. Barlow typeface (SIL OFL 1.1). Lucide icons (ISC). zstd decompression: fzstd, by Arjun Barrett (MIT). The format of the NIMBY Rails saved game was studied with the NIMBY Timetable Toolkit, by adaihappyjan (MIT). Reads and writes the .fpl format of FPLedit and JTrainGraph, without using their code.",
"Vídeos com voz": "Narrated videos",
"Vídeo: o essencial": "Video: the essentials",
"Vídeo: avançado": "Video: advanced",
"Dois vídeos com voz, do primeiro horário às funções avançadas": "Two narrated videos (in Portuguese), from the first timetable to the advanced functions",
"Planta da estação no jogo": "Station plan in the game",
"Agulhas do jogo": "Switches from the game",
"Abre primeiro o jogo gravado, em Jogo do NIMBY Rails.": "Open the saved game first, in NIMBY Rails game.",
"ponta de estação": "station end",
"pontas de estação": "station ends",
"Ficaram por descrever": "Left undescribed",
"Não encontrei nenhuma estação com via dupla que desse para descrever.": "I found no station with double track that could be described.",
"Como é no jogo": "How it is in the game",
"Ver maior": "See larger",
"A planta verdadeira, com as plataformas a amarelo. Os riscos finos são as outras vias.": "The real plan, with the platforms in yellow. The thin lines are the other tracks.",
"Chega à esquerda": "Reaches the left",
"Chega à direita": "Reaches the right",
"Usar as agulhas do jogo": "Use the switches from the game",
"NIMBY Rails: resultados do jogo (.tsv)…": "NIMBY Rails: game results (.tsv)…",
"NIMBY Rails: pasta do jogo e Steam…": "NIMBY Rails: game folder and Steam…",
"Agulhas do jogo no Quadro": "Switches from the game on the Board",
"E se…? Outra frequência": "What if…? Another frequency",
"Palavras explicadas": "Words explained",
"Botões com comandos…": "Buttons with commands…",
"Semana no jogo": "Week in the game",
"vista: network, graph, timetable, board, trains, stations, checks, nodes, documents, rosters, shifts, yard, requests, challenge, punctuality, occupancy, weeks, settings, results, naming, advice, build…": "view: network, graph, timetable, board, trains, stations, checks, nodes, documents, rosters, shifts, yard, requests, challenge, punctuality, occupancy, weeks, settings, results, naming, advice, build…",
"primeira partida, por exemplo 06:00": "first departure, for example 06:00",
"Jogo e conselhos": "Game and advice",
"Falta o resultado do jogo. Escreve importResults().": "The game results are missing. Write importResults().",
"Viajam": "Travel",
"Ficam para trás": "Left behind",
"Querem ir": "Want to go",
"Não cabem": "Do not fit",
"Minutos perdidos por dia": "Minutes lost per day",
"Nenhum troço é muito mais lento do que o resto.": "No section is much slower than the rest.",
"O intervalo ou as horas não servem.": "The interval or the times do not work.",
"Madrugada": "Early morning",
"Ponta da manhã": "Morning peak",
"Meio do dia": "Middle of the day",
"Ponta da tarde": "Evening peak",
"Noite": "Night",
"Outra frequência": "Another frequency",
"Por onde começar": "Where to start",
"Quem vai para onde": "Who goes where",
"Comboios cheios": "Full trains",
"Frequência": "Frequency",
"Troços lentos": "Slow sections",
"Preços": "Prices",
"Compras": "Purchases",
"Mapa de quem quer ir para onde": "Map of who wants to go where",
"Conselhos": "Advice",
"Que conselho": "Which advice",
"E se…?": "What if…?",
"Para isto faz falta o resultado do jogo (.tsv).": "This needs the game results (.tsv).",
"Escolher o .tsv": "Choose the .tsv",
"Ver onde construir": "See where to build",
"Há mais rotações do que comboios comprados no jogo.": "There are more rosters than trains bought in the game.",
"Do que ajuda mais gente para o que ajuda menos. Muda uma coisa de cada vez, joga uns dias e volta a trazer o .tsv.": "From what helps most people to what helps fewest. Change one thing at a time, play a few days and bring the .tsv again.",
"Sem o resultado do jogo, só olho para o horário. Com o .tsv, conto também com as pessoas.": "Without the game results I only look at the timetable. With the .tsv I count the people too.",
"Não encontrei nada para melhorar com os dados que tenho.": "I found nothing to improve with the data I have.",
"Quem quer ir para onde": "Who wants to go where",
"Quem quer ir para onde, por dia": "Who wants to go where, per day",
"É uma estimativa: quem fica para trás quer ir, mais ou menos, para onde foram os que entraram na mesma estação.": "This is an estimate: those left behind want to go, more or less, where the ones who boarded at the same station went.",
"pessoas viajam": "people travel",
"ficam para trás": "are left behind",
"jogo gravado a afinar": "saved game refining it",
"jogos gravados a afinar": "saved games refining it",
"Linhas mais grossas: mais gente. Círculos maiores: mais gente fica para trás.": "Thicker lines: more people. Larger circles: more people left behind.",
"Afinar com jogos gravados": "Refine with saved games",
"A ler quem espera": "Reading who is waiting",
"pessoa somada": "person added",
"pessoas somadas": "people added",
"Esquecer os jogos somados": "Forget the added games",
"Quem espera no jogo": "Who is waiting in the game",
"Quilómetros": "Kilometres",
"Que comboios vão cheios": "Which trains run full",
"Quantas pessoas queriam ir em cada comboio, troço a troço. O risco é a lotação; a vermelho, quem não cabe.": "How many people wanted to travel on each train, section by section. The line is the capacity; in red, those who do not fit.",
"Ao longo do caminho": "Along the way",
"Onde vai mais cheio": "Where it is fullest",
"A composição certa": "The right trainset",
"A composição certa para cada serviço": "The right trainset for each service",
"A mais pequena que leva o troço mais cheio do pior comboio. Só proponho composições que estejam no projeto.": "The smallest one that carries the fullest section of the worst train. I only suggest trainsets that are in the project.",
"Tem": "Has",
"Proposta": "Suggestion",
"Plataformas curtas": "Short platforms",
"Nenhuma chega: mais comboios": "None is enough: more trains",
"Está bem": "It is fine",
"Cabe em todas": "Fits everywhere",
"Abre o jogo gravado para ver": "Open the saved game to see",
"Quantos comboios fazem falta": "How many trains are needed",
"Quantos comboios fazem falta, por parte do dia": "How many trains are needed, by part of the day",
"Há / eram precisos, com a composição de agora. A última coluna diz se a via aguenta mais, pelo método da UIC.": "There are / were needed, with the current trainset. The last column says whether the track can take more, by the UIC method.",
"A via": "The track",
"Diretos que fazem falta, transbordos demorados e serviços que valia a pena adiantar ou atrasar.": "Direct trains that are missing, slow changes, and services worth moving earlier or later.",
"A ver todas as viagens": "Looking at every trip",
"Procurar viagens más": "Look for bad trips",
"A experimentar horários": "Trying timetables",
"Experimentar deslocar serviços": "Try moving services",
"Deslocar um serviço": "Move a service",
"Viagem média antes": "Average trip before",
"Melhorar ligações": "Improve connections",
"comboio mudou": "train changed",
"comboios mudaram": "trains changed",
"Nenhum dos deslocamentos que experimentei melhora as viagens sem criar conflitos.": "None of the moves I tried improves the trips without creating conflicts.",
"Diretos que mais gente aproveitava": "Direct trains that would help most people",
"Diretos que faltam": "Missing direct trains",
"Pessoas por dia": "People per day",
"Transbordos": "Changes",
"Direto": "Direct",
"não há comboio": "there is no train",
"Quem mais viaja já tem um bom comboio direto.": "Those who travel most already have a good direct train.",
"Junta o .tsv para saber que pares têm gente.": "Add the .tsv to know which pairs have people.",
"Transbordos demorados, só pelo horário": "Slow changes, from the timetable alone",
"Espera maior": "Longest wait",
"Onde": "Where",
"Viagem média": "Average trip",
"Nenhum transbordo passa de 15 minutos.": "No change takes more than 15 minutes.",
"Onde se perde tempo": "Where time is lost",
"Compara cada troço com a velocidade normal do mesmo serviço.": "Compares each section with the normal speed of the same service.",
"Normal do serviço": "Normal for the service",
"Passagens por dia": "Trains per day",
"Nenhum troço é muito mais lento do que o resto do seu serviço.": "No section is much slower than the rest of its service.",
"Viagens lentas para a distância": "Slow trips for the distance",
"A referência é um carro: dez minutos, mais uma estrada 20% mais comprida a 80 km/h.": "The reference is a car: ten minutes, plus a road 20% longer at 80 km/h.",
"Comparar com o carro": "Compare with the car",
"Melhor comboio": "Best train",
"Referência": "Reference",
"Nenhuma viagem é muito mais lenta do que o carro.": "No trip is much slower than the car.",
"Preço por quilómetro": "Price per kilometre",
"Fazem falta o resultado do jogo (.tsv) e o jogo gravado, com os preços de cada linha.": "This needs the game results (.tsv) and the saved game, with the prices of each line.",
"Preço de referência": "Reference price",
"Preço no jogo": "Price in the game",
"O preço novo vai na próxima cópia do jogo.": "The new price goes in the next copy of the game.",
"Primeiro faltam lugares, e só depois se mexe no preço. O mínimo é o que faz cada viagem pagar a circulação. Não há preço ideal sem experimentar: sobe 10% numa linha, joga uma semana e compara.": "Seats come first, and only then the price. The minimum is what makes each trip pay for its running. There is no ideal price without trying: raise it 10% on one line, play a week and compare.",
"Mínimo": "Minimum",
"Preço verdadeiro": "Real price",
"Experimentar": "Try",
"o fixo já paga": "the fixed part already pays",
"Pôr +10%": "Set +10%",
"O preço fixo de cada linha está gravado no jogo, mas a janela dele não o mostra: não lhe toco.": "The fixed price of each line is stored in the game, but its window does not show it: I leave it alone.",
"Não tem plataformas no jogo": "Has no platforms in the game",
"Não tem sinais a menos de 1 km": "No signals within 1 km",
"Onde construir": "Where to build",
"Dou mais uma via a cada sítio com conflitos, um de cada vez, e conto o que sobra.": "I add one track to each place with conflicts, one at a time, and count what is left.",
"A experimentar obras": "Trying works",
"O horário não tem conflitos: não é preciso construir nada por causa dele.": "The timetable has no conflicts: nothing needs building because of it.",
"Obra": "Works",
"Conflitos que tira": "Conflicts removed",
"Ficam": "Left",
"Pôr no projeto": "Put in the project",
"Uma via a mais num só sítio não tira nenhum conflito. Vê antes Resolver conflitos.": "One more track at a single place removes no conflict. Try Solve conflicts first.",
"O que falta no jogo, estação a estação": "What is missing in the game, station by station",
"O que falta": "What is missing",
"Os comboios cabem em todas as plataformas onde param, e há sinais à volta das estações com três ou mais plataformas.": "The trains fit every platform where they stop, and there are signals around the stations with three or more platforms.",
"Abre o jogo gravado para comparar as plataformas com os comboios.": "Open the saved game to compare the platforms with the trains.",
"Nenhuma estação do jogo tem Depósito, Parque ou Oficina no nome: os comboios parados ficam nas plataformas.": "No station in the game has Depósito, Parque or Oficina in its name: idle trains stay at the platforms.",
"Comboios que faltam": "Missing trains",
"Uma composição por rotação. A coluna «Compradas» só conta as que vieram do jogo.": "One trainset per roster. The “Bought” column only counts those that came from the game.",
"Compradas": "Bought",
"Paradas": "Idle",
"Faltam": "Missing",
"Custam por dia": "Cost per day",
"O projeto ainda não tem composições. Traz o jogo gravado, os mods ou uma extensão.": "The project has no trainsets yet. Bring the saved game, the mods or an extension.",
"rotação ainda não diz": "roster does not yet say",
"rotações ainda não dizem": "rosters do not yet say",
"Não há rotações. Em Rotações, o Marcha faz a proposta com o mínimo de composições.": "There are no rosters. In Rosters, Marcha makes the proposal with the fewest trainsets.",
"Escreve de quantos em quantos minutos, por exemplo 30.": "Write how many minutes between trains, for example 30.",
"Escreve a primeira e a última partida, por exemplo 06:00 e 22:00.": "Write the first and last departure, for example 06:00 and 22:00.",
"São comboios a mais: escolhe um intervalo maior.": "That is too many trains: choose a longer interval.",
"Experimenta outra frequência num serviço e vê o que muda. O teu horário só se altera se carregares em Usar.": "Try another frequency on a service and see what changes. Your timetable only changes if you press Use.",
"De quantos em quantos minutos": "Minutes between trains",
"Primeira partida": "First departure",
"Última partida": "Last departure",
"Composições juntas em cada comboio": "Trainsets coupled on each train",
"Como agora": "As now",
"O dobro": "Double",
"O triplo": "Triple",
"Ver o que muda": "See what changes",
"Numa terça-feira": "On a Tuesday",
"Assim": "This way",
"Composições a andar ao mesmo tempo": "Trainsets running at the same time",
"Os comboios novos ficam sem rotação. Em Rotações, o Marcha volta a fazer a proposta.": "The new trains have no roster. In Rosters, Marcha makes the proposal again.",
"Juntar composições muda os lugares desta conta. No projeto, escolhe a composição maior em Rotações.": "Coupling trainsets changes the seats in this sum. In the project, choose the longer trainset in Rosters.",
"Horário mudado.": "Timetable changed.",
"Cadência": "Regular interval",
"Comboios a horas certas: de 30 em 30 minutos, por exemplo.": "Trains at fixed times: every 30 minutes, for example.",
"Cantão": "Block section",
"Um pedaço de via onde só pode estar um comboio de cada vez. Um sinal protege a entrada.": "A piece of track where there can only be one train at a time. A signal protects the entry.",
"Agulha": "Switch",
"O sítio onde uma via se divide em duas, ou duas se juntam.": "The place where one track splits in two, or two join.",
"O andamento de um comboio: a que horas passa em cada sítio. Um gráfico de marchas mostra-as todas.": "The run of a train: what time it passes each place. A train graph shows them all.",
"Marcha em vazio": "Empty run",
"Um comboio sem passageiros, para levar o material de um lado para o outro.": "A train without passengers, to take the stock from one place to another.",
"Minutos a mais no horário, para recuperar atrasos.": "Extra minutes in the timetable, to recover from delays.",
"O tempo entre um comboio chegar ao fim da linha e a mesma composição voltar a sair.": "The time between a train reaching the end of the line and the same trainset leaving again.",
"O dia ou a semana de uma composição: que comboios faz e onde dorme.": "The day or week of a trainset: which trains it does and where it sleeps.",
"O trabalho de uma tripulação num dia. No NIMBY Rails, é o que uma composição faz na semana.": "The work of a crew in a day. In NIMBY Rails, it is what a trainset does in the week.",
"No NIMBY Rails, as partidas que um turno segue. Nas normas de nomes, uma lista por número de comboio.": "In NIMBY Rails, the departures a shift follows. In the naming rules, one list per train number.",
"Sublinha": "Subline",
"No NIMBY Rails, uma parte de uma linha: um sentido, ou menos paragens. Copia as paragens da linha-mãe até a separares.": "In NIMBY Rails, a part of a line: one direction, or fewer stops. It copies the stops of the parent line until you separate it.",
"Uma obra desenhada e ainda não construída. O jogo mostra o preço e os choques com estradas.": "Works drawn but not built yet. The game shows the price and the clashes with roads.",
"Um comboio comprado e parado, sem horário.": "A train bought and stored, with no timetable.",
"Resguardo": "Passing loop",
"Uma via ao lado da principal, para um comboio deixar passar outro.": "A track beside the main one, to let another train pass.",
"Transbordo": "Change",
"Mudar de um comboio para outro.": "Moving from one train to another.",
"Nó": "Node",
"Uma estação onde os comboios de várias linhas se encontram à mesma hora.": "A station where trains from several lines meet at the same time.",
"Locomotivas, carruagens e automotoras.": "Locomotives, coaches and multiple units.",
"Um comboio com motor próprio, sem locomotiva.": "A train with its own engine, without a locomotive.",
"Capacidade": "Capacity",
"Quantos comboios cabem numa via. O método da UIC junta-os o mais que a segurança deixa e mede o tempo ocupado.": "How many trains fit on a track. The UIC method packs them as close as safety allows and measures the time used.",
"O ficheiro onde os operadores põem o horário para as aplicações de viagens.": "The file where operators put the timetable for travel apps.",
"A tabela de resultados que o NIMBY Rails exporta na contabilidade.": "The results table that NIMBY Rails exports from its accounting.",
"As regiões da União Europeia. PT19 é o Centro de Portugal.": "The regions of the European Union. PT19 is the Centre of Portugal.",
"Procurar uma palavra": "Search for a word",
"Nenhuma palavra com esse nome.": "No word with that name.",
"Botões com comandos": "Buttons with commands",
"Uma lista de comandos com nome, que fica na faixa em Ferramentas. Escreve um comando por linha, como no painel de Comandos.": "A named list of commands, kept on the strip under Tools. Write one command per line, as in the Commands panel.",
"Novo botão": "New button",
"Comandos, um por linha": "Commands, one per line",
"Dá um nome ao botão.": "Give the button a name.",
"Escreve pelo menos um comando.": "Write at least one command.",
"Esta linha já não está no jogo.": "This line is no longer in the game.",
"Este horário já não está no jogo.": "This timetable is no longer in the game.",
"Não sei ligar este comboio ao horário.": "I cannot link this train to the timetable.",
"Não encontrei as etiquetas deste jogo.": "I could not find the tags of this game.",
"Esta plataforma já não está no jogo.": "This platform is no longer in the game.",
"Esta plataforma é curta demais para o jogo parar lá.": "This platform is too short for the game to stop there.",
"Não consegui ler todos os horários deste jogo, e por isso não acrescento nenhum.": "I could not read every timetable in this game, so I add none.",
"Não está em nenhuma rotação: não vai na cópia. Põe-no numa rotação, em Rotações.": "It is in no roster: it does not go in the copy. Put it in one, in Rosters.",
"Já não faz as mesmas paragens da linha do jogo. Paragens diferentes são outra sublinha e outro número: cria um comboio novo com elas, e este fica como estava.": "It no longer makes the same stops as the line in the game. Different stops mean another subline and another number: create a new train with them, and this one stays as it was.",
"Não há no jogo uma linha com estas paragens, por esta ordem. Cria a linha no jogo, ou em NIMBY Rails, Criar no jogo.": "The game has no line with these stops, in this order. Create the line in the game, or use Build in the game.",
". Sai do «mothballed»": ". It leaves “mothballed”",
". Escolhe no jogo o comboio que o faz": ". Choose in the game the train that does it",
"Só esses comboios": "Only those trains",
"Só esta sublinha": "Only this subline",
"Todas as que copiam a paragem": "All that copy the stop",
"Já não espera mais do que os outros: volta a ser uma ordem só.": "It no longer waits longer than the others: it is a single order again.",
"A escrever as listas e os turnos…": "Writing the lists and shifts…",
"Não há nada para criar: as linhas e os turnos já estão no jogo.": "There is nothing to create: the lines and shifts are already in the game.",
"Mapa das vias escolhidas": "Map of the chosen tracks",
"Criar no jogo": "Build in the game",
"1. Vias e estações": "1. Tracks and stations",
"2. Linhas e turnos": "2. Lines and shifts",
"Passo": "Step",
"Primeiro traz um horário com as posições das estações, por exemplo de um GTFS.": "First bring a timetable with the positions of the stations, for example from a GTFS.",
"Do horário às vias": "From the timetable to the tracks",
"Procuro no mapa as vias por onde passam estes comboios. Trago também a segunda via, os resguardos e as vias das estações, e escrevo tudo como blueprint numa cópia do teu jogo. És tu que mandas construir.": "I look on the map for the tracks these trains use. I also bring the second track, the passing loops and the station tracks, and write it all as a blueprint in a copy of your game. You decide when to build.",
"As estações deste projeto não têm posição no mapa. Importa o GTFS, ou escreve as posições em Estações.": "The stations in this project have no position on the map. Import the GTFS, or write the positions in Stations.",
"Que linhas": "Which lines",
"De onde vêm as vias": "Where the tracks come from",
"Do mapa do jogo, sem internet": "From the game’s own map, no internet",
"Do OpenStreetMap, com internet": "From OpenStreetMap, with internet",
"Procurar as vias": "Find the tracks",
"Estas estações não têm posição no mapa.": "These stations have no position on the map.",
"A procurar as vias": "Finding the tracks",
"A ler o mapa do jogo…": "Reading the game’s map…",
"A perguntar ao OpenStreetMap…": "Asking OpenStreetMap…",
"Não encontrei nenhuma via nesta zona.": "I found no track in this area.",
"A seguir as linhas…": "Following the lines…",
"Carrega em cima de uma via.": "Click on a track.",
"Não achei caminho": "No way found",
"Usar o tracejado": "Use the dashed one",
"Carrega no mapa…": "Click on the map…",
"Marcar por onde passa": "Mark where it passes",
"Tirar os pontos": "Remove the points",
"Está bem assim": "It is fine like this",
"de via": "of track",
"Para veres primeiro": "To check first",
"Achei um caminho para todos os troços, sem dúvidas.": "I found a way for every section, with no doubts.",
"O que vem com o caminho": "What comes with the way",
"Vias até (m do caminho)": "Tracks within (m of the way)",
"Nas estações, até (m)": "At stations, within (m)",
"Plataformas com (m)": "Platforms of (m)",
"Parques e oficinas até (km)": "Yards and depots within (km)",
"Vias de parque à volta do caminho": "Yard tracks around the way",
"Tipo de via": "Track type",
"Conforme a velocidade": "According to the speed",
"Pôr os limites de velocidade do mapa": "Set the speed limits from the map",
"Parques e oficinas perto": "Yards and depots nearby",
"de vias": "of tracks",
"sem ligação ao caminho": "not connected to the way",
"Plataformas de cada estação": "Platforms of each station",
"Criar a cópia do jogo": "Create the copy of the game",
"Blueprint para os mods": "Blueprint for the mods folder",
"Só o blueprint (.nrclip)": "Only the blueprint (.nrclip)",
"Escolher outras linhas": "Choose other lines",
"A cópia leva as vias e as estações. O blueprint da pasta de mods leva só as vias.": "The copy takes the tracks and the stations. The blueprint in the mods folder takes only the tracks.",
"A escrever as vias": "Writing the tracks",
"Cópia gravada. Abre-a no jogo, vê os choques com estradas, constrói o blueprint e grava. Depois volta aqui, ao passo 2.": "Copy saved. Open it in the game, check the clashes with roads, build the blueprint and save. Then come back here, to step 2.",
"A escrever o blueprint": "Writing the blueprint",
"As linhas, com tudo construído": "The lines, with everything built",
"Escolhe o jogo que gravaste depois de construir. Ligo cada estação do horário à do jogo e escrevo o que falta: as linhas, uma lista por número de comboio e um turno por rotação.": "Choose the game you saved after building. I link each station of the timetable to the one in the game and write what is missing: the lines, one list per train number and one shift per roster.",
"Este jogo ainda não tem estações. Faz primeiro o passo 1 e constrói.": "This game has no stations yet. Do step 1 first and build.",
"Não está no jogo": "Not in the game",
"ponto de via por construir": "track point not built yet",
"pontos de via por construir": "track points not built yet",
"linha nova": "new line",
"linhas novas": "new lines",
"Estações por ligar": "Stations to link",
"Os comboios que lá param ficam de fora.": "The trains that stop there are left out.",
"As linhas que vou criar": "The lines I will create",
"Todas as linhas deste horário já estão no jogo. Escrevo só as listas e os turnos.": "Every line in this timetable is already in the game. I write only the lists and the shifts.",
"Comprimento do comboio (m)": "Train length (m)",
"Em via dupla, os comboios vão pela esquerda.": "On double track, trains run on the left.",
"Em via dupla, os comboios vão pela direita. Muda-se em Definições, Circulação.": "On double track, trains run on the right. Change it in Settings, Running.",
"Criar a cópia com linhas e turnos": "Create the copy with lines and shifts",
"Outro jogo gravado": "Another saved game",
"Escreve o comprimento do comboio em metros, entre 10 e 800.": "Write the train length in metres, between 10 and 800.",
"A escrever as linhas": "Writing the lines",
"A cópia está pronta": "The copy is ready",
"linha e sublinha": "line or subline",
"linhas e sublinhas": "lines and sublines",
"Escreve na cópia do jogo: listas por número de comboio, turnos novos, plataformas, comboios, dias e tempos de paragem": "Writes in the copy of the game: lists by train number, new shifts, platforms, trains, days and dwell times",
"Resultados do jogo (.tsv): atrasos, pessoas, lotação e dinheiro, com uma folha por semana": "Game results (.tsv): delays, people, occupancy and money, with one sheet per week",
"Conselhos: quem quer ir para onde, que comboios vão cheios e quantos fazem falta": "Advice: who wants to go where, which trains run full and how many are needed",
"E se…? Experimenta outra frequência e compara antes de mudar": "What if…? Try another frequency and compare before changing",
"Do horário às vias: cria as vias e as estações no jogo, em blueprint, e depois as linhas e os turnos": "From the timetable to the tracks: creates tracks and stations in the game, as a blueprint, and then the lines and shifts",
"Nomes e etiquetas do jogo com regras tuas": "Names and tags of the game with your own rules",
"As plataformas e as agulhas de cada estação, tal como estão no jogo": "The platforms and switches of each station, just as they are in the game",
"Aviso quando o jogo grava uma exportação, no Windows": "A notice when the game saves an export, on Windows",
"Botões teus, cada um com uma lista de comandos": "Your own buttons, each with a list of commands",
"Um grupo de tutoriais só para o NIMBY Rails": "A group of tutorials just for NIMBY Rails",
"Horas de passagem pela marcha": "Passing times from the running times",
"Onde o comboio não pára, a hora conta com o arranque e a travagem, em vez de uma média. Há menos avisos leves.": "Where a train does not stop, its time counts acceleration and braking, instead of an average. There are fewer light warnings.",
"Como um comboio a sério": "Like a real train",
"Como no NIMBY Rails": "As in NIMBY Rails",
"No jogo não contam as rampas nem a resistência. Onde o jogo já disse quanto demora, vale o que ele disse.": "In the game, gradients and resistance do not count. Where the game has already said how long it takes, that is what counts.",
"Material parado demais, a partir de": "Stock idle for too long, from",
"Avisos do jogo: intervalos, material parado e rotações sem comboio": "Game warnings: intervals, idle stock and rosters without a train",
"Código com licença MIT, © 2026 João Ferreira. Letras Barlow (SIL OFL 1.1). Ícones Lucide (ISC). Descompressão zstd: fzstd, de Arjun Barrett (MIT). Azulejos MLT: @maplibre/mlt, do MapLibre (MIT ou Apache 2.0). Mapas © contribuidores do OpenStreetMap (ODbL). O formato do jogo gravado do NIMBY Rails foi estudado com o NIMBY Timetable Toolkit, de adaihappyjan (MIT), e o dos blueprints com o Turnout, de Alex Sørlie (MIT). O NIMBY Timetable Planner inspirou parte dos resultados e dos conselhos, com autorização do autor. Lê e escreve o formato .fpl do FPLedit e do JTrainGraph, sem usar o código deles.": "MIT licensed code, © 2026 João Ferreira. Barlow typeface (SIL OFL 1.1). Lucide icons (ISC). zstd decompression: fzstd, by Arjun Barrett (MIT). MLT tiles: @maplibre/mlt, by MapLibre (MIT or Apache 2.0). Maps © OpenStreetMap contributors (ODbL). The NIMBY Rails saved game format was studied with the NIMBY Timetable Toolkit, by adaihappyjan (MIT), and the blueprint format with Turnout, by Alex Sørlie (MIT). The NIMBY Timetable Planner inspired part of the results and the advice, with its author’s permission. Reads and writes the .fpl format of FPLedit and JTrainGraph, without using their code.",
"Alterar o jogo": "Change the game",
"Aconselhar": "Advise",
"Construir": "Build",
"Resultados (.tsv)": "Results (.tsv)",
"Pasta do jogo": "Game folder",
"Agulhas no Quadro": "Switches on the Board",
"Palavras": "Words",
"Os meus botões": "My buttons",
"Os teus botões com comandos": "Your own buttons with commands",
"O que aconteceu no jogo": "What happened in the game",
"Que comboios fazem falta": "Which trains are needed",
"Experimentar outra frequência": "Try another frequency",
"Nomes e etiquetas no jogo": "Names and tags in the game",
"Um jogo novo a partir do horário": "A new game from the timetable",
"Resultados do Vale": "Results of the Vale",
"Traz o jogo e os resultados": "Bring the game and the results",
"No jogo, em Company and Accounting, exporta a contabilidade (.tsv). Aqui, escolhe-a junto com o horário e o jogo gravado. «Faz por mim» usa o exemplo inventado.": "In the game, in Company and Accounting, export the accounts (.tsv). Here, choose it together with the timetable and the saved game. “Do it for me” uses the made-up example.",
"Vê os dias": "See the days",
"Quantas pessoas entraram, quantas desistiram e quanto atraso houve. Em cima escolhes os dias: todos, os úteis, o fim de semana ou um só.": "How many people boarded, how many gave up and how much delay there was. At the top you choose the days: all, weekdays, the weekend or just one.",
"Vê onde se desiste": "See where people give up",
"Escolhe Estações. Enseada e Serra Nova são as que mais gente deixam para trás: os comboios saem de lá cheios.": "Choose Stations. Cove and New Ridge leave most people behind: trains leave from there full.",
"Compara com o que o Marcha previa": "Compare with what Marcha expected",
"Em Previsto vês, estação a estação, os conflitos do horário ao lado do atraso que o jogo teve.": "In Expected you see, station by station, the conflicts of the timetable beside the delay the game had.",
"Imprime a semana": "Print the week",
"A Folha da semana cabe numa página: pessoas, atrasos, dinheiro e o que piorou desde a semana anterior.": "The Sheet of the week fits on one page: people, delays, money and what got worse since the week before.",
"Conselhos para o Vale": "Advice for the Vale",
"Os conselhos precisam do .tsv, para contarem com as pessoas. «Faz por mim» usa o exemplo inventado.": "The advice needs the .tsv, to count the people. “Do it for me” uses the made-up example.",
"A lista vai do que ajuda mais gente para o que ajuda menos. Cada linha tem um botão que te leva aos números.": "The list goes from what helps most people to what helps fewest. Each line has a button that takes you to the numbers.",
"Escolhe Quem vai para onde. As linhas mais grossas levam mais gente. Os círculos maiores são as estações onde mais gente fica para trás.": "Choose Who goes where. The thicker lines carry more people. The larger circles are the stations where most people are left behind.",
"Escolhe Comboios cheios. O risco preto é a lotação. A vermelho está quem não cabe, troço a troço.": "Choose Full trains. The black line is the capacity. In red are those who do not fit, section by section.",
"Quantos fazem falta": "How many are needed",
"Escolhe Frequência. Cada par de números diz quantos comboios há e quantos eram precisos nessa parte do dia.": "Choose Frequency. Each pair of numbers says how many trains there are and how many were needed in that part of the day.",
"E se houvesse mais comboios?": "What if there were more trains?",
"Traz um horário": "Bring a timetable",
"Serve qualquer projeto com comboios. «Faz por mim» usa a rede do Vale.": "Any project with trains will do. “Do it for me” uses the Vale network.",
"Abre E se…?": "Open What if…?",
"Está na faixa, em NIMBY Rails, Aconselhar. Escolhe o serviço que queres experimentar.": "It is on the strip, in NIMBY Rails, Advise. Choose the service you want to try.",
"Vê o que muda": "See what changes",
"Escreve de quantos em quantos minutos e carrega em Ver o que muda. A tabela põe o teu horário ao lado do outro. O teu ainda não mudou.": "Write how many minutes between trains and press See what changes. The table puts your timetable beside the other one. Yours has not changed yet.",
"Usa, ou cancela": "Use it, or cancel",
"Usar troca os comboios desse sentido. Se não gostares, Anular repõe-nos.": "Use replaces the trains in that direction. If you do not like it, Undo brings them back.",
"Nomes e etiquetas": "Names and tags",
"Traz o jogo": "Bring the game",
"Os nomes que se mudam são os do jogo gravado: linhas, listas, turnos, comboios e estações. «Faz por mim» usa o exemplo inventado.": "The names that change are those of the saved game: lines, lists, shifts, trains and stations. “Do it for me” uses the made-up example.",
"Vê o que não segue as regras": "See what does not follow the rules",
"Cada linha diz o nome de agora e o que as regras propõem. Podes escrever outro. Só muda o que aceitares.": "Each line gives the current name and what the rules suggest. You can write another. Only what you accept changes.",
"Vê as regras": "See the rules",
"Escolhe Regras. Podes mudar os números de cada tipo de comboio, os códigos e as zonas. Ficam guardadas neste projeto.": "Choose Rules. You can change the numbers of each kind of train, the codes and the zones. They are kept in this project.",
"Leva tudo para o jogo": "Take it all to the game",
"O que aceitares aparece em Jogo do NIMBY Rails, junto com o resto. Vai na próxima cópia.": "What you accept appears in NIMBY Rails game, with everything else. It goes in the next copy.",
"Abre Criar no jogo": "Open Build in the game",
"Está na faixa, em NIMBY Rails, Construir. Serve qualquer horário com as estações no mapa, como o de um GTFS.": "It is on the strip, in NIMBY Rails, Build. Any timetable with its stations on the map will do, such as one from a GTFS.",
"Procura as vias": "Find the tracks",
"Escolhe as linhas e carrega em Procurar as vias. No Windows vêm do mapa do próprio jogo. No site e no Android vêm do OpenStreetMap, e é preciso internet.": "Choose the lines and press Find the tracks. On Windows they come from the game’s own map. On the site and on Android they come from OpenStreetMap, and you need internet.",
"Revê o mapa": "Check the map",
"A azul está o que vai ser construído, a amarelo as plataformas. Um tracejado vermelho é outro caminho parecido: escolhe qual dos dois. Podes também marcar um ponto por onde o comboio passa.": "In blue is what will be built, in yellow the platforms. A red dashed line is another similar way: choose one of the two. You can also mark a point where the train passes.",
"Constrói no jogo": "Build in the game",
"Criar a cópia do jogo põe tudo em blueprint. Abre-a no NIMBY Rails, vê os choques com estradas, constrói, põe sinais e grava.": "Create the copy of the game puts it all in as a blueprint. Open it in NIMBY Rails, check the clashes with roads, build, add signals and save.",
"Volta para o passo 2": "Come back for step 2",
"Escolhe o jogo que gravaste. O Marcha liga as estações pelo nome e escreve as linhas, uma lista por comboio e um turno por rotação.": "Choose the game you saved. Marcha links the stations by name and writes the lines, one list per train and one shift per roster.",
"Abre Os meus botões": "Open My buttons",
"Está em Ferramentas, no fim da faixa. Cada botão é uma lista de comandos com um nome.": "It is in Tools, at the end of the strip. Each button is a named list of commands.",
"Escreve um": "Write one",
"Carrega em Novo botão. Dá-lhe um nome e escreve um comando por linha, como no painel de Comandos: solveAll() e depois open(graph).": "Press New button. Give it a name and write one command per line, as in the Commands panel: solveAll() and then open(graph).",
"Resolver e ver": "Solve and see",
"O botão está na faixa, em Ferramentas. Um toque e corre tudo. Se um comando falhar, pára aí e diz qual foi.": "The button is on the strip, in Tools. One press runs everything. If a command fails, it stops there and says which one.",
"Não consegui ler as vias deste jogo.": "I could not read the tracks of this game.",
"Não encontrei neste jogo o sítio para escrever. Constrói nele uma estação e uma linha, grava e tenta outra vez.": "I could not find where to write in this game. Build a station and a line in it, save and try again.",
"Não encontrei neste jogo o sítio para escrever. Constrói nele uma linha, grava e tenta outra vez.": "I could not find where to write in this game. Build a line in it, save and try again.",
"Não consegui ler as estações deste jogo.": "I could not read the stations of this game.",
"Não consegui ler as linhas deste jogo.": "I could not read the lines of this game.",
"Não consegui ler os comboios deste jogo.": "I could not read the trains of this game.",
"horário": "timetable",
"Não consegui ler o estado das estações deste jogo.": "I could not read the state of the stations in this game.",
"o jogo gravado é mais antigo ou mais novo do que o horário. Grava, exporta e importa os dois.": "the saved game is older or newer than the timetable. Save, export and import both.",
"a lista tem ordens empilhadas.": "the list has stacked orders.",
"Resultado (.tsv)": "Results (.tsv)",
"Diz onde houve atrasos, quem ficou para trás e o que rende cada linha.": "Says where there were delays, who was left behind and what each line earns.",
"Deixou de existir.": "No longer exists.",
"É novo.": "It is new.",
"Preço": "Price",
"ninguém": "nobody",
"Foi para «mothballed».": "Went to “mothballed”.",
"Saiu do «mothballed».": "Left “mothballed”.",
"Estação sem nome próprio": "Station without its own name",
"o nome do mapa": "the name on the map",
"Etiqueta": "Tag",
"Menos": "Fewer",
"Dois jogos": "Two games",
"Espera mais numa estação": "Waits longer at a station",
"Turnos novos": "New shifts",
"Quem faz o turno": "Who does the shift",
"Tempo de paragem da linha": "Dwell time of the line",
"Plataformas": "Platforms",
"O que ver": "What to see",
"O que mudou entre dois jogos gravados": "What changed between two saved games",
"Escolher outro": "Choose another",
"Escolher o segundo jogo": "Choose the second game",
"Qual": "Which",
"Está tudo igual: linhas, listas, turnos, comboios, estações e etiquetas.": "Everything is the same: lines, lists, shifts, trains, stations and tags.",
"comboio comprado": "train bought",
"comboios comprados": "trains bought",
"Quem faz cada rotação": "Who does each roster",
"Troca o comboio de uma rotação e a cópia troca-o no turno do jogo. Se estiver em «mothballed», sai de lá. O Marcha não compra comboios.": "Change the train of a roster and the copy changes it in the shift of the game. If it is “mothballed”, it leaves there. Marcha does not buy trains.",
"Viagens por semana": "Trips per week",
"Comboio do jogo": "Train in the game",
"· parado": "· idle",
"Trocar o comboio": "Change the train",
"Turno no jogo": "Shift in the game",
"Sem turno": "No shift",
"Parado («mothballed»)": "Idle (“mothballed”)",
"A seguir o horário": "Following the timetable",
"Este jogo não tem linhas.": "This game has no lines.",
"Plataforma no jogo": "Platform in the game",
"Paragens das linhas do jogo": "Stops of the lines in the game",
"É uma sublinha. As paragens marcadas com «Copia» seguem a linha-mãe, e uma mudança aqui muda-as em todas as que copiam.": "This is a subline. Stops marked “Copy” follow the parent line, and a change here changes them on all that copy them.",
"É uma linha-mãe: o que mudares aqui muda nas sublinhas que a copiam.": "This is a parent line: what you change here changes in the sublines that copy it.",
"Também pode usar": "It can also use",
"Copia": "Copy",
"· curta": "· short",
"Plataforma principal": "Main platform",
"Se a principal estiver ocupada, o jogo escolhe uma destas.": "If the main one is taken, the game chooses one of these.",
"Usar estas": "Use these",
"Todas as que copiam": "All that copy",
"Até onde vai a mudança": "How far the change goes",
"Até onde vai a paragem": "How far the stop goes",
"O ficheiro original não se altera. O que não aparecer aqui passa como está.": "The original file is not changed. What does not appear here goes through as it is.",
"Muda a hora, os dias ou o tempo de paragem de um comboio, põe um comboio novo numa rotação, ou troca quem a faz. O que mudares aparece aqui.": "Change the time, the days or the dwell time of a train, put a new train in a roster, or change who does it. What you change appears here.",
"A linha-mãe não leva barras.": "The parent line has no slashes.",
"sem código": "no code",
"O código é SERVIÇO-DESTINO, como U-COB.": "The code is SERVICE-DESTINATION, like U-COB.",
"e de": "and of",
"A sublinha é a linha-mãe, uma barra e ORIGEM-DESTINO.": "The subline is the parent line, a slash and ORIGIN-DESTINATION.",
"O nome diz que é um horário e de que linha.": "The name says it is a timetable and of which line.",
"O turno é da linha, e não do comboio.": "The shift belongs to the line, not to the train.",
"A lista chama-se pelo número do comboio.": "The list is named after the train number.",
"O nome é LETRAS SÉRIE NÚMERO, e a série tem de estar nas regras.": "The name is LETTERS SERIES NUMBER, and the series has to be in the rules.",
"O nome longo é LETRAS SÉRIE NÚMERO; o curto é a série mais o número.": "The long name is LETTERS SERIES NUMBER; the short one is the series plus the number.",
"A barra só serve para as sublinhas.": "The slash is only for sublines.",
"Um depósito chama-se Depósito de…": "A depot is called Depósito de…",
"Há outra estação com este nome.": "There is another station with this name.",
"Depósito": "Depot",
"Cruzamento": "Junction",
"Interface": "Interchange",
"Etiquetas": "Tags",
"etiqueta muda": "tag changes",
"etiquetas mudam": "tags change",
"Nomes": "Names",
"Isto é para projetos do NIMBY Rails": "This is for NIMBY Rails projects",
"Importa o horário e o jogo gravado. Depois o Marcha mostra os nomes que não seguem as tuas regras e põe as etiquetas por ti.": "Import the timetable and the saved game. Then Marcha shows the names that do not follow your rules and puts the tags on for you.",
"As regras dos nomes estão desligadas": "The naming rules are off",
"Cada projeto tem as suas. Começa pelo modelo, inspirado na CP, e muda o que quiseres: serviços, códigos das estações, séries e a árvore de etiquetas.": "Each project has its own. Start from the template, inspired by CP, and change what you want: services, station codes, series and the tag tree.",
"Começar com o modelo": "Start with the template",
"Regras dos nomes": "Naming rules",
"Por corrigir": "To correct",
"O que vai para o jogo": "What goes to the game",
"As regras deste projeto": "The rules of this project",
"Uma por linha. Ficam gravadas no ficheiro do projeto.": "One per line. They are kept in the project file.",
"Códigos das estações": "Station codes",
"Primeiro número de cada linha": "First number of each line",
"Árvore de etiquetas, com dois espaços por nível": "Tag tree, with two spaces per level",
"Etiquetas que mudam de nome": "Tags that change name",
"Turnos": "Shifts",
"Horários": "Timetables",
"Dar a cada estação a zona NUTS onde fica": "Give each station the NUTS zone where it is",
"Voltar ao modelo": "Back to the template",
"Voltar às regras do modelo?": "Go back to the rules of the template?",
"As que escreveste neste projeto perdem-se.": "The ones you wrote in this project are lost.",
"Desligar as regras": "Turn the rules off",
"Falta o jogo gravado": "The saved game is missing",
"Etiquetas do jogo": "Tags from the game",
"Etiquetas que as regras dão a cada coisa": "Tags the rules give to each thing",
"A zona sai da terra conhecida mais próxima: confirma as que ficam perto de outra região. O Marcha só acrescenta etiquetas; as que já lá estão ficam.": "The zone comes from the nearest known town: check the ones close to another region. Marcha only adds tags; those already there stay.",
"Já vão na cópia": "Already in the copy",
"Pôr estas etiquetas": "Put these tags",
"Não pôr": "Do not put",
"Nomes do jogo": "Names in the game",
"nome não segue": "name does not follow",
"nomes não seguem": "names do not follow",
"Os nomes seguem todos as regras": "All the names follow the rules",
"Só muda o que aceitares, e só na cópia do jogo.": "Only what you accept changes, and only in the copy of the game.",
"nome aceite": "name accepted",
"nomes aceites": "names accepted",
"Esquecer os aceites": "Forget the accepted ones",
"Com proposta": "With a suggestion",
"Aceitar todos": "Accept all",
"Hoje": "Now",
"Passa a": "Becomes",
"Aceitar": "Accept",
"Só tu sabes": "Only you know",
"O mapa do jogo está comprimido de uma maneira que não conheço.": "The game’s map is compressed in a way I do not know.",
"Este ficheiro não é o mapa do NIMBY Rails.": "This file is not the NIMBY Rails map.",
"O mapa deste jogo não é do tipo que eu leio. Usa o OpenStreetMap.": "This game’s map is not of the kind I can read. Use OpenStreetMap.",
"Não consegui abrir o leitor do mapa do jogo.": "I could not open the reader for the game’s map.",
"Não consegui ler o mapa do jogo.": "I could not read the game’s map.",
"É área a mais de uma vez. Escolhe menos linhas.": "That is too large an area at once. Choose fewer lines.",
"Não há vias perto: a estação fica por fazer.": "There are no tracks nearby: the station is left to do.",
"As agulhas não deixam lugar para uma plataforma: faz esta estação no jogo.": "The switches leave no room for a platform: make this station in the game.",
"Isto não é o ficheiro de resultados do NIMBY Rails (.tsv).": "This is not the NIMBY Rails results file (.tsv).",
"Este ficheiro de resultados não tem nenhum dia completo. Joga um dia inteiro e exporta outra vez.": "This results file has no complete day. Play a whole day and export again.",
"Resultado do jogo": "Game results",
"os dois": "both",
"só o Marcha": "only Marcha",
"só o jogo": "only the game",
"A rotação tem viagens, mas não diz que composição as faz.": "The roster has trips, but does not say which trainset does them.",
"Resumo": "Summary",
"Previsto e acontecido": "Expected and happened",
"Média dos dias úteis": "Average of weekdays",
"Média dos fins de semana": "Average of weekends",
"Ainda não há resultados do jogo": "There are no game results yet",
"No NIMBY Rails, abre Company and Accounting e exporta a contabilidade (.tsv). Aqui vês onde houve atrasos, quem ficou para trás e quanto rende cada linha.": "In NIMBY Rails, open Company and Accounting and export the accounts (.tsv). Here you see where there were delays, who was left behind and what each line earns.",
"Resultado no jogo": "Results in the game",
"Resultado": "Results",
"Folha da semana": "Sheet of the week",
"Juntar outro .tsv": "Add another .tsv",
"O que aconteceu, por dia": "What happened, per day",
"pessoas entraram em comboios": "people boarded trains",
"desistiram ou ninguém as levou": "gave up or nobody took them",
"das partidas foram com o comboio cheio": "of departures were with a full train",
"de atraso médio por paragem": "of average delay per stop",
"de saldo por dia": "of balance per day",
"de compensações por dia": "of compensation per day",
"Entraram": "Boarded",
"Desistiram": "Gave up",
"Atrasos por dia, em minutos": "Delays per day, in minutes",
"Chegadas atrasadas": "Late arrivals",
"Onde se desiste mais": "Where most people give up",
"Desistem por dia": "Give up per day",
"Entram por dia": "Board per day",
"Onde há mais atraso": "Where there is most delay",
"Minutos por dia": "Minutes per day",
"Por paragem": "Per stop",
"Estação a estação, por dia": "Station by station, per day",
"Desistiram junta quem nunca teve um comboio que servisse e quem se perdeu a meio da viagem. O jogo paga uma compensação por cada um.": "Gave up adds those who never had a train that suited them and those who got lost halfway. The game pays compensation for each one.",
"Chegaram": "Arrived",
"Partidas": "Departures",
"Cheias": "Full",
"Atraso por paragem": "Delay per stop",
"Compensações": "Compensation",
"Quanto rende cada linha, por dia": "What each line earns, per day",
"Pessoas para pagar a viagem: quantas têm de entrar para os bilhetes cobrirem a circulação. A compra dos comboios não conta.": "People to pay for the trip: how many have to board for the tickets to cover the running. Buying the trains does not count.",
"Pessoas": "People",
"Bilhetes": "Tickets",
"Saldo": "Balance",
"Viagens": "Trips",
"Custo da viagem": "Cost of the trip",
"Bilhete médio": "Average ticket",
"Pessoas para a pagar": "People to pay for it",
"As linhas sem viagens são as que não vieram na importação.": "Lines without trips are those that did not come in the import.",
"Comboio a comboio, por dia": "Train by train, per day",
"A andar": "Moving",
"Parado nas estações": "Stopped at stations",
"Parado em sinais": "Stopped at signals",
"O que o Marcha previa e o que o jogo teve": "What Marcha expected and what the game had",
"O .tsv só diz os atrasos por estação, e não por linha: comparo estação a estação. Conta como atraso a partir de 20 segundos por paragem.": "The .tsv only gives delays by station, not by line: I compare station by station. It counts as a delay from 20 seconds per stop.",
"estações em que os dois dizem o mesmo": "stations where both say the same",
"com atraso só no jogo": "with a delay only in the game",
"com conflito só no Marcha": "with a conflict only in Marcha",
"Atraso no jogo, por dia": "Delay in the game, per day",
"Quem o diz": "Who says so",
"Atraso só no jogo costuma ser um sinal, um cruzamento ou uma subida de passageiros que o Marcha não conhece. Conflito só no Marcha: o jogo trocou de plataforma ou tinha folga.": "A delay only in the game is usually a signal, a crossing or passengers boarding that Marcha does not know about. A conflict only in Marcha: the game changed platform or had slack.",
"Contas por etiqueta": "Accounts by tag",
"Das linhas": "Of lines",
"Das estações": "Of stations",
"Dos comboios": "Of trains",
"Etiquetas de quê": "Tags of what",
"Grupo": "Group",
"Quantas": "How many",
"No jogo, estas ainda não têm etiquetas. Podes pô-las em Nomes e etiquetas.": "In the game, these have no tags yet. You can put them on in Names and tags.",
"Quem tem duas etiquetas conta nas duas. Para somar por serviço usa as linhas; por zona, as estações.": "Anything with two tags counts in both. To add up by service use the lines; by zone, the stations.",
"Uma folha": "One sheet",
"Ainda não há resultados do jogo. Junta o .tsv em Resultado no jogo.": "There are no game results yet. Add the .tsv in Results in the game.",
"Por dia, em média": "Per day, on average",
"Pessoas que entraram": "People who boarded",
"Pessoas que desistiram": "People who gave up",
"Partidas com o comboio cheio": "Departures with a full train",
"Minutos de atraso": "Minutes of delay",
"Linhas que mais rendem": "Lines that earn most",
"Bilhetes por dia": "Tickets per day",
"▲ melhorou, ▼ piorou.": "▲ better, ▼ worse.",
"Quantas vias tem cada troço?": "How many tracks has each section?",
"Um GTFS não diz quantas vias há, nem os limites de velocidade. O registo europeu da infraestrutura diz, em boa parte da Europa. Precisas de internet.": "A GTFS does not say how many tracks there are, or the speed limits. The European register of infrastructure does, in a good part of Europe. You need internet.",
"Ver no registo": "See in the register",
"Exportação nova do jogo": "New export from the game",
"Trazer para este projeto": "Bring into this project",
"O ficheiro já não está lá.": "The file is no longer there.",
"A pasta do jogo": "The game folder",
"Só na aplicação de Windows. No site e no Android, escolhe os ficheiros do jogo em NIMBY Rails, Horário, mapa e jogo.": "Only in the Windows app. On the site and on Android, choose the game files in NIMBY Rails, Timetable, map and game.",
"Ainda não escolheste a pasta. O jogo costuma usar Saved Games, Weird and Wry, NIMBY Rails.": "You have not chosen the folder yet. The game usually uses Saved Games, Weird and Wry, NIMBY Rails.",
"A pasta do NIMBY Rails": "The NIMBY Rails folder",
"Escolher a pasta": "Choose the folder",
"Deixar de vigiar": "Stop watching",
"Avisar quando o jogo gravar uma exportação": "Tell me when the game saves an export",
"Somar quem espera nas estações sempre que o jogo gravar": "Add up who is waiting at stations every time the game saves",
"Abrir o Marcha com o jogo": "Open Marcha with the game",
"Na Steam: botão direito no NIMBY Rails, Propriedades, Opções de arranque. Cola lá esta linha. O Marcha não muda a Steam por ti.": "On Steam: right-click NIMBY Rails, Properties, Launch options. Paste this line there. Marcha does not change Steam for you.",
"Copiar a linha": "Copy the line",
"Linha copiada.": "Line copied.",
"Liga as regras": "Turn the rules on",
"Cada projeto tem as suas regras. Começar com o modelo traz umas inspiradas na CP, que depois mudas à tua vontade.": "Each project has its own rules. Start with the template brings some inspired by CP, which you then change as you like.",
"agulhas": "switches",
"agulha": "switch",
"sublinha": "subline",
"sublinhas": "sublines",
"Comboio de referência": "Reference train",
"Usar também nas sublinhas": "Use on the sublines too",
"O jogo calcula a velocidade e os tempos entre estações com o comboio de referência. Uma sublinha pode ter um diferente do da linha-mãe.": "The game works out the speed and the times between stations with the reference train. A subline can have a different one from its parent line.",
"Nenhum: escolho no jogo": "None: I will choose in the game",
"É com ele que o jogo calcula a velocidade e os tempos entre estações. Uma linha ou uma sublinha pode ter outro: escolhe-o na tabela.": "The game uses it to work out the speed and the times between stations. A line or a subline can have another one: choose it in the table.",
"Este jogo ainda não tem comboios comprados. Se comprares um antes deste passo, podes pô-lo como comboio de referência das linhas.": "This game has no trains bought yet. If you buy one before this step, you can set it as the reference train of the lines.",
"O de cima": "The one above",
"O da linha": "Same as the line",
"Comprimento dos comboios sem referência (m)": "Length of trains with no reference (m)",
"Linhas que ficam com o nome que têm, por palavras": "Lines that keep their name, by words",
"Corrigir os tempos com o jogo": "Correct the times with the game",
"Corrigir os tempos com o jogo…": "Correct the times with the game…",
"Tempos do jogo": "Game times",
"A comparar os tempos": "Comparing the times",
"Nenhum comboio deste projeto faz as mesmas paragens de uma linha deste jogo.": "No train of this project makes the same stops as a line in this game.",
"Os tempos já são iguais aos do jogo.": "The times are already the same as in the game.",
"Tempos corrigidos. Vê nas Verificações se apareceu algum conflito.": "Times corrected. Look in Checks for any new conflict.",
"Depois de abrires a cópia no jogo, grava-a lá e traz os tempos que o jogo calculou.": "After you open the copy in the game, save it there and bring the times the game worked out.",
"No Marcha": "In Marcha",
"Corrigir": "Correct",
"Escolher via a via": "Choose track by track",
"Toca numa via cinzenta para a juntar, ou numa azul para a tirar. Vai de uma agulha à outra, até 400 m para cada lado.": "Tap a grey track to add it, or a blue one to remove it. It goes from one switch to the next, up to 400 m each way.",
"Falta uma via, ou há uma a mais? Muda-a tu no mapa.": "Is a track missing, or one too many? Change it yourself on the map.",
"Juntar ou tirar vias": "Add or remove tracks",
"Já está": "Done",
"Voltar à escolha do Marcha": "Back to Marcha’s choice",
"Para lá das pontas, pelo menos (m)": "Beyond the end stations, at least (m)",
"Guardar o blueprint": "Save the blueprint",
"Nome do blueprint": "Name of the blueprint",
"Crio uma pasta com este nome dentro da pasta mods do NIMBY Rails.": "I create a folder with this name inside the NIMBY Rails mods folder.",
"Vem num .zip, já dentro de uma pasta com este nome. Arrasta essa pasta para a pasta mods do NIMBY Rails.": "It comes in a .zip, already inside a folder with this name. Drag that folder into the NIMBY Rails mods folder.",
"Escreve um nome.": "Write a name.",
"Continuar em segundo plano": "Continue in the background",
"Do OpenStreetMap, com internet, até 150 km": "From OpenStreetMap, online, up to 150 km",
"Vou pedir-te o ficheiro osm400.pmtiles. Está na pasta do jogo, em resources, maps. O Marcha só o lê, e ele não sai do teu computador.": "I will ask you for the file osm400.pmtiles. It is in the game folder, in resources, maps. Marcha only reads it, and it does not leave your computer.",
"São mais de 150 km. O servidor do OpenStreetMap é de voluntários: escolhe menos linhas de cada vez.": "That is more than 150 km. The OpenStreetMap server is run by volunteers: choose fewer lines at a time.",
"São mais de 150 km. Usa o mapa do jogo, ou escolhe menos linhas de cada vez.": "That is more than 150 km. Use the game map, or choose fewer lines at a time.",
"Toca numa via fina para a juntar, ou numa grossa para a tirar. Vai de uma agulha à outra, até 400 m para cada lado.": "Tap a thin track to add it, or a thick one to remove it. It goes from one switch to the next, up to 400 m each way.",
"Mostrar na Rede": "Show on the Network",
"Túneis e pontes": "Tunnels and bridges",
"O OpenStreetMap recusou o pedido. Tenta mais tarde.": "OpenStreetMap refused the request. Try again later.",
"A ler a lista de ficheiros…": "Reading the list of files…",
"mod com comboios": "mod with trains",
"mods com comboios": "mods with trains",
"que não consegui ler": "that I could not read",
"São mais de 20000 veículos ou composições. Escolhe menos mods de cada vez.": "That is more than 20000 vehicles or trainsets. Choose fewer mods at a time.",
"Túnel": "Tunnel",
"À superfície": "Surface",
"Ponte ou viaduto": "Bridge or viaduct",
"Primeiro procura as vias em Criar no jogo e carrega em «Mostrar na Rede».": "First find the tracks in Create in the game and press “Show on the Network”.",
"Do mapa do Marcha, com internet: também planeadas, em construção e desativadas": "From Marcha’s map, online: also planned, under construction and disused",
"A ler o mapa do Marcha…": "Reading Marcha’s map…",
"Não há mais vias nesta zona.": "There are no more tracks in this area.",
"Não há vias escolhidas nesta zona.": "There are no chosen tracks in this area.",
"de via a mais.": "of track more.",
"de via a menos.": "of track less.",
"Via sem nome": "Track with no name",
"Arrasta um retângulo no mapa: entram todas as vias que lá estão.": "Drag a rectangle on the map: every track in it comes in.",
"Arrasta um retângulo no mapa: saem todas as vias que lá estão.": "Drag a rectangle on the map: every track in it goes out.",
"Uma a uma": "One by one",
"Juntar zona": "Add area",
"Tirar zona": "Remove area",
"Como escolher": "How to choose",
"Anular a última": "Undo the last one",
"Seguir também por vias que não estão em uso": "Also follow tracks that are not in use",
"A cópia do jogo leva as vias e as estações. O blueprint leva só as vias: as estações pões tu no jogo.": "The copy of the game takes tracks and stations. The blueprint takes only the tracks: you place the stations in the game.",
"Vias do mapa do jogo": "Tracks from the game’s map",
"Vias do mapa do Marcha": "Tracks from Marcha’s map",
"Vias do OpenStreetMap, de agora": "Tracks from OpenStreetMap, as of now",
"Vias do OpenStreetMap": "Tracks from OpenStreetMap",
"com dados de": "with data from",
"O blueprint leva só as vias. As estações não vão: põe-las tu no jogo. Para as levar, usa «Criar a cópia do jogo».": "The blueprint takes only the tracks. Stations do not go: you place them in the game. To take them, use “Create the copy of the game”.",
"Pedidos mais flexíveis: só espera o comboio que vai ser ultrapassado": "More flexible requests: only the train being overtaken waits",
"O mapa das vias, com túneis, pontes, linhas planeadas e linhas antigas": "The track map, with tunnels, bridges, planned lines and old lines",
"Mods de vários GB em segundos, e em segundo plano": "Mods of several GB in seconds, and in the background",
"Créditos e licenças": "Credits and licences",
"O que veio de outras pessoas: código, dados e ideias.": "What came from other people: code, data and ideas.",
"Ver os créditos": "See the credits",
"Código de outros que vai dentro do Marcha": "Other people’s code inside Marcha",
"abre os jogos gravados. De Arjun Barrett, licença MIT": "opens saved games. By Arjun Barrett, MIT licence",
"lê o mapa do jogo. Do MapLibre, licenças MIT e Apache 2.0": "reads the game’s map. By MapLibre, MIT and Apache 2.0 licences",
"os ícones. Licença ISC": "the icons. ISC licence",
"a letra. De Jeremy Tribby, licença SIL OFL 1.1": "the typeface. By Jeremy Tribby, SIL OFL 1.1 licence",
"os mapas e as vias. © contribuidores do OpenStreetMap, licença ODbL": "maps and tracks. © OpenStreetMap contributors, ODbL licence",
"a forma como o mapa do jogo está organizado": "how the game’s map is organised",
"as linhas que já não existem": "lines that no longer exist",
"as cópias do OpenStreetMap por país, com que se faz o mapa do Marcha": "the OpenStreetMap copies by country that Marcha’s map is made from",
"vias, rampas, curvas e velocidades. Agência Ferroviária da União Europeia e gestores das redes": "tracks, gradients, curves and speeds. European Union Agency for Railways and network managers",
"Formatos estudados, com código próprio": "Formats studied, with our own code",
"FPLedit e JTrainGraph": "FPLedit and JTrainGraph",
"o ficheiro .fpl": "the .fpl file",
"o jogo gravado do NIMBY Rails. De adaihappyjan, licença MIT": "the NIMBY Rails saved game. By adaihappyjan, MIT licence",
"o ficheiro dos blueprints e o mapa do jogo. De Alex Sørlie, licença MIT": "the blueprint file and the game’s map. By Alex Sørlie, MIT licence",
"Ideias": "Ideas",
"FPLedit, JTrainGraph e Rail Graph": "FPLedit, JTrainGraph and Rail Graph",
"os horários em gráfico e a escrita rápida de estações": "train graphs and typing stations quickly",
"o Quadro com a rede toda": "the Board with the whole network",
"criar as vias do jogo a partir do mapa": "building the game’s tracks from the map",
"parte dos resultados e dos conselhos, com autorização do autor": "part of the results and advice, with its author’s permission",
"Ferramentas de mheinzerling": "Tools by mheinzerling",
"comparar o tempo que os passageiros esperam com o do horário": "comparing how long passengers wait with the timetable",
"O código do Marcha é livre, com licença MIT, © 2026 João Ferreira. Isto é o que veio de outras pessoas. O Marcha não pertence a nenhum destes projetos, nem ao NIMBY Rails, e não tem o apoio deles.": "Marcha’s code is free, under the MIT licence, © 2026 João Ferreira. This is what came from other people. Marcha does not belong to any of these projects, nor to NIMBY Rails, and is not endorsed by them.",
"Texto completo das licenças": "Full text of the licences",
"Não consegui fazer um horário sem conflitos com estes pedidos. Deixa cada comboio mudar mais uns minutos, em Mais, dentro do pedido. Ou pede menos comboios, ou põe mais vias.": "I could not make a timetable without conflicts from these requests. Let each train change by a few more minutes, under More, inside the request. Or ask for fewer trains, or add tracks.",
"As vias no mapa: zonas e linhas antigas": "The tracks on the map: areas and old lines",
"Variante de Ribeira Alta": "Ribeira Alta bypass",
"Ramal do Parque Industrial": "Industrial estate branch",
"Ramal das Minas": "Mines branch",
"Linha velha do Cruzeiro": "Old Cruzeiro line",
"Ramal do Porto (1905–1972)": "Harbour branch (1905–1972)",
"Serve qualquer horário com as estações no mapa, como o de um GTFS. «Faz por mim» usa a rede inventada do Vale.": "Any timetable with its stations on the map will do, such as one from a GTFS. “Do it for me” uses the made-up Vale network.",
"Em NIMBY Rails, Criar no jogo. Escolhes as linhas e de onde vêm as vias: do mapa do teu jogo, sem internet, ou do mapa do Marcha. «Faz por mim» usa um mapa inventado.": "Under NIMBY Rails, Build in the game. Choose the lines and where the tracks come from: your game’s map, offline, or Marcha’s map. “Do it for me” uses a made-up map.",
"Lê o mapa": "Read the map",
"As linhas grossas vão ser construídas: roxo é túnel, azul é à superfície, laranja é ponte. A amarelo estão as plataformas. Um tracejado vermelho é outro caminho parecido.": "Thick lines will be built: purple is a tunnel, blue is on the surface, orange is a bridge. Platforms are yellow. Red dashes are another similar way.",
"Leva para o jogo": "Take it to the game",
"Criar a cópia do jogo leva as vias e as estações em blueprint. Blueprint para os mods leva só as vias. No jogo, vês os choques com estradas, constróis, pões os sinais e compras um comboio de cada tipo.": "Create the copy of the game takes tracks and stations as a blueprint. Blueprint for the mods folder takes only the tracks. In the game, check the clashes with roads, build, add the signals and buy one train of each type.",
"Escolhe o jogo que gravaste e o comboio de referência de cada linha. O Marcha escreve as linhas, uma lista por comboio e um turno por rotação.": "Choose the game you saved and the reference train of each line. Marcha writes the lines, one list per train and one shift per roster.",
"Acerta os tempos": "Set the times right",
"Depois de gravares no jogo, NIMBY Rails, Tempos do jogo corrige o horário com os tempos que o jogo calculou, troço a troço.": "After saving in the game, NIMBY Rails, Game times corrects the timetable with the times the game worked out, section by section.",
"As vias no mapa": "The tracks on the map",
"Em Criar no jogo, com o mapa do Marcha. «Faz por mim» traz a rede e o mapa inventados do Vale.": "In Build in the game, with Marcha’s map. “Do it for me” brings the made-up Vale network and map.",
"Junta uma zona": "Add an area",
"Carrega em Juntar ou tirar vias, escolhe Juntar zona e arrasta um retângulo no mapa. Entram todas as vias que lá estão. «Faz por mim» junta o feixe da Enseada.": "Press Add or remove tracks, choose Add area and drag a rectangle on the map. Every track in it comes in. “Do it for me” adds the tracks at Enseada.",
"Enganaste-te?": "Made a mistake?",
"Anular a última desfaz só essa zona. Tirar zona faz o contrário de Juntar. E Voltar à escolha do Marcha recomeça.": "Undo the last one undoes only that area. Remove area is the opposite of Add. And Back to Marcha’s choice starts again.",
"Vê as linhas que não estão em uso": "See the lines that are not in use",
"A tracejado estão as que se constroem, as planeadas, as desativadas e as demolidas. Toca numa para saberes o nome.": "Dashed lines are being built, planned, disused or demolished. Tap one to see its name.",
"Em O que vem com o caminho, põe um visto em Planeadas. O Marcha passa a poder seguir por lá, e podes juntá-las ao blueprint.": "Under What comes with the way, tick Planned. Marcha can then follow them, and you can add them to the blueprint.",
"Mostra na Rede": "Show it on the Network",
"Mostrar na Rede guarda estas vias no projeto. Liga e desliga a vista no menu ⋯ da Rede, em Túneis e pontes.": "Show on the Network keeps these tracks in the project. Turn the view on and off in the Network’s ⋯ menu, under Tunnels and bridges.",
"Em NIMBY Rails, Material dos mods. Podes dar um .zip com muitas pastas, ou a pasta dos mods da Steam. Se forem muitos, carrega em Continuar em segundo plano: a barra passa para um cartão ao canto. «Faz por mim» usa quatro mods inventados.": "Under NIMBY Rails, Stock from mods. Give it a .zip with many folders, or the Steam mods folder. If there are many, press Continue in the background: the bar moves to a card in the corner. “Do it for me” uses four made-up mods.",
"Carrega no Intercidades. Podes mudar o intervalo, as horas e onde pára. Em Mais, dizes quantos minutos cada comboio pode mudar. «Faz por mim» põe o primeiro às 8:00.": "Click the Intercity. You can change the interval, the times and where it stops. Under More, say by how many minutes each train can change. “Do it for me” sets the first one at 8:00.",
"Carrega em «Fazer o horário». Demora meio minuto. Vês três maneiras, com o gráfico e as medidas de cada uma. Os comboios de um serviço não têm de ser todos iguais: para um rápido passar, só um espera.": "Press “Make the timetable”. It takes half a minute. You see three ways, each with its graph and measures. The trains of a service do not have to be all the same: for a fast train to pass, only one waits.",
"No +, Desafio. Diz o que se pede: um Regional de hora a hora, das 7 às 19, nos dois sentidos.": "On +, Challenge. It says what is asked: a Regional every hour, from 7 to 19, both ways.",
"Em construção": "Under construction",
"Planeadas": "Planned",
"Desativadas": "Disused",
"Sem carris": "Without rails",
"Demolidas": "Demolished",
"Não consegui chegar ao mapa do Marcha. Vê a internet, ou usa outro mapa.": "I could not reach Marcha’s map. Check the internet, or use another map.",
"O mapa do Marcha deixou de responder. Tenta outra vez.": "Marcha’s map stopped answering. Try again.",
"Também no outro sentido, com o mesmo número de comboios": "Also in the other direction, with the same number of trains",
"Cada comboio pode mudar até (min)": "Each train can change by up to (min)",
"Automático": "Automatic",
"O intervalo é uma média. Para um rápido passar, um comboio pode esperar mais, ou sair um pouco mais cedo ou mais tarde. Em branco são 5 min, ou um quarto do intervalo se for menos. Com 0, são todos iguais.": "The interval is an average. For a fast train to pass, a train can wait longer, or leave a little earlier or later. Empty means 5 min, or a quarter of the interval if that is less. With 0, they are all the same.",
"Escreve os minutos que cada comboio pode mudar.": "Write the minutes each train can change by.",
"Não coube à primeira. A ver quantos minutos é preciso mudar…": "It did not fit at first. Checking how many minutes must change…",
"Nem ao dobro do intervalo consegui: vê se falta uma estação para cruzar, ou uma via.": "Not even at twice the interval: check whether a passing station or a track is missing.",
"Comboios que mudam uns minutos": "Trains that change by a few minutes",
"nos dois sentidos": "both ways",
" certos": " exactly",
", nos dois sentidos": ", both ways",
"Na 5.0.1: as vias que o Marcha faz no jogo seguem a curva do jogo, com as agulhas e as velocidades no sítio certo": "In 5.0.1: the tracks Marcha makes in the game follow the game's own curve, with switches and speeds in the right place",
"Aproxima o mapa para trazer mais vias.": "Zoom in to bring in more tracks.",
"A trazer mais vias…": "Bringing in more tracks…",
"Não consegui trazer mais vias. Mexe no mapa para tentar outra vez.": "Could not bring in more tracks. Move the map to try again.",
"sem velocidade no mapa": "no speed on the map",
"Que redes entram": "Which networks to include",
"Tira as que não queres ver nem seguir.": "Untick the ones you do not want to see or follow.",
"Vias sem velocidade no mapa (km/h)": "Tracks with no speed on the map (km/h)",
"Escreve um número entre 5 e 350.": "Type a number between 5 and 350.",
"Muitas vias antigas ou fora de uso não trazem velocidade. Ficam em via de 160 km/h, e só a curva as limita.": "Many old or disused tracks have no speed. They become 160 km/h track, and only the curves limit them.",
"Em Criar no jogo: escolhe se entram comboio, metro ou elétrico, e anda no mapa do Marcha para trazer mais vias": "In Create in the game: choose whether to include rail, metro or tram, and move around the Marcha map to bring in more tracks",
"Via estreita": "Narrow gauge",
"Monocarril": "Monorail",
"Funicular": "Funicular",
"Vias dos teus mods: escolhe-as pelo nome, com a velocidade e o preço, e vê quanto custa a obra": "Tracks from your mods: pick them by name, with speed and price, and see what the work costs",
"Que vias usar": "Which tracks to use",
"As do jogo": "The game's own",
"via escolhida": "track chosen",
"vias escolhidas": "tracks chosen",
"por km": "per km",
"Jogo base": "Base game",
"Com as plataformas, e sem as passagens por cima de estradas.": "Includes platforms, but not road overpasses.",
"Procurar pelo nome da via ou do mod": "Search by track or mod name",
"Procurar uma via": "Search for a track",
"Nenhuma via com este nome.": "No track with this name.",
"Marca as que queres usar. Em cada troço ponho a mais barata que chega à velocidade do mapa. Sem nenhuma marcada, uso as do jogo.": "Tick the ones you want to use. On each stretch I put the cheapest one that reaches the map speed. With none ticked, I use the game's own.",
"Escolhe um jogo gravado com os teus mods ativos. Só o leio.": "Choose a saved game with your mods active. I only read it.",
"A ler as vias do jogo": "Reading the game's tracks",
"Não encontrei a lista das vias neste jogo. Grava-o outra vez no jogo e tenta de novo.": "I could not find the list of tracks in this game. Save it again in the game and try once more.",
"O blueprint para os mods só leva as vias do jogo base. Com vias de mods, usa «Criar a cópia do jogo».": "The mods blueprint only takes the base game's tracks. With mod tracks, use “Create the copy of the game”.",
"mil": "k",
"Partem daqui cheios: mais comboios, ou maiores": "They leave here full: more trains, or bigger ones",
"Já vêm cheios: faltam lugares antes daqui": "They arrive full: seats are missing before here",
"Enchem aqui: um comboio a começar aqui ajudava": "They fill up here: a train starting here would help",
"Há lugar, mas muita gente não os apanha: vê a frequência e o preço": "There is room, but many people do not catch them: check frequency and price",
"O que o jogo mediu": "What the game measured",
"Para quem já vem cheio, mais frequência ou comboios maiores. Onde enchem, outro comboio a partir dali.": "Where they arrive full, more frequency or bigger trains. Where they fill up, another train from there.",
"Já chegam cheios": "Arrive full",
"Partem cheios": "Leave full",
"O que quer dizer": "What it means",
"Faltam lugares: comboios maiores ou mais seguidos": "Not enough seats: bigger or more frequent trains",
"Transbordos que falham no jogo": "Connections that fail in the game",
"Saem para mudar": "Get off to change",
"Falham": "Fail",
"Quem recusou o preço": "Who refused the price",
"Apareceram": "Turned up",
"Acharam caro": "Found it expensive",
"De quem apareceu": "Of those who turned up",
"Choques entre comboios": "Train collisions",
"Dois comboios ocuparam a mesma via. Vê os sinais e os conflitos do horário.": "Two trains were on the same track. Check the signals and the timetable conflicts.",
"Dinheiro em intervenções": "Money spent on interventions",
"O jogo teve de ir buscar um comboio preso. Vê se alguma linha ficou sem caminho.": "The game had to rescue a stuck train. Check whether a line lost its path.",
"Pessoas levadas para o depósito": "People taken to the depot",
"Um comboio foi para o depósito com gente lá dentro. Confirma que a última paragem do turno deixa sair todos.": "A train went to the depot with people on board. Make sure the last stop of the shift lets everyone off.",
"Pessoas retiradas numa intervenção": "People removed in an intervention",
"Estavam num comboio que o jogo teve de tirar da via.": "They were on a train the game had to take off the track.",
"Pessoas que encontraram a estação cheia": "People who found the station full",
"A estação chegou ao limite. Precisa de comboios mais seguidos ou maiores, ou de mais plataformas.": "The station reached its limit. It needs more frequent or bigger trains, or more platforms.",
"Pessoas que acharam o bilhete caro": "People who found the ticket expensive",
"Não chegaram a viajar por causa do preço. Experimenta baixá-lo nas linhas que lá passam.": "They never travelled because of the price. Try lowering it on the lines that call there.",
"Pessoas que desistiram num transbordo": "People who gave up at a connection",
"Para ver já": "Look at this first",
"Lucro por linha, dia a dia": "Profit per line, day by day",
"Lucro é o que entra em bilhetes menos a circulação e a manutenção. As compensações e as devoluções são lançadas nas estações, e não na linha.": "Profit is ticket income minus running and maintenance. Compensation and refunds are charged to stations, not to the line.",
"Fim de semana": "Weekend",
"Do lucro todo": "Of all profit",
"Por viagem": "Per trip",
"Por pessoa": "Per person",
"Melhor dia": "Best day",
"Pior dia": "Worst day",
"Quando se paga cada comboio": "When each train pays for itself",
"Com o lucro dos últimos dias. As viagens são uma estimativa: os quilómetros de um dia a dividir pela viagem média do projeto. Não conta compensações nem devoluções.": "Based on the profit of the last days. Trips are an estimate: one day's kilometres divided by the project's average trip. Compensation and refunds are not counted.",
"Custou": "Cost",
"Já rendeu": "Earned so far",
"Lucro por dia": "Profit per day",
"Paga-se em": "Pays for itself in",
"Viagens até lá": "Trips until then",
"já se pagou": "already paid for",
"com este lucro, nunca": "at this profit, never",
"não andou nestes dias": "did not run on these days",
"de quem mudou de comboio desistiu": "of those changing trains gave up",
"Apareceram nas estações": "Turned up at stations",
"Entraram no primeiro comboio": "Boarded their first train",
"Nunca tiveram comboio": "Never had a train",
"Faltam comboios ou lugares. Vê Conselhos, Frequência.": "Trains or seats are missing. See Advice, Frequency.",
"Acharam o bilhete caro": "Found the ticket expensive",
"Experimenta baixar o preço.": "Try lowering the price.",
"Encontraram a estação cheia": "Found the station full",
"Mais comboios, ou uma estação maior.": "More trains, or a bigger station.",
"Ficaram sem caminho para o destino": "Lost their way to the destination",
"A linha, o horário ou as paragens deixaram de servir.": "The line, the timetable or the stops no longer served them.",
"Saíram para mudar de comboio": "Got off to change trains",
"Desistiram à espera do segundo comboio": "Gave up waiting for the second train",
"Ligação demorada, ou o segundo já vinha cheio.": "Slow connection, or the second one was already full.",
"Chegaram ao destino": "Reached their destination",
"Foram a pé de uma estação para outra": "Walked from one station to another",
"Foram parar ao depósito": "Ended up at the depot",
"Algo correu mal: o comboio recolheu com gente.": "Something went wrong: the train was put away with people on board.",
"Retiradas numa intervenção": "Removed in an intervention",
"Algo correu mal: o comboio ficou preso.": "Something went wrong: the train got stuck.",
"Para onde foram as pessoas, por dia": "Where people went, per day",
"O jogo devolve o bilhete a quem não chega ao destino, e quase sempre ainda paga uma compensação.": "The game refunds those who do not reach their destination, and almost always pays compensation too.",
"Saíram para mudar": "Got off to change",
"Desistiram à espera": "Gave up waiting",
"Desistiram junta todos os que não chegaram ao destino. O separador Pessoas diz porquê.": "Gave up adds everyone who did not reach their destination. The People section says why.",
"Devoluções": "Refunds",
"O saldo não conta a compra do comboio.": "The balance does not include buying the train.",
"Desistiram num transbordo": "Gave up at a connection",
"Resultado no jogo: para onde foram as pessoas, transbordos que falham, lucro por linha e quando se paga cada comboio": "Results in the game: where people went, connections that fail, profit per line and when each train pays for itself",
"Custo de circular": "Running costs",
"O que fazer": "What to do",
"Por dia": "Per day",
"de saldo por dia, com as compras de comboios": "of balance per day, train purchases included",
"Agulhas do mapa real no Quadro: as vias de cada estação, as de cada troço e as mudanças de linha, a partir de Criar no jogo": "Real map switches on the Board: the tracks of each station, those of each section and the crossovers, from Build in the game",
"As vias que o Marcha faz no jogo seguem a curva do jogo, com as agulhas e as velocidades no sítio certo": "Tracks made by Marcha follow the game’s curve, with switches and speeds in the right place",
"Vias dos teus mods: primeiro as que já usas, com a velocidade e o preço, e quanto custa a obra": "Tracks from your mods: the ones you already use first, with speed and price, and the cost of the work",
"Os tempos no jogo contam com a velocidade verdadeira de cada via e com as curvas apertadas": "Times in the game count the real speed of each track and the tight curves",
"Conselhos com o que o jogo mediu: onde os comboios já chegam cheios": "Advice with what the game measured: where trains already arrive full",
"Nomes e vias": "Names and tracks",
"contribuidores do OpenStreetMap": "OpenStreetMap contributors",
"Agulhas do mapa real no Quadro": "Real map switches on the Board",
"Agulhas do mapa real": "Real map switches",
"Vias dos troços": "Section tracks",
"O Quadro fica com as vias das estações, as vias de cada troço e as mudanças de linha que o mapa tem. Os números das vias são os das plataformas que vão para o jogo.": "The Board gets the station tracks, the tracks of each section and the crossovers the map has. Track numbers are those of the platforms that go to the game.",
"Vias agora": "Tracks now",
"No mapa": "On the map",
"O número de vias já está certo: só entram as mudanças de linha.": "The number of tracks is already right: only the crossovers come in.",
"Ficam como estão, porque o mapa dá menos vias do que o projeto:": "Left as they are, because the map has fewer tracks than the project:",
"Levar para o Quadro": "Take to the Board",
"O mapa não deu plataformas em nenhuma estação.": "The map gave no platforms at any station.",
"As vias ficaram certas, mas nenhuma ponta de estação deu para descrever.": "The tracks are right, but no station end could be described.",
"Para teres as agulhas do mapa real, procura primeiro as vias em NIMBY Rails, Criar no jogo. Para teres as de um jogo, abre-o em Jogo do NIMBY Rails.": "For real map switches, first find the tracks in NIMBY Rails, Build in the game. For those of a game, open it in NIMBY Rails game.",
"Mostrar as outras": "Show the others",
"Primeiro estão as que já usas neste jogo.": "The ones you already use in this game come first.",
"O blueprint para os mods só leva as vias do jogo base. Com vias de mods, usa «Criar a cópia do jogo»: no jogo, podes guardá-las daí na tua coleção de blueprints.": "The blueprint for the mods folder only takes base game tracks. With mod tracks, use “Create the copy of the game”: in the game, you can save them from there to your blueprint collection.",
"As agulhas do mapa real no Quadro": "Real map switches on the Board",
"Agulhas do mapa": "Map switches",
"Em Criar no jogo, escolhe as linhas e o mapa. Não precisas de ter o NIMBY Rails: o mapa do Marcha chega. «Faz por mim» traz a rede e o mapa inventados do Vale.": "In Build in the game, choose the lines and the map. You do not need NIMBY Rails: Marcha’s map is enough. “Do it for me” brings the made-up network and map of Vale.",
"Ao fundo, carrega em Agulhas no Quadro. Três estações passam de 2 para 4 vias, e dois troços de via única para via dupla: é o que está no mapa.": "At the bottom, press Switches on the Board. Three stations go from 2 to 4 tracks, and two sections from single to double track: that is what the map has.",
"Leva para o Quadro": "Take it to the Board",
"Carrega em Levar para o Quadro. Um só Anular desfaz tudo, se não gostares.": "Press Take to the Board. A single Undo takes it all back if you do not like it.",
"Vê as mudanças de linha": "See the crossovers",
"Os traços inclinados são as mudanças. Um comboio só passa de uma via para a outra onde há um. Toca numa estação para acertares as vias dela.": "The slanted strokes are the crossovers. A train only changes track where there is one. Tap a station to adjust its tracks.",
"Vê quem não passa": "See who cannot pass",
"As Verificações avisam quando um comboio não chega à via que lhe deste. Aqui chegam todos.": "Checks warns you when a train cannot reach the track you gave it. Here they all can.",
"Vê para onde foram": "See where they went",
"Escolhe Pessoas. Está lá a razão de cada desistência. No exemplo, quase metade de quem muda de comboio desiste à espera do segundo.": "Choose People. It has the reason behind each person who gave up. In the example, almost half of those who change trains give up waiting for the second.",
"Vê o lucro": "See the profit",
"Em Linhas está o lucro de cada uma, dia a dia. Em Comboios, quantos dias faltam para cada um se pagar.": "Lines has the profit of each one, day by day. Trains says how many days each one still needs to pay for itself.",
"Escolhe as vias": "Choose the tracks",
"Em Que vias usar, carrega em Comboio para usares as dos teus mods. Primeiro vêm as que já tens no jogo. Em cada troço entra a mais barata que chega à velocidade do mapa, e o custo aparece por baixo. Se não escolheres, vão as do jogo.": "Under Which tracks to use, press Train to use those from your mods. The ones you already have in the game come first. Each stretch gets the cheapest one that reaches the map speed, and the cost appears below. If you choose none, the game’s own are used.",
"O mapa de Criar no jogo arrasta-se e amplia-se sem prender, mesmo com um país inteiro": "The Build in the game map drags and zooms smoothly, even with a whole country",
"Estações de outras linhas: entram com as vias que juntares à mão, e escolhes quais": "Stations from other lines: they come in with the tracks you add by hand, and you choose which",
"Estações de outras linhas": "Stations from other lines",
"São do teu horário, mas de linhas que não escolheste, e ficam junto destas vias. Já vêm marcadas as das vias que juntaste à mão.": "They are in your timetable, but on lines you did not choose, next to these tracks. Those on tracks you added by hand are already ticked.",
"Mão": "Hand",
"O que faz arrastar no mapa": "What dragging on the map does",
"Carrega em cima de uma via que possa entrar.": "Click a track that is allowed in.",
"vão para o jogo": "go into the game",
"Ver no mapa": "Show on map",
"Pode entrar": "Can be used",
"Vias no mapa": "Tracks on the map",
"Trazer mais vias ao andar no mapa": "Fetch more tracks as the map moves",
"Criar no jogo responde muito mais depressa quando pões um visto, tocas numa via ou mudas de modo": "Build in the game responds much faster when you tick a box, click a track or switch mode",
"Cada tipo de via tem dois vistos: um para o ver no mapa, outro para poder entrar no jogo": "Each type of track has two tick boxes: one to show it on the map, one to let it into the game",
"Ao juntar ou tirar zonas, a Mão arrasta o mapa; também dá com o botão direito ou com dois dedos": "While adding or removing areas, the Hand drags the map; the right mouse button or two fingers also work",
"Vias dos teus mods: primeiro as que já usas, com a velocidade e o preço": "Tracks from your mods: the ones you already use first, with speed and price",
"Em Que vias usar, carrega em Comboio para usares as dos teus mods. Primeiro vêm as que já tens no jogo. Em cada troço entra a mais barata que chega à velocidade do mapa. Se não escolheres, vão as do jogo.": "Under Which tracks to use, click Train to use the ones from your mods. The ones you already have in the game come first. Each section gets the cheapest one that reaches the speed on the map. If you do not choose, the game's own are used.",
"Carrega em Juntar ou tirar vias, escolhe Juntar zona e arrasta um retângulo no mapa. Entram todas as vias que lá estão. Para arrastares o mapa, carrega em Mão. «Faz por mim» junta o feixe da Enseada.": "Click Add or remove tracks, choose Add area and drag a rectangle on the map. Every track in it goes in. To drag the map, click Hand. “Do it for me” adds the Enseada yard.",
"Em Vias no mapa, põe o visto Pode entrar em Planeadas. O Marcha passa a poder seguir por lá, e podes juntá-las ao blueprint. Ver no mapa só mostra ou esconde.": "Under Tracks on the map, tick Can be used for Planned. Marcha can then route along them, and you can add them to the blueprint. Show on map only shows or hides.",
"Zona": "Area",
"No blueprint": "In blueprint",
"Escolhe uma. Em cada troço ponho-lhe a velocidade do mapa, até ao máximo dela.": "Choose one. On each stretch I give it the map speed, up to its own maximum.",
"Escolher outra via": "Choose another track",
"a do mapa": "from the map",
"Escolhe uma via por tipo, do jogo ou de um mod, e a velocidade: a do mapa em cada troço, ou a que escreveres": "Choose one track per type, from the game or a mod, and the speed: the map's on each stretch, or the one you type",
"À frente de cada tipo de via estão os quilómetros que vão no blueprint": "Next to each type of track are the kilometres that go into the blueprint",
"Em Que vias usar, carrega na via do Comboio para usares uma dos teus mods. Em cada troço, fica com a velocidade do mapa. Se quiseres outra, escreve-a em Velocidade. Se não mexeres, vão as do jogo.": "Under Which tracks to use, press the track next to Train to use one from your mods. On each stretch it gets the map speed. If you want another, type it in Speed. If you change nothing, the game's own are used.",
"Comboio e alta velocidade são tipos à parte: cada um com a sua via": "Train and high speed are separate types, each with its own track",
"Serviços: letras = nome, de-até": "Services: letters = name, from-to",
"Séries: letras = séries": "Series: letters = series",
"Mostrar a lista": "Show the list",
"NIMBY Rails…": "NIMBY Rails…",
"Importar do NIMBY Rails": "Import from NIMBY Rails",
"CSV, Excel, GTFS, NIMBY Rails e OpenStreetMap": "CSV, Excel, GTFS, NIMBY Rails and OpenStreetMap",
"Já estão escolhidas as que têm comboios.": "The ones with trains are already chosen.",
"viagem por semana": "trip a week",
"viagens por semana": "trips a week",
"só a rede": "network only",
"Via única ou dupla é deduzida das plataformas que cada sentido usa. Confirma-a na ficha da estação, em «Troço até…».": "Single or double track is worked out from the platforms each direction uses. Confirm it in the station details, under \"Section to…\".",
"O ficheiro .json está estragado ou incompleto.": "The .json file is damaged or incomplete.",
"Isto não é um horário exportado do NIMBY Rails.": "This is not a timetable exported from NIMBY Rails.",
"Este horário não tem nenhuma linha com duas estações.": "This timetable has no line with two stations.",
"Faltam coordenadas: só as têm as estações importadas do GTFS, do NIMBY Rails ou do OpenStreetMap.": "Coordinates are missing: only stations imported from GTFS, NIMBY Rails or OpenStreetMap have them.",
"Rodar 90°": "Rotate 90°",
"Comboio por aqui": "Train through here",
"Nome no desenho": "Name in the drawing",
"Onde couber melhor": "Wherever it fits best",
"À direita": "On the right",
"À esquerda": "On the left",
"Por cima": "Above",
"Por baixo": "Below",
"Inclinado": "Slanted",
"Cantões e cruzamentos do comboio escolhido": "Block sections and meets of the chosen train",
"Mostrar segundos": "Show seconds",
"No horário e nos documentos. As contas usam sempre os segundos.": "In the timetable and in documents. Calculations always use the seconds.",
"Avisar quando houver uma versão nova": "Tell me when there is a new version",
"Pergunta ao GitHub ao abrir. Não envia nada do que fazes.": "Asks GitHub on start. Sends nothing about what you do.",
"comboio": "train",
"comboios": "trains",
"conflito": "conflict",
"conflitos": "conflicts",
"segunda": "Monday",
"terça": "Tuesday",
"quarta": "Wednesday",
"quinta": "Thursday",
"sexta": "Friday",
"sábado": "Saturday",
"domingo": "Sunday",
"seg": "Mon",
"ter": "Tue",
"qua": "Wed",
"qui": "Thu",
"sex": "Fri",
"dom": "Sun",
"linha": "line",
"linhas": "rows",
"escolhida": "chosen",
"escolhidas": "chosen",
"viagem": "trip",
"viagens": "trips",
"troço": "section",
"abrandamento": "slowdown",
"abrandamentos": "slowdowns",
"aviso": "warning",
"avisos": "warnings",
"percurso": "route",
"paragem": "stop",
"vias": "tracks",
"via": "track",
"manobra": "shunting move",
"manobras": "shunting moves",
"metro": "metro",
"autocarro": "bus",
"barco": "ferry",
"funicular": "funicular",
"outro": "other",
"comando": "command",
"separador": "tab",
"sim": "yes",
"aberto": "open",
"ou": "or",
"e": "and",
"reserva": "standby",
"pausa": "break",
"pára": "stops",
"parada": "idle",
"passa": "passes",
"nenhum": "none",
"aparelho": "device",
"projeto": "project",
"valor": "value",
"em": "in",
"De": "From",
"A": "To",
"Por": "Via",
"Em pé": "Standing",
"Às": "At",
"Autor": "Author",
"comboios-km": "train-km",
"Ficheiro": "File",
"FICHEIRO": "FILE",
"EDITAR": "EDIT",
"PRÉ-VISUALIZAR": "PREVIEW",
"VER": "VIEW",
"AJUDA": "HELP",
"Página inicial": "Home page",
"Lista": "List",
"Largura dos painéis": "Pane width",
"Separadores do lado direito": "Tabs on the right",
"Separadores principais": "Main tabs",
"Larga o ficheiro para abrir": "Drop the file to open it",
"Nome do projeto": "Project name",
"Exportar o projeto (Ctrl+S)": "Export the project (Ctrl+S)",
"Refazer (Ctrl+Y)": "Redo (Ctrl+Y)",
"Procurar tudo (Ctrl+K)": "Search everything (Ctrl+K)",
"Alterações por exportar": "Changes not exported",
"Destino": "Destination",
"Enter passa à seguinte. O nome de uma estação que já existe liga as duas linhas.": "Enter goes to the next one. The name of an existing station joins the two lines.",
"Enter passa à seguinte. Podes colar uma lista do Excel.": "Enter goes to the next one. You can paste a list from Excel.",
"km na semana": "km in the week",
"km desde a anterior": "km since the previous one",
"Tabela da linha": "Line timetable",
"Tabela": "Table",
"Endereço do site": "Site address",
"Dias úteis": "Weekdays",
"quantos": "how many",
"Observações": "Remarks",
"Pára": "Stops",
"Só dias úteis": "Weekdays only",
"Só sábados": "Saturdays only",
"Só domingos": "Sundays only",
"Só pára a pedido: faz sinal ao maquinista": "Stops on request only: signal the driver",
"Nenhum comboio parte daqui.": "No train leaves from here.",
"Classe": "Class",
"à": "on",
"ao": "on",
"Clique": "Click",
"rotação criada.": "roster created.",
"turno criado.": "shift created.",
"rotações criadas.": "rosters created.",
"turnos criados.": "shifts created.",
"Rotação apagada. Os comboios ficam.": "Roster deleted. The trains stay.",
"Turno apagado. Os comboios ficam.": "Shift deleted. The trains stay.",
"apagar rotação": "delete roster",
"Apagar rotação": "Delete roster",
"Apagar turno": "Delete shift",
"às": "at",
"das": "from",
"Fora": "Out",
"Ir": "Go",
"Tudo": "All",
"Via Oficina": "Depot track",
"Uma estação não tem hora marcada; é calculada pela distância.": "One station has no time set; it is worked out from the distance.",
"Código com licença MIT, © 2026 João Ferreira. Letras Barlow (SIL OFL 1.1). Ícones Lucide (ISC). Lê e escreve o formato .fpl do FPLedit e do JTrainGraph, sem usar o código deles.": "Code under the MIT licence, © 2026 João Ferreira. Barlow typeface (SIL OFL 1.1). Lucide icons (ISC). Reads and writes the .fpl format of FPLedit and JTrainGraph, without using their code."
};
// textos com valores no meio: {} apanha o valor, que também é traduzido
const EN_COM = [
[
"Junta os comboios de cada secção o mais que a segurança deixa e mede o tempo ocupado. Limite recomendado ({}): {}% na ponta e {}% no dia. As regras de cada país podem ser outras: vê aqui se vais no bom caminho, não uma certificação.",
"It pushes the trains of each stretch together as far as safety allows and measures the time taken. Recommended limit ({}): {}% at peak and {}% over the day. Rules in each country may differ: this shows whether you are on the right track, it is not a certification."
],
[
"Tomaste {}. A nota junta os comboios a horas (até 5 min), as ligações feitas e as paragens servidas. «Marcha» usa a regra «{}»; «Pela ordem» nunca troca ninguém.",
"You took {}. The score combines trains on time (up to 5 min), connections made and stops served. “Marcha” uses the rule “{}”; “In order” never swaps anyone."
],
[
"{} comboios mudam de horas. A partida da primeira estação fica. Quem espera numa estação por uma hora marcada continua a sair a essa hora.",
"{} trains change their times. The departure from the first station stays. A train that waits at a station for a set time still leaves at that time."
],
[
"{}, {}. Em mais {}, os comboios ficaram à espera uns dos outros e não contam. Cada minuto de atraso à sorte dá {} min à chegada, somando todos.",
"{}, {}. In {} more, trains ended up waiting for each other and are not counted. Each minute of random delay causes {} min on arrival, adding up all trains."
],
[
"{} comboio muda de horas. A partida da primeira estação fica. Quem espera numa estação por uma hora marcada continua a sair a essa hora.",
"{} train changes its times. The departure from the first station stays. A train that waits at a station for a set time still leaves at that time."
],
[
"Este jogo foi gravado por uma versão do NIMBY Rails que ainda não experimentei ({}). Leio-o, mas não escrevo nele para não o estragar.",
"This game was saved by a version of NIMBY Rails that I have not tried yet ({}). I read it, but I do not write to it, so as not to damage it."
],
[
"A ligação tem {} mil letras. Alguns programas cortam endereços tão compridos; para um projeto destes é melhor enviar o ficheiro .fpl.",
"The link has {} thousand characters. Some programs cut addresses this long; for a project like this it is better to send the .fpl file."
],
[
"O jogo mediu: {} dos comboios já chegam cheios às estações. Para levar toda a gente eram precisos cerca de {} vezes os lugares de hoje.",
"The game measured it: {} of trains already arrive full at stations. To carry everyone you would need about {} times today's seats."
],
[
"{}, {} e {}. No jogo, compra um comboio por turno e põe-no lá. Para mudar o horário daqui em diante, exporta-o no jogo e importa-o aqui.",
"{}, {} and {}. In the game, buy one train per shift and put it there. To change the timetable from now on, export it in the game and import it here."
],
[
"{} de {} tutoriais. Nos guiados, o Marcha mostra onde carregar e vê quando acabaste cada passo. Os outros leem-se, e marcas tu.",
"{} of {} tutorials. In guided ones, Marcha shows where to click and notices when you finish each step. The others are for reading, and you tick them yourself."
],
[
"Isto foi mudado aqui e em {}. Escolhe com qual ficas; tudo o resto já se junta sozinho. A versão de agora ficou no Registo.",
"This was changed here and in {}. Choose which one you keep; everything else merges by itself. The current version is in the Log."
],
[
"Cada composição a mais custa {} pontos, cada minuto de espera numa ligação {}, e cada minuto parado a mais por comboio {}.",
"Each extra trainset costs {} points, each minute of waiting at a connection {}, and each extra minute standing per train {}."
],
[
"Em {} pára menos tempo do que os outros da linha. No jogo um comboio só pode esperar mais, e não menos: fica com {}.",
"At {} it stops for less time than the others on the line. In the game a train can only wait longer, not less: it stays at {}."
],
[
"Ficam lá {} composições e há lugar para {}. Põe mais vias, escreve os comprimentos ou manda uma para outra estação.",
"{} trainsets stay there and there is room for {}. Add tracks, write the lengths or send one to another station."
],
[
"Este projeto veio de «{}». Escolhe esse jogo gravado, ou um mais recente em que não tenhas mexido nos horários.",
"This project came from \"{}\". Choose that saved game, or a newer one where you have not touched the timetables."
],
[
"A mostrar «{}». Se mudares horas, mudam só nesta variante. As mudanças na rede valem para a situação normal.",
"Showing \"{}\". Times you change now apply only to this variant. Changes to the network apply to the normal situation."
],
[
"Em {} a paragem mudou em {} de {}. No jogo o tempo de paragem é da linha: muda-o em todos, ou fica como estava.",
"At {} the stop changed on {} of {}. In the game the dwell time belongs to the line: change it on all of them, or it stays as it was."
],
[
"Agora sai ao minuto {}. Mudar o minuto desloca {} deste serviço e sentido, com todas as chegadas e partidas.",
"It now leaves at minute {}. Changing the minute shifts {} of this service and direction, with all arrivals and departures."
],
[
"{} km em {} min, sem passageiros. Chega a {} às {} do dia seguinte, {} h antes de sair. Não cria conflitos.",
"{} km in {} min, without passengers. It reaches {} at {} the next day, {} h before it leaves. It creates no conflicts."
],
[
"Querem ir {} pessoas num comboio de {} lugares. Nenhuma composição chega: são precisos mais comboios.",
"{} people want to travel on a train with {} seats. No trainset is enough: more trains are needed."
],
[
"Só entra no horário quando escolheres um.{} Se sobrar algum conflito, usa depois «Propor solução».",
"It only goes into the timetable when you choose one.{} If a conflict is left over, use “Propose a solution” afterwards."
],
[
"{} já dorme em {}. A partir do dia seguinte cada uma faz a rotação da outra, até ao fim do ciclo.",
"{} already stays overnight at {}. From the next day each one runs the other's roster, until the end of the cycle."
],
[
"{} entre as {} e as {}. As caixas são o tempo que cada bloco fica tomado, com {} s antes e {} s depois.",
"{} between {} and {}. The boxes are the time each block is held, with {} s before and {} s after."
],
[
"O comboio de referência passa a ser o {}. Sem contar as paragens, a viagem demora {}, como antes.",
"The reference train becomes {}. Without the stops, the trip takes {}, as before."
],
[
"O comboio de referência passa a ser o {}. Sem contar as paragens, a viagem demora {}, em vez de {}.",
"The reference train becomes {}. Without the stops, the trip takes {}, instead of {}."
],
[
"São {} de quem mudou de comboio. Esperaram pelo segundo e não couberam, ou ele demorou demais.",
"That is {} of those who changed trains. They waited for the second one and did not fit, or it took too long."
],
[
"{}: {} linhas, {} com comboios. Já estão escolhidas as que têm comboios. Entram no projeto aberto.",
"{}: {} lines, {} with trains. The ones with trains are already chosen. They go into the open project."
],
[
"Contas com forças: {} t, {} kW, {} kN ao arrancar, trava a {} m/s², folga de {}%. Resistência {} daN/t.",
"Calculated with forces: {} t, {} kW, {} kN when starting, brakes at {} m/s², {}% margin. Resistance {} daN/t."
],
[
"A espera conta com o horário a repetir-se de hora a hora, e com {} min no mínimo para mudar.",
"The wait assumes the timetable repeats every hour, with at least {} min to change."
],
[
"Às {}, em {}. O {} está pronto, mas devia ir atrás do {}, que vem atrasado em sentido contrário.",
"At {}, at {}. {} is ready, but it should wait for {}, which is running late in the other direction."
],
[
"{} não tem vias de parque. Diz na ficha da estação que vias servem para guardar material.",
"{} has no yard tracks. Say in the station's details which tracks are for stabling stock."
],
[
"O {} chega às {}. O {} sai às {} em vez das {}, {} min depois. Se não esperasse, a seguinte era {}.",
"{} arrives at {}. {} leaves at {} instead of {}, {} min later. If it did not wait, the next one was {}."
],
[
"O turno {} tem intervalos automáticos em várias listas, e essas ainda não sei separar.",
"The shift {} has automatic intervals in several lists, and I cannot separate those yet."
],
[
"Tem de ser às {} ou antes. Para atrasar o resto da viagem, liga «Mover as seguintes».",
"It must be at {} or earlier. To delay the rest of the trip, turn on «Move the following ones»."
],
[
"Uma cópia a cada {} min de trabalho, e as que guardares à mão. Ficam neste aparelho.",
"A copy every {} min of work, and the ones you save by hand. They stay on this device."
],
[
"{} dormem na mesma via. Sem o comprimento da via e das composições não sei se cabem.",
"{} stay overnight on the same track. Without the length of the track and of the trainsets I cannot tell whether they fit."
],
[
"{} dias simulados, {}. Cada minuto de atraso à sorte dá {} min à chegada, somando todos.",
"{} days simulated, {}. Each minute of random delay gives {} min on arrival, all added up."
],
[
"No jogo já não há o turno de {}. Exporta outra vez o horário e importa tudo de novo.",
"The game no longer has the shift of {}. Export the timetable again and import everything afresh."
],
[
"Faltam as coordenadas de {} estações, por exemplo {}. Escreve-as na ficha da estação.",
"{} stations have no coordinates, for example {}. Enter them in the station panel."
],
[
"{} km em {} min, sem passageiros. Chega a {} às {}, {} h antes de sair. Não cria conflitos.",
"{} km in {} min, without passengers. It reaches {} at {}, {} h before it leaves. It creates no conflicts."
],
[
"Nem sem folga dá: o mínimo calculado é {} min. Confirma limites, massa e potência.",
"Not possible even without margin: the calculated minimum is {} min. Check limits, mass and power."
],
[
"O turno {} segue a mesma lista e não veio na importação. Importa todas as linhas.",
"Shift {} follows the same list and was not in the import. Import all the lines."
],
[
"Com pormenor do registo europeu: {}. Escrever um valor aqui apaga esse pormenor.",
"With detail from the European register: {}. Typing a value here deletes that detail."
],
[
"{}{}. Já estão escolhidas as linhas que o projeto tem; as outras ficam como estão.",
"{}{}. The lines the project already has are selected; the others stay as they are."
],
[
"Anda-se a {} km/h, quando o normal desse serviço é {}. Perdem-se {} minutos por dia.",
"Trains run at {} km/h, when the normal speed of that service is {}. {} minutes are lost per day."
],
[
"Este jogo não tem a via «{}»{}. Ativa o mod no jogo e grava, ou escolhe outra via.",
"This game does not have the track “{}”{}. Enable the mod in the game and save, or choose another track."
],
[
"{} faz parte de {}, à mesma hora. Fica guardado, mas não conta para os conflitos.",
"{} is part of {}, at the same time. It is kept, but does not count for conflicts."
],
[
"{} comboios ficam como estão: não há no jogo uma linha com as mesmas paragens.",
"{} trains stay as they are: the game has no line with the same stops."
],
[
"A mostrar «{}». As mudanças na rede continuam a valer para a situação normal.",
"Showing «{}». Changes to the network still apply to the normal situation."
],
[
"{} – {} e {} – {} têm {} estações à mesma hora. Escolhe qual conta para os conflitos.",
"{} – {} and {} – {} share {} stations at the same time. Choose which one counts for conflicts."
],
[
"Não encontrei caminho sem inverter a marcha: {}{}. Vê se as vias estão ligadas.",
"I found no way without reversing: {}{}. Check that the tracks are connected."
],
[
"{}: o jogo não traz os dados do {}, e por isso não o posso pôr como referência.",
"{}: the game does not carry the data of {}, so I cannot set it as the reference."
],
[
"{} – {} e {} – {} têm {} estação à mesma hora. Escolhe qual conta para os conflitos.",
"{} – {} and {} – {} share {} station at the same time. Choose which one counts for conflicts."
],
[
"O {} entra na via {} e o {} entra na via {} de {} ao mesmo tempo, às {}, do lado de {}.",
"{} enters track {} and {} enters track {} at {} at the same time, at {}, on the {} side."
],
[
"{} comboio fica como está: não há no jogo uma linha com as mesmas paragens.",
"{} train stays as it is: the game has no line with the same stops."
],
[
"O registo europeu não respondeu ({}). Tenta mais tarde, ou usa o ficheiro.",
"The European register did not reply ({}). Try again later, or use the file."
],
[
"O {} sai da via {} e o {} entra na via {} de {} ao mesmo tempo, às {}, do lado de {}.",
"{} leaves track {} and {} enters track {} at {} at the same time, at {}, on the {} side."
],
[
"O {} entra na via {} e o {} sai da via {} de {} ao mesmo tempo, às {}, do lado de {}.",
"{} enters track {} and {} leaves track {} at {} at the same time, at {}, on the {} side."
],
[
"Há uma versão nova do Marcha, a {}. Está em jojoferr666.github.io/Marcha.",
"There is a new version of Marcha, {}. It is at jojoferr666.github.io/Marcha."
],
[
"Parte {} min mais tarde, depois do {}, e o resto da viagem atrasa o mesmo.",
"It leaves {} min later, after {}, and the rest of the trip is delayed by the same."
],
[
"o turno {} usa repetições, ou o horário mudou depois de gravares o jogo.",
"the shift {} uses repeats, or the timetable changed after you saved the game."
],
[
"{} já existe: só pode ser a última da lista, para ligar as duas linhas.",
"{} already exists: it can only be the last one in the list, to join the two lines."
],
[
"O {} sai da via {} e o {} sai da via {} de {} ao mesmo tempo, às {}, do lado de {}.",
"{} leaves track {} and {} leaves track {} at {} at the same time, at {}, on the {} side."
],
[
"O ficheiro tem a hora de {} e o projeto a de {}: acerto as horas em {} min.",
"The file uses {} time and the project {} time: I adjust the times by {} min."
],
[
"Cada comboio fica parado {} min a mais, para cruzar; no do Marcha são {}.",
"Each train stands {} extra min to pass another; in Marcha’s it is {}."
],
[
"Põe este ficheiro numa pasta «{}», dentro da pasta mods do NIMBY Rails.",
"Put this file in a folder “{}”, inside the NIMBY Rails mods folder."
],
[
"suprimido, de {} às {} até {}. A composição faz falta ao {}, que sai de {} às {}",
"cancelled, from {} at {} to {}. Its trainset is needed by {}, which leaves {} at {}"
],
[
"Suprimido, de {} às {} até {}. A composição faz falta ao {}, que sai de {} às {}",
"Cancelled, from {} at {} to {}. Its trainset is needed by {}, which leaves {} at {}"
],
[
"Tomaste {}. «Marcha» usa a regra «{}»; «Pela ordem» nunca troca ninguém.",
"You made {}. \"Marcha\" uses the rule \"{}\"; \"In order\" never swaps anyone."
],
[
"{}, {}. Cada minuto de atraso à sorte dá {} min à chegada, somando todos.",
"{}, {}. Each minute of random delay causes {} min on arrival, adding up all trains."
],
[
"Em mais {}, os comboios ficaram à espera uns dos outros e não contam.",
"On {} more, trains ended up waiting for each other, so they do not count."
],
[
"{}, às {}. Sem o comprimento da via e das composições não sei se cabem.",
"{}, at {}. Without the length of the track and the trainsets, there is no telling if they fit."
],
[
"Às {}, em {}. O {} está pronto, mas devia ir atrás do {}, que vem atrasado.",
"At {}, at {}. {} is ready, but it should follow {}, which is running late."
],
[
"Do {} para o {}, com {} min para mudar. Quanto menos se esperar, melhor.",
"From {} to {}, with {} min to change. The shorter the wait, the better."
],
[
"{} E em mais {} sítios. A hora de passagem é calculada pela distância.",
"{} And at {} more places. The passing time is estimated from the distance."
],
[
"{}: {} linhas, {} com comboios. Já estão escolhidas as que têm comboios.",
"{}: {} lines, {} with trains. The ones with trains are already chosen."
],
[
"{} é um entroncamento. Apaga primeiro uma das linhas que lá passam.",
"{} is a junction. First delete one of the lines that meet there."
],
[
"{} E em mais {} sítio. A hora de passagem é calculada pela distância.",
"{} And at {} more place. The passing time is estimated from the distance."
],
[
"{} chega à via {} às {}, no {}, e o {} está marcado para sair da via {} às {}.",
"{} arrives on track {} at {}, with {}, and {} is set to leave from track {} at {}."
],
[
"{} passa a noite na via {}, e o {} está marcado para sair da via {} às {}.",
"{} spends the night on track {}, and {} is set to leave from track {} at {}."
],
[
"Entre {} e {}, por volta das {}, com menos do que a separação mínima.",
"Between {} and {}, around {}, with less than the minimum headway."
],
[
"Um turno de {} pede uma pausa de {} min. A maior que tem é de {} min.",
"A {} shift needs a {} min break. The longest one it has is {} min."
],
[
"Cada minuto de atraso à sorte dá {} min à chegada, somando todos.",
"Each minute of random delay gives {} min on arrival, all added up."
],
[
"O primeiro: às {}, o {} {} e o {} {}. Marca as vias para teres a certeza.",
"The first: at {}, {} {} and {} {}. Set the tracks to be sure."
],
[
"Os {} comboios destas linhas são iguais no ficheiro e no projeto.",
"The {} trains of these lines are the same in the file and in the project."
],
[
"Sai às {} e o {} está à frente. A via não tem saída do outro lado.",
"It leaves at {} and {} is in the way. The track is a dead end."
],
[
"{} km em {} min, sem passageiros. Chega a {} às {}{}, {} h antes de sair.",
"{} km in {} min, without passengers. It reaches {} at {}{}, {} h before it leaves."
],
[
"Vale só na variante «{}». Fora dela, o comboio vai por onde ia.",
"Applies only in the variant \"{}\". Outside it, the train keeps its usual route."
],
[
"Desafio «{}» aberto. Carrega em «Preparar» e faz o teu horário.",
"Challenge «{}» open. Press «Prepare» and make your timetable."
],
[
"A composição não consegue subir depois de {}: a rampa é de {} ‰.",
"The trainset cannot climb after {}: the gradient is {} ‰."
],
[
"A cada {} min, das {} às {}, com regresso, a {} km/h. Pára em todas.",
"Every {} min, from {} to {}, with return, at {} km/h. Stops everywhere."
],
[
"{} pessoas por dia querem ir para onde nenhum comboio as leva.",
"{} people per day want to go where no train takes them."
],
[
"Blueprint guardado em {}. No jogo, abre a lista de blueprints.",
"Blueprint saved in {}. In the game, open the list of blueprints."
],
[
"Este jogo ainda tem {}. Os comboios não passam por blueprints.",
"This game still has {}. Trains do not run over blueprints."
],
[
"O quilómetro tem de ficar entre {} e {}, num sítio sem estação.",
"The kilometre must be between {} and {}, where there is no station yet."
],
[
"Apaga também {}. Para os manter, usa antes «Soltar comboios».",
"It also deletes {}. To keep them, use «Release trains» instead."
],
[
"{}: {}, {} com comboios. Já estão escolhidas as que têm comboios.",
"{}: {}, {} with trains. The ones with trains are already chosen."
],
[
"{} fica na via {} às {}, e o {} está marcado para sair da via {} às {}.",
"{} stands on track {} from {}, and {} is set to leave from track {} at {}."
],
[
"{}: vai por outro percurso, por {}. Deixa de servir {}. Chega às {}",
"{}: takes another route, via {}. No longer serves {}. Arrives at {}"
],
[
"Sai de {} às {}{} e chega a {} às {}. Não gasta mais nenhum comboio.",
"It leaves {} at {}{} and reaches {} at {}. It uses no extra train."
],
[
"Não há tempo para a manobra: ficam {} min e ela precisa de {}.",
"There is no time for the shunt: {} min are left and it needs {}."
],
[
"Nas ligações espera-se {} min em média; o Marcha conseguiu {}.",
"People wait {} min on average at connections; Marcha managed {}."
],
[
"Sem par no jogo: {}{}. Os comboios que lá param ficam de fora.",
"No match in the game: {}{}. The trains that stop there are left out."
],
[
"O comboio {} passa numa estação que não existe no ficheiro.",
"Train {} calls at a station that is not in the file."
],
[
"vai por outro percurso, por {}. Deixa de servir {}. Chega às {}",
"takes another route, via {}. No longer serves {}. Arrives at {}"
],
[
"{} e depois {}. Contam os dois, e um não é conflito do outro.",
"{} and then {}. Both count, and they do not conflict with each other."
],
[
"{}: há estações sem plataformas. Esta linha não foi criada.",
"{}: some stations have no platforms. This line was not created."
],
[
"Às {}, em {}. O {} traz passageiros para ele e chega atrasado.",
"At {}, at {}. {} brings passengers for it and is running late."
],
[
"O {} chega às {} e o {} sai às {}. Quem muda espera pelo {}, às {}.",
"{} arrives at {} and {} leaves at {}. Passengers wait for {}, at {}."
],
[
"A cada {} min, das {} às {}, com regresso, a {} km/h. Pára em {}.",
"Every {} min, from {} to {}, with return, at {} km/h. Stops at {}."
],
[
"Cópia gravada, com {}. O jogo original ficou como estava.",
"Copy saved, with {}. The original game stayed as it was."
],
[
"O horário tem {}. Experimento mais uma via em cada sítio.",
"The timetable has {}. I try one more track at each place."
],
[
"{} tem {}. Escolhe as que queres; começa por uma ou duas. {}",
"{} has {}. Choose the ones you want; start with one or two. {}"
],
[
"{} Posso repará-lo: {}. O ficheiro original não se altera.",
"{} I can repair it: {}. The original file is not changed."
],
[
"O {} espera {} min. No dia todo: {} min de atraso, o melhor.",
"{} waits {} min. Over the whole day: {} min of delay, the best."
],
[
"Um comboio novo a render o mesmo paga-se em cerca de {}.",
"A new train earning the same pays for itself in about {}."
],
[
"tiro {} estações sem linha, sem quilómetro ou repetidas",
"I remove {} stations with no line, no kilometre or repeated"
],
[
"Entre {} e {}, às {}. A variante em vigor fecha este troço.",
"Between {} and {}, at {}. The current variant closes this section."
],
[
"Entre {} e {} não há nenhuma via que se possa usar para {}.",
"Between {} and {} there is no track that can be used towards {}."
],
[
"{}: vai por outro percurso. Deixa de servir {}. Chega às {}",
"{}: takes another route. No longer serves {}. Arrives at {}"
],
[
"De {} a {}, sempre à mesma hora. Não conta como conflito.",
"From {} to {}, always at the same time. It does not count as a conflict."
],
[
"Espera {} em {}, em vez de {}: a viagem vai em duas ordens.",
"Waits {} at {}, instead of {}: the trip goes in two orders."
],
[
"{}: uma das plataformas escolhidas já não está no jogo.",
"{}: one of the chosen platforms is no longer in the game."
],
[
"Às {}, o {} {}, e o {} {}. Marca as vias para teres a certeza.",
"At {}, {} {}, and {} {}. Set the tracks to be sure."
],
[
"Valores «{}» no projeto. Valem para os comboios novos.",
"“{}” defaults are in the project. They apply to new trains."
],
[
"Num dia com atrasos chegam a horas {}; no do Marcha, {}.",
"On a day with delays {} arrive on time; in Marcha’s, {}."
],
[
"Troço mais cheio: {} pessoas para {} lugares. {} chegavam.",
"Fullest section: {} people for {} seats. {} would be enough."
],
[
"Entre {} e {} faz {} km/h de média e a composição só dá {}.",
"Between {} and {} it averages {} km/h and the trainset only reaches {}."
],
[
"Voltaste a antes de «{}». Refazer traz tudo de volta.",
"You went back to before «{}». Redo brings everything back."
],
[
"«{}» é melhor em {} das {} medidas em que são diferentes.",
"\"{}\" is better on {} of the {} measures where they differ."
],
[
"{} chega à via {} às {}, no {}, e a manobra começa na via {}.",
"{} arrives on track {} at {}, with {}, and the shunt starts on track {}."
],
[
"{} passa a noite na via {}, e a manobra começa na via {}.",
"{} spends the night on track {}, and the shunt starts on track {}."
],
[
"Às {}, o {} {} e o {} {}. Marca as vias para teres a certeza.",
"At {}, {} {} and {} {}. Set the tracks to be sure."
],
[
"vai por outro percurso. Deixa de servir {}. Chega às {}",
"takes another route. No longer serves {}. Arrives at {}"
],
[
"{}. Fica guardado, mas só um conta para os conflitos.",
"{}. It is kept, but only one counts for conflicts."
],
[
"Em {}, a plataforma {} tem {} m e o comboio {} m: não cabe.",
"At {}, platform {} is {} m long and the train {} m: it does not fit."
],
[
"Entre as {} e as {}, a meio do dia. Cabia outra viagem?",
"Between {} and {}, in the middle of the day. Would another trip fit?"
],
[
"Entre {} e {} as horas não deixam tempo para a viagem.",
"Between {} and {} the times leave no room for the trip."
],
[
"«{}» não é uma data. Escreve por exemplo 24/12/2026.",
"«{}» is not a date. Write for example 24/12/2026."
],
[
"«{}» é melhor na única medida em que são diferentes.",
"\"{}\" is better on the only measure where they differ."
],
[
"{} está lá parada das {} às {} e o {} usa a mesma via às {}.",
"{} stands there from {} to {} and {} uses the same track at {}."
],
[
"{}, por falta de espaço. Num papel maior cabem mais.",
"{}, for lack of space. Bigger paper fits more."
],
[
"{}: com o {}, a viagem demora mais {} do que no horário.",
"{}: with {}, the trip takes {} longer than in the timetable."
],
[
"O OpenStreetMap pediu uma pausa. Tenta daqui a {} s.",
"OpenStreetMap asked for a pause. Try again in {} s."
],
[
"O segundo começa às {}, antes de o primeiro acabar.",
"The second starts at {}, before the first one ends."
],
[
"Só preencher as {} horas que faltam, pela distância",
"Only fill in the {} missing times, by distance"
],
[
"{} exportado. Abre-o no telemóvel ou no computador.",
"{} exported. Open it on the phone or the computer."
],
[
"Dura {}, com preparação e arrumação, e o máximo é {}.",
"It lasts {}, with preparation and closing, and the maximum is {}."
],
[
"Não encontrei no jogo uma das paragens da linha {}.",
"I did not find one of the stops of line {} in the game."
],
[
"{} é elétrica e o troço {} – {} não está eletrificado.",
"{} is electric and the section {} – {} is not electrified."
],
[
"O cruzamento muda de sítio, para o {} não esperar.",
"The meet moves to another place, so that {} does not wait."
],
[
"Num dia com atrasos chegam a horas {}, em vez de {}.",
"On a day with delays, {} arrive on time instead of {}."
],
[
"{} composições e veículos não estão em lado nenhum",
"{} trainsets and vehicles are nowhere"
],
[
"Cenário «{}» aberto. Carrega em «Fazer o horário».",
"Scenario “{}” opened. Press “Make the timetable”."
],
[
"Nenhuma plataforma chega aos {} m do maior comboio",
"No platform reaches the {} m of the longest train"
],
[
"Cada comboio custa em média {} por dia a circular.",
"Each train costs {} per day to run, on average."
],
[
"Tem {}. A norma é uma lista por número de comboio.",
"It has {}. The rule is one list per train number."
],
[
"{} está comprimido de uma maneira que não conheço.",
"{} is compressed in a way I do not know."
],
[
"Com esta semana repetida conduz {} e o máximo é {}.",
"If this week repeats it drives {} and the maximum is {}."
],
[
"Passa em {} às {}, na via {} (escolhida pelo Marcha).",
"Passes {} at {}, on track {} (chosen by Marcha)."
],
[
"Causa {} conflitos novos, e um fica por resolver.",
"Causes {} new conflicts, and one stays unsolved."
],
[
"O {} não cabe. A procurar um intervalo que caiba…",
"{} does not fit. Looking for an interval that does…"
],
[
"{} A hora de passagem é calculada pela distância.",
"{} The passing time is estimated from the distance."
],
[
"Cabe tudo se cada comboio puder mudar até {} min.",
"Everything fits if each train can change by up to {} min."
],
[
"Acaba em {} às {} e o dia seguinte começa em {} às {}.",
"It ends at {} at {} and the next day starts at {} at {}."
],
[
"Pára em {} às {}, na via {} (escolhida pelo Marcha).",
"Stops at {} at {}, on track {} (chosen by Marcha)."
],
[
"{} tem {} linhas. Escolhe as que queres, ou todas.",
"{} has {} lines. Choose the ones you want, or all of them."
],
[
"{} tem {} linhas. Escolhe as que queres, ou todas.{}",
"{} has {} lines. Choose the ones you want, or all of them.{}"
],
[
"Causa {} conflitos novos, e {} ficam por resolver.",
"Causes {} new conflicts, and {} stay unsolved."
],
[
"{}. Podem ser feitos de autocarro ou suprimidos.",
"{}. They can be run by bus or cancelled."
],
[
"{} fica na via {} às {}, e a manobra começa na via {}.",
"{} stands on track {} from {}, and the shunt starts on track {}."
],
[
"A cada {} min, das {} às {}, a {} km/h. Pára em todas.",
"Every {} min, from {} to {}, at {} km/h. Stops everywhere."
],
[
"{}: o comboio de referência já não está no jogo.",
"{}: the reference train is no longer in the game."
],
[
"{} tem {} linha. Escolhe as que queres, ou todas.",
"{} has {} line. Choose the ones you want, or all of them."
],
[
"{} tem {} linha. Escolhe as que queres, ou todas.{}",
"{} has {} line. Choose the ones you want, or all of them.{}"
],
[
"{} comboios atrasados, {} min à chegada, somados.",
"{} trains late, {} min on arrival in total."
],
[
"O {} também não se faz: era a mesma composição.",
"{} does not run either: it was the same trainset."
],
[
"O GitHub não respondeu ({}). Tenta mais tarde.",
"GitHub did not reply ({}). Try again later."
],
[
"{}. Diz em que estação ficam quando não andam.",
"{}. Say at which station they stay when idle."
],
[
"Não há tempo: a composição só está {} min em {}.",
"There is no time: the trainset is only {} min at {}."
],
[
"O {} espera {} min. No dia todo: {} min de atraso.",
"{} waits {} min. Over the whole day: {} min of delay."
],
[
"Leva a rede e {} pedidos. Os comboios não vão.",
"It takes the network and {} requests. The trains do not go."
],
[
"Não encontrei no jogo as paragens da linha {}.",
"I did not find the stops of line {} in the game."
],
[
"O normal é {}, mas entre as {} e as {} passam {} ({}).",
"The normal one is {}, but between {} and {} it takes {} ({})."
],
[
"Entre {} e {} faz {} km/h de média e o limite é {}.",
"Between {} and {} it averages {} km/h and the limit is {}."
],
[
"Sai às {}, mas o {} está à frente e só sai às {}.{}",
"It leaves at {}, but {} is in front and only leaves at {}.{}"
],
[
"Ligado a {}. O Marcha guarda e lê lá sozinho.",
"Linked to {}. Marcha saves and reads there by itself."
],
[
"São {} MB. Os teus projetos ficam como estão.",
"It is {} MB. Your projects stay as they are."
],
[
"Causa {} conflitos novos, já resolvidos aqui.",
"Causes {} new conflicts, already solved here."
],
[
"{} e {} estão lá ao mesmo tempo às {}, e só há {} {}.",
"{} and {} are there at the same time at {}, and there is only room for {} {}."
],
[
"{} comboio atrasado, {} min à chegada, somados.",
"{} train late, {} min on arrival in total."
],
[
"O cenário fala da estação {}, que não existe.",
"The scenario mentions the station {}, which does not exist."
],
[
"E mais {}. Escreve parte do nome para os ver.",
"And {} more. Type part of the name to see them."
],
[
"{} hora marcada; é calculada pela distância.",
"{} time set; it is worked out from the distance."
],
[
"tiro {} paragens em estações que não existem",
"I remove {} stops at stations that do not exist"
],
[
"Projeto novo com a rede de {}, sem comboios.",
"New project with the network of {}, without trains."
],
[
"{} dormem lá e precisam de {} m. A via tem {} m.",
"{} stay there overnight and need {} m. The track has {} m."
],
[
"Não consegui escrever na pasta do Marcha. {}",
"I could not write to the Marcha folder. {}"
],
[
"O horário conta com {} vias e o mapa só dá {}.",
"The timetable counts on {} tracks and the map only has {}."
],
[
"Ao ficheiro de resultados falta a coluna {}.",
"The results file is missing the column {}."
],
[
"{}: vai por outro percurso, por {}. Chega às {}",
"{}: takes another route, via {}. Arrives at {}"
],
[
"Atualizado: {} mudaram, {} entraram, {} saíram{}.",
"Updated: {} changed, {} came in, {} went out{}."
],
[
"A cada {} min, das {} às {}, a {} km/h. Pára em {}.",
"Every {} min, from {} to {}, at {} km/h. Stops at {}."
],
[
"{}: o {} tem {} m e não cabe na plataforma de {}.",
"{}: {} is {} m long and does not fit the platform at {}."
],
[
"Está «{}», mas a composição {} tem comboios.",
"It is «{}», but the trainset {} has trains."
],
[
"Estas estações não existem no projeto: {}{}.",
"These stations are not in the project: {}{}."
],
[
"Os dois usam a via {} de {}, por volta das {}.",
"Both use track {} in {}, around {}."
],
[
"{} estão lá ao mesmo tempo às {}, e só há {} {}.",
"{} are there at the same time at {}, and there is only room for {} {}."
],
[
"; faltam {} distâncias, que ficam com 5 km",
"; {} distances are missing and get 5 km"
],
[
"; {} ficaram de fora por não haver caminho",
"; {} were left out because there is no path"
],
[
"Acaba em {} às {} e a seguir começa em {} às {}{}.",
"It ends at {} at {} and then starts at {} at {}{}."
],
[
"A rede fala da estação {}, que não existe.",
"The network mentions the station {}, which does not exist."
],
[
"Quem vem no {} fica sem ligação nesse dia.",
"Passengers on {} have no connection that day."
],
[
"O Marcha fazia com menos {} min de atraso.",
"Marcha would have done it with {} min less delay."
],
[
"Semana de {}. Carrega para escolher outra.",
"Week of {}. Click to choose another one."
],
[
"{} comboios vão mais depressa do que {} km/h",
"{} trains go faster than {} km/h"
],
[
"{} O ficheiro não diz como são as agulhas.",
"{} The file does not say what the switches are like."
],
[
"Está em {} e em {}, e as duas têm comboios.",
"It is in {} and in {}, and both have trains."
],
[
"A estação {} não tem linha ou quilómetro.",
"Station {} has no line or kilometre."
],
[
"Não pode chegar a {} antes de partir de {}.",
"It cannot reach {} before leaving {}."
],
[
"{} tem {}. Escolhe as que queres, ou todas.{}",
"{} has {}. Choose the ones you want, or all of them.{}"
],
[
"Tem {} até ao dia seguinte e precisa de {}{}.",
"It has {} until the next day and needs {}{}."
],
[
"O {} fica parado até o outro passar, às {}.",
"{} stands still until the other passes, at {}."
],
[
"sem mudança de linha para lá chegar de {}",
"no crossover to get there from {}"
],
[
"Está a chegar a {} e a via {} ainda tem o {}.",
"It is arriving at {} and track {} still has {}."
],
[
"vai por outro percurso, por {}. Chega às {}",
"takes another route, via {}. Arrives at {}"
],
[
"{}{} tem {}. Escolhe as que queres, ou todas.{}",
"{}{} has {}. Choose the ones you want, or all of them.{}"
],
[
"{} comboio vai mais depressa do que {} km/h",
"{} train goes faster than {} km/h"
],
[
"A viagem média passa de {} para {} minutos.",
"The average trip goes from {} to {} minutes."
],
[
"O horário conta com {} vias e o jogo tem {}",
"The timetable counts on {} tracks and the game has {}"
],
[
"O preço por quilómetro passa de {} para {}.",
"The price per kilometre goes from {} to {}."
],
[
"Acaba em {} e o dia seguinte começa em {}.",
"It ends in {} and the next day starts in {}."
],
[
"Usa a via {}, que é só do outro sentido.",
"It uses track {}, which is only for the other direction."
],
[
"Tem {} engatadas e só se podem engatar {}.",
"It has {} coupled and only {} can be coupled."
],
[
"{} de turno, {} em comboios, pausa de {} min",
"{} shift, {} on trains, {} min break"
],
[
"Mudança entre as vias {} e {}, do lado de {}",
"Crossover between tracks {} and {}, on the {} side"
],
[
"A composição já não chega a tempo do {}.",
"The trainset no longer arrives in time for {}."
],
[
"{} cruzamentos possíveis nas agulhas de {}",
"{} possible crossings on the switches at {}"
],
[
"O {} fica retido em {}: sai com mais {} min.",
"{} is held at {}: it leaves {} min late."
],
[
"No dia todo: {} min de atraso, o melhor.",
"Over the whole day: {} min of delay, the best."
],
[
"Acaba aqui e faz já o {}, às {}. {} sem ele.",
"It ends here and runs as {} at {}. {} without it."
],
[
"As tuas últimas notas neste projeto: {}.",
"Your latest scores in this project: {}."
],
[
"Sem pontos enquanto houver conflitos: {}",
"No points while there are conflicts: {}"
],
[
"Não consegui encaixar o {} a cada {} min. {}",
"I could not fit {} every {} min. {}"
],
[
"entra na via {} (escolhida pelo Marcha)",
"enters track {} (chosen by Marcha)"
],
[
"Guardar em «{}» o que está aberto agora",
"Save what is open now in \"{}\""
],
[
"Sem posição no mapa: {}{}. Ficam de fora.",
"No position on the map: {}{}. They are left out."
],
[
"De {} para {} os intervalos são desiguais",
"From {} to {} the intervals are uneven"
],
[
"horas mudadas a partir de {}, até {}{} min",
"times changed from {}, up to {}{} min"
],
[
"Não pode partir de {} antes de chegar.",
"It cannot leave {} before arriving."
],
[
"Substitui {}. Podes anular com Ctrl+Z.",
"It replaces {}. You can undo with Ctrl+Z."
],
[
"O {} passa a parar sempre na via {} de {}.",
"{} now always stops on track {} at {}."
],
[
"sem mudança de linha para sair para {}",
"no crossover to leave towards {}"
],
[
"Leva a rede e {}. Os comboios não vão.",
"It takes the network and {}. The trains do not go."
],
[
"Para {} não sai nenhum entre as {} e as {}",
"None leaves for {} between {} and {}"
],
[
"O mais antigo é o {}. Escolhe o outro.",
"The older one is {}. Choose the other."
],
[
"Os comboios desta linha começam em {}.",
"The trains of this line start at {}."
],
[
"de devoluções por dia, {} dos bilhetes",
"in refunds per day, {} of ticket income"
],
[
"{} noutros percursos ou noutros dias.",
"{} on other routes or other days."
],
[
"Nenhum comboio passa em {} nesse dia.",
"No train passes {} on that day."
],
[
"A manobra das {} sai de outra via em {}",
"The {} shunt starts from another track at {}"
],
[
"{} precisam de {} m às {} e a via tem {} m.",
"{} need {} m at {} and the track is {} m long."
],
[
"{} e {} podem cruzar-se nas agulhas de {}",
"{} and {} may cross on the switches at {}"
],
[
"sai da via {} (escolhida pelo Marcha)",
"leaves track {} (chosen by Marcha)"
],
[
"Queres guardar o que mudaste em «{}»?",
"Do you want to save what you changed in “{}”?"
],
[
"{}: este comboio já não está no jogo.",
"{}: this train is no longer in the game."
],
[
"Há dois comboios {} nos mesmos dias.",
"There are two trains {} on the same days."
],
[
"Fica em {} às {} e o seguinte sai de {}.",
"It ends in {} at {} and the next one leaves from {}."
],
[
"O {} chega às {} e já não há {} a tempo.",
"{} arrives at {} and there is no {} left to catch."
],
[
"Exportado. O {} está dentro do .zip.",
"Exported. {} is inside the .zip."
],
[
"{} têm a mesma rotação no mesmo dia.",
"{} have the same roster on the same day."
],
[
"{} → {} para {} · {}, a mais curta de {} min",
"{} → {} to {} · {}, the shortest {} min"
],
[
"A experimentar folgas: {}, {} a horas…",
"Trying slack: {}, {} on time…"
],
[
"O {} ainda lá está. Espera {} min em {}.",
"{} is still there. It waits {} min at {}."
],
[
"faltam uns {} min no pior cruzamento",
"it is about {} min short at the worst crossing"
],
[
"{}, {}; {} para um lado e {} para o outro.",
"{}, {}; {} towards one side and {} towards the other."
],
[
"Falta o ficheiro {} dentro do GTFS.",
"The file {} is missing from the GTFS."
],
[
"Na via única entre {} e {}, das {} às {}.",
"On the single track between {} and {}, from {} to {}."
],
[
"Nenhum comboio para {} nestes dias.",
"No trains to {} on these days."
],
[
"{} extensões exportadas, em pastas.",
"{} extensions exported, in folders."
],
[
"vai por outro percurso. Chega às {}",
"takes another route. Arrives at {}"
],
[
"{}: em {} passa a parar {}, em vez de {}.",
"{}: at {} it now stops {}, instead of {}."
],
[
"{} comboios. Escolhe os que queres.{}",
"{} trains. Choose the ones you want.{}"
],
[
"Escolhe o «{}», ou um mais recente.",
"Choose “{}”, or a newer one."
],
[
"1 comboio, o primeiro chega às {}. {}",
"1 train, the first arrives at {}. {}"
],
[
"Há uma versão nova do Marcha: a {}",
"There is a new version of Marcha: {}"
],
[
"Já concluíste {} de {} tutoriais: {}%.",
"You have completed {} of {} tutorials: {}%."
],
[
"Não fica material em {} nesse dia.",
"No stock stays at {} that day."
],
[
"De {} a {}, a cada {} min, das {} às {}, {}{}{}.",
"From {} to {}, every {} min, from {} to {}, {}{}{}."
],
[
"O teu melhor até agora: {} em 100.",
"Your best so far: {} out of 100."
],
[
"O {} está estragado ou incompleto.",
"{} is damaged or incomplete."
],
[
"De {} a {}, a cada {} min{}, das {} às {}, {}{}{}.",
"From {} to {}, every {} min{}, from {} to {}, {}{}{}."
],
[
"Não há caminho para o comboio {}.",
"There is no path for train {}."
],
[
"Distância até à estação {}, em km",
"Distance to station {}, in km"
],
[
"{} m, {} t, {} lugares, máxima {} km/h.",
"{} m, {} t, {} seats, maximum {} km/h."
],
[
"Projeto: {} estações, {} comboios, {}",
"Project: {} stations, {} trains, {}"
],
[
"O que fazer com o que está em {}?",
"What to do with what is in {}?"
],
[
"{} extensão exportada, em pastas.",
"{} extension exported, in folders."
],
[
"Não passa aqui. Era às {}, para {}.",
"Does not call here. It was at {}, to {}."
],
[
"Quem vem no {} espera pelo {}, às {}.",
"Passengers on {} wait for {}, at {}."
],
[
"«{}» veio da pasta das extensões.",
"“{}” came from the extensions folder."
],
[
"{} no .zip, cada um na sua pasta.",
"{} in the .zip, each in its own folder."
],
[
"{} entre {} e {}: vê o horário do dia",
"{} between {} and {}: see the timetable for the day"
],
[
"Traçado de {} de {}, e as vias de {}.",
"Route for {} of {}, and the tracks of {}."
],
[
"Em {} passa a parar {}, em vez de {}.",
"At {} it now stops for {}, instead of {}."
],
[
"Falta a distância até {}, em km.",
"The distance to {} is missing, in km."
],
[
"Não há nenhuma estação com «{}».",
"There is no station with «{}»."
],
[
"Não consegui abrir o exemplo. {}",
"I could not open the example. {}"
],
[
"Perde-se a ligação do {} ao {} em {}",
"The connection from {} to {} at {} is missed"
],
[
"Carrega para voltar a ligar a {}",
"Press to link to {} again"
],
[
"{} com dados do registo europeu.",
"{} with data from the European register."
],
[
"A experimentar soluções: {} de {}…",
"Trying solutions: {} of {}…"
],
[
"{}: o {} espera pelos passageiros.",
"{}: {} waits for the passengers."
],
[
"{}: é feito de autocarro, de {} a {}",
"{}: runs as a bus, from {} to {}"
],
[
"{} não é uma extensão do Marcha.",
"{} is not a Marcha extension."
],
[
"Não há caminho para o pedido {}.",
"There is no route for the request {}."
],
[
"{} tem duas versões no mesmo dia",
"{} has two versions on the same day"
],
[
"Segue outras listas: {}, tinha {}.",
"Follows other lists: {}, had {}."
],
[
"Falta o código de {} nas regras.",
"The code of {} is missing from the rules."
],
[
"Entre {} e {} faz {} km/h de média.",
"Between {} and {} it averages {} km/h."
],
[
"{}, {} h desde a primeira partida",
"{}, {} h since the first departure"
],
[
"Vias iguais em toda a linha {}.",
"Same tracks on the whole line {}."
],
[
"Muda {} comboios, {} min ao todo.",
"It changes {} trains, {} min in all."
],
[
"Muda 1 comboio, {} min ao todo.",
"It changes 1 train, {} min in all."
],
[
"Parte às {} em vez das {}. Anda {}.",
"Departs at {} instead of {}. Runs {}."
],
[
"Chega às {} em vez das {}. Anda {}.",
"Arrives at {} instead of {}. Runs {}."
],
[
"{} comboios com horas estimadas",
"{} trains with estimated times"
],
[
"O tempo de paragem mudou em {}.",
"The dwell time changed at {}."
],
[
"Só cabem {} m entre as agulhas.",
"Only {} m fit between the switches."
],
[
"{} e {} têm a mesma abreviatura.",
"{} and {} have the same abbreviation."
],
[
"{} km em {}{} min, {} km/h de média.",
"{} km in {}{} min, {} km/h on average."
],
[
"Não há lugar para dormir em {}",
"No room for the night at {}"
],
[
"A via está {}. O {} espera {} min{}.",
"The track is {}. {} waits {} min{}."
],
[
"{} comboios por outro percurso",
"{} trains on another route"
],
[
"No dia todo: {} min de atraso.",
"Over the whole day: {} min of delay."
],
[
"é feito de autocarro, de {} a {}",
"runs as a bus, from {} to {}"
],
[
"{}: passa a andar {}, em vez de {}",
"{}: now runs on {}, instead of {}"
],
[
"O {} já não tem mais paragens.",
"{} has no more stops."
],
[
"Mais {}. Filtra para os veres.",
"{} more. Filter to see them."
],
[
"«{}» guardada nas extensões: {}.",
"\"{}\" saved in the extensions: {}."
],
[
"Não há nenhuma arrumação «{}».",
"There is no layout \"{}\"."
],
[
"Eram {} comboios e agora são {}.",
"There were {} trains and now there are {}."
],
[
"A lista {} passa a chamar-se {}.",
"The list {} is now called {}."
],
[
"Escreve um número entre {} e {}.",
"Write a number between {} and {}."
],
[
"{}: {} a quem quer ir para onde.",
"{}: {} to who wants to go where."
],
[
"Tem {} min em {} e precisa de {}.",
"It has {} min in {} and needs {}."
],
[
"Não encontrei a estação «{}».",
"I could not find the station «{}»."
],
[
"{}: de {} conflitos, ainda há {}…",
"{}: of {} conflicts, {} are left…"
],
[
"Ocupado: {} min em 120, ou {}%.",
"Taken: {} min of 120, or {}%."
],
[
"O {} voltou às horas normais.",
"{} is back to its normal times."
],
[
"{} comboio por outro percurso",
"{} train on another route"
],
[
"Chega às {}, {} min mais tarde.",
"Arrives at {}, {} min later."
],
[
"Projeto novo com a rede «{}».",
"New project with the network \"{}\"."
],
[
"Não se faz. Era às {}, para {}.",
"Does not run. It was at {}, to {}."
],
[
"Sai às {} e o {} está à frente.",
"It leaves at {} and {} is in the way."
],
[
"O {} espera pelos passageiros",
"{} waits for the passengers"
],
[
"O {} não cabe a cada {} min: {}. {}",
"{} does not fit every {} min: {}. {}"
],
[
"Fica suprimido a partir de {}",
"Cancel it from {} on"
],
[
"não tem entrada do lado de {}",
"it has no way in from {}"
],
[
"{} mais depressa do que {} km/h",
"{} faster than {} km/h"
],
[
"potência de {} kW, em vez de {}",
"power of {} kW, instead of {}"
],
[
"Preço verdadeiro por km de {}",
"Real price per km of {}"
],
[
"Não sei escrever na linha {}.",
"I cannot write to line {}."
],
[
"É feito pelo {}, e era pelo {}.",
"It is done by {}, and was done by {}."
],
[
"Etiquetas novas em {} do jogo",
"New tags on {} in the game"
],
[
"{} está duas vezes na lista.",
"{} is in the list twice."
],
[
"Entre {} e {}, por volta das {}.",
"Between {} and {}, around {}."
],
[
"Número de vias da estação {}",
"Number of tracks at station {}"
],
[
"«{}» não são dias da semana.",
"«{}» are not days of the week."
],
[
"Não consegui guardar em {}: {}",
"I could not save to {}: {}"
],
[
"{}: sai {} min mais tarde, às {}",
"{}: leaves {} min later, at {}"
],
[
"Chega às {}, {} min mais cedo.",
"Arrives at {}, {} min earlier."
],
[
"Pôr um autocarro a servir {}",
"Run a bus to serve {}"
],
[
"«{}» guardada nas extensões.",
"“{}” saved in your extensions."
],
[
"{}, como no resto do projeto",
"{}, as in the rest of the project"
],
[
"Autocarro novo, chega às {}.",
"New bus, arrives at {}."
],
[
"passa a andar {}, em vez de {}",
"now runs on {}, instead of {}"
],
[
"{}: a melhor até agora tem {}.",
"{}: the best so far has {}."
],
[
"Do {} para o {}, em {}, com {} min",
"From {} to {}, at {}, with {} min"
],
[
"Plataformas de reserva em {}",
"Spare platforms at {}"
],
[
"{}: {} parte de outra estação",
"{}: {} leaves from another station"
],
[
"Tem de ser às {} ou depois.",
"It must be at {} or later."
],
[
"Apagar «{}» deste aparelho?",
"Delete «{}» from this device?"
],
[
"Tens a última versão, a {}.",
"You have the latest version, {}."
],
[
"Escreve um número de {} a {}.",
"Type a number from {} to {}."
],
[
"chegam a horas (até {} min)",
"arrive on time (up to {} min)"
],
[
"{} e {} cruzam-se nas agulhas",
"{} and {} cross on the switches"
],
[
"Só chega a {}, a partir de {}",
"Only reaches {}, starting from {}"
],
[
"{}: sai {} min mais cedo, às {}",
"{}: leaves {} min earlier, at {}"
],
[
"Autocarro novo às {} para {}.",
"New bus at {} to {}."
],
[
"Todas as mudanças. De {} a {}",
"All the changes. From {} to {}"
],
[
"{} em dois bocados seguidos",
"{} in two pieces, one after the other"
],
[
"{}: um é um bocado do outro",
"{}: one is a piece of the other"
],
[
"Na {} há {} e eram precisos {}.",
"In the {} there are {} and {} were needed."
],
[
"De {} para {} por quilómetro.",
"From {} to {} per kilometre."
],
[
"Mudou de horas: {}, tinha {}.",
"Changed times: {}, had {}."
],
[
"Resultado de {} no projeto.",
"Results of {} in the project."
],
[
"Comboio de referência de {}",
"Reference train of {}"
],
[
"{}, à espera de escolheres.",
"{}, waiting for you to choose."
],
[
"{} comboios sem rotação ao {}",
"{} trains without a roster on {}"
],
[
"O {} não anda nesses dias.",
"{} does not run on those days."
],
[
"{} tem {} m e a via {} tem {} m.",
"{} is {} m long and track {} is {} m."
],
[
"Dura {} h e o máximo é {} h.",
"It lasts {} h and the maximum is {} h."
],
[
"{} comboios sem composição",
"{} trains without a trainset"
],
[
"tiro {} comboios sem horas",
"I remove {} trains without times"
],
[
"{} passa num troço fechado",
"{} runs over a closed section"
],
[
"Em {}. As horas não mudam.",
"In {}. Times do not change."
],
[
"{}, o primeiro chega às {}. {}{}",
"{}, the first arrives at {}. {}{}"
],
[
"{} composições na via {} de {}",
"{} trainsets on track {} at {}"
],
[
". Vai com {} min de atraso",
". It is running {} min late"
],
[
"sai {} min mais tarde, às {}",
"leaves {} min later, at {}"
],
[
"chega a {} mais {} min tarde",
"reaches {} {} min later"
],
[
"{} não está em lado nenhum",
"{} is nowhere"
],
[
"O Marcha sozinho tinha {}.",
"Marcha on its own had {}."
],
[
"A melhor até agora tem {}.",
"The best one so far has {}."
],
[
"{} repetido, igual em tudo",
"{} repeated, identical"
],
[
"{} estações acrescentadas.",
"{} stations added."
],
[
"Arrumação «{}» atualizada.",
"Layout \"{}\" updated."
],
[
"O turno passa a ser do {}{}{}.",
"The shift is now done by {}{}{}."
],
[
"O tipo {} do teu jogo, em {}",
"Type {} from your game, at {}"
],
[
"{} comboios sem rotação à {}",
"{} trains without a roster on {}"
],
[
"{} comboio sem rotação ao {}",
"{} train without a roster on {}"
],
[
"{}: pouco tempo antes do {}",
"{}: too little time before {}"
],
[
"{} segue perto demais do {}",
"{} follows {} too closely"
],
[
"Não há nenhum comboio {}.",
"There is no train {}."
],
[
"«{}» não é uma opção de {}.",
"«{}» is not an option of {}."
],
[
"{} sem via no seu sentido",
"{} has no track in its direction"
],
[
"Calculados com forças: {}",
"Calculated with forces: {}"
],
[
"{} fica preso na via {} de {}",
"{} is trapped on track {} at {}"
],
[
"Marcha de serviço {}, às {}",
"Empty run {}, at {}"
],
[
"Conduz {} e o máximo {} é {}.",
"It drives {} and the maximum {} is {}."
],
[
"Começa em {} e acaba em {}.",
"It starts at {} and ends at {}."
],
[
"Juntei o que mudou em {}.",
"I merged what changed in {}."
],
[
"Passa em {} às {}, na via {}.",
"Passes {} at {}, on track {}."
],
[
"sai {} min mais cedo, às {}",
"leaves {} min earlier, at {}"
],
[
"Não se chega à via {} de {}",
"Track {} at {} cannot be reached"
],
[
"suprimido, de {} às {} até {}",
"cancelled, from {} at {} to {}"
],
[
"Suprimido, de {} às {} até {}",
"Cancelled, from {} at {} to {}"
],
[
"{} comboios em circulação",
"{} trains running"
],
[
"O {} sai de outra via em {}",
"{} leaves from another track at {}"
],
[
"A via {} de {} está ocupada",
"Track {} at {} is occupied"
],
[
", {} ficaram como estavam",
", {} stayed as they were"
],
[
"«{}» abriu noutra janela.",
"“{}” opened in another window."
],
[
"Não consegui abrir «{}». {}",
"Could not open “{}”. {}"
],
[
"aberto noutra janela · {}",
"open in another window · {}"
],
[
"Parte às {}, em vez das {}.",
"Departs at {}, instead of {}."
],
[
"O {} sai do «mothballed».",
"{} leaves “mothballed”."
],
[
"A plataforma mudou em {}.",
"The platform changed at {}."
],
[
"Partia às {} e agora às {}.",
"It left at {} and now at {}."
],
[
"{}: vão na próxima cópia.",
"{}: they go in the next copy."
],
[
"{} comboio sem rotação à {}",
"{} train without a roster on {}"
],
[
"{} comboios sem turno ao {}",
"{} trains without a shift on {}"
],
[
"{} depressa demais para {}",
"{} is too fast for {}"
],
[
"{}: dorme noutra estação",
"{}: spends the night elsewhere"
],
[
"Feriados nacionais de {}",
"National holidays of {}"
],
[
"«{}» não é um número ({}).",
"«{}» is not a number ({})."
],
[
"Não consegui guardar. {}",
"I could not save. {}"
],
[
"Horário válido de {} a {}.",
"Timetable valid from {} to {}."
],
[
"Sai às {}, {} min depois. {}",
"It leaves at {}, {} min later. {}"
],
[
"Folga acertada para {}%.",
"Margin adjusted to {}%."
],
[
"Pára em {} às {}, na via {}.",
"Stops at {} at {}, on track {}."
],
[
"O que mais muda: {} min.",
"Biggest change: {} min."
],
[
"{}: espera mais {} min em {}",
"{}: waits {} min longer at {}"
],
[
"{}; espera mais {} min em {}",
"{}; waits {} min longer at {}"
],
[
"Nesta extensão falta {}.",
"This extension is missing {}."
],
[
"É feito de autocarro. {}",
"Runs as a bus. {}"
],
[
"Parte às {} em vez das {}.",
"Departs at {} instead of {}."
],
[
"Chega às {} em vez das {}.",
"Arrives at {} instead of {}."
],
[
"Arrumar o material em {}",
"Stable the stock at {}"
],
[
"«{}» guardado e fechado.",
"“{}” saved and closed."
],
[
"Faltam {} comboios para {}",
"{} trains are missing to {}"
],
[
"traçado em {} de {} troços",
"route for {} of {} sections"
],
[
"Deixa de andar o das {}.",
"The one at {} no longer runs."
],
[
"Arrumação «{}» guardada.",
"Layout \"{}\" saved."
],
[
"Ver no vídeo com voz: {}",
"Watch in the narrated video: {}"
],
[
"Parte às {}, em vez das {}",
"Leaves at {}, instead of {}"
],
[
"O {} é de outra empresa.",
"{} belongs to another company."
],
[
"Mudanças de linha em {}.",
"Crossovers at {}."
],
[
"Positiva se sobe para {}",
"Positive if it climbs towards {}"
],
[
"{} comboios sem turno à {}",
"{} trains without a shift on {}"
],
[
"{} comboio sem turno ao {}",
"{} train without a shift on {}"
],
[
"Abreviatura {} repetida",
"Abbreviation {} used twice"
],
[
"{} e {} não são vizinhas.",
"{} and {} are not neighbours."
],
[
"{}{} min em toda a viagem",
"{}{} min for the whole trip"
],
[
"{} já está nesta linha.",
"{} is already on this line."
],
[
"Ainda há {} no projeto.",
"{} left in the project."
],
[
"O {} passa para a via {}.",
"{} moves to track {}."
],
[
"Pára em {} de {} estações",
"Stops at {} of {} stations"
],
[
"passa-lhe à frente o {}",
"{} overtakes it"
],
[
"Não consegui abrir {}. {}",
"I could not open {}. {}"
],
[
"Tempos calculados do {}",
"Calculated times of {}"
],
[
"Não cabem na via {} de {}",
"They do not fit on track {} at {}"
],
[
"tem {} m e o comboio {} m",
"has {} m and the train {} m"
],
[
"ocupada pelo {} até às {}",
"taken by {} until {}"
],
[
"O {} usa a via {} de {} a {}.",
"{} uses track {} at {} on {}."
],
[
"A seguinte é o {}, às {}.",
"The next one is {}, at {}."
],
[
"Muda {}, {} min ao todo. {}",
"Changes {}, {} min in total. {}"
],
[
"Aspeto «{}» no projeto.",
"Look \"{}\" applied to the project."
],
[
"Passa a sair da via {}.",
"It now leaves from track {}."
],
[
"A desenhar a rede e {}…",
"Drawing the network and {}…"
],
[
"Falta 1 comboio para {}",
"1 train is missing to {}"
],
[
"A pasta do Marcha é {}.",
"The Marcha folder is {}."
],
[
"{} extensões exportadas",
"{} extensions exported"
],
[
"{} - Marcha.nimbyrails5",
"{} - Marcha.nimbyrails5"
],
[
"Troço lento entre {} e {}",
"Slow section between {} and {}"
],
[
"Não se liga ao jogo: {}",
"Not linked to the game: {}"
],
[
", e também pode usar {}",
", and it can also use {}"
],
[
"Estação do jogo para {}",
"Station in the game for {}"
],
[
"{} comboio sem turno à {}",
"{} train without a shift on {}"
],
[
"{} com horas estimadas",
"{} has estimated times"
],
[
"{} não tem quem a puxe",
"{} has nothing to pull it"
],
[
"{} não está ao serviço",
"{} is not in service"
],
[
"{} em duas composições",
"{} is in two trainsets"
],
[
"{}: {} e {} ao mesmo tempo",
"{}: {} and {} at the same time"
],
[
"Ligação apertada em {}",
"Tight connection in {}"
],
[
"Entre {} e {}, das {} às {}.",
"Between {} and {}, from {} to {}."
],
[
"Percurso do {} mudado.",
"Route of {} changed."
],
[
"Refazer as horas do {}",
"Recalculate the times of {}"
],
[
"{} tem unidades a mais",
"{} has too many units"
],
[
"Próximo conflito às {}",
"Next conflict at {}"
],
[
"O {} chega às {} e o {} {}. {}",
"{} arrives at {} and {} {}. {}"
],
[
"Resolver conflitos: {}",
"Solve conflicts: {}"
],
[
"Muda {}, {} min ao todo.",
"It changes {}, {} min in all."
],
[
"Antes de juntar com {}",
"Before merging with {}"
],
[
"espera mais {} min em {}",
"waits {} min longer at {}"
],
[
"Perdem-se {} ligações.",
"{} connections are lost."
],
[
"Nesta variante tem {}.",
"In this variant it has {}."
],
[
"O {} voltou ao normal.",
"{} is back to normal."
],
[
"{} está na via {} de {}, {}.",
"{} is on track {} at {}, {}."
],
[
"Sai {} min mais tarde.",
"It leaves {} min later."
],
[
"{}: segue primeiro o {}.",
"{}: {} goes first."
],
[
"Gráfico da proposta {}",
"Graph of the proposal {}"
],
[
"A cada {} min já cabe.",
"Every {} min it fits."
],
[
"Leva {} min de atraso.",
"It is {} min late."
],
[
"Agulhas do jogo em {}.{}",
"Switches from the game at {}.{}"
],
[
"{} composições {} juntas",
"{} {} trainsets together"
],
[
"{} que composição usa.",
"{} which trainset it uses."
],
[
"Turno novo «{}», com {}{}.",
"New shift “{}”, with {}{}."
],
[
"de {} estações ligadas",
"of {} stations linked"
],
[
"Passou a chamar-se {}.",
"Is now called {}."
],
[
"Tinha {} e agora tem {}.",
"It had {} and now has {}."
],
[
"{} passa a chamar-se {}{}.",
"{} is now called {}{}."
],
[
"{} não demora a andar",
"{} takes no time to run"
],
[
"Ligação perdida em {}",
"Missed connection in {}"
],
[
"percurso: {} – {} → {} – {}",
"route: {} – {} → {} – {}"
],
[
"«{}» não é um número.",
"«{}» is not a number."
],
[
"Comprimento da via {}",
"Length of track {}"
],
[
"{}, {} km. {} esta linha.",
"{}, {} km. {} this line."
],
[
"{} minutos mais tarde",
"{} minutes later"
],
[
"{} com {} min de atraso",
"{} running {} min late"
],
[
"Não há comboios a {}.",
"There are no trains on {}."
],
[
"Horas do {} refeitas.",
"Times of {} recalculated."
],
[
"{} e {} frente a frente",
"{} and {} head-on"
],
[
"sai {} min mais tarde",
"leaves {} min later"
],
[
"Leva as regras de {}.",
"Takes the rules for {}."
],
[
"Estação de {}. De {} a {}",
"Station: {}. From {} to {}"
],
[
"manobra para a via {}",
"shunt to track {}"
],
[
"{} ainda não tem vias",
"{} has no tracks yet"
],
[
"{}: espera pela via {}.",
"{}: wait for track {}."
],
[
"Volta para trás em {}",
"Turn back at {}"
],
[
"não tem saída para {}",
"it has no way out to {}"
],
[
"{} E em mais {} sítios.",
"{} And at {} more places."
],
[
"Usar a arrumação «{}»",
"Use the layout \"{}\""
],
[
"velocidade de {} km/h",
"speed of {} km/h"
],
[
"{} linhas escolhidas.",
"{} lines chosen."
],
[
"Comboio novo às {}, {}.",
"New train at {}, {}."
],
[
"Dois caminhos: {} ou {}",
"Two ways: {} or {}"
],
[
"Comboio da rotação {}",
"Train of roster {}"
],
[
"{} minutos mais cedo",
"{} minutes earlier"
],
[
"Via e manobras em {}",
"Track and shunting in {}"
],
[
"Apagar o serviço {}?",
"Delete the service {}?"
],
[
"Exemplo «{}» aberto.",
"Example «{}» opened."
],
[
"Com as forças de {}.",
"With the forces of {}."
],
[
"{} ultrapassa o {} em {}",
"{} overtakes {} at {}"
],
[
"Não consigo ler {}: {}",
"I cannot read {}: {}"
],
[
"Das {} às {} h (vazio)",
"From {} to {} h (empty)"
],
[
"Suprime {} comboios.",
"Cancels {} trains."
],
[
"pára em {} mais {} min",
"stops {} {} min longer"
],
[
"sai {} min mais cedo",
"leaves {} min earlier"
],
[
"Mapa de linhas, {}. {}",
"Line map, {}. {}"
],
[
"{} não tem essa via.",
"{} has no such track."
],
[
"Passar para a via {}",
"Move to track {}"
],
[
"O {} chega já à via {}",
"{} arrives on track {} directly"
],
[
"{}: o {} parte à hora.",
"{}: {} leaves on time."
],
[
"{}: vai para a via {}.",
"{}: go to track {}."
],
[
"Também há outros {} {}",
"There are {} more called {}"
],
[
"{} E em mais {} sítio.",
"{} And at {} more place."
],
[
"Ficaram de fora: {}.",
"Left out: {}."
],
[
"Todos os troços ({})",
"All sections ({})"
],
[
"{} estações não têm",
"{} stations have no"
],
[
"{} é grande demais.",
"{} is too large."
],
[
"Falta uma via em {}",
"A track is missing in {}"
],
[
"Editar o serviço {}",
"Edit service {}"
],
[
"Comboio {} apagado.",
"Train {} deleted."
],
[
"{} · mínimo {} min · {}",
"{} · minimum {} min · {}"
],
[
"O {} não passa em {}.",
"The {} does not pass {}."
],
[
"«{}» não é uma cor.",
"«{}» is not a colour."
],
[
"em circulação às {}",
"running at {}"
],
[
"chega {} min tarde.",
"arrives {} min late."
],
[
"{} em contramão em {}",
"{} runs wrong way at {}"
],
[
"{} com {} composições",
"{} with {} trainsets"
],
[
"{} espera pelo {} em {}",
"{} waits for {} at {}"
],
[
"{} espera pela {} do {}",
"{} waits for the {} of {}"
],
[
"Cabem de noite: {}.",
"Fit overnight: {}."
],
[
"Deixa de servir {}.",
"It no longer serves {}."
],
[
"Via de parque em {}",
"Yard track at {}"
],
[
"Segue primeiro o {}",
"{} goes first"
],
[
"Opções do painel {}",
"Options of the {} panel"
],
[
"comprimento de {} m",
"length of {} m"
],
[
"Comboio novo às {}.",
"New train at {}."
],
[
"{}: falta uma caixa",
"{}: a car is missing"
],
[
"{} linha escolhida.",
"{} line chosen."
],
[
"Mais comboios em {}",
"More trains on {}"
],
[
"Só cabe em {} de {}: {}",
"Fits only {} of {}: {}"
],
[
"Deixa de andar o {}",
"{} stops running"
],
[
"{} fica {} parado em {}",
"{} stays idle for {} at {}"
],
[
"Cerca de {} em vias",
"About {} in track"
],
[
"Número {} repetido",
"Number {} used twice"
],
[
"{} depressa demais",
"{} is too fast"
],
[
"{}: turno comprido",
"{}: shift too long"
],
[
"{} não tem a via {}.",
"{} has no track {}."
],
[
"{} no mesmo cantão",
"{} in the same block"
],
[
"{} frente a frente",
"{} head-on"
],
[
"Comboio {} criado.",
"Train {} created."
],
[
"Tirar {} deste dia",
"Remove {} from this day"
],
[
"{}, das regras de {}",
"{}, from the rules for {}"
],
[
"{} sem {} que chegue",
"{} without enough {}"
],
[
"Não dá: a via {} {}.",
"Not possible: track {} {}."
],
[
"{} para a via {} de {}",
"{} to track {} at {}"
],
[
"e atrasa mais {}: {}{}",
"and delays {} more: {}{}"
],
[
"Atenção: a via {}.",
"Careful: track {}."
],
[
"espera mais {} em {}",
"waits {} more at {}"
],
[
"A descarregar… {}%",
"Downloading… {}%"
],
[
"Guiado · {} passos",
"Guided · {} steps"
],
[
"{} com outros dias",
"{} with other days"
],
[
"Este projeto, «{}»",
"This project, \"{}\""
],
[
"deixa de servir {}",
"no longer serves {}"
],
[
"Espera pela via {}",
"Wait for track {}"
],
[
"Que via para o {}?",
"Which track for {}?"
],
[
"Chega com mais {}.",
"It arrives {} later."
],
[
"O que fazer ao {}?",
"What to do with {}?"
],
[
"Faltam {} comboios",
"{} trains are missing"
],
[
"faltam resolver {}",
"{} left to solve"
],
[
"Também há outro {}",
"There is another {}"
],
[
"{} e {} andam juntos",
"{} and {} run together"
],
[
"Fechar o painel {}",
"Close the {} panel"
],
[
"Mais uma via em {}",
"One more track at {}"
],
[
"Via dupla entre {}",
"Double track between {}"
],
[
"Mais lugares em {}",
"More seats on {}"
],
[
"{} {} pontos de via.",
"{} {} track points."
],
[
"{} não tem comboio",
"{} has no train"
],
[
", mais ou menos {}",
", give or take {}"
],
[
"{} salta estações",
"{} skips stations"
],
[
"{} sem composição",
"{} has no trainset"
],
[
"Circula de {} a {}.",
"Runs from {} to {}."
],
[
"Não circula a {}.",
"Does not run on {}."
],
[
"O {} espera {} min.",
"{} waits {} min."
],
[
"{} de {} garantidas",
"{} of {} guaranteed"
],
[
"{} e {} importados.",
"{} and {} imported."
],
[
"manobra {}via {} → {}",
"shunting {}track {} → {}"
],
[
"Sentido da via {}",
"Direction of track {}"
],
[
"Ir engatada no {}",
"Go coupled to {}"
],
[
"espera até {} min{}",
"waits up to {} min{}"
],
[
"sai {} mais {}, às {}",
"leaves {} {}, at {}"
],
[
"Ver {} comprimida",
"See {} compressed"
],
[
"Passa de {} para {}",
"Goes from {} to {}"
],
[
"{} e {} no projeto.",
"{} and {} in the project."
],
[
"Começar na via {}",
"Start on track {}"
],
[
"O {} parte à hora",
"{} leaves on time"
],
[
"Vai para a via {}",
"Go to track {}"
],
[
"Sem saída para {}",
"No way out to {}"
],
[
", válido de {} a {}",
", valid from {} to {}"
],
[
"{} regras, {} cores",
"{} rules, {} colours"
],
[
"1 regra, {} cores",
"1 rule, {} colours"
],
[
"potência de {} kW",
"power of {} kW"
],
[
"Média dos {} dias",
"Average of the {} days"
],
[
"aberto agora · {}",
"open now · {}"
],
[
"{} sem rotação à {}",
"{} without roster on {}"
],
[
"{} sem catenária",
"{} has no overhead line"
],
[
"Tem de ficar {}{}{}.",
"It must be {}{}{}."
],
[
"PK da estação {}",
"Kilometre point of station {}"
],
[
"Apaga também {}.",
"It also deletes {}."
],
[
"A seguir, de {}:",
"Next, from {}:"
],
[
"{} nesta rotação",
"{} in this roster"
],
[
"{} km por semana",
"{} km per week"
],
[
"Atrasa mais {}: {}{}",
"It also delays {}: {}{}"
],
[
"só espera {} min",
"only waits {} min"
],
[
"· no horário: {}{}",
"· in the timetable: {}{}"
],
[
"{} de {} com tempo",
"{} of {} with time"
],
[
"usa a via {} em {}",
"uses track {} at {}"
],
[
"A guardar em {}…",
"Saving to {}…"
],
[
"{} comboios sem {}",
"{} trains without {}"
],
[
"{} está pronto. {}",
"{} is ready. {}"
],
[
"{} regras, 1 cor",
"{} rules, 1 colour"
],
[
"{} km/h de média",
"{} km/h on average"
],
[
"{} sem percurso",
"{} has no route"
],
[
"{} não cabe em {}",
"{} does not fit in {}"
],
[
"depois de {} ({})",
"after {} ({})"
],
[
"{} na mesma via",
"{} on the same track"
],
[
"Apagar a via {}",
"Delete track {}"
],
[
"{}% de frenagem",
"{}% braking"
],
[
"Continuar de {}",
"Continue from {}"
],
[
"{} e {} trazidos.",
"{} and {} brought in."
],
[
"comboios sem {}",
"trains without {}"
],
[
"De «{}» para «{}»",
"From «{}» to «{}»"
],
[
"Válido de {} a {}",
"Valid from {} to {}"
],
[
"{} - comparação",
"{} - comparison"
],
[
"{} (da rotação)",
"{} (from the roster)"
],
[
"{} já responde.",
"{} is responding again."
],
[
"{}: partida de {}",
"{}: departure from {}"
],
[
"{} · passo {} de {}",
"{} · step {} of {}"
],
[
"Ver o vídeo: {}",
"Watch the video: {}"
],
[
"{} de autocarro",
"{} by bus"
],
[
"de véspera – {}",
"overnight – {}"
],
[
"entra na via {}",
"enters track {}"
],
[
"Está livre, {}.",
"It is free, {}."
],
[
"O {} segue até {}",
"{} carries on to {}"
],
[
"Avisos leves {}",
"Minor warnings {}"
],
[
". Folha {} de {}.",
". Sheet {} of {}."
],
[
"{} para a cópia",
"{} into the copy"
],
[
"«{}» parou em: {}",
"“{}” stopped at: {}"
],
[
", feito pelo {}",
", done by {}"
],
[
"Em {} pára na {}{}{}.",
"At {} it stops at {}{}{}."
],
[
"antes de {} ({})",
"before {} ({})"
],
[
"Nome da via {}",
"Name of track {}"
],
[
"Param aqui {}.",
"{} stop here."
],
[
"Percurso do {}",
"Route of {}"
],
[
"{}.{} exportado.",
"{}.{} exported."
],
[
"Ordenar por {}",
"Sort by {}"
],
[
"Mostro {} de {}.",
"Showing {} of {}."
],
[
"{} esta regra.",
"{} this rule."
],
[
"comboio sem {}",
"train without {}"
],
[
"Copiar {} para",
"Copy {} to"
],
[
"{} espera {} min",
"{} waits {} min"
],
[
"Partidas, {}. {}",
"Departures, {}. {}"
],
[
"{}, das {} às {}. {}",
"{}, from {} to {}. {}"
],
[
"Guardado em {}",
"Saved to {}"
],
[
", {} na última",
", {} for the last one"
],
[
"{}: por juntar",
"{}: not merged"
],
[
"{}: sem acesso",
"{}: no access"
],
[
"{} tem {} linhas",
"{} has {} lines"
],
[
"{}, ao minuto {}",
"{}, at minute {}"
],
[
"Onde sai de {}",
"Where it leaves {}"
],
[
"Chegadas, {}. {}",
"Arrivals, {}. {}"
],
[
"Sair da via {}",
"Leave from track {}"
],
[
"Partilhar «{}»",
"Share “{}”"
],
[
"{} no horário.",
"{} in the timetable."
],
[
"Guardado em {}{}",
"Saved in {}{}"
],
[
"{} de {} ao jogo",
"{} of {} to the game"
],
[
"Importado: {}.",
"Imported: {}."
],
[
"{} no projeto.",
"{} in the project."
],
[
", em vez do {}",
", instead of {}"
],
[
", em vez da {}",
", instead of {}"
],
[
"{} usa de {} a {}.",
"{} uses {} to {}."
],
[
"Aceitar {} min",
"Accept {} min"
],
[
"chamava-se {}",
"was called {}"
],
[
"{} usa a via {}",
"{} uses track {}"
],
[
"{} espera em {}",
"{} waits at {}"
],
[
"Separar em {}",
"Split in {}"
],
[
"{} como está.",
"{} as it is."
],
[
"Duplicar o {}",
"Duplicate {}"
],
[
"Paragem em {}",
"Stop in {}"
],
[
"Composição {}",
"Trainset {}"
],
[
"Mostrar os {}",
"Show all {}"
],
[
"ultrapassa {}",
"overtakes {}"
],
[
"Anular: {} ({})",
"Undo: {} ({})"
],
[
"Trocar com {}",
"Swap with {}"
],
[
"{}: de {} para {}",
"{}: from {} to {}"
],
[
"É o mesmo {}.",
"It is the same {}."
],
[
"mínimo {} min",
"minimum {} min"
],
[
"{} tem {} linha",
"{} has {} line"
],
[
"Do lado de {}",
"On the {} side"
],
[
"{}% concluído",
"{}% completed"
],
[
"{}% · {} passos",
"{}% · {} steps"
],
[
"Suprimir o {}",
"Cancel {}"
],
[
"({} comboios)",
"({} trains)"
],
[
"Passa por {}.",
"Runs via {}."
],
[
"Estação de {}",
"Station: {}"
],
[
"Noite de {}. {}",
"Night of {}. {}"
],
[
"sai da via {}",
"leaves track {}"
],
[
"Guardar «{}»?",
"Save “{}”?"
],
[
"Ligação em {}",
"Connection at {}"
],
[
"Juntar a «{}»",
"Join «{}»"
],
[
"Semana de {} {}",
"Week of {} {}"
],
[
"Folha {} de {}.",
"Sheet {} of {}."
],
[
"massa de {} t",
"mass of {} t"
],
[
"Mudar {} {}{} min",
"Move {} {}{} min"
],
[
"{} neste jogo",
"{} in this game"
],
[
"{} · {}, de {} a {}",
"{} · {}, from {} to {}"
],
[
"{}{}. © {}, ODbL.",
"{}{}. © {}, ODbL."
],
[
"Vias para: {}",
"Tracks for: {}"
],
[
", do mod «{}»",
", from the mod “{}”"
],
[
"Partidas, {}.",
"Departures, {}."
],
[
"Partida de {}",
"Departure from {}"
],
[
"{} apanha o {}",
"{} catches up with {}"
],
[
"Troço até {}",
"Section to {}"
],
[
"Também a {}.",
"Also on {}."
],
[
"Repetir o {}",
"Repeat {}"
],
[
"Versão de {}",
"Version of {}"
],
[
"{} em {}: via {}",
"{} at {}: track {}"
],
[
"Quadro de {}",
"Board of {}"
],
[
"ficam {} de {}",
"{} left of {}"
],
[
"Perfil do {}",
"Profile of {}"
],
[
"{} em {}, via {}",
"{} at {}, track {}"
],
[
"Passo {} de {}",
"Step {} of {}"
],
[
"Das {} às {} h",
"From {} to {} h"
],
[
"passo {} de {}",
"step {} of {}"
],
[
"das {} às {}: {}",
"from {} to {}: {}"
],
[
"Chega às {}.",
"Arrives at {}."
],
[
"Apagar «{}»?",
"Delete \"{}\"?"
],
[
"{}, {} por dia",
"{}, {} a day"
],
[
"Parque de {}",
"Yard at {}"
],
[
"Noite de {}.",
"Night of {}."
],
[
"O {} espera?",
"Does {} wait?"
],
[
"Suprime o {}",
"Cancel {}"
],
[
"Às {}, em {}. {}",
"At {}, at {}. {}"
],
[
"horas: {} → {}",
"times: {} → {}"
],
[
"Semana de {}",
"Week of {}"
],
[
"Repetidos {}",
"Repeats {}"
],
[
"{} · jogo {}. {}",
"{} · game {}. {}"
],
[
"Nome de «{}»",
"Name of \"{}\""
],
[
"Tira {} de {}.",
"Removes {} out of {}."
],
[
"{} as regras",
"{} the rules"
],
[
"Via para: {}",
"Track for: {}"
],
[
"Chegada a {}",
"Arrival at {}"
],
[
"vias: {} → {}",
"tracks: {} → {}"
],
[
"dias: {} → {}",
"days: {} → {}"
],
[
"{} apagada.",
"{} deleted."
],
[
"Entre {} e {}",
"Between {} and {}"
],
[
"Datas do {}",
"Dates of {}"
],
[
"Variante {}",
"Variant {}"
],
[
"Deslocar {}",
"Shift {}"
],
[
"Via para {}",
"Track to {}"
],
[
"Refazer {}?",
"Redo {}?"
],
[
"Juntar a {}",
"Add to {}"
],
[
", na via {}",
", on track {}"
],
[
"entre {} e {}",
"between {} and {}"
],
[
"Ligações {}",
"Connections {}"
],
[
"{} passa o {}",
"{} passes {}"
],
[
"{} perdidas",
"{} missed"
],
[
"em {}, via {}",
"at {}, track {}"
],
[
"{} dos dias",
"{} of days"
],
[
"Fechado: {}",
"Closed: {}"
],
[
"{} sem ele.{}",
"{} without it.{}"
],
[
"horas em {}",
"times at {}"
],
[
"Entram ({})",
"Come in ({})"
],
[
"Usas {} e {}.",
"You use {} and {}."
],
[
"Conta {} – {}",
"Count {} – {}"
],
[
"Apagar «{}»",
"Delete \"{}\""
],
[
"{} de hora.",
"{} time."
],
[
"Demora {} {}.",
"It takes {} {}."
],
[
"{} de {} mods",
"{} of {} mods"
],
[
"Total de {}",
"Total of {}"
],
[
"Veículo {}",
"Vehicle {}"
],
[
"Rotação {}",
"Roster {}"
],
[
"Estação {}",
"Station {}"
],
[
"Apagar {}?",
"Delete {}?"
],
[
"Serviço {}",
"Service {}"
],
[
"Nome de {}",
"Name of {}"
],
[
"Vias de {}",
"Tracks of {}"
],
[
"Oferta, {}",
"Service, {}"
],
[
"Nada em {}",
"Nothing in {}"
],
[
"Comboio {}",
"Train {}"
],
[
"Modelo: {}",
"Template: {}"
],
[
"{} aberto.",
"{} opened."
],
[
"Decisões{}",
"Decisions{}"
],
[
"Regras: {}",
"Rules: {}"
],
[
"{} comboio",
"{} train"
],
[
"{} a {} km/h",
"{} to {} km/h"
],
[
"Abrir o {}",
"Open {}"
],
[
"A abrir {}",
"Opening {}"
],
[
"Vai por {}",
"Go via {}"
],
[
"E mais {}.",
"And {} more."
],
[
"Mudam ({})",
"Change ({})"
],
[
"{} – {}: {} → {}{}",
"{} – {}: {} → {}{}"
],
[
"{} valores",
"{} values"
],
[
"{} · jogo {}",
"{} · game {}"
],
[
"Comprar {}",
"Buy {}"
],
[
"{} de nome",
"{} name"
],
[
"{} por dia",
"{} per day"
],
[
", de {} a {}",
", from {} to {}"
],
[
"{} e mais {}",
"{} and {} more"
],
[
"Fechar {}",
"Close {}"
],
[
"Coluna {}",
"Column {}"
],
[
"Apagar {}",
"Delete {}"
],
[
"Para {}, {}",
"To {}, {}"
],
[
"{}: {} faz {}",
"{}: {} runs {}"
],
[
"Ficam {}.",
"{} left."
],
[
"{} → {} em {}",
"{} → {} at {}"
],
[
"o {}, às {}",
"{}, at {}"
],
[
"Vídeo: {}",
"Video: {}"
],
[
"Causa {}.",
"Causes {}."
],
[
"Função {}",
"Role {}"
],
[
"{} – fica",
"{} – stays"
],
[
"{}: via {}.",
"{}: track {}."
],
[
"Via {} · {}",
"Track {} · {}"
],
[
"Pedido {}",
"Request {}"
],
[
"Saem ({})",
"Go out ({})"
],
[
"bastam {}",
"{} are enough"
],
[
"{} em 100",
"{} out of 100"
],
[
"{} regras",
"{} rules"
],
[
"A ler {}…",
"Reading {}…"
],
[
"desce {}‰",
"descends {}‰"
],
[
"era o {}",
"was {}"
],
[
"Grupo {}",
"Group {}"
],
[
"Mudar {}",
"Change {}"
],
[
"{} {} min.",
"{} {} min."
],
[
"regra {}",
"rule {}"
],
[
"até {} h",
"up to {} h"
],
[
"{}: via {}",
"{}: track {}"
],
[
"cruza {}",
"crosses {}"
],
[
"Cria {}.",
"It creates {}."
],
[
", via {}",
", track {}"
],
[
"Até {}: {}",
"To {}: {}"
],
[
"{} para {}",
"{} to {}"
],
[
"Série {}",
"Class {}"
],
[
"Anda {}.",
"Runs {}."
],
[
"De {} a {}",
"From {} to {}"
],
[
"{} de {} m",
"{} of {} m"
],
[
"{}, via {}",
"{}, track {}"
],
[
"Bloco {}",
"Block {}"
],
[
"{} cores",
"{} colours"
],
[
"sobe {}‰",
"climbs {}‰"
],
[
"km em {}",
"km on {}"
],
[
"Para {}",
"To {}"
],
[
"como {}",
"like {}"
],
[
"Tudo {}",
"All {}"
],
[
"para {}",
"to {}"
],
[
"Só a {}",
"Only on {}"
],
[
"{} em {}.",
"{} out of {}."
],
[
"{} a {} ‰",
"{} to {} ‰"
],
[
"Muda {}",
"Changes {}"
],
[
"{}: {} e {}",
"{}: {} and {}"
],
[
"{} dias",
"{} days"
],
[
"via {}",
"track {}"
],
[
"até {}",
"until {}"
],
[
"Via {}",
"Track {}"
],
[
"dia {}",
"day {}"
],
[
"Uma {}",
"One {}"
],
[
"{}{} min",
"{}{} min"
],
[
"{} min{}",
"{} min{}"
],
[
"{} em {}",
"{} in {}"
],
[
"{}. Se",
"{}. If"
],
[
"às {}",
"at {}"
],
[
"Em {}",
"At {}"
],
[
"De {}",
"From {}"
],
[
"em {}",
"at {}"
],
[
"{} e {}",
"{} and {}"
],
[
"Só {}",
"Only {}"
],
[
"{} · {}",
"{} · {}"
],
[
"de {}",
"from {}"
],
[
"{}, {}",
"{}, {}"
],
[
"{} t",
"{} t"
]
];
let trad = t => t;
if (IDIOMA === 'en') {
  const MIN = Object.fromEntries(Object.entries(EN).map(([a, b]) => [a.toLowerCase(), b[0].toLowerCase() + b.slice(1)])), regras = EN_COM.map(([a, b]) => [new RegExp('^' + a.split('{}').map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)') + '$', 's'), b.split('{}')]), varias = regras.filter(([, b]) => /[.!?] /.test(b.join('_'))), feito = new Map(); // varias: regras com mais do que uma frase, que vão primeiro
  const um = (t, n) => { if (EN[t] !== undefined) return EN[t]; const e = /^(\s*)(.*?)(\s*)$/s.exec(t); if (e[1] || e[3]) return e[1] + um(e[2], n) + e[3]; if (EN[t + '.'] !== undefined) return EN[t + '.'].slice(0, -1); if (MIN[t]) return MIN[t]; if (t.endsWith('.') && um(t.slice(0, -1), 9) !== t.slice(0, -1)) return um(t.slice(0, -1), 9) + '.'; const q = /^(.+) (\d+)$/.exec(t); if (q && EN[q[1]]) return `${EN[q[1]]} ${q[2]}`; if (n > 6 || !/[A-Za-zÀ-ú]{2}/.test(t)) return t; const p = /^(\d[\d.,\u00a0]*) (.+)$/s.exec(t); if (p && EN[p[2]] !== undefined) return `${p[1]} ${EN[p[2]]}`; for (const s of [' · ', ' + ']) if (t.includes(s)) { const r = t.split(s).map(x => um(x, n + 1)).join(s); if (r !== t) return r; } const rg = l => { for (const [r, b] of l) { const m = r.exec(t); if (m) return b.map((x, i) => x + (i < b.length - 1 ? m[i + 1].length < 2 ? m[i + 1] : um(m[i + 1], n + 1) : '')).join(''); } }; const m1 = rg(varias); if (m1 !== undefined) return m1; const g = /^(.+?[.!?])\s+(.+)$/s.exec(t); if (g) { const x = um(g[1], n + 1), y = um(g[2], n + 1); if (x !== g[1] && y !== g[2]) return x + ' ' + y; } const m2 = rg(regras); if (m2 !== undefined) return m2; const f = /^(.+?[.!?])\s+(.+)$/s.exec(t); if (f) { const r = um(f[1], n + 1) + ' ' + um(f[2], n + 1); if (r !== t) return r; } const w = t.split('; '); if (w.length > 1) { const r = w.map(x => um(x, n + 1)).join('; '); if (r !== t) return r; } const v = t.split(', '); if (v.length > 1) return v.map(x => um(x, n + 1)).join(', '); return t; };
  trad = t => { if (!t || !/[A-Za-zÀ-ú]/.test(t)) return t; let r = feito.get(t); if (r === undefined) { const m = /^(\s*)(.*?)(\s*)$/s.exec(t); r = m[1] + um(m[2], 0) + m[3]; if (feito.size > 5000) feito.clear(); feito.set(t, r); if (r !== t && r.length > 6) feito.set(r, r); /* o que já está em inglês não se traduz outra vez */ } return r; };
  const ATR = ['title', 'aria-label', 'placeholder', 'label'], fora = n => n.closest?.('[translate=no],script,style,textarea');
  window.traduz = raiz => { if (raiz.nodeType === 3) { if (raiz.parentElement && !fora(raiz.parentElement)) { const r = trad(raiz.data); if (r !== raiz.data) raiz.data = r; } return; } if (raiz.nodeType !== 1 || fora(raiz)) return; const w = document.createTreeWalker(raiz, 5); for (let n = raiz; n; n = w.nextNode()) { if (n.nodeType === 3) { if (!n.parentElement.closest('[translate=no],script,style,textarea')) { const r = trad(n.data); if (r !== n.data) n.data = r; } } else for (const a of ATR) if (n.hasAttribute(a)) { const v = n.getAttribute(a), r = trad(v); if (r !== v) n.setAttribute(a, r); } } };
  ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((l, i) => { DIAS[i][0] = l; }); document.documentElement.lang = 'en'; traduz(document.body); new MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(traduz); else if (m.type === 'characterData') traduz(m.target); else if (!fora(m.target)) { const v = m.target.getAttribute(m.attributeName), r = v && trad(v); if (r !== v) m.target.setAttribute(m.attributeName, r); } }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
}
