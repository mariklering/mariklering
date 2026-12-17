"""Real-ESRGAN upscaler (official xinntao weights, loaded with spandrel).

Images:  python upscale.py INPUT [INPUT...] -o OUTDIR [-m MODEL] [-s SCALE]
Video:   python upscale.py clip.mp4 -o OUTDIR [-m realesr-general-x4v3] [-s 2]
INPUT may be a file or a folder. Run with the venv made by setup.sh.
"""
import argparse
import hashlib
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from spandrel import ModelLoader

BASE = "https://github.com/xinntao/Real-ESRGAN/releases/download/"
MODELS = {
    # name: (release path, sha256, native scale, what it is for)
    "RealESRGAN_x4plus": ("v0.1.0/RealESRGAN_x4plus.pth",
        "4fa0d38905f75ac06eb49a7951b426670021be3018265fd191d2125df9d682f1", 4, "photos, general (default)"),
    "RealESRGAN_x2plus": ("v0.2.1/RealESRGAN_x2plus.pth",
        "49fafd45f8fd7aa8d31ab2a22d14d91b536c34494a5cfe31eb5d89c2fa266abb", 2, "photos, 2x"),
    "RealESRGAN_x4plus_anime_6B": ("v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth",
        "f872d837d3c90ed2e05227bed711af5671a6fd1c9f7d7e91c911a61f155e99da", 4, "illustration, anime, flat art"),
    "realesr-general-x4v3": ("v0.2.5.0/realesr-general-x4v3.pth",
        "8dc7edb9ac80ccdc30c3a5dca6616509367f05fbc184ad95b731f05bece96292", 4, "small and fast; good for video"),
}
IMG_EXT = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tif", ".tiff"}
VID_EXT = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"}
CACHE = Path.home() / ".cache" / "real-esrgan" / "weights"


def weights(name):
    rel, sha, _, _ = MODELS[name]
    path = CACHE / Path(rel).name
    if not path.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        print(f"downloading {name} ...", file=sys.stderr)
        tmp = path.with_suffix(".part")
        urllib.request.urlretrieve(BASE + rel, tmp)
        tmp.rename(path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != sha:
        path.unlink()
        sys.exit(f"checksum mismatch for {name}; deleted, run again")
    return path


def load(name, device, half):
    model = ModelLoader().load_from_file(str(weights(name))).to(device).eval()
    if half:
        model.model.half()
    return model


@torch.inference_mode()
def run(model, img, tile, pad, device, half):
    """img: HxWx3 uint8 -> upscaled HxWx3 uint8 at the model's native scale, tiled."""
    s = model.scale
    x = torch.from_numpy(img).permute(2, 0, 1).float().div(255).unsqueeze(0).to(device)
    if half:
        x = x.half()
    _, _, h, w = x.shape
    if tile <= 0 or (h <= tile and w <= tile):
        out = model(x)
    else:
        out = torch.zeros((1, 3, h * s, w * s), dtype=x.dtype, device=device)
        for y0 in range(0, h, tile):
            for x0 in range(0, w, tile):
                y1, x1 = min(y0 + tile, h), min(x0 + tile, w)
                py0, px0 = max(y0 - pad, 0), max(x0 - pad, 0)
                py1, px1 = min(y1 + pad, h), min(x1 + pad, w)
                o = model(x[:, :, py0:py1, px0:px1])
                oy, ox = (y0 - py0) * s, (x0 - px0) * s
                out[:, :, y0 * s:y1 * s, x0 * s:x1 * s] = o[:, :, oy:oy + (y1 - y0) * s, ox:ox + (x1 - x0) * s]
    return (out.float().clamp(0, 1).squeeze(0).permute(1, 2, 0).mul(255).round().byte().cpu().numpy())


def upscale_image(model, src, dst, scale, args, device):
    im = Image.open(src)
    alpha = im.getchannel("A") if im.mode in ("RGBA", "LA") or "transparency" in im.info else None
    rgb = np.array(im.convert("RGB"))
    out = Image.fromarray(run(model, rgb, args.tile, args.tile_pad, device, args.half))
    target = (round(im.width * scale), round(im.height * scale))
    if out.size != target:
        out = out.resize(target, Image.LANCZOS)
    if alpha is not None:
        out.putalpha(alpha.resize(target, Image.LANCZOS))
    dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(dst)
    print(f"{src} -> {dst} ({im.width}x{im.height} -> {target[0]}x{target[1]})")


def upscale_video(model, src, outdir, scale, args, device):
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is required for video")
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        (t / "in").mkdir(); (t / "out").mkdir()
        subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(src), str(t / "in" / "%08d.png")], check=True)
        frames = sorted((t / "in").glob("*.png"))
        fps = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                              "stream=r_frame_rate", "-of", "csv=p=0", str(src)],
                             capture_output=True, text=True, check=True).stdout.strip()
        for i, f in enumerate(frames, 1):
            print(f"frame {i}/{len(frames)}", file=sys.stderr, end="\r")
            upscale_image(model, f, t / "out" / f.name, scale, args, device)
        dst = outdir / f"{src.stem}_{args.suffix}.mp4"
        outdir.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", fps, "-i", str(t / "out" / "%08d.png"),
                        "-i", str(src), "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-crf", "18",
                        "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", str(dst)], check=True)
        print(f"{src} -> {dst}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("inputs", nargs="*", type=Path)
    p.add_argument("-o", "--output", type=Path, default=Path("results"))
    p.add_argument("-m", "--model", default="RealESRGAN_x4plus", choices=MODELS)
    p.add_argument("-s", "--scale", type=float, help="final scale (default: the model's own)")
    p.add_argument("--suffix", default="out")
    p.add_argument("-t", "--tile", type=int, default=256, help="tile size, 0 = no tiling (more memory)")
    p.add_argument("--tile-pad", type=int, default=10)
    p.add_argument("--half", action="store_true", help="fp16 (GPU only)")
    p.add_argument("--list", action="store_true", help="list models")
    args = p.parse_args()
    if args.list or not args.inputs:
        for k, (_, _, s, d) in MODELS.items():
            print(f"{k:28} x{s}  {d}")
        return
    device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
    if device == "cpu":
        args.half = False
    model = load(args.model, device, args.half)
    scale = args.scale or model.scale
    files = []
    for i in args.inputs:
        files += sorted(f for f in i.iterdir() if f.suffix.lower() in IMG_EXT | VID_EXT) if i.is_dir() else [i]
    for f in files:
        if f.suffix.lower() in VID_EXT:
            upscale_video(model, f, args.output, scale, args, device)
        else:
            upscale_image(model, f, args.output / f"{f.stem}_{args.suffix}.png", scale, args, device)


if __name__ == "__main__":
    main()
