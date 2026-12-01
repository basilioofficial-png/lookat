#!/usr/bin/env python3
"""Assemble a vertical short from an edit decision list (EDL) with frame-accurate transitions.

Usage: assemble.py edit.json out.mp4 [--preview]   (--preview renders 540x960 fast)

edit.json:
{
  "fps": 30, "width": 1080, "height": 1920,
  "voice": "vo.wav",                    # narration (optional but normal)
  "music": "bed.mp3", "music_db": -22,  # optional bed, ducked under voice
  "sfx": [{"src": "whoosh.wav", "t": 3.1, "db": -6}],     # optional one-shots
  "captions": "captions.ass",           # from captions.py (optional)
  "loudness": -14,                      # integrated LUFS target
  "shots": [
    {"src": "clips/01.mp4", "in": 0.0, "dur": 3.4},
    {"src": "clips/02.png", "dur": 2.8, "move": "push", "zoom": [1.0, 1.25],
     "pan": [0.5, 0.45, 0.5, 0.40],     # still image -> animated camera (cx0, cy0, cx1, cy1 in 0..1)
     "grade": {"brightness": 0.0, "saturation": 1.0, "temperature": 6500},
     "transition": {"type": "dissolve", "frames": 5}}   # transition INTO this shot
  ]
}

Transition types (into a shot): cut | dissolve | flash (through white) | dip (through black)
| iris (circle open, telescope/pupil) | wipe_left | wipe_right | whip (directional blur slide)
| zoom (push-through). "frames" = overlap length at 30 fps (rulebook: dissolve 3-8, flash 2-4,
iris 4-5, whip 8-12). "dur" of each shot INCLUDES its outgoing overlap.
"""
import json, os, subprocess, sys, tempfile

XF = {"dissolve": "fade", "flash": "fadewhite", "dip": "fadeblack", "iris": "circleopen",
      "wipe_left": "wipeleft", "wipe_right": "wiperight", "whip": "hblur", "zoom": "zoomin"}


def shot_filter(i, s, W, H, fps):
    """Return (input args, filter chain producing [v{i}]) for one shot."""
    src, dur = s["src"], float(s["dur"])
    ext = os.path.splitext(src)[1].lower()
    g = s.get("grade", {})
    grade = ""
    if g:
        grade = (f",eq=brightness={g.get('brightness', 0)}:saturation={g.get('saturation', 1)}"
                 f":contrast={g.get('contrast', 1)}")
        if "temperature" in g:
            grade += f",colortemperature=temperature={g['temperature']}"
    base = f"fps={fps},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1"
    if ext in (".png", ".jpg", ".jpeg", ".webp"):
        n = max(1, round(dur * fps))
        z0, z1 = s.get("zoom", [1.0, 1.15])
        cx0, cy0, cx1, cy1 = s.get("pan", [0.5, 0.5, 0.5, 0.5])
        # ease-in-out (smoothstep) like the reference camera moves
        p = f"(on/{max(1, n - 1)})"; e = f"({p}*{p}*(3-2*{p}))"
        z = f"({z0}+({z1}-{z0})*{e})"
        cx = f"({cx0}+({cx1}-{cx0})*{e})"; cy = f"({cy0}+({cy1}-{cy0})*{e})"
        # upscale first so zoompan does not shimmer
        chain = (f"[{i}:v]scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
                 f"zoompan=z='{z}':x='iw*{cx}-iw/zoom/2':y='ih*{cy}-ih/zoom/2':d={n}:s={W}x{H}:fps={fps},"
                 f"setsar=1{grade},format=yuv420p,trim=duration={dur},setpts=PTS-STARTPTS,settb=1/{fps}[v{i}]")
        return ["-loop", "1", "-t", f"{dur + 1}", "-i", src], chain
    t0 = float(s.get("in", 0))
    chain = (f"[{i}:v]trim=start={t0}:duration={dur},setpts=PTS-STARTPTS,{base}{grade},"
             f"format=yuv420p,settb=1/{fps}[v{i}]")
    return ["-i", src], chain


def main():
    ed = json.load(open(sys.argv[1])); out = sys.argv[2]; preview = "--preview" in sys.argv
    fps = ed.get("fps", 30)
    W, H = (540, 960) if preview else (ed.get("width", 1080), ed.get("height", 1920))
    shots = ed["shots"]
    args, chains = [], []
    for i, s in enumerate(shots):
        a, c = shot_filter(i, s, W, H, fps); args += a; chains.append(c)
    acc, acc_len = "[v0]", float(shots[0]["dur"])
    for i in range(1, len(shots)):
        tr = shots[i].get("transition", {"type": "cut"})
        typ = tr.get("type", "cut"); fr = int(tr.get("frames", 1))
        lab = f"[x{i}]"
        if typ == "cut" or fr <= 1:
            chains.append(f"{acc}[v{i}]concat=n=2:v=1:a=0,settb=1/{fps}{lab}")
            acc_len += float(shots[i]["dur"])
        else:
            d = fr / fps
            chains.append(f"{acc}[v{i}]xfade=transition={XF[typ]}:duration={d:.4f}:offset={acc_len - d:.4f}{lab}")
            acc_len += float(shots[i]["dur"]) - d
        acc = lab
    vout = acc
    caps = ed.get("captions")
    if caps:
        fontsdir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "fonts")
        fd = f":fontsdir='{fontsdir}'" if os.path.isdir(fontsdir) else ""
        chains.append(f"{vout}subtitles='{os.path.abspath(caps)}'{fd}[vc]"); vout = "[vc]"
    # ---- audio: voice (+ optional music bed ducked under the voice) + one-shot sfx -> loudnorm
    k = len(shots); parts = []
    has_v, has_m = bool(ed.get("voice")), bool(ed.get("music"))
    fmt = "aresample=48000,aformat=channel_layouts=stereo"
    if has_v:
        args += ["-i", ed["voice"]]
        chains.append(f"[{k}:a]{fmt}" + (",asplit=2[vo][vosc]" if has_m else "[vo]")); k += 1
        parts.append("[vo]")
    if has_m:
        args += ["-stream_loop", "-1", "-i", ed["music"]]
        chains.append(f"[{k}:a]{fmt},volume={ed.get('music_db', -22)}dB[mu]"); k += 1
        if has_v:
            chains.append("[mu][vosc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[mud]")
            parts.append("[mud]")
        else:
            parts.append("[mu]")
    for j, fx in enumerate(ed.get("sfx", [])):
        args += ["-i", fx["src"]]
        ms = int(float(fx["t"]) * 1000)
        chains.append(f"[{k}:a]{fmt},volume={fx.get('db', -6)}dB,adelay={ms}|{ms}[fx{j}]"); k += 1
        parts.append(f"[fx{j}]")
    aout = None
    if parts:
        chains.append(f"{''.join(parts)}amix=inputs={len(parts)}:normalize=0:duration=longest,"
                      f"apad,loudnorm=I={ed.get('loudness', -14)}:TP=-1.5:LRA=11[aout]")
        aout = "[aout]"
    fc = ";\n".join(chains)
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:
        f.write(fc); fpath = f.name
    cmd = ["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *args, "-filter_complex_script", fpath,
           "-map", vout]
    if aout:
        cmd += ["-map", aout, "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-t", f"{acc_len:.3f}", "-r", str(fps), "-c:v", "libx264", "-preset", "veryfast" if preview else "medium",
            "-crf", "20" if not preview else "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]
    r = subprocess.run(cmd)
    if r.returncode:
        print("filter graph was:\n" + fc, file=sys.stderr); sys.exit(r.returncode)
    print(f"rendered {out}: {acc_len:.2f}s, {len(shots)} shots")


if __name__ == "__main__":
    main()
