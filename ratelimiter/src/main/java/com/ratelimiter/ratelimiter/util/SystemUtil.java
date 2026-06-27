package com.ratelimiter.ratelimiter.util;

import org.springframework.stereotype.Component;

import java.lang.management.ManagementFactory;
import com.sun.management.OperatingSystemMXBean;

/**
 * Utility class for reading system CPU usage.
 * Used by adaptive rate limiting to dynamically adjust limits.
 *
 * When real CPU is unavailable (e.g., in test environments),
 * a manually overridden simulated CPU value is used instead.
 */
@Component
public class SystemUtil {

    // Allows manual simulation from the dashboard (0.0 - 1.0)
    private double simulatedCpuLoad = -1.0;

    /**
     * Returns current CPU load as a value between 0.0 and 1.0.
     * Uses simulated value if set, otherwise reads from JVM.
     */
    public double getCpuLoad() {
        if (simulatedCpuLoad >= 0.0) {
            return simulatedCpuLoad;
        }

        try {
            OperatingSystemMXBean osBean =
                (OperatingSystemMXBean) ManagementFactory.getOperatingSystemMXBean();
            double load = osBean.getCpuLoad();
            return (load < 0) ? 0.2 : load; // fallback if unavailable
        } catch (Exception e) {
            return 0.2; // safe default
        }
    }

    /**
     * Sets a simulated CPU load for dashboard-driven experiments.
     * Pass -1.0 to revert to real system CPU.
     *
     * @param load CPU load between 0.0 and 1.0, or -1.0 to disable simulation
     */
    public void setSimulatedCpuLoad(double load) {
        this.simulatedCpuLoad = load;
    }

    public double getSimulatedCpuLoad() {
        return simulatedCpuLoad;
    }
}
