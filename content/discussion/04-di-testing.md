# DI, patterns & testing

### 3 | What is dependency injection? | q3 | - | R:10:net
@part
@answer
A class receives its collaborators instead of creating them, usually through the constructor. .NET has a built-in container where you register interface to implementation.

- Benefits: testability, swappable implementations, one place to control lifetimes.
- It implements inversion of control; it is not the same thing as the dependency inversion principle, though they work together.
- Smells: injecting `IServiceProvider` everywhere (service locator), or a constructor with eight dependencies (the class does too much).

### 1 | Transient, scoped and singleton lifetimes | q1 | - | R:16:net
@part
@answer
**Transient**: a new instance every time it is resolved. **Scoped**: one per scope, which in ASP.NET Core is one per request. **Singleton**: one for the whole application.

- DbContext is scoped: it is not thread-safe and tracks one unit of work.
- A singleton must be thread-safe.
- **Captive dependency**: a singleton that takes a scoped service keeps it alive forever. Scope validation catches it in Development.
- From a background service, create a scope with `IServiceScopeFactory`.

### 151 | What goes wrong when a service captures a scoped DbContext? | q | - | R:1:di | senior
@part
@answer
A longer-lived service keeps one context for many requests: concurrency exceptions, stale tracked entities and memory growth.
@detail
Inject `IServiceScopeFactory` or `IDbContextFactory<T>` and create a context per unit of work. Enable `ValidateScopes` to catch it early.
@topics Captive dependency; DbContext; IDbContextFactory

### 152 | Strategy pattern: how do you select at run time without a switch? | q | - | R:1:di | senior
@part
@answer
Register several implementations and pick by key: keyed services, or a dictionary built from `IEnumerable<IStrategy>`.
@detail
Adding a strategy then means adding a class and a registration (open/closed). Handle the unknown key explicitly.
@topics Strategy pattern; Keyed services; Open/closed principle

### 153 | When is Service Locator acceptable? | q | - | R:1:di | senior
@part
@answer
At the infrastructure edge: factories, middleware setup, background services creating scopes. In business code it hides dependencies.
@detail
Hidden dependencies turn compile-time or startup errors into run-time ones and make tests harder.
@topics Service Locator; Composition root; Testability

### 154 | AddScoped vs TryAddScoped? | q | - | R:1:di | senior
@part
@answer
`AddScoped` always adds a registration. `TryAddScoped` adds only if that service type has none.
@detail
With several registrations, resolving one returns the last added, and `IEnumerable<T>` returns all. Libraries use TryAdd so applications can override them; `TryAddEnumerable` avoids duplicate implementations.
@topics Registration order; Library design; TryAddEnumerable

### 155 | How do you register several implementations of one interface? | q | - | R:1:di | senior
@part
@answer
Register each and inject `IEnumerable<T>`, or use keyed services with `[FromKeyedServices("name")]`.
@detail
Keyed services arrived in .NET 8. A factory delegate is an alternative when the choice depends on run-time data.
@topics Keyed services; IEnumerable injection; Factories

### 156 | IOptions vs IOptionsSnapshot vs IOptionsMonitor? | q | - | R:1:di | senior
@part
@answer
`IOptions`: singleton, read once. `IOptionsSnapshot`: scoped, recomputed per request. `IOptionsMonitor`: singleton with change notifications.
@detail
Snapshot cannot be injected into a singleton. Validate with `ValidateDataAnnotations().ValidateOnStart()`.
@topics Options pattern; Configuration reload; Validation

### 157 | How does DI differ between .NET Framework and modern .NET? | q | - | R:1:di | senior
@part
@answer
Framework had no built-in container, so libraries such as Autofac or Unity were added. Modern .NET builds DI into the host.
@detail
Logging, configuration and options all use the same container, and it can be replaced with a third-party one when features are missing.
@topics Generic host; Autofac; Migration

### 158 | How do the SOLID principles shape a design? | q | - | R:1:di
@part
@answer
Single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion.
@detail
Give one concrete example each from your work, and say when you deliberately did not abstract; over-engineering is also a design fault.
@topics SOLID; Trade-offs

### 159 | IServiceCollection vs IServiceProvider? | q | - | R:1:di
@part
@answer
The collection is the list of registrations at startup; the provider is built from it and resolves instances.
@detail
Avoid calling `BuildServiceProvider` while registering, which creates a second container and duplicate singletons.
@topics DI container lifecycle

### 160 | How do you inject a scoped DbContext into a singleton background service? | q | - | R:1:di
@part
@answer
You do not. Inject `IServiceScopeFactory`, create a scope per iteration and resolve the context inside it.
@detail
```csharp
await using var scope = factory.CreateAsyncScope();
var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
```
@topics BackgroundService; Scopes; DbContext
