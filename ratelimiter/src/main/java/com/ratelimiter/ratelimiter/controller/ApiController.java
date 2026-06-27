package com.ratelimiter.ratelimiter.controller;

import com.ratelimiter.ratelimiter.model.UserRole;
import com.ratelimiter.ratelimiter.service.RateLimitService;
import com.ratelimiter.ratelimiter.util.SystemUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST API Controller
 *
 * Exposes endpoints for the dashboard to:
 * - Run full algorithm comparisons
 * - Retrieve system metrics (CPU, adaptive policy)
 * - Simulate CPU load for experiments
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ApiController {

    @Autowired private RateLimitService rateLimitService;
    @Autowired private SystemUtil systemUtil;

    /**
     * POST /api/compare
     * Runs a full comparison across all algorithms (Fixed, Sliding, Token) × modes (Static, Adaptive).
     *
     * Request body:
     * {
     *   "userId": "user1",
     *   "role": "USER",          // GUEST | USER | PREMIUM
     *   "totalRequests": 30,
     *   "delayMs": 0             // 0 = burst mode
     * }
     */
    @PostMapping("/compare")
    public ResponseEntity<List<Map<String, Object>>> runComparison(
            @RequestBody Map<String, Object> body) {

        String userId = (String) body.getOrDefault("userId", "default_user");
        String roleStr = (String) body.getOrDefault("role", "USER");
        int totalRequests = (int) body.getOrDefault("totalRequests", 20);
        long delayMs = ((Number) body.getOrDefault("delayMs", 0)).longValue();

        UserRole role;
        try {
            role = UserRole.valueOf(roleStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            role = UserRole.USER;
        }

        List<Map<String, Object>> results = rateLimitService.runFullComparison(
                userId, role, totalRequests, delayMs);

        return ResponseEntity.ok(results);
    }

    /**
     * GET /api/metrics
     * Returns current system metrics: CPU load, adaptive policy label, window duration.
     */
    @GetMapping("/metrics")
    public ResponseEntity<Map<String, Object>> getMetrics() {
        return ResponseEntity.ok(rateLimitService.getSystemMetrics());
    }

    /**
     * POST /api/simulate-cpu
     * Overrides the CPU load value for dashboard-driven experiments.
     *
     * Request body:
     * { "cpuLoad": 0.75 }   // 0.0 to 1.0; -1.0 to reset to real CPU
     */
    @PostMapping("/simulate-cpu")
    public ResponseEntity<Map<String, Object>> simulateCpu(@RequestBody Map<String, Object> body) {
        double cpuLoad = ((Number) body.getOrDefault("cpuLoad", 0.2)).doubleValue();
        systemUtil.setSimulatedCpuLoad(cpuLoad);
        return ResponseEntity.ok(Map.of(
                "message", "CPU simulation set",
                "simulatedCpuLoad", cpuLoad,
                "policy", rateLimitService.getSystemMetrics().get("adaptivePolicy")
        ));
    }

    /**
     * GET /api/health
     * Simple health check.
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "project", "Rate Limiter Research"));
    }
}
