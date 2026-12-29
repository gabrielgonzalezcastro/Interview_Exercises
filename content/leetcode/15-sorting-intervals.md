# Sorting & Intervals

### 88 | Merge Sorted Array | merge-sorted-array | E | P
`nums1` has m sorted values followed by n empty slots; `nums2` has n sorted values. Merge into `nums1` in place.

Signature: `void Merge(int[] nums1, int m, int[] nums2, int n)`
@constraints nums1.Length == m + n.
@hints
- Fill from the back, where the free space is.
@idea
- Compare the two tails and write the larger one at the end.
- Stop when nums2 is used up.
@code
public class Solution
{
    public void Merge(int[] nums1, int m, int[] nums2, int n)
    {
        int write = m + n - 1;
        while (n > 0)   // whatever remains of nums1 is already in place
            nums1[write--] = m > 0 && nums1[m - 1] > nums2[n - 1] ? nums1[--m] : nums2[--n];
    }
}
@time O(m + n)
@space O(1)
@mistakes
- Writing from the front and overwriting unread values.
@pattern Merge from the back.
@ex
After(new[] { 2, 5, 9, 0, 0 }, a => new Solution().Merge(a, 3, [1, 6], 2)) => [1,2,5,6,9]
@t
After(new[] { 0 }, a => new Solution().Merge(a, 0, [4], 1)) => [4]

### 912 | Sort an Array | sort-an-array | M | R:2:ss
Sort ascending in O(n log n) without calling a built-in sort.

Signature: `int[] SortArray(int[] nums)`
@constraints 1 <= nums.Length <= 50,000.
@hints
- Merge sort gives guaranteed O(n log n).
@idea
- Split in halves, sort each, merge with one shared buffer.
@code
public class Solution
{
    public int[] SortArray(int[] nums)
    {
        var buffer = new int[nums.Length];

        void Sort(int low, int high)            // range [low, high)
        {
            if (high - low < 2) return;
            int mid = (low + high) / 2;
            Sort(low, mid);
            Sort(mid, high);

            Array.Copy(nums, low, buffer, low, high - low);
            for (int i = low, l = low, r = mid; i < high; i++)
                nums[i] = r >= high || (l < mid && buffer[l] <= buffer[r]) ? buffer[l++] : buffer[r++];
        }

        Sort(0, nums.Length);
        return nums;
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Quicksort with a first-element pivot: O(n²) on sorted input.
- Allocating new arrays at every level.
@pattern Divide and conquer (merge sort). `<=` keeps it stable.
@ex
new Solution().SortArray([5,-1,4,4,0]) => [-1,0,4,4,5]
@t
new Solution().SortArray([1]) => [1]

### 56 | Merge Intervals | merge-intervals | M | R:3:as
Merge all overlapping intervals.

Signature: `int[][] Merge(int[][] intervals)`
@constraints 1 <= count <= 10,000; start <= end. Touching intervals overlap.
@hints
- Sort by start.
- Compare each interval with the last merged one.
@idea
- After sorting, either extend the last block or start a new one.
@code
public class Solution
{
    public int[][] Merge(int[][] intervals)
    {
        var merged = new List<int[]>();
        foreach (var next in intervals.OrderBy(i => i[0]))
        {
            if (merged.Count > 0 && next[0] <= merged[^1][1])
                merged[^1][1] = Math.Max(merged[^1][1], next[1]);   // may be contained
            else
                merged.Add(new[] { next[0], next[1] });             // copy, keep input intact
        }
        return merged.ToArray();
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Setting the end to `next[1]` without Max.
@pattern Sort then sweep.
@ex
new Solution().Merge([[8,10],[1,4],[3,6]]) => [[1,6],[8,10]]
new Solution().Merge([[1,4],[4,5]]) => [[1,5]]
@t
new Solution().Merge([[1,9],[2,3]]) => [[1,9]]

### 57 | Insert Interval | insert-interval | M | P
Intervals are sorted and disjoint. Insert a new one, merging as needed.

Signature: `int[][] Insert(int[][] intervals, int[] newInterval)`
@constraints up to 10,000 intervals.
@hints
- Three phases: before, overlapping, after.
@idea
- Copy intervals ending before the new one.
- Absorb overlapping ones by widening it.
- Copy the rest.
@code
public class Solution
{
    public int[][] Insert(int[][] intervals, int[] newInterval)
    {
        var result = new List<int[]>();
        int i = 0, start = newInterval[0], end = newInterval[1];

        while (i < intervals.Length && intervals[i][1] < start) result.Add(intervals[i++]);

        while (i < intervals.Length && intervals[i][0] <= end)   // overlapping
        {
            start = Math.Min(start, intervals[i][0]);
            end = Math.Max(end, intervals[i++][1]);
        }
        result.Add(new[] { start, end });

        while (i < intervals.Length) result.Add(intervals[i++]);
        return result.ToArray();
    }
}
@time O(n)
@space O(n)
@mistakes
- Re-sorting everything, ignoring that input is already sorted.
@pattern Linear interval sweep.
@ex
new Solution().Insert([[1,2],[5,7],[10,12]], [6,11]) => [[1,2],[5,12]]
@t
new Solution().Insert([], [3,4]) => [[3,4]]
new Solution().Insert([[5,6]], [1,2]) => [[1,2],[5,6]]

### 253 | Meeting Rooms II | meeting-rooms-ii | M | P | premium
Given meeting times `[start, end)`, how many rooms are needed?

Signature: `int MinMeetingRooms(int[][] intervals)`
@constraints 1 <= count <= 10,000.
@hints
- Process meetings by start time.
- Which room frees up first?
@idea
- Min-heap of end times.
- Reuse the earliest room if it ended by the next start.
- The heap size at the end is the answer.
@code
public class Solution
{
    public int MinMeetingRooms(int[][] intervals)
    {
        var ends = new PriorityQueue<int, int>();   // end time of each room in use
        foreach (var m in intervals.OrderBy(i => i[0]))
        {
            if (ends.Count > 0 && ends.Peek() <= m[0]) ends.Dequeue();  // reuse
            ends.Enqueue(m[1], m[1]);
        }
        return ends.Count;
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Treating back-to-back meetings as overlapping.
@pattern Sort + min-heap of end times.
@ex
new Solution().MinMeetingRooms([[0,30],[5,10],[15,20]]) => 2
new Solution().MinMeetingRooms([[1,5],[5,9]]) => 1
@t
new Solution().MinMeetingRooms([[1,9],[2,8],[3,7]]) => 3
