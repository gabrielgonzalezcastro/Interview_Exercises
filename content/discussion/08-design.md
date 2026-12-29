# System design

### 11 | Monolith vs microservices: when is migration worthwhile? | q11 | - | R:31:sd | senior
@part
@answer
Start from the problem. Microservices pay off when teams block each other on releases, parts need to scale or fail independently, or domains are clearly separated. They cost network failures, distributed data, observability and operations.

- First option: a **modular monolith** with enforced boundaries.
- Migrate with the strangler pattern, one bounded context at a time, each owning its data.
- Cross-service consistency: outbox + events, sagas; no distributed transactions.
- Say what you would measure: lead time, change failure rate, scaling cost.

### 12 | Design a production RAG pipeline | q12 | - | R:29:sd
@part
@answer
Two paths. **Ingestion**: parse documents, chunk with metadata, embed, index; re-index on change and delete on removal. **Query**: rewrite the question, retrieve (vector plus keyword), rerank, build a prompt with the passages, generate with citations.

- Enforce document permissions at retrieval, not in the prompt.
- Treat retrieved text as untrusted (prompt injection).
- Evaluate retrieval (recall) and answers (groundedness) separately with a fixed question set.
- Plan for latency, cost, caching, model fallback and "I don't know".

### 13 | Design a rate limiter for a public API | q13 | - | R:11:sd | senior
@part
@answer
Clarify: limit per what (key, user, IP), how strict, how many nodes, what happens if the store is down.

- **Token bucket**: allows bursts, constant memory. Fixed window is simple but lets 2× at the boundary; sliding window log is precise but memory-heavy.
- Across nodes keep counters in Redis and update atomically (Lua script).
- Return 429 with `Retry-After`; decide fail-open or fail-closed.
- ASP.NET Core ships rate limiting middleware (per instance).

```csharp
builder.Services.AddRateLimiter(o => o.AddTokenBucketLimiter("api", t =>
{
    t.TokenLimit = 100;
    t.TokensPerPeriod = 10;
    t.ReplenishmentPeriod = TimeSpan.FromSeconds(1);
}));
```

### 14 | What is a circuit breaker? | q14 | - | R::sd | senior
@part
@answer
It stops calling a failing dependency for a while so you fail fast and give it room to recover. **Closed**: calls pass and failures are counted. **Open**: calls fail immediately. **Half-open**: a few trial calls decide whether to close again.

- Combine with timeouts and retries with exponential backoff and jitter.
- Retry only idempotent operations.
- In .NET use `Microsoft.Extensions.Http.Resilience` (built on Polly).
- Have a fallback and alert on state changes.

### 15 | Design tenant isolation for a multitenant application | q15 | - | R::sd | senior
@part
@answer
Choose per cost and isolation need: **shared tables** with a TenantId (cheapest, highest leak risk), **schema per tenant**, or **database per tenant** (strongest isolation, more operations). A hybrid puts large customers on their own database.

- Resolve the tenant from a validated token, never from a client-supplied field.
- Enforce it centrally: EF Core global query filters plus database row-level security.
- Include the tenant in cache keys, queues, logs and rate limits.
- Test that tenant A cannot read tenant B.
