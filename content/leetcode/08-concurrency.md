# Concurrency

### 1114 | Print in Order | print-in-order | E | P | race
Three threads call `First`, `Second` and `Third` in any order. Make their output appear as first, second, third.

Signature: `void First(Action printFirst)` and likewise for Second and Third.
@constraints One thread per method; each method runs once.
@hints
- The second step must wait for a signal from the first.
- SemaphoreSlim starting at 0 is a one-shot signal.
@idea
- Two semaphores, both initially closed.
- First releases the first one; Second waits for it and releases the second; Third waits for that.
@code
public class Foo
{
    private readonly SemaphoreSlim _firstDone = new(0);
    private readonly SemaphoreSlim _secondDone = new(0);

    public void First(Action printFirst)
    {
        printFirst();
        _firstDone.Release();      // signal: step 1 finished
    }

    public void Second(Action printSecond)
    {
        _firstDone.Wait();
        printSecond();
        _secondDone.Release();
    }

    public void Third(Action printThird)
    {
        _secondDone.Wait();
        printThird();
    }
}
@time O(1)
@space O(1)
@mistakes
- Busy-waiting on a non-volatile bool.
- Using `lock`, which gives exclusion but no ordering.
@pattern Signaling with semaphores.
@ex
var f = new Foo(); var o = new Out(); Par(() => f.Third(o.P("third;")), () => f.Second(o.P("second;")), () => f.First(o.P("first;"))); o.Text => "first;second;third;"

### 1115 | Print FooBar Alternately | print-foobar-alternately | M | P | race
One thread calls `Foo` and another `Bar`, each looping n times. The output must be "foobar" repeated n times.

Signature: `void Foo(Action printFoo)`, `void Bar(Action printBar)`
@constraints 1 <= n <= 1000.
@hints
- Each side hands the turn to the other.
- One semaphore per side; only one starts open.
@idea
- `foo` gate starts with 1 permit, `bar` gate with 0.
- Each iteration waits on its own gate and releases the other.
@code
public class FooBar
{
    private readonly int _n;
    private readonly SemaphoreSlim _foo = new(1);  // foo goes first
    private readonly SemaphoreSlim _bar = new(0);

    public FooBar(int n) => _n = n;

    public void Foo(Action printFoo)
    {
        for (int i = 0; i < _n; i++)
        {
            _foo.Wait();
            printFoo();
            _bar.Release();
        }
    }

    public void Bar(Action printBar)
    {
        for (int i = 0; i < _n; i++)
        {
            _bar.Wait();
            printBar();
            _foo.Release();
        }
    }
}
@time O(n)
@space O(1)
@mistakes
- A single semaphore: the same thread can take it twice.
- Using `Thread.Sleep` to order threads.
@pattern Ping-pong turn passing.
@ex
var f = new FooBar(3); var o = new Out(); Par(() => f.Bar(o.P("bar")), () => f.Foo(o.P("foo"))); o.Text => "foobarfoobarfoobar"

### 1116 | Print Zero Even Odd | print-zero-even-odd | M | P | race
Three threads print `0102030405…`: one prints zeros, one even numbers, one odd numbers, up to n.

Signature: `void Zero(Action<int> print)`, `void Even(Action<int> print)`, `void Odd(Action<int> print)`
@constraints 1 <= n <= 1000.
@hints
- The zero thread is the dispatcher.
- It decides whether odd or even goes next.
@idea
- Three semaphores; only zero starts open.
- After printing 0, release odd or even depending on the next number.
- Odd and even release zero.
@code
public class ZeroEvenOdd
{
    private readonly int _n;
    private readonly SemaphoreSlim _zero = new(1), _even = new(0), _odd = new(0);

    public ZeroEvenOdd(int n) => _n = n;

    public void Zero(Action<int> print)
    {
        for (int i = 1; i <= _n; i++)
        {
            _zero.Wait();
            print(0);
            (i % 2 == 1 ? _odd : _even).Release();  // wake the right printer
        }
    }

    public void Even(Action<int> print) => Numbers(2, _even, print);
    public void Odd(Action<int> print) => Numbers(1, _odd, print);

    private void Numbers(int start, SemaphoreSlim gate, Action<int> print)
    {
        for (int i = start; i <= _n; i += 2)
        {
            gate.Wait();
            print(i);
            _zero.Release();
        }
    }
}
@time O(n)
@space O(1)
@mistakes
- Loop bounds that leave a thread waiting forever.
- Shared mutable counter without synchronization.
@pattern Coordinator thread dispatching turns.
@ex
var z = new ZeroEvenOdd(5); var o = new Out(); Par(() => z.Even(o.Num), () => z.Odd(o.Num), () => z.Zero(o.Num)); o.Text => "0102030405"

### 1117 | Building H2O | building-h2o | M | P | race
Hydrogen and oxygen threads arrive in any order. Release them so every group of three printed is two H and one O.

Signature: `void Hydrogen(Action releaseHydrogen)`, `void Oxygen(Action releaseOxygen)`
@constraints There are exactly 2n hydrogen and n oxygen threads.
@hints
- Limit how many of each can enter.
- A Barrier makes three threads leave together.
@idea
- Semaphore with 2 permits for H, 1 for O.
- After printing, all three meet at a Barrier.
- Only then release the permits for the next molecule.
@code
public class H2O
{
    private readonly SemaphoreSlim _h = new(2), _o = new(1);
    private readonly Barrier _molecule = new(3);   // 2 H + 1 O

    public void Hydrogen(Action releaseHydrogen)
    {
        _h.Wait();
        releaseHydrogen();
        _molecule.SignalAndWait();   // nobody starts the next molecule early
        _h.Release();
    }

    public void Oxygen(Action releaseOxygen)
    {
        _o.Wait();
        releaseOxygen();
        _molecule.SignalAndWait();
        _o.Release();
    }
}
@time O(1) per thread
@space O(1)
@mistakes
- Counting with `int` and no lock.
- Releasing permits before the barrier, mixing molecules.
@pattern Semaphores for admission + barrier for grouping.
@ex
var w = new H2O(); var o = new Out(); Par(() => w.Hydrogen(o.P("H")), () => w.Hydrogen(o.P("H")), () => w.Oxygen(o.P("O"))); string.Concat(o.Text.OrderBy(c => c)) => "HHO"
@t
var w = new H2O(); var o = new Out(); Par(() => w.Hydrogen(o.P("H")), () => w.Hydrogen(o.P("H")), () => w.Hydrogen(o.P("H")), () => w.Hydrogen(o.P("H")), () => w.Oxygen(o.P("O")), () => w.Oxygen(o.P("O"))); o.Text.Chunk(3).All(g => g.Count(c => c == 'H') == 2) => true

### 1195 | Fizz Buzz Multithreaded | fizz-buzz-multithreaded | M | P | race
Four threads cooperate to print FizzBuzz from 1 to n: one for "fizz", one for "buzz", one for "fizzbuzz" and one for numbers.

Signature: `void Fizz(Action)`, `void Buzz(Action)`, `void Fizzbuzz(Action)`, `void Number(Action<int>)`
@constraints 1 <= n <= 50.
@hints
- All threads share one "current number".
- Each waits until the current number belongs to it: Monitor.Wait / PulseAll.
@idea
- One lock and one counter.
- Each thread loops: while the number is not mine, wait; print, increment, wake everyone.
- Exit when the counter passes n.
@code
public class FizzBuzz
{
    private readonly int _n;
    private readonly object _gate = new();
    private int _i = 1;

    public FizzBuzz(int n) => _n = n;

    private void Run(Func<int, bool> mine, Action<int> print)
    {
        lock (_gate)
        {
            while (_i <= _n)
            {
                if (!mine(_i)) { Monitor.Wait(_gate); continue; }  // releases the lock
                print(_i++);
                Monitor.PulseAll(_gate);   // others re-check their condition
            }
        }
    }

    public void Fizz(Action printFizz) => Run(i => i % 3 == 0 && i % 5 != 0, _ => printFizz());
    public void Buzz(Action printBuzz) => Run(i => i % 5 == 0 && i % 3 != 0, _ => printBuzz());
    public void Fizzbuzz(Action printFizzBuzz) => Run(i => i % 15 == 0, _ => printFizzBuzz());
    public void Number(Action<int> printNumber) => Run(i => i % 3 != 0 && i % 5 != 0, printNumber);
}
@time O(n) prints (plus spurious wakeups)
@space O(1)
@mistakes
- `Monitor.Pulse` instead of `PulseAll`: the wrong thread may wake and everyone stalls.
- Using `if` instead of a loop around `Wait`.
@pattern Monitor with a condition loop.
@ex
var f = new FizzBuzz(15); var o = new Out(); Par(() => f.Fizz(o.P("fizz,")), () => f.Buzz(o.P("buzz,")), () => f.Fizzbuzz(o.P("fizzbuzz,")), () => f.Number(i => o.Add(i + ","))); o.Text => "1,2,fizz,4,buzz,fizz,7,8,fizz,buzz,11,fizz,13,14,fizzbuzz,"
