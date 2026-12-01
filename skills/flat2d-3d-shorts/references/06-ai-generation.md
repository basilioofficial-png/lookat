# 06. Производство картинки через ИИ-генерацию (кадры → видео)

Подходит любой связки «картинка-генератор + image-to-video»: Higgsfield, Kling, Veo, Runway, Luma, Midjourney/Flux/Nano Banana для кадров. Промпты — на английском.

## Оглавление
1. Пайплайн
2. Якоря стиля (style anchor)
3. Лист персонажа
4. Промпт ключевого кадра (шаблон)
5. Промпт движения (image-to-video)
6. Переходы через генерацию
7. Консистентность
8. Частые дефекты и как чинить
9. Запасной путь: аниматик из статичных кадров

---

## 1. Пайплайн

1. **Стиль-якорь**: 1–3 эталонных кадра мира + фиксированный текстовый блок (ниже). Генерировать всё с ним.
2. **Лист персонажа** для каждого героя (фронт, ¾, спина-изнанка, 6 выражений лица) на нейтральном фоне.
3. **Ключевые кадры**: по одному на план из шот-листа (иногда 2: первый и последний кадр для пролётов/трансформаций).
4. **Image-to-video**: 3–6 с на план, промпт движения камеры + действие персонажа. Генерировать 2–4 варианта, брать лучший.
5. **Отбор и подрезка**: брать участок без артефактов; длина плана = длина фразы + перекрытие перехода.
6. **Монтаж**: `scripts/assemble.py` (переходы в кадрах, субтитры, звук).
7. **Контроль**: `scripts/qa.py` против целевых цифр (07-qa-checklist.md).

## 2. Якоря стиля

Вставлять в каждый промпт кадра (адаптируя локацию). В документах шот-листа не повторяй блок целиком: определи его один раз как `<STYLE>`, персонажей как `<CHAR:имя>` (из листа персонажа), и пиши промпты с этими плейсхолдерами; при отправке в генератор подставляй полный текст.

```
STYLE: flat 2D cartoon stick-figure characters composited inside a vibrant stylized 3D world.
Characters: big round white heads, simple dot eyes and line eyebrows, capsule-shaped colored bodies,
thin black stick legs and arms, clean dark outline about 0.7% of frame width, flat fills, no 3D shading
on characters, slightly tinted by scene light. World: stylized 3D render, toy-like clean shapes,
saturated colors, soft global illumination, thin ink outlines on props, cel-shaded look,
volumetric light, gentle atmospheric haze, shallow depth of field on background.
Vertical 9:16 composition, character mid-frame, lower 30% of frame kept readable for captions.
Lifted blacks, no pure black, no clipped large areas, rich color.
```

Негатив: `photorealistic people, 3D character shading, anime, realistic skin, extra limbs, text overlays, watermark, logo, subtitles, blurry character, low saturation, pure black shadows`.

## 3. Лист персонажа

```
Character sheet, flat 2D cartoon stick figure: round white head, <hair/hat>, <body color> capsule body
wearing <outfit detail>, thin black stick legs and arms, dark outline, flat colors.
Views: front, three-quarter, back (back side is plain white card). Expressions: neutral, smug,
shocked (ring eyes), angry (furrowed brows, gritted teeth), laughing, sweating. Plain light grey background.
```
Уникальный силуэт: головной убор/причёска + цвет тела. Антагонист контрастен по цвету герою.

## 4. Промпт ключевого кадра (шаблон)

```
<STYLE ANCHOR>
SHOT: <крупность: close-up / medium / wide / top-down> of <персонаж из листа> <действие> with <ключевой предмет>
in <локация, эпоха>, <время суток и свет: e.g. golden sunset, long soft shadows, warm key from left;
or blue night, single warm lantern with bloom, fog>.
Character casts a soft <color> contact shadow on <surface>, lit by the scene (<tint>).
In-world text: "<NUMBER/SIGN>" painted on <prop>.
Camera: <lens: wide 24mm / normal 35mm>, <angle: low / eye-level / high>, background softly out of focus.
```

Время суток — по 03 §5. Числа и ключевые слова — надписями в мире (03 §8).

## 5. Промпт движения (image-to-video)

```
Camera: slow smooth push-in (about 1.2x over the shot), slight roll 2 degrees, ease in and out, no shake.
Character: <одно действие: pours oil steadily / slams hammer twice / turns head and smirks>,
2D cartoon animation, the flat character stays flat and faces camera.
Environment: <ambient motion: waves roll, flags flutter, rain falls, candle flickers>.
Keep style, colors and lighting unchanged. No cuts.
```

Словарь движений (03/04):
- `slow push-in 1.2x` · `fast punch-in to close-up` · `pull-back reveal to wide shot` · `crane up to top-down view` ·
  `crane down through the roof into the room` · `fly through the window` · `orbit around the machine` ·
  `follow the cannonball in flight` · `whip pan right with motion blur` · `handheld coaster-ride camera, 20° roll` (только экшен).
- Смена времени суток внутри плана: `light transitions from afternoon to sunset over the shot, sky turns pink-orange`.

## 6. Переходы через генерацию

- **Пролёт сквозь объект**: сгенерировать кадр A (снаружи у окна) и кадр B (внутри), использовать режим first/last frame: `camera flies through the window into the room`.
- **Match-dissolve по форме**: сделать конец плана 1 и начало плана 2 с одинаковой формой в одном месте кадра (кольцо ↔ кольцо), соединить наплывом 3–10 кадров в монтаже.
- **Наезд в предмет → новая сцена**: план 1 заканчивается наездом, предмет заполняет кадр; план 2 начинается крупно с похожего пятна и отъезжает.
- **Шторка дымом/пылью**: сгенерировать конец плана с облаком на весь кадр, начало следующего — облако рассеивается.
- Всё остальное (наплывы, вспышки, ирис, склейки) — в монтаже `assemble.py`.

## 7. Консистентность

- Один и тот же стиль-якорь и лист персонажа во всех кадрах; seed/reference image фиксировать.
- Тот же ракурс-«якорь» для сцен в одной локации (пары планов с match во времени генерировать из одного кадра со сменой света).
- Персонажа проверять на каждом кадре: плоский, контур на месте, нет объёмного шейдинга, количество конечностей.
- Цветовой режим (03 §5) прописывать словами и держать между соседними планами одной сцены.

## 8. Частые дефекты

| Дефект | Лечение |
|---|---|
| Персонаж становится объёмным/реалистичным | усилить «flat 2D, stays flat, outline», уменьшить силу движения, добавить reference |
| Камера стоит / дёргается | явный `slow smooth push-in`, `no shake`; или сделать движение в монтаже (zoompan по кадру) |
| Мир «плывёт», морфинг | короче план (2–3 с), меньше действий в одном промпте |
| Кириллица в кадре искажена | не генерировать русские буквы в кадре: цифры/символы/латиница в генерации, русское слово — вклейкой в монтаже (03 §8) |
| Текст в мире превращается в кашу | вписывать надпись на этапе картинки, крупно и коротко; при необходимости — вклеить в монтаже как трекнутую надпись |
| Нет тени/тонировки | дописать в промпт кадра тень и цвет света; при сборке — подкрасить (`grade`) |

## 9. Запасной путь: аниматик из статичных кадров

Если генерации видео нет: только ключевые кадры + движение камеры в монтаже. В `edit.json` для `.png`:
```
{"src": "frames/05.png", "dur": 3.4, "zoom": [1.0, 1.25], "pan": [0.5, 0.5, 0.5, 0.42],
 "transition": {"type": "dissolve", "frames": 5}}
```
Плавный наезд с ease по каждому кадру даёт ритм и камеру эталона; персонажи при этом не анимированы — использовать 2–3 кадра на фразу (смена позы/выражения жёсткой склейкой).
