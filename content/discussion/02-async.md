# Async & threading

### 8 | What does ConfigureAwait(false) do? | q8 | - | R:4:net | senior
@part
@answer
By default `await` captures the current SynchronizationContext (or TaskScheduler) and resumes on it. `ConfigureAwait(false)` says the continuation does not need it.

- Use it in general-purpose libraries: avoids needless marshaling and some deadlocks when a UI caller blocks.
- ASP.NET Core has no SynchronizationContext, so it changes nothing for app code there.
- Do not use it where the next line touches UI controls.
- It is not a fix for sync-over-async; the fix is not blocking.

### 2 | How do async and await work? | q2 | - | R:11:net
@part
@answer
The compiler turns an async method into a state machine. At an `await` on an incomplete task, the method returns to its caller and the thread is freed; when the operation completes, the rest runs as a continuation.

- For I/O no thread is blocked while waiting. That is the scalability gain; it does not make one request faster.
- `async` does not create a thread. Use `Task.Run` for CPU work off a UI thread.
- Avoid `async void` except event handlers: exceptions cannot be awaited.
- Never block with `.Result` or `.Wait()`. Pass a `CancellationToken` through.

```csharp
var (user, orders) = (GetUserAsync(id, ct), GetOrdersAsync(id, ct)); // start both
await Task.WhenAll(user, orders);                                    // then await
```

### 115 | Why can Task.Run be an anti-pattern in server code? | q | - | R:2:async | senior
@part
@answer
In ASP.NET Core the request already runs on a pool thread. `Task.Run` just moves work to another pool thread, adding overhead without freeing capacity.
@detail
It does not make synchronous I/O asynchronous. Fire-and-forget `Task.Run` loses exceptions and may use disposed scoped services. For background work use a queue with a hosted service.
@topics Thread pool; CPU vs I/O bound; BackgroundService; Request scope

### 116 | How do you diagnose thread pool starvation in ASP.NET Core? | q | - | R:2:async | senior
@part
@answer
Symptoms: latency and timeouts with low CPU. Watch thread pool queue length and thread count with `dotnet-counters`, then inspect stacks in a dump or trace.
@detail
Look for `.Result`, `.Wait()`, synchronous I/O and `Thread.Sleep`. The pool adds threads slowly, so bursts stall. The fix is async all the way; `SetMinThreads` only buys time.
@topics Thread pool; dotnet-counters; dotnet-dump; Sync-over-async

### 117 | What happens behind the scenes at an await? | q | - | R:1:async | senior
@part
@answer
The state machine asks the awaiter whether it has completed. If so it continues synchronously; if not it saves its state, registers a continuation and returns.
@detail
The captured context or scheduler decides where the continuation runs. Execution context (AsyncLocal) flows with it. Exceptions are stored in the returned task.
@topics Awaiter pattern; State machine; Continuations; ExecutionContext

### 118 | How do exceptions differ between async Task and async void? | q | - | R:1:async | senior
@part
@answer
In `async Task` the exception is stored in the task and rethrown on await. In `async void` there is no task, so it is raised on the current context and usually crashes the process.
@detail
A try/catch around the call cannot catch it. Use `async void` only for event handlers, and catch everything inside them.
@topics Exception handling; async void; Event handlers

### 119 | Does .NET have a synchronization context by default? | q | - | R:1:async | senior
@part
@answer
No. Console apps and ASP.NET Core have none; WinForms, WPF, MAUI and classic ASP.NET install one.
@detail
Without it, continuations run on any pool thread. Do not rely on thread affinity, such as holding a `Monitor` across an await (the compiler forbids `await` inside `lock`).
@topics SynchronizationContext; UI threading; lock and await

### 120 | What does .Result on database calls do under heavy load? | q | - | R:1:async | senior
@part
@answer
Each request blocks a thread while waiting, so threads run out, requests queue and time out, although the database and CPU may be fine.
@detail
It also wraps exceptions in `AggregateException`. Use `await` with async EF Core methods and pass the request's cancellation token.
@topics Thread pool starvation; EF Core async; AggregateException

### 121 | ValueTask vs Task: when, and what are the pitfalls? | q | - | R:1:async | senior
@part
@answer
`ValueTask<T>` avoids an allocation when a result is often available synchronously, such as a cache hit.
@detail
Await it only once, never concurrently, and do not call `.Result` before completion. Default to `Task`; use `ValueTask` on measured hot paths. `AsTask()` converts it when you need to await more than once.
@topics Allocations; Task; IValueTaskSource; Hot paths

### 122 | When is ReaderWriterLockSlim better than lock? | q | - | R:1:async | senior
@part
@answer
When reads greatly outnumber writes and each read holds the lock long enough: many readers proceed together, writers are exclusive.
@detail
It costs more than `lock`, so short sections are often faster with `lock`. It has thread affinity, so never use it across `await`. Consider `ConcurrentDictionary` or immutable snapshots.
@topics Reader-writer locks; Contention; Immutable collections

### 123 | Interlocked or lock? | q | - | R:1:async | senior
@part
@answer
`Interlocked` performs one atomic operation on one variable (increment, exchange, compare-exchange). `lock` protects a block, so several fields can change together.
@detail
Compare-and-swap loops build lock-free updates. Two Interlocked calls in a row are not atomic as a pair.
@topics Atomic operations; CAS; Critical sections

### 124 | When would you use SpinLock or SpinWait? | q | - | R:1:async | senior
@part
@answer
Only for extremely short waits, where busy-waiting costs less than blocking and a context switch.
@detail
`SpinLock` is a struct: never keep it in a readonly field. Never spin around I/O. `lock` already spins briefly before blocking, so measure first.
@topics Spinning vs blocking; Context switches; Benchmarking

### 125 | What are Monitor.Wait and Monitor.Pulse for? | q | - | R:1:async | senior
@part
@answer
They are condition variables: `Wait` releases the lock and sleeps until pulsed, then reacquires it.
@detail
Call them only inside the lock and re-check the condition in a `while`. A pulse with no waiter is lost. `Channel<T>` or `SemaphoreSlim` are usually simpler.
@topics Monitor; Condition variables; Producer/consumer; Channels

### 126 | How can task-based code deadlock, and how do you avoid it? | q | - | R:1:async | senior
@part
@answer
Either blocking on a task whose continuation needs the blocked thread, or two locks taken in opposite orders.
@detail
Avoid with async all the way, a consistent lock order, timeouts (`Wait` with a limit) and not calling unknown code while holding a lock.
@topics Deadlock conditions; Lock ordering; SynchronizationContext

### 127 | Task.Run, a dedicated thread, or the thread pool for background work? | q | - | R:1:async | senior
@part
@answer
Short CPU work: `Task.Run`. A long-running blocking loop: a dedicated thread or `TaskCreationOptions.LongRunning`. Service work in ASP.NET Core: `BackgroundService`.
@detail
`LongRunning` with an async delegate is pointless, because the thread is released at the first await. Honor the stopping token on shutdown, and use a durable queue if work must survive restarts.
@topics BackgroundService; LongRunning; Graceful shutdown; Durable queues

### 128 | What is the async state machine? | q | - | R:1:async | senior
@part
@answer
A compiler-generated type holding the method's locals and a state number; `MoveNext` resumes from the last await.
@detail
If the method completes synchronously, little or nothing is allocated; otherwise the state moves to the heap. This explains why `ref struct` locals cannot live across an await.
@topics Compiler transformation; Allocations; ref struct

### 129 | What should happen when the client disconnects? | q | - | R:1:async | senior
@part
@answer
Accept a `CancellationToken` in the action (bound to `HttpContext.RequestAborted`) and pass it to every async call.
@detail
Cancellation is cooperative. Do not cancel halfway through a write that must complete. Link it with a timeout using `CreateLinkedTokenSource`.
@topics Cooperative cancellation; RequestAborted; Linked tokens

### 130 | How do you limit concurrency? | q | - | R:1:async | senior
@part
@answer
Use `Parallel.ForEachAsync` with `MaxDegreeOfParallelism`, or a `SemaphoreSlim` around each operation.
@detail
Release in `finally`. `Task.WhenAll` over thousands of items can exhaust sockets or database connections. For producer/consumer use a bounded `Channel`.
@topics SemaphoreSlim; Parallel.ForEachAsync; Backpressure; Channels

### 131 | How do you inspect all failures from Task.WhenAll? | q | - | R:1:async | senior
@part
@answer
`await` rethrows only the first exception. Keep the combined task and read `task.Exception.InnerExceptions`.
@detail
```csharp
var all = Task.WhenAll(tasks);
try { await all; }
catch { foreach (var e in all.Exception!.InnerExceptions) logger.LogError(e, "failed"); }
```
WhenAll waits for every task to finish even after one fails.
@topics AggregateException; Task.WhenAll; Logging

### 132 | Does wrapping I/O in Task.Run help? | q | - | R:1:async | senior
@part
@answer
Not on a server. A thread is still blocked if the I/O is synchronous, and a true async API needs no `Task.Run`.
@detail
In a UI app it can keep the interface responsive while calling a sync-only API. Prefer the library's async method.
@topics I/O completion; Scalability; UI responsiveness

### 133 | lock vs Monitor vs Mutex vs SemaphoreSlim? | q | - | R:1:async | senior
@part
@answer
`lock` is syntax over `Monitor`, which adds `TryEnter` with timeout. `Mutex` can work across processes and is much slower. `SemaphoreSlim` allows N entrants and has `WaitAsync`.
@detail
Lock on a private object, never `this` or a string. .NET 9 added the `System.Threading.Lock` type for `lock`.
@topics Synchronization primitives; Cross-process locking; Distributed locks (contrast)
