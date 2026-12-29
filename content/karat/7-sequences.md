# Shared sequences

### H1 | Browsing history | history | M | P::ace
A prep guide lists finding the longest browsing history shared by two users.

@part Longest common continuous history
Return the longest run of consecutive pages that appears in both histories (first found in `a` if tied).
@constraints up to 2,000 pages each.
@hints
- Longest common substring, over strings instead of characters.
- dp[j] = length of the match ending at a[i] and b[j].
@idea
- On equal pages extend the diagonal value, else 0.
- Track the best length and its end.
@code
public class Solution
{
    public string[] Longest(string[] a, string[] b)
    {
        var dp = new int[b.Length + 1];
        int best = 0, end = 0;
        for (int i = 0; i < a.Length; i++)
            for (int j = b.Length; j > 0; j--)          // backwards: dp[j-1] is still the old row
            {
                dp[j] = a[i] == b[j - 1] ? dp[j - 1] + 1 : 0;
                if (dp[j] > best) (best, end) = (dp[j], i + 1);
            }
        return a[(end - best)..end];
    }
}
@time O(n·m)
@space O(m)
@mistakes
- Solving the non-contiguous subsequence instead.
- Updating the row left to right.
@pattern Longest common substring DP.
@ex
new Solution().Longest(["/home","/cart","/pay","/help"], ["/faq","/cart","/pay","/home"]) => ["/cart","/pay"]
new Solution().Longest(["a"], ["b"]) => []

@part The closest pair of users
Given several histories, return the indexes `[i, j]` of the pair with the longest common continuous run.
@constraints at least two users.
@hints
- Reuse part 1 for every pair.
@idea
- Loop over pairs and keep the best.
@code
public class Solution
{
    static int Common(string[] a, string[] b)
    {
        var dp = new int[b.Length + 1];
        int best = 0;
        foreach (var page in a)
            for (int j = b.Length; j > 0; j--)
                best = Math.Max(best, dp[j] = page == b[j - 1] ? dp[j - 1] + 1 : 0);
        return best;
    }

    public int[] Closest(string[][] users)
    {
        int[] pair = [0, 1];
        int best = -1;
        for (int i = 0; i < users.Length; i++)
            for (int j = i + 1; j < users.Length; j++)
            {
                int length = Common(users[i], users[j]);
                if (length > best) (best, pair) = (length, [i, j]);
            }
        return pair;
    }
}
@time O(u² · n²)
@space O(n)
@mistakes
- Comparing a user with themselves.
@pattern Pairwise reuse of a helper.
@ex
new Solution().Closest([["a","b"],["x","y","z"],["q","x","y","z"]]) => [1,2]

@part Same order, not necessarily adjacent
Return one longest common subsequence of the two histories.
@constraints up to 1,000 pages.
@hints
- Fill an LCS table from the end, then walk forward.
@idea
- dp[i][j] over suffixes; reconstruct by following the choices.
@code
public class Solution
{
    public List<string> Subsequence(string[] a, string[] b)
    {
        var dp = new int[a.Length + 1, b.Length + 1];
        for (int i = a.Length - 1; i >= 0; i--)
        for (int j = b.Length - 1; j >= 0; j--)
            dp[i, j] = a[i] == b[j] ? dp[i + 1, j + 1] + 1 : Math.Max(dp[i + 1, j], dp[i, j + 1]);

        var result = new List<string>();
        for (int i = 0, j = 0; i < a.Length && j < b.Length;)
        {
            if (a[i] == b[j]) { result.Add(a[i]); i++; j++; }
            else if (dp[i + 1, j] >= dp[i, j + 1]) i++;
            else j++;
        }
        return result;
    }
}
@time O(n·m)
@space O(n·m)
@mistakes
- Returning only the length when the items are asked.
@pattern LCS with reconstruction.
@ex
new Solution().Subsequence(["a","x","b","c"], ["a","b","y","c"]) => ["a","b","c"]

### H2 | Playlist overlap | playlists | M | P::
Two users' song play lists.

@part Common songs
Return songs present in both, in the order of the first list, without repeats.
@constraints up to 100,000 songs.
@hints
- A set for the second list.
@idea
- `Remove` from the set as you emit, which also deduplicates.
@code
public class Solution
{
    public List<string> Common(string[] a, string[] b)
    {
        var other = b.ToHashSet();
        return a.Where(other.Remove).ToList();   // each song can be taken once
    }
}
@time O(n + m)
@space O(m)
@mistakes
- `b.Contains` inside a loop over `a`: O(n·m).
@pattern Set intersection with order.
@ex
new Solution().Common(["s1","s2","s1","s3"], ["s3","s1"]) => ["s1","s3"]

@part Longest shared prefix
How many songs from the start are identical?
@constraints any lengths.
@hints
- Stop at the first difference.
@idea
- Zip and TakeWhile.
@code
public class Solution
{
    public int Prefix(string[] a, string[] b) => a.Zip(b).TakeWhile(p => p.First == p.Second).Count();
}
@time O(min(n, m))
@space O(1)
@mistakes
- Indexing past the shorter list.
@pattern Parallel iteration.
@ex
new Solution().Prefix(["a","b","c"], ["a","b","d"]) => 2

@part Longest repeat within one list
Return the length of the longest run of songs that occurs at two different start positions.
@constraints up to 2,000 songs.
@hints
- Compare the list with itself, excluding equal indexes.
@idea
- Common substring DP with j < i.
@code
public class Solution
{
    public int LongestRepeat(string[] a)
    {
        var dp = new int[a.Length + 1];
        int best = 0;
        for (int i = 0; i < a.Length; i++)
            for (int j = i; j > 0; j--)          // only earlier positions
                best = Math.Max(best, dp[j] = a[i] == a[j - 1] ? dp[j - 1] + 1 : 0);
        return best;
    }
}
@time O(n²)
@space O(n)
@mistakes
- Matching a position with itself.
@pattern Self-comparison DP.
@ex
new Solution().LongestRepeat(["a","b","c","a","b"]) => 2
new Solution().LongestRepeat(["a","a","a"]) => 2

### H3 | Deployment sequences | deploys | M | P::
CI pipelines record the steps they ran.

@part Is it a subsequence?
Do the steps of `required` appear in `run` in that order?
@constraints any lengths.
@hints
- One pointer into `required`.
@idea
- Advance the pointer on each match.
@code
public class Solution
{
    public bool InOrder(string[] required, string[] run)
    {
        int i = 0;
        foreach (var step in run)
            if (i < required.Length && step == required[i]) i++;
        return i == required.Length;
    }
}
@time O(n)
@space O(1)
@mistakes
- Demanding adjacency.
@pattern Two pointers.
@ex
new Solution().InOrder(["build","deploy"], ["build","test","deploy"]) => true
new Solution().InOrder(["deploy","build"], ["build","deploy"]) => false

@part Shortest window containing the sequence
Return `[start, end]` of the shortest slice of `run` that contains `required` in order, or empty.
@constraints run up to 20,000, required up to 100.
@hints
- From each occurrence of the first step, match forward.
@idea
- Try every start; keep the shortest.
@code
public class Solution
{
    public int[] Window(string[] required, string[] run)
    {
        int[] best = [];
        for (int start = 0; start < run.Length; start++)
        {
            if (run[start] != required[0]) continue;
            for (int i = start, k = 0; i < run.Length; i++)
                if (run[i] == required[k] && ++k == required.Length)
                {
                    if (best.Length == 0 || i - start < best[1] - best[0]) best = [start, i];
                    break;
                }
        }
        return best;
    }
}
@time O(n²) worst case; DP gives O(n·m)
@space O(1)
@mistakes
- Stopping at the first window found.
@pattern Anchor and scan.
@ex
new Solution().Window(["a","c"], ["a","b","b","c","a","c"]) => [4,5]

@part Common steps across all pipelines
Return the longest subsequence common to three runs (length only).
@constraints each up to 100 steps.
@hints
- A 3-D LCS table.
@idea
- Match all three: diagonal + 1; else best of dropping one.
@code
public class Solution
{
    public int Common3(string[] a, string[] b, string[] c)
    {
        var d = new int[a.Length + 1, b.Length + 1, c.Length + 1];
        for (int i = 1; i <= a.Length; i++)
        for (int j = 1; j <= b.Length; j++)
        for (int k = 1; k <= c.Length; k++)
            d[i, j, k] = a[i - 1] == b[j - 1] && b[j - 1] == c[k - 1]
                ? d[i - 1, j - 1, k - 1] + 1
                : Math.Max(d[i - 1, j, k], Math.Max(d[i, j - 1, k], d[i, j, k - 1]));
        return d[a.Length, b.Length, c.Length];
    }
}
@time O(n·m·p)
@space O(n·m·p)
@mistakes
- Computing LCS of two, then with the third: not optimal.
@pattern Multi-sequence DP.
@ex
new Solution().Common3(["b","t","d","p"], ["b","d","x","p"], ["t","b","d","p"]) => 3
