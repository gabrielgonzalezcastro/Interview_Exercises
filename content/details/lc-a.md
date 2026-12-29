### leetcode-344
The reversed array puts element `i` at position `n-1-i`, so each swap finishes two positions at once and you only need `n/2` swaps. For `code`: swap c/e giving `eodc`, then o/d giving `edoc`; the indexes cross and you stop. With odd length the middle element stays put. Say out loud that `string` is immutable in C#, which is why the task hands you a `char[]`.
@topics Arrays and indexing; Two pointers; Tuple swap in C#; In-place algorithms; String immutability
### leetcode-26
`write` marks the boundary between the clean prefix (unique values) and the rest. Because input is sorted, a value is new exactly when it differs from the last value kept. For `1,1,2`: reading the second 1 does nothing; reading 2 writes it at index 1, so k=2. Writing never overtakes reading, so no unread value is lost. A common follow-up allows each value twice: compare with `nums[write-2]` instead.
@topics Sorted arrays; Read/write pointers; Loop invariants; In-place modification
### leetcode-13
Roman numerals are normally written from large to small and added. The only exception is a smaller symbol before a larger one, so one lookahead is enough. `XIV` = X(+10), I before V (-1), V(+5) = 14. An alternative is to scan right to left and subtract whenever a value is smaller than the previous one. The input is guaranteed valid; mention you would validate it in production.
@topics Strings and char; Switch expressions; Lookahead in a single pass; Number systems
### leetcode-53
At index i only two candidates can be the best block ending there: just `nums[i]`, or the best block ending at i-1 extended by it. For `4,-6,3,5,-2,4,-9`: current goes 4, -2, 3, 8, 6, 10, 1, so best is 10. Restarting happens when the carried sum is negative. To return the block itself, remember the index where you last restarted and the range when `best` improved.
@topics Kadane's algorithm; Dynamic programming with O(1) state; Subarrays; Handling all-negative input
### leetcode-238
Every answer is split into two independent halves: the product before i and the product after i. The first pass leaves the prefix in the output; the second multiplies by a suffix kept in one variable, which is why no extra arrays are needed. For `2,3,4,5` prefixes are 1,2,6,24 and suffixes 60,20,5,1; multiplied: 60,40,30,24. Zeros need no special case.
@topics Prefix and suffix products; Multiple passes; Space optimization; Integer overflow
### leetcode-41
Only values 1..n matter, so the array can act as its own presence table. Each swap sends one value to its final slot and a value already home is never moved again, hence at most n swaps despite the nested `while`. For `3,4,-1,1` you end with `1,-1,3,4`; index 1 lacks 2, so the answer is 2. Explain the amortized bound, since interviewers usually ask why it is not O(n²).
@topics Cyclic sort; Array as hash table; Amortized analysis; In-place swaps; Pigeonhole principle
### leetcode-125
Skipping inside the same loop avoids building a filtered copy, so memory stays O(1). Each iteration either advances one pointer past noise or compares one pair. For `Never odd or even!` the spaces and `!` are skipped and the letters mirror each other. If asked for a simpler version, filter with LINQ and compare with its reverse, and state that it costs O(n) memory.
@topics Two pointers; char.IsLetterOrDigit; Culture-invariant casing; Time/space trade-offs
### leetcode-283
This is stable compaction: the non-zeros keep their order because they are copied in the order read. For `0,7,0,2,9` the writes produce `7,2,9`, then the tail is zeroed. A swap variant (swap `nums[write]` with `nums[read]`) does a single pass. To minimize writes when zeros are rare, that difference is worth mentioning.
@topics Read/write pointers; Stable partitioning; In-place modification
### leetcode-15
Sorting gives two things: a direction to move (sum too small means increase `left`) and adjacent duplicates that are easy to skip. Fixing `nums[i]` turns the task into two-sum on a sorted range, n times O(n). Once `nums[i] > 0` no triplet can sum to zero, so the loop stops. Walk through `-2,0,1,1,2`: i=0 finds (0,2) and (1,1).
@topics Sorting; Two pointers on sorted data; Duplicate skipping; Two Sum; Nested-loop complexity
### leetcode-11
The area is limited by the shorter wall. If you move the taller one, width shrinks and the limit cannot rise, so every container using the current shorter wall with a narrower width is worse; you can discard it safely. That exchange argument is what proves the greedy is correct, and it is the part an interviewer wants to hear.
@topics Two pointers; Greedy proofs (exchange argument); Area formulas
### leetcode-42
The water over a bar depends on the lower of the two side maxima. When the left bar is lower than the right bar, the right side is already guaranteed to be high enough, so `leftMax` alone decides. For `3,0,2,0,4` the three inner positions hold 3, 1 and 3 units: 7. Alternatives worth naming: two precomputed max arrays (O(n) space) or a monotonic stack.
@topics Two pointers; Running maximum; Prefix/suffix arrays; Monotonic stack (alternative)
### leetcode-121
For a fixed selling day the best buying day is the cheapest earlier one, so one variable summarizes all history. For `8,2,6,1,5` the minimum goes 8,2,2,1,1 and profits 0,0,4,0,4. Follow-ups: unlimited transactions (sum every rise) or a cooldown (state-machine DP).
@topics Running minimum; Single-pass optimization; State tracking
### leetcode-643
Recomputing each window costs O(n·k). Sliding reuses the previous sum, changing only the two ends. Keep integer sums while comparing and convert to `double` only at the end, which avoids rounding drift. The maximum possible sum here is 10^9, which fits in `int`; say you checked that.
@topics Fixed-size sliding window; Integer vs floating-point division; Overflow estimation
### leetcode-3
The window `[start, i]` is always free of repeats. When the new character was last seen inside it, the only way to restore that is to start just after that occurrence. In `abba`, at the second `a` its old index 0 is left of `start`=2, so `start` must not move back. An array of size 128 replaces the dictionary for ASCII input.
@topics Sliding window; Dictionary.TryGetValue; Window invariants; ASCII vs Unicode
### leetcode-424
Keep the most frequent letter and replace the rest, so a window is valid when `length - maxFrequency <= k`. The window only grows or slides, never shrinks. `maxFrequency` may be too high after sliding, but then the window just keeps its size and no wrong larger answer is recorded. That subtlety is the usual follow-up question.
@topics Sliding window; Frequency arrays; Invariants and monotonic answers; Character arithmetic
### leetcode-76
`need` records the deficit of each required letter; `missing` is its positive total, so validity is one comparison. Expand until `missing` is 0, then shrink until it breaks, recording each valid window. Each index enters and leaves once: linear time. For `xaybzcab`/`abc` the windows end up at `cab`, length 3.
@topics Variable sliding window; Frequency maps; Deficit counting; Substring extraction
### leetcode-1
Instead of testing all pairs, ask for each element whether its partner already appeared. The dictionary answers in O(1) on average. Checking before inserting handles `4,4` with target 8 and stops an element from pairing with itself. Mention the sorted-input variant: two pointers with O(1) space.
@topics Hash maps; Complement search; Big-O of nested loops; Collection expressions in C#
### leetcode-242
Anagrams have identical letter counts. One array updated up for `s` and down for `t` ends all zero only in that case. The length check is required, otherwise the indexing loop would miss characters. For Unicode text, consider surrogate pairs and use `Rune` with a dictionary.
@topics Frequency counting; Character arithmetic; LINQ All; Unicode basics
### leetcode-387
You cannot know a character is unique until you have seen the whole string, hence two passes. For `swiss` the counts are s=3, w=1, i=1, so index 1. For a stream that you cannot reread, keep counts plus a queue of candidates; that is the typical extension.
@topics Frequency counting; Two-pass algorithms; Streaming variant with a queue
### leetcode-128
The trick is counting each run only from its smallest element. A value with a predecessor is skipped in O(1), so the inner `while` runs in total at most n times. Sorting is simpler but O(n log n). Iterating the set rather than the array prevents repeated work on duplicated starts.
@topics HashSet; Amortized analysis; Sorting trade-off
### leetcode-49
The problem is choosing a key that is equal exactly for anagrams. Sorted letters work; a 26-count signature avoids the O(k log k) sort. A `char[]` cannot be the key because arrays compare by reference, while `string` compares by value. That point often comes up in .NET interviews together with `Equals` and `GetHashCode`.
@topics Hash map grouping; Canonical keys; Equality and GetHashCode in .NET; LINQ GroupBy
### leetcode-104
The depth of a node is defined by its children, which makes recursion natural: solve both subtrees, add one. Recursion depth equals tree height, so a list-shaped tree of 10,000 nodes uses 10,000 frames. Offer the iterative BFS that counts levels if stack safety matters.
@topics Binary trees; Recursion and base cases; DFS post-order; Call stack limits
### leetcode-222
In a complete tree at least one child subtree is perfect. Perfect subtrees are counted by formula after two height walks, so recursion only goes down one path: O(log n) levels times O(log n) height checks. `1 << h` is 2^h. Be ready to define complete, full and perfect trees.
@topics Complete and perfect binary trees; Bit shifting; Divide and conquer; Logarithmic complexity
### leetcode-102
A queue preserves discovery order. Reading `Count` before the inner loop freezes how many nodes belong to the current level, while their children accumulate for the next. The same skeleton solves right-side view, zigzag order and level averages.
@topics BFS; Queue<T>; Binary trees; Level processing
### leetcode-200
The grid is a graph where land cells are nodes and adjacency is the edges. Each new unvisited land cell starts one component, and flooding it marks the rest. An explicit stack avoids stack overflow on a 300×300 all-land grid. Union-Find is the alternative when land is added over time.
@topics Graphs as grids; DFS and BFS; Connected components; Tuples and Stack<T>; Union-Find (follow-up)
### leetcode-207
Courses are nodes and prerequisites are directed edges; you can finish everything only if there is no cycle. Kahn's algorithm removes nodes with no pending requirements; nodes in a cycle never reach zero. DFS with three colors is the other standard answer. The processed order is also a valid study plan (Course Schedule II).
@topics Directed graphs; Adjacency lists; In-degree; Topological sort; Cycle detection
### leetcode-124
Each path has a highest node. At that node it can use both children, but what it reports upward can use only one, because a path cannot fork. Negative contributions are dropped with `Max(0, …)`. In `-10,9,20,15,7` the node 20 yields 15+20+7=42, beating anything through -10.
@topics Tree DP; Post-order DFS; Local functions and closures; Global vs returned value
### leetcode-703
Only the k largest values can ever matter, and the answer is the smallest of them, which is exactly the root of a size-k min-heap. Memory stays O(k) however long the stream is. .NET's `PriorityQueue` also offers `EnqueueDequeue` to do both steps at once when full.
@topics Heaps; PriorityQueue<TElement,TPriority>; Streaming data; Top-k
### leetcode-1046
The process always needs the current two largest values and inserts a new one, which is the heap's use case. .NET has only a min-heap, so negate priorities (or pass a reversed comparer). Sorting after each smash would be O(n² log n).
@topics Max-heap via priority negation; Custom IComparer; Simulation
### leetcode-215
Trimming the heap to k means everything smaller than the k-th largest is discarded. Quickselect partitions around a random pivot and recurses into one side only: O(n) average, O(n²) worst. Compare both and pick by constraints: heap for streams, quickselect for in-memory arrays.
@topics Heaps; Quickselect and partitioning; Average vs worst case
### leetcode-973
Distance order is preserved by squared distance, so integer math suffices: at most 2·10^8, inside `int`. A full heap is O(n log n); a max-heap capped at k is O(n log k). Ties can be returned in any order on LeetCode.
@topics Priority queues; Euclidean distance; Overflow checks; Top-k
### leetcode-295
The two heaps meet exactly at the median. Routing every value through `_low` then into `_high` guarantees every element in low is <= every element in high; the size check restores balance. Adding 4, 1 gives median 2.5; adding 9 gives 4. Follow-up: values limited to 0..100 allow a counting array.
@topics Two heaps; Invariants; Median; Online algorithms
### leetcode-706
A hash map turns a key into a bucket index; collisions are resolved by a short list per bucket. Performance depends on the load factor, so real implementations resize. Expect to be asked how `Dictionary<TKey,TValue>` works: buckets, entries array, chaining by index, and resize to a larger prime.
@topics Hash functions; Collisions and chaining; Load factor and resizing; Dictionary internals
### leetcode-146
The dictionary finds a node in O(1) and the doubly linked list unlinks and reinserts it in O(1). The node stores its key so the eviction can also remove the dictionary entry. In a service, a `lock` around both operations is needed because even `Get` changes the list; `MemoryCache` is the practical alternative.
@topics Doubly linked lists; LinkedList<T> and LinkedListNode<T>; Hash maps; Cache eviction; Thread safety
### leetcode-380
An array supports uniform random access but slow middle deletion. Order does not matter in a set, so overwrite the removed slot with the last element and pop. Updating the moved element's index before removing `val` keeps the case where they are the same correct.
@topics List<T> and amortized append; Hash maps; Swap-remove; Random.Shared and uniformity
### leetcode-362
Hits in the same second are merged, so memory is bounded by the 300-second window, not by traffic. Each entry is added and removed once. This is the sliding-window counter used in rate limiting; in a distributed system it becomes per-second keys in Redis with expiry.
@topics Sliding time windows; Queue<T>; Amortized analysis; Rate limiting
### leetcode-460
Eviction needs two orderings: by frequency, then by recency. A list per frequency gives recency inside each group, and `_minFreq` points to the group to evict from. It can only rise by one when its list empties, or reset to 1 on insertion, so no search is ever needed.
@topics LRU cache first; Linked lists; Nested hash maps; O(1) design; Invariants
