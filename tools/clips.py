import sys, subprocess, cv2, numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
import os; os.makedirs(OUT, exist_ok=True)

CLIPS = {
  'hero': (['landscape-1', 'road-1', 'music-1', 'desert-1', 'street-3'], 2.6, (1280, 720)),
  'music-video': (['music-1', 'music-2', 'event-2'], 2.2, (960, 540)),
  'short-film': (['road-1', 'road-2', 'interior-1'], 2.2, (960, 540)),
  'narrative': (['interior-1', 'interior-2', 'street-3'], 2.2, (960, 540)),
  'model': (['model-1', 'fashion-4', 'model-2'], 2.2, (960, 540)),
  'fashion-film': (['fashion-4', 'fashion-1', 'model-1'], 2.2, (960, 540)),
  'commercial': (['product-3', 'product-2', 'lifestyle-1'], 2.2, (960, 540)),
  'documentary': (['desert-1', 'desert-2', 'landscape-2'], 2.2, (960, 540)),
  'event-film': (['event-2', 'event-1', 'wedding-1'], 2.2, (960, 540)),
  'experimental': (['streaks-1', 'streaks-2', 'concept-1'], 2.2, (960, 540)),
}
FPS = 24

def cover(img, W, H, scale, dx, dy):
    h, w = img.shape[:2]
    s = max(W/w, H/h)*scale
    M = np.float32([[s, 0, W/2 - w*s/2 + dx], [0, s, H/2 - h*s/2 + dy]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

for name, (imgs, seg, (W, H)) in CLIPS.items():
    frames_per = int(seg*FPS); xf = int(0.6*FPS)
    srcs = []
    for n in imgs:
        im = cv2.imread(f'{SRC}/{n}.jpg'); h, w = im.shape[:2]
        k = max(W*1.25/w, H*1.25/h)
        srcs.append(cv2.resize(im, (int(w*k)+1, int(h*k)+1), interpolation=cv2.INTER_AREA))
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', f'{OUT}/{name}.mp4'], stdin=subprocess.PIPE)
    def frame(i, t):
        d = 1 if i % 2 == 0 else -1
        return cover(srcs[i], W, H, 1.0/1.25*(1.0 + 0.08*t), d*(t-0.5)*W*0.03, 0)
    n = len(srcs)
    total = n*frames_per
    for f in range(total):
        i = f // frames_per; t = (f % frames_per)/frames_per
        fr = frame(i, t*0.85 + 0.0)
        into = f % frames_per
        if into >= frames_per - xf:  # crossfade to next (loops to first)
            j = (i+1) % n; a = (into-(frames_per-xf))/xf
            fr = cv2.addWeighted(fr, 1-a, frame(j, 0.0 + 0.0), a, 0)
        p.stdin.write(fr.tobytes())
    p.stdin.close(); p.wait(); print(name, os.path.getsize(f'{OUT}/{name}.mp4')//1024, 'KB')
