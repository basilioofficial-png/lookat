#!/usr/bin/env python3
"""QA a finished short against the reference ranges measured on 20 channel shorts.

Usage: qa.py video.mp4 [--words words.json] [--work /tmp/qa]
Runs analyze.py (every frame) + loudness, then prints PASS/WARN per metric.
Target ranges = min..max of the 20 reference shorts (5-95 pct, rounded) (see references/07-qa-checklist.md).
"""
import argparse, csv, json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))

TARGETS = {  # metric: (low, high, note)
    "duration_s": (40, 67, "ролик 40-67 с"),
    "luma_mean": (85, 137, "средняя яркость ~111"),
    "contrast_mean": (43, 62, "std Y ~50"),
    "p2_median": (8, 52, "чёрные приподняты ~29"),
    "p98_median": (210, 251, "белая точка ~231"),
    "highlights_pct": (1.5, 11.5, "пересвет Y>220 ~5%"),
    "sat_mean": (70, 165, "насыщенность ~116"),
    "moving_frames_pct": (80, 100, "камера движется почти всегда"),
    "shake_px_1080": (0, 3.0, "без тряски на обычных планах"),
    "transitions_per_min": (8, 32, "авто-детектор: ~20/мин у эталонов (с ложными)"),
    "loudness_lufs": (-15.5, -13.0, "-14 LUFS"),
    "speech_start_s": (0, 0.15, "речь с кадра 0"),
    "wpm": (190, 240, "EN ~220 слов/мин (RU 160-185)"),
}


def run_analyze(video, work):
    subprocess.run([sys.executable, "-I", os.path.join(HERE, "analyze.py"), video, work], check=True)
    slug = os.path.splitext(os.path.basename(video))[0].replace(" [get-save.com]", "")
    return os.path.join(work, slug)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--words")
    ap.add_argument("--work", default="/tmp/qa_shorts"); ap.add_argument("--wpm-range", default="")
    a = ap.parse_args()
    d = run_analyze(a.video, a.work)
    S = json.load(open(os.path.join(d, "shots.json")))
    rows = list(csv.DictReader(open(os.path.join(d, "frames.csv"))))
    f = lambda k: np.array([float(r[k]) for r in rows])
    W = S["width"]
    tracked = np.array([r["tracked"] == "True" for r in rows])
    z, dx, dy = f("zoom"), f("dx"), f("dy")
    moving = tracked & ((np.abs(z - 1) > 0.0008) | (np.hypot(dx, dy) > 0.15 * W / 360))
    jit = [s.get("jitter_px", 0) * 1080 / W for s in S["shots"] if s["frames"] > 20]
    M = {
        "duration_s": S["duration"],
        "luma_mean": f("luma").mean(), "contrast_mean": f("contrast").mean(),
        "p2_median": np.median(f("p2")), "p98_median": np.median(f("p98")),
        "highlights_pct": f("highlights").mean() * 100, "sat_mean": f("sat").mean(),
        "moving_frames_pct": moving[tracked].mean() * 100 if tracked.any() else 0,
        "shake_px_1080": float(np.median(jit)) if jit else 0,
        "transitions_per_min": len(S["transitions"]) / S["duration"] * 60,
    }
    r = subprocess.run(["ffmpeg", "-nostdin", "-i", a.video, "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    I = [l for l in r.splitlines() if l.strip().startswith("I:")]
    if I:
        M["loudness_lufs"] = float(I[-1].split()[1])
    if a.words:
        wd = json.load(open(a.words))
        ws = [w for s in wd["segments"] for w in s["words"]] if isinstance(wd, dict) else wd
        M["speech_start_s"] = float(ws[0]["s"])
        M["wpm"] = len(ws) / (ws[-1]["e"] - ws[0]["s"]) * 60
    if a.wpm_range:
        lo, hi = map(float, a.wpm_range.split("-")); TARGETS["wpm"] = (lo, hi, "заданный диапазон")
    print(f"\nQA {os.path.basename(a.video)}  ({S['frames']} кадров, {S['n_shots']} авто-планов)\n")
    bad = 0
    for k, (lo, hi, note) in TARGETS.items():
        if k not in M:
            continue
        v = M[k]; ok = lo <= v <= hi; bad += not ok
        print(f"{'PASS' if ok else 'WARN'}  {k:22} {v:8.2f}   цель {lo}..{hi}  ({note})")
    kinds = {}
    for t in S["transitions"]:
        kinds[t["kind"]] = kinds.get(t["kind"], 0) + 1
    print("\nТипы переходов (авто, проверять глазами по cuts_*.jpg):", kinds)
    print(f"Листы для визуальной проверки: {d}/shots_*.jpg, {d}/cuts_*.jpg")
    print(f"\nИтого: {len([k for k in TARGETS if k in M]) - bad} PASS, {bad} WARN")


if __name__ == "__main__":
    main()
