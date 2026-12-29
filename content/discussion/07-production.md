# .NET architecture & production

### 181 | What logging strategy helps you debug under load? | q | - | R:2:arch | senior
@part
@answer
Structured logs with correlation ids, sensible levels, plus traces and metrics through OpenTelemetry.
@detail
Use message templates, sample noisy traces, never log secrets or personal data, and use source-generated logging on hot paths.
@topics ILogger; OpenTelemetry; Correlation; Sampling

### 182 | Design a CI/CD pipeline for a .NET API that balances speed and safety. | q | - | R:1:arch | senior
@part
@answer
Build once, run unit then integration tests, scan, deploy the same artifact through environments with automated checks and easy rollback.
@detail
Keep pull request feedback fast; run slow suites later. Use canary or slot deployments and backward-compatible database changes.
@topics CI/CD; Test pyramid; Canary releases; Expand-contract migrations

### 183 | How do you migrate a .NET Framework app to modern .NET? | q | - | R:1:arch | senior
@part
@answer
Assess dependencies, move libraries first, then migrate the app incrementally behind a proxy, with tests as a safety net.
@detail
YARP can route migrated paths to the new app. WebForms pages need rewriting. Deliver value in slices instead of one large cutover.
@topics Strangler fig; YARP; .NET Standard

### 184 | How do you use message queues from a .NET service? | q | - | R:1:arch | senior
@part
@answer
Publish events for work that can be asynchronous; consume in a hosted service with idempotent handlers and a dead-letter queue.
@detail
Delivery is usually at least once. Use the outbox pattern so the database change and the message cannot diverge.
@topics Service Bus, RabbitMQ or Kafka; Idempotency; Outbox; Dead-lettering

### 185 | How do you deploy to Azure App Service without downtime? | q | - | R:1:arch | senior
@part
@answer
Deploy to a staging slot, warm it up, check health, then swap; swap back to roll back.
@detail
Mark slot-specific settings, and keep database schema compatible with both versions during the swap.
@topics Deployment slots; Health checks; Rollback

### 186 | An ASP.NET Core API gets ten times the traffic. How do you investigate? | q | - | R:1:arch | senior
@part
@answer
Look at metrics to find the saturated resource (CPU, memory, thread pool, database, a dependency), then fix that one.
@detail
Check slow queries and connection pools, add caching and rate limiting, scale out if stateless, and load-test the fix.
@topics Bottleneck analysis; Caching; Connection pools; Load testing

### 187 | Why use IHttpClientFactory? | q | - | R:1:arch | senior
@part
@answer
It pools and rotates message handlers, avoiding socket exhaustion and stale DNS, and centralizes configuration and resilience.
@detail
A new `HttpClient` per call exhausts sockets; one static client without `PooledConnectionLifetime` misses DNS changes.
@topics HttpClient; Socket exhaustion; DNS; Resilience handlers

### 188 | What do you check first when reviewing a new endpoint? | q | - | R:1:arch | senior
@part
@answer
Authorization, input validation, async and cancellation, data access efficiency, and tests with useful errors and logs.
@detail
Also the contract: status codes, idempotency, pagination and backward compatibility.
@topics Code review; API design; Security

### 189 | How do you prepare a single-instance API to scale out? | q | - | R:1:arch | senior
@part
@answer
Remove instance state: move session and cache to a distributed store, files to shared storage, and make jobs run once.
@detail
Share Data Protection keys between instances, or cookies and tokens break. Add health checks and check database capacity.
@topics Statelessness; Distributed cache; Data Protection keys; Leader election

### 190 | Which four metrics would you monitor for a .NET API? | q | - | R:1:arch | senior
@part
@answer
Latency (percentiles), traffic, error rate and saturation: the golden signals.
@detail
For saturation watch CPU, memory, GC pauses, thread pool queue and connection pool use. Alert on user impact against an objective.
@topics Golden signals; Percentiles; SLOs; Alerting
