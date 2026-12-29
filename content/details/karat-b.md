### karat-K1.1
Build each student's course set, then intersect every pair once. The number of pairs grows as s², which is unavoidable because the output itself has that size. Say so when asked about optimization.
@topics Grouping; Set intersection; Pair enumeration; Output-bound complexity
### karat-K1.2
The pairs describe a linked list in random order. The start is the only course that is never a destination. With `count` pairs there are `count+1` courses, so the earlier middle is `count/2` steps from the start.
@topics Linked chains; Except and Single; Middle of a list
### karat-K1.3
With branching there are several paths, each with its own middle. DFS keeps the current path, records the middle at a sink, and backtracks. No global visited set, because shared courses belong to several paths.
@topics DAGs; DFS; Backtracking; ToLookup
### karat-K2.1
A course is available when all its prerequisites are done; a course with none passes `All` automatically, since `All` is true on an empty sequence.
@topics ILookup; LINQ All on empty sets; Graph basics
### karat-K2.2
Every course in one layer can be taken together, so the answer is the number of layers, which equals the longest prerequisite chain. Unprocessed courses reveal a cycle.
@topics Topological sort by levels; Longest path in a DAG; Cycle detection
### karat-K2.3
Follow edges backwards from the course. The result set doubles as the visited set, so cycles terminate.
@topics Graph traversal; Reverse edges; Transitive closure
### karat-K3.1
Group by student and average. Note that .NET's `Math.Round` uses banker's rounding by default; mention `MidpointRounding` if the business rule differs.
@topics GroupBy and Average; Banker's rounding
### karat-K3.2
Arg-max within each group: order by score then name and take the first. Parse the score, because text comparison would rank "9" above "80".
@topics Per-group maximum; String vs numeric comparison
### karat-K3.3
A composite key `(student, course)` keeps only the newest score. Tuples have value equality, so they work as dictionary keys without extra code.
@topics Value tuples as keys; Deduplication; Aggregation
### karat-H1.1
`dp[j]` is the length of the common run ending at the current page of a and page j of b. A mismatch resets it, which is the difference from subsequence problems. Iterating j downwards lets one array replace the table.
@topics Longest common substring; Dynamic programming; Rolling array; Ranges
### karat-H1.2
Compose: a helper returns the length for one pair and the outer loop picks the best. In the interview, extracting the helper from part 1 shows code organization.
@topics Code reuse; Pair enumeration; Complexity of composition
### karat-H1.3
Here gaps are allowed. A table over suffixes stores the best length, and walking forward follows the choice that preserved it. For huge inputs, mention Hirschberg's linear-space method.
@topics Longest common subsequence; Table reconstruction; 2-D arrays
### karat-H2.1
Removing from the set as you emit guarantees each song appears once while keeping the first list's order. `Where` is deferred; `ToList` runs it once, which is why the side effect is safe here.
@topics HashSet; Deferred execution; Side effects in LINQ
### karat-H2.2
`Zip` stops at the shorter list, so no bounds checks are needed.
@topics Zip; TakeWhile
### karat-H2.3
Run the common-substring DP of the list against itself, only for earlier positions so a position never matches itself. Overlapping repeats are allowed, hence `a,a,a` gives 2.
@topics DP on a sequence with itself; Overlapping matches
### karat-H3.1
Advance through `required` only on matches. This greedy choice is safe because matching as early as possible leaves the most room for the rest.
@topics Subsequence check; Greedy; Two pointers
### karat-H3.2
From each occurrence of the first step, match forward and stop at the first completion, which is the shortest window for that start. Then keep the overall shortest. A DP over (position, matched count) achieves O(n·m).
@topics Window search; Brute force then optimize; DP follow-up
### karat-H3.3
The two-sequence recurrence gains one dimension. Computing pairwise first can throw away the subsequence the third one needs, so solve them together.
@topics Multi-dimensional DP; 3-D arrays; Memory growth
### karat-D1.1
Read the specification against each line: the bound skips the last element, the comparison misses exactly 100, and integer division makes the factor zero. Test the boundary values 99, 100 and 101.
@topics Debugging method; Off-by-one errors; Integer division; Boundary testing
### karat-D1.2
A LINQ query is a recipe, not a result. `Count` and `Sum` each execute it, so a database query would run twice. Materializing once gives one consistent snapshot.
@topics Deferred execution; ToList; IEnumerable vs IQueryable; EF Core queries
### karat-D1.3
The starter picks the largest single order, not the largest customer. Group first, then rank, and cover empty input and name casing with tests.
@topics Refactoring; GroupBy with comparer; Empty-sequence handling
### karat-D2.1
`count++` is three steps and two threads can read the same value. `Interlocked` performs it atomically. For heavier aggregation use `Parallel.For` with thread-local state to avoid contention.
@topics Race conditions; Interlocked; lock; volatile limits; Parallel.For
### karat-D2.2
`.Result` holds a thread while the task waits and serializes the calls. Creating all tasks first starts them together; `WhenAll` awaits them without blocking. For many items, limit concurrency with `Parallel.ForEachAsync`.
@topics async/await; Task.WhenAll; Thread-pool starvation; Deadlocks; Throttling
### karat-D2.3
Check-then-act is not atomic, so several callers see a miss. `GetOrAdd` is safe for the dictionary but may call the factory several times; wrapping in `Lazy<T>` moves the expensive work into a once-only object.
@topics ConcurrentDictionary; Lazy<T>; Cache stampede; Check-then-act
### karat-D3.1
`using` calls `Dispose` on success, on `break` and on exceptions. `TryParse` treats bad input as normal flow instead of an exception.
@topics IDisposable; using statement; TryParse; Exception cost
### karat-D3.2
A class without overrides is equal only to itself. A record generates `Equals` and `GetHashCode` from its members, which `Distinct`, `HashSet` and `Dictionary` rely on.
@topics Records; Reference vs value equality; Equals/GetHashCode contract
### karat-D3.3
The lambda captures the variable, not its value, and a `for` loop has a single `i` that ends at n. A local declared inside the body is new each time.
@topics Closures; Delegates; Variable scope
### karat-A1.1
Each pair adds one parent to the child. Registering the parent too ensures roots appear with count zero.
@topics In-degree; SortedDictionary; Graph from edge lists
### karat-A1.2
Ancestors are everything reachable going upward. Gather both sets and test for overlap; you can stop early by traversing the second while checking the first.
@topics Graph traversal; HashSet.Overlaps; ILookup
### karat-A1.3
Move one generation at a time. The last generation that is not empty is the farthest; `Min` applies the tie rule. Using a set per layer removes duplicates from converging branches.
@topics Level-order traversal; SelectMany; Layers in a DAG
### karat-A2.1
One manager per person makes it a tree, so a child-to-parent map is enough and the walk is just repeated lookup.
@topics Trees as parent maps; TryGetValue
### karat-A2.2
Store one person's whole chain, including themselves, then climb from the other until hitting it. The first hit is the lowest common manager.
@topics Lowest common ancestor; HashSet; Parent pointers
### karat-A2.3
A manager's headcount is the sum over direct reports of one plus their headcount. Memoizing computes each subtree once. Very deep organizations would call for an iterative version.
@topics Tree recursion; Memoization; ILookup
### karat-A3.1
The pair `(service, dependsOn)` is a directed edge; dependents are found by filtering on the second field. State the direction before coding.
@topics Directed edges; LINQ filtering
### karat-A3.2
Failure spreads to whoever depends on a failed service, so traverse the reversed edges. The visited set prevents loops on cycles.
@topics BFS; Reverse adjacency; Impact analysis
### karat-A3.3
A service can start when its dependencies have started. Using a sorted ready set makes the order deterministic. Fewer output items than services means a cycle.
@topics Topological sort; SortedSet as priority queue; Cycle detection
