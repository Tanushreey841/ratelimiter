package com.ratelimiter.ratelimiter.limiter;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Token Bucket Rate Limiter
 *
 * Each user has a bucket that holds a maximum number of tokens (= limit).
 * Tokens are refilled continuously over time at a steady rate.
 * Each request consumes one token. If the bucket is empty, the request is rejected.
 *
 * Characteristics:
 * - Handles burst traffic gracefully (up to bucket capacity)
 * - Smooth refill mechanism prevents long dry periods
 * - Best for APIs that need to tolerate short traffic spikes
 * - Expected to outperform Fixed and Sliding Window on burst workloads
 */
@Component
public class TokenBucketLimiter {

    private record BucketState(double tokens, long lastRefillTime) {}

    private final Map<String, BucketState> buckets = new ConcurrentHashMap<>();

    /**
     * Checks if a token is available and consumes it if so.
     *
     * The refill rate is: limit tokens per windowMs milliseconds.
     * This allows the full limit to be used over one window duration.
     *
     * @param userId   unique user/experiment key
     * @param limit    bucket capacity and total tokens per window
     * @param windowMs window duration used to calculate refill rate
     * @return true if request is allowed (token consumed), false if rejected
     */
    public synchronized boolean isAllowed(String userId, int limit, long windowMs) {
        long now = System.currentTimeMillis();

        BucketState bucket = buckets.getOrDefault(userId, new BucketState(limit, now));

        // Calculate refill: tokens regenerate at (limit / windowMs) tokens per ms
        long elapsed = now - bucket.lastRefillTime();
        double refillRate = (double) limit / windowMs; // tokens per millisecond
        double refilled = elapsed * refillRate;
        double newTokens = Math.min(limit, bucket.tokens() + refilled);

        if (newTokens >= 1.0) {
            buckets.put(userId, new BucketState(newTokens - 1.0, now));
            return true;
        }

        // Not enough tokens — update timestamp but no refill consumed
        buckets.put(userId, new BucketState(newTokens, now));
        return false;
    }

    /**
     * Returns current token count for a user (for metrics/debugging).
     */
    public double getTokenCount(String userId) {
        BucketState state = buckets.get(userId);
        return (state == null) ? 0.0 : state.tokens();
    }

    public void reset(String userId) {
        buckets.remove(userId);
    }

    public void resetAll() {
        buckets.clear();
    }
}
