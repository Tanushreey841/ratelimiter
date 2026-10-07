
RATE-X is an adaptive API rate limiting and performance analytics platform built using Java Spring Boot and React.

The platform implements and compares three rate limiting algorithms:

- Fixed Window
- Sliding Window
- Token Bucket

RATE-X evaluates these algorithms under different traffic conditions using metrics such as throughput, response time, allowed requests, rejected requests, success rate, and CPU utilization.

The platform also dynamically adjusts the effective request limit based on the current CPU utilization of the system.

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Objectives](#objectives)
- [Features](#features)
- [Rate Limiting Algorithms](#rate-limiting-algorithms)
  - [Fixed Window](#1-fixed-window)
  - [Sliding Window](#2-sliding-window)
  - [Token Bucket](#3-token-bucket)
- [Adaptive Rate Limiting](#adaptive-rate-limiting)
- [System Architecture](#system-architecture)
- [Request Flow](#request-flow)
- [Performance Metrics](#performance-metrics)
- [Frontend Features](#frontend-features)
- [REST API Architecture](#rest-api-architecture)
- [Runtime Configuration](#runtime-configuration)
- [Software Design](#software-design)
- [Performance Comparison Workflow](#performance-comparison-workflow)
- [Research Contribution](#research-contribution)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [How to Run](#how-to-run)
- [Future Enhancements](#future-enhancements)
- [Author](#author)
- [License](#license)

---

## Overview

Modern APIs can face burst traffic, distributed requests, resource exhaustion, denial-of-service-related traffic, and uneven client request patterns.

Traditional rate limiting implementations often use fixed configurations and do not dynamically adapt according to current server load.

RATE-X provides a platform for comparing multiple rate limiting algorithms and analyzing their performance under different workloads.

The system executes multiple algorithms, collects performance metrics, compares their behavior, and provides an interactive analytics dashboard.

---

## Problem Statement

Modern APIs may experience:

- Burst traffic
- Distributed requests
- Resource exhaustion
- Denial-of-Service-related traffic
- Uneven client request patterns

Traditional rate limiting approaches may use fixed configurations that do not dynamically respond to changing server load.

RATE-X addresses this through:

- Multiple rate limiting algorithm implementations
- Comparative performance analysis
- Adaptive policy selection using CPU utilization
- Real-time monitoring
- Performance visualization

---

## Objectives

The main objectives of RATE-X are:

1. Implement multiple API rate limiting algorithms.
2. Compare Fixed Window, Sliding Window, and Token Bucket algorithms.
3. Evaluate the algorithms under different traffic conditions.
4. Measure throughput and response time.
5. Measure allowed and rejected requests.
6. Calculate success rate.
7. Monitor CPU utilization.
8. Dynamically adjust request limits based on CPU utilization.
9. Provide an interactive analytics dashboard.
10. Provide a modular architecture for future extensions.

---

## Features

- Fixed Window rate limiting
- Sliding Window rate limiting
- Token Bucket rate limiting
- Multiple algorithm comparison
- CPU-based adaptive rate limiting
- Real-time CPU monitoring
- Throughput measurement
- Response-time analysis
- Allowed request measurement
- Rejected request measurement
- Success-rate calculation
- Request delay simulation
- Burst request simulation
- Interactive React dashboard
- Performance charts
- Algorithm comparison charts
- JVM metrics monitoring
- CPU monitoring
- Memory monitoring
- Spring Boot Actuator integration
- REST API communication
- Layered backend architecture

---

# Rate Limiting Algorithms

RATE-X implements three rate limiting algorithms.

---

## 1. Fixed Window

The Fixed Window algorithm divides time into fixed intervals.

For example, with a 10-second window:

```text
0–10 seconds
10–20 seconds
20–30 seconds
```

Each window maintains its own request counter.

Once the configured request limit is reached, additional requests are rejected until the next window starts.

### Characteristics

- Fixed time window
- Counter-based request tracking
- Low memory usage
- Simple implementation

### Advantages

- Fast
- Simple to implement
- Low memory consumption

### Limitation

The Fixed Window algorithm can experience the boundary burst problem.

---

## 2. Sliding Window

The Sliding Window algorithm uses a rolling time window and stores request timestamps.

When a new request arrives, timestamps that fall outside the current window are removed.

The remaining requests are then counted against the configured limit.

### Characteristics

- Rolling time window
- Request timestamp tracking
- Smoother request distribution
- Reduced boundary burst effect

### Advantages

- Smoother traffic distribution
- Accurate request limiting
- Reduced burst effect

### Limitation

The algorithm requires more memory because request timestamps are stored.

---

## 3. Token Bucket

The Token Bucket algorithm maintains a bucket containing tokens.

Each request consumes one token.

Tokens are continuously refilled over time at a configured rate.

If the bucket does not contain enough tokens, the request is rejected.

### Characteristics

- Token-based request control
- Continuous token refill
- Supports burst traffic
- Configurable bucket capacity

### Advantages

- Allows short bursts
- Provides smooth token refill
- Suitable for APIs that need to tolerate short traffic spikes

### Limitation

The implementation is slightly more complex than Fixed Window.

---

# Adaptive Rate Limiting

RATE-X supports CPU-based adaptive rate limiting.

The system monitors CPU utilization and adjusts the effective request limit when adaptive mode is enabled.

The current implementation uses the following policy:

| CPU Utilization | Policy | Effective Limit |
|---|---|---:|
| < 40% | Full Limit | 100% |
| 40% – < 70% | Reduced Limit | 80% |
| >= 70% | Conservative Limit | 60% |

### Adaptive Policy Flow

```text
CPU < 40%
    |
    v
Full Limit
    |
    v
100% of Base Limit


CPU 40% – < 70%
    |
    v
Reduce Limit by 20%
    |
    v
80% of Base Limit


CPU >= 70%
    |
    v
Reduce Limit by 40%
    |
    v
60% of Base Limit
```

This allows the effective request limit to change according to the current CPU load without restarting the application.

---

# System Architecture

```text
                         React Frontend
                               |
                               v
                             Axios
                               |
                               v
                    Spring REST Controller
                               |
                               v
                       RateLimitService
                               |
              +----------------+----------------+
              |                |                |
              v                v                v
       Fixed Window      Sliding Window    Token Bucket
              |                |                |
              +----------------+----------------+
                               |
                               v
                      Performance Metrics
                               |
                               v
                         JSON Response
                               |
                               v
                       React Dashboard
```

---

# Request Flow

```text
Client Request
      |
      v
REST Controller
      |
      v
RateLimitService
      |
      v
Execute Algorithms
      |
      +---- Fixed Window
      |
      +---- Sliding Window
      |
      +---- Token Bucket
      |
      v
Collect Metrics
      |
      v
Compare Algorithms
      |
      v
Generate JSON Response
      |
      v
React Dashboard
```

---

# Performance Metrics

RATE-X calculates and displays:

- Allowed Requests
- Rejected Requests
- Throughput
- Average Response Time
- Success Rate
- CPU Utilization
- Active Algorithm
- Adaptive Policy
- Window Duration
- Request Delay

---

# Frontend Features

## Dashboard

The dashboard provides:

- Live system metrics
- CPU utilization
- Adaptive policy display
- Winner algorithm
- Comparison charts
- Summary cards

## Simulator

The simulator provides:

- User role selection
- Traffic pattern selection
- Request burst simulation
- Delay simulation
- Algorithm comparison

## Performance

The Performance page provides:

- Throughput graphs
- Response time charts
- Allowed vs rejected request graphs

## System Metrics

The System Metrics page provides:

- JVM metrics
- CPU usage
- Memory usage
- Adaptive status

## Logs

The application also provides a Logs page for viewing application-related information.

---

# REST API Architecture

The frontend communicates with the Spring Boot backend through REST APIs.

```text
React
  |
  v
Axios
  |
  v
Spring REST Controller
  |
  v
Service Layer
  |
  v
Rate Limiting Algorithms
  |
  v
JSON Response
  |
  v
React Charts
```

---

# Runtime Configuration

## Java

```text
Java 22.0.2
```

## Spring Boot

```text
Spring Boot 3.2.0
```

## Embedded Server

```text
Apache Tomcat 10.1.16
```

## Port

```text
8080
```

## Context Path

```text
/
```

The backend runs at:

```text
http://localhost:8080
```

---

# Spring Boot Actuator

Spring Boot Actuator is used for application monitoring.

## Actuator Base Path

```text
/actuator
```

## Available Endpoints

- Health
- Metrics
- Info

Example:

```text
http://localhost:8080/actuator/health
```

---

# Software Design

RATE-X follows a layered architecture:

```text
Presentation Layer
        |
        v
Controller Layer
        |
        v
Service Layer
        |
        v
Algorithm Layer
        |
        v
Utility Layer
```

This separation keeps the API layer, service logic, rate limiting algorithms, and utility functionality modular.

---

# Performance Comparison Workflow

RATE-X follows this workflow to compare the algorithms:

```text
User Configures Simulation
          |
          v
Generate Requests
          |
          v
Run Fixed Window
          |
          v
Run Sliding Window
          |
          v
Run Token Bucket
          |
          v
Measure
          |
          +---- Response Time
          |
          +---- Throughput
          |
          +---- Allowed Requests
          |
          +---- Rejected Requests
          |
          v
Compare Results
          |
          v
Display Charts
```

---

# Technology Stack

## Backend

| Technology | Version |
|---|---|
| Java | 22 |
| Spring Boot | 3.2.0 |
| Spring Web | 6.1.1 |
| Spring Boot Actuator | 3.2.0 |
| Apache Tomcat | 10.1.16 |
| Maven | 3.x |
| Jackson | 2.15.3 |

## Frontend

| Technology | Version |
|---|---|
| React | 18 |
| Vite | 5.x |
| Axios | Latest |
| Recharts | Latest |
| React Router DOM | Latest |
| CSS3 | Custom Theme |

---

# Backend Architecture

```text
com.ratelimiter.ratelimiter
│
├── config
│   └── RateLimiterConfig.java
│
├── controller
│   └── ApiController.java
│
├── service
│   └── RateLimitService.java
│
├── limiter
│   ├── FixedWindowLimiter.java
│   ├── SlidingWindowLimiter.java
│   └── TokenBucketLimiter.java
│
├── model
│   └── UserRole.java
│
├── util
│   └── SystemUtil.java
│
└── RatelimiterApplication.java
```

---

# Frontend Architecture

```text
src
│
├── api
│   └── api.js
│
├── components
│   ├── Charts.jsx
│   ├── SummaryCards.jsx
│   ├── ResultTable.jsx
│   ├── CpuSlider.jsx
│   ├── Sidebar.jsx
│   └── Header.jsx
│
├── pages
│   ├── Dashboard.jsx
│   ├── Simulator.jsx
│   ├── Algorithms.jsx
│   ├── Performance.jsx
│   ├── SystemMetrics.jsx
│   └── Logs.jsx
│
├── styles
│   └── global.css
│
└── App.jsx
```

---

# Research Contribution

The major contributions of RATE-X include:

- Comparative evaluation of multiple rate limiting algorithms under identical workloads
- Adaptive policy selection using system CPU utilization
- Interactive performance visualization through a React-based analytics dashboard
- Real-time comparison of throughput, latency, and request acceptance
- Modular architecture that can support additional rate limiting algorithms

---

# Key Learning Outcomes

Through this project, the following concepts were explored:

- API rate limiting
- REST API development
- Java
- Spring Boot
- Spring Web
- Spring Boot Actuator
- Layered architecture
- Fixed Window
- Sliding Window
- Token Bucket
- Concurrent request handling
- Performance measurement
- CPU monitoring
- Adaptive system behavior
- React
- REST API integration
- Data visualization
- Frontend-backend integration

---

# How to Run

## Prerequisites

Install the following:

```text
Java 22+
Maven 3.x
Node.js
npm
```

## 1. Clone the Repository

```bash
git clone https://github.com/Tanushreey841/ratelimiter.git
```

```bash
cd ratelimiter
```

## 2. Run the Backend

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

The backend will run on:

```text
http://localhost:8080
```

## 3. Run the Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the URL provided by Vite in your browser.

---

# Future Enhancements

Possible future extensions include:

- Leaky Bucket algorithm
- Redis-based distributed rate limiting
- Distributed rate limiting
- Additional traffic simulation scenarios
- Additional adaptive policies
- AI-driven adaptive rate limiting
- Large-scale performance testing
- Additional performance metrics

---

# Author

**Tanushree Yadav**

MCA — Computer Applications

**Backend Development | Java | Spring Boot | REST APIs**

GitHub: https://github.com/Tanushreey841

---

# License

This project is developed for educational, research, and portfolio purposes.
"""

path = Path("/mnt/data/README.md")
path.write_text(readme, encoding="utf-8")
print(path)
