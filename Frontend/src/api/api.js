/**
 * API client — mirrors the Spring Boot ApiController exactly.
 *
 * Endpoints:
 *   GET  /api/health
 *   GET  /api/metrics
 *   POST /api/compare      { userId, role, totalRequests, delayMs }
 *   POST /api/simulate-cpu { cpuLoad }
 *
 * Roles (UserRole.java):  GUEST | USER | PREMIUM
 * Algorithms (RateLimitService.java): FixedWindow | SlidingWindow | TokenBucket
 * Modes: Static | Adaptive
 *
 * /api/metrics response shape (RateLimitService.getSystemMetrics):
 *   { cpuLoad, adaptivePolicy, windowDurationMs, simulatedCpu }
 *
 * /api/compare response shape (per record):
 *   { algorithm, mode, role, baseLimit, effectiveLimit, totalRequests,
 *     allowed, rejected, successRate, avgResponseTimeMs, throughputPerSec,
 *     totalDurationMs, cpuLoad, adaptivePolicy }
 *
 * /api/simulate-cpu response:
 *   { message, simulatedCpuLoad, policy }
 */

const BASE = "http://localhost:8080/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}${text ? ": " + text : ""}`);
  }
  return res.json();
}

/** GET /api/health → { status, project } */
export function checkHealth() {
  return request("/health");
}

/**
 * GET /api/metrics
 * → { cpuLoad: number(%), adaptivePolicy: string,
 *     windowDurationMs: number, simulatedCpu: number(-1 = real) }
 */
export function fetchMetrics() {
  return request("/metrics");
}

/**
 * POST /api/compare
 * @param {{ userId:string, role:"GUEST"|"USER"|"PREMIUM",
 *            totalRequests:number, delayMs:number }} payload
 * → Array of result records (one per algorithm × mode)
 */
export function runComparison(payload) {
  return request("/compare", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * POST /api/simulate-cpu
 * @param {number} cpuLoad  0.0–1.0 to override, -1.0 to use real CPU
 * → { message, simulatedCpuLoad, policy }
 */
export function simulateCpu(cpuLoad) {
  return request("/simulate-cpu", {
    method: "POST",
    body: JSON.stringify({ cpuLoad }),
  });
}
