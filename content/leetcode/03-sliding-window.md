# Sliding Window

### 121 | Best Time to Buy and Sell Stock | best-time-to-buy-and-sell-stock | E | P
`prices[i]` is a stock price on day i. Buy once and sell on a later day. Return the best profit, or 0 if none is possible.

Signature: `int MaxProfit(int[] prices)`
@constraints 1 <= prices.Length <= 100,000; 0 <= prices[i] <= 10,000.
@hints
- For each selling day, which buying day would you want?
- Track the lowest price so far.
@idea
- Walk the days once, remembering the cheapest price.
- The profit today is price minus that minimum; keep the best.
@code
public class Solution
{
    public int MaxProfit(int[] prices)
    {
        int lowest = int.MaxValue, best = 0;
        foreach (int price in prices)
        {
            lowest = Math.Min(lowest, price);          // best day to have bought
            best = Math.Max(best, price - lowest);     // sell today
        }
        return best;
    }
}
@time O(n)
@space O(1)
@mistakes
- Taking max(prices) - min(prices) without respecting order.
- Returning a negative profit.
@pattern Running minimum (window with a fixed best left edge).
@ex
new Solution().MaxProfit([8,2,6,1,5]) => 4
new Solution().MaxProfit([9,7,3]) => 0
@t
new Solution().MaxProfit([5]) => 0

### 643 | Maximum Average Subarray I | maximum-average-subarray-i | E | P
Return the highest average among all contiguous blocks of exactly `k` elements.

Signature: `double FindMaxAverage(int[] nums, int k)`
@constraints 1 <= k <= nums.Length <= 100,000; -10,000 <= nums[i] <= 10,000.
@hints
- Neighboring windows differ by only two elements.
- Add the new one, subtract the one that leaves.
@idea
- Sum the first k elements.
- Slide: add `nums[i]`, subtract `nums[i-k]`, keep the maximum sum.
- Divide once at the end.
@code
public class Solution
{
    public double FindMaxAverage(int[] nums, int k)
    {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += nums[i];

        int best = sum;
        for (int i = k; i < nums.Length; i++)
        {
            sum += nums[i] - nums[i - k];   // one enters, one leaves
            best = Math.Max(best, sum);
        }
        return (double)best / k;            // cast before dividing
    }
}
@time O(n)
@space O(1)
@mistakes
- Integer division (`best / k`).
- Initializing `best` to 0 when values can be negative.
@pattern Fixed-size sliding window.
@ex
new Solution().FindMaxAverage([2,8,-4,6,10], 2) => 8
new Solution().FindMaxAverage([-3,-1], 1) => -1
@t
new Solution().FindMaxAverage([1,2,3,4], 4) => 2.5

### 3 | Longest Substring Without Repeating Characters | longest-substring-without-repeating-characters | M | R:5:as
Return the length of the longest substring of `s` with no repeated character.

Signature: `int LengthOfLongestSubstring(string s)`
@constraints 0 <= s.Length <= 50,000.
@hints
- Grow a window to the right; when does it become invalid?
- Remember the last index of each character and jump the left edge past it.
@idea
- Keep `lastSeen[char]`.
- If the character was seen inside the window, move `start` just after that position.
- The window length is `i - start + 1`.
@code
public class Solution
{
    public int LengthOfLongestSubstring(string s)
    {
        var lastSeen = new Dictionary<char, int>();
        int start = 0, best = 0;

        for (int i = 0; i < s.Length; i++)
        {
            // Only repeats inside the current window matter.
            if (lastSeen.TryGetValue(s[i], out int previous) && previous >= start)
                start = previous + 1;

            lastSeen[s[i]] = i;
            best = Math.Max(best, i - start + 1);
        }
        return best;
    }
}
@time O(n)
@space O(min(n, alphabet))
@mistakes
- Moving `start` backwards (missing the `previous >= start` check), which fails on "abba".
- Creating substrings in the loop.
@pattern Variable-size sliding window with last-seen index.
@ex
new Solution().LengthOfLongestSubstring("dotnetdev") => 5
new Solution().LengthOfLongestSubstring("abba") => 2
@t
new Solution().LengthOfLongestSubstring("") => 0
new Solution().LengthOfLongestSubstring("zzz") => 1

### 424 | Longest Repeating Character Replacement | longest-repeating-character-replacement | M | P
You may change at most `k` characters of the uppercase string `s`. Return the length of the longest block you can make of one repeated letter.

Signature: `int CharacterReplacement(string s, int k)`
@constraints 1 <= s.Length <= 100,000; uppercase English letters; 0 <= k <= s.Length.
@hints
- A window works if `length - count of its most frequent letter <= k`.
- The window never needs to shrink below the best size already found.
@idea
- Count letters inside the window.
- When replacements needed exceed k, drop the left character.
- `maxFrequency` can stay stale: only a larger one can produce a longer answer.
@code
public class Solution
{
    public int CharacterReplacement(string s, int k)
    {
        var count = new int[26];
        int left = 0, maxFrequency = 0, best = 0;

        for (int right = 0; right < s.Length; right++)
        {
            maxFrequency = Math.Max(maxFrequency, ++count[s[right] - 'A']);

            // More than k letters would need changing: slide the window.
            if (right - left + 1 - maxFrequency > k)
                count[s[left++] - 'A']--;

            best = Math.Max(best, right - left + 1);
        }
        return best;
    }
}
@time O(n)
@space O(1) (26 counters)
@mistakes
- Recomputing the whole substring for every window.
- Counting distinct letters instead of letters to replace.
@pattern Sliding window with frequency counts.
@ex
new Solution().CharacterReplacement("AABCAAD", 2) => 6
new Solution().CharacterReplacement("ABAB", 0) => 1
@t
new Solution().CharacterReplacement("A", 0) => 1

### 76 | Minimum Window Substring | minimum-window-substring | H | P
Return the shortest substring of `s` that contains every character of `t`, counting repeats. Return "" if there is none.

Signature: `string MinWindow(string s, string t)`
@constraints 1 <= s.Length, t.Length <= 100,000; English letters.
@hints
- Expand right until the window is valid, then shrink from the left.
- Keep a single number: how many required characters are still missing.
@idea
- `need[c]` = how many of c the window still lacks (negative means surplus).
- Expanding decreases `need`; when `missing` reaches 0 the window is valid.
- Shrink while valid, recording the smallest window.
@code
public class Solution
{
    public string MinWindow(string s, string t)
    {
        var need = new Dictionary<char, int>();
        foreach (char c in t) need[c] = need.GetValueOrDefault(c) + 1;

        int missing = t.Length, left = 0, bestStart = 0, bestLength = int.MaxValue;

        for (int right = 0; right < s.Length; right++)
        {
            if (need.TryGetValue(s[right], out int wanted))
            {
                if (wanted > 0) missing--;       // this one was actually required
                need[s[right]] = wanted - 1;
            }

            while (missing == 0)
            {
                if (right - left + 1 < bestLength)
                {
                    bestStart = left;
                    bestLength = right - left + 1;
                }
                if (need.ContainsKey(s[left]) && ++need[s[left]] > 0) missing++;
                left++;
            }
        }
        return bestLength == int.MaxValue ? "" : s.Substring(bestStart, bestLength);
    }
}
@time O(|s| + |t|)
@space O(distinct characters in t)
@mistakes
- Ignoring duplicates in `t`.
- Building substrings on each improvement instead of storing start and length.
@pattern Expand-then-shrink window with a deficit counter.
@ex
new Solution().MinWindow("xaybzcab", "abc") => "cab"
new Solution().MinWindow("a", "aa") => ""
@t
new Solution().MinWindow("ADOBECODEBANC", "ABC") => "BANC"
