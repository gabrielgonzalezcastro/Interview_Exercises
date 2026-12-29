# Two Pointers

### 125 | Valid Palindrome | valid-palindrome | E | R:19:as
Ignoring case and every character that is not a letter or digit, does `s` read the same both ways?

Signature: `bool IsPalindrome(string s)`
@constraints 1 <= s.Length <= 200,000; printable ASCII.
@hints
- You do not need to build a cleaned copy of the string.
- Move two indexes inward, skipping characters that do not count.
@idea
- Start at both ends.
- Skip non-alphanumerics on each side.
- Compare lowercase characters; any mismatch means false.
@code
public class Solution
{
    public bool IsPalindrome(string s)
    {
        int left = 0, right = s.Length - 1;
        while (left < right)
        {
            if (!char.IsLetterOrDigit(s[left])) left++;
            else if (!char.IsLetterOrDigit(s[right])) right--;
            else if (char.ToLowerInvariant(s[left++]) != char.ToLowerInvariant(s[right--])) return false;
        }
        return true;
    }
}
@time O(n)
@space O(1)
@mistakes
- Using `IsLetter` and dropping digits.
- Culture-sensitive `ToLower` (the Turkish-I problem); use the invariant version.
@pattern Two pointers from both ends with skipping.
@ex
new Solution().IsPalindrome("Never odd or even!") => true
new Solution().IsPalindrome("interview") => false
@t
new Solution().IsPalindrome(" .,") => true
new Solution().IsPalindrome("0P") => false

### 283 | Move Zeroes | move-zeroes | E | P
Move every zero in `nums` to the end, keeping the order of the other values. Work in place.

Signature: `void MoveZeroes(int[] nums)`
@constraints 1 <= nums.Length <= 10,000.
@hints
- Where should the next non-zero value go?
- Keep a write index and fill the rest with zeros at the end.
@idea
- Copy each non-zero value to the write position.
- Fill what is left with zeros.
@code
public class Solution
{
    public void MoveZeroes(int[] nums)
    {
        int write = 0;
        foreach (int x in nums)
            if (x != 0) nums[write++] = x;   // write never passes the read position

        while (write < nums.Length) nums[write++] = 0;
    }
}
@time O(n)
@space O(1)
@mistakes
- Removing and appending in a list, which is O(n²) and skips elements.
- Sorting, which destroys the original order.
@pattern Read/write two pointers.
@ex
After(new[] { 0, 7, 0, 2, 9 }, a => new Solution().MoveZeroes(a)) => [7,2,9,0,0]
@t
After(new[] { 0 }, a => new Solution().MoveZeroes(a)) => [0]

### 15 | 3Sum | 3sum | M | P
Return all distinct triplets of values from `nums` (different positions) that add to zero.

Signature: `IList<IList<int>> ThreeSum(int[] nums)`
@constraints 3 <= nums.Length <= 3,000; -100,000 <= nums[i] <= 100,000.
@hints
- Sort first; then fix one number.
- The other two form a sorted two-sum. Skip equal neighbors to avoid duplicates.
@idea
- Sort the array.
- For each `i`, search the rest with two pointers for `-nums[i]`.
- Move the pointer that brings the sum closer to zero.
- Skip repeated values for `i` and after each match.
@code
public class Solution
{
    public IList<IList<int>> ThreeSum(int[] nums)
    {
        Array.Sort(nums);
        var result = new List<IList<int>>();

        for (int i = 0; i < nums.Length - 2 && nums[i] <= 0; i++)
        {
            if (i > 0 && nums[i] == nums[i - 1]) continue;        // same first value

            int left = i + 1, right = nums.Length - 1;
            while (left < right)
            {
                int sum = nums[i] + nums[left] + nums[right];
                if (sum < 0) left++;
                else if (sum > 0) right--;
                else
                {
                    result.Add(new[] { nums[i], nums[left], nums[right] });
                    left++;
                    right--;
                    while (left < right && nums[left] == nums[left - 1]) left++;   // same second value
                }
            }
        }
        return result;
    }
}
@time O(n²)
@space O(1) besides the output (sorting may use O(log n)).
@mistakes
- Deduplicating with a set of lists: C# arrays compare by reference.
- Forgetting to skip duplicates after a match.
@pattern Sort, fix one element, converge two pointers.
@ex
new Solution().ThreeSum([-2,0,1,1,2]) => [[-2,0,2],[-2,1,1]]
new Solution().ThreeSum([1,2,3]) => []
@t
new Solution().ThreeSum([0,0,0,0]) => [[0,0,0]]

### 11 | Container With Most Water | container-with-most-water | M | P
`height[i]` is a vertical line at position i. Pick two lines so that the water held between them, `width × shorter height`, is as large as possible. Return that area.

Signature: `int MaxArea(int[] height)`
@constraints 2 <= height.Length <= 100,000; 0 <= height[i] <= 10,000.
@hints
- Start with the widest container.
- Which side is worth moving: the shorter or the taller?
@idea
- Begin with the two ends.
- Record the area, then move the shorter line inward: keeping it can never give a bigger area with less width.
@code
public class Solution
{
    public int MaxArea(int[] height)
    {
        int left = 0, right = height.Length - 1, best = 0;
        while (left < right)
        {
            best = Math.Max(best, (right - left) * Math.Min(height[left], height[right]));
            // Only replacing the limiting (shorter) wall can improve the area.
            if (height[left] < height[right]) left++;
            else right--;
        }
        return best;
    }
}
@time O(n)
@space O(1)
@mistakes
- Using the taller height in the area.
- Checking all pairs.
@pattern Greedy two pointers: discard the limiting side.
@ex
new Solution().MaxArea([2,7,3,4,8,1]) => 21
new Solution().MaxArea([1,1]) => 1
@t
new Solution().MaxArea([0,0]) => 0

### 42 | Trapping Rain Water | trapping-rain-water | H | P
`height` describes a bar chart with bars of width 1. How many units of water stay trapped after rain?

Signature: `int Trap(int[] height)`
@constraints 1 <= height.Length <= 20,000; 0 <= height[i] <= 100,000.
@hints
- Water above bar i is `min(highest left, highest right) - height[i]`.
- You only need to know which side has the smaller maximum.
@idea
- Keep two pointers and the highest bar seen from each side.
- Process the side whose bar is lower: its water level is decided by its own maximum.
@code
public class Solution
{
    public int Trap(int[] height)
    {
        int left = 0, right = height.Length - 1;
        int leftMax = 0, rightMax = 0, water = 0;

        while (left < right)
        {
            if (height[left] < height[right])
            {
                // Something at least this tall exists on the right, so leftMax is the limit.
                leftMax = Math.Max(leftMax, height[left]);
                water += leftMax - height[left++];
            }
            else
            {
                rightMax = Math.Max(rightMax, height[right]);
                water += rightMax - height[right--];
            }
        }
        return water;
    }
}
@time O(n)
@space O(1)
@mistakes
- Rescanning both sides for every bar: O(n²).
- Adding water before updating the side maximum, producing negative values.
@pattern Two pointers carrying a running maximum per side.
@ex
new Solution().Trap([3,0,2,0,4]) => 7
new Solution().Trap([1,2,3]) => 0
@t
new Solution().Trap([5]) => 0
new Solution().Trap([4,2,0,3,2,5]) => 9
