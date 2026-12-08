#!/usr/bin/env bash
# Finetune Arc — recovery: finish the main run's stage3 (P4 merge + GGUF for
# seeds 13/42/271) after the cmake/torch-clobber crash, then print the main
# completion marker that releases pod_run_extra.sh.
#
# Fixes applied here, in order:
#   1. restore CUDA torch (llama.cpp convert requirements installed 2.11.0+cpu)
#   2. apt cmake, build llama-quantize
#   3. stage3 exports using the existing selection-report.json
#   4. verify CUDA torch one final time BEFORE printing the marker (the extra
#      seeds train immediately after it)
set -euo pipefail

ARC=/workspace/arc
SCRIPTS=$ARC/scripts
RUNS=$ARC/runs
ART=$ARC/artifacts
SEEDS=(13 42 271)
export HF_HOME=/workspace/hf
export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True

echo "=== [recover1] restore CUDA torch ==="
python - <<'EOF' || NEED_TORCH=1
import torch, sys
sys.exit(0 if (torch.cuda.is_available() and "+cpu" not in torch.__version__) else 1)
EOF
if [ "${NEED_TORCH:-0}" = "1" ]; then
  pip install -q --no-deps --force-reinstall --require-hashes \
    --index-url https://download.pytorch.org/whl/cu129 -r /dev/stdin <<'EOF'
torch==2.13.0+cu129 \
    --hash=sha256:18cfc14da9a0f3e00788ca0ebf43c4a0a7d357110cedfb21f13a3f59b780c464 \
    --hash=sha256:3953bf62bb7c5a063dcccb30e962b0e0eb08b225c82bae771c67840a0fb08fc7 \
    --hash=sha256:4ee86fc2f4af36642751b95fecc7ba4ad18283f010c5a841208ecd850c22d48a \
    --hash=sha256:545c1ecc90e0fb13a94a51ea9e82d03aaf416fa78fc8efe43be64cf93e7bc0fa \
    --hash=sha256:5c124d56643dafa7776675d848a73ef9c08d9e891d75c936c828006f3ef10c7e \
    --hash=sha256:6e3bcf183e3096db45bf539dc21f820963074986ece7a56550714f12863c76af \
    --hash=sha256:73566636b27bd0bf5cac5da75e3bde9fef285386ff3a79d2ac27d955af9214f7 \
    --hash=sha256:79627bbd70c6b40486462f9d6569c7e90a8ce6117a7426cb65cfd3273add705b \
    --hash=sha256:8995dd0bfc86650fcfdd3430e58f65bbb580fb6891f6a82f3c364424af6fcd7e \
    --hash=sha256:90de615e553480302ac884a6d1af54f80b9edaa571ae8bf24821e0329c3e135a \
    --hash=sha256:bd504a95f0e2b9bbea9c95bbe33e9c66c26ef8f33c555f13608e8817013db770 \
    --hash=sha256:cdb22a05563538d44a7e29d1d3cab5d37ffec103f76e949cc44722e462058a40 \
    --hash=sha256:df28741fcd89e3da7cce2d48cbe5299d6732d510ac20f5d422d0b85edf18c327 \
    --hash=sha256:ec3869db4457c51c1e89b17d43361499d7c5e19422c2eb3865a2337a008aa884 \
    --hash=sha256:f47dd63ad198aee205ddb90393e574d19b4bb83185f75e71d63ed7634cb47bad \
    --hash=sha256:f99236a28481941374b4379af7b71cd6954ffcf5a4c16e3267e2a94e26d42f79
EOF
fi
python - <<'EOF'
import torch
assert torch.cuda.is_available(), "CUDA torch restore FAILED"
x = (torch.ones(8, device="cuda") * 2).sum().item()
assert x == 16.0
import transformers, peft
print("torch", torch.__version__, "| cuda ok | transformers", transformers.__version__, "| peft", peft.__version__)
EOF

echo "=== [recover2] cmake + llama-quantize ==="
command -v cmake >/dev/null || (apt-get update -qq && apt-get install -y -qq cmake >/dev/null)
cd /workspace/llama.cpp
if [ ! -x build/bin/llama-quantize ]; then
  cmake -B build -DGGML_CUDA=OFF -DLLAMA_CURL=OFF >/dev/null
  cmake --build build --target llama-quantize -j"$(nproc)" >/dev/null
fi
python -c "import gguf; print('gguf module ok')"

echo "=== [recover3] stage3: P4 merge + GGUF Q4_K_M (seeds ${SEEDS[*]}) ==="
for SEED in "${SEEDS[@]}"; do
  SEL=$(python -c "import json;print(json.load(open('$ART/selection-report.json'))['results']['seed$SEED']['selected'])")
  echo "--- seed $SEED selected $SEL ---"
  python "$SCRIPTS/p4_merge.py" --adapter "$RUNS/seed$SEED/$SEL" --out "$ARC/merged/seed$SEED"
  python convert_hf_to_gguf.py "$ARC/merged/seed$SEED" \
    --outtype f16 --outfile "$ARC/merged/seed$SEED-f16.gguf"
  ./build/bin/llama-quantize "$ARC/merged/seed$SEED-f16.gguf" \
    "$ART/jam-ft-qwen25-seed$SEED-$SEL.q4_k_m.gguf" Q4_K_M
  rm -rf "$ARC/merged/seed$SEED-f16.gguf" "$ARC/merged/seed$SEED"
  tar -C "$RUNS/seed$SEED" -czf "$ART/adapters-seed$SEED.tar.gz" \
    $(cd "$RUNS/seed$SEED" && ls -d epoch*) run-config.json
done

cd "$ART" && sha256sum *.gguf *.json *.tar.gz > "$ART/artifacts.sha256"

echo "=== [recover4] final CUDA verify before releasing extra seeds ==="
python -c "import torch; assert torch.cuda.is_available(); print('cuda ready for extra seeds')"

echo "=== POD RUN COMPLETE ==="
