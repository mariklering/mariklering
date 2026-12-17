---
name: real-esrgan
description: Upscale and sharpen images and video with Real-ESRGAN (official xinntao weights, run locally). Use when the user wants to enlarge a photo, raise resolution, sharpen a blurry or pixelated image, restore a low-res logo or illustration, or upscale a video clip ("aumentar resolução", "melhorar nitidez", "upscale").
---

# Real-ESRGAN

Local AI super-resolution from https://github.com/xinntao/Real-ESRGAN (BSD-3-Clause, see `LICENSE-Real-ESRGAN`).
The official `realesrgan` pip package no longer builds on current Python, so this skill loads the same
official `.pth` weights with [spandrel](https://github.com/chaiNNer-org/spandrel). Output is the same network.

## Setup (once per machine)

```bash
bash .claude/skills/real-esrgan/scripts/setup.sh          # CPU / Apple Silicon
bash .claude/skills/real-esrgan/scripts/setup.sh --cuda   # NVIDIA GPU
```

It creates a venv at `~/.cache/real-esrgan/venv` (override with `REAL_ESRGAN_HOME`). Model weights are
downloaded on first use to `~/.cache/real-esrgan/weights` and checked against their SHA-256.

## Use

```bash
PY=~/.cache/real-esrgan/venv/bin/python
S=.claude/skills/real-esrgan/scripts/upscale.py

$PY $S photo.jpg -o results                        # 4x, general model
$PY $S photo.jpg -o results -s 2                   # final 2x
$PY $S folder/ -o results                          # every image in a folder
$PY $S logo.png -o results -m RealESRGAN_x4plus_anime_6B   # flat art, illustration, logos
$PY $S clip.mp4 -o results -m realesr-general-x4v3 -s 2    # video (needs ffmpeg), keeps audio
$PY $S --list                                      # models
```

Outputs are PNG named `<name>_out.png` (`--suffix` changes it); transparency is kept. Video is
re-encoded H.264 CRF 18 with the original audio copied.

## Choosing a model

| Model | For |
|---|---|
| `RealESRGAN_x4plus` (default) | photos, general images |
| `RealESRGAN_x2plus` | photos, when 2x is enough |
| `RealESRGAN_x4plus_anime_6B` | illustrations, anime, flat graphics, logos |
| `realesr-general-x4v3` | small and fast; first choice for video |

## Notes

- On CPU a 500px image takes a few seconds; video is frame by frame and slow on CPU (a 10 s 720p clip
  can take a long time). Try a short excerpt first, or use a GPU.
- Out-of-memory: lower `--tile` (default 256). On a GPU, `--half` uses fp16.
- Faces in photos can look waxy; Real-ESRGAN does not do face restoration (upstream uses GFPGAN for that).
- Show the user a before/after comparison when the result matters.
