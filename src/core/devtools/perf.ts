/**
 * Development-only instrumentation.
 *
 * Everything here is behind `__DEV__` and compiles away in release builds, so
 * production never pays for the counters or the console noise.
 */

type RequestSample = {
  module: string;
  path: string;
  method: string;
  durationMs: number;
  ok: boolean;
  status?: number;
};

type PerfSnapshot = {
  requests: number;
  failures: number;
  totalDurationMs: number;
  slowest: RequestSample | null;
  cacheHits: number;
  cacheMisses: number;
  byModule: Record<string, { count: number; totalMs: number; failures: number }>;
};

const SLOW_REQUEST_MS = 2_000;

const snapshot: PerfSnapshot = {
  requests: 0,
  failures: 0,
  totalDurationMs: 0,
  slowest: null,
  cacheHits: 0,
  cacheMisses: 0,
  byModule: {},
};

export function trackRequest(sample: RequestSample): void {
  if (!__DEV__) return;

  snapshot.requests += 1;
  snapshot.totalDurationMs += sample.durationMs;
  if (!sample.ok) snapshot.failures += 1;
  if (!snapshot.slowest || sample.durationMs > snapshot.slowest.durationMs) {
    snapshot.slowest = sample;
  }

  const bucket = (snapshot.byModule[sample.module] ??= {
    count: 0,
    totalMs: 0,
    failures: 0,
  });
  bucket.count += 1;
  bucket.totalMs += sample.durationMs;
  if (!sample.ok) bucket.failures += 1;

  if (sample.durationMs > SLOW_REQUEST_MS) {
    console.log(
      `[perf] slow ${sample.method} ${sample.path} — ${sample.durationMs}ms`,
    );
  }
}

/** Called by the query cache observer so hit/miss reflects real screen loads. */
export function trackCacheOutcome(hit: boolean): void {
  if (!__DEV__) return;
  if (hit) snapshot.cacheHits += 1;
  else snapshot.cacheMisses += 1;
}

export function getPerfSnapshot(): Readonly<PerfSnapshot> {
  return snapshot;
}

/** Call from a debugger console: `require('@/core/devtools/perf').logPerf()`. */
export function logPerf(): void {
  if (!__DEV__) return;
  const { requests, failures, totalDurationMs, cacheHits, cacheMisses } =
    snapshot;
  const avg = requests > 0 ? Math.round(totalDurationMs / requests) : 0;
  const total = cacheHits + cacheMisses;
  const hitRate = total > 0 ? Math.round((cacheHits / total) * 100) : 0;

  console.log(
    [
      "[perf] ─────────────────────────────",
      `[perf] requests      ${requests} (${failures} failed)`,
      `[perf] avg duration  ${avg}ms`,
      `[perf] cache hit     ${hitRate}% (${cacheHits}/${total})`,
      `[perf] slowest       ${snapshot.slowest ? `${snapshot.slowest.path} ${snapshot.slowest.durationMs}ms` : "—"}`,
      "[perf] by module:",
      ...Object.entries(snapshot.byModule)
        .sort((a, b) => b[1].totalMs - a[1].totalMs)
        .map(
          ([mod, s]) =>
            `[perf]   ${mod.padEnd(12)} ${String(s.count).padStart(3)} reqs  avg ${Math.round(s.totalMs / s.count)}ms  ${s.failures} failed`,
        ),
    ].join("\n"),
  );
}
