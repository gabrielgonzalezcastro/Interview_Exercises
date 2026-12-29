# Arrays & Strings

### 344 | Reverse String | reverse-string | E | R:17:as
Reverse the characters of the array `s` in place. Do not allocate a second array.

Signature: `void ReverseString(char[] s)`
@constraints 1 <= s.Length <= 100,000; printable ASCII characters.
@hints
- Where does the first character end up, and what happens to the one already there?
- Swap the two ends and walk inward.
@idea
- Put one index at each end.
- Swap the two characters, move both indexes toward the middle.
- Stop when they meet or cross.
@code
public class Solution
{
    public void ReverseString(char[] s)
    {
        // Swap mirrored positions until the indexes meet.
        for (int left = 0, right = s.Length - 1; left < right; left++, right--)
            (s[left], s[right]) = (s[right], s[left]);
    }
}
@time O(n)
@space O(1)
@mistakes
- Looping over the whole array, which swaps everything back.
- Calling `Array.Reverse` without being able to write the loop yourself when asked.
@pattern Two pointers moving from both ends.
@ex
After(new[] { 'c', 'o', 'd', 'e' }, a => new Solution().ReverseString(a)) => ["e","d","o","c"]
@t
After(new[] { 'a' }, a => new Solution().ReverseString(a)) => ["a"]
After(new[] { 'a', 'b', 'c' }, a => new Solution().ReverseString(a)) => ["c","b","a"]

### 26 | Remove Duplicates from Sorted Array | remove-duplicates-from-sorted-array | E | R:2:as
`nums` is sorted in ascending order. Move each distinct value to the front, keeping order, and return how many there are (`k`). Only the first `k` positions matter afterwards.

Signature: `int RemoveDuplicates(int[] nums)`
@constraints 1 <= nums.Length <= 30,000; -100 <= nums[i] <= 100; sorted.
@hints
- Sorted means equal values are neighbors.
- Keep one index for reading and another for the next slot to write.
@idea
- The first element is always unique, so start writing at index 1.
- Read every element; copy it only when it differs from the last value written.
- The write index is the answer.
@code
public class Solution
{
    public int RemoveDuplicates(int[] nums)
    {
        int write = 1; // nums[0..write-1] holds the unique values so far
        for (int read = 1; read < nums.Length; read++)
            if (nums[read] != nums[write - 1])
                nums[write++] = nums[read];
        return write;
    }
}
@time O(n)
@space O(1)
@mistakes
- Using `Distinct().ToArray()`, which does not modify the input.
- Returning the array instead of the count.
@pattern Read/write two pointers (in-place compaction).
@ex
var a = new[] { 1, 1, 2, 4, 4, 4, 7 }; var k = new Solution().RemoveDuplicates(a); a.Take(k) => [1,2,4,7]
@t
new Solution().RemoveDuplicates([5]) => 1
new Solution().RemoveDuplicates([2,2,2]) => 1

### 13 | Roman to Integer | roman-to-integer | E | R:2:as
Convert a valid Roman numeral to its integer value. Symbols: I=1, V=5, X=10, L=50, C=100, D=500, M=1000. A smaller symbol placed before a larger one is subtracted (`IV` = 4).

Signature: `int RomanToInt(string s)`
@constraints 1 <= s.Length <= 15; s is a valid numeral between 1 and 3999.
@hints
- When do you subtract instead of add?
- Compare each symbol with the one to its right.
@idea
- Map each symbol to its value.
- Scan left to right. If the current value is smaller than the next one, subtract it; otherwise add it.
@code
public class Solution
{
    public int RomanToInt(string s)
    {
        static int Value(char c) => c switch
        {
            'I' => 1, 'V' => 5, 'X' => 10, 'L' => 50, 'C' => 100, 'D' => 500, _ => 1000
        };

        int total = 0;
        for (int i = 0; i < s.Length; i++)
        {
            int current = Value(s[i]);
            // A smaller symbol before a larger one means subtraction (IV, XC, CM...).
            bool subtract = i + 1 < s.Length && current < Value(s[i + 1]);
            total += subtract ? -current : current;
        }
        return total;
    }
}
@time O(n)
@space O(1)
@mistakes
- Reading `s[i + 1]` past the end.
- Hard-coding the six subtractive pairs with fragile substring replacements.
@pattern Single pass with one-element lookahead.
@ex
new Solution().RomanToInt("XIV") => 14
new Solution().RomanToInt("MCMXCIV") => 1994
@t
new Solution().RomanToInt("III") => 3

### 53 | Maximum Subarray | maximum-subarray | M | R:2:as
Return the largest sum of any non-empty contiguous block of `nums`.

Signature: `int MaxSubArray(int[] nums)`
@constraints 1 <= nums.Length <= 100,000; -10,000 <= nums[i] <= 10,000.
@hints
- At each position, is it better to extend the previous block or start fresh?
- If the running sum is negative, it can only hurt what comes next.
@idea
- `current` is the best sum of a block ending at this element: `max(x, current + x)`.
- `best` is the maximum `current` ever seen.
@code
public class Solution
{
    public int MaxSubArray(int[] nums)
    {
        int current = nums[0], best = nums[0];
        for (int i = 1; i < nums.Length; i++)
        {
            // Kadane: restart when the previous sum drags us down.
            current = Math.Max(nums[i], current + nums[i]);
            best = Math.Max(best, current);
        }
        return best;
    }
}
@time O(n)
@space O(1)
@mistakes
- Initializing `best` to 0, which fails when every number is negative.
- Trying all start/end pairs: O(n²).
@pattern Kadane's algorithm (1-D dynamic programming with one variable).
@ex
new Solution().MaxSubArray([4,-6,3,5,-2,4,-9]) => 10
new Solution().MaxSubArray([-5,-2,-8]) => -2
@t
new Solution().MaxSubArray([7]) => 7

### 238 | Product of Array Except Self | product-of-array-except-self | M | P
Return an array where `answer[i]` is the product of every element of `nums` except `nums[i]`. Do not use division and run in O(n).

Signature: `int[] ProductExceptSelf(int[] nums)`
@constraints 2 <= nums.Length <= 100,000; all prefix and suffix products fit in an int.
@hints
- The answer at i is (product of everything left of i) × (product of everything right of i).
- You can store the left products in the output itself.
@idea
- First pass left to right: write into `answer[i]` the product of all earlier elements.
- Second pass right to left: multiply by a running product of all later elements.
@code
public class Solution
{
    public int[] ProductExceptSelf(int[] nums)
    {
        var answer = new int[nums.Length];

        int prefix = 1;
        for (int i = 0; i < nums.Length; i++)
        {
            answer[i] = prefix;      // product of everything before i
            prefix *= nums[i];
        }

        int suffix = 1;
        for (int i = nums.Length - 1; i >= 0; i--)
        {
            answer[i] *= suffix;     // times everything after i
            suffix *= nums[i];
        }
        return answer;
    }
}
@time O(n)
@space O(1) besides the output.
@mistakes
- Dividing the total product: breaks with zeros and ignores the rule.
- Including `nums[i]` in its own prefix by updating before writing.
@pattern Prefix and suffix accumulation.
@ex
new Solution().ProductExceptSelf([2,3,4,5]) => [60,40,30,24]
new Solution().ProductExceptSelf([3,0,4]) => [0,12,0]
@t
new Solution().ProductExceptSelf([0,0]) => [0,0]

### 41 | First Missing Positive | first-missing-positive | H | P
Find the smallest positive integer that does not appear in `nums`, in O(n) time and O(1) extra space.

Signature: `int FirstMissingPositive(int[] nums)`
@constraints 1 <= nums.Length <= 100,000; any 32-bit values.
@hints
- With n elements the answer is always between 1 and n+1.
- Use the array itself as a hash table: value v belongs at index v-1.
@idea
- For each position, swap the value into its home slot while it is in range 1..n and the home slot does not already hold it.
- Then the first index where `nums[i] != i + 1` gives the answer.
- If all match, the answer is n + 1.
@code
public class Solution
{
    public int FirstMissingPositive(int[] nums)
    {
        int n = nums.Length;
        for (int i = 0; i < n; i++)
        {
            // Each swap puts one value in its final place, so swaps total at most n.
            while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
            {
                int home = nums[i] - 1;
                (nums[i], nums[home]) = (nums[home], nums[i]);
            }
        }

        for (int i = 0; i < n; i++)
            if (nums[i] != i + 1) return i + 1;
        return n + 1;
    }
}
@time O(n)
@space O(1)
@mistakes
- Using `if` instead of `while`, leaving swapped-in values unplaced.
- Comparing `nums[i] != i + 1` in the loop condition, which loops forever on duplicates.
- Tuple swap with `nums[nums[i] - 1]` directly: the index changes mid-swap. Save it first.
@pattern Cyclic sort (index as hash).
@ex
new Solution().FirstMissingPositive([3,4,-1,1]) => 2
new Solution().FirstMissingPositive([1,2,3]) => 4
@t
new Solution().FirstMissingPositive([1,1]) => 2
new Solution().FirstMissingPositive([7,8,9]) => 1
