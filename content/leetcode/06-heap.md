# Heap

### 703 | Kth Largest Element in a Stream | kth-largest-element-in-a-stream | E | P
Design a class that receives numbers one at a time and reports the k-th largest seen so far.

Signature: `KthLargest(int k, int[] nums)`, `int Add(int val)`
@constraints 1 <= k <= 10,000; at least k elements exist when a result is requested.
@hints
- You only need the k largest values.
- Which of those k is the answer? The smallest one.
@idea
- Keep a min-heap of size k.
- Add the value, then pop while the heap has more than k items.
- The top is the k-th largest.
@code
public class KthLargest
{
    private readonly PriorityQueue<int, int> _heap = new();  // min-heap of the k largest
    private readonly int _k;

    public KthLargest(int k, int[] nums)
    {
        _k = k;
        foreach (int n in nums) Add(n);
    }

    public int Add(int val)
    {
        _heap.Enqueue(val, val);
        if (_heap.Count > _k) _heap.Dequeue();   // drop the smallest
        return _heap.Peek();
    }
}
@time O(log k) per Add
@space O(k)
@mistakes
- Re-sorting a list on every call.
- Using a max-heap with all elements.
@pattern Fixed-size min-heap for "top k".
@ex
var s = new KthLargest(2, [5,1,9]); new[] { s.Add(3), s.Add(8), s.Add(12) } => [5,8,9]
@t
var s = new KthLargest(1, []); s.Add(-2) => -2

### 1046 | Last Stone Weight | last-stone-weight | E | P
Repeatedly smash the two heaviest stones. Equal stones both disappear; otherwise one stone with the difference remains. Return the final weight, or 0.

Signature: `int LastStoneWeight(int[] stones)`
@constraints 1 <= stones.Length <= 30; 1 <= stones[i] <= 1000.
@hints
- You repeatedly need the maximum of a changing set.
- PriorityQueue is a min-heap: use negated priorities.
@idea
- Push every stone with priority -weight.
- While two or more remain, pop two and push the difference if not zero.
@code
public class Solution
{
    public int LastStoneWeight(int[] stones)
    {
        var heap = new PriorityQueue<int, int>();
        foreach (int s in stones) heap.Enqueue(s, -s);   // negate for max-heap

        while (heap.Count > 1)
        {
            int diff = heap.Dequeue() - heap.Dequeue();  // heaviest first
            if (diff > 0) heap.Enqueue(diff, -diff);
        }
        return heap.Count == 0 ? 0 : heap.Peek();
    }
}
@time O(n log n)
@space O(n)
@mistakes
- Forgetting that .NET's PriorityQueue dequeues the smallest priority.
- Calling Peek on an empty queue.
@pattern Max-heap simulation.
@ex
new Solution().LastStoneWeight([9,3,5,1]) => 0
new Solution().LastStoneWeight([10,4,2]) => 4
@t
new Solution().LastStoneWeight([1]) => 1

### 215 | Kth Largest Element in an Array | kth-largest-element-in-an-array | M | P
Return the k-th largest element (by sorted position, duplicates count) without fully sorting.

Signature: `int FindKthLargest(int[] nums, int k)`
@constraints 1 <= k <= nums.Length <= 100,000.
@hints
- A min-heap of size k works in O(n log k).
- Quickselect averages O(n); mention it.
@idea
- Feed every number into a min-heap, trimming it to k.
- The top is the answer.
@code
public class Solution
{
    public int FindKthLargest(int[] nums, int k)
    {
        var heap = new PriorityQueue<int, int>();
        foreach (int n in nums)
        {
            heap.Enqueue(n, n);
            if (heap.Count > k) heap.Dequeue();
        }
        return heap.Peek();
    }
}
@time O(n log k)
@space O(k)
@mistakes
- Removing duplicates, which changes the k-th position.
- Naive quickselect with a fixed pivot degrades to O(n²) on sorted input.
@pattern Top-k with a bounded heap (or quickselect).
@ex
new Solution().FindKthLargest([7,2,9,4,9,1], 2) => 9
new Solution().FindKthLargest([7,2,9,4], 3) => 4
@t
new Solution().FindKthLargest([1], 1) => 1

### 973 | K Closest Points to Origin | k-closest-points-to-origin | M | P
Return the k points nearest to (0,0), nearest first (LeetCode accepts any order).

Signature: `int[][] KClosest(int[][] points, int k)`
@constraints 1 <= k <= points.Length <= 10,000; coordinates within ±10,000.
@hints
- Compare squared distances; no square root needed.
- A priority queue gives them in order.
@idea
- Enqueue each point with priority x² + y².
- Dequeue k times.
@code
public class Solution
{
    public int[][] KClosest(int[][] points, int k)
    {
        var heap = new PriorityQueue<int[], int>();
        // Squared distance keeps the same order and stays in integer math.
        foreach (var p in points) heap.Enqueue(p, p[0] * p[0] + p[1] * p[1]);

        var result = new int[k][];
        for (int i = 0; i < k; i++) result[i] = heap.Dequeue();
        return result;
    }
}
@time O(n log n); O(n log k) with a bounded max-heap.
@space O(n)
@mistakes
- Using `Math.Sqrt` needlessly.
- Forgetting the follow-up: for huge streams keep only k items.
@pattern Heap ordered by a computed key.
@ex
new Solution().KClosest([[3,3],[5,-1],[-2,4],[0,1]], 2) => [[0,1],[3,3]]
@t
new Solution().KClosest([[1,3],[-2,2]], 1) => [[-2,2]]

### 295 | Find Median from Data Stream | find-median-from-data-stream | H | P
Support adding numbers and returning the median of everything added so far.

Signature: `void AddNum(int num)`, `double FindMedian()`
@constraints -100,000 <= num <= 100,000; FindMedian is called only after at least one add; up to 50,000 calls.
@hints
- The median only depends on the middle of the data.
- Split into a lower half and an upper half.
@idea
- A max-heap holds the lower half, a min-heap the upper half.
- Push into low, move its top to high, rebalance so low has equal or one more.
- Median is the top of low, or the average of both tops.
@code
public class MedianFinder
{
    private readonly PriorityQueue<int, int> _low = new();   // max-heap (negated priority)
    private readonly PriorityQueue<int, int> _high = new();  // min-heap

    public void AddNum(int num)
    {
        _low.Enqueue(num, -num);
        int moved = _low.Dequeue();       // largest of the lower half
        _high.Enqueue(moved, moved);

        if (_high.Count > _low.Count)     // keep low >= high in size
        {
            int back = _high.Dequeue();
            _low.Enqueue(back, -back);
        }
    }

    public double FindMedian() =>
        _low.Count > _high.Count ? _low.Peek() : (_low.Peek() + _high.Peek()) / 2.0;
}
@time O(log n) add, O(1) median
@space O(n)
@mistakes
- Integer division for the even case.
- Sorting on each query.
@pattern Two heaps balancing around the median.
@ex
var m = new MedianFinder(); m.AddNum(4); m.AddNum(1); var a = m.FindMedian(); m.AddNum(9); new[] { a, m.FindMedian() } => [2.5,4]
@t
var m = new MedianFinder(); m.AddNum(-1); m.FindMedian() => -1
