# Product brief — JAFARI Nano (verified against the repo)

Source: `../jafari-nano` (branch fix/interactive-quality, HEAD 81ca634; docs/REPORT.md is the source of truth). Collected read-only on 2026-12-03.
Every claim on nano.jafari.tech must come from this brief. Nano is an **engineering AI runtime, not an AI chat**.

## 0. Status — the site must respect these

- Version: workspace 0.1.0, README `v0.1.0-dev`. **No release, no git tags, no GitHub Releases, no installers, no Docker image.**
- README status: "phases 1–12 implemented, no release (v0.1.0-dev)". Engine, CLI, HTTP API, Desktop and SDK work on **Linux x86_64 (CPU)**, verified by tests including a real llama-server.
- **The product hypothesis (≥3× fewer CPU-seconds per correct answer than a single model B-0, at no lower quality) is NOT confirmed.** Official quiet run: 1.26× (Standard) / 1.36× (Fast).
- **GPU, Windows and macOS are not verified on hardware.** REPORT §17: **not production-ready**; suitable for an internal pilot on Linux x86_64 CPU (local engine or headless worker via HTTP API).
- GitHub CI is currently red (cargo test on all OSes, cargo-deny) — never show a "CI passing" badge.
- **License not chosen (TD-020): all rights reserved; source is viewable, not usable/redistributable.** Say "source-available, licence to be decided", never "open source".
- Honest selling points (REPORT §17): exact answers to formal tasks without a model; RAG with citations; RAM savings on small machines (profile A); honest structured errors where no model is available.
- Not built: own models / GPU work (Phase 13), release/signing/installers/SBOM (Phase 14), plugin API (deferred), trained specialists (only a static embedder exists).

## 1. Positioning

- Ecosystem positioning: **"Small footprint. Powerful intelligence."**
- README: "**Lightweight Adaptive Intelligence Engine** — Maximum intelligence. Minimum resources." CLI: "Jafari Nano: a CPU-first local AI engine".
- Core idea: each request is solved by the cheapest path that gives enough quality — 1) deterministic algorithms, 2) narrow specialist models, 3) local knowledge search, 4) compact LLMs only where really needed.
- Main metric: **quality per unit of resource (CPU, RAM, latency), not tokens/s.**

## 2. Architecture (for the diagram)

Pipeline: `normalize → exact cache → route → plan (Adaptive Compute) → execute (stream, cancel, timeouts) → validate → escalate`. Escalations capped per mode: Fast 0, Standard 1, Deep 2.

1. Clients: `jafari-nano` CLI, Desktop (Tauri 2), HTTP clients, OpenAI-compatible SDKs. One daemon per data dir; models load once.
2. Nano API (axum, `127.0.0.1:8690`): OpenAI-compatible `/v1` + native `/api/v1`, SSE, jobs, keys, Prometheus `/metrics`.
3. Normalize: NFKC, language detection, a Budget from mode + device profile.
4. Caches: exact, prompt, retrieval, computation; semantic cache off by default and guarded (`nano-memory`).
5. Router (`nano-router`): deterministic grammar/regex detectors, then a 2.9 MiB n-gram classifier. **No LLM in the routing path; every decision is explainable** (`reasons`).
6. Adaptive Compute: plan from a measured quality/cost table; modes Fast / Standard / Deep; downgrades under RAM pressure (marked `degraded`).
7. Algorithmic Engine (`nano-algo`): arithmetic, dates/timezones, units, JSON, regex, text ops, validators — **exact answer or NotApplicable, never a guess**.
8. Knowledge (`nano-knowledge`): ingest txt/md/html/docx/pdf (PDF in a sandboxed subprocess), FTS5 with RU/EN stemming, int8 vectors, RRF hybrid search, RAG with citations.
9. Inference (`nano-infer`): supervised child `llama-server` (llama.cpp b12859 pinned), Model Registry with sha256 checks, GGUF reader, RAM-budget admission before load, cancellation; optional OpenAI-compatible backend (off by default).
10. Specialist (`nano-specialist`): static model2vec embedder in pure Rust.
11. Optimization (`nano-optimize`): measured recommendations, autotune, config overlay with hash journal and one-command rollback.
12. Bench/quality (`nano-bench`): Jafari Mix v1, B-0 baseline, CI gates.
    Crates (14): nano-core, nano-resources, nano-algo, nano-router, nano-infer, nano-specialist, nano-knowledge, nano-memory, nano-engine, nano-optimize, nano-bench, nano-api, nano-client, jafari-nano.

## 3. Hardware

- Detection: cgroup v1/v2 (memory.max/current/peak, cpu.max), sched_getaffinity, physical-core counting, SIMD reporting (e.g. "AVX2+FMA available"). Device class from cgroup-effective RAM and cores, not host totals.
- Device classes (Balanced defaults):

| Class | Machine              | RAM budget | Context | Models/parallel | Max tier |
| ----- | -------------------- | ---------- | ------- | --------------- | -------- |
| A1    | 1 vCPU / 2 GB        | 1400 MB    | 2048    | 1/1             | small    |
| A     | 2 vCPU / 2 GB        | 1400 MB    | 2048    | 1/1             | small    |
| B     | 4 vCPU / 4 GB        | 3000 MB    | 4096    | 1/1             | standard |
| C     | 8 GB                 | 6000 MB    | 8192    | 2/2             | deep     |
| D     | 16 GB+, GPU optional | 12000 MB   | 16384   | 3/4             | deep     |

- Resource policies: Low Resource (70% RAM budget, half context), Balanced (default), Performance (context up to 32K within the RAM budget), Custom.
- **GPU: "not verified".** Implemented: detection of NVIDIA (nvidia-smi), AMD/Intel (DRM), Apple; `DevicePreference auto|cpu|gpu:N`; `-ngl` offload with GPU builds of llama.cpp. Allowed wording: **"GPU detection and optional offload — untested on hardware; CPU is the verified path."**
- OS: Linux x86_64 only verified. Windows/macOS: compile in CI, never run. ARM untested.

## 4. Models

- Runtime: official llama.cpp CPU build **b12859**, run as a supervised child `llama-server` (downloaded manually; no auto-download).
- Format: any **GGUF**; default quantisation Q4_K_M. `models add` registers a local GGUF file (no download command).
- Tested: Qwen3.5-0.8B / 2B / 4B Q4_K_M, Qwen3-0.6B, SmolLM2-135M. Draft shortlist: A = Qwen3.5-0.8B (Fast); B = 0.8B + Qwen3.5-2B (Standard); C = + Qwen3.5-4B (Deep). Practical interactive ceiling on 2 cores: 2B.
- Tiers: `small | standard | deep` (`--tier`).
- Licences: default models Apache-2.0/MIT only; others (Gemma, LFM, Llama, unknown) require `models accept-license`.
- Embedder: blink-multilingual-64M-int8 (static, model2vec).
- Commands: `models list | add <gguf> [--id --tier --mode copy|hardlink|move|in-place --sha256] | inspect | load | unload | remove | accept-license`; `runtimes list|status`.

## 5. CLI (20 top-level commands)

`info, version, config show|validate, doctor, hardware [--watch], serve [--bind --port], stop, status, models …, runtimes …, chat, run [--mode fast|standard|deep --model --max-tokens --collection --stream --explain], benchmark …, knowledge add|list|search, cache stats, memory stats, logs [-f], diagnose, optimize recommend|autotune|apply|rollback|journal, api-keys create|list|revoke`. Global `--json`, `--config`, `-v`. Stable exit codes (0 ok, 2 invalid input, 4 not found, 5 resource limit, 6 unsupported, 7 not ready, 8 timeout, 9 permission, 130 cancelled).

```bash
cargo build --release -p jafari-nano
jafari-nano doctor
jafari-nano models add ~/Downloads/Qwen3.5-0.8B-Q4_K_M.gguf --tier small
jafari-nano run "What is 17% of 2450?"      # answered by the Algorithmic Engine, no model
jafari-nano run --explain "What is 17 * 23?"
jafari-nano chat                             # streaming, Ctrl-C cancels the answer
jafari-nano serve                            # HTTP API on 127.0.0.1:8690
jafari-nano knowledge add ./docs --collection docs
jafari-nano knowledge search "graceful shutdown" -k 3
jafari-nano api-keys create ci --admin
jafari-nano optimize recommend
```

Real `doctor` output (Docker profile A, docs/bench/results/profile-a-e2e/doctor.json):

```
cpu.simd  ok   AVX2+FMA available (sse4_2 avx avx2 fma f16c bmi2)
cpu.cores ok   2 physical core(s) in 2 allowed CPU(s) (4 on host), quota none, usable 2
memory    ok   available 2.00 GiB (host 11.68 GiB, cgroup limit 2.00 GiB)
profile   ok   detected A (2 vCPU / 2 GB) … policy balanced, RAM budget 1400 MB, context 2048 tokens
gpu       info no GPU detected: CPU inference
runtime   ok   llama-server found: …/runtimes/llama-b12859/llama-server
```

Real `run --json` for "Сколько будет 17% от 2450?": `"text": "416.5"`, `"route": "algorithmic"`, `"executor": "algo.arith"`, `"decided_by": "detector:arith"`, reason "arith: the whole input matches a deterministic grammar (answer: 416.5)", `"total_ms": 0.995996`, `"cpu_ms": 10.0`. A translation request went to qwen3.5-0.8b in 1246 ms; repeating the first question → `route: cache`.

## 6. HTTP API (OpenAPI 3.1 at `docs/api/openapi.json` and `GET /openapi.json`)

- Default `http://127.0.0.1:8690`. Non-loopback bind requires `allow_external = true` **and** `require_auth = true`.
- OpenAI-compatible: `POST /v1/chat/completions`, `POST /v1/completions`, `GET /v1/models`, `POST /v1/embeddings` (static embedder). `model: "auto"` lets the router choose. Refused as `unsupported`: n>1, tools/functions, logprobs, non-text content. Sampling params accepted but ignored (listed in `X-Nano-Ignored-Params`). `nano` extension: mode, collections, session_id, force_route; response carries `nano.provenance` and `nano.stats` (incl. `cpu_ms`).
- Native `/api/v1/*`: system, hardware, models, runtimes, stats, router/stats, benchmark, knowledge, cache, memory, jobs, requests/{id}/cancel; admin: keys, logs, config, optimize. `/health`, `/ready`, `/metrics`.
- Auth: off on loopback by default; `Authorization: Bearer jnk_<id>_<secret>`, salted-sha256 storage, secret shown once, tenant isolation, admin keys. Defaults: 120 req/min, 16 concurrent, 1 MiB body, 300 s timeout.
- SSE in OpenAI chunk format ending with `data: [DONE]`; closing the connection cancels generation.

```bash
curl -s localhost:8690/v1/chat/completions -H 'content-type: application/json' \
  -d '{"model":"auto","messages":[{"role":"user","content":"What is 19*13? Answer with the number only."}]}'
# → "247", nano.provenance.route = "algorithmic", no model was loaded
```

SDKs (in the repo, **not published** to npm/PyPI): TypeScript `sdk/typescript` (zero deps, Node ≥ 20), Python `sdk/python/jafari_nano.py` (stdlib, 3.9+), Rust `nano-client`.

```ts
const client = new NanoClient('http://127.0.0.1:8690', { apiKey: process.env.JAFARI_NANO_API_KEY });
for await (const chunk of client.chatStream({
  model: 'auto',
  messages: [{ role: 'user', content: prompt }],
  max_tokens: 256,
}))
  process.stdout.write(chunk.choices[0]?.delta?.content ?? '');
```

```python
from jafari_nano import NanoClient
c = NanoClient("http://127.0.0.1:8690")            # api_key="jnk_..." when auth is on
for chunk in c.chat_stream({"model": "auto", "messages": [{"role": "user", "content": "Hello"}]}):
    print(chunk["choices"][0]["delta"].get("content", ""), end="", flush=True)
```

## 7. Desktop (`desktop/`)

Tauri 2 + React 19 + Tailwind 4 + Radix. An API client only (never loads models itself): starts `jafari-nano serve` as a sidecar or attaches to a running daemon. 11 sections: Dashboard, Playground (streaming, Fast/Standard/Deep, route explanation "why this route"), Models, Runtimes, Hardware (CPU/SIMD, cgroup, GPU, profile limits), Benchmark, Knowledge, Memory, Router, API, Settings. Verified by 76 vitest + 12 Playwright e2e against a real daemon. **No installers (bundle inactive); the window was never opened by hand; no Windows/macOS builds.** Do not say "download the desktop app".

## 8. Numbers — quote only with caveats

OK with caveat (REPORT §10–12, one machine, i5-12400 WSL2, Docker-emulated profiles):

- Jafari Mix v1 dev (380 tasks): Standard **76.6%** vs single-model B-0 (Qwen3.5-2B) **66.1%** (+10.5 pp); CPU-seconds per correct answer **5.20 vs 6.55 (1.26× less)**. Fast vs B-0 0.8B: 62.6% vs 48.7% (+13.9 pp), 1.36× less CPU. **Caveat: all Mix tasks require short answers; numbers do not carry over to open questions; dev split on one machine; hypothesis not confirmed.**
- Router: 99.61% effective accuracy on 1,296 test items; p99 decision 230 µs.
- Algorithmic Engine: 100% on 532 test tasks, 0 wrong on 116 traps, p99 0.105 ms.
- Whole daemon in profile A (Docker 2 vCPU / 2 GiB, Qwen3.5-0.8B): cgroup peak **768–776 MiB** (55% of the 1.4 GB budget), 0 OOM; algorithmic answers ≈1 ms with CPU < 10 ms; neural 0.8B answers 0.9–2.4 s.
- Binary 27 MiB; bare CLI RSS 4.0 MiB. `--no-repack` saves 161–204 MiB anon at a 5.8–9.6% decode cost.
- Decode on the test machine (CPU-only AVX2): Qwen3.5-0.8B 33.5 t/s (2 threads); Qwen3.5-2B 14.8 t/s; 4B ≈ 7 t/s.
  **Never as headline claims:** "≥3× less CPU" (not confirmed); the README's "1.8–2.1×" (noisy partial run); Deep mode results; any GPU/Windows/macOS/ARM performance; "production-ready"; desktop downloads; general model quality.

## 9. Installation

Only path today: **build from source on Linux x86_64** — Rust 1.100 (via rust-toolchain.toml), `cargo build --release -p jafari-nano`, download llama.cpp b12859 into `~/.local/share/jafari-nano/runtimes`, `jafari-nano models add <gguf>`. Packaging: a hardened systemd **user** unit (`packaging/systemd/jafari-nano.service`) and `examples/headless/setup.sh`.

```bash
mkdir -p ~/.local/share/jafari-nano/runtimes && cd ~/.local/share/jafari-nano/runtimes
curl -LO https://github.com/ggml-org/llama.cpp/releases/download/b12859/llama-b12859-bin-ubuntu-x64.tar.gz
mkdir llama-b12859 && tar -xzf llama-b12859-bin-ubuntu-x64.tar.gz -C llama-b12859
```

## 10. Branding and examples

No SVG logo; app icon is a white "n" on a blue rounded square. Product name "Jafari Nano" (ecosystem: JAFARI Nano). GitHub: https://github.com/startupjafari/jafari-nano.
Integration examples in `examples/` (all over HTTP to `jafari-nano serve`): Storage (index text files via /v1/embeddings for semantic search), Terminal (start/stop/status of the daemon from Rust), StudentHub (queue + worker pool across Nano instances with Retry-After backoff), Charts (sample /metrics into rows for @startupjafari/charts), streaming (curl/Node/Python SSE), headless (systemd + API key). These are examples, not shipped product integrations.
Docs: docs/ARCHITECTURE.md, docs/api/README.md, docs/REPORT.md on GitHub.
