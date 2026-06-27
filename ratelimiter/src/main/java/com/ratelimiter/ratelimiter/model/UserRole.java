package com.ratelimiter.ratelimiter.model;

/**
 * Defines user roles and their associated base rate limits.
 * GUEST users have the lowest limits, PREMIUM users have the highest.
 * These base limits are used by static rate limiting and as the
 * starting point for adaptive rate limiting adjustments.
 */
public enum UserRole {

    GUEST(10),
    USER(20),
    PREMIUM(30);

    private final int baseLimit;

    UserRole(int baseLimit) {
        this.baseLimit = baseLimit;
    }

    public int getBaseLimit() {
        return baseLimit;
    }
}
