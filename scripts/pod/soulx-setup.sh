#!/usr/bin/env bash
# Install SoulX-Singer on an offrig job pod (the `jam` profile), pinned to what renders
# the exemplars locally. Safe to run again: each step checks before it works.
#
#   bash soulx-setup.sh        # from the folder offrig_put copied scripts/pod into
#
# Pinned: the SoulX-Singer commit, our one local patch, Python 3.11.18 through uv
# 0.13.13, the package set in soulx-requirements.txt (torch 2.13.0+cu129), and the
# weights by Hugging Face revision AND sha256. It ends by rendering nothing: it checks
# that torch sees the GPU and prints `soulx-setup ready`. See docs/vocal-offrig.md.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="${SOULX_ROOT:-/workspace/soulx}"
SOULX_REPO=https://github.com/Soul-AILab/SoulX-Singer.git
SOULX_COMMIT=81aeb3ae772c70093c3de74dc23c92d983801ae4
HF_REPO=Soul-AILab/SoulX-Singer
HF_REVISION=40493ad90286056c7a9095035164434a79daa8c9
MODEL_SHA256=447eaf41f91a6b6659d55e9ec3c9b809221724fb8592aebaec35a23751a5b500
UV_VERSION=0.13.13
PYTHON_VERSION=3.11.18
TORCH_INDEX=https://download.pytorch.org/whl/cu129

log() { echo "[soulx-setup $(date -u +%H:%M:%S)] $*"; }
export DEBIAN_FRONTEND=noninteractive
export UV_PYTHON_INSTALL_DIR=/workspace/uv-python UV_CACHE_DIR=/workspace/uv-cache
export HF_HOME="${HF_HOME:-/workspace/hf}"

if ! command -v git >/dev/null 2>&1; then
  log "installing git"
  apt-get update -qq && apt-get install -y -qq --no-install-recommends git >/dev/null
fi

log "SoulX-Singer at ${SOULX_COMMIT:0:7}"
if [ ! -d "$ROOT/.git" ]; then
  git clone --quiet "$SOULX_REPO" "$ROOT"
fi
git -C "$ROOT" cat-file -e "$SOULX_COMMIT^{commit}" 2>/dev/null || git -C "$ROOT" fetch --quiet origin
git -C "$ROOT" checkout --quiet --force "$SOULX_COMMIT"
git -C "$ROOT" apply "$HERE/soulx-audio-utils.patch"

log "Python $PYTHON_VERSION and packages"
python3 -m pip install --quiet --disable-pip-version-check --require-hashes -r /dev/stdin <<EOF
uv==${UV_VERSION} \
    --hash=sha256:27e52e46bbb9d6e50c7ddc04e8a836348d122fdd3a7b0a6b96c53ee75ea3d1d4 \
    --hash=sha256:282acd989aab172885143c209d8ecf3b5cce1d38a8756f243567853039f26dde \
    --hash=sha256:28571f3f3eba49401cf23bdcfd7ce5d35dd163ab091e0806b76dd4abf792cf9a \
    --hash=sha256:2e06e6c9c8e6bce94553379ef952214591acc88a9ecd126e9ebfea96da5aa746 \
    --hash=sha256:490f19f0d5ba33f72a1681d316c427c54ae30ce0ad3f45a41c456bc010c53fa4 \
    --hash=sha256:54d185565596e2334fb500ce27e427a3cac267ea43c3a68be35690fbcf1ff641 \
    --hash=sha256:625f07269f939662530f975d22d2f4c15eafbcdc6dc6ad048d919b8b0e0a7922 \
    --hash=sha256:7b692e532e5246ff64ebe32dbe02fa5e06f80ef4a24dae7a96b8da6abecf837d \
    --hash=sha256:aa6ea0be619c7513a4dfd2d8d85df9f66e00d7cc262d29e6523249b226f218e6 \
    --hash=sha256:ce3efdfd8ad9db1fc1f4a091695b9c8ad39451d75e4e780dc41e9ef066a932f4 \
    --hash=sha256:e0d6787ffa47f808d33644de5649c7b93d701eca1a0a43a5bf487c1ba2f4a03a \
    --hash=sha256:e6d16ba6143f566dcbc854393844962db22c713a8fe6281d396d3c11089a5165 \
    --hash=sha256:f277dce8e056d98dc9733acac201456456aaf048b439489ecaeb3d5d995adb36
EOF
if [ ! -x "$ROOT/.venv/bin/python" ]; then
  python3 -m uv venv --quiet --python "$PYTHON_VERSION" --python-preference only-managed "$ROOT/.venv"
fi
python3 -m uv pip install --quiet --python "$ROOT/.venv/bin/python" -r "$HERE/soulx-requirements.txt" \
  --extra-index-url "$TORCH_INDEX" --index-strategy unsafe-best-match

log "weights at revision ${HF_REVISION:0:7}"
W="$ROOT/pretrained_models/SoulX-Singer"
if ! echo "$MODEL_SHA256  $W/model.pt" | sha256sum --check --status 2>/dev/null; then
  "$ROOT/.venv/bin/python" - "$HF_REPO" "$HF_REVISION" "$W" <<'PY'
import sys
from huggingface_hub import hf_hub_download
repo, rev, out = sys.argv[1:]
for name in ("model.pt", "config.yaml"):
    hf_hub_download(repo, name, revision=rev, local_dir=out)
PY
fi
echo "$MODEL_SHA256  $W/model.pt" | sha256sum --check --quiet

"$ROOT/.venv/bin/python" - <<'PY'
import torch
assert torch.cuda.is_available(), "torch sees no GPU: the host driver is older than the CUDA 12.9 build"
print(f"torch {torch.__version__} CUDA {torch.version.cuda} on {torch.cuda.get_device_name(0)}")
PY
log "soulx-setup ready"
