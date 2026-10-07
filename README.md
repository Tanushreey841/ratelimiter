# RATE-X — Adaptive API Rate Limiting & Performance Analytics

RATE-X is an adaptive API rate limiting and performance analysis platform built with Java Spring Boot and React.

The project implements and compares three industry-standard rate limiting algorithms:

- Fixed Window
- Sliding Window
- Token Bucket

RATE-X evaluates these algorithms under different traffic conditions using metrics such as throughput, response time, allowed requests, rejected requests, success rate, and CPU utilization.

The platform also supports CPU-based adaptive rate limiting, where the request limit is dynamically adjusted according to the current system CPU load.

---

## Features

- Implementation of three rate limiting algorithms
- Fixed Window rate limiting
- Sliding Window rate limiting
- Token Bucket rate limiting
- Real-time performance monitoring
- Throughput measurement
- Response-time analysis
- Allowed vs rejected request analysis
- Success-rate calculation
- CPU utilization monitoring
- CPU-based adaptive rate limiting
- Interactive React dashboard
- Traffic simulation
- Algorithm comparison
- Performance charts and visualizations
- JVM and system metrics monitoring
- Spring Boot Actuator integration

---

## Algorithms Implemented

### 1. Fixed Window

The Fixed Window algorithm divides time into fixed intervals.

For example:

```text
0–10 seconds
10–20 seconds
20–30 seconds

2. Sliding Window
The Sliding Window algorithm maintains timestamps of requests within a rolling time window.
When a new request arrives, timestamps outside the current window are removed. The remaining requests are then counted against the configured limit.
Advantages
- Smoother traffic distribution
- More accurate request limiting
- Reduced boundary burst effect
Limitation
- Requires more memory because request timestamps are stored.

3. Token Bucket
The Token Bucket algorithm maintains a bucket containing tokens.
Each request consumes one token. Tokens are continuously refilled at a configured rate. When the bucket does not contain enough tokens, the request is rejected.
Advantages
- Supports short bursts of traffic
- Smooth token refill
- Suitable for APIs that need to tolerate traffic spikes

Adaptive Rate Limiting
RATE-X dynamically adjusts the effective request limit based on CPU utilization.
The current implementation uses the following policy:

| CPU Utilization | Policy              | Request Limit |
|-----------------|---------------------|---------------|
| `< 40%`         | Full Limit          |100%           |
| `40% – <70%`    | Reduced Policy      | 80%           |
| `>= 70%`        | Conservative Policy | 60%           |

