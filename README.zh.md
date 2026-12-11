<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.md">English</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

## 先听听：三首赞美诗，伴随着节奏演唱

**[《奇异恩典》、《美国之美》和《共和国战歌》](https://mcp-tool-shop-org.github.io/ai-jam-sessions/#listen)**，
每段歌词都由合成音演唱，伴随着为每首赞美诗创作的钢琴伴奏。着陆页会播放这些歌曲，并配有 3D 乐谱，乐谱会随着歌声和歌词的演唱而变化。

每个乐曲都是由 16 次乐谱引导的歌手的录音片段组合而成：
- 每段歌词对应一次录音，由本地听众和音高跟踪器选择；
- 通过时间扭曲技术将录音片段放置在乐谱上，以确保段落内的内容不会被截断；
- 由两个计时仪器和两个音高跟踪器进行检查；
- 通过听觉进行最终确认，并将所有问题标记在听觉评估中，并追溯到其原因。

在每首歌曲播放之前，都会进行声音检查，以测量人声的时间特征，并确定该歌曲需要多少次录音。

制作过程：[手册 → 人声](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/)。

| | 奇异恩典 | 美国之美 | 共和国战歌 |
|---|---|---|---|
| 歌词与乐谱同步，误差在 40 毫秒以内 | 107/112 | 217/224 | 285/414 |
| 音符与乐谱同步，误差在 50 厘以下 | 135/140 | 218/224 | 368/424 |

《共和国战歌》中快速的附点音符保留了歌手自己的节奏，这也是大部分节奏偏差的来源。

人声是合成的：[SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer)（Apache-2.0），具有其自身的音色示例，不模仿任何真实的人声。钢琴伴奏是为本项目而创作的，由 Kimi-K3 创作，并献给公共领域（CC0）。这三首赞美诗均属于公共领域。

## 这是什么？

一台钢琴和一把吉他，AI 学习如何演奏。不是合成器，也不是 MIDI 库——而是一种教学乐器。

大型语言模型可以阅读和书写文本，但它无法像我们一样体验音乐。它没有耳朵，没有手指，也没有肌肉记忆。AI 音乐即兴创作通过赋予模型可以实际使用的感官，弥合了这一差距：

- **阅读**——带有深入音乐注释的真实 MIDI 乐谱。不是手写的近似乐谱——而是经过解析、分析和解释的乐谱。
- **听觉**——六个音频引擎（振荡器钢琴、采样钢琴、人声样本、物理人声声道、加法人声合成器、物理建模吉他），通过扬声器播放，使房间里的人成为 AI 的耳朵。现在，该模型也拥有了自己的耳朵，而且是双重的：它可以对录音进行测量（参见[听觉](#listening）），并且可以在音乐播放时观察乐队（参见[现场合奏](#the-live-ensemble））。
- **视觉**——一个钢琴卷帘，以 SVG 形式呈现所演奏的内容，模型可以读取并验证。一个交互式吉他谱编辑器。一个浏览器控制面板，具有视觉键盘、双模式音符编辑器和调音实验室。
- **记忆**——一个练习日志，可以跨会话保存，以便随着时间的推移，学习成果不断积累。
- **歌唱**——具有 20 种人声预设的人声声道合成，从歌剧女高音到电子合唱。带有音阶、轮廓和音节叙述的合唱模式。以及整首歌曲都以钢琴的节奏演唱：一种乐谱引导的歌手，由歌曲的伴奏驱动，从多次录音中逐段组合而成，并在您听到之前，根据时间（40 毫秒）和音高（50 厘）进行筛选——参见[歌唱](#唱歌)。

现在，这 109 首歌曲中的每一首都已完全注释——历史背景、逐小节的结构分析、关键时刻、教学目标和表演技巧，涵盖所有 12 种流派。早期版本的 README 中提到，原始歌曲“正在等待 AI 吸收模式、演奏音乐并编写自己的注释”。而这正是发生的事情：注释是由 AI 根据每首歌曲的确定性分析（和弦、重复结构、乐段边界、经过内容验证的调性）编写的，并由质量标准进行筛选，并且对每个声明进行对抗性的事实核查——所有测量数字、和弦窗口和结构计数都经过验证，以确保与实际 MIDI 相符，然后才发布。

基于相同的工作，我们还发布了**[jam-actions-v0](#训练数据集)**——一个包含 57 个多轮 MCP 工具使用轨迹的公共数据集，这些轨迹基于真实的古典钢琴。它教会大型语言模型进行*基于符号音乐的实际工具使用*，而不仅仅是文本生成，并且附带一个 7 轴发布门，用于区分“传递证据”和“因为任务很简单而通过”。有关完整信息，请参见下面的[训练数据集](#训练数据集)。

## 听觉

在很长一段时间里，这台服务器可以发出声音，但无法对其进行检查。模型演奏，人类聆听，然后模型接受他们的意见。现在，这一差距已经弥合。

将其指向一个 WAV 文件，它会测量其中包含的内容。它不是通过查看图像并进行猜测——而是通过将信号传递到它已经用于乐谱的相同类型的工具中。

- **`analyze_audio`** — 音高起始点、音高轮廓和音高等级。音高以音符名称和音差的形式呈现，而不是原始频率。等级表示现在的实际数值：BS.1770-4 集成响度，单位为 LUFS；样本峰值，单位为 dBFS；以及剪切样本计数，再加上一个完整性检测，用于报告音频中断和噪声爆发——这是渲染质量保证中“咔嗒声和杂音”的部分。一个“平衡”部分显示能量的分布，从超低频到高频：每个频段相对于粉红噪声的比例、亮度以及音调。
- **`transcribe_audio`** — 将录音转换为音符：音高、起始时间、持续时间和每个音符与标准音高的距离。
- **`score_audio_take`** — 通过听觉对库中的一首歌曲进行演奏质量评估。它转录录音，将其与乐谱进行匹配，并报告哪些音符演奏正确，哪些音符偏离，以及哪些音符遗漏。然后，`view_scored_piano_roll` 将结果绘制在乐谱上，就像它对捕获的 MIDI 音轨一样。这就是评估真实乐器、人声或其他没有 MIDI 数据的演奏方式。
- **`view_spectrogram`** — 查看声音。一个恒定 Q 值的频谱图，左侧边缘有一排钢琴键盘，因此可以一目了然地读取音高，并且可以根据需要将歌曲的预期音符绘制在其上。
- **`check_loop_seam`** — 评估循环渲染，查看循环衔接处：波形在推断尾部斜率后的变化、连接处的爆发式能量以及跨接缝的音量变化。一个相位完美的循环即使原始边界样本发生跳跃，听起来也很清晰。
- **`compare_balance`** — 将渲染的音色与已知正确的参考音色进行比较，按 dB 中的频段进行比较。一个应该与它的其他音色相似的音色，一个应该与它所替换的音轨匹配的重新渲染。响度会被抵消，因此只比较音色。

**它不会告诉你什么。**图像用于查找*哪里*出了问题；每个数字都来自信号处理，而不是来自模型读取图像。转录器一次处理一行，因此和弦或完整的混音会产生一个确定的错误结果，并且会明确指出。在最先进的技术中，音高起始点检测的准确率约为 F1 0.88，因此“遗漏”的音符可能指的是转录器无法听到的音符，而不是你没有演奏的音符——这些工具会在自己的输出中包含这个警告，而不是将其隐藏在这里。

整个界面都是独立的：变换、音高跟踪器、音高起始点检测器、WAV 解码器和 PNG 编码器都包含在这个存储库中，并且它们在 Node 和浏览器中产生相同的数字。

## 现场合奏

听觉评估是在录音完成后进行的。这是另一部分：询问每种乐器*现在*在做什么，即在演奏过程中。

```
ensemble_now()
```

它会显示每种乐器的持续音符、每个音符的持续时间以及整个合奏中组合成的和弦。在二重奏中，两个声部会分别报告，因此你可以看到钢琴保持一个三和弦，而合成器在其上方演奏旋律。

### 两个通道，其中廉价的通道是准确的通道

这是值得理解的部分，因为它决定了应该信任哪个数字。

**意图——每个引擎被告知要演奏的内容。**当模型是演奏者时，这不是一个估计值。钢琴和弦不是要进行转录的内容；它是发送的三组音符。这些音符是准确的、独立的和即时的。

**实际——实际发出的声音。**每个引擎可以将它的输出发送到私有分析总线，因此每种乐器都在源头进行测量，没有任何分离和歧义。这个通道是**验证，而不是发现**：它是了解人声偏离节拍、音轨出现剪切或引擎在仍然发送音符时停止播放的方式。

当两者不一致时，这实际上是关于渲染的事实，而不是对音符的更正。

### 它需要多少资源

观察一种乐器大约需要 **9 微秒/音频回调**，相对于 42.67 毫秒的音频块，这大约是音频预算的 0.02%，并且在没有丢弃任何样本的情况下进行测量。没有附加观察器的乐器根本不需要任何资源。

### 它不会告诉你什么

声学通道存在延迟，并且会说明延迟了多少：大约 23 毫秒用于音高，70 毫秒用于确认音高起始点，因为在音频到达后才能确认音高起始点。接近该边缘的音高起始点会被保留，而不是报告然后撤回。

声学跟踪器一次处理一行，因此它不会命名和弦中的音符——并且它不会假装这样做。它无法解析的和弦是其已知的局限性，而不是一个发现，并且合奏会对此保持沉默，而不是在钢琴演奏每个和弦时发出警告。

## 钢琴卷帘

钢琴卷帘是 AI 观察音乐的方式。它将任何歌曲渲染为 SVG——蓝色表示右手，珊瑚色表示左手，并带有节拍网格、动态和小节边界：

<p align="center">
  <img src="docs/fur-elise-m1-8.svg" alt="Piano roll of Fur Elise measures 1-8, showing right hand (blue) and left hand (coral) notes" width="100%" />
</p>

<p align="center"><em>Für Elise, measures 1–8 — the E5-D#5 trill in blue, bass accompaniment in coral</em></p>

两种颜色模式：**手**（蓝色/珊瑚色）或**音高等级**（色谱彩虹——每个 C 都是红色，每个 F# 都是青色）。SVG 格式意味着模型可以同时查看图像并读取标记，以验证音高、节奏和手部独立性。

## 驾驶舱

一个基于浏览器的作曲工作室，位于此存储库中的 [`apps/cockpit`](apps/cockpit) 中——并且可以在 **[mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit](https://mcp-tool-shop-org.github.io/ai-jam-sessions/cockpit/)** 上实时运行。没有插件，没有 DAW，不需要安装；所有内容都保留在你的浏览器中（你的工作会自动保存到本地）。你更喜欢对其进行修改吗？

```bash
cd apps/cockpit && npm install && npm run dev   # Vite dev server, opens in your browser
```

- **默认情况下，提供一个采样的大型音乐厅钢琴**——该软件内置一个精简的 Salamander Grand 音色包（90 个 OGG 文件，8 MB），在您首次使用时加载，并通过与合成音色相同的输出链播放；在加载之前（或离线状态下），经过调整的振荡器钢琴音色会无缝衔接。音色由 [Alexander Holm](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) 提供，CC-BY 3.0。
- **面板模式——聆听室**——对作曲引擎的音色进行盲选双向 A/B 试听，使用真实的库中的旋律：响度匹配的音频片段通过真实的音色路径进行离线渲染，随机播放的试听，并带有隐藏的最低标准试听，使用 Bradley-Terry 排名和 Bootstrap 置信区间，以及诚实的结果（在每个音色对达到其投票预算之前，结果为“临时”；当区分度达到最低标准时，结果为“无法解释”）。第二个子模式使用本地 LLM 评判者运行相同的排名，此外还包括两种运行方式的历史记录和一个比较视图（Kendall τ + 引擎排名匹配），以确定廉价的代理音色是否能够准确反映人类的真实感受。
- **精确的节拍同步**——音符以音乐节拍为基础，因此 BPM 控制实际上会重新调整播放速度；一个点击以查找的时间标尺，可以通过拖动来设置**循环区域**；自动滚动，跟随播放头。
- **录音模式**——播放 QWERTY 键盘、屏幕键盘或 Web MIDI 设备，音符将被记录到乐谱中：1 小节的预备音，循环周期内的循环器式重录（或替换模式），原始的演奏时间在量化视图下得到保留，每次演奏都是一个可以撤销的单元。
- **完整的撤销/重做**——包括“清除”和“导入”在内的所有编辑都可以撤销（Ctrl+Z），拖动操作将合并成真实编辑器的方式。
- **多选 + 剪贴板**——在“选择/绘制”工具之间切换，进行区域选择，使用平台标准的修饰键点击，复制/剪切/粘贴到播放头位置，复制。
- **触控 + 辅助功能**——每个表面的指针事件，点击以重新定位，作为非拖动操作的替代方案，键盘音符编辑，色彩盲安全乐谱叠加。
- **双模式钢琴卷帘**——在乐器模式（彩色音阶）和人声模式（音符按元音形状着色：/a/ /e/ /i/ /o/ /u/）之间切换。
- **虚拟键盘**——从 C4 开始，两个八度音阶，映射到您的 QWERTY 键盘。点击或输入。
- **20 个音色预设**——15 个 Kokoro 映射的音色（Aoede、Heart、Jessica、Sky、Eric、Fenrir、Liam、Onyx、Alice、Emma、Isabella、George、Lewis，以及合唱和合成人声），4 个音轨映射的音色，以及一个合成合唱部分。
- **10 个乐器预设**——6 个服务器端钢琴音色，以及合成垫音、管风琴、铃铛和弦乐。
- **音符检查器**——点击任何音符以编辑力度、元音和柔和度。
- **7 种调音系统**——平均律、纯律（大调/小调）、毕达哥拉斯音阶、四分音差平均律、韦克迈斯特 III 调式，或自定义半音偏移。可调节的 A4 参考音（392–494 Hz）。
- **调音审计**——频率表、带有节拍频率分析的音程测试器，以及调音导出/导入。
- **乐谱导入/导出**——将整个乐谱序列化为 JSON 格式，然后加载回来。
- **LLM 接口 API**——`window.__cockpit` 暴露 `exportScore()`、`importScore()`、`addNote()`、`play()`、`stop()`、`panic()`、`setMode()` 和 `getScore()`，以便 LLM 可以以编程方式进行作曲、编排和播放。

## 学习循环

<p align="center">
  <img src="docs/learning-loop.svg" alt="The learning loop: Read (MIDI + annotations) → Play (six sound engines) → See (piano roll · guitar tab) → Reflect (practice journal), with the journal persisting so the next session picks up where the last left off" width="100%" />
</p>

## 歌曲库

**开箱即用，您将获得 3 种类型的 15 首歌曲**（古典、拉格泰姆和民谣）：这些歌曲的 MIDI 文件可能会被重新分发。其余 94 首歌曲，涵盖了所有 12 种类型，在您运行 `ai-jam-sessions library fetch --accept-source-terms` 后加载（请参阅下方的“包含的内容以及需要下载的内容”）。在此之前，如果您请求其中一首歌曲，系统会提示您运行该命令。总共有 109 首带有注释的歌曲，涵盖 12 种类型，这些歌曲都是从真实的 MIDI 文件中构建的。每种类型都有一首带有详细注释的范例——包括历史背景、逐小节的和谐分析、关键时刻、教学目标和演奏技巧（包括人声指导）。这些范例作为模板：人工智能研究其中一个，然后对其余的进行注释。民谣范例是 **《美国之美》**（Samuel A. Ward，1882 年，公共领域）：一首 F 大调圣歌，在此仓库中编排，旋律为 F4–C5。

**包含的内容以及需要下载的内容。** 注释由我们提供，并与每首歌曲一起提供。MIDI 文件是在构建库时从公共 MIDI 网站下载的，并且对每个文件的来源进行了审计（[`docs/findings/library-provenance-audit.md`](docs/findings/library-provenance-audit.md)），结果表明只有 14 个下载的文件包含允许重新分发的许可——Bernd Krueger 的 piano-midi.de 编曲（CC-BY-SA-3.0-DE）和 Mutopia Project 的公共领域排版。这 14 个文件包含在 npm 包中。其余 94 个下载的文件不包含：它们的 `.json` 随附，并带有 `provenance` 块，其中包含来源名称、条款和文件的 SHA-256，并且 `ai-jam-sessions library fetch --accept-source-terms` 从发布该文件的网站下载每个文件，并遵守该网站的条款，拒绝任何哈希值与用于验证注释的文件不匹配的文件。有 12 个文件最终被发现与它们的名称不符，因此被隔离，这就是为什么下载的库中有 108 首歌曲，而不是早期版本中声称的 120 首歌曲。**《美国之美》**是第 109 首歌曲，也是该包中包含的第十五首 MIDI 文件：该编曲是在这里完成的，并献给公共领域。2.6.0 之前的版本包含了所有 120 个 MIDI 文件；这是一个错误，并且在此处进行了更正，而不是掩盖。

| 类型 | 范例 | 调 | 它教授的内容 |
|-------|----------|-----|-----------------|
| 布鲁斯 | 《The Thrill Is Gone》（B.B. King） | B 小调 | 小调布鲁斯形式、呼应式、在节拍之后演奏 |
| 古典 | 《致爱丽丝》（贝多芬） | A 小调 | 回旋曲形式、触感差异、踏板技巧 |
| 电影 | 《另一个夏天的圆舞曲》（Tiersen） | E 小调 | 琶音纹理、没有和声变化时的动态架构 |
| 民谣 | 《美国之美》（Ward） | F 大调 | 庄严-属和声，爱国主义的乐句，旋律在F4–C5 |
| 爵士乐 | 《秋叶》（科斯马） | G小调 | ii-V-I和弦进行，引导音，摇摆八分音符，无根音的和弦 |
| 拉丁音乐 | 《伊帕内玛的女孩》（若比姆） | F 大调 | 波萨诺瓦节奏，半音阶转调，人声克制 |
| 新世纪音乐 | 《河流在你的心中流淌》（伊鲁玛） | A大调 | I-V-vi-IV识别，流畅的琶音，自由节奏 |
| 流行音乐 | 《想象》（列侬） | C大调 | 琶音伴奏，克制，真诚的歌声 |
| 拉格泰姆 | 《娱乐者》（乔普林） | C大调 | “咚-啪”低音，切分音，多乐段结构，节奏控制 |
| R&B | 《迷信》（史蒂夫·旺达） | Eb小调 | 十六分音符放克，打击乐键盘，幽灵音符 |
| 摇滚乐 | 《你的歌》（埃尔顿·约翰） | Eb大调 | 钢琴叙事性声部进行，转位，对话式的演唱 |
| 灵魂乐 | 《依靠我》（比尔·威瑟斯） | C大调 | 音阶旋律，福音伴奏，呼应 |

歌曲从**原始**（仅MIDI）→**注释**→**准备就绪**（完全可播放，具有音乐语言）的状态发展。人工智能通过研究歌曲并编写注释来推广歌曲，注释中包含`annotate_song`。

## 声音引擎

六个引擎，以及一个分层组合器，可以同时运行任意两个引擎：

| 引擎 | 类型 | 声音效果 |
|--------|------|---------------------|
| **Oscillator Piano** | 加法合成 | 具有锤击噪音、非谐性、速度感应的音调、48个复音、立体声成像的多谐波钢琴。零依赖。 |
| **Sample Piano** | 样本播放 | 萨拉曼德大钢琴——真正的声音。**每当安装一个音色包时，它都是默认引擎**（`samples/AccurateSalamander`或`AI_JAM_SAMPLES_DIR`）；npm tarball保持无样本状态，因此您提供[萨拉曼德](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html)下载。浏览器控制面板自带一个精简的8 MB音色包（90个OGG文件，CC-BY 3.0 Alexander Holm），在网络上无需任何设置。 |
| **Vocal (Sample)** | 音高偏移样本 | 具有滑音和连音模式的持续元音。 |
| **Vocal Tract** | 物理模型 | 粉红长号——通过44个单元的数字波导的低频声门波形。四个预设：女高音、中音、男高音、男低音。 |
| **Vocal Synth** | 加法合成 | 15个Kokoro人声预设，具有音色塑形、气声、颤音。确定性（基于种子随机数生成器）。 |
| **Guitar** | 加法合成 | 物理建模的拨弦乐器——4个预设（钢弦原声吉他、尼龙古典吉他、爵士拱顶吉他、十二弦吉他），8个调弦，17个可调参数。 |
| **Layered** | 组合器 | 组合两个引擎，并将每个MIDI事件都发送到这两个引擎——钢琴+合成器、人声+合成器等。 |

### 键盘音色

六个可调钢琴音色，每个音色都可以调整每个参数（音调、衰减、锤击力度、失谐、立体声宽度等）：

| 音色 | 特点 |
|-------|-----------|
| 音乐会大钢琴 | 丰富、饱满、古典 |
| 立式钢琴 | 温暖、亲切、民谣 |
| 电钢琴 | 丝滑、爵士、芬达（Fender Rhodes）音色 |
| 酒吧钢琴 | 失谐、拉格泰姆、沙龙 |
| 音乐盒 | 水晶般、空灵 |
| 明亮大钢琴 | 锐利、现代、流行 |

### 吉他音色

四个吉他音色预设，具有物理建模的弦合成，每个音色都有17个可调参数（音调、琴体共鸣、拨弦位置、弦阻尼等）：

| 音色 | 特点 |
|-------|-----------|
| 钢弦原声吉他 | 明亮、平衡、经典原声 |
| 尼龙古典吉他 | 温暖、柔和、圆润 |
| 爵士拱顶吉他 | 柔和、木质、干净 |
| 十二弦吉他 | 闪烁、双音、合唱效果 |

## 练习日志

每次练习后，服务器都会记录发生的事情——哪首歌曲、速度、多少小节、持续时间。人工智能会添加自己的想法：它注意到什么、它识别出什么模式、接下来应该尝试什么。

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

每天一个markdown文件，存储在`~/.ai-jam-sessions/journal/`中。人类可读，仅追加。在下一次练习中，人工智能会读取其日志，并从上次停止的地方继续。

## 训练数据集

**jam-actions-v0**——一个公共数据集，包含基于古典钢琴MIDI的多轮MCP工具使用轨迹。该数据集基于此服务器所使用的库构建，它教导大型语言模型进行**基于符号音乐的工具使用**——而不仅仅是文本生成。

每个记录都将一个4小节的乐句窗口与一个注释的教学目标和一个*目标轨迹*配对——一个逐轮会话，其中助手使用上述MCP工具（`get_events_in_measure`、`get_events_in_hand`、`count_distinct_pitch_classes`以及其余9个MIDI检查器工具）来读取、分析和讨论乐句。

| | |
|---|---|
| 版本 | **0.6.0（2026-09-25）——修正版本**（见下文） |
| 记录 | 57（公共子集）：训练45个，保留12个用于测试（`clair-de-lune`） |
| 乐曲 | 4首古典钢琴作品：巴赫BWV 846、莫扎特K. 545 I、贝多芬《致爱丽丝》，德彪西《月光》。 |
| 源MIDI | piano-midi.de——Bernd Krueger的编曲，每个文件都带有Krueger自己的版权声明。 |
| 许可证 | CC-BY-SA-3.0-DE（编曲），用于公共领域的乐曲。 |
| 在哪里 | [`mcp-tool-shop/jam-actions-v0`](https://huggingface.co/datasets/mcp-tool-shop/jam-actions-v0) on Hugging Face and on Zenodo; DOIs and citation in the [dataset card](datasets/jam-actions-v0-public/README.md) and [`CITATION.cff`](datasets/jam-actions-v0-public/CITATION.cff) |

**0.6.0 版本更正。** 0.4.x 和 0.5.x 版本共包含 8 个作品中的 115 条记录，全部归功于 Bernd Krueger。这些归属信息已与 piano-midi.de 网站上的作曲家页面进行了核对，而不是与文件本身进行核对。在对 MIDI 字节进行审核时，发现这四首歌曲——肖邦的《夜曲》Op. 9 No. 2 和《前奏曲》Op. 28 No. 4、贝多芬的《悲怆》第二乐章以及舒曼的《梦幻曲》——都是从 midiworld.com 和 bitmidi.com 网站获取的文件构建而成，且没有明确的编曲许可。这 58 条记录完全按照这些编曲的音符进行，因此 0.6.0 版本将其删除。剩余的 57 条记录与 0.5.0 版本完全相同。请勿重新分发早期版本中已删除的记录。完整说明请参见 [`docs/findings/published-dataset-licence-audit.md`](docs/findings/published-dataset-licence-audit.md)。

**证据验证机制。** 打包程序现在会重新读取每首歌曲的库来源信息——该信息是从 MIDI 字节重新推导出来的——并拒绝任何歌曲没有可重新分发的编曲许可，或者其源文件哈希值与证据文件不同的记录。它采用“安全失败”机制。测试会针对每个已提交的已发布包重新运行相同的检查，因此后续的来源信息更改会导致已发布包的构建结果显示为红色。

**质量评估——7 轴发布验证机制。** 数据集的发布验证机制区分了基于证据的通过和基于上限饱和的通过。轴 1-6 是阻碍性因素（绝对下限、边际复合、工具使用率、工具使用后修正、误解计数、分层下限）；轴 7 是已报告与未报告的对比。其记录的验证结果是在 0.4.x 和 0.5.x 版本的 115 条记录上进行测量的，并且可以从标签 `jam-actions-v0-0.5.0-cut-2026-07-11` 中重现；这些结果尚未在 0.6.0 版本上重新测量。

**可重复性。** 任何平台（Windows 原生、macOS、Linux、WSL）的新贡献者都可以验证该包并重新构建它：

```bash
git clone https://github.com/mcp-tool-shop-org/ai-jam-sessions.git
cd ai-jam-sessions && pnpm install
pnpm exec tsx scripts/verify-public-package-checksums.ts                        # every file accounted for
pnpm exec tsx scripts/package-jam-actions-public.ts --today 2026-09-25 --dry-run # evidence gate runs first
pnpm build && pnpm exec tsx scripts/verify-public-package-execution.ts
# → "VERDICT: PASS" — every frozen tool call replays live (needs an audio device)
```

`.gitattributes` 为 `*.sha256` 和公共数据集树设置了 LF 行尾符，以便校验和验证器在所有平台上都能正常工作。

**微调历史。** 数据集的主张已通过预先注册的微调进行测试，并针对密封的基准进行评分。**v0**（仅 78 个 jam 轨迹）返回了诚实的否定结果（[报告](docs/finetune-arc-eval-report.md)）；**v1** 使基于工具的质量保证提高了 0.202，但未达到其预先注册的指标，只多了一次配对胜（[报告](docs/finetune-arc-v1-eval-report.md)）；**B-1** 重新测试了冻结的 v1 适配器，测试对象为 36 条记录：0.678 → 0.890，与预先设定的 24/34 指标相比，获得了 29/36 次配对胜（[报告](docs/finetune-arc-v2-b1-eval-report.md)）。这些测量结果按记录的方式保留。**适配器本身已被删除**：它们的训练数据包括已删除的四首歌曲的记录，因此不能在此数据集的条款下提供。仅使用已获得许可的材料进行训练的适配器会与 `jam-actions-v1` 数据集一起发布。

> MIDI 编曲由 Bernd Krueger (piano-midi.de) 创作，并获得了 CC-BY-SA-3.0-DE 许可。注释、轨迹和评估工件由 AI Jam Sessions 团队制作，并以相同的许可发布，以确保从头到尾的共享许可链。**许可边界：**仓库的 MIT 许可涵盖代码；所有 `datasets/` 中的内容均为 CC-BY-SA-3.0-DE。在 `datasets/jam-actions-v0/` 中的工作语料库还包含未发布的一些记录：两部其来源从未得到验证的作品（萨蒂的《吉姆诺佩迪》第一号，德彪西的《阿拉伯舞曲》第一号）以及 0.6.0 版本中删除的四首歌曲——请参见 [`datasets/jam-actions-v0/PROVENANCE-NOTE.md`](datasets/jam-actions-v0/PROVENANCE-NOTE.md)。

### 声学语料库

**jam-actions-acoustic-v0**——与上述轨迹相对应，但针对的是**音频**而不是符号音乐。72 条记录，每条记录都将故意扰动的公共领域乐句的合成渲染与分析工具实际返回的验证结果配对，因此每个标签都与乐器本身进行检查，而不仅仅是与自身进行检查。

| | |
|---|---|
| 版本 | 1.1.0（2026-09-25）——删除了 1.0.x 版本中的 36 条《梦幻曲》记录，因为其源文件没有明确的编曲许可。 |
| 记录 | 72——2 个乐句（巴赫、致爱丽丝）× 9 种扰动类型 × 4 个目标音符 |
| 保留 | 按**乐句**（致爱丽丝）划分，而不是按记录划分，因此相同旋律的扰动版本不会泄露。 |
| 类别 | 匹配、音高失败/警告、时序失败/通过、遗漏、额外、调音振动、无须评估的静音 |
| 音频 | 无分发——每条记录都包含一个确定性的配方以及它产生的波形的 SHA-256。 |
| 模式 | `jam-actions-acoustic-v0/1.0.0` |

这九个类别中的两个是存在的，因为一个简单的模型会自信且错误地回答它们：一个振动音符，其正确的验证结果是*调音*，以及一个静音，其正确的验证结果是*无需评估*。每个验证结果所依赖的阈值都复制到记录中，因为它们在构建过程中都发生过一次变化。

该语料库可以从这个仓库中重现。重新生成它会生成所有 79 个已发布的文件和一个字节相同的 `checksums.sha256`，并且测试会明确验证这一点，而无需写入已发布树。

**一个需要测量而不是假设的注意事项。** 每条记录都包含 `wav_sha256`，即其配方产生的波形的哈希值，并且渲染器会为每个样本调用 `Math.pow` 和 `Math.sin` 一次。
两者都不需要正确地进行四舍五入，并且 V8 的结果在 Node 22 和 Node 24 之间发生了变化：在原始语料库评估的 27,869 个不同的 `Math.pow(2, x)` 参数中，有 253 个返回了不同的双精度值。其中大部分在 16 位量化下都会消失，但**2 条记录中的**——都是《致爱丽丝》的 `extra` 扰动，其旋律位于半音比例本身不同的音高上——在 Node 24 上的哈希值不同。每条记录的每个其他字段都在任何引擎上进行重现，并且仓库会分别测试这两个声明。如果您重新渲染并看到这两个不匹配，那就是这个原因，而不是下载损坏。使波形具有可移植性意味着替换超越函数，这将改变每个哈希值，因此需要一个新的模式版本。

### 构建您自己的

用于运行语料库的框架可供您进行自己的实验。
[`experiments/_template/`](experiments/_template/) 是一个您可以复制的工作示例：声明一个任务，您将获得 SFT 格式、按类别评分、针对您声明的验证集进行的基本基准测试，以及检查是否有任何未包含在分割中的单元。

[协议](experiments/_template/README.md) 是值得阅读的部分。事实依据是可以构建的，而不是手动编写的；标签会与工具的测量结果进行验证；您会根据泄漏的单元进行分割，并报告基准和基础模型以及任何结果。
这些规则中的每一条都需要付出一定的代价才能学习。

## 安装

```bash
npm install -g @mcptoolshop/ai-jam-sessions
```

需要 **Node.js 22+**（v2.0.0 通过 `node-web-audio-api` 2.0 提高了最低要求）。无需 MIDI 驱动程序、虚拟端口或外部软件。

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

每次发布还会发布 `ghcr.io/mcp-tool-shop-org/ai-jam-sessions`，这是一个精简的镜像，可在 stdio 上运行 MCP 服务器。需要了解的一件事是，`/data` 是内存：日志、服务器状态、用户歌曲以及任何获取的 MIDI 音乐都存储在那里，因此请挂载一个卷，否则容器会崩溃。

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

该镜像包含 15 个可重新分发的 MIDI 文件；在容器内运行 `library fetch --accept-source-terms` 会将其他 94 个文件放入卷中。`docker compose up` 使用命名卷执行相同的操作，而 `--profile ollama` 则添加了一个 Ollama 辅助容器。详细信息、镜像内的 CLI 以及故意不包含的内容：[docs/docker.md](docs/docker.md)。在 Ollama 中运行经过微调的评分器，并衡量 4 位基础模型的成本：[docs/ollama-adapters.md](docs/ollama-adapters.md)。

## MCP 工具

56 个工具和 4 个提示模板，分布在八个类别中：

### 学习

| 工具 | 它的作用 |
|------|--------------|
| `list_songs` | 按流派、难度或关键字浏览 |
| `song_info` | 完整的音乐分析——结构、关键时刻、教学目标、风格技巧 |
| `registry_stats` | 整个库的统计数据：总歌曲数、流派、难度 |
| `list_measures` | 每个小节的音符、力度和教学说明 |
| `teaching_note` | 深入研究单个小节——指法、力度、上下文 |
| `suggest_song` | 基于流派、难度以及您已演奏的内容进行推荐 |
| `practice_setup` | 推荐速度、模式、音色设置以及歌曲的 CLI 命令 |
| `compare_songs` | 跨流派的模式识别——关键关系、音高/音程相似性、共享形式、教学联系 |
| `annotation_progress` | 跟踪整个库中的注释质量——分数、等级和改进建议 |
| `server_info` | 服务器版本、库统计信息、引擎列表、活动会话 |

### 播放

| 工具 | 它的作用 |
|------|--------------|
| `play_song` | 通过扬声器播放——库中的歌曲或原始 .mid 文件。五个引擎（`piano`、`sample`、`vocal`、`tract`、`guitar`），任何速度、模式、小节范围——以及一个带有预备音和 `record` 标志的节拍器，该标志会捕获会话以进行评分。`synth` 和 `layered` 引擎仅支持 CLI。 |
| `stop_playback` | 停止播放，或正在进行的 SoulX 声音渲染 |
| `pause_playback` | 暂停或恢复 |
| `set_speed` | 在播放过程中更改速度（0.1 倍 – 4.0 倍） |
| `playback_status` | 实时快照：当前小节、速度、速度、键盘音色、状态 |
| `view_piano_roll` | 渲染为 SVG（手部颜色或音高类别彩虹） |
| `score_performance` | 对 MIDI 伴奏进行评分——音高准确性、时机、完整性，并提供分级反馈 |
| `mute_hand` | 在练习期间静音或取消静音左/右手——一次隔离一只手 |
| `detect_chord` | 从当前正在播放的 MIDI 音符集中识别和弦（例如，`[60,64,67]` → C） |
| `preview_teaching_cues` | 在播放之前查看所有教学说明和关键时刻 |

### 练习

| 工具 | 它的作用 |
|------|--------------|
| `practice_loop` | 真正的老师会布置的练习：循环播放第 5-8 小节，速度放慢，并且只有在*干净*地完成一次后，速度才会加快（+5%），每次完成都会进行记录、评分和总结。 |
| `practice_status` | 练习的进度：当前次数、速度以及上次练习的每个小节的诊断 |
| `score_last_take` | 对最近记录的练习进行评分——音高准确性、时机、完整性、每个音符的评估 |
| `view_scored_piano_roll` | 每个老师都会使用的标记乐谱：钢琴卷帘叠加了每个音符的评估，使用对色盲友好的调色板（实线 = 正确，虚线 = 时机，✕ = 遗漏） |

### 唱歌

| 工具 | 它的作用 |
|------|--------------|
| `sing_along` | 可演唱的文本——音名、音阶、轮廓或音节。可以带钢琴伴奏，也可以不带。 |
| `ai_jam_sessions` | 生成即兴演奏简报——和弦进行、旋律轮廓和风格提示，用于重新诠释 |
| `verify_harmony` | 创作者循环的验证门：平台自身的确定性工具会检查提出的重新和声，以验证其是否符合要求——和弦保真度（和弦引擎必须检测到每个预期的和弦）、旋律和谐（音/张力/半音）、低音声部进行、调性成员 |
| `auto_reharmonize` | 创作者循环，一次完成：本地模型提出重新和声，`verify_harmony` 的确定性门检查每个音色，选择最佳的 n 个，直到返回经过验证的诠释 |
| `compose_panel` | 对任何歌曲运行声部进行作曲面板：四个系统实现伴奏，盲目跨家族的 LLM 裁判对其进行排名，Bradley-Terry 聚合——并具有一个判别阈值门，该门会使无法解释的运行无效（仅方向信号，绝不会是质量分数）。运行时间长，并在运行过程中流式传输进度通知。 |

长时间运行的工具（`compose_panel`、`auto_reharmonize` 和 `play_song` 以及带有 SoulX 歌手的工具）可以取消并报告其进度；每个 Ollama 调用都有一个超时时间（`OLLAMA_TIMEOUT_MS`，默认 120 秒），并且 SoulX 声音渲染具有整个渲染的截止时间（`SOULX_RENDER_DEADLINE_MS`，默认 15 分钟），这也会停止其子进程。

**一首完整的歌曲，以时钟为主题：人声路线。** 任何歌曲都可以包含实际演唱的人声，并将其与钢琴结合。
- **时钟。** 一个乐谱时钟（`scripts/build-score-clock.mjs`）根据歌曲的编排，在播放器的个人时间线上，推导出每个音节的音高、起始时间和持续时间。
- **声音检查。** 在歌曲渲染之前，同一人声以歌曲的节奏（`scripts/soundcheck.py`）演唱一段包含十六个单词的校准短语。其时间特征，包括每个辅音组以及长音与短音的对比，表明歌曲需要多少次录制，以及哪些词语存在风险，然后再对歌曲本身进行任何 GPU 处理。
- **歌手。** 一个基于乐谱的歌手（[SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer)，Apache-2.0）从该时钟中渲染出十六次录音，可以在本地或通过 offrig 在租赁的 GPU 上进行。
- **选择。** `scripts/sing_clock.py --by-phrase --warp` 从每个乐句中选择一次录音。本地听者的转录和 FCPE 音高决定了选择，并将乐句的时间调整到乐谱上。
- **门限。** **时间：** 一个能量检测器，通过一个唱歌强制对齐器进行交叉验证，将每个元音控制在 40 毫秒以内。**音高：** FCPE，通过 pYIN 重新读取其标记的内容，将每个音符控制在 50 厘音以内。
- **听觉。** 听觉审查（`scripts/review_marks.py`）允许用户在任何听起来不好的地方按下 **M** 键，并提供类别和注释。该报告将每个标记追溯到其录音、连接和门限，并根据审查者的级别进行加权：听者的听觉判断确定了*哪里*听起来不对，而对*是什么*的判断则更多地来自训练。它作为一个本地听觉页面运行，也可以作为驾驶舱中的“审查模式”，具有保存的会话和每个片段的统一响度。路线、控制杆和收据：[手册 → 人声](https://mcp-tool-shop-org.github.io/ai-jam-sessions/handbook/vocals/)，[`docs/vocal-clock.md`](docs/vocal-clock.md)；选择背后的研究：[`docs/vocal-singing-study-2026-09.md`](docs/vocal-singing-study-2026-09.md)。

### 吉他

| 工具 | 它的作用 |
|------|--------------|
| `view_guitar_tab` | 将交互式吉他谱渲染为 HTML——点击编辑、播放光标、键盘快捷键 |
| `list_guitar_voices` | 可用的吉他音色预设 |
| `list_guitar_tunings` | 可用的吉他调音系统（标准、降 D 调、开放 G 调、DADGAD 调等） |
| `tune_guitar` | 调整任何吉他音色的任何参数。在会话之间保持。 |
| `get_guitar_config` | 当前吉他音色配置与工厂默认值 |
| `reset_guitar` | 重置吉他音色为工厂默认值 |

### 构建

| 工具 | 它的作用 |
|------|--------------|
| `add_song` | 添加新的歌曲，格式为 JSON |
| `import_midi` | 导入带有元数据的 .mid 文件 |
| `annotate_song` | 为原始歌曲编写音乐语言，并将其提升为“已准备好”状态 |
| `save_practice_note` | 带有自动捕获的会话数据的日志条目 |
| `read_practice_journal` | 加载最近的条目以提供上下文 |
| `list_keyboards` | 可用的键盘音色 |
| `tune_keyboard` | 调整任何键盘音色的任何参数。在会话之间保持。 |
| `get_keyboard_config` | 当前配置与工厂默认值 |
| `reset_keyboard` | 重置键盘音色为工厂默认值 |
| `score_annotation` | 乐谱注释质量，包括五个维度——完整性、深度、具体性、教学价值、词汇 |
| `validate_song_entry` | 在添加歌曲之前，根据模式验证歌曲 JSON |
| `transpose_song` | 将歌曲向上或向下半音转调——新的调性，新的音符 |
| `list_sections` | 查看歌曲的结构部分（引子、主歌、副歌等） |
| `add_section` | 为歌曲添加一个部分标记，以便进行结构导航 |

### 乐谱

| 工具 | 它的作用 |
|------|--------------|
| `score_performance` | 将 MIDI 伴奏乐谱与库中的歌曲进行对比——音高、时间、完整性，并提供分级反馈 |
| `score_annotation` | 乐谱注释质量，包括五个维度 |

### 聆听

测量录制音频。单声道：它们一次跟随一条线，因此和弦或完整的混音会产生令人信服的无意义结果。每个数字都来自信号处理，而不是来自模型读取图像。

| 工具 | 它的作用 |
|------|--------------|
| `analyze_audio` | 测量 WAV 文件——起始时间、音高轮廓（以音符名称和厘音表示）、响度（BS.1770-4 LUFS、峰值 dBFS、削波样本）、按频段划分的频谱平衡，以及完整性测试（掉帧、噪声爆发、咔嗒声） |
| `transcribe_audio` | 将单声道录音转换为音符，并记录每个音符与标准音高的偏差。跟踪器无法跟踪的音符将被省略，而不是猜测 |
| `score_audio_take` | 通过“耳朵”对表演进行评分，然后将结果传递给 `view_scored_piano_roll` |
| `view_spectrogram` | 查看声音——一个常 Q 频谱图，以钢琴键盘轴为基准，可以选择叠加预期的音符。默认情况下，会隐藏显示。 |
| `check_loop_seam` | 判断循环的结尾如何回到其开始处——外推波形步骤、连接处的爆发能量、跨越连接处的响度变化 |
| `compare_balance` | 将渲染的音色平衡与参考进行比较，按 dB 中的频段划分，并显示亮度和倾斜度的变化。响度会被抵消 |
| `ensemble_now` | 在演奏过程中，每种乐器正在演奏的内容。音符来自发送的内容，因此是精确的，而不是估计的 |

每个音频工具可读取最长 600 秒的 WAV 文件；字节上限由 WAV 文件头推算，文件头无法读取时适用 1 GiB 的后备上限（`AJS_AUDIO_MAX_DURATION_SEC`、`AJS_AUDIO_MAX_FILE_BYTES`）。

### MCP 提示

四个用于结构化教学工作流程的提示模板：

| 提示 | 它的作用 |
|--------|--------------|
| `annotate_song` | 引导式注释工作流程——研究一个范例，为原始歌曲编写音乐语言 |
| `practice_plan` | 基于流派、难度和目标构建结构化的练习计划 |
| `performance_review` | 回顾已完成的会话——哪些方面做得好，接下来应该关注哪些方面 |
| `maker_loop` | 完成整个创作循环——提出一个重新和声的方案，使用平台的确定性工具进行验证，然后添加并播放经过验证的结果 |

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

## 测试

从源代码检出（Node.js 22+ 和 pnpm 10）运行自动测试、覆盖率和冒烟验证套件：

```bash
pnpm install --frozen-lockfile
pnpm test                          # Vitest unit, integration, dataset provenance & property fuzz tests
pnpm test:coverage                 # V8 coverage gate (>=90% statements, >=92% lines, >=93% functions, >=80% branches)
pnpm smoke                         # 48 live end-to-end smoke checks
pnpm verify                        # Full release gate: typecheck + test + build + smoke
pnpm --dir apps/cockpit test       # Browser Cockpit unit & contract tests
npm --prefix site run build        # Astro documentation & landing site build
```

## 状态

三首公共领域的赞美诗，《奇异恩典》、《美国之美》和《战歌》，以与每首赞美诗的钢琴伴奏同步的方式演唱，并默认运行一个人声门限。

每次发布，都会在 [CHANGELOG.md](CHANGELOG.md) 中说明更改的内容和原因。

## 安全与隐私

**涉及的数据：** 歌曲库（JSON + MIDI）、用户歌曲目录（`~/.ai-jam-sessions/songs/`）、吉他调音配置、练习日志条目、本地音频输出设备。

**未触及的数据（默认路径）：**MCP 服务器和命令行界面不会进行任何网络调用，不会读取任何凭据，也不会触及用户歌曲目录之外的任何系统文件。不会收集或发送任何遥测数据。**以选择方式提供的用于数据集/评估的工具**（与同一软件包一起提供，例如 `scripts/run-llm-eval.ts`，来源验证器）是唯一的例外：当您明确调用它时，它可以调用 LLM API（从您的环境中读取 `ANTHROPIC_API_KEY`，但绝不会存储），并获取来源 URL。`scripts/arrange-hymn.ts`，它负责委托创作一首赞美诗的钢琴伴奏，在您运行它时会调用 OpenRouter，并传递 `OPENROUTER_API_KEY`，然后记录成本。它绝不会作为服务器、命令行界面或安装程序的一部分运行。

**权限：**MCP 服务器仅使用 stdio 传输（不使用 HTTP）。命令行界面访问本地文件系统和音频设备。有关完整策略，请参阅 [SECURITY.md](SECURITY.md)。

## 许可证

MIT
