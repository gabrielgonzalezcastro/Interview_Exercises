### leetcode-1114
Threads start in any order, so ordering must be enforced by signals. A semaphore with zero permits blocks its waiter until someone releases it, even if the release happened first, so there is no lost signal. `ManualResetEventSlim` or `TaskCompletionSource` would also work; `lock` alone cannot express "after".
@topics Threads; SemaphoreSlim; Signaling; Race conditions; Lost wakeups
### leetcode-1115
The permit is a baton: it exists in exactly one of the two semaphores. Foo consumes its permit and creates one for Bar, and the reverse. That makes two foos in a row impossible. In async code use `await gate.WaitAsync()` so no thread is blocked.
@topics SemaphoreSlim; Mutual signaling; Deadlock conditions; WaitAsync
### leetcode-1116
Only the zero thread knows the next number, so it chooses whom to wake. For n=5 the sequence of gates is zero, odd, zero, even, zero, odd and so on. Each worker's loop count matches exactly the number of times it is released, which is why all threads terminate.
@topics Thread coordination; Semaphores; Loop termination; Producer/consumer
### leetcode-1117
Two constraints exist: admission (at most 2 H and 1 O) and grouping (all three finish before the next molecule). Semaphores handle the first and `Barrier` the second. Releasing after the barrier prevents a fast thread from joining the current group twice.
@topics Barrier; SemaphoreSlim; Rendezvous synchronization; Phases
### leetcode-1195
All four threads wait on one monitor and each checks its own condition. `Wait` releases the lock while sleeping and reacquires it on wake, so the check is always made under the lock. When `_i` passes n, the last `PulseAll` lets every thread exit its loop.
@topics lock and Monitor; Wait and PulseAll; Condition variables; Spurious wakeups
### leetcode-206
At each step the list is split into a reversed part (`previous`) and the untouched rest (`head`). Flipping one pointer moves a node across. Draw 1→2→3 and update the three references; interviewers value the drawing. The recursive version is shorter but uses O(n) stack.
@topics Linked lists; Pointers/references; Iteration vs recursion
### leetcode-21
The dummy node means the first attach is no different from the others. `tail` always points to the last node of the result. Using `<=` keeps equal values from list1 first, making the merge stable. This is also the merge step of merge sort.
@topics Linked lists; Dummy head technique; Merging sorted sequences
### leetcode-141
Inside a loop the distance between fast and slow shrinks by one each step, so they must meet within one lap. No set of visited nodes is needed. The follow-up is finding where the cycle starts: reset one pointer to the head and advance both by one.
@topics Floyd's cycle detection; Reference equality; Null-conditional operator
### leetcode-19
To delete a node you need its predecessor. Starting both pointers at the dummy with a gap of n means that when `lead` is on the last node, `behind` is right before the target. For 1..5 and n=2, `behind` stops at 3 and unlinks 4.
@topics Linked lists; Dummy node; Fixed-gap two pointers; Off-by-one reasoning
### leetcode-23
The next output node is always one of the k current heads; a heap picks it in O(log k). Each of N nodes is enqueued once. Divide-and-conquer pairwise merging reaches the same O(N log k) without a heap.
@topics Priority queues; K-way merge; Divide and conquer; External sorting (context)
### leetcode-20
Brackets close in reverse opening order, which is last-in-first-out. Pushing the expected closer makes the check a single comparison. In `([)]` the `)` meets an expected `]` and fails. An odd length can be rejected immediately as a small optimization.
@topics Stack<T>; LIFO; Parsing
### leetcode-232
Moving a stack into another reverses it, turning newest-first into oldest-first. Each element is pushed at most twice and popped at most twice in its life, so the cost averages O(1) even though one call may be O(n). Explaining amortized cost is the point of this question.
@topics Stacks and queues; Amortized analysis; Class design
### leetcode-155
The minimum of a stack depends only on what is below the top, so it can be saved with each element and is restored automatically by popping. A second stack holding only new minima saves memory when minima change rarely.
@topics Stack<T>; Value tuples; Augmented data structures
### leetcode-394
Each `[` starts a nested context. The stack remembers the text built so far and the multiplier; `]` finishes the inner text and merges it outward. `2[ab3[c]]d` builds `ccc`, then `abccc` twice, then adds `d`. A recursive descent parser is the equivalent alternative.
@topics Stacks; StringBuilder; Parsing nested structures; Digit accumulation
### leetcode-739
Days still waiting have temperatures in non-increasing order from the bottom of the stack; otherwise the warmer one would already have resolved the colder. A new warm day pops all it beats. Each index is pushed once and popped at most once.
@topics Monotonic stack; Next greater element; Amortized O(n)
### leetcode-509
The naive recursion recomputes the same values exponentially often. Memoization stores them; bottom-up computes them in order; and since only two are needed, two variables suffice. Walking through these three stages is how you show DP understanding.
@topics Recursion; Memoization; Tabulation; Tuple assignment
### leetcode-70
The ways to reach step n are split by the last move into disjoint groups, so they add. That yields the Fibonacci recurrence with different starting values: 1,1,2,3,5. If steps of 1, 2 and 3 are allowed, sum the three previous values.
@topics Recurrence relations; Base cases; Dynamic programming
### leetcode-322
The optimal solution for `a` ends with some coin; removing it leaves an optimal solution for `a-coin`. That is optimal substructure. For coins 1,3,4 the table for 0..6 is 0,1,2,1,1,2,2, while greedy would use 4+1+1 = three coins.
@topics Optimal substructure; Unbounded knapsack; Why greedy fails; Sentinel values
### leetcode-516
For `s[i..j]`: equal ends can both be used, giving inner+2; otherwise one of them is unused. The full table is n×n, but each row needs only the row below and the previous cell, plus the saved diagonal. It equals the LCS of s and its reverse, a useful alternative.
@topics 2-D dynamic programming; Interval DP; Subsequence vs substring; LCS; Space compression
### leetcode-198
At each house the choice is skip (keep best so far) or take (best from two back plus this one). For `2,9,3,1,8`: 2, 9, 9, 10, 17. The circular variant runs this twice, excluding the first or the last house.
@topics Take-or-skip DP; Rolling variables; Problem variants
### leetcode-55
Every index up to the farthest reach is itself reachable, so one number describes the whole state. In `1,0,4` reach stays 1, and index 2 is beyond it. The follow-up (minimum jumps) processes the array in layers, like BFS.
@topics Greedy algorithms; Reachability; Correctness argument
### leetcode-78
The recursion tree has one node per subset: each call records its path, then extends it with later elements only, so no duplicates appear. There are 2^n subsets and copying costs up to n. A bitmask loop from 0 to 2^n-1 is the iterative alternative.
@topics Backtracking; Recursion trees; Power set; Bitmasks; Copying lists
### leetcode-39
Choosing candidates in non-decreasing index order gives each multiset once. Passing `i` allows reuse. Sorting lets the loop stop at the first candidate larger than the remainder. If each number could be used once, you would pass `i+1` and skip equal neighbors.
@topics Backtracking; Pruning; Sorting; Combinations vs permutations
### leetcode-46
Order matters here, so every position may take any unused value, hence the `used` array. There are n! leaves. The swap-in-place method avoids the extra array but produces a different order. With duplicates, sort and skip a value whose equal twin is unused.
@topics Backtracking; Factorial growth; State restoration
### leetcode-36
Each filled cell creates three facts (row, column, box); a repeated fact is a violation. Integer division `r/3*3+c/3` numbers the boxes 0..8. A valid board is not necessarily solvable, and saying so shows you read the question carefully.
@topics HashSet with tuple keys; 2-D indexing; Integer division
### leetcode-37
This is depth-first search over partial boards. Bit i of a mask means digit i+1 is used; OR the three masks and invert to get candidates. Choosing the most constrained cell first fails fast and shrinks the search dramatically. XOR both sets and unsets a bit.
@topics Backtracking; Bit manipulation; PopCount; MRV heuristic; Recursion with undo
### leetcode-9
Reversing only half avoids overflow and halves the work. For 12321, `half` grows 1, 12, 123 while x falls to 12; then `x == half/10` ignores the middle 3. Numbers ending in zero need the early rejection because a leading zero cannot mirror them.
@topics Modulo and integer division; Overflow; Edge cases
### leetcode-204
Each composite has a prime factor no larger than its square root, and smaller multiples of p were already crossed by smaller primes, so start at p². The work is n(1/2+1/3+1/5+…) = O(n log log n). A `BitArray` cuts memory eightfold.
@topics Sieve of Eratosthenes; Precomputation; Overflow with long; Primes
### leetcode-12
Including 900, 400, 90, 40, 9 and 4 in the table removes all special cases: greedy always takes the largest entry that fits. 1994 = M + CM + XC + IV. `static readonly` builds the table once.
@topics Greedy; Lookup tables; StringBuilder; Value tuples
### leetcode-7
Before `result*10 + digit`, confirm `result` is within MaxValue/10. At the boundary the last popped digit of any 32-bit input is at most 2, so this check is sufficient. C# `%` keeps the dividend's sign, unlike some languages.
@topics Integer limits; Checked vs unchecked arithmetic; Modulo of negatives
### leetcode-149
For each anchor, points on the same line share a reduced direction. Dividing by the gcd makes `(2,4)` and `(1,2)` identical, and the sign rule makes opposite directions match. Floating slopes can collide or differ by rounding.
@topics Greatest common divisor (Euclid); Slopes; Hashing tuples; Floating-point precision
### leetcode-704
The invariant is: if the target exists, it is inside `[low, high]`. Each comparison removes the middle and one half. Search for 8 in `-4,0,3,8,12`: mid=2 (3), then mid=3 found. Know `Array.BinarySearch`, which returns the complement of the insertion point when missing.
@topics Binary search; Loop invariants; Overflow-safe midpoint; Array.BinarySearch
### leetcode-35
Lower bound keeps `high` as a candidate answer, so it moves to `mid` rather than `mid-1`, and the loop ends when the range is empty. It also handles duplicates by returning the first occurrence, which makes it the most reusable template.
@topics Lower and upper bound; Half-open intervals
### leetcode-33
Rotation breaks order at one point only, so one side of `mid` is intact and you can test membership there with two comparisons. If duplicates were allowed, `nums[low]==nums[mid]` would be ambiguous and worst case becomes O(n).
@topics Binary search variants; Rotated arrays; Case analysis
### leetcode-875
"Can finish at speed k" is false then true as k grows, a monotonic predicate, so binary search finds the boundary. For `4,9,12`, h=6: speed 5 takes 1+2+3=6 hours, speed 4 takes 7. The same shape solves ship capacity and page allocation.
@topics Binary search on the answer; Monotonic predicates; Ceiling division; Overflow
### leetcode-4
The median splits all numbers into two equal halves. Taking i from `a` fixes how many come from `b`. Too large an `a` side means move left, too small means move right. Sentinels remove special cases at the ends. Practice the partition picture before coding.
@topics Binary search on partitions; Median definition; Sentinels; Logarithmic complexity
### leetcode-88
The free space is at the end, so writing the largest values there never overwrites unread data: the write index stays ahead of the read index by the remaining count of `nums2`. When `nums2` runs out, the rest of `nums1` is already correct.
@topics Merging; Backward two pointers; In-place algorithms
### leetcode-912
Merge sort halves until single elements and merges upward: log n levels of O(n) work. One shared buffer avoids repeated allocation. In .NET, `Array.Sort` is introsort (quicksort, heapsort and insertion sort) and is not stable, while LINQ `OrderBy` is stable.
@topics Merge sort; Quicksort and heapsort; Stability; Divide and conquer; Array.Sort internals
### leetcode-56
After sorting by start, an interval can only overlap the latest merged block. Taking the max of ends handles containment like `[1,9]` with `[2,3]`. Sorting dominates the cost.
@topics Intervals; Sorting with LINQ; Sweep technique
### leetcode-57
Input order is already given, so one pass suffices. The overlap test `start <= end of new` combined with the first loop's `end < new start` covers touching intervals. Each phase consumes a contiguous part of the array.
@topics Intervals; Linear scan; Merging
### leetcode-253
The number of rooms equals the maximum number of simultaneous meetings. The heap holds one end time per room; reuse the room that frees first. An alternative sorts starts and ends separately and sweeps with two pointers.
@topics Intervals; Priority queues; Sweep line; Resource allocation
