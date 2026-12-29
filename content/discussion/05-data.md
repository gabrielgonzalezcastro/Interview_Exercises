# LINQ & EF Core

### 5 | IEnumerable vs IQueryable | q5 | - | R:8:net
@part
@answer
`IEnumerable<T>` runs delegates in memory. `IQueryable<T>` builds an expression tree that a provider (EF Core) translates, typically to SQL.

- Filtering after `AsEnumerable()` or `ToList()` loads all the rows first.
- Both are deferred: each enumeration runs the work again.
- Not every C# method can be translated; EF Core throws at run time.
- Returning `IQueryable` from a repository leaks data access concerns to callers.

### 161 | What goes wrong when AsEnumerable is called too early? | q | - | R:1:linq | senior
@part
@answer
Every later operator runs in memory, so the database returns far more rows than needed.
@detail
Keep filtering, projection and paging on `IQueryable` and materialize last. Check the generated SQL with `ToQueryString` or logging.
@topics IQueryable; Server vs client evaluation; SQL logging

### 162 | Why should a DbContext not be shared across parallel work? | q | - | R:1:linq | senior
@part
@answer
It is not thread-safe: it has one change tracker and connection state. Concurrent use throws or corrupts tracking.
@detail
Create one context per parallel operation with `IDbContextFactory`, and limit parallelism to the connection pool.
@topics Thread safety; Unit of work; Connection pooling

### 163 | What are EF Core interceptors for? | q | - | R:1:linq | senior
@part
@answer
They hook into commands, connections, transactions and SaveChanges: auditing, slow-query logging, soft delete.
@detail
Keep them cheap and predictable; hidden behavior is hard to debug. Query filters are better for tenant or soft-delete filtering.
@topics Interceptors; Auditing; Query filters

### 164 | How do you handle the N+1 query problem? | q | - | R:2:linq
@part
@answer
Load related data in one go with `Include`, or project with `Select` to just the needed fields.
@detail
N+1 comes from lazy loading or querying inside a loop. Several collection Includes can cause a cartesian explosion; `AsSplitQuery` helps.
@topics Eager loading; Projections; Split queries

### 165 | How does change tracking work, and when is it a problem? | q | - | R:2:linq
@part
@answer
The context remembers loaded entities and their original values, and SaveChanges writes the differences.
@detail
For read-only queries use `AsNoTracking`. Long-lived contexts accumulate entities and slow down. For bulk changes use `ExecuteUpdate` or `ExecuteDelete`.
@topics Change tracker; AsNoTracking; Bulk operations

### 166 | Why is marking every property as modified risky? | q | - | R:1:linq
@part
@answer
The update writes all columns, overwriting concurrent changes and possibly setting fields the client never sent.
@detail
Load the entity and copy allowed fields from a DTO, and use a concurrency token (`rowversion`).
@topics Optimistic concurrency; Over-posting; DTOs

### 167 | First, Single, FirstOrDefault, SingleOrDefault? | q | - | R:2:linq
@part
@answer
`First` takes the first match; `Single` requires exactly one. The `OrDefault` forms return default instead of throwing when there are none.
@detail
`SingleOrDefault` still throws on two matches, and must check for a second row. Use it to state a uniqueness expectation.
@topics LINQ operators; Exceptions; Query cost

### 168 | Code-first or database-first? | q | - | R:2:linq
@part
@answer
Code-first: the model drives migrations. Database-first: scaffold the model from an existing schema.
@detail
Review generated migration SQL, and apply migrations as a deployment step rather than at app startup when several instances run.
@topics Migrations; Scaffolding; Deployment

### 169 | When does a deferred query actually run? | q | - | R:1:linq
@part
@answer
On enumeration or a terminal operator such as `ToList`, `ToArray`, `Count` or `First`.
@detail
The materialized result is a snapshot: later changes to the source do not affect it, while re-enumerating the query sees them.
@topics Deferred execution; Materialization
