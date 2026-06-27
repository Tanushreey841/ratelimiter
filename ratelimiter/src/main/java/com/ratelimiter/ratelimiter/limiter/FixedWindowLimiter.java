package com.ratelimiter.ratelimiter.limiter;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Fixed Window Rate Limiter
 *
 * Divides time into fixed windows (e.g., 0-10s, 10-20s).
 * Each window has its own counter. Once the limit is reached,
 * all requests are rejected until the next window starts.
 *
 * Characteristics:
 * - Simple and memory-efficient
 * - Can allow 2x limit at window boundaries (boundary burst problem)
 * - Best for simple quota enforcement
 */
@Component
public class FixedWindowLimiter {

    private record WindowState(long windowStart, int count) {}

    // userId → current window state
    private final Map<String, WindowState> windowMap = new ConcurrentHashMap<>();

    /**
     * Checks if the request is allowed for the given user within the current window.
     *
     * @param userId     unique user/experiment key
     * @param limit      maximum requests allowed per window
     * @param windowMs   window duration in milliseconds
     * @return true if request is allowed, false if rejected
     */
    public synchronized boolean isAllowed(String userId, int limit, long windowMs) {
        long now = System.currentTimeMillis();
        WindowState state = windowMap.get(userId);

        if (state == null || (now - state.windowStart()) >= windowMs) {
            // Start a new window
            windowMap.put(userId, new WindowState(now, 1));
            return true;
        }

        if (state.count() < limit) {
            windowMap.put(userId, new WindowState(state.windowStart(), state.count() + 1));
            return true;
        }

        return false; // limit exceeded in current window
    }

    /**
     * Resets state for a specific user (used between experiments).
     */
    public void reset(String userId) {
        windowMap.remove(userId);
    }

    /**
     * Resets all state (used for clean experiment runs).
     */
    public void resetAll() {
        windowMap.clear();
    }
}
