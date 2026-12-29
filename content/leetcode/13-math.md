# Math

### 9 | Palindrome Number | palindrome-number | E | P
Does the integer read the same backwards? Try not to convert it to a string.

Signature: `bool IsPalindrome(int x)`
@constraints any 32-bit integer.
@hints
- Negative numbers are never palindromes.
- Reverse only half of the digits.
@idea
- Reject negatives and non-zero numbers ending in 0.
- Move digits into `half` until it is at least x.
- Compare, ignoring the middle digit for odd lengths.
@code
public class Solution
{
    public bool IsPalindrome(int x)
    {
        if (x < 0 || (x % 10 == 0 && x != 0)) return false;

        int half = 0;
        while (x > half)
        {
            half = half * 10 + x % 10;
            x /= 10;
        }
        return x == half || x == half / 10;   // half/10 drops the middle digit
    }
}
@time O(digits)
@space O(1)
@mistakes
- Reversing the whole number can overflow.
- Accepting 10 as a palindrome.
@pattern Digit manipulation.
@ex
new Solution().IsPalindrome(12321) => true
new Solution().IsPalindrome(-121) => false
@t
new Solution().IsPalindrome(10) => false
new Solution().IsPalindrome(0) => true

### 204 | Count Primes | count-primes | M | R:2:bc
Count the primes strictly less than n.

Signature: `int CountPrimes(int n)`
@constraints 0 <= n <= 5,000,000.
@hints
- Testing each number separately is too slow.
- Cross out multiples (sieve).
@idea
- Sieve of Eratosthenes.
- Start crossing at p², since smaller multiples were already removed.
@code
public class Solution
{
    public int CountPrimes(int n)
    {
        var composite = new bool[Math.Max(n, 2)];
        int count = 0;

        for (int p = 2; p < n; p++)
        {
            if (composite[p]) continue;
            count++;
            for (long m = (long)p * p; m < n; m += p)  // long avoids overflow
                composite[m] = true;
        }
        return count;
    }
}
@time O(n log log n)
@space O(n)
@mistakes
- Including n itself.
- `p * p` overflowing int.
@pattern Sieve precomputation.
@ex
new Solution().CountPrimes(20) => 8
new Solution().CountPrimes(2) => 0
@t
new Solution().CountPrimes(0) => 0

### 12 | Integer to Roman | integer-to-roman | M | R:1:at
Convert a number to a Roman numeral.

Signature: `string IntToRoman(int num)`
@constraints 1 <= num <= 3999.
@hints
- Include the subtractive pairs in your table.
- Greedily take the largest value that fits.
@idea
- Table of values from 1000 down to 1.
- Append each symbol while the number is at least its value.
@code
public class Solution
{
    private static readonly (int value, string symbol)[] Table =
    {
        (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
        (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")
    };

    public string IntToRoman(int num)
    {
        var roman = new System.Text.StringBuilder();
        foreach (var (value, symbol) in Table)
            for (; num >= value; num -= value)
                roman.Append(symbol);
        return roman.ToString();
    }
}
@time O(1)
@space O(1)
@mistakes
- Handling subtraction with special-case ifs.
@pattern Greedy over a lookup table.
@ex
new Solution().IntToRoman(700) => "DCC"
new Solution().IntToRoman(1994) => "MCMXCIV"
@t
new Solution().IntToRoman(3999) => "MMMCMXCIX"

### 7 | Reverse Integer | reverse-integer | M | P
Reverse the digits of a 32-bit integer, keeping the sign. Return 0 if the result does not fit in 32 bits.

Signature: `int Reverse(int x)`
@constraints any 32-bit integer; assume you cannot use 64-bit types.
@hints
- Check before multiplying by 10.
@idea
- Pop the last digit, push it onto the result.
- If the result is already beyond MaxValue/10 the next push overflows.
@code
public class Solution
{
    public int Reverse(int x)
    {
        int result = 0;
        while (x != 0)
        {
            // In C#, % keeps the sign, so negatives work unchanged.
            if (result > int.MaxValue / 10 || result < int.MinValue / 10) return 0;
            result = result * 10 + x % 10;
            x /= 10;
        }
        return result;
    }
}
@time O(digits)
@space O(1)
@mistakes
- `Math.Abs(int.MinValue)` throws.
- Relying on overflow exceptions that C# does not raise by default (unchecked).
@pattern Digit pop/push with overflow guard.
@ex
new Solution().Reverse(-450) => -54
new Solution().Reverse(1534236469) => 0
@t
new Solution().Reverse(int.MinValue) => 0

### 149 | Max Points on a Line | max-points-on-a-line | H | R:1:at
Given distinct points, return the most that lie on one straight line.

Signature: `int MaxPoints(int[][] points)`
@constraints 1 <= points.Length <= 300; distinct integer coordinates within ±10,000.
@hints
- Fix one point and group the others by slope.
- Avoid doubles: reduce (dy, dx) by their gcd.
@idea
- For each anchor, count normalized directions to later points.
- Normalize the sign so opposite directions match.
@code
public class Solution
{
    public int MaxPoints(int[][] points)
    {
        static int Gcd(int a, int b) => b == 0 ? Math.Abs(a) : Gcd(b, a % b);
        int best = 1;

        for (int i = 0; i < points.Length; i++)
        {
            var slopes = new Dictionary<(int dx, int dy), int>();
            for (int j = i + 1; j < points.Length; j++)
            {
                int dx = points[j][0] - points[i][0], dy = points[j][1] - points[i][1];
                int g = Gcd(dx, dy);
                dx /= g; dy /= g;
                if (dx < 0 || (dx == 0 && dy < 0)) (dx, dy) = (-dx, -dy);  // one direction per line

                slopes[(dx, dy)] = slopes.GetValueOrDefault((dx, dy)) + 1;
                best = Math.Max(best, slopes[(dx, dy)] + 1);   // +1 for the anchor
            }
        }
        return best;
    }
}
@time O(n² log C)
@space O(n)
@mistakes
- Floating-point slopes and vertical lines.
- Forgetting to count the anchor.
@pattern Hashing a canonical direction.
@ex
new Solution().MaxPoints([[0,0],[2,2],[4,4],[1,3]]) => 3
new Solution().MaxPoints([[5,5]]) => 1
@t
new Solution().MaxPoints([[0,0],[0,1],[0,2],[1,1]]) => 3
