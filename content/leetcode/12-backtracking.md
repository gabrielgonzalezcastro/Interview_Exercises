# Backtracking

### 78 | Subsets | subsets | M | P
Return all subsets of the distinct values in `nums`.

Signature: `IList<IList<int>> Subsets(int[] nums)`
@constraints 1 <= nums.Length <= 10; values are unique.
@hints
- Each element is either in or out.
- Extend the current subset only with later elements.
@idea
- Record the current path at every node.
- Try each later element, recurse, then undo.
@code
public class Solution
{
    public IList<IList<int>> Subsets(int[] nums)
    {
        var result = new List<IList<int>>();
        var path = new List<int>();

        void Explore(int start)
        {
            result.Add(path.ToList());        // copy: path keeps changing
            for (int i = start; i < nums.Length; i++)
            {
                path.Add(nums[i]);
                Explore(i + 1);
                path.RemoveAt(path.Count - 1); // undo
            }
        }

        Explore(0);
        return result;
    }
}
@time O(n · 2^n)
@space O(n) besides output
@mistakes
- Adding `path` itself instead of a copy.
@pattern Choose, explore, un-choose.
@ex
new Solution().Subsets([1,2,3]) => [[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]
@t
new Solution().Subsets([0]) => [[],[0]]

### 39 | Combination Sum | combination-sum | M | P
Return all combinations of `candidates` that sum to `target`. Each number may be used any number of times.

Signature: `IList<IList<int>> CombinationSum(int[] candidates, int target)`
@constraints distinct values 2..40; 1 <= target <= 40.
@hints
- Avoid permutations by never going back to earlier candidates.
- Sorting lets you stop early.
@idea
- Recurse with the remaining target and a start index.
- Pass `i` (not i+1) to allow reuse.
@code
public class Solution
{
    public IList<IList<int>> CombinationSum(int[] candidates, int target)
    {
        Array.Sort(candidates);
        var result = new List<IList<int>>();
        var path = new List<int>();

        void Explore(int start, int remaining)
        {
            if (remaining == 0) { result.Add(path.ToList()); return; }

            for (int i = start; i < candidates.Length && candidates[i] <= remaining; i++)
            {
                path.Add(candidates[i]);
                Explore(i, remaining - candidates[i]);   // i again: reuse allowed
                path.RemoveAt(path.Count - 1);
            }
        }

        Explore(0, target);
        return result;
    }
}
@time Exponential: O(n^(target/min))
@space O(target/min) recursion
@mistakes
- Producing [2,3] and [3,2].
- Not pruning when the candidate exceeds the remainder.
@pattern Backtracking with pruning.
@ex
new Solution().CombinationSum([2,3,5], 8) => [[2,2,2,2],[2,3,3],[3,5]]
@t
new Solution().CombinationSum([3], 2) => []

### 46 | Permutations | permutations | M | P
Return every ordering of the distinct values in `nums`.

Signature: `IList<IList<int>> Permute(int[] nums)`
@constraints 1 <= nums.Length <= 6; unique values.
@hints
- Position by position, pick any unused value.
@idea
- Keep a `used` array; recurse until the path is full.
@code
public class Solution
{
    public IList<IList<int>> Permute(int[] nums)
    {
        var result = new List<IList<int>>();
        var path = new List<int>();
        var used = new bool[nums.Length];

        void Explore()
        {
            if (path.Count == nums.Length) { result.Add(path.ToList()); return; }

            for (int i = 0; i < nums.Length; i++)
            {
                if (used[i]) continue;
                used[i] = true; path.Add(nums[i]);
                Explore();
                used[i] = false; path.RemoveAt(path.Count - 1);
            }
        }

        Explore();
        return result;
    }
}
@time O(n · n!)
@space O(n) besides output
@mistakes
- Forgetting to reset `used` after recursion.
@pattern Permutation backtracking.
@ex
new Solution().Permute([1,2,3]) => [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
@t
new Solution().Permute([7]) => [[7]]

### 36 | Valid Sudoku | valid-sudoku | M | R:1:at
Check that the filled cells of a 9×9 board break no rule: no digit repeats in a row, column or 3×3 box. Empty cells are '.'.

Signature: `bool IsValidSudoku(char[][] board)`
@constraints board is 9×9 with digits '1'-'9' or '.'.
@hints
- One pass is enough if you remember what each row, column and box has.
- Box index = (row / 3) * 3 + col / 3.
@idea
- Keep a set of keys for row, column and box occurrences.
- A failed insert means a duplicate.
@code
public class Solution
{
    public bool IsValidSudoku(char[][] board)
    {
        var seen = new HashSet<(char kind, int index, char digit)>();

        for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
        {
            char d = board[r][c];
            if (d == '.') continue;

            // HashSet.Add returns false when the key is already there.
            if (!seen.Add(('r', r, d)) || !seen.Add(('c', c, d)) || !seen.Add(('b', r / 3 * 3 + c / 3, d)))
                return false;
        }
        return true;
    }
}
@time O(81) = O(1)
@space O(1)
@mistakes
- Trying to solve the board; only validity is asked.
- Wrong box index.
@pattern Constraint sets.
@ex
var b = Enumerable.Range(0, 9).Select(_ => ".........".ToCharArray()).ToArray(); b[0][0] = '5'; b[4][4] = '5'; new Solution().IsValidSudoku(b) => true
var b = Enumerable.Range(0, 9).Select(_ => ".........".ToCharArray()).ToArray(); b[0][0] = '5'; b[2][2] = '5'; new Solution().IsValidSudoku(b) => false
@t
var b = Enumerable.Range(0, 9).Select(_ => ".........".ToCharArray()).ToArray(); b[0][3] = '7'; b[8][3] = '7'; new Solution().IsValidSudoku(b) => false

### 37 | Sudoku Solver | sudoku-solver | H | R:1:at
Fill the empty cells ('.') of a solvable 9×9 board in place.

Signature: `void SolveSudoku(char[][] board)`
@constraints the puzzle has exactly one solution.
@hints
- Try a digit, recurse, undo if stuck.
- Keep bitmasks so validity checks are O(1).
- Pick the cell with the fewest options first.
@idea
- Store used digits per row, column and box as bit masks.
- Choose the empty cell with the fewest candidates (MRV).
- Place, recurse, and remove on failure.
@code
public class Solution
{
    public void SolveSudoku(char[][] board)
    {
        var rows = new int[9]; var cols = new int[9]; var boxes = new int[9];

        void Toggle(int r, int c, int bit)
        {
            rows[r] ^= bit; cols[c] ^= bit; boxes[r / 3 * 3 + c / 3] ^= bit;
        }

        for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
            if (board[r][c] != '.') Toggle(r, c, 1 << (board[r][c] - '1'));

        bool Solve()
        {
            int bestR = -1, bestC = 0, bestMask = 0, bestCount = 10;
            for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++)
            {
                if (board[r][c] != '.') continue;
                int free = ~(rows[r] | cols[c] | boxes[r / 3 * 3 + c / 3]) & 0x1FF;
                int count = int.PopCount(free);
                if (count < bestCount) (bestR, bestC, bestMask, bestCount) = (r, c, free, count);
            }
            if (bestR < 0) return true;          // nothing left to fill

            for (int d = 0; d < 9; d++)
            {
                int bit = 1 << d;
                if ((bestMask & bit) == 0) continue;
                board[bestR][bestC] = (char)('1' + d);
                Toggle(bestR, bestC, bit);
                if (Solve()) return true;
                Toggle(bestR, bestC, bit);       // undo
                board[bestR][bestC] = '.';
            }
            return false;
        }

        Solve();
    }
}
@time Exponential worst case; fast in practice with MRV.
@space O(81) recursion
@mistakes
- Not restoring the cell after a failed branch.
- Continuing to search after a solution is found and undoing it.
@pattern Constraint backtracking with a heuristic.
@ex
var b = new[] { "53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79" }.Select(s => s.ToCharArray()).ToArray(); new Solution().SolveSudoku(b); b.Select(r => new string(r)) => ["534678912","672195348","198342567","859761423","426853791","713924856","961537284","287419635","345286179"]

