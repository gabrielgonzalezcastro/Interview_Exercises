# Ancestors

### A1 | Family tree | family | M | R::fast,lc653886
Public reports describe inputs as `(parent, child)` pairs of integer ids.

@part Zero or one parent
Return `[idsWithNoParent, idsWithExactlyOneParent]`, each sorted.
@constraints pairs are distinct.
@hints
- Count parents for every id, including pure parents.
@idea
- `TryAdd(parent, 0)`, increment the child.
@code
public class Solution
{
    public int[][] ZeroOrOne(int[][] pairs)
    {
        var parents = new SortedDictionary<int, int>();
        foreach (var p in pairs)
        {
            parents.TryAdd(p[0], 0);                             // parents must appear too
            parents[p[1]] = parents.GetValueOrDefault(p[1]) + 1;
        }
        return [parents.Where(x => x.Value == 0).Select(x => x.Key).ToArray(),
                parents.Where(x => x.Value == 1).Select(x => x.Key).ToArray()];
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Missing ids that never appear as a child.
@pattern In-degree counting.
@ex
new Solution().ZeroOrOne([[1,3],[2,3],[3,6],[5,6],[5,7],[4,5],[4,8]]) => [[1,2,4],[5,7,8]]

@part Common ancestor?
Do two individuals share any ancestor?
@constraints no cycles.
@hints
- Collect all ancestors of each.
@idea
- DFS upward from both and test overlap.
@code
public class Solution
{
    public bool Share(int[][] pairs, int a, int b)
    {
        var up = pairs.ToLookup(p => p[1], p => p[0]);
        HashSet<int> Ancestors(int x)
        {
            var seen = new HashSet<int>();
            var stack = new Stack<int>(up[x]);
            while (stack.Count > 0)
            {
                int n = stack.Pop();
                if (seen.Add(n)) foreach (var p in up[n]) stack.Push(p);
            }
            return seen;
        }
        return Ancestors(a).Overlaps(Ancestors(b));
    }
}
@time O(V + E)
@space O(V + E)
@mistakes
- Counting a node as its own ancestor.
@pattern Reverse-graph traversal + set intersection.
@ex
new Solution().Share([[1,3],[2,3],[3,6],[5,6],[5,7],[4,5]], 6, 7) => true
new Solution().Share([[1,3],[2,3],[4,5]], 3, 5) => false

@part Earliest ancestor
Return the ancestor farthest from `x` (most generations; ties: smallest id), or -1.
@constraints no cycles.
@hints
- BFS generation by generation.
@idea
- The last non-empty layer holds the answers.
@code
public class Solution
{
    public int Earliest(int[][] pairs, int x)
    {
        var up = pairs.ToLookup(p => p[1], p => p[0]);
        var layer = new HashSet<int> { x };
        int answer = -1;
        while (true)
        {
            layer = layer.SelectMany(n => up[n]).ToHashSet();   // one generation up
            if (layer.Count == 0) return answer;
            answer = layer.Min();
        }
    }
}
@time O(generations · E)
@space O(V)
@mistakes
- Returning the first root found, not the deepest.
@pattern Level-order BFS.
@ex
new Solution().Earliest([[1,3],[2,3],[3,6],[5,6],[4,5],[9,4]], 6) => 9
new Solution().Earliest([[1,3]], 1) => -1

### A2 | Org chart | orgchart | M | P::
Reports-to pairs `[manager, employee]`; one manager per employee.

@part Management chain
Return the managers from direct up to the top.
@constraints no cycles.
@hints
- Map employee → manager.
@idea
- Follow the map until missing.
@code
public class Solution
{
    public List<string> Chain(string[][] pairs, string who)
    {
        var boss = pairs.ToDictionary(p => p[1], p => p[0]);
        var chain = new List<string>();
        while (boss.TryGetValue(who, out var m)) chain.Add(who = m);
        return chain;
    }
}
@time O(n)
@space O(n)
@mistakes
- Scanning all pairs at each step.
@pattern Parent pointers.
@ex
new Solution().Chain([["ceo","vp"],["vp","lead"],["lead","dev"]], "dev") => ["lead","vp","ceo"]

@part Lowest common manager
Return the closest person who manages both (a manager can be one of the two), or "".
@constraints no cycles.
@hints
- Put one chain in a set, walk the other.
@idea
- Include each person in their own chain.
@code
public class Solution
{
    public string Common(string[][] pairs, string a, string b)
    {
        var boss = pairs.ToDictionary(p => p[1], p => p[0]);
        var line = new HashSet<string> { a };
        while (boss.TryGetValue(a, out a)) line.Add(a);
        for (; b != null; b = boss.GetValueOrDefault(b))
            if (line.Contains(b)) return b;
        return "";
    }
}
@time O(n)
@space O(n)
@mistakes
- Excluding the case where one manages the other.
@pattern Lowest common ancestor with parent pointers.
@ex
new Solution().Common([["ceo","vp"],["vp","a"],["vp","lead"],["lead","b"]], "a", "b") => "vp"
new Solution().Common([["vp","a"]], "vp", "a") => "vp"

@part Headcount under each manager
Return manager → number of direct and indirect reports.
@constraints up to 10,000 pairs.
@hints
- Size of a subtree = sum over children of (1 + size).
@idea
- Memoized DFS over the children lookup.
@code
public class Solution
{
    public Dictionary<string, int> Headcount(string[][] pairs)
    {
        var team = pairs.ToLookup(p => p[0], p => p[1]);
        var size = new Dictionary<string, int>();
        int Count(string m) => size.TryGetValue(m, out var s) ? s : size[m] = team[m].Sum(e => 1 + Count(e));
        return team.ToDictionary(g => g.Key, g => Count(g.Key));
    }
}
@time O(n)
@space O(n)
@mistakes
- Recomputing subtrees: O(n²).
@pattern Memoized tree DP.
@ex
new Solution().Headcount([["ceo","vp"],["vp","a"],["vp","b"]]) => {"ceo":3,"vp":2}

### A3 | Dependency graph | services | M | P::
Service dependencies `[service, dependsOn]`.

@part Direct dependents
Return the sorted services that depend directly on `s`.
@constraints names are unique.
@hints
- Filter pairs.
@idea
- LINQ filter and sort.
@code
public class Solution
{
    public string[] Dependents(string[][] pairs, string s) =>
        pairs.Where(p => p[1] == s).Select(p => p[0]).Distinct().Order(StringComparer.Ordinal).ToArray();
}
@time O(n log n)
@space O(n)
@mistakes
- Reading the direction backwards.
@pattern Edge filtering.
@ex
new Solution().Dependents([["api","db"],["web","api"],["job","db"]], "db") => ["api","job"]

@part Blast radius
`s` fails. Return every service affected directly or indirectly, sorted.
@constraints cycles are possible.
@hints
- BFS on reversed edges.
@idea
- Visited set; exclude the failed service.
@code
public class Solution
{
    public string[] Affected(string[][] pairs, string s)
    {
        var users = pairs.ToLookup(p => p[1], p => p[0]);
        var seen = new HashSet<string> { s };
        var queue = new Queue<string>([s]);
        while (queue.Count > 0)
            foreach (var u in users[queue.Dequeue()])
                if (seen.Add(u)) queue.Enqueue(u);
        seen.Remove(s);
        return seen.Order(StringComparer.Ordinal).ToArray();
    }
}
@time O(V + E)
@space O(V + E)
@mistakes
- Looping forever on a cycle.
@pattern BFS reachability.
@ex
new Solution().Affected([["api","db"],["web","api"],["job","db"],["x","y"]], "db") => ["api","job","web"]

@part Startup order
Return a valid start order (dependencies first, alphabetical when free), or empty if there is a cycle.
@constraints up to 1,000 services.
@hints
- Topological sort with a sorted set as the ready queue.
@idea
- Kahn's algorithm, always taking the smallest ready name.
@code
public class Solution
{
    public List<string> Order(string[][] pairs)
    {
        var users = pairs.ToLookup(p => p[1], p => p[0]);
        var waiting = pairs.SelectMany(p => p).Distinct().ToDictionary(x => x, _ => 0);
        foreach (var p in pairs) waiting[p[0]]++;

        var ready = new SortedSet<string>(waiting.Where(x => x.Value == 0).Select(x => x.Key), StringComparer.Ordinal);
        var order = new List<string>();
        while (ready.Count > 0)
        {
            var next = ready.Min;
            ready.Remove(next);
            order.Add(next);
            foreach (var u in users[next])
                if (--waiting[u] == 0) ready.Add(u);
        }
        return order.Count == waiting.Count ? order : new List<string>();
    }
}
@time O((V + E) log V)
@space O(V + E)
@mistakes
- Returning a partial order when a cycle exists.
@pattern Topological sort.
@ex
new Solution().Order([["api","db"],["web","api"],["api","cache"]]) => ["cache","db","api","web"]
new Solution().Order([["a","b"],["b","a"]]) => []
