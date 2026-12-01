#!/usr/bin/env python3
"""Word-by-word captions in the measured channel style -> .ass file.

Input: word timings JSON. Accepted shapes:
  * transcribe.py output: {"segments":[{"words":[{"w","s","e"}, ...]}, ...]}
  * flat list: [{"w": "word", "s": 0.00, "e": 0.25}, ...]
Usage:
  captions.py words.json out.ass [--width 1080 --height 1920 --font "Montserrat Black"
                                  --size 64 --y 0.703 --max-words 2]

Style (measured on 20 reference shorts at 360x640, scaled to 1080x1920):
  - 1 word per caption, sometimes 2 (a short function word glues to the next word);
  - white, bold rounded geometric sans (Montserrat Black), ~95 px at 1080 wide (matched by overlay);
  - thin black outline ~5 px + small soft drop shadow, no box;
  - centred horizontally, line centre at ~70% of frame height;
  - no pop / bounce animation, hard switch on the word onset;
  - original casing and punctuation kept ("dimmer.", "Japan.", "pink,").
"""
import argparse, json, re

GLUE = {"a", "an", "the", "to", "of", "in", "on", "at", "by", "his", "her", "my", "your",
        "its", "their", "our", "no", "not", "so", "and", "but", "or", "is", "was", "be",
        "he", "she", "it", "we", "i", "you", "they", "for", "with", "every", "one", "two",
        # Russian short words that should not stand alone
        "в", "на", "с", "к", "у", "о", "и", "а", "но", "не", "по", "за", "из", "от", "до", "что", "как", "он", "она", "мы", "вы", "я"}


def load_words(path):
    d = json.load(open(path))
    if isinstance(d, dict):
        d = [w for s in d["segments"] for w in s["words"]]
    out = []
    for w in d:
        t = (w.get("w") or w.get("word") or "").strip()
        if t:
            out.append(dict(w=t, s=float(w.get("s", w.get("start"))), e=float(w.get("e", w.get("end")))))
    return out


def group(words, max_words=2, max_chars=14):
    groups, cur = [], []
    for w in words:
        cur.append(w)
        bare = re.sub(r"[^\w']", "", w["w"].lower())
        text = " ".join(x["w"] for x in cur)
        ends_clause = bool(re.search(r"[.,!?;:]$", w["w"]))
        glue = bare in GLUE and not ends_clause
        if ends_clause or len(cur) >= max_words or len(text) >= max_chars or not glue:
            groups.append(cur); cur = []
    if cur:
        groups.append(cur)
    return groups


def ts(t):
    t = max(0.0, t)
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("words"); ap.add_argument("out")
    ap.add_argument("--width", type=int, default=1080); ap.add_argument("--height", type=int, default=1920)
    ap.add_argument("--font", default="Montserrat Black")
    ap.add_argument("--size", type=int, default=0, help="font px; default 0.088*width (95 px at 1080)")
    ap.add_argument("--y", type=float, default=0.703, help="caption centre as fraction of height")
    ap.add_argument("--max-words", type=int, default=2)
    ap.add_argument("--end", type=float, default=0, help="video end time; last caption held until here")
    a = ap.parse_args()
    W, H = a.width, a.height
    size = a.size or round(0.088 * W)
    outline = max(2, round(W / 216)); shadow = max(1, round(W / 360))
    words = load_words(a.words)
    groups = group(words, a.max_words)
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Word,{a.font},{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,{outline},{shadow},5,20,20,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    x, y = W // 2, round(a.y * H)
    lines = []
    for i, g in enumerate(groups):
        start = g[0]["s"]
        if i + 1 < len(groups):
            end = groups[i + 1][0]["s"]
            if end - g[-1]["e"] > 0.6:  # long pause: don't hold the word over silence
                end = g[-1]["e"] + 0.25
        else:
            end = max(g[-1]["e"] + 0.3, a.end or 0)
        text = " ".join(w["w"] for w in g).replace("{", "(").replace("}", ")")
        lines.append(f"Dialogue: 0,{ts(start)},{ts(end)},Word,,0,0,0,,{{\\pos({x},{y})}}{text}")
    open(a.out, "w").write(head + "\n".join(lines) + "\n")
    print(f"{len(words)} words -> {len(groups)} captions -> {a.out}")


if __name__ == "__main__":
    main()
