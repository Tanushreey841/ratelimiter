package com.ratelimiter.ratelimiter.config;

import com.ratelimiter.ratelimiter.model.UserRole;
import com.ratelimiter.ratelimiter.util.SystemUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * Central configuration for rate limiting.
 *
 * In STATIC mode:  returns the base limit for a role without modification.
 * In ADAPTIVE mode: adjusts the limit based on current CPU load:
 *   - CPU < 40%  → full limit (no reduction)
 *   - CPU 40-70% → reduce by 20%
 *   - CPU > 70%  → reduce by 40%
 *
 * The window duration for Fixed/Sliding Window algorithms is also defined here.
 */
@Component
public class RateLimiterConfig {

    private static final long WINDOW_DURATION_MS = 10_000; // 10-second window

    @Autowired
    private SystemUtil systemUtil;

    /**
     * Returns effective request limit for the given role and mode.
     */
    public int getEffectiveLimit(UserRole role, boolean adaptive) {
        int baseLimit = role.getBaseLimit();
        if (!adaptive) {
            return baseLimit;
        }
        return applyAdaptiveReduction(baseLimit);
    }

    /**
     * Applies CPU-based reduction to a base limit.
     */
    private int applyAdaptiveReduction(int baseLimit) {
        double cpuLoad = systemUtil.getCpuLoad();

        if (cpuLoad < 0.40) {
            // Low load — full limit
            return baseLimit;
        } else if (cpuLoad < 0.70) {
            // Medium load — reduce by 20%
            return (int) Math.max(1, baseLimit * 0.80);
        } else {
            // High load — reduce by 40%
            return (int) Math.max(1, baseLimit * 0.60);
        }
    }

    /**
     * Returns the current adaptive reduction percentage as a human-readable label.
     */
    public String getAdaptivePolicyLabel() {
        double cpu = systemUtil.getCpuLoad();
        if (cpu < 0.40) return "Full Limit (CPU < 40%)";
        if (cpu < 0.70) return "Reduced 20% (CPU 40-70%)";
        return "Reduced 40% (CPU > 70%)";
    }

    public long getWindowDurationMs() {
        return WINDOW_DURATION_MS;
    }
}
