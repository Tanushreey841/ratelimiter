package com.ratelimiter.ratelimiter.limiter;

import org.springframework.stereotype.Component;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Sliding Window Rate Limiter
 *
 * Tracks the exact timestamp of each request in a queue.
 * When a new request arrives, old timestamps outside the rolling window are evicted.
 * If the remaining count is below the limit, the request is allowed.
 *
 * Characteristics:
 * - Smoother traffic distribution than Fixed Window
 * - No boundary burst problem
 * - Slightly higher memory usage (stores timestamps)
 * - Best for APIs requiring consistent request rates
 */
@Component
public class SlidingWindowLimiter {

    // userId → list of request timestamps within the rolling window
    private final Map<String, Deque<Long>> requestTimestamps = new ConcurrentHashMap<>();

    /**
     * Checks if the request is allowed under a sliding window policy.
     *
     * @param userId   unique user/experiment key
     * @param limit    maximum requests in the rolling window
     * @param windowMs rolling window duration in milliseconds
     * @return true if request is allowed, false if rejected
     */
    public synchronized boolean isAllowed(String userId, int limit, long windowMs) {
        long now = System.currentTimeMillis();
        long windowStart = now - windowMs;

        Deque<Long> timestamps = requestTimestamps.computeIfAbsent(userId, k -> new ArrayDeque<>());

        // Evict timestamps that have fallen outside the rolling window
        while (!timestamps.isEmpty() && timestamps.peekFirst() <= windowStart) {
            timestamps.pollFirst();
        }

        if (timestamps.size() < limit) {
            timestamps.addLast(now);
            return true;
        }

        return false; // sliding window limit exceeded
    }

    /**
     * Returns the number of active requests in the current window for a user.
     */
    public int getActiveCount(String userId) {
        Deque<Long> timestamps = requestTimestamps.get(userId);
        return (timestamps == null) ? 0 : timestamps.size();
    }

    public void reset(String userId) {
        requestTimestamps.remove(userId);
    }

    public void resetAll() {
        requestTimestamps.clear();
    }
}
