<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.md">English</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

## Primero, escuche: tres himnos, cantados acompasados

**[Amazing Grace, America the Beautiful y el Himno de Batalla de la República](https://mcp-tool-shop-org.github.io/ai-jam-sessions/#listen)**,
cada verso, cantado por una voz sintética sobre una partitura de piano escrita para cada himno. La página de inicio los reproduce con una partitura en 3D
que sigue la voz y las palabras, iluminándose a medida que se cantan.

Cada interpretación se ensambló a partir de dieciséis tomas de un cantante con una partitura como referencia:
- una toma por frase, elegida por un oyente local y un rastreador de tono;
- colocada en la partitura mediante una manipulación temporal, para que no se corte nada dentro de una frase;
- verificada por dos instrumentos de medición del tiempo y dos rastreadores de tono;
- evaluada auditivamente, con cada problema marcado en una revisión de escucha que lo rastrea hasta su causa.

Una prueba de sonido antes de cada canción mide la huella temporal de la voz y indica cuántas tomas necesitará la canción.

Cómo se hizo: [manual → Voces](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/).

| | Amazing Grace | America the Beautiful | Himno de Batalla |
|---|---|---|---|
| sílabas dentro de 40 ms de la partitura | 107/112 | 217/224 | 285/414 |
| notas dentro de 50 centavos | 135/140 | 218/224 | 368/424 |

Las rápidas notas punteadas del Himno de Batalla se dejan con el tiempo propio del cantante, que es de donde provienen la mayoría de sus errores de sincronización.

La voz es sintética: [SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer) (Apache-2.0), con su propio timbre de ejemplo,
sin imitar a ningún cantante real. Las partituras de piano fueron escritas para este proyecto por Kimi-K3 y se dedican al
dominio público (CC0). Los tres himnos están en el dominio público.

## ¿Qué es esto?

Un piano y una guitarra que la IA aprende a tocar. No es un sintetizador, no es una biblioteca MIDI, sino un instrumento de enseñanza.

Un LLM puede leer y escribir texto, pero no puede experimentar la música de la manera en que lo hacemos nosotros. No tiene oídos, ni dedos, ni memoria muscular. AI Jam Sessions cierra esa brecha al darle al modelo sentidos que realmente puede usar:

- **Lectura:** partituras MIDI reales con anotaciones musicales profundas. No son aproximaciones escritas a mano, sino que están analizadas, explicadas y procesadas.
- **Audición:** seis motores de audio (piano oscilador, piano de muestra, muestras vocales, tracto vocal físico, sintetizador vocal aditivo, guitarra modelada físicamente) que se reproducen a través de sus altavoces, de modo que los humanos en la sala se convierten en los oídos de la IA. Y ahora el modelo tiene sus propios oídos, duplicados: puede medir una grabación después del hecho (ver [Escucha](#escucha)) y puede observar a la banda **mientras la música aún está sonando** (ver [El Conjunto en Vivo](#el-conjunto-en-vivo)).
- **Visión:** un piano roll que renderiza lo que se tocó como SVG, que el modelo puede leer y verificar. Un editor interactivo de tablaturas de guitarra. Un panel de control del navegador con un teclado visual, un editor de notas de doble modo y un laboratorio de afinación.
- **Memoria:** un diario de práctica que persiste entre sesiones, para que el aprendizaje se acumule con el tiempo.
- **Canto:** síntesis del tracto vocal con 20 preajustes de voz, desde soprano operística hasta coro electrónico. Modo de canto con solfeo, contorno y narración de sílabas. Y canciones completas cantadas al ritmo del piano: un cantante con una partitura como referencia, impulsado por la disposición de la canción, ensamblado frase por frase a partir de muchas tomas y controlado en el tiempo (40 ms) y el tono (50 centavos) antes de que lo escuche, consulte [Canto](#cantar).

Cada una de las 109 canciones ahora está completamente anotada: contexto histórico, análisis estructural barra por barra, momentos clave, objetivos de enseñanza y consejos de interpretación, en los 12 géneros. Una versión anterior de este archivo README decía que las canciones originales estaban "esperando a que la IA absorbiera los patrones, tocara la música y escribiera sus propias anotaciones". Eso es exactamente lo que sucedió: las anotaciones fueron escritas por la IA en base a un análisis determinista por canción (acordes, estructura de repetición, límites de sección, claves verificadas por el contenido), controladas por una rúbrica de calidad y verificadas de forma adversarial, afirmación por afirmación: los números de compás, las ventanas de acordes y los recuentos estructurales se verificaron con el MIDI real antes de que se enviara algo.

A partir de este mismo trabajo, también publicamos **[jam-actions-v0](#conjunto-de-datos-de-entrenamiento)**: un conjunto de datos público de 57 trazas de uso de herramientas MCP en múltiples turnos sobre piano clásico real. Enseña a los LLM a realizar un *uso de herramientas fundamentado sobre música simbólica*, no solo generación de texto, y se envía con una puerta de liberación de 7 ejes que distingue "transmitir evidencia" de "transmitir porque la tarea es trivial". Consulte [Conjunto de datos de entrenamiento](#conjunto-de-datos-de-entrenamiento) a continuación para conocer la historia completa.

## Escucha

Durante mucho tiempo, este servidor podía producir sonido, pero nunca examinarlo. El modelo tocaba, un humano
escuchaba y el modelo aceptaba su palabra. Esa brecha ahora se ha cerrado.

Apunte a un archivo WAV y medirá lo que hay. No mirando una imagen y adivinando, sino
procesando la señal a través del mismo tipo de herramientas que ya utiliza en la partitura:

- **`analyze_audio`** — inicios de nota, la curva de afinación y el nivel. La afinación se devuelve como nombres de notas con desviaciones de centavos, nunca como frecuencias brutas. El nivel se refiere a los números reales actuales: volumen integrado según BS.1770-4 en LUFS, el pico de la muestra en dBFS y un recuento de muestras recortadas, además de una verificación de integridad que informa sobre cortes y ráfagas de ruido: la mitad de la verificación de calidad de renderizado que se ocupa de los clics y los errores. Una sección de equilibrio indica dónde se encuentra la energía, desde los graves hasta los agudos: la proporción de cada banda en relación con el ruido rosa, el brillo y la inclinación.
- **`transcribe_audio`** — la grabación como notas: afinación, inicio, duración y la distancia de cada nota a la afinación de concierto.
- **`score_audio_take`** — califica una interpretación en comparación con una canción de la biblioteca **de oído**. Transcribe la grabación, la compara con la partitura e informa qué notas se tocaron correctamente, cuáles se desviaron y cuáles se omitieron. Luego, `view_scored_piano_roll` dibuja el resultado sobre la partitura, exactamente como lo hace para una grabación MIDI. Así es como se califica un instrumento real, una interpretación vocal o cualquier cosa en la que no haya MIDI para grabar.
- **`view_spectrogram`** — visualiza el sonido. Un espectrograma de Q constante con un teclado de piano en el borde izquierdo, de modo que la afinación se pueda leer de un vistazo, y las notas de la canción se dibujan sobre él cuando se solicita.
- **`check_loop_seam`** — evalúa un renderizado en bucle en el punto de unión: el paso de la forma de onda después de extrapolar la pendiente de la cola, la energía en forma de ráfaga en la unión y el cambio de nivel en la costura. Un bucle con una fase perfecta se reproduce limpiamente, incluso cuando la muestra del límite sin procesar cambia.
- **`compare_balance`** — el tono de un renderizado en comparación con una referencia que se sabe que es correcta, banda por banda en dB. Una pista que debería sonar como sus hermanas, un nuevo renderizado que debería coincidir con la grabación que reemplaza. El volumen se anula, por lo que solo se compara el tono.

**Lo que no te dirá.** La imagen sirve para encontrar *dónde* hay un problema; cada número proviene del procesamiento de señales, nunca de un modelo que lee una imagen. El transcriptor sigue una línea a la vez, por lo que un acorde o una mezcla completa producirán algo confiable pero incorrecto, y lo indicará. La detección de inicios de nota alcanza aproximadamente F1 0.88 en el estado actual de la tecnología, por lo que una nota "omitida" puede ser una que el transcriptor no pudo escuchar, en lugar de una que no tocaste; las herramientas incluyen esta advertencia en su propia salida en lugar de ocultarla aquí.

Toda la superficie es independiente: la transformación, el rastreador de afinación, el detector de inicios de nota, el decodificador WAV y el codificador PNG están todos en este repositorio, y producen números idénticos en Node y en el navegador.

## El Conjunto en Vivo

La evaluación escucha una grabación una vez que ha terminado. Esta es la otra mitad: preguntar qué está haciendo cada instrumento **en este momento**, durante la interpretación.

```
ensemble_now()
```

Responde con las notas sostenidas de cada instrumento, cuánto tiempo se ha sostenido cada una y el acorde combinado en todo el conjunto. Durante un dúo, las dos voces se informan por separado, para que puedas ver cómo el piano mantiene una tríada mientras el sintetizador lleva la melodía.

### Dos canales, y el más barato es el más preciso

Esta es la parte que vale la pena entender, porque decide en qué número confiar.

**Intención: lo que se le indicó a cada motor que reprodujera.** Cuando el modelo es el que interpreta, esto no es una estimación. Un acorde de piano no es algo que se deba transcribir; son tres notas que se enviaron. Las notas son exactas, libres e inmediatas.

**Acústico: lo que realmente salió.** Cada motor puede dirigir su salida a un bus de análisis privado, de modo que cada instrumento se mida en la fuente sin separación ni ambigüedad. Este canal es **verificación, no descubrimiento**: es cómo aprendes que una voz se desvió del reloj, que una grabación se recortó o que un motor se silenció mientras seguía recibiendo notas.

Cuando los dos no coinciden, eso es un hecho sobre el renderizado, no una corrección de las notas.

### Lo que cuesta

Observar un instrumento cuesta aproximadamente **9 microsegundos por llamada de retorno de audio**, en comparación con un bloque de 42,67 ms, lo que representa aproximadamente el 0,02% del presupuesto de audio, medido con cero muestras descartadas. Un instrumento sin un observador adjunto no cuesta nada.

### Lo que no te dirá

El canal acústico tiene un retraso y indica cuánto: aproximadamente 23 ms para la afinación y 70 ms para un inicio de nota confirmado, porque un inicio de nota no se puede confirmar hasta que haya llegado el audio posterior. Los inicios de nota cerca de ese límite se retienen en lugar de informarse y luego retractarse.

El rastreador acústico sigue una línea a la vez, por lo que no identificará las notas de un acorde, y no pretende hacerlo. Un acorde que no puede resolver es su limitación conocida, en lugar de un hallazgo, y el conjunto se mantiene en silencio al respecto en lugar de dar falsas alarmas en cada acorde que toca el piano.

## El Piano Roll

El piano roll es cómo la IA ve la música. Renderiza cualquier canción como SVG: azul para la mano derecha, coral para la izquierda, con cuadrículas de ritmo, dinámica y límites de compás:

<p align="center">
  <img src="docs/fur-elise-m1-8.svg" alt="Piano roll of Fur Elise measures 1-8, showing right hand (blue) and left hand (coral) notes" width="100%" />
</p>

<p align="center"><em>Für Elise, measures 1–8 — the E5-D#5 trill in blue, bass accompaniment in coral</em></p>

Dos modos de color: **mano** (azul/coral) o **clase de afinación** (arco iris cromático: cada Do es rojo, cada Fa# es cian). El formato SVG significa que el modelo puede ver la imagen y leer el marcado para verificar la afinación, el ritmo y la independencia de las manos.

## La Cabina de Mando

Un estudio de composición basado en el navegador que se encuentra en este repositorio en [`apps/cockpit`](apps/cockpit) y se ejecuta en vivo en **[mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit](https://mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit/)**. No hay complementos, ni DAW, ni instalación; todo permanece en tu navegador (tu trabajo se guarda automáticamente localmente). ¿Prefieres modificarlo?

```bash
cd apps/cockpit && npm install && npm run dev   # Vite dev server, opens in your browser
```

- **Por defecto, se incluye un piano de concierto muestreado:** el paquete incluye una versión reducida del paquete Salamander Grand (90 archivos OGG, 8 MB) que se carga la primera vez que se utiliza y se reproduce a través de la misma cadena de salida que las voces del sintetizador; antes de que se cargue (o esté desconectado), los pianos de osciladores afinados se reproducen de forma continua. Muestras de [Alexander Holm](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html), CC-BY 3.0.
- **Modo de panel: la sala de escucha:** audiciones ciegas por pares de las voces del motor de composición sobre melodías reales de la biblioteca: fragmentos con el mismo nivel de volumen, renderizados fuera de línea a través de la ruta de voz real, pruebas aleatorias con pruebas ocultas al final, clasificaciones de Bradley-Terry con intervalos de confianza de bootstrap y resultados honestos (PROVISIONALES hasta que cada par alcance su presupuesto de votos; NO INTERPRETABLES cuando el umbral de discriminación falla). Un segundo submodo ejecuta la misma clasificación con jueces LLM locales, además del historial de ambos tipos de ejecuciones y una vista de comparación (Kendall τ + coincidencia de clasificación del motor) que pregunta si las pistas de sustitución baratas reflejan la verdad humana.
- **Transporte preciso al ritmo:** las notas se mantienen en el tiempo musical, por lo que el control de BPM realmente ajusta la reproducción; una regla de tiempo con función de clic para buscar y una función de arrastrar para establecer **regiones de bucle**; desplazamiento automático que sigue la posición de reproducción.
- **Captura con activación de grabación:** reproduce las teclas QWERTY, el teclado en pantalla o un dispositivo Web MIDI y se guarda en la partitura: 1 compás de introducción, sobregrabación al estilo de un secuenciador en los ciclos de bucle (o modo de reemplazo), la sincronización de la interpretación original se conserva en una vista cuantificada, cada pasada es una unidad que se puede deshacer.
- **Deshacer/rehacer completo:** todas las ediciones, incluida la función de borrar e importar, son reversibles (Ctrl+Z), con gestos de arrastre que se combinan de la misma manera que lo hacen los editores reales.
- **Selección múltiple + portapapeles:** selección con forma de recuadro mediante un interruptor de herramienta de selección/dibujo, clics con modificadores estándar de la plataforma, copiar/cortar/pegar en la posición de reproducción, duplicar.
- **Interfaz táctil + accesibilidad:** eventos de puntero con captura en cada superficie, tocar para reposicionar como alternativa a arrastrar, edición de notas con el teclado, superposiciones de partituras seguras para personas con daltonismo.
- **Piano roll de doble modo:** cambia entre el modo de instrumento (colores de clase de tono cromático) y el modo de voz (notas coloreadas según la forma de la vocal: /a/ /e/ /i/ /o/ /u/).
- **Teclado visual:** dos octavas de C4, asignado a tu teclado QWERTY. Haz clic o escribe.
- **20 preajustes de voz:** 15 voces asignadas por Kokoro (Aoede, Heart, Jessica, Sky, Eric, Fenrir, Liam, Onyx, Alice, Emma, Isabella, George, Lewis, además de un coro y una voz de sintetizador), 4 voces asignadas por tracto y una sección de coro sintético.
- **10 preajustes de instrumento:** las 6 voces de piano del lado del servidor, además de un pad de sintetizador, un órgano, una campana y cuerdas.
- **Inspector de notas:** haz clic en cualquier nota para editar la velocidad, la vocal y la suavidad.
- **7 sistemas de afinación:** afinación temperada, afinación justa (mayor/menor), pitagórica, afinación de coma de cuarto, Werckmeister III o desplazamientos de centavos personalizados. Referencia A4 ajustable (392–494 Hz).
- **Auditoría de afinación:** tabla de frecuencias, probador de intervalos con análisis de frecuencia de batido y exportación/importación de afinación.
- **Importación/exportación de partituras:** serializa toda la partitura como JSON y cárgala de nuevo.
- **API orientada a LLM:** `window.__cockpit` expone `exportScore()`, `importScore()`, `addNote()`, `play()`, `stop()`, `panic()`, `setMode()` y `getScore()` para que un LLM pueda componer, organizar y reproducir de forma programática.

## El ciclo de aprendizaje

<p align="center">
  <img src="docs/learning-loop.svg" alt="The learning loop: Read (MIDI + annotations) → Play (six sound engines) → See (piano roll · guitar tab) → Reflect (practice journal), with the journal persisting so the next session picks up where the last left off" width="100%" />
</p>

## La biblioteca de canciones

**De fábrica, obtienes 15 canciones en 3 géneros** (clásica, ragtime y folk): las que el paquete puede redistribuir en formato MIDI. Las otras 94, que completan los 12 géneros, se cargan después de que ejecutes `ai-jam-sessions library fetch --accept-source-terms` una vez (consulta "Qué se incluye y qué debes descargar" a continuación). Hasta entonces, si solicitas una de ellas, se te pedirá que ejecutes ese comando. En total, hay 109 canciones anotadas de 12 géneros, creadas a partir de archivos MIDI reales. Cada género tiene un ejemplo con anotaciones detalladas, que incluye el contexto histórico, el análisis armónico compás por compás, los momentos clave, los objetivos de enseñanza y los consejos de interpretación (incluida la guía vocal). Estos ejemplos sirven como plantillas: la IA estudia uno y luego anota el resto. El ejemplo de folk es **America the Beautiful** (Samuel A. Ward, 1882, dominio público): un himno en Fa mayor arreglado en este repositorio, melodía F4–C5.

**Qué se incluye y qué debes descargar.** Las anotaciones son nuestras y se incluyen con cada canción. Los archivos MIDI se descargaron de sitios MIDI públicos cuando se creó la biblioteca, y una auditoría de la procedencia de cada archivo ([`docs/findings/library-provenance-audit.md`](docs/findings/library-provenance-audit.md)) reveló que solo 14 de esas descargas tienen una licencia que permite la redistribución: los arreglos de Bernd Krueger en piano-midi.de (CC-BY-SA-3.0-DE) y las versiones de dominio público del Proyecto Mutopia. Esos 14 están en el paquete npm. Las otras 94 descargas no lo están: su `.json` se incluye, con un bloque `provenance` que indica la fuente, sus términos y el SHA-256 del archivo, y `ai-jam-sessions library fetch --accept-source-terms` descarga cada uno de ellos del sitio que lo publicó, bajo los términos de ese sitio, rechazando cualquier archivo cuyo hash ya no coincida con lo que se verificó en las anotaciones. Doce archivos que resultaron ser una pieza diferente a la que indicaba su nombre se pusieron en cuarentena, por lo que la biblioteca descargada tiene 108 canciones y no las 120 que se afirmaban en las versiones anteriores. **America the Beautiful** es la 109.ª canción y el decimoquinto archivo MIDI que incluye el paquete: el arreglo se realizó aquí y se dedicó al dominio público. Las versiones anteriores a la 2.6.0 incluían los 120 archivos MIDI; fue un error, y se corrige aquí en lugar de ocultarlo.

| Género | Ejemplo | Tonalidad | Qué enseña |
|-------|----------|-----|-----------------|
| Blues | La emoción se ha desvanecido (B.B. King) | Si menor | Forma de blues menor, llamada y respuesta, tocar ligeramente retrasado |
| Clásica | Für Elise (Beethoven) | La menor | Forma de rondó, diferenciación del tacto, disciplina del pedal |
| Cine | Comptine d'un autre été (Tiersen) | Mi menor | Texturas de arpegios, arquitectura dinámica sin cambios armónicos |
| Folk | America the Beautiful (Ward) | Fa mayor | Armonía himníca tónica-dominante, frases patrióticas, melodía en F4–C5 |
| Jazz | Autumn Leaves (Kosma) | G menor | Progresiones ii-V-I, notas guía, corcheas con swing, acordes sin fundamental |
| Latino | The Girl from Ipanema (Jobim) | Fa mayor | Ritmo de bossa nova, modulación cromática, moderación vocal |
| New-Age | River Flows in You (Yiruma) | A mayor | Reconocimiento I-V-vi-IV, arpegios fluidos, rubato |
| Pop | Imagine (Lennon) | C mayor | Acompañamiento en arpegios, moderación, sinceridad vocal |
| Ragtime | The Entertainer (Joplin) | C mayor | Bajo oom-pah, síncopa, forma multi-estrofa, disciplina de tempo |
| R&B | Superstition (Stevie Wonder) | Mi bemol menor | Funk en semicorcheas, teclado percusivo, notas fantasma |
| Rock | Your Song (Elton John) | Mi bemol mayor | Conducción de voces de balada para piano, inversiones, canto conversacional |
| Soul | Lean on Me (Bill Withers) | C mayor | Melodía diatónica, acompañamiento gospel, llamada y respuesta |

Las canciones progresan desde **crudas** (solo MIDI) → **anotadas** → **listas** (totalmente reproducibles con lenguaje musical). La IA promueve las canciones estudiándolas y escribiendo anotaciones con `annotate_song`.

## Motores de sonido

Seis motores, más un combinador en capas que ejecuta dos de ellos simultáneamente:

| Motor | Tipo | Cómo suena |
|--------|------|---------------------|
| **Oscillator Piano** | Síntesis aditiva | Piano multi-armónico con ruido de martillo, inarmonicidad, brillo con forma de velocidad, polifonía de 48 voces, imagen estéreo. Cero dependencias. |
| **Sample Piano** | Reproducción de muestras | Salamander Grand Piano: el auténtico. **El motor predeterminado cada vez que se instala un paquete** (`samples/AccurateSalamander` o `AI_JAM_SAMPLES_DIR`); el archivo tar de npm permanece libre de muestras, por lo que usted proporciona la descarga de [Salamander](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html). El panel de control del navegador incluye su propio paquete recortado de 8 MB (90 archivos OGG, CC-BY 3.0 Alexander Holm); no requiere configuración en la web. |
| **Vocal (Sample)** | Muestras con cambio de tono | Tonos vocálicos sostenidos con portamento y modo legato. |
| **Vocal Tract** | Modelo físico | Pink Trombone: forma de onda glotal de baja frecuencia a través de una guía de ondas digital de 44 celdas. Cuatro preajustes: soprano, alto, tenor, bajo. |
| **Vocal Synth** | Síntesis aditiva | 15 preajustes de voz Kokoro con modelado de formantes, respiración, vibrato. Determinista (RNG con semilla). |
| **Guitar** | Síntesis aditiva | Cuerda pulsada modelada físicamente: 4 preajustes (dreadnought de acero, clásico de nailon, jazz archtop, de doce cuerdas), 8 afinaciones, 17 parámetros ajustables. |
| **Layered** | Combinador | Envuelve dos motores y envía cada evento MIDI a ambos: piano+sintetizador, voz+sintetizador, etc. |

### Voces de teclado

Seis voces de piano ajustables, cada una ajustable por parámetro (brillo, decaimiento, dureza del martillo, desafinación, amplitud estéreo y más):

| Voz | Característica |
|-------|-----------|
| Concert Grand | Rico, completo, clásico |
| Upright | Cálido, íntimo, folclórico |
| Electric Piano | Sedoso, jazzístico, con la sensación de un Fender Rhodes |
| Honky-Tonk | Desafinada, ragtime, de salón |
| Music Box | Cristalina, etérea |
| Bright Grand | Impactante, contemporánea, pop |

### Voces de guitarra

Cuatro preajustes de voz de guitarra con síntesis de cuerdas modelada físicamente, cada uno con 17 parámetros ajustables (brillo, resonancia del cuerpo, posición de pulsación, amortiguación de la cuerda y más):

| Voz | Característica |
|-------|-----------|
| Steel Dreadnought | Brillante, equilibrada, acústica clásica |
| Nylon Classical | Cálida, suave, redondeada |
| Jazz Archtop | Suave, amaderada, limpia |
| Twelve-String | Resplandeciente, duplicada, similar a un coro |

## El diario de práctica

Después de cada sesión, el servidor captura lo que sucedió: qué canción, qué velocidad, cuántas medidas, cuánto duró. La IA añade sus propias reflexiones: lo que notó, qué patrones reconoció, qué probar a continuación.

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

Un archivo markdown por día, almacenado en `~/.ai-jam-sessions/journal/`. Legible por humanos, solo se añaden datos. En la siguiente sesión, la IA lee su diario y continúa donde lo dejó.

## Conjunto de datos de entrenamiento

**jam-actions-v0**: un conjunto de datos público de trazas de uso de herramientas MCP de múltiples turnos, basadas en MIDI de piano clásico. Creado a partir de la misma biblioteca con la que este servidor enseña, el conjunto de datos enseña a los LLM a realizar un **uso de herramientas fundamentado sobre música simbólica**, no solo generación de texto.

Cada registro empareja una ventana de frase de 4 compases con un objetivo de enseñanza anotado y una *traza objetivo*: una sesión paso a paso en la que un asistente utiliza las herramientas MCP anteriores (`get_events_in_measure`, `get_events_in_hand`, `count_distinct_pitch_classes` y el resto de la superficie del inspector MIDI de 9 herramientas) para leer, analizar y discutir la frase.

| | |
|---|---|
| Versión | **0.6.0 (2026-09-25) — versión de corrección** (ver abajo) |
| Registros | 57 (subconjunto público): 45 para entrenamiento, 12 para prueba (`clair-de-lune`) |
| Composiciones | 4 obras de piano clásico: Bach BWV 846, Mozart K. 545 I, Beethoven "Für Elise", Debussy "Clair de Lune" |
| MIDI de origen | piano-midi.de: arreglos de Bernd Krueger, cada archivo lleva el crédito de derechos de autor de Krueger |
| Licencia | CC-BY-SA-3.0-DE (arreglos) sobre composiciones de dominio público |
| Dónde | [`mcp-tool-shop/jam-actions-v0`](https://huggingface.co/datasets/mcp-tool-shop/jam-actions-v0) on Hugging Face and on Zenodo; DOIs and citation in the [dataset card](datasets/jam-actions-v0-public/README.md) and [`CITATION.cff`](datasets/jam-actions-v0-public/CITATION.cff) |

**La corrección 0.6.0.** Las versiones 0.4.x y 0.5.x contenían 115 registros de 8 obras, todas atribuidas a Bernd Krueger. Esta atribución se verificó con las páginas de compositores de piano-midi.de, no con los archivos. Cuando se realizó una auditoría de la biblioteca de canciones a partir de los bytes MIDI, se descubrió que cuatro de esas canciones —el Nocturno Op. 9 No. 2 y el Preludio Op. 28 No. 4 de Chopin, la "Patética" II de Beethoven y la "Träumerei" de Schumann— se habían creado a partir de archivos obtenidos de midiworld.com y bitmidi.com, sin una licencia de arreglo establecida. Sus 58 registros contenían esos arreglos nota por nota, por lo que la versión 0.6.0 los retira. Los 57 registros restantes son idénticos en bytes a la versión 0.5.0. Por favor, no redistribuya los registros retirados de las versiones anteriores. La información completa se encuentra en [`docs/findings/published-dataset-licence-audit.md`](docs/findings/published-dataset-licence-audit.md).

**La puerta de validación.** El empaquetador ahora vuelve a leer el bloque de procedencia de la biblioteca de cada canción (derivado nuevamente de los bytes MIDI) y rechaza cualquier registro cuya canción no tenga una licencia de arreglo redistribuible, o cuyo hash del archivo fuente difiera del archivo validado. Funciona de forma restrictiva. Una prueba vuelve a ejecutar la misma verificación en cada paquete publicado, por lo que un cambio posterior en la procedencia hace que la compilación se marque como fallida en los conjuntos publicados.

**Historia de la calidad: la puerta de lanzamiento de 7 ejes.** La puerta de lanzamiento del conjunto de datos distingue entre la validación basada en pruebas y la validación que alcanza el máximo nivel. Los ejes 1 a 6 son de bloqueo (umbral absoluto, compuesto de margen, tasa de uso de herramientas, corrección después del uso de herramientas, recuento de interpretaciones erróneas, umbral de estrato); el eje 7 es de enriquecimiento frente a la información no enriquecida. Sus resultados registrados se midieron en la composición de 115 registros de las versiones 0.4.x y 0.5.x y siguen siendo reproducibles a partir de la etiqueta `jam-actions-v0-0.5.0-cut-2026-07-11`; no se han vuelto a medir en la versión 0.6.0.

**Reproducibilidad.** Un nuevo colaborador en cualquier plataforma (Windows nativo, macOS, Linux, WSL) puede verificar el paquete y volver a compilarlo:

```bash
git clone https://github.com/mcp-tool-shop-org/ai-jam-sessions.git
cd ai-jam-sessions && pnpm install
pnpm exec tsx scripts/verify-public-package-checksums.ts                        # every file accounted for
pnpm exec tsx scripts/package-jam-actions-public.ts --today 2026-09-25 --dry-run # evidence gate runs first
pnpm build && pnpm exec tsx scripts/verify-public-package-execution.ts
# → "VERDICT: PASS" — every frozen tool call replays live (needs an audio device)
```

`.gitattributes` fija los finales de línea LF para `*.sha256` y el árbol del conjunto de datos público, de modo que el verificador de sumas de comprobación funcione en todas las plataformas.

**Historia del ajuste fino.** Las afirmaciones del conjunto de datos se probaron con ajustes finos preregistrados, puntuados en comparación con líneas de base selladas. **v0** (solo las 78 trazas de jam) devolvió un resultado negativo honesto ([informe](docs/finetune-arc-eval-report.md)); **v1** mejoró la calidad de la evaluación basada en herramientas en +0,202, pero no cumplió con su objetivo preregistrado por una victoria en pares ([informe](docs/finetune-arc-v1-eval-report.md)); **B-1** volvió a probar los adaptadores congelados v1 en un grupo de 36 registros: 0,678 → 0,890, 29/36 victorias en pares en comparación con el objetivo inicial de 24/34 ([informe](docs/finetune-arc-v2-b1-eval-report.md)). Estas mediciones se mantienen como se registraron. **Los adaptadores en sí se retiran**: sus datos de entrenamiento incluían registros de las cuatro canciones retiradas, por lo que no se pueden ofrecer bajo los términos de este conjunto de datos. Los adaptadores entrenados solo con material con licencia se publican con los conjuntos de datos `jam-actions-v1`.

> Los arreglos MIDI son de Bernd Krueger (piano-midi.de), con licencia CC-BY-SA-3.0-DE. Las anotaciones, trazas y artefactos de evaluación son del equipo de AI Jam Sessions, y se publican bajo la misma licencia para preservar la cadena de intercambio. **Límite de licencia:** la licencia MIT del repositorio cubre el código; todo lo que se encuentra en `datasets/` tiene licencia CC-BY-SA-3.0-DE. El corpus de trabajo en `datasets/jam-actions-v0/` también contiene registros que no se publican: dos obras cuya procedencia nunca se verificó (Satie Gymnopédie No. 1, Debussy Arabesque No. 1) y las cuatro que se retiraron en la versión 0.6.0; consulte [`datasets/jam-actions-v0/PROVENANCE-NOTE.md`](datasets/jam-actions-v0/PROVENANCE-NOTE.md).

### El corpus acústico

**jam-actions-acoustic-v0** — el equivalente de las trazas anteriores, pero sobre **audio** en lugar de
música simbólica. 72 registros, cada uno de los cuales empareja una representación sintética deliberadamente perturbada de una
frase de dominio público con el resultado que realmente devuelven las herramientas de análisis, de modo que se verifica cada etiqueta
en relación con el instrumento y no solo consigo misma.

| | |
|---|---|
| Versión | 1.1.0 (25 de septiembre de 2026) — se retiraron los 36 registros de "Träumerei" de la versión 1.0.x, cuyo archivo fuente no tiene una licencia de arreglo establecida. |
| Registros | 72 — 2 frases (Bach, Für Elise) × 9 tipos de perturbación × 4 notas objetivo |
| Reservado | por **frase** (Für Elise), no por registro, por lo que un gemelo perturbado de la misma melodía no puede filtrarse. |
| Clases | coincidencia, fallo/advertencia de tono, fallo/éxito de sincronización, omisión, extra, vibrato afinado, silencio sin nada que calificar |
| Audio | ninguno distribuido: cada registro contiene una receta determinista y el SHA-256 de la forma de onda que produce |
| Esquema | `jam-actions-acoustic-v0/1.0.0` |

Dos de las nueve clases están ahí porque un modelo ingenuo las responde con confianza y de forma incorrecta: una
nota de vibrato cuyo resultado correcto es *afinada* y el silencio cuyo resultado correcto es *nada que calificar*. Cada umbral del que depende el resultado se copia en el registro, porque ambos cambiaron una vez durante la compilación.

El corpus se puede reproducir a partir de este repositorio. Volver a generarlo produce todos los 79 archivos publicados
y un `checksums.sha256` idéntico en bytes, y una prueba afirma exactamente eso sin escribir
el árbol publicado.

**Una advertencia, medida en lugar de asumida.** Cada registro contiene `wav_sha256`, el hash de
la forma de onda que produce su receta, y el renderizador llama a `Math.pow` y `Math.sin` una vez por muestra.
Ninguno de los dos tiene por qué estar correctamente redondeado, y los resultados de V8 cambiaron entre Node 22 y Node 24:
de los 27 869 argumentos distintos `Math.pow(2, x)` que evaluó el corpus original, 253 devuelven
un valor double diferente. Casi todo eso desaparece con la cuantificación de 16 bits, pero **2 de los 72 registros**
—ambos la perturbación `extra` de Für Elise, cuyo motivo se encuentra en la única nota donde la relación de semitono
en sí misma es diferente— tienen un hash diferente en Node 24. Todos los demás campos de cada registro se reproducen en
cualquier motor, y el repositorio prueba ambas afirmaciones por separado. Si vuelve a renderizar y ve que esos dos
no coinciden, es esto, no una descarga corrupta. Hacer que la forma de onda sea portable a nivel de bits implica reemplazar
las funciones trascendentes, lo que cambia cada hash y, por lo tanto, requiere una nueva versión del esquema.

### Cree el suyo propio

La infraestructura sobre la que se ejecuta el corpus está disponible para sus propios experimentos.
[`experiments/_template/`](experiments/_template/) es un ejemplo práctico que puede copiar: declare una tarea y obtendrá el formato SFT, la puntuación por clase, líneas de base triviales sobre el conjunto de resultados declarado y una verificación de que ninguna unidad de prueba se superponga con la división.

El [contrato](experiments/_template/README.md) es la parte que vale la pena leer. La verdad fundamental se construye en lugar de escribirse a mano, las etiquetas se verifican con lo que miden las herramientas, divide por la unidad que presenta fugas y presenta las líneas de base y el modelo base junto con cualquier resultado. Cada una de estas reglas tiene un costo de aprendizaje.

## Instalar

```bash
npm install -g @mcptoolshop/ai-jam-sessions
```

Requiere **Node.js 22+** (v2.0.0 elevó el estándar con `node-web-audio-api` 2.0). No se necesitan controladores MIDI, puertos virtuales ni software externo.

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

Cada versión también publica `ghcr.io/mcp-tool-shop-org/ai-jam-sessions`, una imagen ligera que ejecuta el servidor MCP en stdio. Lo único que debe saber es que `/data` es la memoria: el registro, el estado del servidor, las canciones del usuario y cualquier MIDI recuperado se almacenan allí, por lo que debe montar un volumen o dejarán de funcionar con el contenedor.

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

La imagen incluye los 15 archivos MIDI redistribuibles; ejecutar `library fetch --accept-source-terms` una vez dentro del contenedor coloca los 94 restantes en el volumen. `docker compose up` hace lo mismo con un volumen con nombre, y `--profile ollama` agrega un contenedor secundario de Ollama. Detalles, la CLI dentro de la imagen y lo que deliberadamente no está incluido: [docs/docker.md](docs/docker.md). Ejecutar los clasificadores ajustados en Ollama, con el costo medido de un modelo base de 4 bits: [docs/ollama-adapters.md](docs/ollama-adapters.md).

## Herramientas MCP

56 herramientas y 4 plantillas de indicaciones en ocho categorías:

### Aprender

| Herramienta | Qué hace |
|------|--------------|
| `list_songs` | Navegar por género, dificultad o palabra clave |
| `song_info` | Análisis musical completo: estructura, momentos clave, objetivos de enseñanza, consejos de estilo |
| `registry_stats` | Estadísticas de toda la biblioteca: número total de canciones, géneros, dificultades |
| `list_measures` | Las notas, la dinámica y las notas de enseñanza de cada compás |
| `teaching_note` | Análisis profundo de un solo compás: digitación, dinámica, contexto |
| `suggest_song` | Recomendación basada en el género, la dificultad y lo que ha tocado |
| `practice_setup` | Velocidad, modo, configuración de voz y comando CLI recomendados para una canción |
| `compare_songs` | Reconocimiento de patrones entre géneros: relaciones clave, similitud de tono/intervalo, formas compartidas, conexiones de enseñanza |
| `annotation_progress` | Seguimiento de la calidad de la anotación en toda la biblioteca: puntuaciones, calificaciones y sugerencias de mejora |
| `server_info` | Versión del servidor, estadísticas de la biblioteca, lista de motores, sesión activa |

### Reproducir

| Herramienta | Qué hace |
|------|--------------|
| `play_song` | Reproducir a través de los altavoces: canciones de la biblioteca o archivos .mid sin procesar. Cinco motores (`piano`, `sample`, `vocal`, `tract`, `guitar`), cualquier velocidad, modo, rango de compases, además de un metrónomo con conteo inicial y una marca `record` que captura la sesión para la puntuación. Los motores `synth` y `layered` solo se pueden usar desde la línea de comandos. |
| `stop_playback` | Detener la reproducción o una representación vocal SoulX en curso |
| `pause_playback` | Pausar o reanudar |
| `set_speed` | Cambiar la velocidad durante la reproducción (0,1×–4,0×) |
| `playback_status` | Instantánea en tiempo real: compás actual, tempo, velocidad, voz del teclado, estado |
| `view_piano_roll` | Renderizar como SVG (color de mano o arco iris cromático de clase de tono) |
| `score_performance` | Puntuar una interpretación MIDI: precisión del tono, sincronización, integridad, con comentarios graduados |
| `mute_hand` | Silenciar o reactivar la mano izquierda/derecha durante la práctica: aislar una mano a la vez |
| `detect_chord` | Nombrar el acorde a partir de un conjunto de notas MIDI que suenan actualmente (por ejemplo, `[60,64,67]` → C) |
| `preview_teaching_cues` | Ver todas las notas de enseñanza y los momentos clave antes de tocar |

### Practicar

| Herramienta | Qué hace |
|------|--------------|
| `practice_loop` | El ejercicio que un profesor real asignaría: repetir los compases 5 a 8 más lentamente, y el tempo aumenta (+5%) solo después de una interpretación *limpia*; cada interpretación se registra, se puntúa y se resume. |
| `practice_status` | Estado del ejercicio: interpretación actual, velocidad y un diagnóstico por compás de la última interpretación |
| `score_last_take` | Puntuar la interpretación más reciente: precisión del tono, sincronización, integridad, resultados por nota |
| `view_scored_piano_roll` | La partitura marcada que utiliza todo profesor: el teclado superpuesto con los resultados por nota en una paleta segura para personas con daltonismo (sólido = correcto, discontinuo = sincronización, ✕ = omitido) |

### Cantar

| Herramienta | Qué hace |
|------|--------------|
| `sing_along` | Texto cantable: nombres de notas, solfeo, contorno o sílabas. Con o sin acompañamiento de piano. |
| `ai_jam_sessions` | Generar una guía de improvisación: progresión de acordes, esquema de melodía y sugerencias de estilo para la reinterpretación |
| `verify_harmony` | La puerta de verificación del ciclo de creación: una rearmonización propuesta se verifica mediante las propias herramientas deterministas de la plataforma: fidelidad de acordes (el motor de acordes debe detectar cada acorde previsto), consonancia de la melodía (tono/tensión/cromaticismo), conducción de la voz del bajo, pertenencia a la tonalidad |
| `auto_reharmonize` | El ciclo de creación en una sola llamada: un modelo local propone una rearmonización, la puerta determinista de `verify_harmony` verifica cada voz, la mejor de n hasta que se obtiene una interpretación verificada |
| `compose_panel` | Ejecutar el panel de composición de conducción de voz en cualquier canción: cuatro sistemas crean acompañamientos, los jueces LLM ciegos de diferentes familias los clasifican, Bradley-Terry los agrega, con una puerta de discriminación que invalida las ejecuciones no interpretables (solo señal direccional, nunca una puntuación de calidad). Se ejecuta durante minutos y transmite notificaciones de progreso mientras trabaja. |

Las herramientas de ejecución prolongada (`compose_panel`, `auto_reharmonize` y `play_song` con el cantante SoulX) se pueden cancelar y mostrar su progreso; cada llamada a Ollama tiene un tiempo de espera (`OLLAMA_TIMEOUT_MS`, predeterminado 120 s), y una representación vocal SoulX tiene un plazo de renderizado completo (`SOULX_RENDER_DEADLINE_MS`, predeterminado 15 min) que también detiene sus procesos secundarios.

**Una canción completa sobre el compás: la ruta vocal.** Cualquier canción puede contener una voz cantada real que se proyecta sobre el piano.
- **El compás.** Un metrónomo (`scripts/build-score-clock.mjs`) deriva el tono, el inicio y la duración de cada sílaba a partir de la estructura de la canción, en la línea de tiempo del intérprete.
- **La prueba de sonido.** Antes de que se reproduzca una canción, la misma voz canta una frase de calibración de dieciséis palabras al tempo de la canción (`scripts/soundcheck.py`). Su huella temporal, por grupo de consonantes y para las notas largas frente a las cortas, indica cuántas tomas necesita la canción y qué palabras son arriesgadas, antes de que se utilice tiempo de la GPU en la canción en sí.
- **El cantante.** Un cantante condicionado por la partitura ([SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer), Apache-2.0) reproduce dieciséis tomas a partir de ese metrónomo, localmente o en una GPU alquilada a través de offrig.
- **La selección.** `scripts/sing_clock.py --by-phrase --warp` elige una toma por frase. Una transcripción de un oyente local y el tono FCPE deciden, y la frase se ajusta temporalmente a la partitura.
- **Las barreras.** **Tiempo:** un detector de energía, verificado por un alineador de canto forzado, coloca cada vocal dentro de 40 ms. **Tono:** FCPE, con pYIN volviendo a leer lo que marca, coloca cada nota dentro de 50 centavos.
- **El oído.** La revisión auditiva (`scripts/review_marks.py`) permite a una persona presionar **M** donde algo suene mal, con una categoría y una nota. El informe rastrea cada marca hasta su toma, su unión y las barreras, y le asigna un peso según el nivel del revisor: el oído de un oyente determina *dónde* suena mal, mientras que identificar *qué* es tiene más peso según la capacitación. Se ejecuta como una página de escucha local y como modo de revisión en la cabina, con sesiones guardadas y un nivel de volumen para cada clip. Ruta, controles y recibos: [manual → Voces](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/), [`docs/vocal-clock.md`](docs/vocal-clock.md); la investigación detrás de las elecciones: [`docs/vocal-singing-study-2026-09.md`](docs/vocal-singing-study-2026-09.md).

### Guitarra

| Herramienta | Qué hace |
|------|--------------|
| `view_guitar_tab` | Renderizar tablaturas de guitarra interactivas como HTML: haga clic para editar, cursor de reproducción, atajos de teclado |
| `list_guitar_voices` | Presets de voz de guitarra disponibles |
| `list_guitar_tunings` | Sistemas de afinación de guitarra disponibles (estándar, Drop-D, Open G, DADGAD, etc.) |
| `tune_guitar` | Ajustar cualquier parámetro de cualquier voz de guitarra. Persiste entre sesiones. |
| `get_guitar_config` | Configuración actual de la voz de guitarra frente a la configuración predeterminada de fábrica |
| `reset_guitar` | Restablecer a la configuración de fábrica una voz de guitarra |

### Construir

| Herramienta | Qué hace |
|------|--------------|
| `add_song` | Agregar una nueva canción como JSON |
| `import_midi` | Importar un archivo .mid con metadatos |
| `annotate_song` | Escribir lenguaje musical para una canción sin procesar y promocionarla a lista para usar |
| `save_practice_note` | Entrada de diario con datos de sesión capturados automáticamente |
| `read_practice_journal` | Cargar entradas recientes para obtener contexto |
| `list_keyboards` | Voces de teclado disponibles |
| `tune_keyboard` | Ajustar cualquier parámetro de cualquier voz de teclado. Persiste entre sesiones. |
| `get_keyboard_config` | Configuración actual frente a la configuración predeterminada de fábrica |
| `reset_keyboard` | Restablecer a la configuración de fábrica una voz de teclado |
| `score_annotation` | Calidad de la anotación de la partitura en 5 dimensiones: integridad, profundidad, especificidad, valor didáctico, vocabulario |
| `validate_song_entry` | Validar un archivo JSON de canción contra el esquema antes de agregarlo |
| `transpose_song` | Transponer una canción hacia arriba o hacia abajo por semitonos: nueva tonalidad, nuevas notas |
| `list_sections` | Ver las secciones estructurales de una canción (Intro, Verso, Coro, etc.) |
| `add_section` | Agregar un marcador de sección a una canción para la navegación estructural |

### Partitura

| Herramienta | Qué hace |
|------|--------------|
| `score_performance` | Calificar una pista MIDI de acompañamiento contra una canción de la biblioteca: tono, tiempo, integridad, con retroalimentación graduada |
| `score_annotation` | Calidad de la anotación de la partitura en 5 dimensiones |

### Escuchar

Medición del audio grabado. Monofónico: siguen una línea a la vez, por lo que un acorde o una mezcla completa producen un galimatías convincente. Cada número proviene del procesamiento de señales, nunca de un modelo que lee una imagen.

| Herramienta | Qué hace |
|------|--------------|
| `analyze_audio` | Medir un archivo WAV: tiempos de inicio, el contorno del tono como nombres de notas con centavos, nivel (BS.1770-4 LUFS, pico dBFS, muestras recortadas), equilibrio espectral por banda y una verificación de integridad (interrupciones, ráfagas de ruido, clics) |
| `transcribe_audio` | Convertir una grabación monofónica en notas, con la desviación de cada nota con respecto al tono de concierto. Las notas que el rastreador no pudo seguir se omiten en lugar de adivinarse |
| `score_audio_take` | Calificar una interpretación contra una canción de la biblioteca **con el oído**, y luego entregar el resultado a `view_scored_piano_roll` |
| `view_spectrogram` | Ver el sonido: un espectrograma de Q constante en un eje de teclado de piano, opcionalmente superpuesto con las notas previstas. Por defecto, está oculto. |
| `check_loop_seam` | Determinar dónde termina el bucle y vuelve a su inicio: paso de forma de onda extrapolada, energía de ráfaga en la unión, cambio de nivel en ella |
| `compare_balance` | Comparar el equilibrio tonal de una renderización con una referencia, banda por banda en dB, con el cambio en el brillo y la inclinación. El volumen se anula |
| `ensemble_now` | Qué está tocando cada instrumento **en este momento**, a mitad de la interpretación. Las notas provienen de lo que se envió, por lo que son exactas en lugar de estimadas |

Cada herramienta de audio lee archivos WAV de hasta 600 s, con un límite de bytes derivado del encabezado WAV y un límite de reserva de 1 GiB cuando el encabezado no se puede leer (`AJS_AUDIO_MAX_DURATION_SEC`, `AJS_AUDIO_MAX_FILE_BYTES`).

### Indicaciones de MCP

Cuatro plantillas de indicaciones para flujos de trabajo de enseñanza estructurados:

| Indicación | Qué hace |
|--------|--------------|
| `annotate_song` | Flujo de trabajo de anotación guiada: estudiar un ejemplo, escribir lenguaje musical para una canción sin procesar |
| `practice_plan` | Crear un plan de práctica estructurado basado en el género, la dificultad y los objetivos |
| `performance_review` | Revisar una sesión completada: qué salió bien, en qué concentrarse a continuación |
| `maker_loop` | Recorrer todo el ciclo de creación: proponer una rearmonización, verificarla con las herramientas deterministas de la plataforma y luego agregar y reproducir el resultado verificado |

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

## Pruebas

Ejecutar las suites de verificación automatizadas, de cobertura y de pruebas desde una copia de la fuente (Node.js 22+ y pnpm 10):

```bash
pnpm install --frozen-lockfile
pnpm test                          # Vitest unit, integration, dataset provenance & property fuzz tests
pnpm test:coverage                 # V8 coverage gate (>=90% statements, >=92% lines, >=93% functions, >=80% branches)
pnpm smoke                         # 48 live end-to-end smoke checks
pnpm verify                        # Full release gate: typecheck + test + build + smoke
pnpm --dir apps/cockpit test       # Browser Cockpit unit & contract tests
npm --prefix site run build        # Astro documentation & landing site build
```

## Estado

Tres himnos de dominio público, Amazing Grace, America the Beautiful y The Battle Hymn of the Republic, se cantan a ritmo sobre arreglos de piano escritos para cada uno, con una puerta de ruido que se ejecuta por defecto.

Cada versión, con lo que cambió y por qué, está en [CHANGELOG.md](CHANGELOG.md).

## Seguridad y privacidad

**Datos afectados:** biblioteca de canciones (JSON + MIDI), directorio de canciones del usuario (`~/.ai-jam-sessions/songs/`), configuraciones de afinación de guitarra, entradas del diario de práctica, dispositivo de salida de audio local.

**Datos que NO se modifican (rutas predeterminadas):** el servidor y la interfaz de línea de comandos de MCP no realizan ninguna llamada de red, no leen ninguna credencial y no modifican ningún archivo del sistema fuera del directorio de canciones del usuario. No se recopilan ni se envían datos de telemetría. El **conjunto de datos/herramientas de evaluación opcionales** que se incluyen en el mismo paquete (`scripts/run-llm-eval.ts`, verificador de procedencia) son la única excepción: cuando lo invoca explícitamente, puede llamar a las API de LLM (lee `ANTHROPIC_API_KEY` de su entorno, pero nunca lo almacena) y obtener URL de procedencia. `scripts/arrange-hymn.ts`, que encarga la adaptación para piano de un himno, llama a OpenRouter con `OPENROUTER_API_KEY` cuando se ejecuta y registra el costo. Nunca se ejecuta como parte del servidor, la interfaz de línea de comandos o la instalación.

**Permisos:** el servidor de MCP utiliza únicamente el transporte stdio (sin HTTP). La interfaz de línea de comandos accede al sistema de archivos local y a los dispositivos de audio. Consulte [SECURITY.md](SECURITY.md) para conocer la política completa.

## Licencia

MIT
