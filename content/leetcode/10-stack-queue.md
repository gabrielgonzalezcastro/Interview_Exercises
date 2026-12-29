# Stack & Queue

### 20 | Valid Parentheses | valid-parentheses | E | R:2:ls
`s` contains only `()[]{}`. Is every bracket closed by the right type in the right order?

Signature: `bool IsValid(string s)`
@constraints 1 <= s.Length <= 10,000.
@hints
- The last opened must be the first closed.
- Push what you expect to see next.
@idea
- For an opening bracket push its closing partner.
- A closing bracket must match the top.
- The stack must be empty at the end.
@code
public class Solution
{
    public bool IsValid(string s)
    {
        var expected = new Stack<char>();
        foreach (char c in s)
        {
            if (c == '(') expected.Push(')');
            else if (c == '[') expected.Push(']');
            else if (c == '{') expected.Push('}');
            else if (expected.Count == 0 || expected.Pop() != c) return false;
        }
        return expected.Count == 0;   // nothing left open
    }
}
@time O(n)
@space O(n)
@mistakes
- Popping an empty stack.
- Only counting brackets, which accepts "([)]".
@pattern Matching with a stack.
@ex
new Solution().IsValid("{[()()]}") => true
new Solution().IsValid("([)]") => false
@t
new Solution().IsValid("]") => false
new Solution().IsValid("(") => false

### 232 | Implement Queue using Stacks | implement-queue-using-stacks | E | P
Build a FIFO queue using only two stacks.

Signature: `void Push(int x)`, `int Pop()`, `int Peek()`, `bool Empty()`
@constraints Pop and Peek are only called on a non-empty queue.
@hints
- Pouring one stack into another reverses the order.
- Pour only when the output stack is empty.
@idea
- Push onto `in`.
- For reads, if `out` is empty move everything from `in`.
@code
public class MyQueue
{
    private readonly Stack<int> _in = new(), _out = new();

    public void Push(int x) => _in.Push(x);

    public int Peek()
    {
        if (_out.Count == 0)
            while (_in.Count > 0) _out.Push(_in.Pop());  // reverses order once
        return _out.Peek();
    }

    public int Pop()
    {
        Peek();               // ensures _out is filled
        return _out.Pop();
    }

    public bool Empty() => _in.Count == 0 && _out.Count == 0;
}
@time O(1) amortized
@space O(n)
@mistakes
- Moving elements back after each pop.
- Pouring while `out` still has items.
@pattern Two stacks, amortized analysis.
@ex
var q = new MyQueue(); q.Push(1); q.Push(2); var a = q.Pop(); q.Push(3); new[] { a, q.Pop(), q.Peek() } => [1,2,3]
@t
new MyQueue().Empty() => true

### 155 | Min Stack | min-stack | M | P
A stack that also returns its minimum in O(1).

Signature: `void Push(int val)`, `void Pop()`, `int Top()`, `int GetMin()`
@constraints Pop, Top and GetMin are only called on a non-empty stack.
@hints
- The minimum can change back after a pop.
- Store the minimum alongside each element.
@idea
- Push pairs (value, minimum so far).
@code
public class MinStack
{
    private readonly Stack<(int val, int min)> _items = new();

    public void Push(int val) =>
        _items.Push((val, _items.Count == 0 ? val : Math.Min(val, _items.Peek().min)));

    public void Pop() => _items.Pop();
    public int Top() => _items.Peek().val;
    public int GetMin() => _items.Peek().min;
}
@time O(1)
@space O(n)
@mistakes
- Keeping one `min` field that cannot be restored after popping.
@pattern Augmented stack.
@ex
var s = new MinStack(); s.Push(5); s.Push(2); s.Push(8); var a = s.GetMin(); s.Pop(); s.Pop(); new[] { a, s.GetMin(), s.Top() } => [2,5,5]
@t
var s = new MinStack(); s.Push(-1); s.GetMin() => -1

### 394 | Decode String | decode-string | M | P
Expand a pattern where `k[text]` means `text` repeated k times; brackets can nest.

Signature: `string DecodeString(string s)`
@constraints 1 <= s.Length <= 30; input is well formed.
@hints
- Nesting suggests a stack.
- Save what you built and the count when you see `[`.
@idea
- Accumulate digits into a number.
- On `[` push (text so far, count) and start fresh.
- On `]` pop and append the current text count times.
@code
using System.Text;

public class Solution
{
    public string DecodeString(string s)
    {
        var stack = new Stack<(StringBuilder prefix, int times)>();
        var current = new StringBuilder();
        int number = 0;

        foreach (char c in s)
        {
            if (char.IsDigit(c)) number = number * 10 + (c - '0');   // multi-digit
            else if (c == '[')
            {
                stack.Push((current, number));
                current = new StringBuilder();
                number = 0;
            }
            else if (c == ']')
            {
                var (prefix, times) = stack.Pop();
                for (int i = 0; i < times; i++) prefix.Append(current);
                current = prefix;
            }
            else current.Append(c);
        }
        return current.ToString();
    }
}
@time O(output length · depth)
@space O(output length)
@mistakes
- Handling only one-digit counts.
- String concatenation in loops.
@pattern Stack of saved contexts.
@ex
new Solution().DecodeString("2[ab3[c]]d") => "abcccabcccd"
@t
new Solution().DecodeString("10[a]") => "aaaaaaaaaa"

### 739 | Daily Temperatures | daily-temperatures | M | P
For each day, how many days until a warmer temperature? Use 0 if none.

Signature: `int[] DailyTemperatures(int[] temperatures)`
@constraints 1 <= length <= 100,000.
@hints
- Keep the days still waiting for a warmer one.
- Their temperatures are decreasing.
@idea
- Stack of indices.
- A warmer day resolves every cooler index on top.
@code
public class Solution
{
    public int[] DailyTemperatures(int[] temperatures)
    {
        var wait = new int[temperatures.Length];
        var pending = new Stack<int>();   // indices with decreasing temperatures

        for (int i = 0; i < temperatures.Length; i++)
        {
            while (pending.Count > 0 && temperatures[i] > temperatures[pending.Peek()])
            {
                int day = pending.Pop();
                wait[day] = i - day;
            }
            pending.Push(i);
        }
        return wait;
    }
}
@time O(n): each index is pushed and popped once.
@space O(n)
@mistakes
- Saying it is O(n²) because of the nested loop.
- Storing temperatures instead of indices.
@pattern Monotonic stack ("next greater element").
@ex
new Solution().DailyTemperatures([70,68,72,71,75]) => [2,1,2,1,0]
@t
new Solution().DailyTemperatures([50,50]) => [0,0]
