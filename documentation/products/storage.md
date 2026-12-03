# Product brief — JAFARI Storage (verified against the repo)

Source: `../jafari-storage` (branch `main`, HEAD 1468207, release 0.2.0). Collected read-only on 2026-12-03.
Every claim on storage.jafari.tech must come from this brief. ✅ implemented and tested · 🟡 partial · ⬜ planned / not supported.

## 1. Positioning and version

- README tagline: **"Beyond Object Storage."** _"Store smarter. Deliver faster."_ Ecosystem positioning: **"Your data. Your space. Your control."**
- "A self-hosted, S3-compatible object storage engine written in Rust." Long-term goal: intelligent file infrastructure — intents (why an object exists), object graph (how objects relate), adaptive delivery + delta transfer, within hardware limits (resource governor). First integration target: StudentHub.
- Console sign-in copy: "Object storage that understands your data" / "S3-compatible storage with encryption at rest, replication across nodes, search and adaptive media delivery, all managed from one console."
- **Current version: v0.2.0 (pre-1.0)** — Cargo.toml 0.2.0, CHANGELOG `[0.2.0] - 2026-11-29`, tag v0.2.0, GitHub Release "Jafari Storage 0.2.0 — Latest". Some docs still say 0.1.0 — don't copy them.
- Must keep: **"Full Amazon S3 compatibility is not claimed."**
- License: **Apache-2.0**. GitHub: https://github.com/startupjafari/jafari-storage (no homepage/docs site exists).

## 2. Features

**S3 API** (table: docs/api/s3-compatibility.md)

- ✅ Buckets: create/delete/head/list, location, versioning, CORS, bucket policy, lifecycle (expiration, noncurrent, abort multipart, transitions).
- ✅ Objects: put (conditional), POST form upload, get (ranges, conditional, response-* overrides), head, delete, DeleteObjects (≤1000), CopyObject (zero-copy), ListObjects V1/V2, ListObjectVersions, tagging, RestoreObject, storage classes.
- ✅ Multipart incl. UploadPartCopy. ✅ Path-style and virtual-hosted-style addressing.
- 🟡 Checksums: composite for multipart; FULL_OBJECT CRC planned.
- ⬜ NOT supported: ACLs (not planned — use bucket policies), Object Lock/Retention/Legal Hold (planned), SigV2 (rejected on purpose), SigV4a, SSE-S3/KMS/C headers (rejected so nothing claims encryption that does not exist), SelectObjectContent, GetObject partNumber.
- Compatibility evidence: Ceph s3-tests **288 passed, 183 failed** (2026-11-28; CI gate ≥288). AWS CLI 2.27, rclone 1.70, MinIO client smoke tests pass.

**Security**

- ✅ AWS SigV4: header, presigned (max 7 days), POST policy, aws-chunked signed/unsigned with trailers; constant-time compare; clock-skew check.
- ✅ Access-key secrets sealed with AES-256-GCM; separate admin listener (loopback by default).
- ✅ Encryption at rest: envelope encryption, AES-256-GCM per block (range reads stay cheap), KEK rotation without rewriting data. KMS: local keyring, HashiCorp Vault Transit, AWS KMS, Google Cloud KMS. **Caveats: off by default; covers blob content only (metadata not encrypted); applies to new blobs.**
- ✅ RBAC: owner / read-write / read-only + custom roles scoped to bucket+prefix; bindings to access keys and OIDC users/groups.
- ✅ OIDC sign-in for admin plane; STS AssumeRoleWithWebIdentity (one OIDC provider; no AssumeRole/SAML).
- ✅ Audit log (CLI + console). ✅ Native TLS 1.2/1.3 (rustls) with hot reload. ✅ Per-key rate limiting + failed-auth throttling. ✅ cargo-fuzz targets.
- ⬜ No MFA for admin accounts (use OIDC provider MFA).

**Integrity**: ✅ BLAKE3 hash on every write, fsync + atomic rename behind a journal, crash recovery at start-up; verify-on-read refuses corrupted bytes; throttled scrubber with per-blob health passports and quarantine.
**Versioning**: ✅ enabled/suspended, delete markers, versionId access.
**Sharing**: ✅ presigned GET/PUT/POST URLs; public read only via bucket policy `Principal: "*"`. ⬜ No "share link" feature in API or console.
**Permissions**: ✅ bucket policies (IAM subset: Allow/Deny, principals, conditions on IP, Referer, UserAgent, prefix, SecureTransport), per-key bucket scopes, per-bucket and per-tenant quotas.
**Intents + Media Engine**: ✅ header `x-jafari-intent`, 14 built-in intents (avatar, social-feed, story, video, audio, voice-message, document, confidential, backup, archive, chat-attachment, application-assets, software-release, raw) + custom versioned policies; sandboxed libvips/FFmpeg: thumbnails, WebP/AVIF, video posters, H.264/VP9 renditions, BlurHash/ThumbHash; media manifests; adaptive delivery (DPR, formats, Save-Data); object graph with safe deletion plans — served under JTP `/jtp/v1`.
**Efficiency**: ✅ delta transfer (FastCDC, only changed chunks move, needs Jafari SDKs), resumable uploads, dedup within a tenant, Zstandard compression.
**Search**: ✅ full-text (FTS5 / PostgreSQL) over keys, metadata, tags, text content + semantic and hybrid search with local embeddings.
**Cluster**: ✅ PostgreSQL metadata, rendezvous placement across zones, replication with write quorum, rebalance/drain, self-healing; ✅ Reed–Solomon erasure coding `ec:K+M` per storage class (cluster mode; blobs < 1 MiB stay replicated).
**Portable Objects**: ✅ copy/move/recall bucket data to S3, Cloudflare R2, MinIO or another Jafari node; resumable, pause, rollback, residency rules; lifecycle tiering.
**Smart Cache**: ✅ L1 memory + L2 disk. **Governor**: ✅ cgroup-aware, modes Performance/Balanced/Protection/Critical/Recovery, priority classes, 503 SlowDown shedding.
**Observability**: ✅ Prometheus /metrics, OpenTelemetry OTLP (W3C context), /health/live + /health/ready, JSON logs, online metadata backup.

## 3. Web console (`console/`) — for a faithful, clearly labelled DEMO

Stack: React 19, Vite, TanStack Router/Query, Tailwind v4, Radix, lucide. Served at `/console/` on the admin port. EN/RU/KK, light/dark.
Sidebar: Overview · **Data:** Buckets, Search, Intents & jobs · **Access & security:** Users, Access keys, Roles & bindings, Audit log · **Infrastructure:** Encryption, Placement (Cluster, Backends, Migrations, Smart Cache).
Bucket page: back link "All buckets", bucket name, "Versioning {state} · {region}", tabs Objects | Quota | Residency | Lifecycle; 3 tiles (Objects, Size stored by clients, Quota used); Objects panel — breadcrumb `bucket / folder /`, table **Name · Size · Modified · Class**, folders = key prefixes ending in "/", cursor pagination 100/page.
Object details modal: title with file icon, name, storage-class badge, "Copy key"; tabs **Overview** (Version, Size, ETag, Modified, latest/noncurrent/delete-marker, content type, intent), **Metadata & tags**, **Storage** (segments: format, encrypted/plaintext, health, per-location ok/damaged), **Renditions** (derived versions made by the intent, e.g. thumbnails).
Overview screen: tiles (objects, stored vs on-disk after compression, buckets, data health), "Needs attention", governor mode with CPU/Memory/Disk/Latency, cache hit rates.
**The console does NOT have** upload, download, delete, file preview or bucket creation ("Buckets are created with any S3 client"). The object browser is read-only. A website "file management demonstration" must say it is a demo of the operator console with sample data, and must not pretend to upload files.

## 4. SDKs and quick start

SDKs (all 0.1.0, **not yet published to registries** — say "in the repository"): Rust `jafari-sdk`, JavaScript `@startupjafari/storage`, Python `jafari-storage`, Go `github.com/startupjafari/jafari-storage/sdks/go`, Kotlin `io.github.startupjafari:jafari-storage`, Swift `JafariStorage`.

```js
import { JafariClient } from '@startupjafari/storage';
const jafari = new JafariClient({ endpoint, accessKey, secretKey });
await jafari.uploadDelta('docs', 'report.pdf', bytes); // only changed chunks
const url = jafari.deliveryUrl('media', 'cover.jpg', { width: 640, dpr: 2 });
```

```python
from jafari_storage import Client
client = Client("https://storage.example.com", access_key, secret_key)
r = client.upload_delta("docs", "report.pdf", data, content_type="application/pdf")
```

```bash
aws --endpoint-url http://127.0.0.1:9000 s3 mb s3://studenthub
aws --endpoint-url http://127.0.0.1:9000 s3 cp ./photo.jpg s3://studenthub/posts/123/photo.jpg
```

From source: `cargo build --release -p storage-server` → `./target/release/jafari-storage --config config/development.toml init` → `... serve`.
Ports: **9000** data plane (S3 + JTP), **9001** control plane (/admin/v1, /metrics, /health/*, /console/, loopback default), **9100** internal cluster API. Config TOML (`--config` / `JAFARI_CONFIG`), env overrides `JAFARI_SECTION__KEY`.

## 5. Deployment

- Docker: `ghcr.io/startupjafari/jafari-storage:0.2.0` (amd64 + arm64, includes libvips, FFmpeg and the console). Compose: `deployments/compose/docker-compose.yml`.
- Helm: `helm install storage oci://ghcr.io/startupjafari/charts/jafari-storage --namespace storage --create-namespace` (Kubernetes ≥ 1.25; standalone SQLite or cluster with PostgreSQL).
- Kustomize, systemd unit, Linux x86_64/aarch64 tar.gz on GitHub Releases with SHA256SUMS. No Windows/macOS binaries.

## 6. Measured numbers (docs/benchmarks.md — "for spotting regressions, not absolute claims")

Machine: i7-12700H laptop, WSL2, 4 vCPU, 11 GiB. BLAKE3 3.9 GiB/s; SigV4 verify 4.8 µs; policy eval 0.68 µs; read 32 MiB 1.8 GiB/s (1.3 GiB/s with BLAKE3 verify); group commit 436/s → 5,459/s; k6 download 32 VUs 1 MiB: 1,120 GET/s, p95 40 ms; upload 16 VUs 1 MiB: 106 PUT/s, p95 239 ms; delta transfer: 67.6% of bytes reused on 360 MiB of second versions. If shown, always with the machine + "regression tracking, not absolute claims" caveat.

## 7. Branding

Product name "Jafari Storage" (ecosystem: JAFARI Storage). Only logo is the console favicon (database cylinder on #2f5bd3); in-app mark is lucide `Database`.

## 8. Architecture (for a diagram)

- One Rust binary `jafari-storage` (modular monolith, 14 crates, ports-and-adapters).
- Data plane :9000 — `storage-s3` (S3 routing, XML, SigV4) + `storage-jtp` (Jafari Transfer Protocol: intents, manifests, delivery, delta, uploads, search).
- Control plane :9001 — `storage-api` (admin API, metrics, health, TLS, console).
- `storage-core` — domain, BlobStore/MetadataStore ports, governor, intents, object graph.
- `storage-engine` — filesystem blob store: staging, fsync, atomic rename, BLAKE3 verify-on-read, framed format (Zstd blocks + chunked AEAD).
- `storage-metadata` — SQLite (WAL, group commit) or PostgreSQL behind one contract.
- `storage-auth` (SigV4, policies, RBAC, OIDC, STS), `storage-kms` (local, Vault, AWS KMS, GCP KMS), `storage-media` (sandboxed libvips/FFmpeg), `storage-cache` (L1/L2), `storage-backends` (external S3-compatible), `storage-cluster` (placement, replication, erasure coding, healing, migrations; :9100), transactional outbox, `storage-telemetry`.
- Clients: AWS SDKs/CLI, rclone, mc over S3; Jafari SDKs over S3 + JTP; console over /admin/v1.
