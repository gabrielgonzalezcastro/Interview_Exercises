### discussion-1
A strong answer gives a concrete failure. A singleton `ReportService` receives a scoped `DbContext`: every request now shares one context, which leads to "a second operation was started" exceptions, growing change tracking and stale data. The fix is to make the service scoped, or inject `IServiceScopeFactory` and create a scope per operation. Also know that the container disposes the disposables it creates, at the end of their scope.
@topics DI container; Service lifetimes; DbContext; Scope validation; Thread safety; IDisposable
### discussion-2
Walk through what happens on a database call: the query is sent, the method returns an incomplete task, the thread goes back to the pool, and when the I/O completes a pool thread resumes the method. Compare with blocking: 1,000 slow requests would hold 1,000 threads. Be ready for exception behavior (stored in the task and rethrown on await) and for `ValueTask`.
@topics Task and Task<T>; State machine; Thread pool; I/O vs CPU bound; CancellationToken; ValueTask
### discussion-3
Show the difference with code you could write: `new SmtpSender()` inside a class fixes the implementation; a constructor taking `IEmailSender` lets a test pass a fake. Mention the composition root (`Program.cs`), keyed services for several implementations, and typed or named `HttpClient` through `IHttpClientFactory`.
@topics Inversion of control; SOLID (especially DIP); Constructor injection; Unit testing with fakes; IHttpClientFactory
### discussion-4
Explain it as nested calls: code before `next` runs on the way in, code after it on the way out. A practical example is a correlation-id or exception-handling middleware. `Use` continues the chain, `Run` terminates it and `Map` branches it.
@topics Request pipeline; Use, Run and Map; Order of built-in middleware; Filters; Exception handling
### discussion-5
Example: `db.Users.Where(u => u.Active).Take(10)` sends a query with a filter and a limit. Typing the variable as `IEnumerable<User>` before `Where` downloads the whole table and filters in memory. Also discuss projections with `Select`, `AsNoTracking` and the N+1 problem.
@topics LINQ; Expression trees; Deferred execution; EF Core translation; N+1 queries; AsNoTracking
### discussion-6
Senior answers include migration: inventory dependencies, run the upgrade analyzer, move libraries to `netstandard2.0` or multi-target them, then move applications one at a time with tests. Name what changes: `web.config` to `appsettings.json`, System.Web to ASP.NET Core, hosting on Kestrel.
@topics Runtime history; LTS releases; .NET Standard; Migration strategies; YARP
### discussion-7
Show copy semantics: assigning a struct and changing the copy leaves the original intact; doing the same with a class changes both names' view. Passing a reference type still passes the reference by value, so reassigning the parameter does not affect the caller unless it is `ref`.
@topics Stack and heap; Boxing; struct vs class vs record; ref, out and in; Immutability
### discussion-8
The classic deadlock: a UI or classic ASP.NET thread blocks on `.Result`; the continuation wants that same thread; both wait forever. `ConfigureAwait(false)` in the library avoids needing it. Newer .NET also has `ConfigureAwaitOptions`.
@topics SynchronizationContext; TaskScheduler; Deadlocks; Library design; Continuations
### discussion-9
Narrate one request end to end: TLS and HTTP parsing in Kestrel, forwarded headers, exception handler, routing picks an endpoint, authentication builds `HttpContext.User`, authorization checks policies, binding and validation, the handler, result serialization. Mention where logging, rate limiting and caching fit.
@topics Kestrel; HttpContext; Routing; Authentication vs authorization; Model binding; Reverse proxies
### discussion-10
Connect it to performance work: allocation rate drives GC frequency; survivors get promoted and gen 2 collections are expensive; large arrays go to the LOH. Tools: `dotnet-counters`, `dotnet-trace`, memory dumps. Reducing allocations with `Span<T>` and pooling is a common follow-up.
@topics JIT and IL; Garbage collection generations; LOH; Span<T> and ArrayPool; Diagnostics tools
### discussion-11
Give a structure: the current pain, options, decision, how you would migrate and how you would know it worked. For example, extract billing first if it changes often and has clear data ownership. Warn about a distributed monolith: services that must deploy together or share a database.
@topics Bounded contexts (DDD); Strangler fig; Outbox pattern; Sagas; Eventual consistency; Observability
### discussion-12
Cover quality numbers and failure cases. Chunking too large dilutes relevance; too small loses context. Keep a labeled question set and run it on every change. When retrieval finds nothing relevant the system should say so instead of guessing.
@topics Embeddings; Vector and hybrid search; Chunking; Reranking; Prompt injection; Evaluation; Access control
### discussion-13
Work an example: 100 tokens, refill 10 per second: a client can burst 100 requests, then sustain 10 per second. In Redis, the script reads tokens and last refill time, adds the refill, subtracts one and saves, atomically. Discuss hot keys and local pre-limiting.
@topics Token and leaky bucket; Fixed and sliding windows; Redis and Lua atomicity; HTTP 429; Distributed systems trade-offs
### discussion-14
Without it, a slow dependency makes requests pile up and exhaust threads and connections, so the failure cascades. Set a timeout first, then retries with jitter, then the breaker, and add bulkheads to isolate resources. Decide what the fallback is: cached data, a queue, or a clear error.
@topics Resilience patterns; Timeouts and retries; Idempotency; Polly; Bulkheads; Cascading failures
### discussion-15
Compare on isolation, cost, migrations and noisy neighbors. With a global filter, a query cannot forget the tenant, but raw SQL can bypass it, which is why row-level security is a second barrier. Also plan per-tenant backup, restore and deletion.
@topics Multitenancy models; EF Core query filters; Row-level security; Claims and tokens; Noisy neighbor; Data privacy
