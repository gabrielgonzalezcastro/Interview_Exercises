# Runtime & memory

### 10 | What does the CLR do? | q10 | - | R:3:net
@part
@answer
It is the runtime that executes IL: loads assemblies, JIT-compiles methods to machine code, manages memory with a generational garbage collector, and handles exceptions, threading and type safety.

- Tiered compilation: quick code first, optimized code for hot methods.
- GC generations 0, 1, 2 plus the large object heap; Server GC for services.
- ReadyToRun and Native AOT trade some flexibility for faster startup.

### 6 | .NET vs .NET Framework | q6 | - | R:6:net
@part
@answer
.NET Framework (up to 4.8.x) is Windows-only and receives servicing, not new features. Modern .NET (5 and later, formerly .NET Core) is cross-platform, open source, faster and released yearly, with even versions supported longer (LTS).

- Migration blockers: WebForms, WCF server, AppDomains, some Windows-only libraries.
- A strategy for large apps: strangle it route by route behind YARP, sharing code through `netstandard2.0` libraries.

### 134 | A container uses too much memory. How do you diagnose it? | q | - | R:1:mem | senior
@part
@answer
Separate managed from native memory with `dotnet-counters`, then take two dumps or GC dumps and compare which types grow and what roots them.
@detail
Common causes: unbounded caches, event handlers never removed, static collections, undisposed native resources. Check the container limit and Server GC settings before calling it a leak.
@topics Memory dumps; GC roots; Container limits; Memory leaks

### 135 | Which tools diagnose memory beyond reading logs? | q | - | R:1:mem | senior
@part
@answer
`dotnet-counters` for live metrics, `dotnet-gcdump` and `dotnet-dump` for heap contents, `dotnet-trace`, the Visual Studio profiler and PerfView.
@detail
In a dump, `dumpheap -stat` finds big types and `gcroot` shows why an object is alive. BenchmarkDotNet's memory diagnoser measures allocations of a method.
@topics Diagnostics CLI; SOS commands; BenchmarkDotNet

### 136 | How do you avoid leaks if callers forget Dispose? | q | - | R:1:mem | senior
@part
@answer
Wrap the native handle in a `SafeHandle`, whose finalizer releases it even if `Dispose` is never called.
@detail
Also enable analyzer CA2000 and use `using`. Writing your own finalizer is rarely needed; it delays collection and runs at an unpredictable time.
@topics SafeHandle; Finalizers; Dispose pattern; Analyzers

### 137 | How does .NET lay out object data? | q | - | R:1:mem | senior
@part
@answer
The runtime may reorder class fields for alignment; structs default to sequential layout. A reference object also carries a header and a method table pointer.
@detail
`[StructLayout]` controls layout for interop. Field order affects padding and cache use in large arrays.
@topics Alignment and padding; StructLayout; Interop

### 138 | What does a string field do to a struct's memory? | q | - | R:1:mem | senior
@part
@answer
The struct holds only a reference; the characters live in a separate heap object that the GC must track.
@detail
Copying the struct copies the reference, not the text. Such a struct is no longer blittable, so it cannot be pinned or reinterpreted as raw bytes.
@topics Managed references; GC tracking; Blittable types

### 139 | How does .NET memory management differ from C++? | q | - | R:1:mem | senior
@part
@answer
.NET uses a tracing, generational, compacting GC; C++ uses deterministic destruction (RAII) and explicit ownership.
@detail
Cycles are no problem for tracing GC. Non-memory resources still need `IDisposable`. Leaks in .NET mean something reachable that should not be.
@topics Garbage collection; RAII; Deterministic disposal

### 140 | How do you optimize memory usage? | q | - | R:1:mem | senior
@part
@answer
Measure first, then cut allocations: stream instead of buffering, `Span<T>`, `ArrayPool<T>`, `StringBuilder`, pre-sized collections.
@detail
Pooled arrays must be returned and may be larger than requested. `ReadAsync` over a stream avoids loading whole files. Verify each change with a benchmark.
@topics Span and Memory; ArrayPool; Streaming; Profiling

### 141 | Server GC or workstation GC for an API? | q | - | R:1:mem | senior
@part
@answer
Server GC for throughput: a heap and GC thread per core, using more memory. It is the default for ASP.NET Core.
@detail
In small containers or with many instances per host, workstation GC can use far less memory. Configure with `ServerGarbageCollector`; test under realistic load.
@topics GC modes; Throughput vs footprint; Containers

### 142 | What is the Large Object Heap and why can it hurt? | q | - | R:1:mem | senior
@part
@answer
Objects of 85,000 bytes or more go to the LOH. It is collected with generation 2 and is not compacted by default, which can fragment it.
@detail
Frequent large buffers trigger expensive collections. Pool them or stream in chunks.
@topics LOH; Gen 2; Fragmentation; ArrayPool

### 143 | How do you release unmanaged resources? | q | - | R:1:mem
@part
@answer
Implement `IDisposable` (or `IAsyncDisposable`) and call it with `using`; use `SafeHandle` for OS handles.
@detail
Dispose releases resources; it does not free the object's memory, which the GC does later. Dispose should be safe to call twice.
@topics IDisposable; await using; SafeHandle

### 144 | How does .NET 8 matter for a new project? | q | - | R:1:fund
@part
@answer
It brought C# 12 (primary constructors, collection expressions), keyed DI services, `TimeProvider`, frozen collections and more Native AOT support.
@detail
Today .NET 10 is the current LTS, so start there and mention .NET 8 as what you would upgrade from.
@topics Release history; C# 12; Keyed services; TimeProvider

### 145 | LTS or current release: how do you plan? | q | - | R:2:fund
@part
@answer
LTS releases (even versions) get three years of support; standard-term releases get two.
@detail
Plan upgrades before end of support, keep dependencies current and test on new versions early in CI.
@topics Support policy; Upgrade planning

### 146 | Self-contained vs framework-dependent deployment? | q | - | R:2:fund
@part
@answer
Framework-dependent needs the runtime installed and is small. Self-contained ships the runtime, so it is larger but independent.
@detail
Self-contained builds do not receive runtime patches from the host; you must republish. Trimming and single-file reduce size, with reflection caveats.
@topics Publishing; Runtime identifiers; Trimming; Patching

### 147 | What can AppDomains do, and what replaced them? | q | - | R:1:fund | senior
@part
@answer
In .NET Framework they isolated and unloaded code within one process. Modern .NET has a single AppDomain.
@detail
Use `AssemblyLoadContext` for plugin loading and unloading, and separate processes or containers for isolation.
@topics AssemblyLoadContext; Process isolation; Plugins

### 148 | How do you manage assembly versions and third-party dependencies? | q | - | R:1:fund | senior
@part
@answer
Follow semantic versioning, centralize versions (`Directory.Packages.props`), lock and scan dependencies.
@detail
Assembly version affects binding in .NET Framework (binding redirects); package version is what NuGet resolves. Run `dotnet list package --vulnerable`.
@topics SemVer; Central package management; Vulnerability scanning; Binding

### 149 | How do you ship a breaking fix in a widely used library? | q | - | R:1:fund | senior
@part
@answer
Prefer a non-breaking path: add the new behavior, mark the old `[Obsolete]`, and break only in a new major version with a migration guide.
@detail
For a security fix you may have to break sooner; say so clearly, offer an opt-out if safe, and communicate to consumers.
@topics Backward compatibility; Obsolete; Versioning policy

### 150 | How do you share reusable code as NuGet packages? | q | - | R:1:fund | senior
@part
@answer
Keep the package small and focused, expose DI extension methods, version it, and publish from CI to a private feed.
@detail
Multi-target if consumers differ, include symbols and Source Link, and avoid dragging in heavy dependencies.
@topics Packaging; Private feeds; Source Link; API design
