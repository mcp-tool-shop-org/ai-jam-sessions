<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.md">English</a>
</p>

<p align="center">
  <img src="logo-banner.png" alt="AI Jam Sessions" width="520" />
</p>

<p align="center">
  <em>Machine Learning the Old Fashioned Way</em>
</p>

<p align="center">
  An MCP server that teaches AI to play piano and guitar — and sing.<br/>
  109 annotated songs across 12 genres: 15 play out of the box, 94 more after a one-time fetch. Six sound engines. Interactive guitar tablature.<br/>
  A browser cockpit with vocal synthesizer. A practice journal that remembers everything.
</p>

<p align="center">
  <a href="https://github.com/mcp-tool-shop-org/ai-jam-sessions/actions/workflows/ci.yml"><img src="https://github.com/mcp-tool-shop-org/ai-jam-sessions/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://codecov.io/gh/mcp-tool-shop-org/ai-jam-sessions"><img src="https://codecov.io/gh/mcp-tool-shop-org/ai-jam-sessions/graph/badge.svg" alt="Coverage"></a>
  <a href="https://www.npmjs.com/package/@mcptoolshop/ai-jam-sessions"><img src="https://img.shields.io/npm/v/@mcptoolshop/ai-jam-sessions" alt="npm"></a>
  <a href="https://github.com/mcp-tool-shop-org/ai-jam-sessions"><img src="https://img.shields.io/badge/songs-109_%2815_shipped%2C_94_fetched%29-blue" alt="Songs"></a>
  <a href="https://github.com/mcp-tool-shop-org/ai-jam-sessions"><img src="https://img.shields.io/badge/annotated-109%2F109-green" alt="Ready"></a>
  <a href="datasets/jam-actions-v0-public/README.md"><img src="https://img.shields.io/badge/dataset-jam--actions--v0%20(57_records)-8b5cf6" alt="Training dataset v0"></a>
  <a href="https://doi.org/10.5281/zenodo.22961580"><img src="https://zenodo.org/badge/DOI/10.5281/zenodo.22961580.svg" alt="DOI jam-actions-v0 v0.6.0"></a>
  <a href="datasets/jam-actions-v1-public/README.md"><img src="https://img.shields.io/badge/dataset-jam--actions--v1%20(213_records)-6366f1" alt="Training dataset v1"></a>
  <a href="https://doi.org/10.5281/zenodo.20279918"><img src="https://zenodo.org/badge/DOI/10.5281/zenodo.20279918.svg" alt="DOI jam-actions-v1"></a> <a href="https://m8ven.ai/mcp/mcp-tool-shop-org/ai-jam-sessions?s=readme"><img src="https://m8ven.ai/badge/mcp/mcp-tool-shop-org/ai-jam-sessions" alt="M8ven Score"></a> <a href="https://scorecard.dev/viewer/?uri=github.com/mcp-tool-shop-org/ai-jam-sessions"><img src="https://api.scorecard.dev/projects/github.com/mcp-tool-shop-org/ai-jam-sessions/badge" alt="OpenSSF Scorecard"></a> <a href="https://www.bestpractices.dev/projects/17728"><img src="https://www.bestpractices.dev/projects/17728/badge" alt="OpenSSF Best Practices"></a>
</p>

---

## Primeiro, ouça: três hinos, cantados no ritmo

**[Amazing Grace, America the Beautiful e o Hino de Batalha da República](https://mcp-tool-shop-org.github.io/ai-jam-sessions/#listen)**,
cada verso, cantado por uma voz sintética sobre um arranjo de piano escrito para cada hino. A página inicial os reproduz com uma partitura 3D
que acompanha a voz e as palavras, que se iluminam enquanto são cantadas.

Cada apresentação foi montada a partir de dezesseis gravações de um cantor com a performance condicionada à partitura:
- uma gravação por frase, escolhida por um ouvinte local e um rastreador de afinação;
- colocada na partitura por meio de manipulação temporal, para que nada dentro de uma frase seja cortado;
- verificada por dois instrumentos de medição de tempo e dois rastreadores de afinação;
- aprovada por avaliação auditiva, com cada problema marcado em uma análise de audição que o rastreia até sua causa.

Uma verificação de som antes de cada música mede a precisão temporal da voz e indica quantas gravações a música precisará.

Como foi feito: [manual → Vocais](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/).

| | Amazing Grace | America the Beautiful | Hino de Batalha |
|---|---|---|---|
| sílabas dentro de 40 ms da partitura | 107/112 | 217/224 | 285/414 |
| notas dentro de 50 centavos | 135/140 | 218/224 | 368/424 |

As notas pontuadas rápidas do Hino de Batalha são mantidas no tempo próprio do cantor, que é onde a maioria de seus erros de tempo se origina.

A voz é sintética: [SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer) (Apache-2.0), com seu próprio timbre de exemplo,
imitando nenhum cantor real. Os arranjos de piano foram escritos para este projeto por Kimi-K3 e são dedicados ao
domínio público (CC0). Os três hinos estão no domínio público.

## O que é isso?

Um piano e uma guitarra que a IA aprende a tocar. Não é um sintetizador, não é uma biblioteca MIDI — é um instrumento de ensino.

Um LLM pode ler e escrever texto, mas não consegue vivenciar a música da maneira que fazemos. Sem ouvidos, sem dedos, sem memória muscular. As Sessões de Improviso com IA preenchem essa lacuna, dando ao modelo sentidos que ele pode realmente usar:

- **Leitura** — partituras MIDI reais com anotações musicais profundas. Não são aproximações manuscritas — são analisadas, interpretadas e explicadas.
- **Audição** — seis mecanismos de áudio (piano oscilador, piano de amostra, amostras vocais, trato vocal físico, sintetizador vocal aditivo, guitarra modelada fisicamente) que são reproduzidos pelos seus alto-falantes, para que os humanos na sala se tornem os ouvidos da IA. E agora o modelo tem seus próprios ouvidos, duas vezes mais: ele pode medir uma gravação após o fato (veja [Audição](#audição)) e pode observar a banda **enquanto a música ainda está sendo tocada** (veja [O Conjunto ao Vivo](#o-conjunto-ao-vivo)).
- **Visão** — um rolo de piano que renderiza o que foi tocado como SVG, que o modelo pode ler e verificar. Um editor interativo de tablaturas de guitarra. Um painel de controle do navegador com um teclado visual, editor de notas de modo duplo e laboratório de afinação.
- **Memória** — um diário de prática que persiste entre as sessões, para que o aprendizado se acumule com o tempo.
- **Canto** — síntese do trato vocal com 20 predefinições de voz, desde soprano operístico até coral eletrônico. Modo de acompanhamento com solfejo, contorno e narração de sílabas. E músicas inteiras cantadas no ritmo do piano: um cantor com a performance condicionada à partitura, impulsionado pelo arranjo da música, montado frase por frase a partir de várias gravações e controlado por tempo (40 ms) e afinação (50 centavos) antes que você a ouça — veja [Canto](#cante).

Cada uma das 109 músicas agora está totalmente anotada — contexto histórico, análise estrutural barra a barra, momentos-chave, objetivos de ensino e dicas de performance, em todos os 12 gêneros. Uma versão anterior deste arquivo README dizia que as músicas brutas estavam "aguardando que a IA absorvesse os padrões, tocasse a música e escrevesse suas próprias anotações". Isso é exatamente o que aconteceu: as anotações foram escritas pela IA com base em uma análise determinística por música (acordes, estrutura de repetição, limites de seção, chaves verificadas por conteúdo), controladas por uma rubrica de qualidade e verificadas de forma adversária, afirmação por afirmação — números de compasso, janelas de acordes e contagens estruturais, todos verificados em relação ao MIDI real antes de qualquer lançamento.

A partir do mesmo trabalho, também publicamos **[jam-actions-v0](#conjunto-de-dados-de-treinamento)** — um conjunto de dados público de 57 rastreamentos de uso de ferramentas MCP em várias etapas sobre piano clássico real. Ele ensina LLMs a realizar *uso de ferramentas fundamentado em música simbólica*, e não apenas geração de texto, e é lançado com um portão de lançamento de 7 eixos que distingue "apresentar evidências" de "aprovar porque a tarefa é trivial". Veja [Conjunto de Dados de Treinamento](#conjunto-de-dados-de-treinamento) abaixo para a história completa.

## Audição

Por muito tempo, este servidor podia produzir som, mas nunca examiná-lo. O modelo tocava, um humano
ouvia e o modelo aceitava a opinião dele. Essa lacuna agora está fechada.

Aponte-o para um arquivo WAV e ele mede o que está presente. Não olhando para uma imagem e adivinhando —
executando o sinal através do mesmo tipo de ferramentas que ele já usa na partitura:

- **`analyze_audio`** — início das notas, contorno da afinação e nível. A afinação é apresentada como nomes de notas com
desvios em centavos, nunca como frequências brutas. Nível significa os valores reais agora: BS.1770-4
loudness integrado em LUFS, o pico da amostra em dBFS e uma contagem de amostras com clipping, além de
uma verificação de integridade que relata interrupções e picos de ruído — a parte de "cliques e falhas"
da verificação de qualidade do render. Uma seção de "Balanço" indica onde a energia está, do subgrave
ao agudo: a contribuição de cada faixa em relação ao ruído rosa, o brilho e a inclinação.
- **`transcribe_audio`** — a gravação como notas: afinação, início, duração e a distância de cada nota
em relação à afinação de referência.
- **`score_audio_take`** — avalia uma performance em comparação com uma música na biblioteca **de ouvido**. Ele
transcreve a gravação, compara com a partitura e relata quais notas foram tocadas, quais
desviaram e quais foram omitidas. Em seguida, `view_scored_piano_roll` desenha o resultado sobre a partitura,
exatamente como faz para uma gravação MIDI. É assim que você avalia um instrumento real, uma
gravação de voz ou qualquer coisa em que não haja MIDI para capturar.
- **`view_spectrogram`** — visualize o som. Um espectrograma de Q constante com um teclado de piano na
borda esquerda, para que a afinação seja legível rapidamente, e as notas pretendidas da música
são desenhadas sobre ele, quando solicitado.
- **`check_loop_seam`** — avalie um render em loop, observando onde ele se repete: o passo da forma de onda após
a extrapolação da inclinação da extremidade, a energia em forma de pico na junção e a mudança de
nível na emenda. Um loop com fase perfeita soa limpo, mesmo quando a amostra da borda bruta
muda.
- **`compare_balance`** — o timbre de um render em comparação com uma referência que se sabe ser correta,
faixa por faixa em dB. Uma indicação de que deve soar como seus "irmãos", um novo render que
deve corresponder à gravação que ele substitui. A loudness é cancelada, para que apenas o timbre
seja comparado.

**O que ele não lhe dirá.** A imagem serve para encontrar *onde* algo está errado; cada número
vem do processamento de sinal, nunca de um modelo que lê uma imagem. O transcriptor segue uma
linha de cada vez, portanto, um acorde ou uma mixagem completa produzirão algo confiável, mas
incorreto, e ele informa isso. A detecção de início de nota atinge cerca de F1 0,88 no estado da
arte, portanto, uma nota "omitida" pode ser uma que o transcriptor não conseguiu ouvir, e não
uma que você não tocou — as ferramentas incluem essa ressalva em sua própria saída, em vez de
ocultá-la aqui.

Toda a superfície é independente: a transformação, o rastreador de afinação, o detector de
início de nota, o decodificador WAV e o codificador PNG estão todos neste repositório e produzem
números idênticos no Node e no navegador.

## O Conjunto ao Vivo

A avaliação de uma gravação é feita após o término da mesma. Esta é a outra parte: perguntar o
que cada instrumento está fazendo **neste momento**, durante a performance.

```
ensemble_now()
```

Ele responde com as notas sustentadas de cada instrumento, o tempo que cada uma foi sustentada e o
acorde combinado em todo o conjunto. Durante um dueto, as duas vozes são relatadas separadamente,
para que você possa ver o piano tocando uma tríade enquanto o sintetizador executa a melodia sobre ela.

### Dois canais, e o mais barato é o mais preciso

Esta é a parte que vale a pena entender, porque ela decide em qual número confiar.

**Intenção — o que foi solicitado a cada motor para tocar.** Quando o modelo é o que está
tocando, esta não é uma estimativa. Um acorde de piano não é algo para transcrever; são três
notas que foram enviadas. As notas são exatas, livres e imediatas.

**Acústico — o que realmente saiu.** Cada motor pode direcionar sua saída para um barramento de
análise privado, para que cada instrumento seja medido na fonte, sem separação e sem ambiguidade.
Este canal é **verificação, não descoberta**: é como você descobre que uma voz se desviou do ritmo,
uma gravação teve clipping ou um motor ficou em silêncio enquanto ainda estava recebendo notas.

Quando os dois discordam, isso é um fato sobre o render, não uma correção das notas.

### O que custa

Monitorar um instrumento custa cerca de **9 microssegundos por callback de áudio** em um bloco de
42,67 ms, o que é aproximadamente 0,02% do orçamento de áudio, medido com zero amostras descartadas.
Um instrumento sem um observador anexado não custa nada.

### O que ele não lhe dirá

O canal acústico tem um atraso e indica o quanto: cerca de 23 ms para a afinação e 70 ms para um
início de nota confirmado, porque um início de nota não pode ser confirmado até que o áudio posterior
tenha chegado. Os inícios de nota próximos a essa borda são retidos em vez de relatados e, em seguida,
retirados.

O rastreador acústico segue uma linha de cada vez, portanto, não nomeará as notas de um acorde — e
não finge fazê-lo. Um acorde que ele não consegue resolver é sua limitação conhecida, em vez de uma
descoberta, e o conjunto permanece em silêncio sobre isso, em vez de gritar em cada acorde que o
piano toca.

## O Piano Roll

O piano roll é como a IA vê a música. Ele renderiza qualquer música como SVG — azul para a mão
direita, coral para a mão esquerda, com grades de ritmo, dinâmica e limites de compasso:

<p align="center">
  <img src="docs/fur-elise-m1-8.svg" alt="Piano roll of Fur Elise measures 1-8, showing right hand (blue) and left hand (coral) notes" width="100%" />
</p>

<p align="center"><em>Für Elise, measures 1–8 — the E5-D#5 trill in blue, bass accompaniment in coral</em></p>

Dois modos de cor: **mão** (azul/coral) ou **classe de afinação** (arco-íris cromático — cada Dó é
vermelho, cada Fá sustenido é ciano). O formato SVG significa que o modelo pode ver a imagem e ler a
marcação para verificar a afinação, o ritmo e a independência das mãos.

## A Cabine de Comando

Um estúdio de composição baseado em navegador que está neste repositório em [`apps/cockpit`](apps/cockpit) — e funciona
ao vivo em **[mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit](https://mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit/)**. Sem plugins, sem DAW, sem
instalação; tudo permanece em seu navegador (seu trabalho é salvo automaticamente localmente).
Prefere modificá-lo?

```bash
cd apps/cockpit && npm install && npm run dev   # Vite dev server, opens in your browser
```

- **Por padrão, um Concert Grand amostrado** — o painel de controle inclui um pacote Salamander Grand reduzido (90 OGGs, 8 MB) que é carregado na primeira interação e reproduzido através da mesma cadeia de saída das vozes do sintetizador; antes de ser carregado (ou offline), as notas de piano do oscilador ajustado são reproduzidas de forma contínua. Amostras de [Alexander Holm](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html), CC-BY 3.0.
- **Modo de painel — a sala de audição** — audições cegas e comparativas (A/B) das vozes do motor de composição sobre melodias reais da biblioteca: trechos com volume ajustado, renderizados offline através do caminho da voz real, testes aleatórios com testes ocultos no limite inferior, classificações de Bradley-Terry com intervalos de confiança bootstrap e resultados honestos (PROVISÓRIOS até que cada par atinja seu limite de votos; NÃO INTERPRETÁVEIS quando o limite inferior de discriminação falha). Um segundo submodo executa a mesma classificação com juízes de LLM locais, além de um histórico de ambos os tipos de execução e uma visualização de comparação (Kendall τ + correspondência de classificação do motor) que pergunta se as faixas de proxy mais simples refletem a verdade humana.
- **Transporte preciso ao ritmo** — as notas se mantêm no tempo musical, portanto, o controle de BPM realmente ajusta o tempo de reprodução; uma régua de tempo com clique para avançar e arrastar para definir **regiões de loop**; rolagem automática que acompanha o indicador de reprodução.
- **Captura com ativação de gravação** — toque as teclas QWERTY, o teclado na tela ou um dispositivo Web MIDI e ele será gravado na partitura: contagem de 1 compasso, sobregravação no estilo de um looper em ciclos de loop (ou modo de substituição), preservação do tempo da performance bruta sob uma visualização quantizada, cada passagem é uma unidade que pode ser desfeita.
- **Desfazer/Refazer completo** — cada edição, incluindo Limpar e Importar, pode ser revertida (Ctrl+Z), com gestos de arrastar que se combinam da mesma forma que os editores reais.
- **Seleção múltipla + área de transferência** — seleção por área sob uma alternância da ferramenta Selecionar/Desenhar, cliques com modificadores padrão da plataforma, copiar/recortar/colar no indicador de reprodução, Duplicar.
- **Toque + acessibilidade** — eventos de ponteiro com captura em cada superfície, toque para reposicionar como uma alternativa que não exige arrastar, edição de notas por teclado, sobreposições de partituras seguras para daltônicos.
- **Piano roll de modo duplo** — alterne entre o modo Instrumento (cores de classe de altura cromática) e o modo Vocal (notas coloridas pela forma da vogal: /a/ /e/ /i/ /o/ /u/).
- **Teclado visual** — duas oitavas de C4, mapeadas para o seu teclado QWERTY. Clique ou digite.
- **20 predefinições de voz** — 15 vozes mapeadas por Kokoro (Aoede, Heart, Jessica, Sky, Eric, Fenrir, Liam, Onyx, Alice, Emma, Isabella, George, Lewis, mais coro e voz de sintetizador), 4 vozes mapeadas por faixa e uma seção de coro sintético.
- **10 predefinições de instrumento** — as 6 vozes de piano do lado do servidor, mais pad de sintetizador, órgão, sino e cordas.
- **Inspetor de notas** — clique em qualquer nota para editar a velocidade, a vogal e a aspereza.
- **7 sistemas de afinação** — Temperamento igual, entonação justa (maior/menor), pitagórico, meio-tom de vírgula, Werckmeister III ou deslocamentos de centavos personalizados. Referência ajustável A4 (392–494 Hz).
- **Auditoria de afinação** — tabela de frequência, testador de intervalo com análise de frequência de batimento e exportação/importação de afinação.
- **Importação/exportação de partitura** — serialize toda a partitura como JSON e carregue-a novamente.
- **API voltada para LLM** — `window.__cockpit` expõe `exportScore()`, `importScore()`, `addNote()`, `play()`, `stop()`, `panic()`, `setMode()` e `getScore()` para que um LLM possa compor, organizar e reproduzir programaticamente.

## O Ciclo de Aprendizagem

<p align="center">
  <img src="docs/learning-loop.svg" alt="The learning loop: Read (MIDI + annotations) → Play (six sound engines) → See (piano roll · guitar tab) → Reflect (practice journal), with the journal persisting so the next session picks up where the last left off" width="100%" />
</p>

## A Biblioteca de Músicas

**De fábrica, você obtém 15 músicas em 3 gêneros** (clássico, ragtime e folk): as músicas cujos arquivos MIDI o pacote pode redistribuir. As outras 94, que preenchem todos os 12 gêneros, são carregadas depois que você executar `ai-jam-sessions library fetch --accept-source-terms` uma vez (veja "O que é incluído e o que você precisa baixar" abaixo). Até então, solicitar uma delas informa que você deve executar esse comando. No total, existem 109 músicas anotadas em 12 gêneros, criadas a partir de arquivos MIDI reais. Cada gênero tem um exemplar profundamente anotado — com contexto histórico, análise harmônica compasso a compasso, momentos-chave, objetivos de ensino e dicas de performance (incluindo orientação vocal). Esses exemplares servem como modelos: a IA estuda um e, em seguida, anota o restante. O exemplar de folk é **America the Beautiful** (Samuel A. Ward, 1882, domínio público): um hino em Fá maior arranjado neste repositório, melodia F4–C5.

**O que é incluído e o que você precisa baixar.** As anotações são nossas e são incluídas em todas as músicas. Os arquivos MIDI foram baixados de sites MIDI públicos quando a biblioteca foi criada, e uma auditoria de procedência por arquivo ([`docs/findings/library-provenance-audit.md`](docs/findings/library-provenance-audit.md)) descobriu que apenas 14 desses downloads contêm uma licença que permite a redistribuição — os arranjos de Bernd Krueger em piano-midi.de (CC-BY-SA-3.0-DE) e as versões em domínio público do Mutopia Project. Esses 14 estão no pacote npm. Os outros 94 downloads não estão: seus `.json` são incluídos, com um bloco `provenance` que indica a fonte, seus termos e o SHA-256 do arquivo, e `ai-jam-sessions library fetch --accept-source-terms` baixa cada um do site que o publicou, sob os termos desse site, recusando qualquer arquivo cujo hash não corresponda mais ao que as anotações foram verificadas. Doze arquivos que se mostraram ser uma peça diferente do que o nome indicava foram colocados em quarentena, e é por isso que essa biblioteca baixada tem 108 músicas e não as 120 versões anteriores. **America the Beautiful** é a 109ª música e o décimo quinto arquivo MIDI incluído no pacote: o arranjo foi feito aqui e dedicado ao domínio público. As versões anteriores à 2.6.0 incluíam todos os 120 arquivos MIDI; isso foi um erro e é corrigido aqui, em vez de ser disfarçado.

| Gênero | Exemplar | Tom | O que ensina |
|-------|----------|-----|-----------------|
| Blues | A Emoção Desvaneceu (B.B. King) | Si menor | Forma de blues menor, chamada e resposta, tocar atrás do ritmo |
| Clássico | Für Elise (Beethoven) | Lá menor | Forma de rondó, diferenciação de toque, disciplina de pedal |
| Filme | Comptine d'un autre été (Tiersen) | Mi menor | Texturas em arpejo, arquitetura dinâmica sem mudança harmônica |
| Folk | America the Beautiful (Ward) | Fá maior | Harmonia de hino tônico-dominante, fraseado patriótico, melodia em F4–C5 |
| Jazz | Folhas de Outono (Kosma) | Sol menor | Progressões ii-V-I, tons guia, oitavas em swing, acordes sem a fundamental |
| Latino | A Garota de Ipanema (Jobim) | Fá maior | Ritmo de bossa nova, modulação cromática, contenção vocal |
| New Age | O Rio Corre em Você (Yiruma) | Lá maior | Reconhecimento I-V-vi-IV, arpejos fluidos, rubato |
| Pop | Imagine (Lennon) | Dó maior | Acompanhamento em arpejo, contenção, sinceridade vocal |
| Ragtime | O Animador (Joplin) | Dó maior | Baixo "oom-pah", síncope, forma multi-estrofe, disciplina de tempo |
| R&B | Superstição (Stevie Wonder) | Mi bemol menor | Funk em semicolcheias, teclado percussivo, notas fantasmas |
| Rock | Your Song (Elton John) | Mi bemol maior | Condução de voz de balada de piano, inversões, canto conversacional |
| Soul | Apoie-se em Mim (Bill Withers) | Dó maior | Melodia diatônica, acompanhamento gospel, chamada e resposta |

As músicas progridem de **cru** (apenas MIDI) → **anotadas** → **prontas** (totalmente reproduzíveis com linguagem musical). A IA promove músicas estudando-as e escrevendo anotações com `annotate_song`.

## Motores de Som

Seis motores, mais um combinador em camadas que executa qualquer dois simultaneamente:

| Motor | Tipo | Como soa |
|--------|------|---------------------|
| **Oscillator Piano** | Síntese aditiva | Piano multi-harmônico com ruído de martelo, inarmonicidade, brilho moldado pela velocidade, polifonia de 48 vozes, imagem estéreo. Sem dependências. |
| **Sample Piano** | Reprodução de amostra | Salamander Grand Piano — o verdadeiro. **O motor padrão sempre que um pacote é instalado** (`samples/AccurateSalamander` ou `AI_JAM_SAMPLES_DIR`); o arquivo tar do npm permanece livre de amostras, então você fornece o download do [Salamander](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html). O cockpit do navegador envia seu próprio pacote de 8 MB podado (90 OGGs, CC-BY 3.0 Alexander Holm) — sem configuração na web. |
| **Vocal (Sample)** | Amostras com mudança de tom | Tons vocálicos sustentados com portamento e modo legato. |
| **Vocal Tract** | Modelo físico | Pink Trombone — forma de onda glotal LF através de um guia de onda digital de 44 células. Quatro predefinições: soprano, alto, tenor, baixo. |
| **Vocal Synth** | Síntese aditiva | 15 predefinições de voz Kokoro com modelagem de formante, aspereza, vibrato. Determinístico (RNG com semente). |
| **Guitar** | Síntese aditiva | Cordas dedilhadas modeladas fisicamente — 4 predefinições (dreadnought de aço, clássico de nylon, jazz archtop, de doze cordas), 8 afinações, 17 parâmetros ajustáveis. |
| **Layered** | Combinador | Envolve dois motores e envia cada evento MIDI para ambos — piano+synth, vocal+synth, etc. |

### Vozes de Teclado

Seis vozes de piano ajustáveis, cada uma ajustável por parâmetro (brilho, decaimento, dureza do martelo, desafinação, largura estéreo e muito mais):

| Voz | Característica |
|-------|-----------|
| Concert Grand | Rico, cheio, clássico |
| Upright | Quente, íntimo, folk |
| Electric Piano | Sedoso, jazzístico, com a sensação de um Fender Rhodes |
| Honky-Tonk | Desafinado, ragtime, de salão |
| Music Box | Cristalino, etéreo |
| Bright Grand | Marcante, contemporâneo, pop |

### Vozes de Guitarra

Quatro predefinições de voz de guitarra com síntese de cordas modelada fisicamente, cada uma com 17 parâmetros ajustáveis (brilho, ressonância do corpo, posição de dedilhado, amortecimento da corda e muito mais):

| Voz | Característica |
|-------|-----------|
| Steel Dreadnought | Brilhante, equilibrado, acústico clássico |
| Nylon Classical | Quente, suave, arredondado |
| Jazz Archtop | Suave, amadeirado, limpo |
| Twelve-String | Cintilante, dobrado, semelhante a um chorus |

## O Diário de Prática

Após cada sessão, o servidor captura o que aconteceu — qual música, qual velocidade, quantas compassos, quanto tempo. A IA adiciona suas próprias reflexões: o que notou, quais padrões reconheceu, o que tentar em seguida.

```markdown
---
### 14:32 — Autumn Leaves
**jazz** | intermediate | G minor | 69 BPM × 0.7 | 32/32 measures | 45s

The ii-V-I in bars 5-8 (Cm7-F7-BbMaj7) is the same gravity as the V-i
in The Thrill Is Gone, just in major. Blues and jazz share more than the
genre labels suggest.

Next: try at full speed. Compare the Ipanema bridge modulation with this.
---
```

Um arquivo markdown por dia, armazenado em `~/.ai-jam-sessions/journal/`. Legível por humanos, apenas anexação. Na próxima sessão, a IA lê seu diário e retoma de onde parou.

## Conjunto de Dados de Treinamento

**jam-actions-v0** — um conjunto de dados público de rastreamentos de uso de ferramentas MCP de várias etapas, fundamentado em MIDI de piano clássico. Construído a partir da mesma biblioteca com a qual este servidor ensina, o conjunto de dados ensina LLMs a realizar **uso de ferramentas fundamentado em música simbólica** — não apenas geração de texto.

Cada registro emparelha uma janela de frase de 4 compassos com um alvo de ensino anotado e um *rastreamento de destino* — uma sessão passo a passo na qual um assistente usa as ferramentas MCP acima (`get_events_in_measure`, `get_events_in_hand`, `count_distinct_pitch_classes` e o restante da superfície do inspetor MIDI de 9 ferramentas) para ler, analisar e discutir a frase.

| | |
|---|---|
| Versão | **0.6.0 (2026-09-25) — versão de correção** (veja abaixo) |
| Registros | 57 (subconjunto público): treinamento 45, teste 12 (`clair-de-lune`) |
| Composições | 4 obras de piano clássico: Bach BWV 846, Mozart K. 545 I, Beethoven "Für Elise", Debussy "Clair de Lune" |
| MIDI de Origem | piano-midi.de — arranjos de Bernd Krueger, cada arquivo contendo o próprio crédito de direitos autorais de Krueger |
| Licença | CC-BY-SA-3.0-DE (arranjos) sobre composições de domínio público |
| Onde | [`mcp-tool-shop/jam-actions-v0`](https://huggingface.co/datasets/mcp-tool-shop/jam-actions-v0) on Hugging Face and on Zenodo; DOIs and citation in the [dataset card](datasets/jam-actions-v0-public/README.md) and [`CITATION.cff`](datasets/jam-actions-v0-public/CITATION.cff) |

**A correção 0.6.0.** As versões 0.4.x e 0.5.x continham 115 registros em 8 obras, todas atribuídas a Bernd Krueger. Essa atribuição foi verificada nas páginas de compositores do piano-midi.de, e não nos arquivos. Quando a biblioteca de músicas foi auditada a partir dos bytes MIDI, quatro dessas músicas — Nocturno Op. 9 No. 2 e Prelúdio Op. 28 No. 4 de Chopin, "Pathétique" II de Beethoven e "Träumerei" de Schumann — revelaram ter sido criadas a partir de arquivos obtidos dos sites midiworld.com e bitmidi.com, sem uma licença de arranjo estabelecida. Seus 58 registros continham esses arranjos nota por nota, portanto, a versão 0.6.0 os remove. Os 57 registros restantes são idênticos em bytes à versão 0.5.0. Por favor, não redistribua os registros removidos das versões anteriores. A descrição completa está em [`docs/findings/published-dataset-licence-audit.md`](docs/findings/published-dataset-licence-audit.md).

**O filtro de evidências.** O empacotador agora lê novamente o bloco de proveniência da biblioteca de cada música — derivado dos bytes MIDI — e rejeita qualquer registro cuja música não tenha uma licença de arranjo redistribuível, ou cujo hash do arquivo de origem seja diferente do arquivo comprovado. Ele falha de forma segura. Um teste executa a mesma verificação em cada pacote publicado, portanto, uma alteração posterior na proveniência torna a construção vermelha nos conjuntos publicados.

**Histórico de qualidade — o filtro de lançamento de 7 eixos.** O filtro de lançamento do conjunto de dados distingue a validação baseada em evidências da validação com dados insuficientes. Os eixos 1 a 6 são de bloqueio (limite absoluto, composto de margem, taxa de uso de ferramentas, correção após o uso da ferramenta, contagem de interpretações errôneas, limite do estrato); o eixo 7 é de enriquecimento versus não relatório. Seus veredictos registrados foram medidos na composição de 115 registros das versões 0.4.x e 0.5.x e permanecem reproduzíveis a partir da tag `jam-actions-v0-0.5.0-cut-2026-07-11`; eles não foram medidos novamente na versão 0.6.0.

**Reprodutibilidade.** Um novo colaborador em qualquer plataforma (Windows nativo, macOS, Linux, WSL) pode verificar o pacote e reconstruí-lo:

```bash
git clone https://github.com/mcp-tool-shop-org/ai-jam-sessions.git
cd ai-jam-sessions && pnpm install
pnpm exec tsx scripts/verify-public-package-checksums.ts                        # every file accounted for
pnpm exec tsx scripts/package-jam-actions-public.ts --today 2026-09-25 --dry-run # evidence gate runs first
pnpm build && pnpm exec tsx scripts/verify-public-package-execution.ts
# → "VERDICT: PASS" — every frozen tool call replays live (needs an audio device)
```

`.gitattributes` define os terminadores de linha LF para `*.sha256` e a árvore do conjunto de dados público, para que o verificador de checksum funcione em todas as plataformas.

**Histórico de ajuste fino.** As alegações do conjunto de dados foram testadas com ajustes finos pré-registrados, pontuados em relação a linhas de base seladas. **v0** (as 78 sequências de jam) retornou um negativo honesto ([relatório](docs/finetune-arc-eval-report.md)); **v1** melhorou a avaliação de qualidade baseada em ferramentas em +0,202, mas não atingiu a meta pré-registrada em uma vitória pareada ([relatório](docs/finetune-arc-v1-eval-report.md)); **B-1** retestou os adaptadores congelados v1 em um grupo de 36 registros: 0,678 → 0,890, 29/36 vitórias pareadas em relação à meta ex ante de 24/34 ([relatório](docs/finetune-arc-v2-b1-eval-report.md)). Essas medições permanecem como registradas. **Os próprios adaptadores são removidos**: seus dados de treinamento incluíam registros das quatro músicas removidas, portanto, não podem ser oferecidos sob os termos deste conjunto de dados. Adaptadores treinados apenas com material com licença liberada são publicados com os conjuntos de dados `jam-actions-v1`.

> Os arranjos MIDI são de Bernd Krueger (piano-midi.de), licenciados CC-BY-SA-3.0-DE. As anotações, sequências e artefatos de avaliação são da equipe AI Jam Sessions, lançados sob a mesma licença para que a cadeia de compartilhamento seja preservada de ponta a ponta. **Limite de licença:** a licença MIT do repositório cobre o código; tudo em `datasets/` é CC-BY-SA-3.0-DE. O corpus de trabalho em `datasets/jam-actions-v0/` também contém registros que não são publicados: duas obras cuja proveniência nunca foi verificada (Satie Gymnopédie No. 1, Debussy Arabesque No. 1) e as quatro removidas na versão 0.6.0 — veja [`datasets/jam-actions-v0/PROVENANCE-NOTE.md`](datasets/jam-actions-v0/PROVENANCE-NOTE.md).

### O corpus acústico

**jam-actions-acoustic-v0** — o equivalente às sequências acima, em **áudio** em vez de
música simbólica. 72 registros, cada um emparelhando uma renderização sintética deliberadamente perturbada de uma
frase de domínio público com o veredicto que as ferramentas de análise realmente retornam, para que cada rótulo seja verificado
em relação ao instrumento, e não apenas em relação a si mesmo.

| | |
|---|---|
| Versão | 1.1.0 (2026-09-25) — removeu os 36 registros de "Träumerei" da versão 1.0.x, cujo arquivo de origem não tem uma licença de arranjo estabelecida |
| Registros | 72 — 2 frases (Bach, Für Elise) × 9 tipos de perturbação × 4 notas de destino |
| Reservado | por **frase** (Für Elise), e não por registro, para que uma cópia perturbada da mesma melodia não vaze |
| Classes | correspondência, falha/alerta de tom, falha/aprovação de tempo, ausente, extra, vibrato afinado, silêncio sem necessidade de avaliação |
| Áudio | nenhum distribuído — cada registro contém uma receita determinística e o SHA-256 da forma de onda que ele produz |
| Esquema | `jam-actions-acoustic-v0/1.0.0` |

Duas das nove classes estão lá porque um modelo ingênuo as responde com confiança e incorretamente: uma
nota de vibrato cujo veredicto correto é *afinado* e silêncio cujo veredicto correto é *nada para avaliar*. Cada limite do qual o veredicto depende é copiado para o registro, porque ambos mudaram uma vez durante a construção.

O corpus é reproduzível a partir deste repositório. Regenerá-lo produz todos os 79 arquivos publicados
e um `checksums.sha256` idêntico em bytes, e um teste afirma exatamente isso sem gravar
a árvore publicada.

**Uma ressalva, medida em vez de presumida.** Cada registro contém `wav_sha256`, o hash da
forma de onda que sua receita produz, e o renderizador chama `Math.pow` e `Math.sin` uma vez por amostra.
Nenhum deles é obrigado a ser arredondado corretamente, e os resultados de V8 mudaram entre o Node 22 e o Node 24:
dos 27.869 argumentos distintos `Math.pow(2, x)` que o corpus original avaliou, 253 retornam um
valor double diferente. Quase tudo isso desaparece com a quantização de 16 bits, mas **2 dos 72 registros**
— ambos a perturbação `extra` de Für Elise, cujo motivo está na única nota onde a razão do semitom
em si é diferente — têm hashes diferentes no Node 24. Todos os outros campos de cada registro são reproduzidos em
qualquer mecanismo, e o repositório testa ambas as alegações separadamente. Se você renderizar novamente e vir essas duas
inconsistências, é isso, e não um download corrompido. Tornar a forma de onda portátil significa substituir
as transcendentais, o que altera todos os hashes e, portanto, requer uma nova versão do esquema.

### Crie o seu próprio

A estrutura na qual o corpus é executado está disponível para seus próprios experimentos.
[`experiments/_template/`](experiments/_template/) é um exemplo funcional que você pode copiar: declare uma tarefa e você obterá formatação SFT, pontuação por classe, linhas de base triviais sobre o conjunto de resultados declarado e uma verificação de que nenhuma unidade de teste se sobrepõe à divisão.

O [contrato](experiments/_template/README.md) é a parte que vale a pena ler. A verdade fundamental é construtível, em vez de escrita manualmente, os rótulos são verificados em relação ao que as ferramentas medem, você divide pela unidade que apresenta vazamentos e relata as linhas de base e o modelo base, juntamente com qualquer resultado. Cada uma dessas regras tem um custo para ser aprendida.

## Instale

```bash
npm install -g @mcptoolshop/ai-jam-sessions
```

Requer **Node.js 22+** (v2.0.0 elevou o limite com `node-web-audio-api` 2.0). Sem drivers MIDI, sem portas virtuais, sem software externo.

### Claude Desktop / Claude Code

```json
{
  "mcpServers": {
    "ai_jam_sessions": {
      "command": "npx",
      "args": ["-y", "-p", "@mcptoolshop/ai-jam-sessions", "ai-jam-sessions-mcp"]
    }
  }
}
```

### Docker

Cada lançamento também publica `ghcr.io/mcp-tool-shop-org/ai-jam-sessions`, uma imagem leve que executa o servidor MCP no stdio. A única coisa a saber é que `/data` é a memória: o registro, o estado do servidor, as músicas do usuário e qualquer MIDI recuperado ficam armazenados ali, portanto, monte um volume ou eles serão perdidos com o contêiner.

```json
{
  "mcpServers": {
    "ai_jam_sessions": {
      "command": "docker",
      "args": ["run", "--rm", "-i", "-v", "ai-jam-data:/data", "ghcr.io/mcp-tool-shop-org/ai-jam-sessions"]
    }
  }
}
```

A imagem inclui os 15 arquivos MIDI redistribuíveis; executar `library fetch --accept-source-terms` uma vez dentro do contêiner coloca os outros 94 no volume. `docker compose up` faz o mesmo com um volume nomeado, e `--profile ollama` adiciona um contêiner secundário Ollama. Detalhes, a CLI dentro da imagem e o que não está incluído deliberadamente: [docs/docker.md](docs/docker.md). Executar os avaliadores ajustados no Ollama, com o custo medido de um modelo base de 4 bits: [docs/ollama-adapters.md](docs/ollama-adapters.md).

## Ferramentas MCP

56 ferramentas e 4 modelos de prompt em oito categorias:

### Aprenda

| Ferramenta | O que ela faz |
|------|--------------|
| `list_songs` | Navegue por gênero, dificuldade ou palavra-chave |
| `song_info` | Análise musical completa — estrutura, momentos-chave, objetivos de ensino, dicas de estilo |
| `registry_stats` | Estatísticas em toda a biblioteca: número total de músicas, gêneros, dificuldades |
| `list_measures` | Notas, dinâmica e notas de ensino de cada compasso |
| `teaching_note` | Análise aprofundada de um único compasso — dedilhado, dinâmica, contexto |
| `suggest_song` | Recomendação com base no gênero, dificuldade e no que você já tocou |
| `practice_setup` | Velocidade, modo, configurações de voz e comando CLI recomendados para uma música |
| `compare_songs` | Reconhecimento de padrões entre gêneros — relações de tonalidade, similaridade de tom/intervalo, formas compartilhadas, conexões de ensino |
| `annotation_progress` | Qualidade da anotação das músicas em toda a biblioteca — pontuações, classificações e sugestões de melhoria |
| `server_info` | Versão do servidor, estatísticas da biblioteca, lista de mecanismos, sessão ativa |

### Toque

| Ferramenta | O que ela faz |
|------|--------------|
| `play_song` | Toque pelos alto-falantes — músicas da biblioteca ou arquivos .mid brutos. Cinco mecanismos (`piano`, `sample`, `vocal`, `tract`, `guitar`), qualquer velocidade, modo, intervalo de compassos — mais um metrônomo com contagem inicial e uma flag `record` que captura a sessão para pontuação. Os mecanismos `synth` e `layered` são apenas para CLI. |
| `stop_playback` | Pare a reprodução ou uma renderização vocal SoulX em andamento |
| `pause_playback` | Pause ou retome |
| `set_speed` | Altere a velocidade durante a reprodução (0,1×–4,0×) |
| `playback_status` | Instantâneo em tempo real: compasso atual, andamento, velocidade, voz do teclado, estado |
| `view_piano_roll` | Renderize como SVG (cor da mão ou arco-íris cromático de classe de tom) |
| `score_performance` | Avalie uma reprodução MIDI — precisão do tom, ritmo, completude, com feedback classificado |
| `mute_hand` | Silencie ou ative a mão esquerda/direita durante a prática — isole uma mão de cada vez |
| `detect_chord` | Nomeie o acorde a partir de um conjunto de notas MIDI que estão soando atualmente (por exemplo, `[60,64,67]` → Dó) |
| `preview_teaching_cues` | Veja todas as notas de ensino e os momentos-chave antes de tocar |

### Pratique

| Ferramenta | O que ela faz |
|------|--------------|
| `practice_loop` | O exercício que um professor real atribui: repita os compassos 5–8 mais lentamente, e o andamento aumenta (+5%) somente após uma execução *limpa* — cada execução é gravada, pontuada e resumida |
| `practice_status` | Onde o exercício está: execução atual, velocidade e um diagnóstico por compasso da última tentativa |
| `score_last_take` | Avalie a tentativa mais recente gravada — precisão do tom, ritmo, completude, resultados por nota |
| `view_scored_piano_roll` | A partitura marcada que todos os professores usam: o teclado sobreposto com resultados por nota em uma paleta segura para daltônicos (sólido = correto, tracejado = ritmo, ✕ = perdido) |

### Cante

| Ferramenta | O que ela faz |
|------|--------------|
| `sing_along` | Texto cantável — nomes das notas, solfejo, contorno ou sílabas. Com ou sem acompanhamento de piano. |
| `ai_jam_sessions` | Gere um resumo de jam — progressão de acordes, esboço da melodia e dicas de estilo para reinterpretação |
| `verify_harmony` | O portão de verificação do loop de criação: uma reharmonização proposta é verificada pelas próprias ferramentas determinísticas da plataforma — fidelidade do acorde (o mecanismo de acordes deve detectar cada acorde pretendido), consonância da melodia (tom/tensão/cromático), condução da voz do baixo, pertencimento à tonalidade |
| `auto_reharmonize` | O loop de criação em uma única chamada — um modelo local propõe uma reharmonização, o portão determinístico de `verify_harmony` verifica cada voz, o melhor de n até que uma interpretação verificada seja retornada |
| `compose_panel` | Execute o painel de composição de condução de voz em qualquer música: quatro sistemas realizam acompanhamentos, um LLM cego de família diferente classifica-os, Bradley-Terry agrega — com um portão de discriminação que invalida execuções não interpretáveis (apenas sinal direcional, nunca uma pontuação de qualidade). Executa por minutos e transmite notificações de progresso enquanto trabalha. |

Ferramentas de longa duração (`compose_panel`, `auto_reharmonize` e `play_song` com o cantor SoulX) podem ser canceladas e relatar seu progresso; cada chamada Ollama tem um tempo limite (`OLLAMA_TIMEOUT_MS`, padrão de 120 s) e uma renderização vocal SoulX tem um prazo final de renderização completa (`SOULX_RENDER_DEADLINE_MS`, padrão de 15 min) que também interrompe seus processos filhos.

**Uma música inteira no ritmo: a abordagem vocal.** Qualquer música pode conter uma parte vocal real que se encaixa no piano.
- **O ritmo.** Um metrônomo (`scripts/build-score-clock.mjs`) deriva o tom, o início e a duração de cada sílaba a partir da estrutura da música, na linha do tempo do usuário.
- **O teste de som.** Antes de uma música ser renderizada, a mesma voz canta uma frase de calibração de dezesseis palavras no tempo da música (`scripts/soundcheck.py`). Sua marcação temporal, por grupo de consoantes e para notas longas em comparação com notas curtas, indica quantas tentativas a música precisa e quais palavras são arriscadas, antes que qualquer tempo de GPU seja gasto na própria música.
- **O cantor.** Um cantor condicionado pela partitura ([SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer), Apache-2.0) renderiza dezesseis versões a partir desse metrônomo, localmente ou em uma GPU alugada por meio do offrig.
- **A seleção.** `scripts/sing_clock.py --by-phrase --warp` seleciona uma versão por frase. Uma transcrição de um ouvinte local e o tom do FCPE decidem, e a frase é ajustada temporalmente na partitura.
- **Os limites.** **Tempo:** um detector de energia, verificado por um alinhador de canto forçado, coloca cada vogal dentro de 40 ms. **Tom:** FCPE, com pYIN revisando o que ele sinaliza, coloca cada nota dentro de 50 centavos.
- **O ouvido.** A revisão de audição (`scripts/review_marks.py`) permite que uma pessoa pressione **M** sempre que algo soar errado, com uma categoria e uma nota. O relatório rastreia cada marca até sua versão, sua junção e os limites, e pondera-o com base no nível do revisor: o ouvido de um ouvinte determina *onde* soa errado, enquanto identificar *o que* é, tem mais peso com base no treinamento. Ele é executado como uma página de audição local e como o modo de revisão na interface, com sessões salvas e um volume para cada trecho. Rota, alavancas e recibos: [manual → Vocais](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/), [`docs/vocal-clock.md`](docs/vocal-clock.md); a pesquisa por trás das escolhas: [`docs/vocal-singing-study-2026-09.md`](docs/vocal-singing-study-2026-09.md).

### Guitarra

| Ferramenta | O que ela faz |
|------|--------------|
| `view_guitar_tab` | Renderize tablaturas de guitarra interativas como HTML — clique para editar, cursor de reprodução, atalhos de teclado |
| `list_guitar_voices` | Presets de voz de guitarra disponíveis |
| `list_guitar_tunings` | Sistemas de afinação de guitarra disponíveis (padrão, Drop-D, Open G, DADGAD, etc.) |
| `tune_guitar` | Ajuste qualquer parâmetro de qualquer voz de guitarra. Persiste entre as sessões. |
| `get_guitar_config` | Configuração atual da voz de guitarra em comparação com as configurações de fábrica |
| `reset_guitar` | Restaure as configurações de fábrica de uma voz de guitarra |

### Construção

| Ferramenta | O que ela faz |
|------|--------------|
| `add_song` | Adicione uma nova música como JSON |
| `import_midi` | Importe um arquivo .mid com metadados |
| `annotate_song` | Escreva a linguagem musical para uma música bruta e promova-a para o estado "pronta" |
| `save_practice_note` | Entrada de diário com dados de sessão capturados automaticamente |
| `read_practice_journal` | Carregue entradas recentes para contexto |
| `list_keyboards` | Vozes de teclado disponíveis |
| `tune_keyboard` | Ajuste qualquer parâmetro de qualquer voz de teclado. Persiste entre as sessões. |
| `get_keyboard_config` | Configuração atual em comparação com as configurações de fábrica |
| `reset_keyboard` | Restaure as configurações de fábrica de uma voz de teclado |
| `score_annotation` | Qualidade da anotação da partitura em 5 dimensões — completude, profundidade, especificidade, valor didático, vocabulário |
| `validate_song_entry` | Valide um JSON de música em relação ao esquema antes de adicionar |
| `transpose_song` | Transponha uma música para cima ou para baixo em semitons — nova tonalidade, novas notas |
| `list_sections` | Visualize as seções estruturais de uma música (Introdução, Verso, Refrão, etc.) |
| `add_section` | Adicione um marcador de seção a uma música para navegação estrutural |

### Partitura

| Ferramenta | O que ela faz |
|------|--------------|
| `score_performance` | Avalie uma partitura MIDI em relação a uma música da biblioteca — tom, tempo, completude, com feedback graduado |
| `score_annotation` | Qualidade da anotação da partitura em 5 dimensões |

### Ouvir

Medindo o áudio gravado. Monofônico: eles seguem uma linha de cada vez, então um acorde ou uma mixagem completa
produz um ruído confiante. Cada número vem do processamento de sinal, nunca de um modelo que lê
uma imagem.

| Ferramenta | O que ela faz |
|------|--------------|
| `analyze_audio` | Meça um arquivo WAV — tempos de início, o contorno do tom como nomes de notas com centavos, nível (BS.1770-4 LUFS, pico dBFS, amostras cortadas), equilíbrio espectral por banda e uma verificação de integridade (interrupções, ruídos, cliques) |
| `transcribe_audio` | Transforme uma gravação monofônica em notas, com o desvio de cada nota em relação ao tom de referência. As notas que o rastreador não conseguiu seguir são omitidas em vez de serem adivinhadas |
| `score_audio_take` | Avalie uma performance em relação a uma música da biblioteca **de ouvido**, e então entregue o resultado para `view_scored_piano_roll` |
| `view_spectrogram` | Veja o som — um espectrograma de Q constante em um eixo de teclado de piano, opcionalmente sobreposto com as notas pretendidas. Oculto por padrão |
| `check_loop_seam` | Determine onde o final de um loop se conecta ao seu início — etapa da forma de onda extrapolada, energia de pico na junção, mudança de nível em toda ela |
| `compare_balance` | Compare o equilíbrio tonal de uma renderização em relação a uma referência, banda por banda em dB, com a mudança no brilho e na inclinação. O volume é cancelado |
| `ensemble_now` | O que cada instrumento está tocando **no momento**, durante a performance. As notas vêm do que foi enviado, então são exatas em vez de estimadas |

Cada ferramenta de áudio lê arquivos WAV de até 600 s, com um limite de bytes derivado do cabeçalho WAV e um limite de reserva de 1 GiB quando o cabeçalho não pode ser lido (`AJS_AUDIO_MAX_DURATION_SEC`, `AJS_AUDIO_MAX_FILE_BYTES`).

### Solicitações MCP

Quatro modelos de solicitação para fluxos de trabalho de ensino estruturados:

| Solicitação | O que ela faz |
|--------|--------------|
| `annotate_song` | Fluxo de trabalho de anotação guiada — estude um exemplo, escreva a linguagem musical para uma música bruta |
| `practice_plan` | Crie um plano de prática estruturado com base no gênero, dificuldade e objetivos |
| `performance_review` | Revise uma sessão concluída — o que funcionou bem, no que focar em seguida |
| `maker_loop` | Percorra todo o ciclo de criação — proponha uma rearmonização, verifique-a com as ferramentas determinísticas da plataforma e, em seguida, adicione e reproduza o resultado verificado |

## CLI

```
ai-jam-sessions list [--genre <genre>] [--difficulty <level>]
ai-jam-sessions play <song-id> [--speed <mult>] [--mode <mode>] [--engine <piano|vocal|tract|synth|guitar|piano+synth|guitar+synth>] [--metronome] [--count-in <bars>] [--record]
ai-jam-sessions practice <song-id> --measures <start-end> [--start-speed <pct>] [--target <pct>] [--step <pct>]
ai-jam-sessions sing <song-id> [--with-piano] [--engine <engine>]
ai-jam-sessions view <song-id> [--measures <start-end>] [--out <file.svg>]
ai-jam-sessions view-guitar <song-id> [--measures <start-end>] [--tuning <tuning>]
ai-jam-sessions info <song-id>
ai-jam-sessions tune <keyboard-id> [--param value ...] [--reset] [--show]
ai-jam-sessions tune-guitar <voice-id> [--param value ...] [--reset] [--show]
ai-jam-sessions keyboards
ai-jam-sessions guitars
ai-jam-sessions stats
ai-jam-sessions library
ai-jam-sessions ports
ai-jam-sessions help
ai-jam-sessions --version
```

## Testes

Execute os conjuntos de verificação automatizados, de cobertura e de fumaça a partir de um checkout de código-fonte (Node.js 22+ e pnpm 10):

```bash
pnpm install --frozen-lockfile
pnpm test                          # Vitest unit, integration, dataset provenance & property fuzz tests
pnpm test:coverage                 # V8 coverage gate (>=90% statements, >=92% lines, >=93% functions, >=80% branches)
pnpm smoke                         # 48 live end-to-end smoke checks
pnpm verify                        # Full release gate: typecheck + test + build + smoke
pnpm --dir apps/cockpit test       # Browser Cockpit unit & contract tests
npm --prefix site run build        # Astro documentation & landing site build
```

## Status

Três hinos de domínio público, Amazing Grace, America the Beautiful e Battle Hymn of the Republic, são cantados no ritmo sobre arranjos de piano escritos para cada um, com um gate de voz que é executado por padrão.

Cada lançamento, com o que mudou e por quê, está em [CHANGELOG.md](CHANGELOG.md).

## Segurança e Privacidade

**Dados acessados:** biblioteca de músicas (JSON + MIDI), diretório de músicas do usuário (`~/.ai-jam-sessions/songs/`), configurações de afinação de guitarra, entradas do diário de prática, dispositivo de saída de áudio local.

**Dados não alterados (caminhos padrão):** o servidor e a interface de linha de comando (CLI) do MCP não fazem chamadas de rede, não lêem credenciais e não acessam arquivos do sistema fora do diretório de músicas do usuário. Nenhum dado de telemetria é coletado ou enviado. O **conjunto de dados/ferramentas de avaliação opcionais** incluídos no mesmo pacote (`scripts/run-llm-eval.ts`, verificador de proveniência) são a única exceção: quando você os invoca explicitamente, eles podem chamar APIs de LLM (lêem `ANTHROPIC_API_KEY` do seu ambiente, mas nunca o armazenam) e obter URLs de proveniência. `scripts/arrange-hymn.ts`, que solicita um arranjo para piano de um hino, chama OpenRouter com `OPENROUTER_API_KEY` quando você o executa e registra o custo. Nunca é executado como parte do servidor, da CLI ou da instalação.

**Permissões:** o servidor MCP usa apenas o transporte stdio (sem HTTP). A CLI acessa o sistema de arquivos local e os dispositivos de áudio. Consulte [SECURITY.md](SECURITY.md) para obter a política completa.

## Licença

MIT
