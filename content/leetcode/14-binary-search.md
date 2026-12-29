# Binary Search

### 704 | Binary Search | binary-search | E | R:7:ss
Return the index of `target` in the ascending array `nums`, or -1.

Signature: `int Search(int[] nums, int target)`
@constraints 1 <= nums.Length <= 10,000; unique values.
@hints
- Halve the range each step.
@idea
- Keep an inclusive range and compare with the middle.
@code
public class Solution
{
    public int Search(int[] nums, int target)
    {
        int low = 0, high = nums.Length - 1;
        while (low <= high)
        {
            int mid = low + (high - low) / 2;    // avoids overflow
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
}
@time O(log n)
@space O(1)
@mistakes
- `low < high` with inclusive bounds misses the last element.
- `(low + high) / 2` overflow.
@pattern Classic binary search.
@ex
new Solution().Search([-4,0,3,8,12], 8) => 3
new Solution().Search([-4,0,3], 2) => -1
@t
new Solution().Search([5], 5) => 0

### 35 | Search Insert Position | search-insert-position | E | P
Return the index of `target` in the sorted array, or where it should be inserted.

Signature: `int SearchInsert(int[] nums, int target)`
@constraints 1 <= nums.Length <= 10,000; distinct values.
@hints
- Find the first element >= target.
@idea
- Lower-bound search on the half-open range [0, n).
@code
public class Solution
{
    public int SearchInsert(int[] nums, int target)
    {
        int low = 0, high = nums.Length;         // half-open: answer may be n
        while (low < high)
        {
            int mid = low + (high - low) / 2;
            if (nums[mid] < target) low = mid + 1;
            else high = mid;
        }
        return low;
    }
}
@time O(log n)
@space O(1)
@mistakes
- Mixing inclusive and half-open conventions.
@pattern Lower bound.
@ex
new Solution().SearchInsert([1,4,6,9], 5) => 2
new Solution().SearchInsert([1,4], 10) => 2
@t
new Solution().SearchInsert([1,4], 0) => 0

### 33 | Search in Rotated Sorted Array | search-in-rotated-sorted-array | M | R:1:ss
A sorted array of distinct values was rotated. Find `target` in O(log n).

Signature: `int Search(int[] nums, int target)`
@constraints 1 <= nums.Length <= 5,000.
@hints
- At least one half around the middle is still sorted.
- Check whether the target falls inside that half.
@idea
- Decide which half is sorted by comparing `nums[low]` with `nums[mid]`.
- Keep that half if the target is within its bounds, else the other.
@code
public class Solution
{
    public int Search(int[] nums, int target)
    {
        int low = 0, high = nums.Length - 1;
        while (low <= high)
        {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) return mid;

            if (nums[low] <= nums[mid])          // left half is sorted
            {
                if (nums[low] <= target && target < nums[mid]) high = mid - 1;
                else low = mid + 1;
            }
            else                                 // right half is sorted
            {
                if (nums[mid] < target && target <= nums[high]) low = mid + 1;
                else high = mid - 1;
            }
        }
        return -1;
    }
}
@time O(log n)
@space O(1)
@mistakes
- Using `<` instead of `<=` for the left half test (fails on 2 elements).
@pattern Binary search on a partially sorted range.
@ex
new Solution().Search([6,7,9,1,3,4], 3) => 4
new Solution().Search([6,7,9,1,3,4], 5) => -1
@t
new Solution().Search([3,1], 1) => 1

### 875 | Koko Eating Bananas | koko-eating-bananas | M | P
Eat all piles within `h` hours. Each hour you eat up to `k` from one pile. Return the smallest k.

Signature: `int MinEatingSpeed(int[] piles, int h)`
@constraints piles.Length <= h; pile sizes up to 1,000,000,000.
@hints
- If speed k works, every larger speed works.
- Binary search on the answer.
@idea
- Search k in [1, max pile].
- Hours needed is the sum of ceil(pile / k).
@code
public class Solution
{
    public int MinEatingSpeed(int[] piles, int h)
    {
        int low = 1, high = piles.Max();
        while (low < high)
        {
            int k = low + (high - low) / 2;
            long hours = 0;                          // long: can exceed int
            foreach (int p in piles) hours += (p + (long)k - 1) / k;

            if (hours <= h) high = k;                // fast enough, try slower
            else low = k + 1;
        }
        return low;
    }
}
@time O(n log max)
@space O(1)
@mistakes
- Integer overflow in the hour count.
- Linear search over k.
@pattern Binary search on the answer space.
@ex
new Solution().MinEatingSpeed([4,9,12], 6) => 5
new Solution().MinEatingSpeed([30,11,23,4,20], 5) => 30
@t
new Solution().MinEatingSpeed([1000000000], 2) => 500000000

### 4 | Median of Two Sorted Arrays | median-of-two-sorted-arrays | H | R:2:ss
Return the median of two sorted arrays in O(log(m+n)).

Signature: `double FindMedianSortedArrays(int[] a, int[] b)`
@constraints m + n >= 1; values within ±1,000,000.
@hints
- You need to split both arrays so the left side holds half of everything.
- Binary search the split of the shorter array.
@idea
- Choose i elements from the shorter array and half - i from the other.
- The split is correct when both left maxima are <= the opposite right minima.
@code
public class Solution
{
    public double FindMedianSortedArrays(int[] a, int[] b)
    {
        if (a.Length > b.Length) (a, b) = (b, a);   // search the shorter one

        int m = a.Length, n = b.Length, half = (m + n + 1) / 2;
        int low = 0, high = m;
        while (true)
        {
            int i = (low + high) / 2, j = half - i;

            int aLeft = i == 0 ? int.MinValue : a[i - 1];
            int aRight = i == m ? int.MaxValue : a[i];
            int bLeft = j == 0 ? int.MinValue : b[j - 1];
            int bRight = j == n ? int.MaxValue : b[j];

            if (aLeft > bRight) high = i - 1;       // took too many from a
            else if (bLeft > aRight) low = i + 1;   // took too few
            else
            {
                int left = Math.Max(aLeft, bLeft);
                if ((m + n) % 2 == 1) return left;
                return (left + (double)Math.Min(aRight, bRight)) / 2;
            }
        }
    }
}
@time O(log min(m, n))
@space O(1)
@mistakes
- Merging both arrays (O(m+n)) and calling it done.
- Not handling empty partitions with sentinels.
@pattern Binary search on a partition.
@ex
new Solution().FindMedianSortedArrays([1,5,8], [2,9]) => 5
new Solution().FindMedianSortedArrays([1,2], [3,4]) => 2.5
@t
new Solution().FindMedianSortedArrays([], [7]) => 7
