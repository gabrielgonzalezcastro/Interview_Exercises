# Grid search

### G1 | Walls and paths | walls | M | P::
A robot on a floor map: `.` free, `#` wall.

@part Legal moves
Return the free neighbors of `(r, c)` in the order up, down, left, right as `[row, col]`.
@constraints grid is rectangular.
@hints
- Keep a direction array.
@idea
- Try four offsets; check bounds and walls.
@code
public class Solution
{
    public List<int[]> Moves(string[] grid, int r, int c)
    {
        var moves = new List<int[]>();
        foreach (var (dr, dc) in new[] { (-1, 0), (1, 0), (0, -1), (0, 1) })
        {
            int y = r + dr, x = c + dc;
            if (y >= 0 && y < grid.Length && x >= 0 && x < grid[0].Length && grid[y][x] == '.')
                moves.Add([y, x]);
        }
        return moves;
    }
}
@time O(1)
@space O(1)
@mistakes
- Indexing before the bounds check.
@pattern Direction vectors.
@ex
new Solution().Moves(["..#","...","#.."], 1, 1) => [[0,1],[2,1],[1,0],[1,2]]
@t
new Solution().Moves(["."], 0, 0) => []

@part Shortest path
Return the fewest moves from the top-left to the bottom-right, or -1.
@constraints up to 500×500.
@hints
- Unweighted shortest path means BFS.
@idea
- BFS with a distance array; -1 means unvisited.
@code
public class Solution
{
    public int Shortest(string[] grid)
    {
        int h = grid.Length, w = grid[0].Length;
        if (grid[0][0] == '#') return -1;
        var dist = new int[h, w];
        var queue = new Queue<(int r, int c)>();
        queue.Enqueue((0, 0));
        dist[0, 0] = 1;                          // stored as steps + 1; 0 = unseen

        while (queue.Count > 0)
        {
            var (r, c) = queue.Dequeue();
            if (r == h - 1 && c == w - 1) return dist[r, c] - 1;
            foreach (var (y, x) in new[] { (r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1) })
                if (y >= 0 && y < h && x >= 0 && x < w && grid[y][x] == '.' && dist[y, x] == 0)
                {
                    dist[y, x] = dist[r, c] + 1;
                    queue.Enqueue((y, x));
                }
        }
        return -1;
    }
}
@time O(h·w)
@space O(h·w)
@mistakes
- Using DFS, which does not give the shortest path.
- Marking visited on dequeue (duplicates in the queue).
@pattern Breadth-first search on a grid.
@ex
new Solution().Shortest(["..#","#..","#.."]) => 4
new Solution().Shortest([".#","#."]) => -1
@t
new Solution().Shortest(["."]) => 0

@part Break one wall
You may walk through at most one wall. Return the fewest moves, or -1.
@constraints as above.
@hints
- The state is (row, col, wallsUsed).
@idea
- BFS level by level over the extended state.
@code
public class Solution
{
    public int ShortestBreaking(string[] grid)
    {
        int h = grid.Length, w = grid[0].Length;
        var seen = new bool[h, w, 2];
        var level = new List<(int r, int c, int used)> { (0, 0, 0) };
        seen[0, 0, 0] = true;

        for (int steps = 0; level.Count > 0; steps++)
        {
            var next = new List<(int, int, int)>();
            foreach (var (r, c, used) in level)
            {
                if (r == h - 1 && c == w - 1) return steps;
                foreach (var (y, x) in new[] { (r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1) })
                {
                    if (y < 0 || y >= h || x < 0 || x >= w) continue;
                    int u = used + (grid[y][x] == '#' ? 1 : 0);
                    if (u > 1 || seen[y, x, u]) continue;
                    seen[y, x, u] = true;
                    next.Add((y, x, u));
                }
            }
            level = next;
        }
        return -1;
    }
}
@time O(h·w)
@space O(h·w)
@mistakes
- A 2-D visited array, which blocks a better state with a wall still available.
@pattern BFS over an augmented state.
@ex
new Solution().ShortestBreaking([".#","#."]) => 2
new Solution().ShortestBreaking([".##","###","##."]) => -1

### G2 | Word finder | wordgrid | M | P::
A letter grid puzzle.

@part Straight right or down
Is `word` written left-to-right or top-to-bottom anywhere?
@constraints rectangular grid.
@hints
- Build rows and columns as strings.
@idea
- Check every row, then every column.
@code
public class Solution
{
    public bool Straight(string[] grid, string word) =>
        grid.Any(row => row.Contains(word)) ||
        Enumerable.Range(0, grid[0].Length)
                  .Any(c => string.Concat(grid.Select(row => row[c])).Contains(word));
}
@time O(h·w·L) worst case
@space O(h)
@mistakes
- Only checking rows.
@pattern Line extraction.
@ex
new Solution().Straight(["cat","axo","roe"], "car") => true
new Solution().Straight(["cat","axo","roe"], "cxe") => false

@part Path with turns
The word may follow adjacent cells (4 directions), each used once.
@constraints word length <= 15.
@hints
- DFS from every cell matching the first letter.
- Mark cells on the path and unmark on return.
@idea
- Backtrack with a visited array.
@code
public class Solution
{
    public bool Path(string[] grid, string word)
    {
        var used = new bool[grid.Length, grid[0].Length];

        bool Walk(int r, int c, int i)
        {
            if (i == word.Length) return true;
            if (r < 0 || c < 0 || r >= grid.Length || c >= grid[0].Length || used[r, c] || grid[r][c] != word[i])
                return false;
            used[r, c] = true;
            bool found = Walk(r + 1, c, i + 1) || Walk(r - 1, c, i + 1) || Walk(r, c + 1, i + 1) || Walk(r, c - 1, i + 1);
            used[r, c] = false;       // free the cell for other paths
            return found;
        }

        for (int r = 0; r < grid.Length; r++)
        for (int c = 0; c < grid[0].Length; c++)
            if (Walk(r, c, 0)) return true;
        return false;
    }
}
@time O(h·w·3^L)
@space O(h·w)
@mistakes
- Reusing a cell in the same path.
@pattern Grid backtracking.
@ex
new Solution().Path(["cat","axo","roe"], "cator") => false
new Solution().Path(["cat","axo","roe"], "catoe") => true

@part Return the cells
Return the path as `[row, col]` pairs (first found, searching down, up, right, left), or empty.
@constraints as above.
@hints
- Push on entry, pop on failure.
@idea
- Same DFS carrying a list.
@code
public class Solution
{
    public List<int[]> Cells(string[] grid, string word)
    {
        var path = new List<int[]>();
        var used = new HashSet<(int, int)>();

        bool Walk(int r, int c)
        {
            if (r < 0 || c < 0 || r >= grid.Length || c >= grid[0].Length ||
                grid[r][c] != word[path.Count] || !used.Add((r, c))) return false;
            path.Add([r, c]);
            if (path.Count == word.Length || Walk(r + 1, c) || Walk(r - 1, c) || Walk(r, c + 1) || Walk(r, c - 1))
                return true;
            path.RemoveAt(path.Count - 1);
            used.Remove((r, c));
            return false;
        }

        for (int r = 0; r < grid.Length; r++)
        for (int c = 0; c < grid[0].Length; c++)
            if (Walk(r, c)) return path;
        return path;
    }
}
@time O(h·w·3^L)
@space O(L)
@mistakes
- Not removing the cell from the path when backtracking.
@pattern Backtracking with path reconstruction.
@ex
new Solution().Cells(["cat","axo","roe"], "toe") => [[0,2],[1,2],[2,2]]
@t
new Solution().Cells(["ab"], "zz") => []

### G3 | Islands on a map | regions | M | P::
`1` is land, `0` is water.

@part Count land cells on the coast
Count land cells that touch water or the border on any side.
@constraints rectangular.
@hints
- Treat out of bounds as water.
@idea
- Helper that returns true for water or outside.
@code
public class Solution
{
    public int Coast(string[] map)
    {
        bool Water(int r, int c) => r < 0 || c < 0 || r >= map.Length || c >= map[0].Length || map[r][c] == '0';
        int count = 0;
        for (int r = 0; r < map.Length; r++)
        for (int c = 0; c < map[0].Length; c++)
            if (map[r][c] == '1' && (Water(r - 1, c) || Water(r + 1, c) || Water(r, c - 1) || Water(r, c + 1)))
                count++;
        return count;
    }
}
@time O(h·w)
@space O(1)
@mistakes
- Forgetting the border.
@pattern Neighbor inspection.
@ex
new Solution().Coast(["111","111","111"]) => 8

@part Largest island
Return the size of the biggest 4-connected island.
@constraints up to 300×300.
@hints
- Flood fill and count.
@idea
- Stack-based fill with a seen set.
@code
public class Solution
{
    public int Largest(string[] map)
    {
        var seen = new HashSet<(int, int)>();
        int best = 0;
        for (int r = 0; r < map.Length; r++)
        for (int c = 0; c < map[0].Length; c++)
        {
            var stack = new Stack<(int r, int c)>();
            stack.Push((r, c));
            int size = 0;
            while (stack.Count > 0)
            {
                var (y, x) = stack.Pop();
                if (y < 0 || x < 0 || y >= map.Length || x >= map[0].Length || map[y][x] != '1' || !seen.Add((y, x))) continue;
                size++;
                stack.Push((y + 1, x)); stack.Push((y - 1, x)); stack.Push((y, x + 1)); stack.Push((y, x - 1));
            }
            best = Math.Max(best, size);
        }
        return best;
    }
}
@time O(h·w)
@space O(h·w)
@mistakes
- Deep recursion on large maps.
@pattern Connected components.
@ex
new Solution().Largest(["1100","0100","0011"]) => 3

@part Best single bridge
You may turn one water cell into land. What is the largest island then?
@constraints as above.
@hints
- Label each island with an id and size first.
- For each water cell add the sizes of distinct neighbor ids.
@idea
- Two passes: label, then evaluate water cells.
@code
public class Solution
{
    public int LargestWithBridge(string[] map)
    {
        int h = map.Length, w = map[0].Length;
        var id = new int[h, w];
        var size = new List<int> { 0 };          // size[0] = water
        (int, int)[] around(int r, int c) => [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)];
        bool Inside(int r, int c) => r >= 0 && c >= 0 && r < h && c < w;

        for (int r = 0; r < h; r++)
        for (int c = 0; c < w; c++)
        {
            if (map[r][c] != '1' || id[r, c] != 0) continue;
            int label = size.Count, n = 0;
            var stack = new Stack<(int r, int c)>();
            stack.Push((r, c)); id[r, c] = label;
            while (stack.Count > 0)
            {
                var (y, x) = stack.Pop();
                n++;
                foreach (var (a, b) in around(y, x))
                    if (Inside(a, b) && map[a][b] == '1' && id[a, b] == 0) { id[a, b] = label; stack.Push((a, b)); }
            }
            size.Add(n);
        }

        int best = size.Max();
        for (int r = 0; r < h; r++)
        for (int c = 0; c < w; c++)
            if (map[r][c] == '0')
                best = Math.Max(best, 1 + around(r, c).Where(p => Inside(p.Item1, p.Item2))
                                                      .Select(p => id[p.Item1, p.Item2]).Distinct().Sum(i => size[i]));
        return best;
    }
}
@time O(h·w)
@space O(h·w)
@mistakes
- Adding the same island twice.
- Refilling from each water cell: O((h·w)²).
@pattern Precompute components, then query.
@ex
new Solution().LargestWithBridge(["1100","0100","0011"]) => 6
@t
new Solution().LargestWithBridge(["11"]) => 2
