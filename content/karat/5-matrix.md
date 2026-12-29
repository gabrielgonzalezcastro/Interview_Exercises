# Matrix checks

### M1 | Grid validation and rectangles | rectangles | M | R::fast,ace
Reports mention validating number grids and locating rectangles of zeros.

@part Every row and column complete
Is each row and column of the n×n grid exactly the numbers 1..n?
@constraints 1 <= n <= 100.
@hints
- A set per row and per column.
@idea
- For each index check range and uniqueness in both directions.
@code
public class Solution
{
    public bool IsValid(int[][] grid)
    {
        int n = grid.Length;
        for (int i = 0; i < n; i++)
        {
            var row = new HashSet<int>();
            var col = new HashSet<int>();
            for (int j = 0; j < n; j++)
            {
                int a = grid[i][j], b = grid[j][i];
                if (a < 1 || a > n || b < 1 || b > n || !row.Add(a) || !col.Add(b)) return false;
            }
        }
        return true;
    }
}
@time O(n²)
@space O(n)
@mistakes
- Checking only sums, which [2,2,2] passes for n = 3.
@pattern Set validation.
@ex
new Solution().IsValid([[1,2,3],[3,1,2],[2,3,1]]) => true
new Solution().IsValid([[2,2,2],[2,2,2],[2,2,2]]) => false

@part One rectangle of zeros
The grid is all 1s except one solid rectangle of 0s. Return `[top, left, bottom, right]`.
@constraints exactly one rectangle.
@hints
- The first zero in reading order is the top-left corner.
@idea
- Find it, then walk down and right while zeros continue.
@code
public class Solution
{
    public int[] Find(int[][] g)
    {
        for (int r = 0; r < g.Length; r++)
        for (int c = 0; c < g[0].Length; c++)
        {
            if (g[r][c] != 0) continue;
            int bottom = r, right = c;
            while (bottom + 1 < g.Length && g[bottom + 1][c] == 0) bottom++;
            while (right + 1 < g[0].Length && g[r][right + 1] == 0) right++;
            return [r, c, bottom, right];
        }
        return [];
    }
}
@time O(h·w)
@space O(1)
@mistakes
- Running off the edge while extending.
@pattern Scan for corner, then expand.
@ex
new Solution().Find([[1,1,1,1],[1,0,0,1],[1,0,0,1]]) => [1,1,2,2]

@part Many rectangles
There are several non-touching rectangles. Return all of them in reading order.
@constraints rectangles never share an edge.
@hints
- A zero is a top-left corner if neither the cell above nor to the left is zero.
@idea
- Detect corners, then expand each one.
@code
public class Solution
{
    public List<int[]> FindAll(int[][] g)
    {
        var found = new List<int[]>();
        for (int r = 0; r < g.Length; r++)
        for (int c = 0; c < g[0].Length; c++)
        {
            bool corner = g[r][c] == 0 && (r == 0 || g[r - 1][c] != 0) && (c == 0 || g[r][c - 1] != 0);
            if (!corner) continue;
            int bottom = r, right = c;
            while (bottom + 1 < g.Length && g[bottom + 1][c] == 0) bottom++;
            while (right + 1 < g[0].Length && g[r][right + 1] == 0) right++;
            found.Add([r, c, bottom, right]);
        }
        return found;
    }
}
@time O(h·w)
@space O(k)
@mistakes
- Not saying what changes for irregular shapes: use BFS/DFS.
@pattern Corner detection.
@ex
new Solution().FindAll([[0,1,0,0],[0,1,1,1],[1,1,0,1]]) => [[0,0,1,0],[0,2,0,3],[2,2,2,2]]

### M2 | Nonogram checker | nonogram | M | R::fast
A list of public Karat-tagged titles includes nonogram validation. Cells are 0 (filled) or 1 (empty).

@part Runs in one line
Return the lengths of consecutive runs of 0s.
@constraints values are 0 or 1.
@hints
- Flush the run when you hit a 1 and at the end.
@idea
- Count zeros; append on break.
@code
public class Solution
{
    public List<int> Runs(int[] line)
    {
        var runs = new List<int>();
        int n = 0;
        foreach (int cell in line)
        {
            if (cell == 0) n++;
            else if (n > 0) { runs.Add(n); n = 0; }
        }
        if (n > 0) runs.Add(n);
        return runs;
    }
}
@time O(n)
@space O(n)
@mistakes
- Forgetting a run that ends at the edge.
@pattern Run counting.
@ex
new Solution().Runs([0,0,1,0,1,1,0,0,0]) => [2,1,3]
@t
new Solution().Runs([1,1]) => []

@part Validate the whole puzzle
Check every row and column against its clues.
@constraints clue lists may be empty.
@hints
- Reuse the run function for columns by extracting them.
@idea
- Compare runs with `SequenceEqual`.
@code
public class Solution
{
    static IEnumerable<int> Runs(IEnumerable<int> line) =>
        string.Concat(line).Split('1', StringSplitOptions.RemoveEmptyEntries).Select(s => s.Length);

    public bool Valid(int[][] grid, int[][] rows, int[][] cols) =>
        grid.Select((row, r) => Runs(row).SequenceEqual(rows[r])).All(ok => ok) &&
        Enumerable.Range(0, grid[0].Length)
                  .All(c => Runs(grid.Select(row => row[c])).SequenceEqual(cols[c]));
}
@time O(h·w)
@space O(h + w)
@mistakes
- Comparing arrays with `==`.
@pattern Apply one helper to rows and columns.
@ex
new Solution().Valid([[0,1],[0,0]], [[1],[2]], [[2],[1]]) => true
new Solution().Valid([[0,1],[0,0]], [[1],[2]], [[1],[1]]) => false

@part All solutions for one line
List every line of length n that matches a clue, as strings with `#` filled and `.` empty.
@constraints n <= 20.
@hints
- Place blocks left to right, leaving a gap after each.
@idea
- Recursive placement with a bound so remaining blocks still fit.
@code
public class Solution
{
    public List<string> Lines(int n, int[] clue)
    {
        var result = new List<string>();
        var line = Enumerable.Repeat('.', n).ToArray();

        void Place(int block, int from)
        {
            if (block == clue.Length) { result.Add(new string(line)); return; }
            int rest = clue.Skip(block).Sum() + (clue.Length - block - 1);   // space still needed
            for (int s = from; s + rest <= n; s++)
            {
                Array.Fill(line, '#', s, clue[block]);
                Place(block + 1, s + clue[block] + 1);
                Array.Fill(line, '.', s, clue[block]);
            }
        }

        Place(0, 0);
        return result;
    }
}
@time O(solutions · n)
@space O(n)
@mistakes
- Allowing two blocks to touch.
@pattern Backtracking with feasibility bound.
@ex
new Solution().Lines(5, [2,1]) => ["##.#.","##..#",".##.#"]
@t
new Solution().Lines(2, []) => [".."]

### M3 | Matrix lookups | matrixsearch | M | P::
Common matrix warm-ups.

@part Toeplitz check
Are all top-left to bottom-right diagonals constant?
@constraints non-empty.
@hints
- Compare each cell with its upper-left neighbor.
@idea
- One pass from row 1, column 1.
@code
public class Solution
{
    public bool IsToeplitz(int[][] m)
    {
        for (int r = 1; r < m.Length; r++)
        for (int c = 1; c < m[0].Length; c++)
            if (m[r][c] != m[r - 1][c - 1]) return false;
        return true;
    }
}
@time O(h·w)
@space O(1)
@mistakes
- Walking each diagonal separately with tricky indexes.
@pattern Local invariant.
@ex
new Solution().IsToeplitz([[1,2,3],[4,1,2]]) => true
new Solution().IsToeplitz([[1,2],[2,2]]) => false

@part Spiral order
Return the elements clockwise from the outside in.
@constraints non-empty.
@hints
- Keep four boundaries.
@idea
- Peel a ring and shrink the bounds.
@code
public class Solution
{
    public List<int> Spiral(int[][] m)
    {
        var result = new List<int>();
        int top = 0, bottom = m.Length - 1, left = 0, right = m[0].Length - 1;
        while (top <= bottom && left <= right)
        {
            for (int c = left; c <= right; c++) result.Add(m[top][c]);
            for (int r = top + 1; r <= bottom; r++) result.Add(m[r][right]);
            if (top < bottom && left < right)        // avoid repeating a single row or column
            {
                for (int c = right - 1; c >= left; c--) result.Add(m[bottom][c]);
                for (int r = bottom - 1; r > top; r--) result.Add(m[r][left]);
            }
            top++; bottom--; left++; right--;
        }
        return result;
    }
}
@time O(h·w)
@space O(1) besides output
@mistakes
- Duplicates on a single middle row.
@pattern Boundary simulation.
@ex
new Solution().Spiral([[1,2,3],[4,5,6],[7,8,9]]) => [1,2,3,6,9,8,7,4,5]
@t
new Solution().Spiral([[1,2,3]]) => [1,2,3]

@part Search a sorted matrix
Rows and columns are ascending. Does it contain `target`?
@constraints up to 1000×1000.
@hints
- Start at the top-right corner.
@idea
- Larger than target: move left; smaller: move down.
@code
public class Solution
{
    public bool Search(int[][] m, int target)
    {
        int r = 0, c = m[0].Length - 1;
        while (r < m.Length && c >= 0)
        {
            if (m[r][c] == target) return true;
            if (m[r][c] > target) c--;   // whole column below is larger
            else r++;                    // whole row to the left is smaller
        }
        return false;
    }
}
@time O(h + w)
@space O(1)
@mistakes
- Starting at the top-left, where both directions grow.
@pattern Staircase search.
@ex
new Solution().Search([[1,4,7],[2,5,8],[3,6,9]], 6) => true
new Solution().Search([[1,4],[2,5]], 3) => false
