#!/usr/bin/env python3
"""Frame-by-frame (every frame, native 30 fps) analysis of a short.

Per frame: luma mean / std (contrast) / p2 / p98, shadow & highlight fraction,
saturation, warm-cool balance, frame difference, HSV histogram distance and
global camera motion (dx, dy, zoom, roll) from tracked feature points.

Outputs into <outdir>/<slug>/:
  frames.csv   - one row per frame
  shots.json   - detected cuts / shots with per-shot stats and camera move label
  shots.jpg    - first / middle / last frame of every shot
  cuts_N.jpg   - every frame from c-4 .. c+3 around each cut (frame accurate)
"""
import csv, json, math, os, sys
import cv2
import numpy as np

FPS = 30.0


def frame_stats(bgr):
    ycc = cv2.cvtColor(bgr, cv2.COLOR_BGR2YCrCb)
    y = ycc[:, :, 0].astype(np.float32)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    b, g, r = [bgr[:, :, i].astype(np.float32) for i in range(3)]
    p2, p50, p98 = np.percentile(y, [2, 50, 98])
    return dict(
        luma=float(y.mean()), contrast=float(y.std()), p2=float(p2), p50=float(p50), p98=float(p98),
        shadows=float((y < 40).mean()), highlights=float((y > 220).mean()),
        sat=float(hsv[:, :, 1].mean()), warm=float((r - b).mean()),
        cr=float(ycc[:, :, 1].mean() - 128), cb=float(ycc[:, :, 2].mean() - 128),
        sharp=float(cv2.Laplacian(y, cv2.CV_32F).var()),
    )


def hsv_hist(bgr):
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    h = cv2.calcHist([hsv], [0, 1, 2], None, [16, 8, 8], [0, 180, 0, 256, 0, 256])
    return cv2.normalize(h, h).flatten()


def global_motion(prev_g, g, mask):
    pts = cv2.goodFeaturesToTrack(prev_g, maxCorners=400, qualityLevel=0.01, minDistance=7, mask=mask)
    if pts is None or len(pts) < 12:
        return None
    nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev_g, g, pts, None, winSize=(21, 21), maxLevel=3)
    good = st.ravel() == 1
    if good.sum() < 12:
        return None
    M, inl = cv2.estimateAffinePartial2D(pts[good], nxt[good], method=cv2.RANSAC, ransacReprojThreshold=2.0)
    if M is None:
        return None
    s = math.hypot(M[0, 0], M[1, 0])
    rot = math.degrees(math.atan2(M[1, 0], M[0, 0]))
    # translation of the frame centre (independent of zoom origin)
    h, w = g.shape
    cx, cy = w / 2, h / 2
    ncx = M[0, 0] * cx + M[0, 1] * cy + M[0, 2]
    ncy = M[1, 0] * cx + M[1, 1] * cy + M[1, 2]
    return dict(dx=float(ncx - cx), dy=float(ncy - cy), zoom=float(s), roll=float(rot),
                inliers=float(inl.mean()) if inl is not None else 0.0)


def label_move(rows):
    """Classify camera move of a shot from per-frame motion (px/frame at 360px width)."""
    if not rows:
        return "n/a", {}
    dx = np.array([r["dx"] for r in rows]); dy = np.array([r["dy"] for r in rows])
    z = np.array([r["zoom"] for r in rows]); ro = np.array([r["roll"] for r in rows])
    tot = dict(pan_px=float(dx.sum()), tilt_px=float(dy.sum()),
               zoom_total=float(np.prod(z)), roll_deg=float(ro.sum()),
               speed_px_s=float(np.hypot(dx, dy).mean() * FPS))
    # jitter: high-frequency residual after smoothing
    if len(dx) >= 7:
        k = np.ones(7) / 7
        jx = dx - np.convolve(dx, k, mode="same"); jy = dy - np.convolve(dy, k, mode="same")
        tot["jitter_px"] = float(np.hypot(jx, jy)[3:-3].std()) if len(dx) > 6 else 0.0
    else:
        tot["jitter_px"] = 0.0
    n = len(rows)
    lab = []
    zt = tot["zoom_total"]
    if zt > 1 + 0.004 * n ** 0.5 and zt > 1.02: lab.append(f"push-in x{zt:.2f}")
    elif zt < 1 - 0.004 * n ** 0.5 and zt < 0.98: lab.append(f"pull-out x{zt:.2f}")
    # content moves opposite to camera: content dx<0 => camera pans right
    if abs(tot["pan_px"]) > 12: lab.append(("pan R" if tot["pan_px"] < 0 else "pan L") + f" {abs(tot['pan_px']):.0f}px")
    if abs(tot["tilt_px"]) > 12: lab.append(("tilt/ped down" if tot["tilt_px"] < 0 else "tilt/ped up") + f" {abs(tot['tilt_px']):.0f}px")
    if abs(tot["roll_deg"]) > 1.0: lab.append(f"roll {tot['roll_deg']:+.1f}°")
    if tot["jitter_px"] > 0.35: lab.append(f"handheld/shake j={tot['jitter_px']:.2f}")
    return (", ".join(lab) if lab else "static/locked"), tot


def main(path, outdir):
    slug = os.path.splitext(os.path.basename(path))[0].replace(" [get-save.com]", "")
    od = os.path.join(outdir, slug); os.makedirs(od, exist_ok=True)
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frames, rows = [], []
    prev_g = prev_h = None
    hists = []
    mask = None
    i = 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        frames.append(f)
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        if mask is None:
            # ignore centre-low subtitle band (burned-in word captions) for motion
            mask = np.full(g.shape, 255, np.uint8)
            h = g.shape[0]
            mask[int(h * 0.64):int(h * 0.78), :] = 0  # burned-in word captions
        st = frame_stats(f)
        hh = hsv_hist(f); hists.append(hh)
        st["frame"] = i; st["t"] = round(i / FPS, 3)
        if prev_g is not None:
            st["diff"] = float(cv2.absdiff(g, prev_g).mean())
            st["hdist"] = float(cv2.compareHist(prev_h, hh, cv2.HISTCMP_BHATTACHARYYA))
            m = global_motion(prev_g, g, mask)
        else:
            st["diff"] = 0.0; st["hdist"] = 0.0; m = None
        st.update(m or dict(dx=0.0, dy=0.0, zoom=1.0, roll=0.0, inliers=0.0))
        st["tracked"] = m is not None
        rows.append(st)
        prev_g, prev_h = g, hh
        i += 1
    n = len(rows)

    # ---- cut detection: histogram jump that stands out from local neighbourhood
    hd = np.array([r["hdist"] for r in rows]); df = np.array([r["diff"] for r in rows])
    inl = np.array([r["inliers"] for r in rows])
    cuts = []
    for k in range(1, n):
        lo, hi = max(1, k - 8), min(n, k + 9)
        neigh = np.delete(hd[lo:hi], k - lo)
        base = np.median(neigh) if len(neigh) else 0
        score = hd[k] - base
        if (score > 0.22 and df[k] > 12) or (score > 0.12 and df[k] > 20 and inl[k] < 0.5):
            if cuts and k - cuts[-1] < 4:  # keep strongest within 4 frames
                if hd[k] > hd[cuts[-1]]:
                    cuts[-1] = k
                continue
            cuts.append(k)
    # ---- soft transitions (dissolves / whips): distance between frames k-6 and k+6
    D = np.zeros(n)
    for k in range(6, n - 6):
        D[k] = cv2.compareHist(hists[k - 6], hists[k + 6], cv2.HISTCMP_BHATTACHARYYA)
    soft = []
    for k in range(6, n - 6):
        lo, hi = max(6, k - 20), min(n - 6, k + 21)
        base = np.median(D[lo:hi])
        if D[k] - base > 0.25 and D[k] == D[max(6, k - 6):k + 7].max():
            if any(abs(k - c) <= 7 for c in cuts) or any(abs(k - c) <= 7 for c in soft):
                continue
            soft.append(k)
    sharp = np.array([r["sharp"] for r in rows])

    def classify(k, is_hard):
        w0, w1 = max(1, k - 8), min(n - 1, k + 8)
        elev = [j for j in range(w0, w1 + 1) if hd[j] > 0.06 and df[j] > 4]
        span = (max(elev) - min(elev) + 1) if elev else 1
        ref = np.median(np.r_[sharp[max(0, k - 14):max(1, k - 8)], sharp[min(n - 1, k + 8):min(n, k + 14)]])
        sdrop = float(sharp[w0:w1 + 1].min() / ref) if ref > 0 else 1.0
        mot = float(np.mean([math.hypot(rows[j]["dx"], rows[j]["dy"]) for j in range(w0, w1 + 1)]))
        if is_hard:
            if sdrop < 0.45 and span >= 3:
                kind = "hard cut + motion-blur whip"
            elif lum[k] > 200 or lum[k - 1] > 200:
                kind = "cut via flash"
            else:
                kind = "hard cut"
        else:
            if sdrop < 0.45 and mot > 6:
                kind = "whip/blur transition"
            elif sdrop < 0.6:
                kind = "dissolve with blur"
            else:
                kind = "dissolve/crossfade"
        return dict(frame=k, t=round(k / FPS, 2), kind=kind, span_frames=int(span),
                    sharp_drop=round(sdrop, 2), motion_px=round(mot, 1))

    lum = np.array([r["luma"] for r in rows])
    transitions = sorted([classify(c, True) for c in cuts] + [classify(c, False) for c in soft],
                         key=lambda x: x["frame"])
    cuts = sorted(cuts + soft)
    for c in cuts:
        rows[c]["cut"] = 1
    near = set()
    for c in cuts:
        near.update(range(c - 4, c + 5))

    # flash / fade events
    events = []
    for k in range(2, n - 2):
        if lum[k] - max(lum[k - 2], lum[k + 2]) > 25:
            events.append(dict(frame=k, t=round(k / FPS, 2), type="flash/white-pop", luma=round(lum[k], 1)))
        if lum[k] < 12 and (lum[k - 2] > 25 or lum[k + 2] > 25):
            events.append(dict(frame=k, t=round(k / FPS, 2), type="dip-to-black", luma=round(lum[k], 1)))

    bounds = [0] + cuts + [n]
    shots = []
    for a, b in zip(bounds[:-1], bounds[1:]):
        seg = rows[a:b]
        mv_rows = [r for r in seg[1:] if r["tracked"] and r["inliers"] >= 0.4 and r["frame"] not in near]
        label, tot = label_move(mv_rows)
        def avg(key): return round(float(np.mean([r[key] for r in seg])), 2)
        shots.append(dict(
            idx=len(shots) + 1, start=a, end=b - 1, t0=round(a / FPS, 2), t1=round(b / FPS, 2),
            frames=b - a, dur_s=round((b - a) / FPS, 2), camera=label,
            **{k: round(v, 3) for k, v in tot.items()},
            luma=avg("luma"), contrast=avg("contrast"), p2=avg("p2"), p98=avg("p98"),
            shadows=avg("shadows"), highlights=avg("highlights"), sat=avg("sat"), warm=avg("warm"),
            luma_drift=round(seg[-1]["luma"] - seg[0]["luma"], 1),
            track_ratio=round(len(mv_rows) / max(1, len(seg) - 1), 2),
        ))

    with open(os.path.join(od, "frames.csv"), "w", newline="") as fh:
        keys = ["frame", "t", "luma", "contrast", "p2", "p50", "p98", "shadows", "highlights", "sat", "warm",
                "cr", "cb", "sharp", "diff", "hdist", "dx", "dy", "zoom", "roll", "inliers", "tracked", "cut"]
        w = csv.DictWriter(fh, fieldnames=keys, extrasaction="ignore"); w.writeheader()
        for r in rows:
            w.writerow({k: (round(r[k], 4) if isinstance(r.get(k), float) else r.get(k, 0)) for k in keys})

    summary = dict(file=os.path.basename(path), fps=fps, frames=n, duration=round(n / FPS, 2),
                   width=frames[0].shape[1], height=frames[0].shape[0],
                   n_shots=len(shots), avg_shot_s=round(n / FPS / len(shots), 2),
                   luma_mean=round(float(lum.mean()), 1),
                   contrast_mean=round(float(np.mean([r["contrast"] for r in rows])), 1),
                   events=events, transitions=transitions, shots=shots)
    json.dump(summary, open(os.path.join(od, "shots.json"), "w"), indent=1, ensure_ascii=False)

    # ---- visual sheets
    H, W = frames[0].shape[:2]
    tw, th = 180, 320

    def thumb(k, label):
        t = cv2.resize(frames[k], (tw, th), interpolation=cv2.INTER_AREA)
        cv2.rectangle(t, (0, 0), (tw, 18), (0, 0, 0), -1)
        cv2.putText(t, label, (3, 13), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 255, 255), 1, cv2.LINE_AA)
        return t

    tiles = []
    for s in shots:
        a, b = s["start"], s["end"]
        for k, tag in ((a, "in"), ((a + b) // 2, "mid"), (b, "out")):
            tiles.append(thumb(k, f"S{s['idx']} {tag} f{k} {k/FPS:.2f}s"))
    cols = 9
    while len(tiles) % cols: tiles.append(np.zeros((th, tw, 3), np.uint8))
    grid = np.vstack([np.hstack(tiles[r:r + cols]) for r in range(0, len(tiles), cols)])
    # split tall sheets
    rows_per = 4 * th
    for p, y0 in enumerate(range(0, grid.shape[0], rows_per)):
        cv2.imwrite(os.path.join(od, f"shots_{p+1}.jpg"), grid[y0:y0 + rows_per], [cv2.IMWRITE_JPEG_QUALITY, 85])

    ctiles = []
    for c in cuts:
        for k in range(c - 4, c + 4):
            if 0 <= k < n:
                tag = ">CUT" if k == c else ""
                ctiles.append(thumb(k, f"f{k} {k/FPS:.2f}s{tag}"))
            else:
                ctiles.append(np.zeros((th, tw, 3), np.uint8))
    if ctiles:
        cw, ch = 120, 213
        ctiles = [cv2.resize(t, (cw, ch)) for t in ctiles]
        strips = [np.hstack(ctiles[r:r + 8]) for r in range(0, len(ctiles), 8)]
        per = 8
        for p, s0 in enumerate(range(0, len(strips), per)):
            cv2.imwrite(os.path.join(od, f"cuts_{p+1}.jpg"), np.vstack(strips[s0:s0 + per]), [cv2.IMWRITE_JPEG_QUALITY, 85])
    print(f"{slug}: {n} frames, {len(shots)} shots, {len(events)} events")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
