#!/usr/bin/env bash
# Prepares Real-ESRGAN: a Python venv with CPU (or CUDA) PyTorch + spandrel.
# Idempotent. Weights are downloaded on first use by upscale.py.
# Usage: bash setup.sh [--cuda]
set -euo pipefail

VENV="${REAL_ESRGAN_HOME:-$HOME/.cache/real-esrgan}/venv"
INDEX="https://download.pytorch.org/whl/cpu"
[ "${1:-}" = "--cuda" ] && INDEX="https://download.pytorch.org/whl/cu124"

if [ ! -x "$VENV/bin/python" ]; then
  python3 -m venv "$VENV"
fi
"$VENV/bin/python" -m pip install -q --upgrade pip
"$VENV/bin/python" -m pip install -q --index-url "$INDEX" torch torchvision
"$VENV/bin/python" -m pip install -q spandrel pillow numpy
"$VENV/bin/python" -c "import torch, spandrel; print('ok: torch', torch.__version__, '| cuda', torch.cuda.is_available())"
echo "venv: $VENV"
