package com.ratelimiter.ratelimiter.service;

import com.ratelimiter.ratelimiter.config.RateLimiterConfig;
import com.ratelimiter.ratelimiter.limiter.FixedWindowLimiter;
import com.ratelimiter.ratelimiter.limiter.SlidingWindowLimiter;
import com.ratelimiter.ratelimiter.limiter.TokenBucketLimiter;
import com.ratelimiter.ratelimiter.model.UserRole;
import com.ratelimiter.ratelimiter.util.SystemUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Core service that drives rate limiting experiments.
 *
 * For each experiment, this service:
 * 1. Resolves the effective limit (static or adaptive)
 * 2. Runs N requests through each algorithm
 * 3. Measures allowed, rejected, response time, throughput
 * 4. Returns structured results for the dashboard
 */
@Service
public class RateLimitService {

    @Autowired private FixedWindowLimiter fixedWindowLimiter;
    @Autowired private SlidingWindowLimiter slidingWindowLimiter;
    @Autowired private TokenBucketLimiter tokenBucketLimiter;
    @Autowired private RateLimiterConfig config;
    @Autowired private SystemUtil systemUtil;

    /**
     * Runs a full comparison across all algorithms and both modes.
     *
     * @param userId       experiment user key
     * @param role         user role (GUEST / USER / PREMIUM)
     * @param totalRequests number of requests to simulate
     * @param delayMs      delay in ms between requests (0 = burst)
     * @return list of result records, one per algorithm+mode combination
     */
    public List<Map<String, Object>> runFullComparison(
            String userId, UserRole role, int totalRequests, long delayMs) {

        List<Map<String, Object>> results = new ArrayList<>();
        long windowMs = config.getWindowDurationMs();
        double currentCpu = systemUtil.getCpuLoad();

        String[] algorithms = {"FixedWindow", "SlidingWindow", "TokenBucket"};
        boolean[] modes = {false, true}; // false = static, true = adaptive

        for (String algorithm : algorithms) {
            for (boolean adaptive : modes) {
                // Reset limiter state before each experiment run
                resetLimiter(algorithm, userId);

                int effectiveLimit = config.getEffectiveLimit(role, adaptive);
                String experimentKey = userId + "_" + algorithm + "_" + (adaptive ? "adaptive" : "static");

                // Run the experiment
                ExperimentResult result = runExperiment(
                        experimentKey, algorithm, effectiveLimit, windowMs, totalRequests, delayMs);

                // Build result record
                Map<String, Object> record = new LinkedHashMap<>();
                record.put("algorithm", algorithm);
                record.put("mode", adaptive ? "Adaptive" : "Static");
                record.put("role", role.name());
                record.put("baseLimit", role.getBaseLimit());
                record.put("effectiveLimit", effectiveLimit);
                record.put("totalRequests", totalRequests);
                record.put("allowed", result.allowed());
                record.put("rejected", result.rejected());
                record.put("successRate", round(result.successRate()));
                record.put("avgResponseTimeMs", round(result.avgResponseTimeMs()));
                record.put("throughputPerSec", round(result.throughputPerSec()));
                record.put("totalDurationMs", result.totalDurationMs());
                record.put("cpuLoad", round(currentCpu * 100));
                record.put("adaptivePolicy", adaptive ? config.getAdaptivePolicyLabel() : "N/A");

                results.add(record);
            }
        }

        return results;
    }

    /**
     * Runs N requests through a single algorithm and collects metrics.
     */
    private ExperimentResult runExperiment(
            String key, String algorithm, int limit, long windowMs,
            int totalRequests, long delayMs) {

        int allowed = 0;
        int rejected = 0;
        long totalResponseTime = 0;
        long experimentStart = System.currentTimeMillis();

        for (int i = 0; i < totalRequests; i++) {
            long reqStart = System.nanoTime();

            boolean isAllowed = switch (algorithm) {
                case "FixedWindow"   -> fixedWindowLimiter.isAllowed(key, limit, windowMs);
                case "SlidingWindow" -> slidingWindowLimiter.isAllowed(key, limit, windowMs);
                case "TokenBucket"   -> tokenBucketLimiter.isAllowed(key, limit, windowMs);
                default -> false;
            };

            long reqEnd = System.nanoTime();
            totalResponseTime += (reqEnd - reqStart);

            if (isAllowed) allowed++;
            else rejected++;

            if (delayMs > 0) {
                try { Thread.sleep(delayMs); } catch (InterruptedException ignored) {}
            }
        }

        long totalDurationMs = System.currentTimeMillis() - experimentStart;
        double avgResponseTimeMs = (totalRequests > 0)
                ? (totalResponseTime / 1_000_000.0) / totalRequests
                : 0;
        double durationSec = totalDurationMs / 1000.0;
        double throughput = (durationSec > 0) ? allowed / durationSec : allowed;
        double successRate = (totalRequests > 0) ? (allowed * 100.0) / totalRequests : 0;

        return new ExperimentResult(allowed, rejected, successRate, avgResponseTimeMs, throughput, totalDurationMs);
    }

    /**
     * Resets the specified limiter's state for a user.
     */
    private void resetLimiter(String algorithm, String userId) {
        switch (algorithm) {
            case "FixedWindow"   -> fixedWindowLimiter.reset(userId);
            case "SlidingWindow" -> slidingWindowLimiter.reset(userId);
            case "TokenBucket"   -> tokenBucketLimiter.reset(userId);
        }
    }

    /**
     * Returns current system metrics (CPU, adaptive policy).
     */
    public Map<String, Object> getSystemMetrics() {
        Map<String, Object> metrics = new LinkedHashMap<>();
        double cpu = systemUtil.getCpuLoad();
        metrics.put("cpuLoad", round(cpu * 100));
        metrics.put("adaptivePolicy", config.getAdaptivePolicyLabel());
        metrics.put("windowDurationMs", config.getWindowDurationMs());
        metrics.put("simulatedCpu", systemUtil.getSimulatedCpuLoad());
        return metrics;
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    /**
     * Internal record holding experiment outcome metrics.
     */
    private record ExperimentResult(
            int allowed,
            int rejected,
            double successRate,
            double avgResponseTimeMs,
            double throughputPerSec,
            long totalDurationMs) {}
}
