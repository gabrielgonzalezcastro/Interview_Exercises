# Hashing

### 1 | Two Sum | two-sum | E | R:9:as
Return the indices of the two elements of `nums` that add up to `target`. Exactly one pair exists.

Signature: `int[] TwoSum(int[] nums, int target)`
@constraints 2 <= nums.Length <= 10,000; one valid answer; an element cannot be used twice.
@hints
- For each x you are looking for `target - x`.
- Remember the values already seen and their indices.
@idea
- Walk the array once with a dictionary value → index.
- Before storing x, check whether its complement is there.
@code
public class Solution
{
    public int[] TwoSum(int[] nums, int target)
    {
        var seen = new Dictionary<int, int>(); // value -> index
        for (int i = 0; i < nums.Length; i++)
        {
            // Check first, so an element never pairs with itself.
            if (seen.TryGetValue(target - nums[i], out int j))
                return [j, i];
            seen[nums[i]] = i;
        }
        return [];
    }
}
@time O(n)
@space O(n)
@mistakes
- `seen.Add` throwing on duplicate values.
- Sorting first and losing the original indices.
@pattern Complement lookup in a hash map.
@ex
new Solution().TwoSum([3,8,5,11], 13) => [1,2]
new Solution().TwoSum([4,4], 8) => [0,1]
@t
new Solution().TwoSum([-1,-2,-3], -5) => [1,2]

### 242 | Valid Anagram | valid-anagram | E | R:4:as
Is `t` made of exactly the same letters as `s`, possibly in another order?

Signature: `bool IsAnagram(string s, string t)`
@constraints 1 <= s.Length, t.Length <= 50,000; lowercase English letters.
@hints
- Different lengths settle it immediately.
- Count up for one string and down for the other.
@idea
- Compare lengths.
- Use 26 counters: increment for `s`, decrement for `t`.
- All must end at zero.
@code
public class Solution
{
    public bool IsAnagram(string s, string t)
    {
        if (s.Length != t.Length) return false;

        var count = new int[26];
        for (int i = 0; i < s.Length; i++)
        {
            count[s[i] - 'a']++;
            count[t[i] - 'a']--;
        }
        return count.All(c => c == 0);
    }
}
@time O(n)
@space O(1)
@mistakes
- Sorting both strings (works, but O(n log n); say so).
- Assuming lowercase ASCII without asking; for Unicode use a dictionary.
@pattern Frequency counting.
@ex
new Solution().IsAnagram("listen", "silent") => true
new Solution().IsAnagram("aab", "abb") => false
@t
new Solution().IsAnagram("a", "ab") => false

### 387 | First Unique Character in a String | first-unique-character-in-a-string | E | R:4:as
Return the index of the first character that occurs exactly once in `s`, or -1.

Signature: `int FirstUniqChar(string s)`
@constraints 1 <= s.Length <= 100,000; lowercase English letters.
@hints
- You need the total count before you can decide.
- Two passes are fine.
@idea
- First pass counts each letter.
- Second pass returns the first index with count 1.
@code
public class Solution
{
    public int FirstUniqChar(string s)
    {
        var count = new int[26];
        foreach (char c in s) count[c - 'a']++;

        for (int i = 0; i < s.Length; i++)
            if (count[s[i] - 'a'] == 1) return i;
        return -1;
    }
}
@time O(n)
@space O(1)
@mistakes
- Using `IndexOf`/`LastIndexOf` per character: O(n²) on large alphabets.
- Returning the character instead of its index.
@pattern Two-pass frequency counting.
@ex
new Solution().FirstUniqChar("swiss") => 1
new Solution().FirstUniqChar("aabb") => -1
@t
new Solution().FirstUniqChar("z") => 0

### 128 | Longest Consecutive Sequence | longest-consecutive-sequence | M | R:4:hc
Return the length of the longest run of consecutive integers that can be formed from the values of `nums`. Aim for O(n).

Signature: `int LongestConsecutive(int[] nums)`
@constraints 0 <= nums.Length <= 100,000; -1,000,000,000 <= nums[i] <= 1,000,000,000.
@hints
- Put everything in a HashSet.
- Only start counting from a number whose predecessor is missing.
@idea
- Build a set.
- For each x with no x-1 in the set, walk x+1, x+2, … and measure the run.
- Each value is visited at most twice.
@code
public class Solution
{
    public int LongestConsecutive(int[] nums)
    {
        var set = new HashSet<int>(nums);
        int best = 0;

        foreach (int x in set)              // iterate the set, not nums (duplicates)
        {
            if (set.Contains(x - 1)) continue;   // not the start of a run

            int length = 1;
            while (set.Contains(x + length)) length++;
            best = Math.Max(best, length);
        }
        return best;
    }
}
@time O(n) average
@space O(n)
@mistakes
- Counting from every element, which degrades to O(n²).
- Iterating `nums` with many duplicate run starts.
@pattern Hash set membership with run-start detection.
@ex
new Solution().LongestConsecutive([50,3,1,4,2,2,49]) => 4
new Solution().LongestConsecutive([]) => 0
@t
new Solution().LongestConsecutive([0,-1,1]) => 3

### 49 | Group Anagrams | group-anagrams | M | R:2:hc
Group the words that are anagrams of each other.

Signature: `IList<IList<string>> GroupAnagrams(string[] strs)`
@constraints 1 <= strs.Length <= 10,000; lowercase words of length 0 to 100.
@hints
- All anagrams share something you can use as a key.
- The sorted letters of a word make a good key.
@idea
- For each word, sort its characters to get a key.
- Append the word to the list for that key.
@code
public class Solution
{
    public IList<IList<string>> GroupAnagrams(string[] strs)
    {
        var groups = new Dictionary<string, IList<string>>();
        foreach (string word in strs)
        {
            char[] letters = word.ToCharArray();
            Array.Sort(letters);
            string key = new(letters);          // strings compare by value; char[] would not

            if (!groups.TryGetValue(key, out var list))
                groups[key] = list = new List<string>();
            list.Add(word);
        }
        return groups.Values.ToList();
    }
}
@time O(n · k log k), k = word length
@space O(n · k)
@mistakes
- Using a `char[]` as the dictionary key.
- Summing character codes as a key (different words collide).
@pattern Canonical key + grouping in a hash map.
@ex
new Solution().GroupAnagrams(["tea","tan","ate","nat","bat"]) => [["tea","ate"],["tan","nat"],["bat"]]
@t
new Solution().GroupAnagrams([""]) => [[""]]
