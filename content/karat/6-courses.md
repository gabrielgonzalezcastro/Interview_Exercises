# Courses

### K1 | Student course records | courses | M | P::ace
A prep guide lists shared courses and midpoint courses as a Karat family.

@part Shared courses per pair
`enrollments` holds `[studentId, course]`. For every pair of students (ids sorted) return `"a,b"` → sorted shared courses (possibly empty).
@constraints up to 1,000 enrollments.
@hints
- Group courses per student.
- Intersect each pair once.
@idea
- student → sorted set; nested loop over ids with j > i.
@code
public class Solution
{
    public Dictionary<string, string[]> Shared(string[][] enrollments)
    {
        var by = enrollments.GroupBy(e => e[0])
                            .ToDictionary(g => g.Key, g => g.Select(e => e[1]).ToHashSet());
        var ids = by.Keys.Order(StringComparer.Ordinal).ToArray();
        var result = new Dictionary<string, string[]>();
        for (int i = 0; i < ids.Length; i++)
            for (int j = i + 1; j < ids.Length; j++)
                result[$"{ids[i]},{ids[j]}"] =
                    by[ids[i]].Where(by[ids[j]].Contains).Order(StringComparer.Ordinal).ToArray();
        return result;
    }
}
@time O(s² · c)
@space O(s² · c)
@mistakes
- Omitting pairs with nothing in common.
@pattern Group into sets, then pairwise intersect.
@ex
new Solution().Shared([["1","Math"],["2","Art"],["1","Art"],["3","Bio"]]) => {"1,2":["Art"],"1,3":[],"2,3":[]}

@part Halfway course
`pairs` of `[prerequisite, course]` form one single chain. Return the course halfway through (for even length, the earlier one).
@constraints one linear path, no cycles.
@hints
- The first course is the one nobody points to.
@idea
- Build a next-map, find the start, walk `(n-1)/2` steps.
@code
public class Solution
{
    public string Halfway(string[][] pairs)
    {
        var next = pairs.ToDictionary(p => p[0], p => p[1]);
        var start = next.Keys.Except(next.Values).Single();
        for (int steps = next.Count / 2; steps > 0; steps--) start = next[start];
        return start;
    }
}
@time O(n)
@space O(n)
@mistakes
- Off-by-one on the middle: n pairs means n+1 courses.
@pattern Linked chain from pairs.
@ex
new Solution().Halfway([["B","C"],["A","B"],["C","D"]]) => "B"
new Solution().Halfway([["A","B"],["B","C"]]) => "B"

@part Halfway on every track
Now courses can branch and merge (no cycles). Return the sorted set of halfway courses over all paths from a start to an end.
@constraints small graph (at most 100 courses).
@hints
- Enumerate paths by DFS and take each middle.
@idea
- DFS from every course without prerequisites; record the middle at each sink.
@code
public class Solution
{
    public string[] AllHalfway(string[][] pairs)
    {
        var next = pairs.ToLookup(p => p[0], p => p[1]);
        var hasPrerequisite = pairs.Select(p => p[1]).ToHashSet();
        var middles = new SortedSet<string>(StringComparer.Ordinal);
        var path = new List<string>();

        void Walk(string course)
        {
            path.Add(course);
            if (!next[course].Any()) middles.Add(path[(path.Count - 1) / 2]);
            foreach (var n in next[course]) Walk(n);
            path.RemoveAt(path.Count - 1);
        }

        foreach (var start in next.Select(g => g.Key).Where(k => !hasPrerequisite.Contains(k))) Walk(start);
        return middles.ToArray();
    }
}
@time O(paths · length), exponential in the worst case
@space O(length)
@mistakes
- A global visited set, which skips paths that share a tail.
@pattern DFS over all paths in a DAG.
@ex
new Solution().AllHalfway([["A","B"],["B","C"],["B","D"],["D","E"],["X","C"]]) => ["B","X"]

### K2 | Degree planner | planner | M | P::
Planning semesters from prerequisite pairs `[prerequisite, course]`.

@part Available now
Return sorted courses not yet taken whose prerequisites are all in `taken`.
@constraints course names come from the pairs.
@hints
- Collect all courses, then filter.
@idea
- Map course → prerequisites; check `All`.
@code
public class Solution
{
    public string[] Available(string[][] pairs, string[] taken)
    {
        var done = taken.ToHashSet();
        var needs = pairs.ToLookup(p => p[1], p => p[0]);
        return pairs.SelectMany(p => p).Distinct()
                    .Where(c => !done.Contains(c) && needs[c].All(done.Contains))
                    .Order(StringComparer.Ordinal).ToArray();
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Forgetting courses with no prerequisites.
@pattern Lookup + predicate.
@ex
new Solution().Available([["A","B"],["B","C"],["D","C"]], ["A"]) => ["B","D"]

@part Fewest semesters
With unlimited courses per semester, how many semesters are needed? -1 if there is a cycle.
@constraints up to 10,000 pairs.
@hints
- Each BFS layer is one semester.
@idea
- Kahn's algorithm processed level by level.
@code
public class Solution
{
    public int Semesters(string[][] pairs)
    {
        var next = pairs.ToLookup(p => p[0], p => p[1]);
        var pending = pairs.SelectMany(p => p).Distinct().ToDictionary(c => c, _ => 0);
        foreach (var p in pairs) pending[p[1]]++;

        var layer = pending.Where(x => x.Value == 0).Select(x => x.Key).ToList();
        int done = 0, semesters = 0;
        while (layer.Count > 0)
        {
            semesters++;
            done += layer.Count;
            layer = layer.SelectMany(c => next[c]).Where(n => --pending[n] == 0).ToList();
        }
        return done == pending.Count ? semesters : -1;
    }
}
@time O(V + E)
@space O(V + E)
@mistakes
- Counting courses instead of layers.
@pattern Layered topological sort.
@ex
new Solution().Semesters([["A","B"],["B","C"],["D","C"]]) => 3
new Solution().Semesters([["A","B"],["B","A"]]) => -1

@part All prerequisites of a course
Return every direct and indirect prerequisite of `course`, sorted.
@constraints the graph may contain cycles.
@hints
- Traverse edges backwards with a visited set.
@idea
- Reverse lookup + iterative DFS.
@code
public class Solution
{
    public string[] AllBefore(string[][] pairs, string course)
    {
        var needs = pairs.ToLookup(p => p[1], p => p[0]);
        var found = new SortedSet<string>(StringComparer.Ordinal);
        var stack = new Stack<string>(needs[course]);
        while (stack.Count > 0)
        {
            var c = stack.Pop();
            if (found.Add(c))                 // visited check also stops cycles
                foreach (var p in needs[c]) stack.Push(p);
        }
        return found.ToArray();
    }
}
@time O(V + E)
@space O(V + E)
@mistakes
- No visited set, looping on a cycle.
@pattern Reverse-graph reachability.
@ex
new Solution().AllBefore([["A","B"],["B","C"],["D","C"]], "C") => ["A","B","D"]

### K3 | Gradebook | gradebook | M | P::
Records are `[student, course, score]` strings.

@part Average per student
Return student → average score rounded to 2 decimals.
@constraints scores 0..100.
@hints
- GroupBy student.
@idea
- `Average` over each group.
@code
public class Solution
{
    public Dictionary<string, double> Averages(string[][] records) =>
        records.GroupBy(r => r[0])
               .ToDictionary(g => g.Key, g => Math.Round(g.Average(r => int.Parse(r[2])), 2));
}
@time O(n)
@space O(students)
@mistakes
- Integer division.
@pattern Group and aggregate.
@ex
new Solution().Averages([["ann","math","90"],["ann","art","85"],["bo","math","70"]]) => {"ann":87.5,"bo":70}

@part Top student per course
Return course → best student (ties: alphabetical).
@constraints as above.
@hints
- Order inside each group.
@idea
- Group by course, order by score desc then name.
@code
public class Solution
{
    public Dictionary<string, string> Best(string[][] records) =>
        records.GroupBy(r => r[1]).ToDictionary(
            g => g.Key,
            g => g.OrderByDescending(r => int.Parse(r[2])).ThenBy(r => r[0], StringComparer.Ordinal).First()[0]);
}
@time O(n log n)
@space O(n)
@mistakes
- Comparing scores as strings ("9" > "80").
@pattern Arg-max per group.
@ex
new Solution().Best([["bo","math","90"],["ann","math","90"],["cy","art","60"]]) => {"art":"cy","math":"ann"}

@part Retakes
A student may repeat a course; only the latest record counts. Return the students whose average of latest scores is at least `min`, sorted.
@constraints records are in chronological order.
@hints
- Key a dictionary by (student, course).
@idea
- Overwrite to keep the latest, then group.
@code
public class Solution
{
    public string[] Passing(string[][] records, double min)
    {
        var latest = new Dictionary<(string student, string course), int>();
        foreach (var r in records) latest[(r[0], r[1])] = int.Parse(r[2]);
        return latest.GroupBy(x => x.Key.student)
                     .Where(g => g.Average(x => x.Value) >= min)
                     .Select(g => g.Key).Order(StringComparer.Ordinal).ToArray();
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Averaging all attempts.
@pattern Deduplicate by composite key.
@ex
new Solution().Passing([["ann","math","40"],["bo","math","60"],["ann","math","80"]], 70) => ["ann"]
