# Strings

### S1 | Letters and line wrapping | wrap | M | P::
Word puzzles followed by text layout.

@part Can these letters make the word?
Return the first word of `words` that can be built from the characters of `letters` (each used once), or "".
@constraints lowercase letters.
@hints
- Count the available letters.
- Each word consumes from a copy of the counts.
@idea
- Count `letters`; a word fits if no letter is needed more often than available.
@code
public class Solution
{
    public string FirstBuildable(string[] words, string letters)
    {
        var have = letters.GroupBy(c => c).ToDictionary(g => g.Key, g => g.Count());
        bool Fits(string w) => w.GroupBy(c => c).All(g => have.GetValueOrDefault(g.Key) >= g.Count());
        return words.FirstOrDefault(Fits) ?? "";
    }
}
@time O(total characters)
@space O(alphabet)
@mistakes
- Using a set and ignoring repeated letters.
@pattern Frequency comparison.
@ex
new Solution().FirstBuildable(["apple","plea","pal"], "aplex") => "plea"
@t
new Solution().FirstBuildable(["zz"], "z") => ""

@part Word wrap
Join `words` with `-` into lines no longer than `width`, packing each line greedily.
@constraints every word fits in a line.
@hints
- Would adding dash + word exceed the width?
@idea
- Keep the current line; flush it when the next word does not fit.
@code
public class Solution
{
    public List<string> Wrap(string[] words, int width)
    {
        var lines = new List<string>();
        var line = "";
        foreach (var w in words)
        {
            if (line == "") line = w;
            else if (line.Length + 1 + w.Length <= width) line += "-" + w;
            else { lines.Add(line); line = w; }
        }
        if (line != "") lines.Add(line);      // do not lose the last line
        return lines;
    }
}
@time O(total length · width)
@space O(total length)
@mistakes
- Dropping the final line.
- Forgetting the separator in the length.
@pattern Greedy accumulation.
@ex
new Solution().Wrap(["the","day","began","as","still"], 9) => ["the-day","began-as","still"]

@part Justify
Wrap as above, then pad each line with extra `-` so it is exactly `width`. Spread padding evenly, left gaps first. A single-word line stays as is.
@constraints as above.
@hints
- Compute the spare characters and divide by the number of gaps.
@idea
- Each gap gets `total / gaps`, the first `total % gaps` get one more.
@code
public class Solution
{
    public List<string> Justify(string[] words, int width)
    {
        var result = new List<string>();
        var line = new List<string>();
        int letters = 0;

        void Flush()
        {
            if (line.Count == 0) return;
            var sb = new System.Text.StringBuilder(line[0]);
            int gaps = line.Count - 1, dashes = width - letters;
            for (int i = 1; i < line.Count; i++)
            {
                int n = dashes / gaps + (i <= dashes % gaps ? 1 : 0);
                sb.Append('-', n).Append(line[i]);
            }
            result.Add(sb.ToString());
            line.Clear();
            letters = 0;
        }

        foreach (var w in words)
        {
            if (letters + line.Count + w.Length > width) Flush();   // line.Count = minimum dashes
            line.Add(w);
            letters += w.Length;
        }
        Flush();
        return result;
    }
}
@time O(total length)
@space O(width)
@mistakes
- Division by zero on one-word lines.
@pattern Greedy packing + even distribution.
@ex
new Solution().Justify(["the","day","began","as","still"], 10) => ["the----day","began---as","still"]

### S2 | Scrambled inbox | scramble | M | P::
Cleaning up text messages.

@part Same letters?
Are `a` and `b` anagrams, ignoring case and spaces?
@constraints ASCII.
@hints
- Normalize, then sort.
@idea
- Filter spaces, lowercase, sort, compare.
@code
public class Solution
{
    public bool Same(string a, string b)
    {
        static string Key(string s) => new(s.Where(c => c != ' ').Select(char.ToLowerInvariant).Order().ToArray());
        return Key(a) == Key(b);
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Comparing `char[]` with `==` (reference equality).
@pattern Canonical form.
@ex
new Solution().Same("Dirty room", "dormitory") => true
new Solution().Same("abc", "abd") => false

@part Reverse the words
Reverse word order, collapsing extra spaces.
@constraints may have leading and trailing spaces.
@hints
- Split with RemoveEmptyEntries.
@idea
- Split, reverse, join.
@code
public class Solution
{
    public string ReverseWords(string s) =>
        string.Join(' ', s.Split(' ', StringSplitOptions.RemoveEmptyEntries).Reverse<string>());
}
@time O(n)
@space O(n)
@mistakes
- Keeping empty entries from double spaces.
@pattern Tokenize and transform.
@ex
new Solution().ReverseWords("  ship  it now ") => "now it ship"

@part Compress runs
Encode runs as letter plus count (`aaab` → `a3b`; count 1 omitted), returning the original if not shorter.
@constraints letters only.
@hints
- Walk run by run.
@idea
- Find the end of each run, append, jump.
@code
public class Solution
{
    public string Compress(string s)
    {
        var sb = new System.Text.StringBuilder();
        for (int i = 0, j = 0; i < s.Length; i = j)
        {
            while (j < s.Length && s[j] == s[i]) j++;
            sb.Append(s[i]);
            if (j - i > 1) sb.Append(j - i);
        }
        return sb.Length < s.Length ? sb.ToString() : s;
    }
}
@time O(n)
@space O(n)
@mistakes
- Forgetting the last run.
@pattern Run-length encoding.
@ex
new Solution().Compress("aaaabccc") => "a4bc3"
new Solution().Compress("abc") => "abc"

### S3 | Username rules | usernames | M | P::
A signup service.

@part Validate
A name is valid if it has 3–16 characters, only letters, digits or `_`, and starts with a letter.
@constraints ASCII input.
@hints
- Check length, first char, then all.
@idea
- Three independent conditions.
@code
public class Solution
{
    public bool IsValid(string name) =>
        name.Length is >= 3 and <= 16
        && char.IsAsciiLetter(name[0])
        && name.All(c => char.IsAsciiLetterOrDigit(c) || c == '_');
}
@time O(n)
@space O(1)
@mistakes
- Accessing `name[0]` before checking the length.
@pattern Guarded predicate.
@ex
new Solution().IsValid("dev_01") => true
new Solution().IsValid("1abc") => false
@t
new Solution().IsValid("") => false

@part Suggest a free name
If `name` is taken (case-insensitive), append 1, 2, 3… until free.
@constraints the taken list may hold 100,000 names.
@hints
- A HashSet with a comparer.
@idea
- Load into an ignore-case set, then probe.
@code
public class Solution
{
    public string Suggest(string name, string[] taken)
    {
        var used = new HashSet<string>(taken, StringComparer.OrdinalIgnoreCase);
        if (!used.Contains(name)) return name;
        for (int i = 1; ; i++)
            if (!used.Contains(name + i)) return name + i;
    }
}
@time O(t)
@space O(t)
@mistakes
- Lowercasing the returned name instead of using a comparer.
@pattern Set probing.
@ex
new Solution().Suggest("Ann", ["ann","ANN1"]) => "Ann2"

@part Find lookalikes
Group names that become equal after mapping `0→o`, `1→l`, removing `_` and ignoring case. Return groups of size 2+ in first-seen order.
@constraints names are valid.
@hints
- Define one canonical function.
@idea
- GroupBy the canonical form.
@code
public class Solution
{
    public List<string[]> Lookalikes(string[] names)
    {
        static string Key(string n) => n.ToLowerInvariant().Replace('0', 'o').Replace('1', 'l').Replace("_", "");
        return names.GroupBy(Key).Where(g => g.Count() > 1).Select(g => g.ToArray()).ToList();
    }
}
@time O(total length)
@space O(total length)
@mistakes
- Comparing every pair: O(n²).
@pattern Canonical key grouping.
@ex
new Solution().Lookalikes(["paul","pau1","bo_b","b0b","zed"]) => [["paul","pau1"],["bo_b","b0b"]]
