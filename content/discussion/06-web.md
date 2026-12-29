# ASP.NET Core & security

### 9 | The HTTP request pipeline in ASP.NET Core | q9 | - | R:4:net
@part
@answer
Kestrel accepts the connection and creates the `HttpContext`; the request flows through middleware in registration order; routing selects an endpoint; authentication and authorization run; model binding and filters wrap the action or minimal API handler; the result is written back through the same middleware in reverse.

- A DI scope is created per request.
- Behind a reverse proxy, configure forwarded headers.
- Once the response has started you can no longer change status or headers.

### 4 | What is middleware in ASP.NET Core? | q4 | - | R:10:net
@part
@answer
Components chained into a pipeline. Each can inspect the request, call the next one, act on the response, or short-circuit. **Order matters**: exception handling first, then HTTPS, static files, routing, CORS, authentication, authorization, endpoints.

```csharp
app.Use(async (context, next) =>
{
    var watch = Stopwatch.StartNew();
    await next(context);                       // rest of the pipeline
    logger.LogInformation("{Path} {Ms} ms", context.Request.Path, watch.ElapsedMilliseconds);
});
```

- Middleware instances are effectively singletons: take scoped services as `InvokeAsync` parameters.
- Middleware sees every request; filters are MVC-specific and know about the action.

### 170 | Middleware, filters or endpoint handlers for cross-cutting concerns? | q | - | R:1:web | senior
@part
@answer
Middleware for everything about the HTTP request; filters when you need action arguments or results; handler code for business rules.
@detail
Minimal APIs use endpoint filters. Choose the narrowest scope that covers the need, to keep order and cost understandable.
@topics Middleware; Filters; Endpoint filters

### 171 | Stream with IAsyncEnumerable or paginate? | q | - | R:1:web | senior
@part
@answer
Paginate for browsing UIs; stream for exports or live consumption of large sets.
@detail
Streaming holds a database connection open for the whole response and cannot change the status code after it starts. Use keyset pagination for deep pages.
@topics IAsyncEnumerable; Keyset pagination; Backpressure

### 172 | How do you keep validation and error responses consistent? | q | - | R:1:web | senior
@part
@answer
Validate in one mechanism and return `ProblemDetails` for every error, with a global exception handler.
@detail
`[ApiController]` returns automatic 400s. Implement `IExceptionHandler` and register `AddProblemDetails`. Never leak stack traces.
@topics ProblemDetails; IExceptionHandler; Model validation

### 173 | How does Blazor Server work and what are its trade-offs? | q | - | R:1:web | senior
@part
@answer
Components run on the server; UI events and diffs travel over a SignalR connection.
@detail
Small download and direct server access, but every interaction needs the network and each user holds memory on the server. Offline use is not possible.
@topics Blazor; SignalR; Circuits

### 174 | Should Blazor components call services directly or through an API? | q | - | R:1:web | senior
@part
@answer
Server-side components may call application services directly. Add an API when other clients need it, or for WebAssembly, which runs in the browser.
@detail
Keep logic behind an interface so the transport can change. Authorization must be enforced in the server layer either way.
@topics Layering; Blazor hosting models; Authorization

### 175 | How are global exceptions handled: middleware or filters? | q | - | R:2:web
@part
@answer
Exception handling middleware (or `IExceptionHandler`) catches everything downstream; exception filters see only MVC actions.
@detail
Register it first in the pipeline, log once, and map known exceptions to status codes.
@topics Exception handling; Pipeline order

### 176 | When do you use action filters? | q | - | R:3:web
@part
@answer
For logic around controller actions that needs model binding results, such as validation, auditing or result shaping.
@detail
Order: authorization, resource, action, exception and result filters. Inject dependencies with `ServiceFilter` or `TypeFilter`.
@topics MVC filter pipeline

### 177 | How do you manage configuration and secrets? | q | - | R:2:auth
@part
@answer
Layered configuration; secrets in user-secrets for development and a vault such as Azure Key Vault in production.
@detail
Prefer managed identity so there is no secret to store. Never commit secrets; rotate them and scan the repository.
@topics Configuration providers; Key Vault; Managed identity

### 178 | What authorization models does ASP.NET Core offer? | q | - | R:2:auth
@part
@answer
Role-based, claims-based, policy-based with requirements and handlers, and resource-based.
@detail
Resource-based checks use `IAuthorizationService` when the decision depends on the loaded object, which prevents users reading each other's data.
@topics Policies; Claims; Resource-based authorization

### 179 | What must be validated in a JWT? | q | - | R:1:auth
@part
@answer
Signature, issuer, audience and expiry, configured in `AddJwtBearer` through `TokenValidationParameters` or an authority.
@detail
The payload is readable by anyone, so keep secrets out. Use short lifetimes with refresh tokens, and prefer asymmetric keys.
@topics JWT; OAuth and OpenID Connect; Token lifetime

### 180 | What is CORS and how do you configure it? | q | - | R:1:auth
@part
@answer
A browser rule controlling which origins may read responses. Configure a named policy with explicit origins and apply it with `UseCors`.
@detail
It does not protect the API from non-browser clients and is not authentication. Credentials cannot be combined with any-origin.
@topics Same-origin policy; Preflight requests
