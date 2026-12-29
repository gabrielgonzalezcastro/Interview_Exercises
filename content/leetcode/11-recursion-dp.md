# Recursion & DP

### 509 | Fibonacci Number | fibonacci-number | E | R:9:bc
Return F(n), where F(0)=0, F(1)=1 and each later term is the sum of the two before it.

Signature: `int Fib(int n)`
@constraints 0 <= n <= 30.
@hints
- The naive recursion repeats work.
- You only need the last two values.
@idea
- Start with (0, 1) and advance n times.
@code
public class Solution
{
    public int Fib(int n)
    {
        int current = 0, next = 1;
        for (int i = 0; i < n; i++)
            (current, next) = (next, current + next);
        return current;
    }
}
@time O(n)
@space O(1)
@mistakes
- Plain recursion without saying it is exponential.
- Off-by-one for n = 0.
@pattern Bottom-up DP with rolling variables.
@ex
new Solution().Fib(7) => 13
new Solution().Fib(0) => 0
@t
new Solution().Fib(30) => 832040

### 70 | Climbing Stairs | climbing-stairs | E | P
You climb 1 or 2 steps at a time. How many distinct ways reach step n?

Signature: `int ClimbStairs(int n)`
@constraints 1 <= n <= 45.
@hints
- How could you have arrived at step n?
- ways(n) = ways(n-1) + ways(n-2).
@idea
- The last move was 1 or 2 steps, so add both previous counts.
@code
public class Solution
{
    public int ClimbStairs(int n)
    {
        int previous = 1, current = 1;   // ways to reach steps 0 and 1
        for (int step = 2; step <= n; step++)
            (previous, current) = (current, previous + current);
        return current;
    }
}
@time O(n)
@space O(1)
@mistakes
- Memoizing with a dictionary when two variables suffice.
- Wrong base cases.
@pattern Linear recurrence.
@ex
new Solution().ClimbStairs(4) => 5
@t
new Solution().ClimbStairs(1) => 1
new Solution().ClimbStairs(45) => 1836311903

### 322 | Coin Change | coin-change | M | R:2:at
Return the fewest coins that sum to `amount` using unlimited coins of the given values, or -1.

Signature: `int CoinChange(int[] coins, int amount)`
@constraints 1 <= coins.Length <= 12; 0 <= amount <= 10,000.
@hints
- Greedy fails: try coins {1,3,4} for 6.
- best[a] = 1 + min(best[a - coin]).
@idea
- Fill an array for amounts 0..amount.
- For each amount try every coin that fits.
- An "infinity" of amount+1 marks unreachable.
@code
public class Solution
{
    public int CoinChange(int[] coins, int amount)
    {
        var best = new int[amount + 1];
        Array.Fill(best, amount + 1);   // safe "infinity": no overflow when adding 1
        best[0] = 0;

        for (int a = 1; a <= amount; a++)
            foreach (int coin in coins)
                if (coin <= a)
                    best[a] = Math.Min(best[a], best[a - coin] + 1);

        return best[amount] > amount ? -1 : best[amount];
    }
}
@time O(amount · coins)
@space O(amount)
@mistakes
- Greedy by largest coin.
- `int.MaxValue + 1` overflow.
@pattern Unbounded knapsack DP.
@ex
new Solution().CoinChange([1,3,4], 6) => 2
new Solution().CoinChange([5], 3) => -1
@t
new Solution().CoinChange([2], 0) => 0

### 516 | Longest Palindromic Subsequence | longest-palindromic-subsequence | M | R:1:at
Return the length of the longest subsequence of `s` (characters may be skipped) that is a palindrome.

Signature: `int LongestPalindromeSubseq(string s)`
@constraints 1 <= s.Length <= 1,000; lowercase letters.
@hints
- Define the answer for a substring i..j.
- Equal ends add 2 to the inner answer.
@idea
- Iterate `i` from the end, `j` from i forward, keeping one row.
- If s[i]==s[j]: inner + 2; else the better of dropping either end.
@code
public class Solution
{
    public int LongestPalindromeSubseq(string s)
    {
        int n = s.Length;
        var row = new int[n];             // row[j] = answer for s[i..j]

        for (int i = n - 1; i >= 0; i--)
        {
            int diagonal = 0;             // answer for s[i+1..j-1]
            row[i] = 1;
            for (int j = i + 1; j < n; j++)
            {
                int below = row[j];       // answer for s[i+1..j]
                row[j] = s[i] == s[j] ? diagonal + 2 : Math.Max(below, row[j - 1]);
                diagonal = below;
            }
        }
        return row[n - 1];
    }
}
@time O(n²)
@space O(n)
@mistakes
- Confusing subsequence with substring.
- Filling the table in an order where inner cells are not ready.
@pattern Interval DP.
@ex
new Solution().LongestPalindromeSubseq("bbbab") => 4
new Solution().LongestPalindromeSubseq("abc") => 1
@t
new Solution().LongestPalindromeSubseq("a") => 1
new Solution().LongestPalindromeSubseq("character") => 5

### 198 | House Robber | house-robber | M | P
Pick values from `nums` with no two adjacent so that the sum is maximal.

Signature: `int Rob(int[] nums)`
@constraints 1 <= nums.Length <= 100; 0 <= nums[i] <= 400.
@hints
- At each house: take it or skip it.
- Keep the best totals for one and two houses back.
@idea
- best(i) = max(best(i-1), best(i-2) + nums[i]).
@code
public class Solution
{
    public int Rob(int[] nums)
    {
        int twoBack = 0, oneBack = 0;
        foreach (int money in nums)
            (twoBack, oneBack) = (oneBack, Math.Max(oneBack, twoBack + money));
        return oneBack;
    }
}
@time O(n)
@space O(1)
@mistakes
- Summing even vs odd positions only.
@pattern Take-or-skip DP.
@ex
new Solution().Rob([2,9,3,1,8]) => 17
@t
new Solution().Rob([5]) => 5
new Solution().Rob([2,1,1,2]) => 4

### 55 | Jump Game | jump-game | M | P
Start at index 0; `nums[i]` is the maximum jump from i. Can you reach the last index?

Signature: `bool CanJump(int[] nums)`
@constraints 1 <= nums.Length <= 10,000.
@hints
- Track the farthest index reachable.
- If you are beyond it, you are stuck.
@idea
- Scan left to right updating `reach = max(reach, i + nums[i])`.
@code
public class Solution
{
    public bool CanJump(int[] nums)
    {
        int reach = 0;
        for (int i = 0; i < nums.Length; i++)
        {
            if (i > reach) return false;          // gap we cannot cross
            reach = Math.Max(reach, i + nums[i]);
        }
        return true;
    }
}
@time O(n)
@space O(1)
@mistakes
- Backtracking over every jump: exponential.
@pattern Greedy reachability.
@ex
new Solution().CanJump([2,0,2,0,3]) => true
new Solution().CanJump([1,0,4]) => false
@t
new Solution().CanJump([0]) => true
