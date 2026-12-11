<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.md">English</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

## Écoutez d’abord : trois hymnes, chantés en rythme

**[Amazing Grace, America the Beautiful et le Battle Hymn of the Republic](https://mcp-tool-shop-org.github.io/ai-jam-sessions/#listen)**,
chaque couplet, chanté par une voix synthétique sur un arrangement de piano écrit pour chaque hymne. La page d’accueil les diffuse avec une partition 3D
qui suit la voix et les paroles, celles-ci s’allumant au fur et à mesure qu’elles sont chantées.

Chaque interprétation a été assemblée à partir de seize prises d’un chanteur dont l’interprétation est conditionnée par la partition :
- une prise par phrase, choisie par un auditeur et un détecteur de hauteur ;
- placée sur la partition par décalage temporel, de sorte que rien à l’intérieur d’une phrase ne soit coupé ;
- vérifiée par deux instruments de mesure du temps et deux détecteurs de hauteur ;
- validée à l’oreille, chaque problème étant marqué dans une évaluation d’écoute qui le relie à sa cause.

Un test sonore avant chaque chanson mesure l’empreinte temporelle de la voix et indique le nombre de prises nécessaires pour la chanson.

Comment cela a été fait : [manuel → Voix](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/).

| | Amazing Grace | America the Beautiful | Battle Hymn |
|---|---|---|---|
| syllabes dans un rayon de 40 ms par rapport à la partition | 107/112 | 217/224 | 285/414 |
| notes dans un rayon de 50 cents | 135/140 | 218/224 | 368/424 |

Les notes pointées rapides du Battle Hymn sont laissées au rythme propre du chanteur, ce qui est la source de la plupart de ses imprécisions rythmiques.

La voix est synthétique : [SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer) (Apache-2.0), avec son propre timbre d’exemple,
n’imitant aucun chanteur réel. Les arrangements de piano ont été écrits pour ce projet par Kimi-K3 et sont dédiés au domaine public (CC0). Les trois hymnes sont dans le domaine public.

## Qu’est-ce que c’est ?

Un piano et une guitare que l’IA apprend à jouer. Pas un synthétiseur, pas une bibliothèque MIDI, mais un instrument d’apprentissage.

Un LLM peut lire et écrire du texte, mais il ne peut pas vivre la musique comme nous. Pas d’oreilles, pas de doigts, pas de mémoire musculaire. AI Jam Sessions comble cette lacune en donnant au modèle des sens qu’il peut réellement utiliser :

- **Lecture** : véritable partition MIDI avec des annotations musicales approfondies. Pas d’approximations manuscrites : analysées, décortiquées et expliquées.
- **Audition** : six moteurs audio (piano oscillateur, piano échantillonné, échantillons vocaux, tractus vocal physique, synthétiseur vocal additif, guitare modélisée physiquement) qui se diffusent via vos haut-parleurs, de sorte que les personnes présentes dans la pièce deviennent les oreilles de l’IA. Et maintenant, le modèle a ses propres oreilles, et ce, deux fois : il peut mesurer un enregistrement a posteriori (voir [Écoute](#écoute)) et il peut observer le groupe **pendant que la musique est encore en cours** (voir [L’ensemble en direct](#lensemble-en-direct)).
- **Vision** : un piano-rouleau qui rend ce qui a été joué sous forme de SVG, que le modèle peut relire et vérifier. Un éditeur interactif de tablatures de guitare. Un cockpit de navigateur avec un clavier visuel, un éditeur de notes à deux modes et un laboratoire d’accordage.
- **Mémoire** : un journal de pratique qui persiste entre les sessions, de sorte que l’apprentissage s’accumule avec le temps.
- **Chant** : synthèse du tractus vocal avec 20 préréglages de voix, allant du soprano d’opéra au chœur électronique. Mode de chant avec solfège, contour et narration des syllabes. Et des chansons entières chantées au rythme du piano : un chanteur dont l’interprétation est conditionnée par la partition, piloté par l’arrangement de la chanson, assemblé phrase par phrase à partir de nombreuses prises et limité en termes de rythme (40 ms) et de hauteur (50 cents) avant que vous ne l’entendiez : voir [Chant](#chanter).

Chacune des 109 chansons est maintenant entièrement annotée : contexte historique, analyse structurelle barre par barre, moments clés, objectifs pédagogiques et conseils d’interprétation, dans les 12 genres. Une version antérieure de ce fichier README indiquait que les chansons brutes « attendaient que l’IA absorbe les schémas, joue la musique et écrive ses propres annotations ». C’est exactement ce qui s’est passé : les annotations ont été écrites par l’IA sur la base d’une analyse déterministe par chanson (accords, structure de répétition, limites de section, tonalités vérifiées par le contenu), limitées par une grille de qualité et vérifiées de manière contradictoire, affirmation par affirmation : les numéros de mesure, les fenêtres d’accords et les décomptes structurels sont tous vérifiés par rapport au MIDI réel avant que quoi que ce soit ne soit publié.

À partir de ce même travail, nous publions également **[jam-actions-v0](#ensemble-dentraînement)** : un ensemble de données public de 57 traces d’utilisation d’outils MCP en plusieurs étapes sur du piano classique réel. Il enseigne aux LLM à effectuer une *utilisation d’outils ancrée sur de la musique symbolique*, et pas seulement de la génération de texte, et est livré avec une grille de publication à 7 axes qui distingue « la transmission de preuves » de « la validation parce que la tâche est triviale ». Voir [Ensemble de données d’entraînement](#ensemble-dentraînement) ci-dessous pour toute l’histoire.

## Écoute

Pendant longtemps, ce serveur pouvait produire du son, mais jamais l’examiner. Le modèle jouait, un humain
écoutait, et le modèle acceptait son avis. Cette lacune est maintenant comblée.

Présentez-lui un fichier WAV et il mesure ce qu’il contient. Pas en regardant une image et en devinant, mais
en faisant passer le signal à travers le même type d’outils qu’il utilise déjà sur la partition :

- **`analyze_audio`** — débuts, contour de la hauteur et niveau. La hauteur est restituée sous forme de noms de notes avec des
déviations en centièmes de ton, jamais sous forme de fréquences brutes. Le niveau correspond aux valeurs réelles : BS.1770-4
volume intégré en LUFS, le pic d’échantillon en dBFS, et un nombre d’échantillons écrêtés, ainsi qu’une
vérification d’intégrité qui signale les coupures et les pics de bruit — la moitié des défauts de rendu liés aux clics et aux artefacts.
Une section « Balance » indique où se situe l’énergie, des basses fréquences aux hautes fréquences : la part de chaque bande par rapport
au bruit rose, la brillance et l’inclinaison.
- **`transcribe_audio`** — l’enregistrement sous forme de notes : hauteur, début, durée et la distance de chaque note
par rapport à la hauteur de référence.
- **`score_audio_take`** — évaluer une performance par rapport à une chanson de la bibliothèque **à l’oreille**. Il
transcrit l’enregistrement, le compare à la partition et indique quelles notes ont été jouées, lesquelles ont
dévié et lesquelles ont été manquées. Ensuite, `view_scored_piano_roll` affiche le résultat sur la partition,
exactement comme il le fait pour un enregistrement MIDI. C’est ainsi que vous évaluez un instrument réel, un enregistrement vocal ou tout autre élément pour lequel il n’y a pas d’enregistrement MIDI.
- **`view_spectrogram`** — visualiser le son. Un spectrogramme à Q constant avec un clavier de piano sur le
bord gauche, de sorte que la hauteur soit lisible en un coup d’œil, et que les notes prévues de la chanson soient affichées dessus, sur demande.
- **`check_loop_seam`** — évaluer un rendu en boucle au moment où il se répète : l’étape de la forme d’onde après
l’extrapolation de la pente de la fin, l’énergie en forme d’impulsion au niveau de la jonction et le changement de niveau sur
la ligne de séparation. Une boucle parfaitement en phase est propre, même lorsque l’échantillon limite brut change.
- **`compare_balance`** — le timbre d’un rendu par rapport à une référence dont on sait qu’elle est correcte,
bande par bande en dB. Un indice qui doit se situer comme ses homologues, un nouveau rendu qui doit correspondre à
l’enregistrement qu’il remplace. Le volume est annulé, de sorte que seul le timbre est comparé.

**Ce que cela ne vous dira pas.** L’image sert à déterminer *où* se trouve le problème ; chaque nombre
provient du traitement du signal, jamais d’un modèle qui lit une image. Le transcripteur suit une
ligne à la fois, de sorte qu’un accord ou un mixage complet produira quelque chose de convaincant, mais incorrect, et il l’indique. La détection des débuts atteint environ F1 0,88, ce qui représente l’état de l’art. Ainsi, une note « manquée » peut être une note que le
transcripteur n’a pas pu entendre, plutôt qu’une note que vous n’avez pas jouée. Les outils intègrent cette réserve dans leurs propres résultats, plutôt que de la dissimuler ici.

L’ensemble de la surface est indépendant : la transformation, le suivi de la hauteur, le détecteur de débuts, le
décodeur WAV et l’encodeur PNG sont tous présents dans ce dépôt, et ils produisent des nombres identiques dans Node
et dans le navigateur.

## L’ensemble en direct

L’écoute évalue un enregistrement une fois qu’il est terminé. Il s’agit de l’autre moitié : demander ce que chaque
instrument fait **en ce moment**, pendant l’exécution.

```
ensemble_now()
```

Il répond en indiquant les notes maintenues de chaque instrument, la durée pendant laquelle chacune a été maintenue et l’accord combiné
dans l’ensemble. Pendant un duo, les deux voix sont signalées séparément, de sorte que vous pouvez voir le piano maintenir un accord de trois notes tandis que le synthétiseur porte la mélodie.

### Deux canaux, et le moins cher est le plus précis

C’est la partie qu’il convient de comprendre, car elle détermine quel nombre il faut prendre en compte.

**Intention : ce que chaque moteur a été invité à jouer.** Lorsque le modèle est celui qui joue, il ne s’agit pas d’une estimation. Un accord de piano n’est pas quelque chose à transcrire ; il s’agit de trois notes qui ont été envoyées. Les
notes sont exactes, libres et immédiates.

**Acoustique : ce qui est réellement sorti.** Chaque moteur peut diriger sa sortie vers un bus d’analyse privé,
de sorte que chaque instrument est mesuré à la source, sans séparation ni ambiguïté. Ce canal est une
**vérification, pas une découverte** : c’est ainsi que vous apprenez qu’une voix s’est éloignée de la synchronisation, qu’un enregistrement a été écrêté ou qu’un moteur s’est arrêté alors qu’il continuait à recevoir des notes.

Lorsque les deux sont en désaccord, il s’agit d’un fait concernant le rendu, et non d’une correction des notes.

### Ce que cela coûte

L’observation d’un instrument coûte environ **9 microsecondes par rappel audio**, par rapport à un bloc de 42,67 ms, ce qui représente environ 0,02 % du budget audio, mesuré avec zéro échantillon perdu. Un instrument sans observateur attaché ne coûte rien.

### Ce que cela ne vous dira pas

Le canal acoustique est en retard, et indique de combien : environ 23 ms pour la hauteur et 70 ms pour un début confirmé, car un début ne peut être confirmé que lorsque l’audio qui le suit est arrivé. Les débuts proches de cette limite sont conservés plutôt que signalés puis annulés.

Le suivi acoustique suit une ligne à la fois, de sorte qu’il ne nommera pas les notes d’un accord, et il ne prétend pas le faire. Un accord qu’il ne peut pas résoudre est sa limite connue, plutôt qu’une découverte, et l’ensemble reste silencieux à ce sujet au lieu de crier au loup à chaque accord joué par le piano.

## Le piano-rouleau

Le piano-rouleau est la façon dont l’IA perçoit la musique. Il rend n’importe quelle chanson sous forme de SVG : bleu pour la main droite, corail pour la main gauche, avec des grilles de temps, des dynamiques et des limites de mesures :

<p align="center">
  <img src="docs/fur-elise-m1-8.svg" alt="Piano roll of Fur Elise measures 1-8, showing right hand (blue) and left hand (coral) notes" width="100%" />
</p>

<p align="center"><em>Für Elise, measures 1–8 — the E5-D#5 trill in blue, bass accompaniment in coral</em></p>

Deux modes de couleur : **main** (bleu/corail) ou **classe de hauteur** (arc-en-ciel chromatique : chaque do est rouge, chaque fa# est cyan). Le format SVG signifie que le modèle peut à la fois voir l’image et lire le balisage pour vérifier la hauteur, le rythme et l’indépendance des mains.

## Le cockpit

Un studio de composition basé sur le navigateur qui se trouve dans ce dépôt à [`apps/cockpit`](apps/cockpit) et qui fonctionne en direct à **[mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit](https://mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit/)**. Pas de plugins, pas de logiciel de production musicale, pas d’installation ; tout reste dans votre navigateur (votre travail est automatiquement enregistré localement). Préférez-vous le modifier ?

```bash
cd apps/cockpit && npm install && npm run dev   # Vite dev server, opens in your browser
```

- **Un piano de concert échantillonné par défaut** — le module principal inclut un ensemble Salamander Grand réduit (90 fichiers OGG, 8 Mo) qui se charge lors de la première interaction et utilise la même chaîne de traitement que les voix du synthétiseur ; avant le chargement (ou hors ligne), les pianos à oscillateurs accordés couvrent de manière transparente. Échantillons de [Alexander Holm](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html), CC-BY 3.0.
- **Mode panneau — la salle d'écoute** — tests comparatifs aveugles par paires des sonorités du moteur de composition sur de véritables mélodies de la bibliothèque : extraits de volume égal rendus hors ligne via le chemin de la voix réelle, essais aléatoires avec des tests de seuil cachés, classements Bradley-Terry avec intervalles de confiance bootstrap, et résultats honnêtes (PROVISOIRES jusqu'à ce que chaque paire atteigne son budget de votes ; NON INTERPRÉTABLES lorsque le seuil de discrimination n'est pas atteint). Un deuxième sous-mode exécute le même classement avec des juges LLM locaux, ainsi qu'un historique pour les deux types d'exécution et une vue de comparaison (Kendall τ + correspondance du classement du moteur) qui demande si les pistes de substitution bon marché reflètent la vérité humaine.
- **Transport précis au rythme** — les notes sont synchronisées avec le temps musical, de sorte que le contrôle du BPM ajuste réellement le tempo de lecture ; une règle de temps avec clic pour effectuer des recherches et une fonction de glisser-déposer pour définir les **régions de boucle** ; défilement automatique qui suit la tête de lecture.
- **Enregistrement avec activation** — jouez les touches du clavier QWERTY, le clavier à l'écran ou un appareil Web MIDI, et cela s'enregistre dans la partition : 1 mesure de compte à rebours, surimpression de style looper sur les cycles de boucle (ou mode de remplacement), préservation du timing brut de l'exécution sous une vue quantifiée, chaque passage est une unité unique qui peut être annulée.
- **Annulation/rétablissement complet** — chaque modification, y compris Effacer et Importer, est réversible (Ctrl+Z), les gestes de glisser-déposer se combinant de la même manière que dans les éditeurs classiques.
- **Sélection multiple + presse-papiers** — sélection par rectangle sous un outil de sélection/dessin, clics avec modificateurs standard de la plateforme, copier/couper/coller à la tête de lecture, Dupliquer.
- **Tactile + accessibilité** — événements de pointeur avec capture sur chaque surface, tapoter pour redéfinir la position comme alternative au glissement, édition des notes au clavier, superposition de partitions sans danger pour les daltoniens.
- **Piano roll à double mode** — basculez entre le mode Instrument (couleurs des classes de hauteur chromatiques) et le mode Vocal (notes colorées en fonction de la forme des voyelles : /a/ /e/ /i/ /o/ /u/).
- **Clavier visuel** — deux octaves à partir de C4, mappé à votre clavier QWERTY. Cliquez ou tapez.
- **20 préréglages de voix** — 15 voix mappées Kokoro (Aoede, Heart, Jessica, Sky, Eric, Fenrir, Liam, Onyx, Alice, Emma, Isabella, George, Lewis, plus chœur et voix de synthé), 4 voix mappées de tractus et une section de chœur synthétique.
- **10 préréglages d'instruments** — les 6 voix de piano côté serveur plus synthé-pad, orgue, cloche et cordes.
- **Inspecteur de notes** — cliquez sur n'importe quelle note pour modifier la vélocité, la voyelle et la sonorité.
- **7 systèmes d'accordage** — tempérament égal, intonation juste (majeur/mineur), pythagoricien, tempérament à quart de comma, Werckmeister III, ou décalages personnalisés en cents. Référence A4 réglable (392–494 Hz).
- **Audit d'accordage** — tableau de fréquences, testeur d'intervalles avec analyse de la fréquence de battement et exportation/importation de l'accordage.
- **Importation/exportation de partitions** — sérialisez l'ensemble de la partition au format JSON et chargez-la à nouveau.
- **API orientée LLM** — `window.__cockpit` expose `exportScore()`, `importScore()`, `addNote()`, `play()`, `stop()`, `panic()`, `setMode()` et `getScore()` afin qu'un LLM puisse composer, arranger et lire de manière programmatique.

## La boucle d'apprentissage

<p align="center">
  <img src="docs/learning-loop.svg" alt="The learning loop: Read (MIDI + annotations) → Play (six sound engines) → See (piano roll · guitar tab) → Reflect (practice journal), with the journal persisting so the next session picks up where the last left off" width="100%" />
</p>

## La bibliothèque de chansons

**Dès le départ, vous obtenez 15 chansons dans 3 genres** (classique, ragtime et folk) : celles dont le MIDI peut être redistribué. Les 94 autres, qui complètent les 12 genres, se chargent après avoir exécuté `ai-jam-sessions library fetch --accept-source-terms` une fois (voir « Ce qui est inclus et ce que vous devez télécharger » ci-dessous). Jusqu'alors, demander l'une d'entre elles vous invite à exécuter cette commande. Au total, il existe 109 chansons annotées dans 12 genres, créées à partir de fichiers MIDI réels. Chaque genre possède un exemple annoté en profondeur, avec un contexte historique, une analyse harmonique par mesure, des moments clés, des objectifs pédagogiques et des conseils de performance (y compris des indications vocales). Ces exemples servent de modèles : l'IA en étudie un, puis annote les autres. L'exemple folk est **America the Beautiful** (Samuel A. Ward, 1882, domaine public) : un hymne en Fa majeur arrangé dans ce référentiel, mélodie F4–C5.

**Ce qui est inclus et ce que vous devez télécharger.** Les annotations sont les nôtres et sont incluses avec chaque chanson. Les fichiers MIDI ont été téléchargés à partir de sites MIDI publics lors de la création de la bibliothèque, et un audit de la provenance par fichier ([`docs/findings/library-provenance-audit.md`](docs/findings/library-provenance-audit.md)) a révélé que seuls 14 de ces téléchargements comportent une licence qui autorise la redistribution : les arrangements de Bernd Krueger sur piano-midi.de (CC-BY-SA-3.0-DE) et les versions du domaine public du projet Mutopia. Ces 14 fichiers sont inclus dans le package npm. Les 94 autres téléchargements ne le sont pas : leur `.json` est inclus, avec un bloc `provenance` indiquant la source, ses conditions et le SHA-256 du fichier, et `ai-jam-sessions library fetch --accept-source-terms` télécharge chacun d'entre eux à partir du site qui l'a publié, selon les conditions de ce site, en refusant tout fichier dont le hachage ne correspond plus à ce par rapport auquel les annotations ont été vérifiées. Douze fichiers qui se sont avérés être une œuvre différente de leur nom ont été mis en quarantaine, ce qui explique pourquoi cette bibliothèque téléchargée contient 108 chansons et non les 120 versions antérieures. **America the Beautiful** est la 109e chanson et le quinzième fichier MIDI inclus dans le package : l'arrangement a été réalisé ici et dédié au domaine public. Les versions antérieures à 2.6.0 contenaient les 120 fichiers MIDI ; c'était une erreur, et elle est corrigée ici plutôt que masquée.

| Genre | Exemple | Tonalité | Ce que cela enseigne |
|-------|----------|-----|-----------------|
| Blues | Le frisson s’est envolé (B.B. King) | Si mineur | Forme de blues mineur, appel et réponse, jouer en décalage |
| Classique | Für Elise (Beethoven) | La mineur | Forme de rondo, différenciation du toucher, discipline du pédalage |
| Film | Comptine d'un autre été (Tiersen) | Mi mineur | Textures arpégées, architecture dynamique sans changement harmonique |
| Folk | America the Beautiful (Ward) | Fa majeur | Harmonie d'hymne tonique-dominante, phrasé patriotique, mélodie en F4–C5 |
| Jazz | Les Feuilles d'automne (Kosma) | La mineur | Progressions ii-V-I, notes directrices, croches en swing, accords sans fondamentale |
| Musique latine | La Fille d'Ipanema (Jobim) | Fa majeur | Rythme de bossa nova, modulation chromatique, retenue vocale |
| New Age | River Flows in You (Yiruma) | La majeur | Reconnaissance I-V-vi-IV, arpèges fluides, rubato |
| Pop | Imagine (Lennon) | Do majeur | Accompagnement en arpèges, retenue, sincérité vocale |
| Ragtime | The Entertainer (Joplin) | Do majeur | Basse « oom-pah », syncopes, forme à plusieurs sections, discipline du tempo |
| R&B | Superstition (Stevie Wonder) | Mib mineur | Funk en doubles croches, clavier percussif, notes fantômes |
| Rock | Your Song (Elton John) | Mib majeur | Mélodie de ballade au piano, renversements, chant conversationnel |
| Soul | Lean on Me (Bill Withers) | Do majeur | Mélodie diatonique, accompagnement gospel, appel et réponse |

Les morceaux évoluent de **brut** (MIDI uniquement) à **annoté** à **prêt** (totalement jouable avec un langage musical). L’IA promeut les morceaux en les étudiant et en rédigeant des annotations avec `annotate_song`.

## Moteurs sonores

Six moteurs, plus un combinateur en couches qui exécute simultanément deux d’entre eux :

| Moteur | Type | Son |
|--------|------|---------------------|
| **Oscillator Piano** | Synthèse additive | Piano multi-harmonique avec bruit de marteau, inharmonicité, brillance modulée par la vélocité, polyphonie à 48 voix, image stéréo. Aucune dépendance. |
| **Sample Piano** | Lecture d’échantillons | Salamander Grand Piano — le vrai son. **Le moteur par défaut chaque fois qu’un pack est installé** (`samples/AccurateSalamander` ou `AI_JAM_SAMPLES_DIR`) ; le fichier tar npm reste sans échantillon, vous fournissez donc le téléchargement [Salamander](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html). Le cockpit du navigateur est livré avec son propre pack réduit de 8 Mo (90 OGG, CC-BY 3.0 Alexander Holm) — aucune configuration sur le web. |
| **Vocal (Sample)** | Échantillons avec transposition de hauteur | Tons de voyelles soutenus avec portamento et mode legato. |
| **Vocal Tract** | Modèle physique | Pink Trombone — onde glottale LF à travers un guide d’ondes numérique à 44 cellules. Quatre préréglages : soprano, alto, ténor, basse. |
| **Vocal Synth** | Synthèse additive | 15 préréglages de voix Kokoro avec mise en forme de formants, souffle, vibrato. Déterministe (générateur de nombres aléatoires avec amorçage). |
| **Guitar** | Synthèse additive | Corde pincée modélisée physiquement — 4 préréglages (dreadnought en acier, classique en nylon, jazz archtop, douze cordes), 8 accordages, 17 paramètres réglables. |
| **Layered** | Combinateur | Enveloppe deux moteurs et transmet chaque événement MIDI aux deux — piano+synthé, voix+synthé, etc. |

### Voix de clavier

Six voix de piano réglables, chacune ajustable par paramètre (brillance, durée, dureté du marteau, désaccord, largeur stéréo, etc.) :

| Voix | Caractère |
|-------|-----------|
| Concert Grand | Riche, ample, classique |
| Upright | Chaud, intime, folk |
| Electric Piano | Soie, jazz, son Fender Rhodes |
| Honky-Tonk | Désaccordé, ragtime, saloon |
| Music Box | Cristallin, éthéré |
| Bright Grand | Perçant, contemporain, pop |

### Voix de guitare

Quatre préréglages de voix de guitare avec synthèse de cordes modélisée physiquement, chacun avec 17 paramètres réglables (brillance, résonance du corps, position de pincement, amortissement des cordes, etc.) :

| Voix | Caractère |
|-------|-----------|
| Steel Dreadnought | Brillant, équilibré, acoustique classique |
| Nylon Classical | Chaud, doux, arrondi |
| Jazz Archtop | Doux, boisé, clair |
| Twelve-String | Scintillant, doublé, effet chœur |

## Le journal de pratique

Après chaque session, le serveur enregistre ce qui s’est passé — quel morceau, quelle vitesse, combien de mesures, combien de temps. L’IA ajoute ses propres réflexions : ce qu’elle a remarqué, quels schémas elle a reconnus, ce qu’il faut essayer ensuite.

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

Un fichier Markdown par jour, stocké dans `~/.ai-jam-sessions/journal/`. Lisible par l’homme, ajout uniquement. Lors de la session suivante, l’IA lit son journal et reprend là où elle s’était arrêtée.

## Ensemble d’entraînement

**jam-actions-v0** — un ensemble de données public de traces d’utilisation d’outils MCP sur plusieurs tours, basé sur des fichiers MIDI de piano classique. Construit à partir de la même bibliothèque que ce serveur utilise pour l’enseignement, l’ensemble de données enseigne aux LLM comment effectuer une **utilisation d’outils basée sur des données sur de la musique symbolique** — et pas seulement de la génération de texte.

Chaque enregistrement associe une fenêtre de phrase de 4 mesures à une cible d’enseignement annotée et à une *trace cible* — une session étape par étape dans laquelle un assistant utilise les outils MCP ci-dessus (`get_events_in_measure`, `get_events_in_hand`, `count_distinct_pitch_classes` et le reste de la surface d’inspection MIDI à 9 outils) pour lire, analyser et discuter de la phrase.

| | |
|---|---|
| Version | **0.6.0 (2026-09-25) — version de correction** (voir ci-dessous) |
| Enregistrements | 57 (sous-ensemble public) : entraînement 45, test hors ensemble 12 (`clair-de-lune`) |
| Compositions | 4 œuvres de piano classique : Bach BWV 846, Mozart K. 545 I, Beethoven « Für Elise », Debussy « Clair de Lune » |
| Source MIDI | piano-midi.de — arrangements de Bernd Krueger, chaque fichier portant le crédit de droit d’auteur de Krueger |
| Licence | CC-BY-SA-3.0-DE (arrangements) sur des compositions du domaine public |
| Où | [`mcp-tool-shop/jam-actions-v0`](https://huggingface.co/datasets/mcp-tool-shop/jam-actions-v0) on Hugging Face and on Zenodo; DOIs and citation in the [dataset card](datasets/jam-actions-v0-public/README.md) and [`CITATION.cff`](datasets/jam-actions-v0-public/CITATION.cff) |

**La correction 0.6.0.** Les versions 0.4.x et 0.5.x contenaient 115 enregistrements répartis sur 8 œuvres, toutes attribuées à Bernd Krueger. Cette attribution a été vérifiée par rapport aux pages des compositeurs sur piano-midi.de, et non par rapport aux fichiers. Lorsque la bibliothèque de chansons a été auditée à partir des octets MIDI, il s'est avéré que quatre de ces chansons — le Nocturne op. 9 n° 2 et le Prélude op. 28 n° 4 de Chopin, la « Pathétique » II de Beethoven et le « Träumerei » de Schumann — avaient été créées à partir de fichiers obtenus sur midiworld.com et bitmidi.com, sans licence d'arrangement établie. Leurs 58 enregistrements reproduisaient ces arrangements note pour note, de sorte que la version 0.6.0 les retire. Les 57 enregistrements restants sont identiques à ceux de la version 0.5.0. Veuillez ne pas redistribuer les enregistrements retirés des versions précédentes. Le compte rendu complet se trouve dans [`docs/findings/published-dataset-licence-audit.md`](docs/findings/published-dataset-licence-audit.md).

**Le contrôle de la preuve.** Le créateur de paquets relit maintenant le bloc de provenance de la bibliothèque de chaque chanson — dérivé à nouveau des octets MIDI — et refuse tout enregistrement dont la chanson ne dispose pas d'une licence d'arrangement redistribuable, ou dont le hachage du fichier source diffère du fichier dont la preuve est fournie. Il fonctionne en mode sécurisé. Un test exécute à nouveau la même vérification sur chaque paquet publié, de sorte qu'un changement de provenance ultérieur fait passer la construction en rouge sur les ensembles publiés eux-mêmes.

**Historique de la qualité — le seuil de publication à 7 axes.** Le seuil de publication de l'ensemble de données distingue les résultats positifs basés sur des preuves des résultats saturés. Les axes 1 à 6 sont des critères bloquants (seuil absolu, marge composée, taux d'utilisation d'outils, correction après utilisation d'un outil, nombre d'interprétations erronées, seuil de la couche) ; l'axe 7 est une comparaison entre les données enrichies et les données non enrichies. Les résultats enregistrés ont été mesurés sur les 115 enregistrements des versions 0.4.x et 0.5.x et restent reproductibles à partir de la balise `jam-actions-v0-0.5.0-cut-2026-07-11` ; ils n'ont pas été remesurés sur la version 0.6.0.

**Reproductibilité.** Un nouveau contributeur sur n'importe quelle plateforme (Windows natif, macOS, Linux, WSL) peut vérifier le paquet et le reconstruire :

```bash
git clone https://github.com/mcp-tool-shop-org/ai-jam-sessions.git
cd ai-jam-sessions && pnpm install
pnpm exec tsx scripts/verify-public-package-checksums.ts                        # every file accounted for
pnpm exec tsx scripts/package-jam-actions-public.ts --today 2026-09-25 --dry-run # evidence gate runs first
pnpm build && pnpm exec tsx scripts/verify-public-package-execution.ts
# → "VERDICT: PASS" — every frozen tool call replays live (needs an audio device)
```

`.gitattributes` fixe les fins de ligne LF pour `*.sha256` et l'arborescence du jeu de données public afin que le vérificateur de sommes de contrôle fonctionne sur toutes les plateformes.

**Historique du réglage fin.** Les affirmations de l'ensemble de données ont été testées avec des réglages fins préenregistrés, évalués par rapport à des bases de référence scellées. **v0** (les 78 pistes d'analyse seules) a donné un résultat négatif honnête ([rapport](docs/finetune-arc-eval-report.md)) ; **v1** a amélioré l'assurance qualité basée sur les outils de +0,202, mais n'a pas atteint la barre préenregistrée d'une seule victoire appariée ([rapport](docs/finetune-arc-v1-eval-report.md)) ; **B-1** a retesté les adaptateurs gelés v1 sur un groupe de 36 enregistrements : 0,678 → 0,890, 29/36 victoires appariées par rapport à la barre de 24/34 définie à l'avance ([rapport](docs/finetune-arc-v2-b1-eval-report.md)). Ces mesures sont enregistrées telles quelles. **Les adaptateurs eux-mêmes sont retirés** : leurs données d'entraînement comprenaient des enregistrements provenant des quatre chansons retirées, de sorte qu'ils ne peuvent pas être proposés dans le cadre des conditions de cet ensemble de données. Les adaptateurs entraînés uniquement sur du matériel dont la licence est claire sont publiés avec les ensembles de données `jam-actions-v1`.

> Les arrangements MIDI sont de Bernd Krueger (piano-midi.de), sous licence CC-BY-SA-3.0-DE. Les annotations, les pistes et les artefacts d'évaluation sont de l'équipe AI Jam Sessions, publiés sous la même licence afin de préserver la chaîne de partage de bout en bout. **Limite de la licence** : la licence MIT du dépôt couvre le code ; tout ce qui se trouve sous `datasets/` est soumis à la licence CC-BY-SA-3.0-DE. Le corpus de travail à l'adresse `datasets/jam-actions-v0/` contient également des enregistrements qui ne sont pas publiés : deux œuvres dont la provenance n'a jamais été vérifiée (Satie Gymnopédie n° 1, Debussy Arabesque n° 1) et les quatre œuvres retirées dans la version 0.6.0 — voir [`datasets/jam-actions-v0/PROVENANCE-NOTE.md`](datasets/jam-actions-v0/PROVENANCE-NOTE.md).

### Le corpus acoustique

**jam-actions-acoustic-v0** — le complément des pistes ci-dessus, portant sur l'**audio** plutôt que sur la musique symbolique. 72 enregistrements, chacun associant un rendu synthétique délibérément perturbé d'une phrase du domaine public au résultat que les outils d'analyse renvoient réellement, de sorte que chaque étiquette est vérifiée par rapport à l'instrument et non seulement par rapport à lui-même.

| | |
|---|---|
| Version | 1.1.0 (25/09/2026) — a retiré les 36 enregistrements de « Träumerei » de la version 1.0.x, dont le fichier source ne dispose pas d'une licence d'arrangement établie. |
| Enregistrements | 72 — 2 phrases (Bach, Für Elise) × 9 types de perturbations × 4 notes cibles |
| Enregistrements mis de côté | par **phrase** (Für Elise), et non par enregistrement, de sorte qu'un jumeau perturbé de la même mélodie ne puisse pas entraîner une fuite d'informations. |
| Classes | correspondance, échec/avertissement de hauteur, échec/réussite du timing, manquant, supplémentaire, vibrato accordé, silence sans éléments à évaluer |
| Audio | aucun élément distribué — chaque enregistrement contient une recette déterministe et le SHA-256 de la forme d'onde qu'il produit |
| Schéma | `jam-actions-acoustic-v0/1.0.0` |

Deux des neuf classes sont présentes parce qu'un modèle naïf y répond avec confiance et de manière incorrecte : une note de vibrato dont le résultat correct est « accordé », et un silence dont le résultat correct est « rien à évaluer ». Tous les seuils dont dépend le résultat sont copiés dans l'enregistrement, car ils ont tous deux été modifiés une fois pendant la construction.

Le corpus est reproductible à partir de ce dépôt. Sa régénération produit tous les 79 fichiers publiés et un `checksums.sha256` identique, et un test l'affirme sans écrire l'arborescence publiée.

**Une réserve à prendre en compte, basée sur des mesures plutôt que sur des suppositions.** Chaque enregistrement contient `wav_sha256`, le hachage de la forme d’onde produite par sa recette, et le moteur d’affichage appelle `Math.pow` et `Math.sin` une fois par échantillon. Il n’est pas nécessaire que ces valeurs soient correctement arrondies, et les résultats de V8 ont changé entre le nœud 22 et le nœud 24 : sur les 27 869 arguments `Math.pow(2, x)` distincts que le corpus original a évalués, 253 renvoient une valeur double différente. Presque tous ces écarts disparaissent lors de la quantification sur 16 bits, mais **2 des 72 enregistrements** — les deux perturbations `extra` de Für Elise, dont le motif se trouve sur la note où le rapport du demi-ton est différent — ont des hachages différents sur le nœud 24. Tous les autres champs de chaque enregistrement sont reproduits sur n’importe quel moteur, et le dépôt teste les deux affirmations séparément. Si vous effectuez un nouveau rendu et que vous constatez ces deux différences, il s’agit de cela, et non d’un téléchargement corrompu. Rendre la forme d’onde portable signifie remplacer les fonctions transcendantes, ce qui modifie tous les hachages et nécessite donc une nouvelle version du schéma.

### Créez votre propre corpus

L’infrastructure sur laquelle fonctionne le corpus est disponible pour vos propres expériences.
[`experiments/_template/`](experiments/_template/) est un exemple fonctionnel que vous pouvez copier : déclarez une tâche, et vous obtiendrez un formatage SFT, une évaluation par classe, des références simples par rapport à l’ensemble de verdicts que vous avez déclaré, et une vérification pour vous assurer qu’aucune unité de test n’est divisée.

Le [contrat](experiments/_template/README.md) est la partie qui vaut la peine d’être lue. La vérité terrain est construite plutôt qu’écrite à la main, les étiquettes sont vérifiées par rapport à ce que les outils mesurent, vous effectuez la division en fonction de l’unité qui présente des fuites, et vous communiquez les références et le modèle de base à côté de chaque résultat.
Chacune de ces règles a un coût en termes d’apprentissage.

## Installation

```bash
npm install -g @mcptoolshop/ai-jam-sessions
```

Nécessite **Node.js 22+** (v2.0.0 a augmenté le niveau minimum avec `node-web-audio-api` 2.0). Pas de pilotes MIDI, pas de ports virtuels, pas de logiciels externes.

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

Chaque version publie également `ghcr.io/mcp-tool-shop-org/ai-jam-sessions`, une image légère qui exécute le serveur MCP sur stdio. La chose importante à savoir est que `/data` est la mémoire : le journal, l’état du serveur, les chansons de l’utilisateur et tout MIDI récupéré y sont stockés, alors montez un volume, sinon ils seront supprimés avec le conteneur.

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

L’image inclut les 15 fichiers MIDI redistribuables ; l’exécution de `library fetch --accept-source-terms` une fois à l’intérieur du conteneur place les 94 autres dans le volume. `docker compose up` fait de même avec un volume nommé, et `--profile ollama` ajoute un conteneur secondaire Ollama. Détails, l’interface de ligne de commande à l’intérieur de l’image et ce qui n’y est pas intentionnellement inclus : [docs/docker.md](docs/docker.md). Exécution des évaluateurs affinés dans Ollama, avec le coût mesuré d’un modèle de base à 4 bits : [docs/ollama-adapters.md](docs/ollama-adapters.md).

## Outils MCP

56 outils et 4 modèles d’invite répartis en huit catégories :

### Apprendre

| Outil | Ce qu’il fait |
|------|--------------|
| `list_songs` | Parcourir par genre, difficulté ou mot-clé |
| `song_info` | Analyse musicale complète : structure, moments clés, objectifs pédagogiques, conseils de style |
| `registry_stats` | Statistiques à l’échelle de la bibliothèque : nombre total de chansons, genres, difficultés |
| `list_measures` | Notes, dynamiques et notes pédagogiques de chaque mesure |
| `teaching_note` | Analyse approfondie d’une seule mesure : doigté, dynamiques, contexte |
| `suggest_song` | Recommandation basée sur le genre, la difficulté et ce que vous avez joué |
| `practice_setup` | Vitesse, mode, paramètres de voix et commande CLI recommandés pour une chanson |
| `compare_songs` | Reconnaissance de motifs intergenres : relations clés, similarité de hauteur/intervalle, formes partagées, liens pédagogiques |
| `annotation_progress` | Qualité de l’annotation des pistes dans toute la bibliothèque : scores, notes et suggestions d’amélioration |
| `server_info` | Version du serveur, statistiques de la bibliothèque, liste des moteurs, session active |

### Jouer

| Outil | Ce qu’il fait |
|------|--------------|
| `play_song` | Lecture via les haut-parleurs : chansons de la bibliothèque ou fichiers .mid bruts. Cinq moteurs (`piano`, `sample`, `vocal`, `tract`, `guitar`), n’importe quelle vitesse, mode, plage de mesures — plus un métronome avec une fonction de pré-comptage et un indicateur `record` qui enregistre la session pour l’évaluation. Les moteurs `synth` et `layered` sont uniquement disponibles via la ligne de commande. |
| `stop_playback` | Arrêter la lecture, ou un rendu vocal SoulX en cours |
| `pause_playback` | Mettre en pause ou reprendre |
| `set_speed` | Modifier la vitesse pendant la lecture (0,1×–4,0×) |
| `playback_status` | Instantané en temps réel : mesure actuelle, tempo, vitesse, voix du clavier, état |
| `view_piano_roll` | Rendre sous forme de SVG (couleur de la main ou arc-en-ciel chromatique de la classe de hauteur) |
| `score_performance` | Évaluer une piste MIDI : précision de la hauteur, synchronisation, exhaustivité, avec un retour d’information noté |
| `mute_hand` | Couper ou réactiver la main gauche/droite pendant la pratique : isoler une main à la fois |
| `detect_chord` | Nommer l’accord à partir d’un ensemble de notes MIDI actuellement jouées (par exemple, `[60,64,67]` → Do) |
| `preview_teaching_cues` | Voir toutes les notes pédagogiques et les moments clés avant de jouer |

### Pratiquer

| Outil | Ce qu’il fait |
|------|--------------|
| `practice_loop` | L’exercice qu’un vrai professeur assignerait : répéter les mesures 5 à 8 plus lentement, et le tempo n’augmente (+5 %) qu’après une exécution *impeccable* — chaque exécution est enregistrée, notée et résumée |
| `practice_status` | Où en est l’exercice : exécution actuelle, vitesse et diagnostic par mesure de la dernière tentative |
| `score_last_take` | Noter la dernière tentative enregistrée : précision de la hauteur, synchronisation, exhaustivité, verdicts par note |
| `view_scored_piano_roll` | Le score annoté que tout professeur utilise : le piano roll superposé aux verdicts par note dans une palette sans danger pour les daltoniens (plein = correct, en pointillés = synchronisation, ✕ = manqué) |

### Chanter

| Outil | Ce qu’il fait |
|------|--------------|
| `sing_along` | Texte chantable : noms de notes, solfège, contour ou syllabes. Avec ou sans accompagnement de piano. |
| `ai_jam_sessions` | Générer un bref aperçu pour une improvisation : progression d’accords, contour de la mélodie et indications de style pour une réinterprétation |
| `verify_harmony` | La porte de vérification de la boucle de création : une réharmonisation proposée est vérifiée par les propres outils déterministes de la plateforme : fidélité de l’accord (le moteur d’accord doit détecter chaque accord prévu), consonance de la mélodie (ton/tension/chromatisme), fluidité de la voix de basse, appartenance à la tonalité |
| `auto_reharmonize` | La boucle de création en un seul appel : un modèle local propose une réharmonisation, la porte déterministe de `verify_harmony` vérifie chaque tessiture, le meilleur de n jusqu’à ce qu’une interprétation vérifiée soit renvoyée |
| `compose_panel` | Exécuter le panneau de composition de la tessiture sur n’importe quelle chanson : quatre systèmes réalisent des accompagnements, un juge LLM aveugle de la même famille les classe, Bradley-Terry agrège — avec une porte de discrimination qui annule les exécutions non interprétables (signal directionnel uniquement, jamais un score de qualité). S’exécute pendant des minutes et diffuse des notifications de progression pendant son fonctionnement. |

Les outils de longue durée (`compose_panel`, `auto_reharmonize` et `play_song` avec le chanteur SoulX) peuvent être annulés et signaler leur progression ; chaque appel Ollama a un délai d’attente (`OLLAMA_TIMEOUT_MS`, par défaut 120 s), et un rendu vocal SoulX a un délai d’exécution total (`SOULX_RENDER_DEADLINE_MS`, par défaut 15 min) qui arrête également ses processus enfants.

**Une chanson entière basée sur le rythme : la voie vocale.** N'importe quelle chanson peut contenir une véritable partie vocale chantée qui s'intègre à la partie piano.
- **Le rythme.** Un métronome (`scripts/build-score-clock.mjs`) dérive la hauteur, le début et la durée de chaque syllabe à partir de la structure de la chanson, sur la propre chronologie du musicien.
- **Le test sonore.** Avant qu'une chanson ne soit enregistrée, la même voix chante une phrase de calibration de seize mots au tempo de la chanson (`scripts/soundcheck.py`). Son empreinte temporelle, par groupe de consonnes et pour les notes tenues par rapport aux notes courtes, indique combien de prises la chanson nécessite et quels mots sont risqués, avant que du temps de GPU ne soit consacré à la chanson elle-même.
- **Le chanteur.** Un chanteur conditionné par la partition ([SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer), Apache-2.0) enregistre seize prises à partir de ce métronome, localement ou sur un GPU loué via offrig.
- **La sélection.** `scripts/sing_clock.py --by-phrase --warp` sélectionne une prise par phrase. Une transcription d'un auditeur local et une hauteur FCPE décident, et la phrase est déformée temporellement pour s'adapter à la partition.
- **Les seuils.** **Rythme :** un détecteur d'énergie, vérifié par un aligneur vocal forcé, place chaque voyelle dans un intervalle de 40 ms. **Hauteur :** FCPE, avec pYIN qui relit ce qu'il signale, place chaque note dans un intervalle de 50 cents.
- **L'oreille.** L'évaluation auditive (`scripts/review_marks.py`) permet à une personne d'appuyer sur **M** chaque fois que quelque chose sonne mal, avec une catégorie et une note. Le rapport retrace chaque marque à sa prise, à son raccordement et aux seuils, et l'évalue en fonction du niveau de l'évaluateur : l'oreille d'un auditeur détermine *où* cela sonne faux, tandis que l'identification de *ce que* c'est a plus de poids en fonction de la formation. Il fonctionne comme une page d'écoute locale, et comme un mode d'évaluation dans le cockpit, avec des sessions enregistrées et un volume unique pour chaque extrait. Itinéraire, leviers et reçus : [manuel → Voix](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/), [`docs/vocal-clock.md`](docs/vocal-clock.md) ; la recherche qui sous-tend les choix : [`docs/vocal-singing-study-2026-09.md`](docs/vocal-singing-study-2026-09.md).

### Guitare

| Outil | Ce qu’il fait |
|------|--------------|
| `view_guitar_tab` | Rendre interactive une tablature de guitare au format HTML — clic pour modifier, curseur de lecture, raccourcis clavier |
| `list_guitar_voices` | Préréglages de voix de guitare disponibles |
| `list_guitar_tunings` | Systèmes d'accordage de guitare disponibles (standard, drop-D, open G, DADGAD, etc.) |
| `tune_guitar` | Ajuster n'importe quel paramètre de n'importe quelle voix de guitare. Les paramètres sont conservés entre les sessions. |
| `get_guitar_config` | Configuration actuelle de la voix de guitare par rapport aux paramètres d'usine |
| `reset_guitar` | Réinitialiser une voix de guitare aux paramètres d'usine |

### Création

| Outil | Ce qu’il fait |
|------|--------------|
| `add_song` | Ajouter une nouvelle chanson au format JSON |
| `import_midi` | Importer un fichier .mid avec des métadonnées |
| `annotate_song` | Écrire un langage musical pour une chanson brute et la préparer pour qu'elle soit prête |
| `save_practice_note` | Entrée de journal avec des données de session capturées automatiquement |
| `read_practice_journal` | Charger les entrées récentes pour référence |
| `list_keyboards` | Voix de clavier disponibles |
| `tune_keyboard` | Ajuster n'importe quel paramètre de n'importe quelle voix de clavier. Les paramètres sont conservés entre les sessions. |
| `get_keyboard_config` | Configuration actuelle par rapport aux paramètres d'usine |
| `reset_keyboard` | Réinitialiser une voix de clavier aux paramètres d'usine |
| `score_annotation` | Qualité de l'annotation de la partition sur 5 dimensions : exhaustivité, profondeur, spécificité, valeur pédagogique, vocabulaire |
| `validate_song_entry` | Valider un fichier JSON de chanson par rapport au schéma avant de l'ajouter |
| `transpose_song` | Transposer une chanson d'un ou plusieurs demi-tons vers le haut ou vers le bas — nouvelle tonalité, nouvelles notes |
| `list_sections` | Afficher les sections structurelles d'une chanson (Intro, Couplet, Refrain, etc.) |
| `add_section` | Ajouter un marqueur de section à une chanson pour la navigation structurelle |

### Partition

| Outil | Ce qu’il fait |
|------|--------------|
| `score_performance` | Noter une partition MIDI pour une chanson d'accompagnement par rapport à une chanson de la bibliothèque — hauteur, rythme, exhaustivité, avec un retour d'information gradué |
| `score_annotation` | Qualité de l'annotation de la partition sur 5 dimensions |

### Écoute

Mesure de l'audio enregistré. Monophonique : il suit une ligne à la fois, donc un accord ou un mixage complet produit des sons incohérents. Chaque nombre provient du traitement du signal, et non d'un modèle qui lit une image.

| Outil | Ce qu’il fait |
|------|--------------|
| `analyze_audio` | Mesurer un fichier WAV — temps de début, le contour de la hauteur sous forme de noms de notes avec des cents, niveau (BS.1770-4 LUFS, pic dBFS, échantillons coupés), équilibre spectral par bande et test d'intégrité (trous, pics de bruit, clics) |
| `transcribe_audio` | Transformer un enregistrement monophonique en notes, avec l'écart de chaque note par rapport à la hauteur de référence. Les notes que le traqueur n'a pas pu suivre sont omises plutôt que devinées. |
| `score_audio_take` | Noter une performance par rapport à une chanson de la bibliothèque **à l'oreille**, puis transmettre le résultat à `view_scored_piano_roll` |
| `view_spectrogram` | Voir le son — un spectrogramme à Q constant sur un axe de clavier de piano, éventuellement superposé aux notes prévues. Par défaut, l'affichage est désactivé. |
| `check_loop_seam` | Déterminer où la fin d'une boucle revient à son début — étape de forme d'onde extrapolée, énergie de pic au raccordement, décalage de niveau à travers celui-ci |
| `compare_balance` | Comparer l'équilibre tonal d'un rendu par rapport à une référence, bande par bande dans dB, avec la variation de luminosité et d'inclinaison. Le volume est annulé. |
| `ensemble_now` | Ce que chaque instrument joue **en ce moment**, au milieu de la performance. Les notes proviennent de ce qui a été envoyé, elles sont donc exactes plutôt qu'estimées. |

Chaque outil audio lit des fichiers WAV jusqu'à 600 s, avec une limite d'octets déduite de l'en-tête WAV et une limite de repli de 1 Gio quand l'en-tête est illisible (`AJS_AUDIO_MAX_DURATION_SEC`, `AJS_AUDIO_MAX_FILE_BYTES`).

### Invites MCP

Quatre modèles d'invite pour des flux de travail d'enseignement structurés :

| Invite | Ce qu’il fait |
|--------|--------------|
| `annotate_song` | Flux de travail d'annotation guidé — étudier un exemple, écrire un langage musical pour une chanson brute |
| `practice_plan` | Créer un plan de pratique structuré basé sur le genre, la difficulté et les objectifs |
| `performance_review` | Examiner une session terminée — ce qui a bien fonctionné, sur quoi se concentrer ensuite |
| `maker_loop` | Parcourir la boucle de création complète — proposer une réharmonisation, la vérifier avec les outils déterministes de la plateforme, puis ajouter et jouer le résultat vérifié |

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

## Tests

Exécuter les suites de tests automatisés, de couverture et de vérification à partir d'une copie de code source (Node.js 22+ et pnpm 10) :

```bash
pnpm install --frozen-lockfile
pnpm test                          # Vitest unit, integration, dataset provenance & property fuzz tests
pnpm test:coverage                 # V8 coverage gate (>=90% statements, >=92% lines, >=93% functions, >=80% branches)
pnpm smoke                         # 48 live end-to-end smoke checks
pnpm verify                        # Full release gate: typecheck + test + build + smoke
pnpm --dir apps/cockpit test       # Browser Cockpit unit & contract tests
npm --prefix site run build        # Astro documentation & landing site build
```

## État

Trois hymnes de domaine public, Amazing Grace, America the Beautiful et The Battle Hymn of the Republic, sont chantés sur le rythme d'arrangements de piano écrits pour chacun d'eux, avec une porte de voix qui fonctionne par défaut.

Chaque version, avec ce qui a changé et pourquoi, est disponible dans [CHANGELOG.md](CHANGELOG.md).

## Sécurité et confidentialité

**Données concernées :** bibliothèque de chansons (JSON + MIDI), répertoire des chansons de l'utilisateur (`~/.ai-jam-sessions/songs/`), configurations d'accordage de guitare, entrées du journal de pratique, périphérique de sortie audio local.

**Données non modifiées (chemins par défaut) :** le serveur MCP et l’interface en ligne de commande ne font aucun appel réseau, ne lisent aucune information d’identification et ne modifient aucun fichier système en dehors du répertoire des chansons de l’utilisateur. Aucune télémétrie n’est collectée ni envoyée. L’**ensemble de données/l’outil d’évaluation optionnel** inclus dans le même paquet (`scripts/run-llm-eval.ts`, vérificateur de provenance) constitue la seule exception : lorsque vous l’activez explicitement, il peut appeler des API LLM (il lit `ANTHROPIC_API_KEY` dans votre environnement, mais ne le stocke jamais) et récupérer des URL de provenance. `scripts/arrange-hymn.ts`, qui commande une adaptation pour piano d’un hymne, appelle OpenRouter avec `OPENROUTER_API_KEY` lorsque vous l’exécutez et enregistre le coût. Il ne s’exécute jamais dans le cadre du serveur, de l’interface en ligne de commande ou de l’installation.

**Autorisations :** le serveur MCP utilise uniquement le transport stdio (pas de HTTP). L’interface en ligne de commande accède au système de fichiers local et aux périphériques audio. Consultez le fichier [SECURITY.md](SECURITY.md) pour connaître l’intégralité de la politique.

## Licence

MIT
