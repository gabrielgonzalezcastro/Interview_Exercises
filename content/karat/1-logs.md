# Logs

### L1 | Badge access to a secured room | badge | M | R::furman,ace
A secured room keeps a log of badge events. A candidate report describes finding people whose entries and exits do not match; the rest builds on it.

@part Who forgot to badge?
`records` is in chronological order; each item is `[name, "enter"|"exit"]`. The room starts empty. Return two sorted lists: people who at some point entered without exiting, and people who exited without entering.
@constraints up to 100,000 records.
@hints
- Track who is currently inside.
- Two violations: entering while inside, exiting while outside. Also anyone still inside at the end.
@idea
- Keep a set of people inside.
- Failed `Add` on enter or failed `Remove` on exit marks a violation.
- Whoever remains inside never exited.
@code
public class Solution
{
    public string[][] Mismatched(string[][] records)
    {
        var inside = new HashSet<string>();
        var noExit = new SortedSet<string>(StringComparer.Ordinal);
        var noEntry = new SortedSet<string>(StringComparer.Ordinal);

        foreach (var r in records)
        {
            string name = r[0];
            if (r[1] == "enter") { if (!inside.Add(name)) noExit.Add(name); }
            else if (!inside.Remove(name)) noEntry.Add(name);
        }
        noExit.UnionWith(inside);   // still inside when the log ends
        return [noExit.ToArray(), noEntry.ToArray()];
    }
}
@time O(n log n) because of the sorted output
@space O(people)
@mistakes
- Forgetting those still inside at the end.
- Counting enters and exits only, which misses wrong ordering.
@pattern State tracking with sets.
@ex
new Solution().Mismatched([["Ana","enter"],["Bob","exit"],["Ana","enter"],["Cy","enter"],["Cy","exit"]]) => [["Ana"],["Bob"]]
@t
new Solution().Mismatched([]) => [[],[]]

@part Badged in too often
Now `records` is `[name, time]` in any order, time as HHMM (`"930"` = 9:30), all the same day. Find everyone with 3 or more uses inside a 60-minute window (inclusive). Return name → the times of their earliest such window.
@constraints times 0..2359.
@hints
- Convert HHMM to minutes before subtracting.
- Sort each person's times and slide over them.
@idea
- Group by name, sort by minutes.
- For each start, take all times within 60 minutes; stop at the first group of 3+.
@code
public class Solution
{
    public Dictionary<string, int[]> Frequent(string[][] records)
    {
        static int Minutes(int hhmm) => hhmm / 100 * 60 + hhmm % 100;
        var result = new Dictionary<string, int[]>();

        foreach (var person in records.GroupBy(r => r[0]))
        {
            var times = person.Select(r => int.Parse(r[1])).OrderBy(t => t).ToArray();
            for (int i = 0; i + 2 < times.Length; i++)
            {
                var window = times.Skip(i).TakeWhile(t => Minutes(t) - Minutes(times[i]) <= 60).ToArray();
                if (window.Length >= 3) { result[person.Key] = window; break; }
            }
        }
        return result;
    }
}
@time O(n log n) typical; O(n²) if one person has all records
@space O(n)
@mistakes
- Treating 930 and 1015 as 85 apart: they are 45 minutes.
- Sorting the times as strings.
@pattern Group, sort, sliding time window.
@ex
new Solution().Frequent([["Ana","1015"],["Ana","930"],["Ana","950"],["Bob","800"],["Bob","900"],["Bob","1001"]]) => {"Ana":[930,950,1015]}
@t
new Solution().Frequent([["Bob","800"],["Bob","830"],["Bob","900"]]) => {"Bob":[800,830,900]}

@part Largest group present at once
With `[name, "enter"|"exit"]` events in order and a clean log, return the sorted names of the largest group ever in the room together (first one if tied).
@constraints every exit matches an earlier enter.
@hints
- Simulate the room.
- Copy the set only when you beat the record.
@idea
- Maintain the current occupants.
- Snapshot after an enter that makes the set larger than the best.
@code
public class Solution
{
    public string[] LargestGroup(string[][] records)
    {
        var inside = new SortedSet<string>(StringComparer.Ordinal);
        string[] best = [];
        foreach (var r in records)
        {
            if (r[1] == "exit") { inside.Remove(r[0]); continue; }
            inside.Add(r[0]);
            if (inside.Count > best.Length) best = inside.ToArray();   // snapshot
        }
        return best;
    }
}
@time O(n log p), plus O(p) per new record size
@space O(p)
@mistakes
- Storing a reference to the live set instead of a copy.
@pattern Event sweep.
@ex
new Solution().LargestGroup([["Bob","enter"],["Ana","enter"],["Bob","exit"],["Cy","enter"],["Dee","enter"],["Ana","exit"]]) => ["Ana","Cy","Dee"]
@t
new Solution().LargestGroup([]) => []

### L2 | Server session log | sessions | M | P::
Login and logout events from an application server.

@part Sessions still open
Events are `[user, "login"|"logout"]` in order. A user may have several concurrent sessions. Return the sorted users that still have at least one open session.
@constraints a logout without a session is ignored.
@hints
- Count, do not just flag.
- Do not let counts go negative.
@idea
- Dictionary user → open sessions.
@code
public class Solution
{
    public string[] StillOpen(string[][] events)
    {
        var open = new Dictionary<string, int>();
        foreach (var e in events)
        {
            int n = open.GetValueOrDefault(e[0]);
            open[e[0]] = e[1] == "login" ? n + 1 : Math.Max(0, n - 1);
        }
        return open.Where(p => p.Value > 0).Select(p => p.Key).Order(StringComparer.Ordinal).ToArray();
    }
}
@time O(n + u log u)
@space O(u)
@mistakes
- Using a set, which loses concurrent sessions.
@pattern Counting with a dictionary.
@ex
new Solution().StillOpen([["ann","login"],["ann","login"],["ann","logout"],["bo","logout"]]) => ["ann"]

@part Total time online
Events are now `[user, "login"|"logout", seconds]` sorted by time, with one session per user and matching pairs. Return user → total seconds.
@constraints timestamps are integers as strings.
@hints
- Remember the login time.
@idea
- On logout add `now - start`.
@code
public class Solution
{
    public Dictionary<string, int> TimeOnline(string[][] events)
    {
        var start = new Dictionary<string, int>();
        var total = new Dictionary<string, int>();
        foreach (var e in events)
        {
            int at = int.Parse(e[2]);
            if (e[1] == "login") start[e[0]] = at;
            else if (start.Remove(e[0], out int from))
                total[e[0]] = total.GetValueOrDefault(e[0]) + at - from;
        }
        return total;
    }
}
@time O(n)
@space O(u)
@mistakes
- Indexer on a missing key throws KeyNotFoundException.
@pattern Pairing start and end events.
@ex
new Solution().TimeOnline([["ann","login","10"],["bo","login","20"],["ann","logout","40"],["ann","login","50"],["ann","logout","55"],["bo","logout","90"]]) => {"ann":35,"bo":70}

@part Peak concurrency
Given sessions `[start, end)`, return `[peak, firstTimeOfPeak]`.
@constraints at least one session; start < end.
@hints
- Turn each session into +1 and -1 events.
- At equal times process the -1 first.
@idea
- Sort events by (time, delta) and keep a running sum.
@code
public class Solution
{
    public int[] Peak(int[][] sessions)
    {
        var events = sessions.SelectMany(s => new[] { (time: s[0], delta: 1), (time: s[1], delta: -1) })
                             .OrderBy(e => e.time).ThenBy(e => e.delta);   // -1 before +1
        int now = 0, peak = 0, at = 0;
        foreach (var (time, delta) in events)
        {
            now += delta;
            if (now > peak) (peak, at) = (now, time);
        }
        return [peak, at];
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Counting [1,5) and [5,9) as overlapping.
@pattern Sweep line.
@ex
new Solution().Peak([[1,5],[2,7],[5,9],[6,8]]) => [3,6]

### L3 | Application error log | errorlog | M | P::
Lines look like `"<seconds> <LEVEL> <service> <message>"`.

@part Count by level
Return level → number of lines.
@constraints well-formed lines.
@hints
- Split on spaces; take the second field.
@idea
- GroupBy the second token.
@code
public class Solution
{
    public Dictionary<string, int> ByLevel(string[] lines) =>
        lines.GroupBy(l => l.Split(' ')[1]).ToDictionary(g => g.Key, g => g.Count());
}
@time O(total length)
@space O(levels)
@mistakes
- Using `Contains("ERROR")`, which also matches message text.
@pattern Parse and group.
@ex
new Solution().ByLevel(["1 INFO api ok","2 ERROR db down","3 ERROR api 500"]) => {"ERROR":2,"INFO":1}

@part Noisiest service
Return the service with most ERROR lines; break ties alphabetically. Empty string if there are no errors.
@constraints as above.
@hints
- Filter, group, order by count then name.
@idea
- LINQ pipeline with `ThenBy` for the tie.
@code
public class Solution
{
    public string Noisiest(string[] lines) =>
        lines.Select(l => l.Split(' ', 4))
             .Where(p => p[1] == "ERROR")
             .GroupBy(p => p[2])
             .OrderByDescending(g => g.Count())
             .ThenBy(g => g.Key, StringComparer.Ordinal)
             .Select(g => g.Key)
             .FirstOrDefault() ?? "";
}
@time O(n + s log s)
@space O(n)
@mistakes
- `First()` on an empty sequence throws.
@pattern Filter, group, rank.
@ex
new Solution().Noisiest(["1 ERROR db a","2 ERROR api b","3 INFO db c"]) => "api"
@t
new Solution().Noisiest(["1 INFO db a"]) => ""

@part Alert on bursts
Return sorted services that had at least `k` errors within any `w` seconds (inclusive). Lines are time-ordered.
@constraints k >= 1.
@hints
- One queue of timestamps per service.
@idea
- Enqueue, drop entries older than `w`, check the count.
@code
public class Solution
{
    public string[] Bursts(string[] lines, int k, int w)
    {
        var recent = new Dictionary<string, Queue<int>>();
        var alerts = new SortedSet<string>(StringComparer.Ordinal);
        foreach (var p in lines.Select(l => l.Split(' ', 4)).Where(p => p[1] == "ERROR"))
        {
            int at = int.Parse(p[0]);
            if (!recent.TryGetValue(p[2], out var q)) recent[p[2]] = q = new Queue<int>();
            q.Enqueue(at);
            while (at - q.Peek() > w) q.Dequeue();
            if (q.Count >= k) alerts.Add(p[2]);
        }
        return alerts.ToArray();
    }
}
@time O(n log s)
@space O(n)
@mistakes
- Fixed time buckets miss bursts across a boundary.
@pattern Sliding window per key.
@ex
new Solution().Bursts(["1 ERROR db x","5 ERROR db x","9 ERROR api x","11 ERROR db x","40 ERROR api x"], 3, 10) => ["db"]
