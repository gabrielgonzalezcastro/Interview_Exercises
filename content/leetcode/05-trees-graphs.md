# Trees & Graphs

### 104 | Maximum Depth of Binary Tree | maximum-depth-of-binary-tree | E | R:2:tg
Return the number of nodes on the longest path from the root down to a leaf.

Signature: `int MaxDepth(TreeNode root)`
@constraints 0 to 10,000 nodes; TreeNode has val, left, right.
@hints
- How does the depth of a tree relate to the depth of its subtrees?
- The empty tree has depth 0.
@idea
- Base case: null gives 0.
- Otherwise 1 plus the larger of the two subtree depths.
@code
public class Solution
{
    public int MaxDepth(TreeNode root) =>
        root is null ? 0 : 1 + Math.Max(MaxDepth(root.left), MaxDepth(root.right));
}
@time O(n)
@space O(h), h = height (recursion stack)
@mistakes
- Forgetting that a degenerate tree makes h = n; mention an iterative BFS if asked about stack overflow.
- Counting edges instead of nodes.
@pattern Post-order DFS: combine children results.
@ex
new Solution().MaxDepth(Tree(5,3,8,null,null,7,9)) => 3
new Solution().MaxDepth(Tree()) => 0
@t
new Solution().MaxDepth(Tree(1,null,2,null,3)) => 3

### 222 | Count Complete Tree Nodes | count-complete-tree-nodes | E | P
The tree is complete (every level full except possibly the last, filled from the left). Count its nodes in less than O(n).

Signature: `int CountNodes(TreeNode root)`
@constraints 0 to 50,000 nodes; the tree is complete.
@hints
- A perfect tree of height h has 2^h - 1 nodes.
- Compare the leftmost and rightmost heights.
@idea
- Measure height going only left and only right.
- Equal: the subtree is perfect, so use the formula.
- Different: recurse into both children; one of them is always perfect.
@code
public class Solution
{
    public int CountNodes(TreeNode root)
    {
        if (root is null) return 0;

        int left = 0, right = 0;
        for (var n = root; n != null; n = n.left) left++;
        for (var n = root; n != null; n = n.right) right++;

        if (left == right) return (1 << left) - 1;   // perfect subtree
        return 1 + CountNodes(root.left) + CountNodes(root.right);
    }
}
@time O(log² n)
@space O(log n)
@mistakes
- Plain traversal: correct but misses the point of the question.
- Writing `1 << left - 1`, which shifts by `left - 1`.
@pattern Divide and conquer using tree structure.
@ex
new Solution().CountNodes(Tree(1,2,3,4,5)) => 5
new Solution().CountNodes(Tree()) => 0
@t
new Solution().CountNodes(Tree(1,2,3,4,5,6,7)) => 7

### 102 | Binary Tree Level Order Traversal | binary-tree-level-order-traversal | M | R:2:tg
Return the values level by level, left to right.

Signature: `IList<IList<int>> LevelOrder(TreeNode root)`
@constraints 0 to 2,000 nodes.
@hints
- Which structure processes nodes in the order they were discovered?
- Read the queue size before processing a level.
@idea
- Put the root in a queue.
- For each level, dequeue exactly the number of nodes present at its start, enqueuing their children.
@code
public class Solution
{
    public IList<IList<int>> LevelOrder(TreeNode root)
    {
        var result = new List<IList<int>>();
        if (root is null) return result;

        var queue = new Queue<TreeNode>();
        queue.Enqueue(root);
        while (queue.Count > 0)
        {
            int size = queue.Count;              // nodes on this level
            var level = new List<int>(size);
            for (int i = 0; i < size; i++)
            {
                var node = queue.Dequeue();
                level.Add(node.val);
                if (node.left != null) queue.Enqueue(node.left);
                if (node.right != null) queue.Enqueue(node.right);
            }
            result.Add(level);
        }
        return result;
    }
}
@time O(n)
@space O(n)
@mistakes
- Using `queue.Count` directly in the loop condition while enqueuing.
- Not handling the empty tree.
@pattern Breadth-first search by levels.
@ex
new Solution().LevelOrder(Tree(4,2,9,1,null,null,12)) => [[4],[2,9],[1,12]]
@t
new Solution().LevelOrder(Tree()) => []

### 200 | Number of Islands | number-of-islands | M | P
`grid` holds '1' (land) and '0' (water). Count groups of land connected horizontally or vertically.

Signature: `int NumIslands(char[][] grid)`
@constraints 1 <= rows, cols <= 300.
@hints
- Each time you find unvisited land, you found a new island.
- Flood-fill it so you do not count it again.
@idea
- Scan all cells.
- On a '1', count it and sink the whole island with an iterative DFS.
@code
public class Solution
{
    public int NumIslands(char[][] grid)
    {
        int count = 0;
        var stack = new Stack<(int r, int c)>();

        for (int r = 0; r < grid.Length; r++)
        for (int c = 0; c < grid[0].Length; c++)
        {
            if (grid[r][c] != '1') continue;
            count++;
            stack.Push((r, c));

            while (stack.Count > 0)   // explicit stack: no recursion overflow on big islands
            {
                var (y, x) = stack.Pop();
                if (y < 0 || x < 0 || y >= grid.Length || x >= grid[0].Length || grid[y][x] != '1') continue;
                grid[y][x] = '0';     // mark visited
                stack.Push((y + 1, x));
                stack.Push((y - 1, x));
                stack.Push((y, x + 1));
                stack.Push((y, x - 1));
            }
        }
        return count;
    }
}
@time O(rows · cols)
@space O(rows · cols) worst case
@mistakes
- Counting diagonal neighbors.
- Mutating the input without saying so; offer a `visited` array.
@pattern Connected components with flood fill.
@ex
new Solution().NumIslands([['1','1','0'],['0','1','0'],['0','0','1']]) => 2
@t
new Solution().NumIslands([['0']]) => 0

### 207 | Course Schedule | course-schedule | M | P
There are `numCourses` courses. A pair `[a, b]` means b must be taken before a. Can all courses be finished?

Signature: `bool CanFinish(int numCourses, int[][] prerequisites)`
@constraints 1 <= numCourses <= 2,000; up to 5,000 distinct pairs.
@hints
- This is cycle detection in a directed graph.
- Repeatedly take courses with no remaining prerequisites.
@idea
- Build adjacency lists and an in-degree count.
- Queue all courses with in-degree 0 and process them, lowering neighbors.
- If every course gets processed, there is no cycle.
@code
public class Solution
{
    public bool CanFinish(int numCourses, int[][] prerequisites)
    {
        var next = new List<int>[numCourses];
        for (int i = 0; i < numCourses; i++) next[i] = new List<int>();
        var pending = new int[numCourses];   // unmet prerequisites

        foreach (var p in prerequisites)
        {
            next[p[1]].Add(p[0]);
            pending[p[0]]++;
        }

        var ready = new Queue<int>(Enumerable.Range(0, numCourses).Where(i => pending[i] == 0));
        int taken = 0;
        while (ready.Count > 0)
        {
            int course = ready.Dequeue();
            taken++;
            foreach (int follower in next[course])
                if (--pending[follower] == 0) ready.Enqueue(follower);
        }
        return taken == numCourses;          // anything left is in (or behind) a cycle
    }
}
@time O(V + E)
@space O(V + E)
@mistakes
- Reversing the edge direction.
- DFS with a single visited flag, which cannot tell a cycle from a shared dependency.
@pattern Topological sort (Kahn's algorithm).
@ex
new Solution().CanFinish(3, [[1,0],[2,1]]) => true
new Solution().CanFinish(2, [[1,0],[0,1]]) => false
@t
new Solution().CanFinish(4, []) => true

### 124 | Binary Tree Maximum Path Sum | binary-tree-maximum-path-sum | H | P
A path follows parent-child links without repeating a node and need not pass through the root. Return the largest sum of values on any non-empty path.

Signature: `int MaxPathSum(TreeNode root)`
@constraints 1 to 30,000 nodes; -1000 <= val <= 1000.
@hints
- At each node, what is the best path that bends here?
- What can a node offer its parent? Only one of its sides.
@idea
- DFS returns the best downward path from a node.
- Clamp negative child gains to 0.
- Update the global best with `val + left + right`; return `val + max(left, right)`.
@code
public class Solution
{
    public int MaxPathSum(TreeNode root)
    {
        int best = int.MinValue;

        int Gain(TreeNode node)
        {
            if (node is null) return 0;
            int left = Math.Max(0, Gain(node.left));     // skip harmful branches
            int right = Math.Max(0, Gain(node.right));

            best = Math.Max(best, node.val + left + right);  // path that turns at this node
            return node.val + Math.Max(left, right);         // parent can use one side only
        }

        Gain(root);
        return best;
    }
}
@time O(n)
@space O(h)
@mistakes
- Returning both sides to the parent (that is not a path).
- Starting `best` at 0 when all values are negative.
@pattern Post-order DFS with a global answer.
@ex
new Solution().MaxPathSum(Tree(-10,9,20,null,null,15,7)) => 42
new Solution().MaxPathSum(Tree(-3)) => -3
@t
new Solution().MaxPathSum(Tree(2,-1)) => 2
