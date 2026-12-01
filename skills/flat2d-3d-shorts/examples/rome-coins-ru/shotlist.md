# Шот-лист: Зачем римские менялы рубили монеты зубилом

Правила: references/04-camera-and-editing.md. Свет и время суток — режимы из references/03-visual-bible.md §5. Промпты: references/06-ai-generation.md §2–6.
Тайминги — оценка при 177 сл/мин. После озвучки сдвинь t_in на первое слово фразы по `vo.json`.

**Итог:** 18 планов, ≈57.6 с, средний план 3.2 с. Первая смена картинки на 2.37 с. Два длинных плана: П5 (8.5 с, облёт стола с подъёмом крана) и П13–П14 (6.1 с, пролёт в надрез и разрез монеты одним клипом). Фирменные переходы: пролёт сквозь надрез в монету (П12→П13), match-dissolve срез монеты → срез арбуза (П14→П15), пролёт краном над крышами в окно Плиния (П17). Время суток: день → закат (П9, наплыв 10) → ночь (П10–П14) → тёплая вставка (П15) → ночь (П16–П18).

## Персонажи (лист персонажа, 06 §3)
Генерировать каждого отдельно на сером фоне. Reference image и seed фиксировать.

**HERO — меняла**
```
Character sheet, flat 2D cartoon stick figure: round white head, ochre felt pileus cap (rounded cone), small iron chisel tucked behind one ear, teal capsule body wearing a simple Roman tunic with a brown leather belt and coin pouch, thin black stick legs and arms, dark outline, flat colors. Views: front, three-quarter, back (back side is plain white card). Expressions: neutral, smug, shocked (ring eyes), angry (furrowed brows, gritted teeth), laughing, sweating. Plain light grey background.
```
**LEGIONARY — скептик**
```
Character sheet, flat 2D cartoon stick figure: round white head, bronze Roman legionary helmet with tall red horsehair crest and cheek guards, red capsule body wearing a red tunic with a short segmented armor vest drawn flat, leather purse on belt, thin black stick legs and arms, dark outline, flat colors. Views: front, three-quarter, back (plain white card). Expressions: neutral, smug, shocked (ring eyes), angry (purple face, gritted teeth), laughing, sweating. Plain light grey background.
```
**FORGER — фальшивомонетчик**
```
Character sheet, flat 2D cartoon stick figure: round white head mostly hidden in a deep dark-purple hood, shifty dot eyes, dark-purple capsule body in a cloak, thin black stick legs and arms, dark outline, flat colors. Views: front, three-quarter, back (plain white card). Expressions: neutral, sly grin, shocked, sweating. Plain light grey background.
```
**PLINY — Плиний Старший**
```
Character sheet, flat 2D cartoon stick figure: round white bald head with a small grey fringe, white capsule body in a toga with a narrow purple stripe, holding a papyrus scroll and a reed pen, thin black stick legs and arms, dark outline, flat colors. Views: front, three-quarter, back (plain white card). Expressions: neutral, grumpy, indignant, sweating. Plain light grey background.
```
**MERCHANTS — массовка:** те же карточки-палочники в пёстрых туниках (жёлтая, оранжевая, синяя), разные шапки (тюрбан, соломенная шляпа, капюшон). 8–15 копий в кадре.

## Якорь стиля (вставлять в начало КАЖДОГО промпта кадра вместо `<STYLE>`)
```
STYLE: flat 2D cartoon stick-figure characters composited inside a vibrant stylized 3D world.
Characters: big round white heads, simple dot eyes and line eyebrows, capsule-shaped colored bodies,
thin black stick legs and arms, clean dark outline about 0.7% of frame width, flat fills, no 3D shading
on characters, slightly tinted by scene light. World: stylized 3D render of a 1st-century Roman forum, toy-like clean shapes,
saturated colors, soft global illumination, thin ink outlines on props, cel-shaded look,
volumetric light, gentle atmospheric haze, shallow depth of field on background.
Vertical 9:16 composition, character mid-frame, lower 30% of frame kept readable for captions.
Lifted blacks, no pure black, no clipped large areas, rich color.
```
Негатив (для всех): `photorealistic people, 3D character shading, anime, realistic skin, extra limbs, text overlays, watermark, logo, subtitles, blurry character, low saturation, pure black shadows, cyrillic gibberish`

Надписи в мире: латиница (SPECTAVIT, CCXXV, LXXXIV, LIBRA) генерируется прямо в кадре. Русские подписи (ЗВОН / ГЛУХО, ИСПОРТИЛ) генераторы рисуют плохо. Их лучше вклеить в монтаже как трекнутую надпись на поверхности (06 §8) или заменить латиницей с цифрами.

## Таблица планов

| # | t_in–t_out | Фраза VO | Бит | Что в кадре (герой · действие · предмет · место) | Крупность | Камера | Свет / время суток | Эффекты · текст в мире | Переход ВХОД | Промпт |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.00–2.37 | Меняла взял у легионера серебряный денарий — и… | ХУК | меняла за мраморным столом берёт блестящий денарий из руки легионера, кладёт на наковаленку, заносит молоток над зубилом | средний | наезд ×1.3, крен +2° | солнечный день, тёплый ключ слева, полосатый навес | навес с надписью NVMMVLARIVS | — (кадр 0) | P01 |
| 2 | 2.37–3.39 | …рубанул его зубилом. | ХУК (удар) | зубило врубается в монету, искры, в краю монеты зарубка | макро | быстрый наезд ×2 за 0.5 с, тряска 4 кадра | день | кольцо удара и 2D-искры (8 кадров) | склейка + белая вспышка 2 к. | P02 |
| 3 | 3.39–7.12 | Это его жалованье: двести двадцать пять денариев… | КОНТЕКСТ | кожаный кошель легионера, из него сыплются денарии, на бирке кошеля CCXXV · I ANNVS | крупный → средний | отъезд-раскрытие ×0.6 к лицу легионера | день | надпись CCXXV на бирке, монеты блестят | наплыв 5 | P03 |
| 4 | 7.12–10.17 | Легионер хватает менялу за тунику: «Ты мне деньги портишь?!» | СОМНЕНИЕ | легионер через стол хватает менялу за ворот, лицо легионера багровеет | средний | быстрый наезд ×2 на реплику, крен −3° | день | вены-значки над шлемом, лицо → фиолетовое за 20 кадров | наплыв 4 | P04 |
| 5 | 10.17–18.64 | А тот молча бросает… — и слушает. / Звонко — в кучку. Глухо — под зубило. / Весь форум хохочет… как лиру. | ЗАГАДКА + НАСМЕШКА | **длинный план 8.5 с.** Меняла невозмутимо бросает монету на мрамор и подставляет ухо. Монета звенит и летит в кучку, вторая звенит глухо и отправляется под зубило. Кран вверх: вокруг лавки хохочет форум, один купец изображает игру на лире | средний → общий сверху | полуоблёт стола 60° (10–15.9 с), затем кран вверх в высокий ракурс (15.9–18.6 с) | день, жёсткие тени колонн | 2D-кольца звука: яркие на звонкой монете, тусклые и дрожащие на глухой. Таблички над кучками ЗВОН / ГЛУХО (вклеить в монтаже) | наплыв 5 | P05a (начало), P05b (конец), first/last frame |
| 6 | 18.64–22.37 | Купцы в очереди уже спорят, сколько монет он испортит до заката. | ЭСКАЛАЦИЯ | очередь купцов, двое бьются об заклад, один чертит углём на восковой табличке счёт III → IIII | средний | боковой трак вправо 40 px/с | день, солнце ниже, свет теплее | табличка со штрихами-счётом | наплыв 5 | P06 |
| 7 | 22.37–25.76 | Но он не останавливается: нюхает, трёт пальцем, кладёт на весы. | ЭСКАЛАЦИЯ | меняла нюхает монету, трёт пальцем, кладёт на чашу бронзовых весов | средний → крупный | «свуп»: наезд → вниз на весы → лёгкий отъезд (0.4 с) | поздний день | 2D-значок запаха, блик на монете | наплыв 5 | P07 |
| 8 | 25.76–28.81 | Восемьдесят четыре монеты из фунта серебра — ни крупинкой меньше. | ЭСКАЛАЦИЯ (число) | равноплечие весы: на одной чаше столбик из 84 монет, на другой гиря с надписью LIBRA. Коромысло выравнивается | крупный | медленный наезд ×1.2, крен +1° | поздний день, начинается тёплый грейд | на столбике бирка LXXXIV, на гире LIBRA · I | наплыв 5 | P08 |
| 9 | 28.81–32.54 | К вечеру на столе две кучки: большая звонкая и маленькая глухая. | ЭСКАЛАЦИЯ (скачок времени) | тот же ракурс стола, что в начале П5. Большая сияющая кучка и маленькая тусклая кучка с надрубами. Очередь разошлась | средний | медленный наезд ×1.15 | **закат**: розово-оранжевое небо, длинные тени, god rays между колоннами | монеты большой кучки ловят закат | наплыв 10 (match во времени) | P09 |
| 10 | 32.54–35.25 | И тогда меняла раздвигает надрез на глухой монете. | КУЛЬМИНАЦИЯ | ночь, одна масляная лампа. Меняла зубилом разжимает надрез, легионер (вернулся) смотрит через плечо | крупный | быстрый наезд ×2 к монете | **синяя ночь**, тёплая лампа с bloom, тёплый край на лицах | — | наплыв 8 | P10 |
| 11 | 35.25–36.95 | А под серебром — рыжая медь. | КУЛЬМИНАЦИЯ (раскрытие) | макро надреза: тонкий слой серебра раскрыт, внутри горит рыжая медь | макро | наезд ×1.5 в надрез | ночь, лампа даёт тёплый блик на меди | медь светится тёплым, блик-звезда | склейка | P11 |
| 12 | 36.95–37.63 | Подожди, медь? | ГОЛОС ЗРИТЕЛЯ | лицо легионера крупно, глаза-кольца, шлем съехал | крупный | быстрый наезд ×1.6 | ночь, тёплая сторона от лампы | капля пота | склейка | P12 |
| 13 | 37.63–42.37 | Дело в том, что фальшивомонетчики обёртывали медную болванку тонкой серебряной фольгой и чеканили сверху. | ОБЪЯСНЕНИЕ | **пролёт** в надрез монеты (15 кадров). Внутри монета превращается в «кукольный домик»-разрез, где фальшивомонетчик в капюшоне оборачивает медный кружок серебряной фольгой и бьёт штемпелем | макро → средний внутри разреза | пролёт внутрь, затем медленный облёт мастерской 30° | тёмная мастерская, горн с bloom, тёплый ключ | слои подписаны стрелками AG (серебро) и AES (медь). 2D-искры от штемпеля | пролёт сквозь объект 15 к. (без склейки) | P13a (вход), P13b (мастерская), first/last frame |
| 14 | 42.37–43.73 | Снаружи денарий, внутри медяк. | ОБЪЯСНЕНИЕ (удар) | отъезд: мастерская уменьшается и оказывается срезом монеты. В центре кадра круглый срез: серебряный ободок, медное ядро | макро | отъезд ×0.5, круг строго по центру | нейтральный тёплый свет | — | продолжение П13 (одним клипом) | P14 |
| 15 | 43.73–47.46 | Как арбуз: по корке не поймёшь, а постучишь — и всё слышно. | АНАЛОГИЯ | круглый срез арбуза в том же месте кадра → отъезд: меняла на рыночном лотке стучит костяшками по целому арбузу и прислушивается | макро → средний | отъезд ×0.6, крен +2° | тёплая дневная вставка (рынок, солнце) | 2D-кольца звука от стука (рифма с П5) | **match-dissolve 8 к.** (срез монеты → срез арбуза) | P15 |
| 16 | 47.46–50.85 | Вот почему на проверенный мешок меняла вешает костяную бирку: «Проверил». | ОБЪЯСНЕНИЕ (следствие) | ночь у лавки: меняла завязывает мешок с монетами и вешает костяную четырёхгранную бирку | крупный | медленный наезд ×1.3 на бирку | синяя ночь, лампа | на бирке вырезано SPECTAVIT | наплыв 8 (вставка → ночь) | P16 |
| 17 | 50.85–55.25 | А Плиний жаловался, что хорошую подделку в Риме покупали за несколько настоящих денариев. | ПАНЧ (подводка) | кран вверх над ночными крышами Рима, вниз сквозь окно: Плиний за столом при лампе возмущённо пишет на свитке | общий → средний | кран вверх + пролёт сквозь окно (≈30 кадров) | синяя ночь, тёплые окна, туман | на свитке ADVLTERINVS EMITVR, на столе монета | наплыв 5 | P17a (крыши), P17b (Плиний), first/last frame |
| 18 | 55.25–57.60 | Менялам же надо на чём-то учиться. | ПАНЧ | переулок, лампа. Меняла высыпает горсть настоящих денариев в ладонь фальшивомонетчику, получает одну подделку и, довольный, рассматривает её на свет лампы | крупный (лицо + монета) | медленный наезд ×1.15, почти статично; обрыв на последнем слове | ночь, лампа с bloom подсвечивает лицо и монету | блик-звезда на подделке | склейка (удар) | P18 |

**Контроль:** первый переход на 2.37 с ✓ · средний план 3.2 с ✓ · длинные планы П5 8.5 с и П13–14 6.1 с ✓ · фирменные переходы: пролёт в надрез, match-dissolve монета → арбуз, пролёт в окно ✓ · смена суток на «К вечеру» (П9) и на ночь (П10) ✓ · финал без CTA, держать 0.1–0.3 с после последнего слова.

## Промпты

Формат: **IMG** — ключевой кадр (в начало вставить `<STYLE>` и описание персонажа из листа), **VID** — image-to-video. Для first/last frame генерировать два IMG.

### P01 — хук, замах
IMG:
```
<STYLE>
SHOT: medium shot of HERO (Roman money-changer, ochre pileus cap, teal tunic) behind a white marble counter, taking a shiny silver denarius from the outstretched hand of LEGIONARY (bronze helmet with red crest) and placing it on a tiny iron anvil, hammer raised above a chisel,
in a Roman forum money-changer's stall under a red-and-cream striped awning, bright sunny day, hard shadows, warm key from left, blue sky with puffy clouds.
Characters cast soft warm-grey contact shadows on the marble, lit by the sun.
In-world text: "NVMMVLARIVS" painted on the awning edge.
Camera: normal 35mm, eye-level, background colonnade softly out of focus.
```
VID:
```
Camera: slow smooth push-in about 1.3x over the shot, slight roll 2 degrees, ease in, no shake.
Character: the money-changer raises the hammer high, calm smug face; the legionary watches confused. 2D cartoon animation, the flat characters stay flat and face camera.
Environment: awning flutters, dust motes in sunlight. Keep style, colors and lighting unchanged. No cuts.
```

### P02 — удар зубилом
IMG:
```
<STYLE>
SHOT: extreme close-up of an iron chisel biting into the edge of a shiny silver Roman denarius (emperor profile visible) on a small anvil, hammer striking from above, cartoon spark burst,
sunny day light, warm key from left. Background marble counter softly blurred.
Camera: macro lens, slightly high angle.
```
VID:
```
Camera: fast punch-in to 2x in 0.5 seconds, brief impact shake for 4 frames, then still.
Action: hammer hits the chisel once, flat 2D impact ring and sparks burst, a notch appears in the coin edge.
Keep style unchanged. No cuts.
```

### P03 — жалованье
IMG:
```
<STYLE>
SHOT: close-up of a leather purse tipped over on a marble counter, silver denarii spilling out, a small wooden tag tied to the purse reading "CCXXV · I ANNVS", LEGIONARY's red sleeve and hand above it,
sunny forum, warm key from left, soft shadows of coins.
Camera: normal 35mm, high angle, background softly blurred.
```
VID:
```
Camera: smooth pull-back reveal from the purse to a medium shot of the legionary staring at his money in disbelief, about 0.6x zoom, ease in-out, no shake.
Character: legionary leans in, eyebrows rising. Coins roll and settle. 2D flat character stays flat. No cuts.
```

### P04 — «Ты мне деньги портишь?!»
IMG:
```
<STYLE>
SHOT: medium shot of LEGIONARY grabbing HERO by the tunic collar across the marble counter, legionary's face turning purple with anger (gritted teeth, 2D vein marks), hero calm with half-closed eyes,
sunny forum stall, striped awning shade, warm key from left.
Characters cast soft contact shadows on the counter.
Camera: 35mm, eye-level, background crowd softly out of focus.
```
VID:
```
Camera: fast punch-in to 2x on the legionary's face over 0.8 seconds, roll -3 degrees, then hold with gentle breathing push.
Character: legionary shakes the money-changer once and shouts; face tint shifts to purple. Flat 2D animation. No cuts.
```

### P05a / P05b — длинный план: звон, кучки, хохот (first/last frame)
IMG A (начало):
```
<STYLE>
SHOT: medium shot of HERO calmly tossing a silver coin onto a white marble counter, ear tilted toward the stone, two small coin piles on the counter, LEGIONARY frozen mid-shout beside him,
sunny forum stall, hard shadows of columns, warm key from left.
Camera: 35mm, eye-level, three-quarter angle.
```
IMG B (конец):
```
<STYLE>
SHOT: high-angle wide shot from above the striped awning: the money-changer's stall in the center, a crowd of 12 cartoon merchants in colorful tunics and hats laughing around it, one merchant miming playing a lyre, two coin piles visible on the marble counter,
sunny Roman forum with colonnade, long column shadows, light haze.
Camera: wide 24mm, high angle, slight roll 10 degrees.
```
VID (first/last frame):
```
Camera: slow orbit 60 degrees around the counter as coins are tossed, then smooth crane up into a high-angle view of the laughing crowd, ease in-out, no shake.
Action: the money-changer drops coins one after another; a bright coin rings with crisp 2D sound rings and slides into the big pile; a dull coin gives faint wobbly rings and he puts it under the chisel; crowd laughs, one merchant mimes a lyre.
Flat 2D characters stay flat and face camera. Keep lighting unchanged. No cuts.
```

### P06 — ставки в очереди
IMG:
```
<STYLE>
SHOT: medium shot of a queue of cartoon merchants in colorful tunics and turbans, two of them shaking hands on a bet, one scratching tally marks "IIII" on a wax tablet with a stylus,
Roman forum, late afternoon sun, slightly warmer light, long soft shadows.
Camera: 35mm, eye-level, background softly blurred.
```
VID:
```
Camera: smooth lateral tracking right along the queue, about 40 px per second, slight push-in, no shake.
Character: merchants gesture, one adds a fifth tally mark, others snicker. Flat 2D animation. No cuts.
```

### P07 — нюхает, трёт, весы
IMG:
```
<STYLE>
SHOT: medium close-up of HERO sniffing a silver coin with a 2D smell squiggle, then a bronze balance scale on the counter in front of him,
late afternoon light, warm key, soft shadows.
Camera: 35mm, eye-level.
```
VID:
```
Camera: quick swoop: push-in on the face, tilt down onto the balance scale, small pull-back, total 0.5 seconds, then slow drift.
Character: sniffs the coin, rubs it with his thumb, places it on the scale pan. Flat 2D animation. No cuts.
```

### P08 — 84 из фунта
IMG:
```
<STYLE>
SHOT: close-up of a bronze equal-arm balance: on the left pan a neat stack of silver denarii with a tiny tag "LXXXIV", on the right pan a bronze weight engraved "LIBRA · I", beam almost level,
late afternoon, light turning golden, warm rim light.
Camera: normal 50mm, eye-level, background softly blurred.
```
VID:
```
Camera: slow push-in 1.2x, roll 1 degree, ease in-out.
Action: the beam wobbles and settles perfectly level; light slowly warms toward sunset over the shot.
Keep style unchanged. No cuts.
```

### P09 — к вечеру две кучки
IMG (сгенерировать из IMG A П5 со сменой света):
```
<STYLE>
SHOT: same angle as the earlier stall shot: medium shot of the marble counter with a big shining pile of silver coins and a small dull pile of notched coins, HERO tired but stubborn behind it, the queue gone,
golden sunset, pink-orange sky, long shadows, god rays between columns.
Camera: 35mm, eye-level, three-quarter angle.
```
VID:
```
Camera: slow push-in 1.15x, ease in-out, no shake.
Character: money-changer drops one last dull coin onto the small pile. Environment: dust in the god rays, sky slowly deepens. Flat 2D. No cuts.
```

### P10 — раздвигает надрез
IMG:
```
<STYLE>
SHOT: close-up of HERO at night prying open the notch of a dull coin with the chisel tip, LEGIONARY peeking over his shoulder,
blue night, a single clay oil lamp on the counter with warm bloom, warm rim light on faces, blue fill, light fog.
Characters lit warm from the lamp side and blue on the other.
Camera: 50mm, slightly high angle.
```
VID:
```
Camera: fast push-in to 2x toward the coin over 1 second, no shake.
Character: the money-changer twists the chisel, the notch widens; the legionary leans closer. Lamp flame flickers. Flat 2D. No cuts.
```

### P11 — медь
IMG:
```
<STYLE>
SHOT: extreme macro of the notch in a silver denarius: thin silver skin peeled open, bright orange-red copper core glowing inside under lamplight, star glint,
night, warm lamp key, blue ambient.
Camera: macro lens.
```
VID:
```
Camera: push-in 1.5x into the notch, ease out. Action: copper catches the light, a star glint flares. No cuts.
```

### P12 — «Подожди, медь?»
IMG:
```
<STYLE>
SHOT: close-up of LEGIONARY with shocked ring eyes, helmet slipped askew, sweat drop,
night, warm lamp light from below-left, blue fill.
Camera: 50mm, eye-level.
```
VID:
```
Camera: fast punch-in 1.6x in 0.4 seconds. Character: eyes snap to rings in one frame, sweat drop falls. Flat 2D. No cuts.
```

### P13a / P13b / P14 — пролёт в надрез, мастерская и срез (first/last frame, одним клипом при возможности)
IMG A (вход):
```
<STYLE>
SHOT: extreme macro of the copper-filled notch in the denarius, filling most of the frame, lamp light.
Camera: macro, frontal.
```
IMG B (внутри):
```
<STYLE>
SHOT: cutaway "dollhouse" cross-section inside a giant coin: a silver outer layer labeled with an arrow "AG", a copper core labeled "AES"; inside the core a small dark workshop where FORGER (dark purple hood) wraps a copper disc in thin silver foil and strikes it with a die and hammer, glowing forge with bloom,
warm key from the forge, blue shadows.
Camera: 35mm, slight high angle, orbit-friendly composition.
```
IMG C (конец П14):
```
<STYLE>
SHOT: perfectly centered circular cross-section of a coin filling the middle of the frame: thin bright silver ring around an orange copper core, neutral warm background.
Camera: macro, frontal.
```
VID (A→B, затем B→C):
```
Camera: fly through the notch into the coin, revealing the workshop cross-section, then slow 30-degree orbit; finally pull back fast so the workshop shrinks into a centered circular coin cross-section.
Action: the forger wraps foil and strikes the die once, 2D sparks. Flat 2D characters stay flat. Keep style. No cuts.
```

### P15 — арбуз (match-dissolve от IMG C)
IMG (круглый срез арбуза в том же месте и того же размера, что срез монеты):
```
<STYLE>
SHOT: perfectly centered circular cross-section of a watermelon (green rind ring, red flesh) filling the middle of the frame, then revealed: HERO at a sunny Roman market stall knocking on a whole watermelon with his knuckles and listening, 2D sound rings,
bright warm day, soft shadows.
Camera: macro to medium, frontal.
```
VID:
```
Camera: pull-back reveal 0.6x from the watermelon slice to the money-changer at the fruit stall, roll 2 degrees, ease in-out.
Character: knocks twice on a whole watermelon, tilts head, smug nod. Flat 2D. No cuts.
```

### P16 — бирка SPECTAVIT
IMG:
```
<STYLE>
SHOT: close-up of HERO tying a small four-sided bone tag to a cloth sack of coins, the tag carved with "SPECTAVIT",
blue night, single oil lamp with warm bloom, warm light on the bone tag.
Camera: 50mm, slightly high angle, background softly blurred.
```
VID:
```
Camera: slow push-in 1.3x onto the tag, ease in-out. Character: pulls the knot tight, taps the tag. Lamp flickers. Flat 2D. No cuts.
```

### P17a / P17b — крыши → окно Плиния (first/last frame)
IMG A:
```
<STYLE>
SHOT: high wide shot over night rooftops of ancient Rome, terracotta tiles, warm lit windows, light fog, one window in the foreground glowing brighter,
blue night, moon, warm window light with bloom.
Camera: wide 24mm, high angle.
```
IMG B:
```
<STYLE>
SHOT: medium shot of PLINY (bald, white toga with purple stripe) at a wooden desk by an oil lamp, indignantly writing on a papyrus scroll that reads "ADVLTERINVS EMITVR", a single coin on the desk,
night interior, warm lamp key with bloom, blue moonlight from the window.
Camera: 35mm, eye-level.
```
VID:
```
Camera: crane down over the rooftops and fly through the glowing window into the room, ending on Pliny at the desk.
Character: Pliny scribbles and shakes his head. Flat 2D. Keep style. No cuts.
```

### P18 — панч
IMG:
```
<STYLE>
SHOT: close-up in a dark alley: HERO pouring a handful of shiny real denarii into the palm of FORGER (dark purple hood), holding up one fake coin to an oil lamp with a smug satisfied face,
blue night, warm lamp bloom lighting the hero's face and the coin, star glint on the fake coin.
Camera: 50mm, eye-level, background softly blurred.
```
VID:
```
Camera: slow push-in 1.15x, almost static, ease out.
Character: hands over coins, lifts the fake to the light, smug squint. Flat 2D. No cuts.
```

## Звук (кратко, 05 §3)
SFX: удар зубила с металлическим звоном (П2) · звонкий «дзинь» и глухой «тук» (П5, синхронно с кольцами) · хохот толпы (П5) · скрип весов (П8) · смена эмбиента день → вечерние цикады → ночь (П9–П10) · «вжух» на пролёте (П13, П17) · стук по арбузу (П15, рифма с П5). Музыка: пиццикато и маримба, напряжение на П10–П12, комедийный акцент на П18. Итог −14 LUFS.
