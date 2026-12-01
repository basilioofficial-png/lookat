# Шот-лист: Как викингша развелась с помощью рубашки

Правила: references/04-camera-and-editing.md. Свет и время суток — режимы из references/03-visual-bible.md §5. Промпты: references/06-ai-generation.md.

Тайминги — оценка при 177 сл/мин. После озвучки сдвинь t_in на первое слово фразы по `vo.json` (скрипт `transcribe.py`) и подгони длины планов.

**Итог:**
- 20 планов, ≈61 с, средний план 3.05 с.
- Первая смена картинки на 1.4 с: хук разрезан по ударному слову «и развелась».
- Два длинных плана:
  - П2 (4.1 с) — кран над фьордом в окно дома, пролёт;
  - П11–П13 (8.8 с) — одним клипом: кровать → дверь → пролёт сквозь дверь наружу → кран вверх над уезжающей повозкой.
- Фирменные переходы:
  - пролёт сквозь дымовое отверстие крыши в пир (П8→П9);
  - match-dissolve дверь длинного дома → дверь салона связи (П16→П17);
  - вспышка удара (П4);
  - засветка «наутро» (П10→П11).
- Время суток: тёплый интерьер (хук) → пастельный день (П2–П6) → золотой вечер (П7–П10) → холодное утро (П11–П13) → день у Скалы закона (П14–П16) → холодный «современный» свет (П17) → закат (П18–П19) → синяя ночь с полярным сиянием (П20).
- Надписи в мире: только цифры и символы (кириллицу не генерировать, см. 03 §8). Русское «½» и «№ 847» — символы. Слово «ТЕРПИ» и прочее не пишем.

## Персонажи (лист персонажа, 06 §3)

`<CHAR:she>`
```
flat 2D cartoon stick figure woman: round white head, two long blonde braids, green capsule body in a Viking apron dress with two oval bronze brooches and a ring of iron keys hanging at the belt, thin black stick legs and arms, dark outline, flat colors
```
`<CHAR:husband>`
```
flat 2D cartoon stick figure man: round white head, bushy ginger beard, round pot-belly red capsule body in a red wool tunic with a leather belt and a silver arm ring, thin black stick legs and arms, dark outline, flat colors
```
`<CHAR:husband_shirt>` = как `<CHAR:husband>`, но `wearing a bright blue fancy shirt with an absurdly deep V-neck cut down to the belly, bare chest showing in the V, proud pose`
`<CHAR:thord>`
```
flat 2D cartoon stick figure man: round white head, sly half-lidded eyes, pointed brown felt cap, blue capsule body in a blue cloak with a round pin, thin black stick legs and arms, dark outline, flat colors
```
`<CHAR:aud>`
```
flat 2D cartoon stick figure woman: round white head, wild red hair, grey capsule body, in the finale wearing baggy brown men's trousers and boots, holding a short sword (seax), thin black stick legs and arms, dark outline, flat colors
```
`<CHAR:neighbors>`: те же палочники-карточки, 6–12 копий: старуха в платке, бородатые фермеры в колпаках, девушки с косами. Пёстрые тусклые цвета: охра, серый, бурый.

Лист персонажа для каждого (generate once, fix seed / reference):
```
Character sheet, <CHAR:...>. Views: front, three-quarter, back (back side is plain white card). Expressions: neutral, smug, shocked (ring eyes), angry (furrowed brows, gritted teeth), laughing, sweating. Plain light grey background.
```

## Якорь стиля `<STYLE>`
```
STYLE: flat 2D cartoon stick-figure characters composited inside a vibrant stylized 3D world.
Characters: big round white heads, simple dot eyes and line eyebrows, capsule-shaped colored bodies,
thin black stick legs and arms, clean dark outline about 0.7% of frame width, flat fills, no 3D shading
on characters, slightly tinted by scene light, soft colored contact shadow on the ground.
World: stylized 3D render of Viking-age Iceland around 1000 AD (turf-roofed longhouses, fjords, green
moss hills, wooden interiors, hearth fire), toy-like clean shapes, saturated colors, soft global illumination,
thin ink outlines on props, cel-shaded look, volumetric light, gentle atmospheric haze,
shallow depth of field on background. Vertical 9:16 composition, character mid-frame,
lower 30% of frame kept readable for captions. Lifted blacks, no pure black, no clipped large areas, rich color.
```
Негатив: `photorealistic people, 3D character shading, anime, realistic skin, horned helmets, extra limbs, text overlays, letters, cyrillic, watermark, logo, subtitles, blurry character, low saturation, pure black shadows`

(Рогатые шлемы — исторический миф, держим их вне кадра.)

## Таблица планов

| # | t_in–t_out | Фраза VO | Бит | Что в кадре | Крупность | Камера | Свет / время | Эффекты · надписи | Переход ВХОД | ID |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.00–1.40 | Она сшила мужу рубашку — | ХУК | Она у очага шьёт синюю рубашку, игла с ниткой взлетает | средний → крупно руки | наезд ×1.3, крен +2° | тёплый интерьер, огонь очага (warm +70, bloom) | искры очага | — (кадр 0) | P01 |
| 2 | 1.40–2.70 | — и развелась с ним. | ХУК | Отъезд-раскрытие: она с узлом выходит в открытую дверь; муж в рубашке с вырезом стоит столбом, глаза-кольца | средний → общий | быстрый отъезд ×0.5 | интерьер, в дверях яркий день | — | жёсткая склейка на «и развелась» | P02 |
| 3 | 2.70–6.80 | Исландия, тысячу лет назад… нелюбимого богача. | КОНТЕКСТ | Кран над фьордом с ладьёй и домами с дерновыми крышами → вниз к свадьбе у дома: она (грустная) и пузатый жених | общий сверху → средний | кран вниз ~600 px, крен −5° | пастельный солнечный день, дымка | — | наплыв 5 | P03 |
| 4 | 6.80–10.20 | Но в брачный договор… деньги в доме — её. | КОНТЕКСТ | Муж нехотя отдаёт ей большую связку ключей; она вешает её на пояс, довольная. Сундук с монетами | средний | наезд ×1.25 | интерьер днём, луч из дымового отверстия | блик на ключах | наплыв 5 | P04 |
| 5 | 10.20–13.60 | А когда она просит украшение — муж бьёт её по лицу. | ЭСКАЛАЦИЯ | Она показывает на серебряную фибулу у торговца → муж замахивается, удар | средний → крупно | быстрый наезд ×2 на удар, тряска 4 кадра | интерьер, тёплый | 2D-кольцо удара и звёздочки (8 кадров), вспышка +30 Y на 2 кадра | наплыв 4 | P05 |
| 6 | 13.60–16.30 | Весь хутор пожимает плечами: «Муж есть муж. Терпи». | СОМНЕНИЕ | Двор хутора, 8 соседей синхронно пожимают плечами; старуха в платке крупно ворчит | общий → средний на старуху | наезд ×1.4 | пасмурный день, мягко (C≈35) | — | наплыв 5 | P06 |
| 7 | 16.30–20.00 | Но сосед Торд шепчет ей идею. И она шьёт мужу рубашку. | ЭСКАЛАЦИЯ | Торд шепчет через плетень, хитро прищурившись → она садится за шитьё у окна | средний | панорама вправо от Торда к ней, наезд | ранний вечер, золотой свет из окна | — | наплыв 9 (скачок к вечеру) | P07 |
| 8 | 20.00–22.40 | Нарядную, синюю, с вырезом до самого живота. | ЭСКАЛАЦИЯ | Рубашка разложена на столе, камера едет вдоль выреза V до самого низа | крупно | вертикальный трак вниз + наезд ×1.5 | вечер, тёплая лампа | — | наплыв 5 | P08 |
| 9 | 22.40–25.40 | Муж в восторге и гордо носит её на пиры. | ЭСКАЛАЦИЯ | Камера влетает сквозь дымовое отверстие крыши в пир: муж в рубашке позирует на столе, грудь колесом | общий → средний | пролёт сверху вниз сквозь крышу | золотой вечер, очаг, свечи (warm +80) | искры, дым от очага | пролёт (П8 конец → П9, наплыв 5) | P09 |
| 10 | 25.40–28.10 | А за спиной хихикают: «Торвальд вырядился как невеста». | СОМНЕНИЕ | Двое гостей шепчутся, прикрыв рты, на фоне довольного мужа (расфокус) | средний → крупно | быстрый наезд ×2 на шептуна | тёплый интерьер | — | наплыв 4 | P10 |
| 11 | 28.10–32.20 | Тогда она зовёт свидетелей… «Я развожусь». | КУЛЬМИНАЦИЯ | Утро. Она у супружеской кровати, рядом 3 свидетеля; поднимает руку, объявляет | средний, низкий ракурс | медленный наезд ×1.2 | холодное утро, свет из двери (warm −20) | — | засветка «наутро» 16 + наплыв 6 | P11 (клип 1, начало) |
| 12 | 32.20–34.60 | Потом то же самое — у главной двери. | КУЛЬМИНАЦИЯ | Камера ведёт её через дом к главной двери; повторяет жест; свидетели семенят следом | средний | трак за ней, тот же клип | утро, дверь — яркий прямоугольник | — | без склейки (одно движение) | P11 (клип 1, середина) |
| 13 | 34.60–36.90 | И уезжает к отцу. С половиной имущества. | КУЛЬМИНАЦИЯ | Пролёт сквозь дверь наружу → кран вверх: она на исландской лошадке, позади телега с сундуками и половиной всего, вплоть до полстола | средний → общий сверху | пролёт сквозь дверь + кран вверх | утро, фьорд в дымке (p2≈70) | на сундуке «½» | без склейки (конец клипа 1) | P11 (клип 1, конец) |
| 14 | 36.90–38.00 | Подожди, из-за рубашки? | «голос зрителя» | Муж в рубашке с вырезом стоит один на пороге, ветер треплет вырез, глаза-кольца | крупно | быстрый наезд ×2.5 | утро | ветер, листья | жёсткая склейка | P12 |
| 15 | 38.00–43.10 | Дело в том, что по закону исландцев… законный повод для развода. | ОБЪЯСНЕНИЕ | Тинг у Скалы закона: законоговоритель читает закон, перед ним вырезанные на камне пиктограммы: мужчина в платье → разбитое сердце ✓ | общий → средний | кран вниз к скале, затем наезд | ясный день, жёсткое солнце | пиктограммы на камне (без букв) | наплыв 6 | P13 |
| 16 | 43.10–46.80 | А сам развод — это не суд, а пара фраз при свидетелях. | ОБЪЯСНЕНИЕ | Разрез длинного дома сверху («кукольный домик»): светящаяся линия от кровати к двери, на ней 2 значка-реплики | сверху | кран вверх в вид сверху, медленный поворот | день, ровный свет | 2D-значки «речевой пузырь» ×2, светящийся путь | наплыв 5 | P14 |
| 17 | 46.80–49.50 | Проще, чем сейчас расторгнуть договор с мобильным оператором. | АНАЛОГИЯ | Match: дверь длинного дома → стеклянная дверь салона связи; бесконечная очередь палочников с талончиками, табло «№ 847» | общий | наезд вдоль очереди | холодный флуоресцентный свет (warm −40, S≈55) | табло «№ 847», телефоны | match-dissolve по двери, 8 | P15 |
| 18 | 49.50–53.90 | А она отплатила Торду той же монетой: «Говорят, твоя жена ходит в штанах». | ТВИСТ | Она и Торд едут рядом на лошадках; она наклоняется и шепчет; брови Торда ползут вверх | средний | тревеллинг рядом, наезд на Торда | закат, длинные тени (warm +70) | — | наплыв 10 (возврат в прошлое + закат) | P16 |
| 19 | 53.90–56.30 | И Торд разводится на тинге. Из-за штанов. | ТВИСТ | Торд на Скале закона торжественно поднимает руку; толпа ахает; в толпе Ауд в штанах сжимает кулаки | средний → общий | наезд, затем whip-pan влево на Ауд | закат у тинга | — | наплыв 5; внутри whip 10 кадров | P17 |
| 20 | 56.30–61.00 | А бывшая жена ночью приехала к нему в спальню. В штанах. И с мечом. | ПАНЧ | Синяя ночь, полярное сияние: Ауд в штанах скачет к дому → распахивает дверь спальни, силуэт в тёплом свете лампы, блеск меча → крупно: Торд в кровати, глаза-кольца. Обрыв на «мечом» | общий → средний → крупно | следование за всадницей → наезд в дверь → удар-наезд ×3 на лицо Торда | синяя ночь (warm −100), тёплая лампа с bloom, северное сияние | блик меча-звезда с bloom на «мечом» | наплыв 12 (в ночь) | P18 |

## Промпты

**Как писать.** Кадр — `<STYLE>` + SHOT + свет. Движение — для image-to-video. Персонажей подставлять из листов выше.

### P01 — хук, шитьё
- **Кадр:**
  ```
  <STYLE> SHOT: medium close-up of <CHAR:she> sitting by a stone hearth inside a Viking longhouse, sewing a bright blue shirt with a bone needle, long thread pulled high, focused smug face. Warm firelight from the hearth on the left with bloom, embers floating, wooden beams softly out of focus. Character tinted orange by fire, soft contact shadow on the bench.
  ```
- **Движение:**
  ```
  Camera: slow smooth push-in 1.3x toward her hands, slight roll 2 degrees, no shake. Character: pulls the needle and thread up in one sharp stroke and smirks, 2D cartoon animation, stays flat, faces camera. Environment: fire flickers, embers float.
  ```

### P02 — хук, раскрытие
- **Кадр:**
  ```
  <STYLE> SHOT: wide interior of a Viking longhouse, <CHAR:she> walking out through the open main door with a cloth bundle on her shoulder into bright daylight, in the foreground <CHAR:husband_shirt> frozen with ring-shaped shocked eyes. Warm hearth light inside, bright white-blue daylight in the doorway.
  ```
- **Движение:**
  ```
  Camera: fast pull-back reveal 0.5x over 1.3 seconds, ease out. She keeps walking out, husband stays frozen. No cuts.
  ```

### P03 — Исландия, свадьба
- **Кадр (первый, для first/last-frame):**
  ```
  <STYLE> SHOT: aerial top view of a sunny Icelandic fjord with a dragon-prow longship, green mossy hills, a cluster of turf-roofed longhouses, light haze.
  ```
- **Кадр (последний):**
  ```
  <STYLE> SHOT: medium shot in front of a turf-roofed longhouse: sad <CHAR:she> (15 years old look, smaller) standing next to grinning pot-bellied <CHAR:husband>, wedding guests and a flower garland, pastel sunny day.
  ```
- **Движение:**
  ```
  Camera: smooth crane down from the sky over the fjord to the wedding couple, slight roll -5 degrees, ease in-out.
  ```

### P04 — ключи
- **Кадр:**
  ```
  <STYLE> SHOT: medium shot inside the longhouse, <CHAR:husband> reluctantly handing a large ring of iron keys to <CHAR:she>, an open wooden chest of silver coins between them. A sunbeam from the roof smoke-hole lights the keys, dust in the beam.
  ```
- **Движение:**
  ```
  Camera: slow push-in 1.25x. She hangs the keys on her belt with a proud smile; he sulks. Keys glint.
  ```

### P05 — удар
- **Кадр:**
  ```
  <STYLE> SHOT: medium shot, <CHAR:she> pointing at a shiny silver brooch held by a merchant, <CHAR:husband> raising his hand angrily (purple face). Warm interior light.
  ```
- **Движение:**
  ```
  Camera: fast punch-in 2x as he slaps, brief camera shake 4 frames. 2D cartoon impact: white impact ring and little stars. Character stays flat.
  ```
- **В монтаже:** вспышка `flash` 2 кадра внутри плана, SFX «шлепок».

### P06 — «Терпи»
- **Кадр:**
  ```
  <STYLE> SHOT: farmyard of turf houses on an overcast day, eight neighbors <CHAR:neighbors> in a row shrugging in unison, an old woman in a headscarf in front with a grumpy face. Soft diffuse light, low contrast.
  ```
- **Движение:**
  ```
  Camera: slow push-in 1.4x to the old woman. Neighbors shrug twice in sync; old woman wags her finger.
  ```

### P07 — Торд шепчет
- **Кадр:**
  ```
  <STYLE> SHOT: medium shot at a wattle fence, <CHAR:thord> leaning over and whispering behind his hand to <CHAR:she>, his eyes sly. Early evening golden light, long soft shadows on the grass.
  ```
- **Движение:**
  ```
  Camera: pan right from Thord to her, then slow push-in as her eyes widen and she grins. She turns and sits at a sewing table by the window.
  ```

### P08 — рубашка
- **Кадр:**
  ```
  <STYLE> SHOT: close-up top-down of a bright blue fancy Viking shirt laid on a wooden table, the V-neck cut absurdly deep, almost to the hem, scissors and thread nearby. Warm oil-lamp light with bloom.
  ```
- **Движение:**
  ```
  Camera: slow vertical track down along the deep V-neck from collar to bottom, push-in 1.5x. Lamp flickers.
  ```

### P09 — пир, пролёт сквозь крышу
- **Первый кадр:**
  ```
  <STYLE> SHOT: exterior top view of a longhouse turf roof at golden sunset, smoke rising from the smoke-hole.
  ```
- **Последний кадр:**
  ```
  <STYLE> SHOT: wide interior feast in the longhouse, <CHAR:husband_shirt> standing on the long table posing proudly with chest out, guests with drinking horns, warm hearth and candle light with bloom.
  ```
- **Движение:**
  ```
  Camera: fly down through the smoke-hole into the feast hall, ease out at the husband.
  ```

### P10 — хихикают
- **Кадр:**
  ```
  <STYLE> SHOT: medium close-up of two guests whispering and giggling behind their hands, the proud husband in the blue deep-V shirt softly out of focus behind them. Warm interior light.
  ```
- **Движение:**
  ```
  Camera: fast punch-in 2x on the whispering guest. They shake with suppressed laughter.
  ```

### P11 — развод (один клип 8.8 с: кровать → дверь → наружу → кран)
- **Первый кадр:**
  ```
  <STYLE> SHOT: low angle medium shot of <CHAR:she> standing beside a wooden box-bed in the longhouse, hand raised, three witnesses (neighbors) behind her. Cool morning light from the doorway.
  ```
- **Последний кадр:**
  ```
  <STYLE> SHOT: aerial view of a misty morning fjord, <CHAR:she> riding a small Icelandic horse away from the longhouse, pulling a cart with chests, half a table and half a bench, the husband tiny in the doorway. On the biggest chest a painted symbol "½".
  ```
- **Движение:**
  ```
  Camera: tracks her from the bed to the main door where she raises her hand again, then flies out through the door and cranes up high as she rides away. One continuous move, no cuts.
  ```
- **Запасной вариант**, если генератор не тянет одним клипом: три клипа (кровать / дверь / выезд), соединённые пролётом сквозь дверь.

### P12 — «Подожди, из-за рубашки?»
- **Кадр:**
  ```
  <STYLE> SHOT: close-up of <CHAR:husband_shirt> alone on the doorstep, shocked ring eyes, wind blowing the deep V-neck open, a few leaves flying. Cool morning light.
  ```
- **Движение:**
  ```
  Camera: fast punch-in 2.5x. He blinks twice.
  ```

### P13 — Скала закона
- **Кадр:**
  ```
  <STYLE> SHOT: Althing assembly at the Law Rock under a clear sky, a law-speaker stick figure with a long grey beard reciting, in front a large carved stone with simple pictograms: a stick man wearing a dress, an arrow, a broken heart, a check mark. Hard sunlight, crowd of stick figures.
  ```
- **Движение:**
  ```
  Camera: crane down to the carved stone, then slow push-in on the pictograms.
  ```

### P14 — разрез дома
- **Кадр:**
  ```
  <STYLE> SHOT: top-down cutaway of a Viking longhouse like a dollhouse, roof removed, a glowing dotted path from the bed to the main door, two white speech-bubble icons floating at the bed and at the door, tiny <CHAR:she> on the path.
  ```
- **Движение:**
  ```
  Camera: crane up into top view with slow 15-degree rotation. Path glows on.
  ```

### P15 — салон связи (аналогия)
- **Кадр:**
  ```
  <STYLE> SHOT: modern mobile phone store interior, an endless queue of tired stick figures holding paper tickets, a digital board showing "847", shelves of phones. Cold fluorescent light, desaturated.
  ```
- **Движение:**
  ```
  Camera: slow push-in along the queue. The board number ticks 846 to 847.
  ```
- **Match:** последний кадр П14 и первый П15 — дверь в одном и том же месте кадра. В монтаже `dissolve` 8 кадров.

### P16 — шёпот Торду
- **Кадр:**
  ```
  <STYLE> SHOT: medium shot, <CHAR:she> and <CHAR:thord> riding side by side on small Icelandic horses, she leans over and whispers, his eyebrows shoot up. Sunset, long warm shadows, pink-orange sky.
  ```
- **Движение:**
  ```
  Camera: tracking alongside the riders, then push-in on Thord's surprised face.
  ```

### P17 — развод на тинге
- **Кадр:**
  ```
  <STYLE> SHOT: <CHAR:thord> standing on the Law Rock at sunset, solemnly raising his hand, crowd gasping, among them <CHAR:aud> in baggy men's trousers clenching her fists, red hair flying.
  ```
- **Движение:**
  ```
  Camera: push-in on Thord, then whip pan left with motion blur to Aud's furious face.
  ```

### P18 — финал
- **Первый кадр:**
  ```
  <STYLE> SHOT: wide blue moonlit night over a turf-roofed farm, green aurora in the sky, <CHAR:aud> in trousers galloping on a horse toward the house, one warm window glowing.
  ```
- **Последний кадр:**
  ```
  <STYLE> SHOT: close-up of <CHAR:thord> in bed under a fur blanket, ring-shaped terrified eyes, lit by a warm oil lamp, in the doorway the silhouette of <CHAR:aud> in trousers with a short sword, the blade catching a star-shaped glint with bloom. Blue night outside.
  ```
- **Движение:**
  ```
  Camera: follows the rider, pushes in through the bedroom door, final fast punch-in 3x on Thord's face as the sword glints. End abruptly.
  ```

## Звук (05 §3)
- Музыка: игривый «нордический» бед: фолк-скрипка или никельхарпа pizzicato, лёгкий бубен. −20 дБ, с даккингом под голос. На П18 меняется на напряжённые низкие струнные.
- Эмбиент: треск очага (П1, П4, П9), ветер у фьорда (П3, П13), гул толпы (П15, П19), гул салона (П17), ночной ветер (П20).
- SFX:
  - стежок/игла (0.3 с);
  - «вжух» на отъезде П2;
  - звяк ключей (П4);
  - шлепок (П5);
  - смешки (П10);
  - стук двери (П12);
  - цокот копыт (П13, П18, П20);
  - писк талончика (П17);
  - «дзынь» блика меча (последнее слово).
- Итог −14 LUFS.

## Следующие шаги
1. Сгенерировать листы персонажей → ключевые кадры P01–P18 → клипы.
2. Озвучка → `transcribe.py` → пересчитать t_in.
3. Собрать `edit.json` по таблице (переходы уже в кадрах) → `captions.py` → `assemble.py --preview` → финал.
4. Прогнать `qa.py --wpm-range 160-190`.
