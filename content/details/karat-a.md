### karat-L1.1
Model the room as a state machine per person: outside or inside. An enter while inside means the earlier exit is missing; an exit while outside means an entry is missing. `HashSet.Add` and `Remove` return false in exactly those cases, so the check and update are one call. Ask whether records are already sorted by time.
@topics HashSet return values; SortedSet; State tracking; Clarifying input assumptions
### karat-L1.2
Times like 930 are not decimal numbers: convert to minutes first. After sorting a person's times, any window of 3+ within an hour starts at one of them, so try each start in order and stop at the first that qualifies. `"800","830","900"` qualifies because 60 minutes is inclusive.
@topics GroupBy; Sorting; Sliding time window; Time parsing
### karat-L1.3
Occupancy only reaches a new maximum at an entry, so compare there. Copy the set, because the live one keeps changing. If asked for the longest time a group stayed, or groups that met more than once, use the set's sorted names as a dictionary key.
@topics Event processing; Snapshots vs references; SortedSet
### karat-L2.1
A user with two devices has two open sessions, so a boolean is not enough. Clamping at zero makes stray logouts harmless. Ask about these edge cases before coding; it is part of the evaluation.
@topics Dictionary counting; GetValueOrDefault; LINQ filtering and ordering
### karat-L2.2
Pair each logout with the stored login. `Dictionary.Remove(key, out value)` reads and deletes in one operation. In real logs you would also decide what to do with sessions that never end, for example cut them at the end of the period.
@topics Dictionaries; Event pairing; int.Parse
### karat-L2.3
Treat every session as +1 at start and -1 at end; the running total is current concurrency. Ordering -1 before +1 at the same instant implements the half-open interval `[start, end)`.
@topics Sweep line; OrderBy/ThenBy; Half-open intervals
### karat-L3.1
The level is a fixed field, so parse by position rather than searching the text. For large files, stream with `File.ReadLines` and count as you go instead of loading everything.
@topics String splitting; LINQ GroupBy and ToDictionary; Streaming files
### karat-L3.2
`Split(' ', 4)` keeps the message whole even if it contains spaces. Ordering by count and then by name makes the result deterministic. `FirstOrDefault` covers the no-errors case.
@topics LINQ pipelines; Deterministic tie-breaking; Null coalescing
### karat-L3.3
Each service keeps only the timestamps inside its current window. Since lines are time-ordered, expired entries are always at the front of the queue. This is how alerting and rate limiting work in production.
@topics Queue<T>; Sliding window per key; Rate limiting concepts
### karat-C1.1
Accumulate per key. Using the indexer with `GetValueOrDefault` handles both first and repeated hosts. Mention validation of malformed lines and whether host names are case-insensitive.
@topics Dictionary accumulation; String parsing
### karat-C1.2
Every domain is a suffix of the host starting after a dot. For `mail.shop.com` the keys are the full host, `shop.com` and `com`. The C# range operator `[..]` slices the string.
@topics Ranges and indices in C#; Suffixes; Aggregation
### karat-C1.3
This is a join: buyer id to IP, then clicks to the buying IP set. Building the set first makes each click check O(1). Point out the real-world weakness: an IP can be shared by many users.
@topics Hash joins; ToDictionary and ToHashSet; GroupBy; String interpolation
### karat-C2.1
Count, then take the best by two criteria. Sorting all candidates is fine; `MaxBy` would not express the alphabetical tie by itself.
@topics GroupBy; OrderByDescending and ThenBy; Ties
### karat-C2.2
Writing to the dictionary key replaces the previous ballot, which implements "last vote wins" without any timestamp logic. Then it is ordinary counting.
@topics Last-write-wins; Dictionaries; Two-stage aggregation
### karat-C2.3
Each round recounts first choices among candidates still in. Initialize every remaining candidate to zero so that one with no first choices can be eliminated. At most c-1 rounds happen.
@topics Simulation; MaxBy; While loops with termination argument
### karat-C3.1
Use `long` because quantity times price can exceed `int`, and in real money code use `decimal`, never `double`. Saying this is a senior signal.
@topics decimal vs double for money; Overflow; Aggregation
### karat-C3.2
Group, sum, order, take. For a very large number of products and a small k, a size-k heap avoids sorting everything.
@topics LINQ GroupBy/Sum/Take; Top-k with heaps
### karat-C3.3
Because totals only increase, the leader can change only to the product just updated, so one comparison per order is enough. If returns (negative quantities) existed, you would need a `SortedSet` or a heap with lazy deletion.
@topics Incremental computation; Monotonicity; SortedSet (follow-up)
### karat-S1.1
A word fits if its letter counts are all within the available counts. Building the available map once and reusing it is the key saving. For lowercase only, an `int[26]` is faster.
@topics Frequency maps; LINQ All and FirstOrDefault; Local functions
### karat-S1.2
Greedy filling: add the word if the line plus separator plus word still fits. Remember to emit the last line after the loop, the most common bug here.
@topics Greedy; String building; Loop-end handling
### karat-S1.3
First choose the words per line, then distribute spaces. With total dashes D and G gaps, each gap gets D/G and the first D%G get one extra. For `began-as` in width 10: 7 letters, one gap, 3 dashes.
@topics Integer division and remainder; StringBuilder; Greedy packing
### karat-S2.1
Normalizing both inputs to one canonical string reduces the question to equality. Clarify what to ignore: case, spaces, punctuation, accents.
@topics LINQ on strings; Canonical forms; char.ToLowerInvariant
### karat-S2.2
`RemoveEmptyEntries` handles leading, trailing and repeated spaces in one step. `Reverse<string>()` forces the LINQ version, not the in-place array method. An in-place variant reverses the whole char array, then each word.
@topics string.Split options; LINQ Reverse vs Array.Reverse; In-place variant
### karat-S2.3
Two indexes delimit each run; after appending, `i` jumps to `j`. Compare lengths at the end to decide which to return.
@topics Run-length encoding; StringBuilder; Two indexes
### karat-S3.1
Cheap checks come first and `&&` short-circuits, so `name[0]` is never read on an empty string. A regular expression also works; mention setting a timeout for untrusted input.
@topics Pattern matching (is >= and <=); char helpers; Short-circuit evaluation; Regex trade-offs
### karat-S3.2
An ignore-case `HashSet` makes each probe O(1). In a real system two users could get the same suggestion at once, so a unique database constraint is the true guard.
@topics StringComparer; HashSet; Race conditions on uniqueness
### karat-S3.3
The canonical function encodes what "looks the same" means; grouping does the rest. `GroupBy` keeps the order in which keys first appear.
@topics Canonical keys; GroupBy ordering; String.Replace
### karat-G1.1
Describe neighbors as data (offset pairs) and check bounds before reading the cell. This helper is reused by every grid search.
@topics 2-D grids; Direction vectors; Bounds checking
### karat-G1.2
BFS visits cells in order of distance, so the first arrival at the goal is optimal. Mark when enqueuing to avoid duplicates. Storing steps+1 lets 0 mean unvisited.
@topics BFS; Queue<T>; Shortest paths in unweighted graphs; 2-D arrays
### karat-G1.3
Being at a cell with the wall unused is better than being there with it used, so they are different states. BFS over states still gives the shortest path; the space merely doubles. With k walls, add a dimension of size k+1.
@topics State-space search; 3-D visited arrays; BFS by levels
### karat-G2.1
Strings already support `Contains`, so build each column as a string and reuse it. Ask whether reverse or diagonal directions count.
@topics String search; LINQ over columns; Clarifying requirements
### karat-G2.2
DFS tries each neighbor for the next letter. Marking stops reuse within one path, and unmarking frees the cell for other paths. After the first step there are at most three directions.
@topics Backtracking; DFS; Exponential complexity
### karat-G2.3
Same search, but the path list is the state: its length tells which letter is next. `HashSet.Add` returning false detects reuse.
@topics Path reconstruction; HashSet of tuples; Backtracking
### karat-G3.1
No search is needed: coast is a local property. Treating outside as water folds the border case into the same test.
@topics Neighbor checks; Local functions; Grid edges
### karat-G3.2
Each unvisited land cell starts a fill whose size is counted. The `seen` set ensures each cell is counted once across the whole map.
@topics Flood fill; Connected components; Stack-based DFS
### karat-G3.3
Label components once, store their sizes, then each water cell is evaluated in constant time: 1 plus the sizes of distinct neighboring labels. `Distinct` matters when two sides touch the same island.
@topics Component labeling; Precomputation; Distinct; Union-Find (alternative)
### karat-M1.1
A row is valid when it has n distinct values all in 1..n; same for columns. Index swapping `grid[j][i]` checks column i in the same loop.
@topics Jagged arrays; HashSet; Sudoku-style validation
### karat-M1.2
With a single rectangle, the first zero found is its top-left, and walking down and right gives the other corner. The walk costs only the rectangle's sides.
@topics Grid traversal; Boundary conditions
### karat-M1.3
A top-left corner has no zero above or to the left. Since rectangles do not touch, each corner corresponds to one rectangle and no visited set is needed. For arbitrary shapes use flood fill and track min and max coordinates.
@topics Corner detection; Flood fill (follow-up); Using problem guarantees
### karat-M2.1
Count zeros while they continue; emit on a 1 and once more after the loop.
@topics Run counting; Edge handling
### karat-M2.2
One helper serves rows and columns once a column is extracted as a sequence. Joining the digits and splitting on '1' yields the zero runs. `SequenceEqual` compares contents.
@topics IEnumerable<T>; SequenceEqual; Split options; Code reuse
### karat-M2.3
Place each block at every start that still leaves room for the remaining blocks and their gaps, recurse, then erase. That bound prunes dead branches.
@topics Backtracking; Array.Fill; Pruning; Combinatorics
### karat-M3.1
If each cell equals its upper-left neighbor, every diagonal is constant. For a matrix too large for memory, keep only the previous row.
@topics Matrix diagonals; Local invariants; Streaming follow-up
### karat-M3.2
Peel rings using four boundaries. The guard stops a lone row or column from being traversed twice.
@topics Matrix traversal; Boundary variables; Off-by-one care
### karat-M3.3
From the top-right, left is smaller and down is larger, so each comparison discards a full row or column.
@topics Sorted matrices; Elimination search; Linear vs binary search
