<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.md">English</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

## Ascolta prima: tre inni, cantati a tempo

**[Amazing Grace, America the Beautiful e Battle Hymn of the Republic](https://mcp-tool-shop-org.github.io/ai-jam-sessions/#listen)**,
ogni strofa, cantata da una voce sintetica su un accompagnamento pianistico creato per ogni inno. La pagina di destinazione li riproduce con una partitura 3D
che segue la voce e le parole, illuminandole mentre vengono cantate.

Ogni esecuzione è stata assemblata da sedici registrazioni di un cantante, con la performance condizionata dalla partitura:
- una registrazione per ogni frase, scelta da un ascoltatore e da un analizzatore di intonazione;
- posizionata sulla partitura tramite manipolazione temporale, in modo che nulla all'interno di una frase venga tagliato;
- verificata da due strumenti di misurazione del tempo e due analizzatori di intonazione;
- valutata a orecchio, con ogni problema segnalato in una recensione di ascolto che ne rintraccia la causa.

Un controllo del suono prima di ogni canzone misura l'andamento temporale della voce e indica quante registrazioni saranno necessarie per la canzone.

Come è stato realizzato: [manuale → Voci](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/).

| | Amazing Grace | America the Beautiful | Battle Hymn |
|---|---|---|---|
| sillabe entro 40 ms dalla partitura | 107/112 | 217/224 | 285/414 |
| note entro 50 centesimi | 135/140 | 218/224 | 368/424 |

Le note puntate veloci del Battle Hymn mantengono il proprio andamento temporale, che è la causa della maggior parte degli errori di tempistica.

La voce è sintetica: [SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer) (Apache-2.0), con il proprio timbro di esempio,
che non imita alcun cantante reale. Gli arrangiamenti pianistici sono stati scritti per questo progetto da Kimi-K3 e sono dedicati al pubblico
di dominio pubblico (CC0). Tutti e tre gli inni sono di dominio pubblico.

## Cos'è questo?

Un pianoforte e una chitarra che l'IA impara a suonare. Non un sintetizzatore, non una libreria MIDI, ma uno strumento didattico.

Un LLM può leggere e scrivere testi, ma non può sperimentare la musica come facciamo noi. Nessuna orecchio, nessuna dita, nessuna memoria muscolare. AI Jam Sessions colma questa lacuna fornendo al modello sensi che può effettivamente utilizzare:

- **Lettura:** partiture MIDI reali con annotazioni musicali approfondite. Non approssimazioni scritte a mano, ma partiture analizzate, spiegate e rese comprensibili.
- **Ascolto:** sei motori audio (pianoforte a oscillatore, pianoforte campionato, campioni vocali, tratto vocale fisico, sintetizzatore vocale additivo, chitarra modellata fisicamente) che vengono riprodotti attraverso gli altoparlanti, in modo che le persone nella stanza diventino le orecchie dell'IA. E ora il modello ha le proprie orecchie, due volte: può misurare una registrazione a posteriori (vedi [Ascolto](#ascolto)) e può osservare la band **mentre la musica è ancora in corso** (vedi [The Live Ensemble](#the-live-ensemble-lensemble-dal-vivo)).
- **Visione:** una partitura di pianoforte che rende ciò che è stato suonato come SVG, che il modello può leggere e verificare. Un editor interattivo di tablature per chitarra. Un pannello di controllo del browser con una tastiera visiva, un editor di note a doppia modalità e un laboratorio di accordatura.
- **Memoria:** un diario di pratica che persiste tra le sessioni, in modo che l'apprendimento si accumuli nel tempo.
- **Canto:** sintesi del tratto vocale con 20 preset vocali, dal soprano d'opera al coro elettronico. Modalità di accompagnamento con solfeggio, contorno e narrazione delle sillabe. E intere canzoni cantate a tempo con il pianoforte: un cantante condizionato dalla partitura, guidato dall'arrangiamento della canzone, assemblato frase per frase da molte registrazioni e controllato in termini di tempistica (40 ms) e intonazione (50 centesimi) prima che tu lo senta: vedi [Canto](#canta).

Ognuna delle 109 canzoni è ora completamente annotata: contesto storico, analisi strutturale barra per barra, momenti chiave, obiettivi didattici e suggerimenti per l'esecuzione, in tutti e 12 i generi. Una versione precedente di questo file README affermava che le canzoni originali "stavano aspettando che l'IA assorbisse i modelli, suonasse la musica e scrivesse le proprie annotazioni". Questo è esattamente ciò che è successo: le annotazioni sono state scritte dall'IA in base a un'analisi deterministica per ogni canzone (accordi, struttura di ripetizione, confini delle sezioni, chiavi verificate), controllate da una rubrica di qualità e verificate in modo contraddittorio, affermazione per affermazione: i numeri delle misure, le finestre degli accordi e i conteggi strutturali sono tutti verificati rispetto al MIDI effettivo prima che qualcosa venga pubblicato.

Da questo stesso lavoro, pubblichiamo anche **[jam-actions-v0](#set-di-dati-di-addestramento)**: un set di dati pubblico di 57 tracce di utilizzo di strumenti MCP in più turni su un vero pianoforte classico. Insegna agli LLM a eseguire *un utilizzo di strumenti basato su dati su musica simbolica*, non solo sulla generazione di testo, e viene fornito con un gate di rilascio a 7 assi che distingue "la trasmissione di prove" dal "superamento perché l'attività è banale". Vedi [Set di dati di addestramento](#set-di-dati-di-addestramento) di seguito per la storia completa.

## Ascolto

Per molto tempo, questo server poteva produrre suoni ma non analizzarli. Il modello suonava, un umano
ascoltava e il modello accettava la sua opinione. Questa lacuna è ora colmata.

Puntalo su un file WAV e misura ciò che c'è dentro. Non guardando un'immagine e indovinando,
ma eseguendo il segnale attraverso gli stessi tipi di strumenti che già utilizza sulla partitura:

- **`analyze_audio`** — attacchi, la curva dell'intonazione e il livello. L'intonazione viene restituita come nomi delle note con
deviazioni in centesimi, mai come frequenze grezze. Il livello indica i valori reali: volume integrato secondo lo standard BS.1770-4
in LUFS, il picco del campione in dBFS e il numero di campioni distorti, oltre a un
controllo di integrità che segnala interruzioni e picchi di rumore: la metà del processo di controllo qualità del rendering che riguarda i "click" e i "glitch".
Una sezione "Bilanciamento" indica dove si concentra l'energia, dalle basse frequenze alle alte: la quota di ciascuna banda rispetto
al rumore rosa, la brillantezza e l'inclinazione.
- **`transcribe_audio`** — la registrazione come note: intonazione, inizio, durata e la distanza di ciascuna nota
dall'intonazione di riferimento.
- **`score_audio_take`** — valuta una performance rispetto a una canzone presente nella libreria **ad orecchio**.
Trascrive la registrazione, la confronta con la partitura e indica quali note sono state suonate correttamente, quali sono state alterate e quali sono state omesse. Quindi `view_scored_piano_roll` disegna il risultato sulla partitura,
proprio come fa per una traccia MIDI registrata. In questo modo è possibile valutare uno strumento reale, una performance vocale o qualsiasi altra cosa in cui non ci sia una traccia MIDI da registrare.
- **`view_spectrogram`** — visualizza il suono. Uno spettrogramma a Q costante con una tastiera di pianoforte sul
lato sinistro, in modo che l'intonazione sia immediatamente leggibile, e le note previste per la canzone vengono disegnate sopra, su richiesta.
- **`check_loop_seam`** — valuta un rendering in loop nel punto di transizione: la variazione della forma d'onda dopo
l'estrapolazione della pendenza della coda, l'energia a forma di picco nel punto di giunzione e la variazione di livello lungo
la linea di transizione. Un loop perfettamente sincronizzato risulta pulito anche quando il campione di confine grezzo subisce una variazione.
- **`compare_balance`** — il timbro di un rendering rispetto a un riferimento noto per essere corretto,
banda per banda in dB. Un elemento che dovrebbe suonare come gli altri, un re-rendering che dovrebbe corrispondere
alla traccia che sostituisce. Il volume viene annullato, quindi viene confrontato solo il timbro.

**Cosa non ti dirà.** L'immagine serve per individuare *dove* c'è un problema; ogni numero
deriva dall'elaborazione del segnale, mai da un modello che legge un'immagine. Il trascrittore segue una
linea alla volta, quindi un accordo o un mix completo produrranno un risultato convincente ma errato, e lo indicherà. Il rilevamento degli attacchi raggiunge circa F1 0,88 nello stato dell'arte, quindi una nota "omessa" potrebbe essere una nota che il
trascrittore non è stato in grado di rilevare, piuttosto che una nota che non hai suonato: gli strumenti includono questa avvertenza nei propri risultati, anziché nasconderla.

L'intera interfaccia è indipendente da qualsiasi dipendenza: la trasformazione, il tracciatore di intonazione, il rilevatore di attacchi, il
decodificatore WAV e il codificatore PNG sono tutti presenti in questo repository e producono numeri identici in Node
e nel browser.

## The Live Ensemble (L'ensemble dal vivo)

L'analisi valuta una registrazione una volta che è terminata. Questo è l'altro aspetto: chiedere cosa sta facendo
ogni strumento **in questo momento**, durante l'esecuzione.

```
ensemble_now()
```

Risponde indicando le note tenute da ciascuno strumento, per quanto tempo sono state tenute e l'accordo combinato
nell'intero ensemble. Durante un duetto, le due voci vengono segnalate separatamente, in modo da poter vedere il pianoforte che suona una triade mentre il sintetizzatore esegue la melodia.

### Due canali, e quello più economico è quello più preciso

Questa è la parte che vale la pena capire, perché determina quale numero considerare affidabile.

**Intento: cosa è stato chiesto a ciascun motore di suonare.** Quando il modello è quello che esegue, questo non è
una stima. Un accordo di pianoforte non è qualcosa da trascrivere; sono tre note che sono state inviate. Le
note sono esatte, libere e immediate.

**Acustico: cosa è stato effettivamente prodotto.** Ciascun motore può indirizzare il proprio output a un bus di analisi privato,
in modo che ogni strumento venga misurato alla fonte, senza separazione e senza ambiguità. Questo canale è
**verifica, non scoperta**: è il modo in cui si scopre che una voce si è discostata dal tempo, una traccia ha subito una distorsione o un motore si è silenziato pur continuando a ricevere note.

Quando i due dati non corrispondono, si tratta di un fatto relativo al rendering, non di una correzione delle note.

### Cosa costa

L'analisi di uno strumento costa circa **9 microsecondi per ogni callback audio**, rispetto a un blocco di 42,67 ms,
il che corrisponde a circa lo 0,02% del budget audio, misurato con zero campioni persi. Uno strumento senza un osservatore collegato non costa nulla.

### Cosa non ti dirà

Il canale acustico ha un ritardo e indica di quanto: circa 23 ms per l'intonazione e 70 ms per un attacco confermato, perché un attacco non può essere confermato finché l'audio successivo non è stato ricevuto. Gli attacchi vicini a tale limite vengono omessi anziché segnalati e successivamente ritirati.

Il tracciatore acustico segue una linea alla volta, quindi non indicherà le note di un accordo, e non lo simulerà. Un accordo che non può risolvere è una sua limitazione nota, piuttosto che una scoperta, e l'ensemble rimane in silenzio al riguardo, anziché dare l'allarme per ogni accordo suonato dal pianoforte.

## La tastiera virtuale

La tastiera virtuale è il modo in cui l'IA vede la musica. Renderizza qualsiasi canzone come SVG: blu per la mano destra, corallo per la mano sinistra, con griglie di battuta, dinamiche e confini di misura:

<p align="center">
  <img src="docs/fur-elise-m1-8.svg" alt="Piano roll of Fur Elise measures 1-8, showing right hand (blue) and left hand (coral) notes" width="100%" />
</p>

<p align="center"><em>Für Elise, measures 1–8 — the E5-D#5 trill in blue, bass accompaniment in coral</em></p>

Due modalità di colore: **mano** (blu/corallo) o **classe di intonazione** (arcobaleno cromatico: ogni Do è rosso, ogni Fa# è ciano). Il formato SVG significa che il modello può sia visualizzare l'immagine che leggere il markup per verificare l'intonazione, il ritmo e l'indipendenza delle mani.

## La cabina di pilotaggio

Uno studio di composizione basato su browser che si trova in questo repository all'indirizzo [`apps/cockpit`](apps/cockpit) e funziona in tempo reale all'indirizzo **[mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit](https://mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit/)**. Nessun plugin, nessun software DAW, nessuna installazione; tutto rimane nel tuo browser (il tuo lavoro viene salvato automaticamente in locale). Preferisci modificarlo?

```bash
cd apps/cockpit && npm install && npm run dev   # Vite dev server, opens in your browser
```

- **Di default, un pianoforte a coda campionato** — il pannello di controllo include un pacchetto Salamander Grand ridotto (90 file OGG, 8 MB) che viene caricato alla prima interazione e riproduce attraverso la stessa catena di elaborazione delle voci del sintetizzatore; prima del caricamento (o in modalità offline), le voci di pianoforte dell'oscillatore sintonizzato si sovrappongono in modo fluido. Campioni di [Alexander Holm](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html), CC-BY 3.0.
- **Modalità pannello — la sala di ascolto** — test A/B comparativi alla cieca delle voci del motore di composizione su melodie reali della libreria: clip con volume uniforme, renderizzate offline attraverso il percorso della voce reale, serie di prove casuali con prove di controllo nascoste, classifiche Bradley-Terry con intervalli di confidenza bootstrap e risultati onesti (PROVVISORI fino a quando ogni coppia raggiunge il suo limite di voti; NON INTERPRETABILI quando la soglia di discriminazione non viene superata). Una seconda sotto-modalità esegue la stessa classificazione con giudici LLM locali, più cronologia di entrambi i tipi di esecuzione e una vista di confronto (Kendall τ + corrispondenza del rango del motore) che chiede se le tracce proxy economiche riflettono la verità umana.
- **Trasporto preciso al ritmo** — le note si trovano nel tempo musicale, quindi il controllo BPM regola effettivamente il tempo di riproduzione; una barra temporale con clic per la ricerca e la possibilità di trascinare per impostare le **regioni di loop**; scorrimento automatico che segue la testina di riproduzione.
- **Acquisizione con attivazione della registrazione** — suona i tasti QWERTY, la tastiera sullo schermo o un dispositivo Web MIDI e la musica viene registrata nella partitura: conteggio di 1 battuta, sovraincisione in stile looper attraverso i cicli di loop (o modalità di sostituzione), la tempistica della performance originale viene preservata in una visualizzazione quantizzata, ogni passaggio è un'unità di annullamento.
- **Annullamento/Ripristino completo** — ogni modifica, inclusi Annulla e Importa, è reversibile (Ctrl+Z), con gesti di trascinamento che si combinano come fanno i veri editor.
- **Selezione multipla + area di ritaglio** — selezione tramite rettangolo sotto un'opzione di attivazione/disattivazione dello strumento Selezione/Disegno, clic con modificatori standard della piattaforma, copia/taglia/incolla nella testina di riproduzione, Duplica.
- **Touch + accessibilità** — eventi puntatore con acquisizione su ogni superficie, tocco per riposizionare come alternativa non basata sul trascinamento, modifica delle note tramite tastiera, sovrapposizioni di partiture sicure per daltonici.
- **Pianoforte a rullo a doppia modalità** — passa tra la modalità Strumento (colori delle classi cromatiche) e la modalità Vocale (note colorate in base alla forma della vocale: /a/ /e/ /i/ /o/ /u/).
- **Tastiera visiva** — due ottave da C4, mappata sulla tastiera QWERTY. Clicca o digita.
- **20 preset di voci** — 15 voci mappate Kokoro (Aoede, Heart, Jessica, Sky, Eric, Fenrir, Liam, Onyx, Alice, Emma, Isabella, George, Lewis, più coro e voce di sintetizzatore), 4 voci mappate al tratto e una sezione di coro sintetico.
- **10 preset di strumenti** — le 6 voci di pianoforte lato server più pad di sintetizzatore, organo, campana e archi.
- **Ispettore di note** — clicca su qualsiasi nota per modificare la velocità, la vocale e la sonorità.
- **7 sistemi di accordatura** — temperamento equabile, intonazione giusta (maggiore/minore), pitagorico, temperamento a virgola di quarto, Werckmeister III o offset di centesimi personalizzati. Riferimento A4 regolabile (392–494 Hz).
- **Verifica dell'accordatura** — tabella delle frequenze, tester di intervalli con analisi della frequenza di battito ed esportazione/importazione dell'accordatura.
- **Importazione/esportazione della partitura** — serializza l'intera partitura come JSON e caricala di nuovo.
- **API orientata all'LLM** — `window.__cockpit` espone `exportScore()`, `importScore()`, `addNote()`, `play()`, `stop()`, `panic()`, `setMode()` e `getScore()` in modo che un LLM possa comporre, arrangiare e riprodurre in modo programmatico.

## Il ciclo di apprendimento

<p align="center">
  <img src="docs/learning-loop.svg" alt="The learning loop: Read (MIDI + annotations) → Play (six sound engines) → See (piano roll · guitar tab) → Reflect (practice journal), with the journal persisting so the next session picks up where the last left off" width="100%" />
</p>

## La libreria di brani

**Fin da subito, ottieni 15 brani in 3 generi** (classico, ragtime e folk): quelli di cui il pacchetto può ridistribuire i file MIDI. Gli altri 94, che completano tutti i 12 generi, vengono caricati dopo aver eseguito `ai-jam-sessions library fetch --accept-source-terms` una volta (vedi "Cosa viene fornito e cosa devi scaricare" di seguito). Fino ad allora, richiedere uno di essi ti invita a eseguire tale comando. In totale, ci sono 109 brani annotati in 12 generi, creati da file MIDI reali. Ogni genere ha un esempio annotato in modo approfondito, con contesto storico, analisi armonica battuta per battuta, momenti chiave, obiettivi didattici e suggerimenti per l'esecuzione (inclusa la guida vocale). Questi esempi fungono da modelli: l'IA ne studia uno, quindi annota il resto. L'esempio folk è **America the Beautiful** (Samuel A. Ward, 1882, dominio pubblico): un inno in F maggiore arrangiato in questo repository, melodia F4–C5.

**Cosa viene fornito e cosa devi scaricare.** Le annotazioni sono nostre e vengono fornite con ogni brano. I file MIDI sono stati scaricati da siti MIDI pubblici quando è stata creata la libreria e un audit della provenienza per ogni file ([`docs/findings/library-provenance-audit.md`](docs/findings/library-provenance-audit.md)) ha rilevato che solo 14 di questi download contengono una licenza che ne consente la ridistribuzione: gli arrangiamenti di Bernd Krueger su piano-midi.de (CC-BY-SA-3.0-DE) e le trascrizioni di pubblico dominio del Mutopia Project. Questi 14 sono nel pacchetto npm. Gli altri 94 download non lo sono: il loro `.json` viene fornito, con un blocco `provenance` che indica la fonte, i suoi termini e il SHA-256 del file, e `ai-jam-sessions library fetch --accept-source-terms` scarica ciascuno di essi dal sito che lo ha pubblicato, secondo i termini di tale sito, rifiutando qualsiasi file il cui hash non corrisponde più a quello rispetto al quale le annotazioni sono state verificate. Dodici file che si sono rivelati essere brani diversi dal loro nome sono stati messi in quarantena, motivo per cui quella libreria scaricata contiene 108 brani e non i 120 delle versioni precedenti. **America the Beautiful** è il 109° brano e il quindicesimo file MIDI fornito con il pacchetto: l'arrangiamento è stato creato qui e dedicato al pubblico dominio. Le versioni precedenti alla 2.6.0 fornivano tutti i 120 file MIDI; è stato un errore, che viene corretto qui anziché essere semplicemente ignorato.

| Genere | Esempio | Tonalità | Cosa insegna |
|-------|----------|-----|-----------------|
| Blues | L’emozione è svanita (B.B. King) | Si minore | Forma blues minore, botta e risposta, suonare leggermente dietro il tempo |
| Classico | Für Elise (Beethoven) | La minore | Forma di rondò, differenziazione del tocco, disciplina del pedale |
| Film | Comptine d'un autre été (Tiersen) | Mi minore | Tessiture arpeggiate, architettura dinamica senza cambiamento armonico |
| Folk | America the Beautiful (Ward) | Fa maggiore | Armonia tonico-dominante, progressioni patriottiche, melodia in F4–C5 |
| Jazz | Autumn Leaves (Kosma) | Sol minore | Progressioni ii-V-I, note guida, ottavi in swing, accordi senza la fondamentale |
| Musica latina | The Girl from Ipanema (Jobim) | Fa maggiore | Ritmo bossa nova, modulazione cromatica, moderazione vocale |
| New Age | River Flows in You (Yiruma) | La maggiore | Riconoscimento I-V-vi-IV, arpeggi fluidi, rubato |
| Pop | Imagine (Lennon) | Do maggiore | Accompagnamento arpeggiato, moderazione, sincerità vocale |
| Ragtime | The Entertainer (Joplin) | Do maggiore | Basso "oom-pah", sincopazione, forma multi-strofica, disciplina del tempo |
| R&B | Superstition (Stevie Wonder) | Mi bemolle minore | Funk in sedicesimi, tastiera percussiva, note fantasma |
| Rock | Your Song (Elton John) | Mi bemolle maggiore | Linee melodiche per pianoforte, inversioni, canto colloquiale |
| Soul | Lean on Me (Bill Withers) | Do maggiore | Melodia diatonica, accompagnamento gospel, botta e risposta |

Le canzoni passano da **grezze** (solo MIDI) a **annotate** a **pronte** (completamente riproducibili con il linguaggio musicale). L'IA promuove le canzoni studiandole e scrivendo annotazioni con `annotate_song`.

## Motori del suono

Sei motori, più un combinatore a livelli che esegue due motori contemporaneamente:

| Motore | Tipo | Come suona |
|--------|------|---------------------|
| **Oscillator Piano** | Sintesi additiva | Pianoforte multi-armonico con rumore di martello, inarmonicità, brillantezza modellata dalla velocità, polifonia a 48 voci, immagine stereo. Nessuna dipendenza. |
| **Sample Piano** | Riproduzione di campioni | Salamander Grand Piano: il suono reale. **Il motore predefinito ogni volta che viene installato un pacchetto** (`samples/AccurateSalamander` o `AI_JAM_SAMPLES_DIR`); il file tar npm rimane privo di campioni, quindi è necessario fornire il download di [Salamander](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html). Il pannello di controllo del browser include il proprio pacchetto ridotto da 8 MB (90 OGG, CC-BY 3.0 Alexander Holm), quindi non è necessaria alcuna configurazione sul web. |
| **Vocal (Sample)** | Campioni con variazione di altezza | Toni vocalici sostenuti con portamento e modalità legato. |
| **Vocal Tract** | Modello fisico | Pink Trombone: forma d'onda glottale LF attraverso una guida d'onda digitale a 44 celle. Quattro preset: soprano, contralto, tenore, basso. |
| **Vocal Synth** | Sintesi additiva | 15 preset di voce Kokoro con modellazione della formante, respiro, vibrato. Deterministico (RNG con seme). |
| **Guitar** | Sintesi additiva | Corda pizzicata modellata fisicamente: 4 preset (dreadnought in acciaio, classica in nylon, jazz archtop, a dodici corde), 8 accordature, 17 parametri regolabili. |
| **Layered** | Combinatore | Combina due motori e invia ogni evento MIDI a entrambi: pianoforte + sintetizzatore, voce + sintetizzatore, ecc. |

### Voci per tastiera

Sei voci di pianoforte regolabili, ciascuna con parametri regolabili (brillantezza, decadimento, durezza del martello, disintonizzazione, ampiezza stereo e altro):

| Voce | Caratteristica |
|-------|-----------|
| Concert Grand | Ricco, pieno, classico |
| Upright | Caldo, intimo, folk |
| Electric Piano | Setoso, jazz, stile Fender Rhodes |
| Honky-Tonk | Disintonizzato, ragtime, da saloon |
| Music Box | Cristallino, etereo |
| Bright Grand | Incisivo, contemporaneo, pop |

### Voci per chitarra

Quattro preset di voce per chitarra con sintesi di corde modellata fisicamente, ciascuno con 17 parametri regolabili (brillantezza, risonanza del corpo, posizione del pizzico, smorzamento delle corde e altro):

| Voce | Caratteristica |
|-------|-----------|
| Steel Dreadnought | Brillante, equilibrato, acustico classico |
| Nylon Classical | Caldo, morbido, arrotondato |
| Jazz Archtop | Morbido, legnoso, pulito |
| Twelve-String | Scintillante, raddoppiato, simile a un chorus |

## Il diario della pratica

Dopo ogni sessione, il server registra ciò che è accaduto: quale canzone, quale velocità, quante misure, quanto tempo. L'IA aggiunge le proprie riflessioni: cosa ha notato, quali schemi ha riconosciuto, cosa provare dopo.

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

Un file markdown al giorno, archiviato in `~/.ai-jam-sessions/journal/`. Leggibile dall'uomo, solo aggiunte. Nella sessione successiva, l'IA legge il suo diario e riprende da dove si era interrotta.

## Set di dati di addestramento

**jam-actions-v0** — un set di dati pubblico di tracce di utilizzo di strumenti MCP multi-turno basato su MIDI di pianoforte classico. Costruito dalla stessa libreria con cui questo server insegna, il set di dati insegna agli LLM a eseguire **un utilizzo di strumenti basato su dati in musica simbolica** — non solo generazione di testo.

Ogni record associa una finestra di frase di 4 misure a un obiettivo di insegnamento annotato e a una *traccia di riferimento*: una sessione passo dopo passo in cui un assistente utilizza gli strumenti MCP sopra (`get_events_in_measure`, `get_events_in_hand`, `count_distinct_pitch_classes` e il resto della superficie di ispezione MIDI a 9 strumenti) per leggere, analizzare e discutere la frase.

| | |
|---|---|
| Versione | **0.6.0 (2026-09-25) — versione correttiva** (vedere di seguito) |
| Record | 57 (sottoinsieme pubblico): 45 per l'addestramento, 12 per il test (`clair-de-lune`) |
| Composizioni | 4 opere per pianoforte classico: Bach BWV 846, Mozart K. 545 I, Beethoven "Für Elise", Debussy "Clair de Lune" |
| MIDI di origine | piano-midi.de — arrangiamenti di Bernd Krueger, ogni file riporta il credito di copyright di Krueger |
| Licenza | CC-BY-SA-3.0-DE (arrangiamenti) su composizioni di pubblico dominio |
| Dove | [`mcp-tool-shop/jam-actions-v0`](https://huggingface.co/datasets/mcp-tool-shop/jam-actions-v0) on Hugging Face and on Zenodo; DOIs and citation in the [dataset card](datasets/jam-actions-v0-public/README.md) and [`CITATION.cff`](datasets/jam-actions-v0-public/CITATION.cff) |

**La correzione 0.6.0.** Le versioni 0.4.x e 0.5.x contenevano 115 brani distribuiti su 8 opere, tutti attribuiti a Bernd Krueger. Tale attribuzione è stata verificata rispetto alle pagine dei compositori di piano-midi.de, e non rispetto ai file. Quando la libreria di brani è stata sottoposta a verifica, è emerso che quattro di questi brani — il Notturno in Do diesis minore, Op. 9 n. 2 e il Preludio in Mi bemolle maggiore, Op. 28 n. 4 di Chopin, la "Patetica" n. 2 di Beethoven e "Träumerei" di Schumann — erano stati creati a partire da file ottenuti da midiworld.com e bitmidi.com, senza una licenza di arrangiamento stabilita. I loro 58 brani riproducevano tali arrangiamenti nota per nota, quindi la versione 0.6.0 li rimuove. I 57 brani rimanenti sono identici a quelli della versione 0.5.0. Si prega di non ridistribuire i brani rimossi dalle versioni precedenti. Il resoconto completo è disponibile in [`docs/findings/published-dataset-licence-audit.md`](docs/findings/published-dataset-licence-audit.md).

**Il controllo delle prove.** Il pacchettizzatore ora rilegge il blocco di provenienza della libreria di ogni brano — derivato nuovamente dai byte MIDI — e rifiuta qualsiasi brano la cui canzone non abbia una licenza di arrangiamento ridistribuibile, o il cui hash del file di origine differisca dal file di riferimento. Funziona in modalità di sicurezza. Un test esegue lo stesso controllo su ogni pacchetto pubblicato, quindi una successiva modifica della provenienza fa sì che la compilazione risulti fallita per i set pubblicati.

**La storia della qualità: il sistema di controllo a 7 assi.** Il sistema di controllo della versione del set di dati distingue tra il superamento basato su prove e il superamento che raggiunge il limite massimo. Gli assi da 1 a 6 sono di blocco (soglia assoluta, margine composto, frequenza di utilizzo degli strumenti, correzione dopo l'uso dello strumento, numero di interpretazioni errate, soglia minima); l'asse 7 è relativo alla segnalazione di elementi arricchiti rispetto a quelli non arricchiti. I risultati registrati sono stati misurati sulla composizione di 115 brani delle versioni 0.4.x e 0.5.x e rimangono riproducibili a partire dal tag `jam-actions-v0-0.5.0-cut-2026-07-11`; non sono stati rimisurati sulla versione 0.6.0.

**Riproducibilità.** Un nuovo collaboratore su qualsiasi piattaforma (Windows nativo, macOS, Linux, WSL) può verificare il pacchetto e ricostruirlo:

```bash
git clone https://github.com/mcp-tool-shop-org/ai-jam-sessions.git
cd ai-jam-sessions && pnpm install
pnpm exec tsx scripts/verify-public-package-checksums.ts                        # every file accounted for
pnpm exec tsx scripts/package-jam-actions-public.ts --today 2026-09-25 --dry-run # evidence gate runs first
pnpm build && pnpm exec tsx scripts/verify-public-package-execution.ts
# → "VERDICT: PASS" — every frozen tool call replays live (needs an audio device)
```

`.gitattributes` imposta le terminazioni di riga LF per `*.sha256` e l'albero del set di dati pubblico, in modo che il verificatore del checksum funzioni su ogni piattaforma.

**Cronologia della messa a punto.** Le affermazioni del set di dati sono state testate con procedure di messa a punto preregistrate, valutate rispetto a baseline sigillate. **v0** (le sole 78 tracce) ha restituito un risultato negativo onesto ([relazione](docs/finetune-arc-eval-report.md)); **v1** ha migliorato la QA basata sugli strumenti di +0,202, ma non ha raggiunto la soglia preregistrata di una sola unità ([relazione](docs/finetune-arc-v1-eval-report.md)); **B-1** ha ri-testato gli adattatori congelati v1 su un gruppo di 36 brani: 0,678 → 0,890, 29/36 vittorie in coppie rispetto alla soglia ex-ante di 24/34 ([relazione](docs/finetune-arc-v2-b1-eval-report.md)). Queste misurazioni sono valide come registrate. **Gli adattatori stessi sono stati rimossi**: i loro dati di addestramento includevano brani provenienti dai quattro brani rimossi, quindi non possono essere offerti alle condizioni di questo set di dati. Gli adattatori addestrati solo su materiale con licenza chiara sono pubblicati con i set di dati `jam-actions-v1`.

> Gli arrangiamenti MIDI sono di Bernd Krueger (piano-midi.de), con licenza CC-BY-SA-3.0-DE. Le annotazioni, le tracce e gli artefatti di valutazione sono del team AI Jam Sessions, rilasciati con la stessa licenza, in modo che la catena di condivisione sia preservata dall'inizio alla fine. **Limite della licenza:** la licenza MIT del repository copre il codice; tutto ciò che si trova in `datasets/` è CC-BY-SA-3.0-DE. Il corpus di lavoro in `datasets/jam-actions-v0/` contiene anche brani che non sono pubblicati: due opere la cui provenienza non è mai stata verificata (Gymnopédie n. 1 di Satie, Arabesque n. 1 di Debussy) e i quattro brani rimossi nella versione 0.6.0 — vedere [`datasets/jam-actions-v0/PROVENANCE-NOTE.md`](datasets/jam-actions-v0/PROVENANCE-NOTE.md).

### Il corpus acustico

**jam-actions-acoustic-v0** — il corrispettivo delle tracce di cui sopra, ma applicato all'**audio** anziché alla musica simbolica. 72 brani, ciascuno dei quali associa una resa sintetica deliberatamente perturbata di una frase di pubblico dominio al risultato che gli strumenti di analisi restituiscono effettivamente, in modo che ogni etichetta sia verificata rispetto allo strumento e non solo rispetto a se stessa.

| | |
|---|---|
| Versione | 1.1.0 (25-09-2026) — ha rimosso i 36 brani di "Träumerei" della versione 1.0.x, il cui file di origine non ha una licenza di arrangiamento stabilita. |
| Record | 72 — 2 frasi (Bach, Für Elise) × 9 tipi di perturbazione × 4 note di destinazione |
| Mantenuto separato | per **frase** (Für Elise), e non per brano, in modo che una copia perturbata della stessa melodia non possa causare problemi. |
| Classi | corrispondenza, errore/avviso di intonazione, errore/superamento di tempistica, mancato, extra, vibrato intonato, silenzio senza elementi da valutare |
| Audio | nessuno distribuito — ogni brano contiene una ricetta deterministica e il SHA-256 della forma d'onda che produce |
| Schema | `jam-actions-acoustic-v0/1.0.0` |

Due delle nove classi sono presenti perché un modello ingenuo risponde in modo sicuro e errato: una nota di vibrato il cui risultato corretto è *intonato* e il silenzio il cui risultato corretto è *nessun elemento da valutare*. Ogni soglia da cui dipende il risultato è copiata nel brano, perché entrambe sono state modificate una volta durante la compilazione.

Il corpus è riproducibile da questo repository. La sua rigenerazione produce tutti i 79 file pubblicati e un `checksums.sha256` identico, e un test lo verifica senza scrivere l'albero pubblicato.

**Una riserva, misurata anziché presunta.** Ogni brano contiene `wav_sha256`, l'hash della forma d'onda prodotta dalla sua ricetta, e il renderer chiama `Math.pow` e `Math.sin` una volta per campione. Nessuno dei due deve essere arrotondato correttamente e i risultati di V8 sono cambiati tra Node 22 e Node 24: dei 27.869 argomenti distinti `Math.pow(2, x)` valutati dal corpus originale, 253 restituiscono un valore diverso. Quasi tutto ciò scompare con la quantizzazione a 16 bit, ma **2 dei 72 brani** — entrambi la perturbazione `extra` di Für Elise, il cui motivo si trova sull'unica nota in cui il rapporto del semitono stesso è diverso — hanno un hash diverso su Node 24. Ogni altro campo di ogni brano è riproducibile su qualsiasi motore e il repository verifica entrambe le affermazioni separatamente. Se si esegue una nuova resa e si riscontrano queste due discrepanze, è questo il problema, e non un download corrotto. Rendere la forma d'onda portabile a livello di bit significa sostituire le funzioni trascendenti, il che modifica ogni hash e quindi richiede una nuova versione dello schema.

### Crea il tuo

L'infrastruttura su cui viene eseguito il corpus è disponibile per i tuoi esperimenti.
[`experiments/_template/`](experiments/_template/) è un esempio funzionante che puoi copiare: definisci un compito e otterrai la formattazione SFT, il punteggio per classe, baseline banali sull'insieme di risultati definito e un controllo per assicurarti che nessuna unità di test sia divisa a metà.

Il [contratto](experiments/_template/README.md) è la parte che vale la pena leggere. La "ground truth" è costruibile piuttosto che scritta a mano, le etichette vengono verificate rispetto a ciò che gli strumenti misurano, si suddivide in base all'unità che causa perdite di dati e si riportano le baseline e il modello di base insieme a qualsiasi risultato. Ognuna di queste regole comporta un costo in termini di apprendimento.

## Installa

```bash
npm install -g @mcptoolshop/ai-jam-sessions
```

Richiede **Node.js 22+** (v2.0.0 ha aumentato il requisito minimo con `node-web-audio-api` 2.0). Nessun driver MIDI, nessuna porta virtuale, nessun software esterno.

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

Ogni versione pubblica anche `ghcr.io/mcp-tool-shop-org/ai-jam-sessions`, un'immagine leggera che esegue il server MCP su stdio. La cosa importante da sapere è che `/data` è la memoria: il registro, lo stato del server, le canzoni dell'utente e qualsiasi MIDI recuperato sono memorizzati lì, quindi monta un volume, altrimenti il container si interromperà.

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

L'immagine include i 15 file MIDI ridistribuibili; l'esecuzione di `library fetch --accept-source-terms` una sola volta all'interno del container inserisce gli altri 94 nel volume. `docker compose up` fa lo stesso con un volume denominato e `--profile ollama` aggiunge un sidecar Ollama. Dettagli, la CLI all'interno dell'immagine e ciò che non è incluso: [docs/docker.md](docs/docker.md). Esecuzione dei valutatori ottimizzati in Ollama, con il costo misurato di un modello di base a 4 bit: [docs/ollama-adapters.md](docs/ollama-adapters.md).

## Strumenti MCP

56 strumenti e 4 modelli di prompt suddivisi in otto categorie:

### Impara

| Strumento | Cosa fa |
|------|--------------|
| `list_songs` | Cerca per genere, difficoltà o parola chiave |
| `song_info` | Analisi musicale completa: struttura, momenti chiave, obiettivi didattici, suggerimenti sullo stile |
| `registry_stats` | Statistiche a livello di libreria: numero totale di brani, generi, difficoltà |
| `list_measures` | Note, dinamiche e note didattiche di ogni misura |
| `teaching_note` | Analisi approfondita di una singola misura: diteggiatura, dinamiche, contesto |
| `suggest_song` | Raccomandazione basata su genere, difficoltà e ciò che hai suonato |
| `practice_setup` | Velocità, modalità, impostazioni della voce e comando CLI consigliati per un brano |
| `compare_songs` | Riconoscimento di pattern tra generi: relazioni chiave, similarità di tono/intervallo, forme condivise, connessioni didattiche |
| `annotation_progress` | Monitoraggio della qualità dell'annotazione dei brani in tutta la libreria: punteggi, valutazioni e suggerimenti per il miglioramento |
| `server_info` | Versione del server, statistiche della libreria, elenco dei motori, sessione attiva |

### Riproduci

| Strumento | Cosa fa |
|------|--------------|
| `play_song` | Riproduci tramite gli altoparlanti: brani della libreria o file .mid grezzi. Cinque motori (`piano`, `sample`, `vocal`, `tract`, `guitar`), qualsiasi velocità, modalità, intervallo di misure, oltre a un metronomo con conteggio iniziale e un flag `record` che registra la sessione per la valutazione. I motori `synth` e `layered` sono disponibili solo tramite CLI. |
| `stop_playback` | Interrompi la riproduzione o una resa vocale SoulX in corso |
| `pause_playback` | Metti in pausa o riprendi |
| `set_speed` | Modifica la velocità durante la riproduzione (da 0,1× a 4,0×) |
| `playback_status` | Snapshot in tempo reale: misura corrente, tempo, velocità, voce della tastiera, stato |
| `view_piano_roll` | Renderizza come SVG (colore della mano o arcobaleno cromatico delle classi di altezza) |
| `score_performance` | Valuta una riproduzione MIDI: precisione dell'intonazione, tempismo, completezza, con feedback valutato |
| `mute_hand` | Disattiva o attiva la mano sinistra/destra durante la pratica: isola una mano alla volta |
| `detect_chord` | Individua l'accordo da un insieme di note MIDI attualmente in riproduzione (ad esempio, `[60,64,67]` → Do) |
| `preview_teaching_cues` | Visualizza tutte le note didattiche e i momenti chiave prima di suonare |

### Pratica

| Strumento | Cosa fa |
|------|--------------|
| `practice_loop` | L'esercizio che un insegnante reale assegna: ripeti le misure 5-8 più lentamente e il tempo aumenta (+5%) solo dopo una riproduzione *pulita*: ogni riproduzione viene registrata, valutata e riassunta |
| `practice_status` | Stato dell'esercizio: riproduzione corrente, velocità e una diagnosi per misura dell'ultima esecuzione |
| `score_last_take` | Valuta l'ultima riproduzione registrata: precisione dell'intonazione, tempismo, completezza, valutazioni per nota |
| `view_scored_piano_roll` | Lo spartito contrassegnato che ogni insegnante utilizza: la tastiera sovrapposta alle valutazioni per nota in una tavolozza a prova di daltonismo (solido = corretto, tratteggiato = tempismo, ✕ = mancante) |

### Canta

| Strumento | Cosa fa |
|------|--------------|
| `sing_along` | Testo cantabile: nomi delle note, solfeggio, contorno o sillabe. Con o senza accompagnamento di pianoforte. |
| `ai_jam_sessions` | Genera un breve schema per l'improvvisazione: progressione di accordi, schema della melodia e suggerimenti sullo stile per la reinterpretazione |
| `verify_harmony` | Il gate di verifica del ciclo di creazione: una proposta di riarmonizzazione viene controllata dagli strumenti deterministici della piattaforma: fedeltà degli accordi (il motore degli accordi deve rilevare ogni accordo previsto), consonanza della melodia (tono/tensione/cromatico), conduzione delle voci del basso, appartenenza alla tonalità |
| `auto_reharmonize` | Il ciclo di creazione in una sola chiamata: un modello locale propone una riarmonizzazione, il gate deterministico di `verify_harmony` controlla ogni voicing, la migliore tra n fino a quando non viene restituita un'interpretazione verificata |
| `compose_panel` | Esegui il pannello di composizione della conduzione delle voci su qualsiasi brano: quattro sistemi realizzano accompagnamenti, i giudici LLM cross-famiglia selezionano alla cieca, Bradley-Terry aggrega: con un gate di discriminazione che annulla le esecuzioni non interpretabili (solo segnale direzionale, mai un punteggio di qualità). Funziona per minuti e trasmette notifiche di avanzamento durante l'esecuzione. |

Gli strumenti a esecuzione prolungata (`compose_panel`, `auto_reharmonize` e `play_song` con il cantante SoulX) possono essere annullati e segnalare il loro avanzamento; ogni chiamata Ollama ha un timeout (`OLLAMA_TIMEOUT_MS`, predefinito 120 s) e una resa vocale SoulX ha una scadenza per l'intera resa (`SOULX_RENDER_DEADLINE_MS`, predefinito 15 minuti) che interrompe anche i suoi processi figlio.

**Un'intera canzone basata sul tempo: la via vocale.** Qualsiasi canzone può contenere una vera parte vocale cantata che si adatta al pianoforte.
- **Il tempo.** Un sistema di sincronizzazione (`scripts/build-score-clock.mjs`) deriva l'intonazione, l'inizio e la durata di ogni sillaba dall'arrangiamento della canzone, sulla linea temporale del brano.
- **Il controllo del suono.** Prima che una canzone venga resa, la stessa voce canta una frase di calibrazione di sedici parole al tempo della canzone (`scripts/soundcheck.py`). La sua impronta temporale, per gruppo di consonanti e per note lunghe rispetto a quelle brevi, indica quante riprese sono necessarie per la canzone e quali parole sono rischiose, prima che venga utilizzato tempo di GPU per la canzone stessa.
- **Il cantante.** Un cantante condizionato dal punteggio ([SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer), Apache-2.0) esegue sedici riprese basate su quel sistema di sincronizzazione, localmente o su una GPU in affitto tramite offrig.
- **La selezione.** `scripts/sing_clock.py --by-phrase --warp` seleziona una ripresa per ogni frase. Una trascrizione di un ascoltatore locale e l'intonazione FCPE decidono, e la frase viene adattata temporalmente al punteggio.
- **I controlli.** **Tempo:** un rilevatore di energia, verificato da un sistema di allineamento vocale, posiziona ogni vocale entro 40 ms. **Intonazione:** FCPE, con pYIN che rilegge ciò che contrassegna, posiziona ogni nota entro 50 centesimi.
- **L'orecchio.** La revisione dell'ascolto (`scripts/review_marks.py`) consente a una persona di premere **M** ovunque qualcosa suoni male, con una categoria e una nota. Il rapporto traccia ogni marcatura alla sua ripresa, alla sua unione e ai controlli, e la pondera in base al livello del revisore: l'orecchio di un ascoltatore stabilisce *dove* suona male, mentre l'indicazione di *cosa* sia ha un peso maggiore in base alla formazione. Funziona come una pagina di ascolto locale e come modalità di revisione nella console, con sessioni salvate e un livello di volume per ogni clip. Percorso, leve e ricevute: [manuale → Voci](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/), [`docs/vocal-clock.md`](docs/vocal-clock.md); la ricerca alla base delle scelte: [`docs/vocal-singing-study-2026-09.md`](docs/vocal-singing-study-2026-09.md).

### Chitarra

| Strumento | Cosa fa |
|------|--------------|
| `view_guitar_tab` | Renderizza tablature interattive per chitarra in formato HTML: clicca per modificare, cursore di riproduzione, scorciatoie da tastiera |
| `list_guitar_voices` | Preset vocali per chitarra disponibili |
| `list_guitar_tunings` | Sistemi di accordatura per chitarra disponibili (standard, drop-D, open G, DADGAD, ecc.) |
| `tune_guitar` | Regola qualsiasi parametro di qualsiasi voce per chitarra. Le impostazioni vengono mantenute tra le sessioni. |
| `get_guitar_config` | Configurazione attuale della voce per chitarra rispetto alle impostazioni di fabbrica |
| `reset_guitar` | Ripristina le impostazioni di fabbrica di una voce per chitarra |

### Creazione

| Strumento | Cosa fa |
|------|--------------|
| `add_song` | Aggiungi una nuova canzone in formato JSON |
| `import_midi` | Importa un file .mid con metadati |
| `annotate_song` | Scrivi un linguaggio musicale per una canzone grezza e promuovila a canzone pronta |
| `save_practice_note` | Voce del diario con dati di sessione acquisiti automaticamente |
| `read_practice_journal` | Carica le voci recenti per contesto |
| `list_keyboards` | Voci per tastiera disponibili |
| `tune_keyboard` | Regola qualsiasi parametro di qualsiasi voce per tastiera. Le impostazioni vengono mantenute tra le sessioni. |
| `get_keyboard_config` | Configurazione attuale rispetto alle impostazioni di fabbrica |
| `reset_keyboard` | Ripristina le impostazioni di fabbrica di una voce per tastiera |
| `score_annotation` | Qualità dell'annotazione del punteggio su 5 dimensioni: completezza, profondità, specificità, valore didattico, vocabolario |
| `validate_song_entry` | Valida un file JSON di una canzone rispetto allo schema prima di aggiungerlo |
| `transpose_song` | Trasponi una canzone verso l'alto o verso il basso di semitoni: nuova tonalità, nuove note |
| `list_sections` | Visualizza le sezioni strutturali di una canzone (Intro, Strofa, Ritornello, ecc.) |
| `add_section` | Aggiungi un marcatore di sezione a una canzone per la navigazione strutturale |

### Punteggio

| Strumento | Cosa fa |
|------|--------------|
| `score_performance` | Valuta una traccia MIDI rispetto a una canzone di libreria: intonazione, tempo, completezza, con feedback graduato |
| `score_annotation` | Qualità dell'annotazione del punteggio su 5 dimensioni |

### Ascolto

Misurazione dell'audio registrato. Monofonico: segue una linea alla volta, quindi un accordo o un mix completo producono un risultato incoerente. Ogni numero deriva dall'elaborazione del segnale, mai da un modello che legge un'immagine.

| Strumento | Cosa fa |
|------|--------------|
| `analyze_audio` | Misura un file WAV: tempi di attacco, la curva dell'intonazione come nomi di note con centesimi, livello (BS.1770-4 LUFS, picco dBFS, campioni distorti), equilibrio spettrale per banda e un controllo di integrità (interruzioni, picchi di rumore, clic) |
| `transcribe_audio` | Trasforma una registrazione monofonica in note, con la deviazione di ogni nota rispetto all'intonazione di riferimento. Le note che il tracker non è stato in grado di seguire vengono omesse anziché ipotizzate |
| `score_audio_take` | Valuta una performance rispetto a una canzone di libreria **ad orecchio**, quindi passa il risultato a `view_scored_piano_roll` |
| `view_spectrogram` | Visualizza il suono: uno spettrogramma a Q costante su un asse di tastiera di pianoforte, eventualmente sovrapposto alle note previste. Di default, è oscurato. |
| `check_loop_seam` | Giudica dove la fine di un loop si ricollega all'inizio: estrapolazione della forma d'onda, energia di picco all'unione, variazione di livello. |
| `compare_balance` | Confronta l'equilibrio tonale di una resa rispetto a un riferimento, per banda in dB, con la variazione di luminosità e inclinazione. Il volume viene annullato. |
| `ensemble_now` | Cosa sta suonando ogni strumento **in questo momento**, a metà della performance. Le note derivano da ciò che è stato inviato, quindi sono esatte anziché stimate |

Ogni strumento audio legge file WAV fino a 600 s, con un limite di byte ricavato dall'intestazione WAV e un limite di riserva di 1 GiB quando l'intestazione non è leggibile (`AJS_AUDIO_MAX_DURATION_SEC`, `AJS_AUDIO_MAX_FILE_BYTES`).

### Prompt MCP

Quattro modelli di prompt per flussi di lavoro didattici strutturati:

| Prompt | Cosa fa |
|--------|--------------|
| `annotate_song` | Flusso di lavoro di annotazione guidata: studia un esempio, scrivi un linguaggio musicale per una canzone grezza |
| `practice_plan` | Crea un piano di pratica strutturato basato su genere, difficoltà e obiettivi |
| `performance_review` | Rivedi una sessione completata: cosa è andato bene, su cosa concentrarsi in seguito |
| `maker_loop` | Esegui l'intero ciclo di creazione: proponi una riarmonizzazione, verificala con gli strumenti deterministici della piattaforma, quindi aggiungi e riproduci il risultato verificato |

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

## Test

Esegui le suite di test automatizzati, di copertura e di verifica preliminare da un checkout del codice sorgente (Node.js 22+ e pnpm 10):

```bash
pnpm install --frozen-lockfile
pnpm test                          # Vitest unit, integration, dataset provenance & property fuzz tests
pnpm test:coverage                 # V8 coverage gate (>=90% statements, >=92% lines, >=93% functions, >=80% branches)
pnpm smoke                         # 48 live end-to-end smoke checks
pnpm verify                        # Full release gate: typecheck + test + build + smoke
pnpm --dir apps/cockpit test       # Browser Cockpit unit & contract tests
npm --prefix site run build        # Astro documentation & landing site build
```

## Stato

Tre inni di pubblico dominio, Amazing Grace, America the Beautiful e The Battle Hymn of the Republic, vengono cantati a tempo su arrangiamenti per pianoforte scritti per ciascuno di essi, con un gate vocale che funziona per impostazione predefinita.

Ogni versione, con cosa è cambiato e perché, è disponibile in [CHANGELOG.md](CHANGELOG.md).

## Sicurezza e privacy

**Dati interessati:** libreria di canzoni (JSON + MIDI), directory delle canzoni dell'utente (`~/.ai-jam-sessions/songs/`), configurazioni di accordatura per chitarra, voci del diario di pratica, dispositivo di output audio locale.

**Dati non modificati (percorsi predefiniti):** il server e l’interfaccia a riga di comando di MCP non effettuano chiamate di rete, non leggono credenziali e non accedono a file di sistema al di fuori della directory delle canzoni dell’utente. Non vengono raccolti né inviati dati di telemetria. L’**insieme di dati/strumenti di valutazione opzionali** forniti nello stesso pacchetto (`scripts/run-llm-eval.ts`, verificatore della provenienza) costituisce l’unica eccezione: quando lo si attiva esplicitamente, può chiamare le API LLM (legge `ANTHROPIC_API_KEY` dall’ambiente, ma non lo memorizza mai) e recuperare gli URL di provenienza. `scripts/arrange-hymn.ts`, che commissiona un arrangiamento per pianoforte di un inno, chiama OpenRouter con `OPENROUTER_API_KEY` quando viene eseguito e registra il costo. Non viene mai eseguito come parte del server, dell’interfaccia a riga di comando o durante l’installazione.

**Autorizzazioni:** il server MCP utilizza solo il trasporto stdio (nessuna connessione HTTP). L’interfaccia a riga di comando accede al file system locale e ai dispositivi audio. Per l’elenco completo delle autorizzazioni, consultare il file [SECURITY.md](SECURITY.md).

## Licenza

MIT
