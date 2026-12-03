/**
 * Sample data for the operator-console preview. Obviously sample data: one
 * small two-node deployment with three buckets. Everything is fixed (no clocks,
 * no randomness) so the server render and hydration always match.
 *
 * Shapes follow the console's API types (console/src/shared/api/types.ts):
 * segments carry format / encrypted / health / locations, renditions carry
 * name / content type / size, versions are UUIDv7 hex, blobs UUIDv4 hex.
 * Encryption at rest was switched on for this sample node on 2026-10-01, so
 * blobs written before that date are plaintext (encryption applies to new
 * blobs only).
 */

export type Versioning = 'enabled' | 'suspended' | 'unversioned';
export type Health = 'healthy' | 'unverified';

export interface Location {
  location: string;
  state: 'ok' | 'damaged';
  verified: string;
}

export interface Segment {
  blobId: string;
  size: number;
  format: 'framed' | 'raw';
  encrypted: boolean;
  health: Health;
  locations: Location[];
}

export interface Rendition {
  name: string;
  contentType: string;
  width: number;
  height: number;
  size: number;
}

export interface SampleObject {
  key: string;
  size: number;
  modified: string;
  storageClass: 'STANDARD' | 'GLACIER';
  contentType: string;
  intent?: string;
  versionId: string;
  etag: string;
  metadata: Record<string, string>;
  tags: { key: string; value: string }[];
  segments: Segment[];
  renditions: Rendition[];
}

export interface LifecycleRule {
  id: string;
  rule: string;
}

export interface SampleBucket {
  name: string;
  tenant: string;
  versioning: Versioning;
  region: string;
  created: string;
  quotaBytes: number | null;
  deleteMarkers: number;
  residency: string[] | null;
  lifecycle: LifecycleRule[];
  objects: SampleObject[];
}

const KiB = 1024;
const MiB = 1024 * KiB;
const GiB = 1024 * MiB;

const replicated = (verified: string): Location[] => [
  { location: 'node:n1', state: 'ok', verified },
  { location: 'node:n2', state: 'ok', verified },
];

const segment = (
  blobId: string,
  size: number,
  verified: string,
  options: Partial<Pick<Segment, 'format' | 'encrypted' | 'health' | 'locations'>> = {},
): Segment => ({
  blobId,
  size,
  format: options.format ?? 'framed',
  encrypted: options.encrypted ?? true,
  health: options.health ?? 'healthy',
  locations: options.locations ?? replicated(verified),
});

/** The built-in `social-feed` intent: responsive widths, WebP and AVIF. */
const feedRenditions = (ratio: number, sizes: [number, number, number, number]): Rendition[] => [
  {
    name: 'w320',
    contentType: 'image/webp',
    width: 320,
    height: Math.round(320 * ratio),
    size: sizes[0],
  },
  {
    name: 'w640',
    contentType: 'image/webp',
    width: 640,
    height: Math.round(640 * ratio),
    size: sizes[1],
  },
  {
    name: 'w1080',
    contentType: 'image/webp',
    width: 1080,
    height: Math.round(1080 * ratio),
    size: sizes[2],
  },
  {
    name: 'w1080-avif',
    contentType: 'image/avif',
    width: 1080,
    height: Math.round(1080 * ratio),
    size: sizes[3],
  },
];

/** The built-in `avatar` intent: square renditions. */
const avatarRenditions = (sizes: [number, number, number, number, number]): Rendition[] => [
  { name: 's64', contentType: 'image/webp', width: 64, height: 64, size: sizes[0] },
  { name: 's128', contentType: 'image/webp', width: 128, height: 128, size: sizes[1] },
  { name: 's256', contentType: 'image/webp', width: 256, height: 256, size: sizes[2] },
  { name: 's256-avif', contentType: 'image/avif', width: 256, height: 256, size: sizes[3] },
  { name: 's512', contentType: 'image/webp', width: 512, height: 512, size: sizes[4] },
];

const studenthub: SampleBucket = {
  name: 'studenthub',
  tenant: 'tn_default',
  versioning: 'enabled',
  region: 'us-east-1',
  created: '2026-09-14',
  quotaBytes: 1 * GiB,
  deleteMarkers: 1,
  residency: ['kz'],
  lifecycle: [
    { id: 'noncurrent-30d', rule: 'Expire noncurrent versions 30 days after they are replaced' },
    { id: 'abort-mpu-7d', rule: 'Abort incomplete multipart uploads after 7 days' },
  ],
  objects: [
    {
      key: 'terms-2026.pdf',
      size: 412_876,
      modified: '2026-09-14 10:02',
      storageClass: 'STANDARD',
      contentType: 'application/pdf',
      intent: 'document',
      versionId: '01993f6c2d8e7a41b0c35e9f12a4d708',
      etag: '"c4a1f09e7b2d43e8a6f51b0d9e37c2a5"',
      metadata: { 'doc-version': '3' },
      tags: [{ key: 'kind', value: 'policy' }],
      segments: [
        segment('5e0b9c1d7a2f4e63b8d04c9a1f6e2b37', 371_204, '2026-11-29 02:14', {
          format: 'raw',
          encrypted: false,
        }),
      ],
      renditions: [],
    },
    {
      key: 'applications/2026/application-0187.pdf',
      size: 286_331,
      modified: '2026-11-26 16:40',
      storageClass: 'STANDARD',
      contentType: 'application/pdf',
      intent: 'document',
      versionId: '0193b2d4e5f87c10a9e2d35b6c71f048',
      etag: '"7e3d2b91c0a54f68e1b9d47a20c6f315"',
      metadata: { 'request-id': '0187' },
      tags: [{ key: 'kind', value: 'application' }],
      segments: [segment('a3c7e91f0d2b4c58b6e14a9d7f20c3e8', 241_877, '2026-12-01 03:40')],
      renditions: [],
    },
    {
      key: 'applications/2026/transcript-0187.pdf',
      size: 1_184_920,
      modified: '2026-11-26 16:41',
      storageClass: 'STANDARD',
      contentType: 'application/pdf',
      intent: 'confidential',
      versionId: '0193b2d5a1c47e93b2f08d61e4a9c357',
      etag: '"2b8f61d4a9e03c7f5d1e8b20a4c96e71"',
      metadata: { 'request-id': '0187' },
      tags: [
        { key: 'kind', value: 'transcript' },
        { key: 'classification', value: 'restricted' },
      ],
      segments: [segment('d81f4a2c6e0b4937a5c2e8f1b04d9a63', 1_097_115, '2026-12-01 03:41')],
      renditions: [],
    },
    {
      key: 'avatars/u-1042.jpg',
      size: 348_112,
      modified: '2026-11-30 08:21',
      storageClass: 'STANDARD',
      contentType: 'image/jpeg',
      intent: 'avatar',
      versionId: '0193d3a0f6e21b7c84d95a0e3b6f2c19',
      etag: '"f0e94b27c1d83a65e2b07d4c9a1f5e38"',
      metadata: { 'user-id': '1042' },
      tags: [],
      segments: [segment('0c6e2f9a4b1d4785a3e9c0b72d5f16e4', 348_461, '2026-12-02 01:05')],
      renditions: avatarRenditions([2_150, 5_940, 18_330, 11_470, 53_660]),
    },
    {
      key: 'avatars/u-2177.jpg',
      size: 291_004,
      modified: '2026-12-01 19:05',
      storageClass: 'STANDARD',
      contentType: 'image/jpeg',
      intent: 'avatar',
      versionId: '0193dabf04c96d2ea71b5f38c0e4d982',
      etag: '"9a5c03e71f2b4d86c0e9b31a7d5f2e64"',
      metadata: { 'user-id': '2177' },
      tags: [],
      segments: [
        segment('7b2d0e5c9f1a4a36b8c3e7d04f19a2c5', 291_330, '2026-12-01 19:05', {
          health: 'unverified',
        }),
      ],
      renditions: avatarRenditions([1_980, 5_410, 16_720, 10_380, 48_900]),
    },
    {
      key: 'chat/7f3a/diagram.png',
      size: 96_415,
      modified: '2026-12-02 11:52',
      storageClass: 'STANDARD',
      contentType: 'image/png',
      intent: 'chat-attachment',
      versionId: '0193de81c27f4a0db5e96c13f8a2d740',
      etag: '"4d1e8a93b6c20f75e3a9d14c8b0f6e27"',
      metadata: {},
      tags: [],
      segments: [segment('e4a9c3d70b5f4e12a8d61c9f3e07b5a2', 91_208, '2026-12-02 11:52')],
      renditions: [],
    },
    {
      key: 'chat/7f3a/voice-0001.ogg',
      size: 184_320,
      modified: '2026-12-02 11:47',
      storageClass: 'STANDARD',
      contentType: 'audio/ogg',
      intent: 'voice-message',
      versionId: '0193de7d5b0e8c63f1a24d97b6c0e815',
      etag: '"b7f2d0c94e1a35d8f6c03e9a2b7d4f10"',
      metadata: { 'duration-ms': '11840' },
      tags: [],
      segments: [segment('2f8c1e6a9d3b40c7b5e02a4d8c9f61e3', 184_669, '2026-12-02 11:47')],
      renditions: [],
    },
    {
      key: 'posts/123/clip.mp4',
      size: 19_293_184,
      modified: '2026-11-28 09:15',
      storageClass: 'STANDARD',
      contentType: 'video/mp4',
      intent: 'social-feed',
      versionId: '0193cb8e7d2a4f05b61c9e30d8a7f4b2',
      etag: '"63e0a9d4f1b72c58e9d06a3b1f4c7e82-2"',
      metadata: { 'post-id': '123' },
      tags: [{ key: 'kind', value: 'post-media' }],
      segments: [
        segment('9d4f7a1c3e0b4b28a6c5d81e2f07c4b9', 16 * MiB + 2_310, '2026-12-01 04:02'),
        segment('c1e8b3f60a9d4d57b2e4f07a6c13d8e5', 2_516_224 + 1_104, '2026-12-01 04:02'),
      ],
      renditions: [
        { name: 'poster', contentType: 'image/jpeg', width: 1280, height: 720, size: 98_304 },
        { name: '360p', contentType: 'video/mp4', width: 640, height: 360, size: 3_041_280 },
        { name: '720p', contentType: 'video/mp4', width: 1280, height: 720, size: 7_969_177 },
      ],
    },
    {
      key: 'posts/123/photo.jpg',
      size: 2_421_760,
      modified: '2026-11-28 09:14',
      storageClass: 'STANDARD',
      contentType: 'image/jpeg',
      intent: 'social-feed',
      versionId: '0193cb8d1f6e7a92c40b5d83e1f9a6c7',
      etag: '"9b2f6c1e04d87a35e1c0f4b6a2d97e58"',
      metadata: { 'post-id': '123', 'uploaded-by': 'web' },
      tags: [{ key: 'kind', value: 'post-media' }],
      segments: [segment('b7e3c0a94f2d4e81a6c59d0f13b8e27a', 2_422_544, '2026-12-01 04:01')],
      renditions: feedRenditions(0.75, [18_842, 53_965, 123_904, 86_220]),
    },
    {
      key: 'posts/124/photo.jpg',
      size: 1_873_408,
      modified: '2026-11-29 18:30',
      storageClass: 'STANDARD',
      contentType: 'image/jpeg',
      intent: 'social-feed',
      versionId: '0193d0f2a8c35b1e97d04f6a2c8e1b53',
      etag: '"e5c9a1f73d0b28e6c4a9f15d7b3e0c82"',
      metadata: { 'post-id': '124' },
      tags: [{ key: 'kind', value: 'post-media' }],
      segments: [segment('3a9e5d2c7f1b4c80b4d6e93a0c5f71d8', 1_874_013, '2026-12-01 04:06')],
      renditions: feedRenditions(1.25, [21_504, 61_318, 141_210, 97_640]),
    },
    {
      key: 'posts/125/cover.jpg',
      size: 2_960_331,
      modified: '2026-12-01 07:58',
      storageClass: 'STANDARD',
      contentType: 'image/jpeg',
      intent: 'social-feed',
      versionId: '0193d7e04b9c2a6d18e5f3b07c4a9d26',
      etag: '"1c7e4b0a9f3d62e85b1a0d7c4e9f3b26"',
      metadata: { 'post-id': '125' },
      tags: [{ key: 'kind', value: 'post-media' }],
      segments: [segment('f6d1b8e30c7a4e95a2c4f80d1b6e3a79', 2_961_097, '2026-12-01 07:58')],
      renditions: feedRenditions(0.5625, [12_660, 38_410, 92_870, 64_015]),
    },
  ],
};

const backups: SampleBucket = {
  name: 'studenthub-backups',
  tenant: 'tn_default',
  versioning: 'suspended',
  region: 'us-east-1',
  created: '2026-09-14',
  quotaBytes: null,
  deleteMarkers: 0,
  residency: null,
  lifecycle: [
    { id: 'archive-1d', rule: 'Transition to GLACIER after 1 day (backend:archive)' },
    { id: 'expire-90d', rule: 'Expire objects after 90 days' },
  ],
  objects: [
    {
      key: 'db/studenthub-2026-11-30.sql.zst',
      size: 553_648_128,
      modified: '2026-11-30 02:00',
      storageClass: 'GLACIER',
      contentType: 'application/zstd',
      intent: 'backup',
      versionId: 'null',
      etag: '"0e7b4d1a93c5f28e6d0a4b9c1e7f3d52"',
      metadata: { 'pg-version': '17' },
      tags: [{ key: 'kind', value: 'nightly' }],
      segments: [
        segment('8c2e5a7f1d0b4e39a6b3c9d02e8f4a71', 553_812_480, '2026-12-01 05:20', {
          locations: [{ location: 'backend:archive', state: 'ok', verified: '2026-12-01 05:20' }],
        }),
      ],
      renditions: [],
    },
    {
      key: 'db/studenthub-2026-12-01.sql.zst',
      size: 557_842_432,
      modified: '2026-12-01 02:00',
      storageClass: 'STANDARD',
      contentType: 'application/zstd',
      intent: 'backup',
      versionId: 'null',
      etag: '"a4d8c1f06e3b29d75c0e9a4b8f1d6c33"',
      metadata: { 'pg-version': '17' },
      tags: [{ key: 'kind', value: 'nightly' }],
      segments: [segment('6f0d3b9e2a7c4c51b8e5a1d94c07f2e6', 558_006_784, '2026-12-01 02:04')],
      renditions: [],
    },
    {
      key: 'db/studenthub-2026-12-02.sql.zst',
      size: 561_512_448,
      modified: '2026-12-02 02:00',
      storageClass: 'STANDARD',
      contentType: 'application/zstd',
      intent: 'backup',
      versionId: 'null',
      etag: '"5b9e2d7c0a4f13e86d1c9b0a7e4f2d58"',
      metadata: { 'pg-version': '17' },
      tags: [{ key: 'kind', value: 'nightly' }],
      segments: [segment('1d7a4c8e0f3b4a62b9c5e1d07a6f38b4', 561_676_800, '2026-12-02 02:05')],
      renditions: [],
    },
  ],
};

const releases: SampleBucket = {
  name: 'release-artifacts',
  tenant: 'tn_default',
  versioning: 'unversioned',
  region: 'us-east-1',
  created: '2026-09-30',
  quotaBytes: 5 * GiB,
  deleteMarkers: 0,
  residency: null,
  lifecycle: [],
  objects: [
    {
      key: 'studenthub-web/1.4.2/SHA256SUMS',
      size: 182,
      modified: '2026-09-30 15:11',
      storageClass: 'STANDARD',
      contentType: 'text/plain',
      intent: 'software-release',
      versionId: 'null',
      etag: '"d2c6a0e94b17f38c5e0d9a2b6f4c1e70"',
      metadata: {},
      tags: [],
      segments: [
        segment('4b8e1c3a7d0f4f96a2b5d8e0c3a71f9d', 182, '2026-11-29 02:30', {
          format: 'raw',
          encrypted: false,
        }),
      ],
      renditions: [],
    },
    {
      key: 'studenthub-web/1.4.2/app.tar.gz',
      size: 40_055_603,
      modified: '2026-09-30 15:11',
      storageClass: 'STANDARD',
      contentType: 'application/gzip',
      intent: 'software-release',
      versionId: 'null',
      etag: '"7f1a3e9c0d5b28e4a6c1f07d3b9e5a24"',
      metadata: {},
      tags: [],
      segments: [
        segment('e0c5a9f27b3d4d18b6e2c0a4f91d7b35', 40_055_603, '2026-11-29 02:31', {
          format: 'raw',
          encrypted: false,
        }),
      ],
      renditions: [],
    },
    {
      key: 'studenthub-web/1.4.3/SHA256SUMS',
      size: 182,
      modified: '2026-11-18 12:40',
      storageClass: 'STANDARD',
      contentType: 'text/plain',
      intent: 'software-release',
      versionId: 'null',
      etag: '"8e4b2d0f6a1c39e7d5b0a4c8f2e61d93"',
      metadata: {},
      tags: [],
      segments: [segment('a7d3f0b5c9e14e2ab0c6d84e1f5a93c2', 210, '2026-11-29 02:30')],
      renditions: [],
    },
    {
      key: 'studenthub-web/1.4.3/app.tar.gz',
      size: 40_474_931,
      modified: '2026-11-18 12:40',
      storageClass: 'STANDARD',
      contentType: 'application/gzip',
      intent: 'software-release',
      versionId: 'null',
      etag: '"3c9f5e1a7b0d42e8c6a3f19d0b7e4c51"',
      metadata: {},
      tags: [],
      segments: [segment('c3f8a1e6d0b94b75a8d2e5c09f4b1a67', 40_480_512, '2026-11-29 02:31')],
      renditions: [],
    },
  ],
};

export const BUCKETS: readonly SampleBucket[] = [studenthub, backups, releases];

export const DEFAULT_BUCKET = studenthub.name;

export function findBucket(name: string): SampleBucket {
  return BUCKETS.find((bucket) => bucket.name === name) ?? studenthub;
}

export function bucketBytes(bucket: SampleBucket): number {
  return bucket.objects.reduce((sum, object) => sum + object.size, 0);
}

export interface Listing {
  folders: string[];
  objects: SampleObject[];
}

/** ListObjectsV2 with delimiter "/": common prefixes first, then objects. */
export function listPrefix(bucket: SampleBucket, prefix: string): Listing {
  const folders = new Set<string>();
  const objects: SampleObject[] = [];
  for (const object of bucket.objects) {
    if (!object.key.startsWith(prefix)) continue;
    const rest = object.key.slice(prefix.length);
    const slash = rest.indexOf('/');
    if (slash >= 0) folders.add(prefix + rest.slice(0, slash + 1));
    else objects.push(object);
  }
  return {
    folders: [...folders].sort(),
    objects: objects.sort((a, b) => (a.key < b.key ? -1 : 1)),
  };
}

/** "posts/123/" → [["posts", "posts/"], ["123", "posts/123/"]]. */
export function prefixCrumbs(prefix: string): [string, string][] {
  const parts = prefix.split('/').filter(Boolean);
  return parts.map((name, i) => [name, `${parts.slice(0, i + 1).join('/')}/`]);
}

/** Sample node figures for the Overview screen, derived from the buckets above. */
export const NODE = {
  mode: 'Balanced' as const,
  modeExplain: 'Some load: background work is paced so that requests stay fast.',
  load: [
    { label: 'CPU', value: 0.41, text: '41%' },
    { label: 'Memory', value: 0.58, text: '58%' },
    { label: 'Disk', value: 0.23, text: '23%' },
    { label: 'Latency', value: 0.18, text: 'p95 18 ms' },
  ],
  cache: [
    { label: 'L1 memory', value: 0.82 },
    { label: 'L2 disk', value: 0.61 },
  ],
  /** Share of stored bytes after Zstandard compression (documents compress, media does not). */
  onDiskRatio: 0.97,
  oldestCheck: '2026-11-29 02:14',
};
