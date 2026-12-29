# Debugging

### D1 | Fix the order service | orders | M | P::ace
Some prep guides describe a format where you fix and extend existing code. These bugs are typical for .NET; they are not from Karat.

@part Totals are wrong
`Total` should sum `price × quantity` and apply a 10% discount when the subtotal is 100 or more. Find the bugs.
@constraints integer cents; lines are [price, quantity].
@hints
- Look at the loop bounds.
- Look at the comparison and the order of operations in integer math.
@idea
- The loop skips the last line.
- `>` should be `>=`.
- `90 / 100` is 0 in integer math: multiply before dividing.
@buggy
public class Solution
{
    public int Total(int[][] lines)
    {
        int sum = 0;
        for (int i = 0; i < lines.Length - 1; i++)
            sum += lines[i][0] * lines[i][1];
        if (sum > 100) sum = 90 / 100 * sum;
        return sum;
    }
}
@code
public class Solution
{
    public int Total(int[][] lines)
    {
        int sum = 0;
        foreach (var line in lines)              // no off-by-one possible
            sum += line[0] * line[1];
        if (sum >= 100) sum = sum * 90 / 100;    // boundary + multiply first
        return sum;
    }
}
@time O(n)
@space O(1)
@mistakes
- Fixing one bug and not rerunning the tests.
@pattern Read the spec, test boundaries.
@ex
new Solution().Total([[50,1],[50,1]]) => 90
new Solution().Total([[10,2]]) => 20

@part The query runs twice
`Report` should read the source exactly once and return `[count, sum]`. The `reads` counter shows it is enumerated repeatedly, and a changing source gives inconsistent results.
@constraints the input is a lazy IEnumerable.
@hints
- LINQ is deferred.
@idea
- Materialize once with `ToList`.
@buggy
public class Solution
{
    public int[] Report(int[] data)
    {
        int reads = 0;
        var query = data.Select(x => { reads++; return x; });
        int count = query.Count(x => x > 0);
        int sum = query.Sum();
        return [count, sum, reads];
    }
}
@code
public class Solution
{
    public int[] Report(int[] data)
    {
        int reads = 0;
        var items = data.Select(x => { reads++; return x; }).ToList();  // run the query once
        return [items.Count(x => x > 0), items.Sum(), reads];
    }
}
@time O(n)
@space O(n)
@mistakes
- Not knowing that each terminal operator re-runs the pipeline (and, with EF Core, the SQL).
@pattern Deferred execution: materialize once.
@ex
new Solution().Report([3,-1,4]) => [2,6,3]

@part Add a feature: best customer
Orders are `[customer, amount]`. Return the customer with the highest total (ties alphabetical), or "". The starter only handles single orders.
@constraints names are case-insensitive.
@hints
- Group before taking the maximum.
@idea
- GroupBy with an ignore-case comparer; order by total.
@buggy
public class Solution
{
    public string Best(string[][] orders) =>
        orders.OrderByDescending(o => int.Parse(o[1])).First()[0];
}
@code
public class Solution
{
    public string Best(string[][] orders) =>
        orders.GroupBy(o => o[0], StringComparer.OrdinalIgnoreCase)
              .OrderByDescending(g => g.Sum(o => int.Parse(o[1])))
              .ThenBy(g => g.Key, StringComparer.OrdinalIgnoreCase)
              .Select(g => g.Key)
              .FirstOrDefault() ?? "";
}
@time O(n log n)
@space O(n)
@mistakes
- `First()` on empty input.
@pattern Extend with grouping; cover empty and tie cases.
@ex
new Solution().Best([["ann","60"],["bo","90"],["Ann","50"]]) => "ann"
new Solution().Best([]) => ""

### D2 | Concurrency bugs | concurrency | M | P:: | race
Senior-level debugging: shared state and async code.

@part Lost updates
Increment a counter `n` times in parallel. The result is often below n.
@constraints n = 100,000.
@hints
- `count++` is read, add, write.
@idea
- Use `Interlocked.Increment` (or a lock).
@buggy
public class Solution
{
    public int Count(int n)
    {
        int count = 0;
        Parallel.For(0, n, _ => count++);
        return count;
    }
}
@code
public class Solution
{
    public int Count(int n)
    {
        int count = 0;
        Parallel.For(0, n, _ => Interlocked.Increment(ref count));  // atomic
        return count;
    }
}
@time O(n)
@space O(1)
@mistakes
- `volatile` does not make `++` atomic.
@pattern Atomic operations on shared state.
@ex
new Solution().Count(100000) => 100000

@part Sync over async
`Load` blocks a thread-pool thread for each item with `.Result` and runs them one after another. Make it concurrent and async all the way.
@constraints results must keep the input order.
@hints
- Start all tasks first, then `await Task.WhenAll`.
@idea
- Return `Task<int[]>` and never call `.Result` inside.
@buggy
public class Solution
{
    static async Task<int> Fetch(int id) { await Task.Delay(20); return id * 2; }

    public int[] Load(int[] ids) => ids.Select(id => Fetch(id).Result).ToArray();
}
@code
public class Solution
{
    static async Task<int> Fetch(int id) { await Task.Delay(20); return id * 2; }

    // All fetches run concurrently; WhenAll preserves order.
    public Task<int[]> Load(int[] ids) => Task.WhenAll(ids.Select(Fetch));
}
@time About one delay instead of n delays
@space O(n)
@mistakes
- `.Result` / `.Wait()` deadlocks under a synchronization context and starves the pool.
- Unbounded WhenAll against a real service: throttle with SemaphoreSlim.
@pattern Async all the way + WhenAll.
@ex
new Solution().Load([1,2,3]).GetAwaiter().GetResult() => [2,4,6]

@part Add a feature: compute once
`Get` must call the factory only once per key, even with many parallel callers.
@constraints thread-safe.
@hints
- `ConcurrentDictionary.GetOrAdd` may run the factory more than once.
- Store a `Lazy<T>`.
@idea
- The dictionary stores Lazy values; only the winning Lazy is evaluated.
@buggy
public class Solution
{
    private readonly Dictionary<int, int> _cache = new();
    private int _calls;

    public int Calls(int parallel)
    {
        Parallel.For(0, parallel, new ParallelOptions { MaxDegreeOfParallelism = 8 }, _ =>
        {
            if (!_cache.ContainsKey(1))
            {
                Thread.Sleep(5);
                Interlocked.Increment(ref _calls);
                _cache[1] = 42;
            }
        });
        return _calls;
    }
}
@code
using System.Collections.Concurrent;

public class Solution
{
    private readonly ConcurrentDictionary<int, Lazy<int>> _cache = new();
    private int _calls;

    private int Get(int key) => _cache.GetOrAdd(key, k => new Lazy<int>(() =>
    {
        Thread.Sleep(5);                       // expensive work
        Interlocked.Increment(ref _calls);
        return 42;
    })).Value;                                 // Lazy guarantees a single execution

    public int Calls(int parallel)
    {
        Parallel.For(0, parallel, _ => Get(1));
        return _calls;
    }
}
@time O(1) per hit
@space O(keys)
@mistakes
- Believing GetOrAdd's factory runs once.
- Caching a failed Lazy forever.
@pattern Cache-stampede protection with Lazy.
@ex
new Solution().Calls(50) => 1

### D3 | Resources and equality | resources | M | P::
More everyday .NET bugs.

@part File left open
`Lines` must dispose the reader even when a line is invalid, and return -1 in that case. Return `[result, disposed]`.
@constraints invalid means a line that is not an integer.
@hints
- `using`.
- Do not let the exception escape.
@idea
- `using var` plus `TryParse`.
@buggy
public class Solution
{
    class Reader : StringReader { public bool Disposed; public Reader(string s) : base(s) { }
        protected override void Dispose(bool d) { Disposed = true; base.Dispose(d); } }

    public int[] Lines(string text)
    {
        var reader = new Reader(text);
        int sum = 0;
        try
        {
            for (var line = reader.ReadLine(); line != null; line = reader.ReadLine())
                sum += int.Parse(line);
            reader.Dispose();
        }
        catch (FormatException) { sum = -1; }
        return [sum, reader.Disposed ? 1 : 0];
    }
}
@code
public class Solution
{
    class Reader : StringReader { public bool Disposed; public Reader(string s) : base(s) { }
        protected override void Dispose(bool d) { Disposed = true; base.Dispose(d); } }

    public int[] Lines(string text)
    {
        var reader = new Reader(text);
        int sum = 0;
        using (reader)                          // disposed on every path
        {
            for (var line = reader.ReadLine(); line != null; line = reader.ReadLine())
            {
                if (!int.TryParse(line, out int n)) { sum = -1; break; }
                sum += n;
            }
        }
        return [sum, reader.Disposed ? 1 : 0];
    }
}
@time O(n)
@space O(1)
@mistakes
- Disposing only on the happy path.
- Using exceptions for expected bad input.
@pattern `using` for deterministic cleanup.
@ex
new Solution().Lines("1\n2") => [3,1]
new Solution().Lines("1\nx") => [-1,1]

@part Duplicates survive Distinct
Points with the same coordinates should count once.
@constraints pairs of ints.
@hints
- Classes compare by reference by default.
@idea
- Use a record (value equality).
@buggy
public class Solution
{
    class Point { public int X, Y; public Point(int x, int y) { X = x; Y = y; } }

    public int Unique(int[][] points) => points.Select(p => new Point(p[0], p[1])).Distinct().Count();
}
@code
public class Solution
{
    record Point(int X, int Y);   // value-based Equals and GetHashCode

    public int Unique(int[][] points) => points.Select(p => new Point(p[0], p[1])).Distinct().Count();
}
@time O(n)
@space O(n)
@mistakes
- Overriding Equals without GetHashCode.
@pattern Value equality.
@ex
new Solution().Unique([[1,2],[1,2],[2,1]]) => 2

@part Closures capture the variable
Return the results of functions created in a loop; each should return its own index.
@constraints n small.
@hints
- A `for` loop has one variable for all iterations.
@idea
- Copy to a local inside the loop.
@buggy
public class Solution
{
    public List<int> Run(int n)
    {
        var actions = new List<Func<int>>();
        for (int i = 0; i < n; i++) actions.Add(() => i);
        return actions.Select(a => a()).ToList();
    }
}
@code
public class Solution
{
    public List<int> Run(int n)
    {
        var actions = new List<Func<int>>();
        for (int i = 0; i < n; i++)
        {
            int copy = i;                 // a new variable per iteration
            actions.Add(() => copy);
        }
        return actions.Select(a => a()).ToList();
    }
}
@time O(n)
@space O(n)
@mistakes
- Assuming `for` behaves like `foreach` (which has a fresh variable since C# 5).
@pattern Closure capture semantics.
@ex
new Solution().Run(3) => [0,1,2]
