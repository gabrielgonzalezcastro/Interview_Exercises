# Design

### 706 | Design HashMap | design-hashmap | E | P
Implement a map of int keys to int values without using the built-in hash collections.

Signature: `void Put(int key, int value)`, `int Get(int key)` (-1 if absent), `void Remove(int key)`
@constraints 0 <= key, value <= 1,000,000; up to 10,000 calls.
@hints
- An array of buckets plus a rule for collisions.
- Chaining: each bucket holds a small list.
@idea
- Pick a prime number of buckets; the index is key % size.
- Search the bucket list for the key to update, read or delete.
@code
public class MyHashMap
{
    private const int Size = 1009;   // prime spreads keys better
    private readonly List<(int key, int value)>[] _buckets = new List<(int, int)>[Size];

    private List<(int key, int value)> Bucket(int key) => _buckets[key % Size] ??= new();

    public void Put(int key, int value)
    {
        var b = Bucket(key);
        int i = b.FindIndex(e => e.key == key);
        if (i >= 0) b[i] = (key, value);
        else b.Add((key, value));
    }

    public int Get(int key)
    {
        var b = Bucket(key);
        int i = b.FindIndex(e => e.key == key);
        return i >= 0 ? b[i].value : -1;
    }

    public void Remove(int key) => Bucket(key).RemoveAll(e => e.key == key);
}
@time O(1) average, O(n) worst
@space O(buckets + entries)
@mistakes
- A million-element array: works, but dodges the question.
- Not updating an existing key (duplicates in the chain).
@pattern Bucket array with chaining; be ready to discuss load factor and resizing.
@ex
var m = new MyHashMap(); m.Put(1, 5); m.Put(1010, 7); m.Put(1, 6); m.Remove(1010); new[] { m.Get(1), m.Get(1010) } => [6,-1]
@t
new MyHashMap().Get(3) => -1

### 146 | LRU Cache | lru-cache | M | R:4:ap
Build a cache with fixed capacity that evicts the least recently used key. `Get` and `Put` must both be O(1).

Signature: `LRUCache(int capacity)`, `int Get(int key)` (-1 if absent), `void Put(int key, int value)`
@constraints 1 <= capacity <= 3,000; up to 200,000 calls.
@hints
- You need fast lookup and fast reordering.
- Dictionary plus doubly linked list; .NET ships `LinkedList<T>`.
@idea
- The list is ordered from most to least recent.
- The dictionary maps key → list node.
- On access move the node to the front; on overflow remove the last node.
@code
public class LRUCache
{
    private readonly int _capacity;
    private readonly Dictionary<int, LinkedListNode<(int key, int value)>> _map = new();
    private readonly LinkedList<(int key, int value)> _order = new();  // front = most recent

    public LRUCache(int capacity) => _capacity = capacity;

    public int Get(int key)
    {
        if (!_map.TryGetValue(key, out var node)) return -1;
        _order.Remove(node);        // O(1) because we hold the node
        _order.AddFirst(node);
        return node.Value.value;
    }

    public void Put(int key, int value)
    {
        if (_map.TryGetValue(key, out var old)) _order.Remove(old);
        else if (_map.Count == _capacity)
        {
            _map.Remove(_order.Last.Value.key);  // this is why nodes store the key
            _order.RemoveLast();
        }
        _map[key] = _order.AddFirst((key, value));
    }
}
@time O(1) per operation
@space O(capacity)
@mistakes
- Calling `_order.Remove(value)`, which searches the list: O(n).
- Evicting when updating an existing key.
- Forgetting the senior follow-up: thread safety (a lock, since Get also mutates).
@pattern Hash map + doubly linked list.
@ex
var c = new LRUCache(2); c.Put(1,10); c.Put(2,20); c.Get(1); c.Put(3,30); new[] { c.Get(1), c.Get(2), c.Get(3) } => [10,-1,30]
@t
var c = new LRUCache(1); c.Put(1,1); c.Put(1,2); c.Get(1) => 2

### 380 | Insert Delete GetRandom O(1) | insert-delete-getrandom-o1 | M | P
A set with insert, remove and uniformly random pick, all O(1) on average.

Signature: `bool Insert(int val)`, `bool Remove(int val)`, `int GetRandom()`
@constraints GetRandom is called only when the set is not empty; up to 200,000 calls.
@hints
- Random pick needs an array; fast removal needs a map.
- To delete from the middle of a list, move the last element into the hole.
@idea
- Keep a list of values and a dictionary value → index.
- Removing swaps the last element into the removed slot.
@code
public class RandomizedSet
{
    private readonly List<int> _values = new();
    private readonly Dictionary<int, int> _index = new();

    public bool Insert(int val)
    {
        if (!_index.TryAdd(val, _values.Count)) return false;
        _values.Add(val);
        return true;
    }

    public bool Remove(int val)
    {
        if (!_index.TryGetValue(val, out int i)) return false;
        int last = _values[^1];
        _values[i] = last;              // fill the hole with the last element
        _index[last] = i;
        _values.RemoveAt(_values.Count - 1);
        _index.Remove(val);             // after the update, so val == last works
        return true;
    }

    public int GetRandom() => _values[Random.Shared.Next(_values.Count)];
}
@time O(1) average
@space O(n)
@mistakes
- `List.Remove(val)`: O(n).
- Removing from the dictionary before reassigning the last element's index.
@pattern Array + index map with swap-remove.
@ex
var s = new RandomizedSet(); var a = s.Insert(4); var b = s.Insert(4); var c = s.Remove(9); s.Insert(8); s.Remove(4); new object[] { a, b, c, s.GetRandom() } => [true,false,false,8]
@t
var s = new RandomizedSet(); s.Insert(1); s.Remove(1); s.Insert(1) => true

### 362 | Design Hit Counter | design-hit-counter | M | P | premium
Count hits received in the last 5 minutes (300 seconds). Timestamps are in seconds and never decrease.

Signature: `void Hit(int timestamp)`, `int GetHits(int timestamp)`
@constraints 1 <= timestamp; calls arrive in non-decreasing order.
@hints
- Old hits never matter again.
- Many hits can share one timestamp.
@idea
- Queue of (timestamp, count) plus a running total.
- Before answering, drop entries that are 300 seconds old or more.
@code
public class HitCounter
{
    private readonly Queue<(int time, int count)> _window = new();
    private (int time, int count) _current;
    private int _total;

    public void Hit(int timestamp)
    {
        if (_current.time != timestamp)
        {
            if (_current.count > 0) _window.Enqueue(_current);  // seal the previous second
            _current = (timestamp, 0);
        }
        _current.count++;
        _total++;
    }

    public int GetHits(int timestamp)
    {
        while (_window.Count > 0 && timestamp - _window.Peek().time >= 300)
            _total -= _window.Dequeue().count;

        if (_current.count > 0 && timestamp - _current.time >= 300)
        {
            _total -= _current.count;
            _current = default;
        }
        return _total;
    }
}
@time O(1) amortized
@space O(300) distinct seconds in the window
@mistakes
- Off-by-one: at time 301 the hit from second 1 has expired.
- One entry per hit under heavy traffic.
@pattern Sliding time window in a queue (the basis of rate limiters).
@ex
var h = new HitCounter(); h.Hit(1); h.Hit(1); h.Hit(200); var a = h.GetHits(300); var b = h.GetHits(301); new[] { a, b, h.GetHits(500) } => [3,1,0]
@t
new HitCounter().GetHits(1) => 0

### 460 | LFU Cache | lfu-cache | H | P
A cache that evicts the least frequently used key; ties are broken by least recently used. All operations O(1).

Signature: `LFUCache(int capacity)`, `int Get(int key)`, `void Put(int key, int value)`
@constraints 1 <= capacity <= 10,000; up to 200,000 calls.
@hints
- One ordered list per frequency.
- Track the current minimum frequency.
@idea
- key → (value, freq, node) and freq → linked list of keys in recency order.
- Touching a key moves it to the next frequency list.
- A new key always resets the minimum frequency to 1.
@code
public class LFUCache
{
    private readonly int _capacity;
    private int _minFreq;
    private readonly Dictionary<int, (int value, int freq, LinkedListNode<int> node)> _items = new();
    private readonly Dictionary<int, LinkedList<int>> _byFreq = new();

    public LFUCache(int capacity) => _capacity = capacity;

    public int Get(int key)
    {
        if (!_items.TryGetValue(key, out var item)) return -1;
        Touch(key, item.value);
        return item.value;
    }

    public void Put(int key, int value)
    {
        if (_items.ContainsKey(key)) { Touch(key, value); return; }

        if (_items.Count == _capacity)
        {
            var list = _byFreq[_minFreq];
            _items.Remove(list.Last.Value);      // least recent among least frequent
            list.RemoveLast();
        }
        _items[key] = (value, 1, ListFor(1).AddFirst(key));
        _minFreq = 1;
    }

    private void Touch(int key, int value)
    {
        var (_, freq, node) = _items[key];
        var list = _byFreq[freq];
        list.Remove(node);
        if (list.Count == 0 && freq == _minFreq) _minFreq++;
        _items[key] = (value, freq + 1, ListFor(freq + 1).AddFirst(key));
    }

    private LinkedList<int> ListFor(int freq) =>
        _byFreq.TryGetValue(freq, out var list) ? list : _byFreq[freq] = new LinkedList<int>();
}
@time O(1) per operation
@space O(capacity)
@mistakes
- Scanning for the minimum frequency.
- Ignoring the recency tie-break.
@pattern Map of frequency buckets + doubly linked lists.
@ex
var c = new LFUCache(2); c.Put(1,1); c.Put(2,2); c.Get(1); c.Put(3,3); new[] { c.Get(1), c.Get(2), c.Get(3) } => [1,-1,3]
@t
var c = new LFUCache(2); c.Put(1,1); c.Put(2,2); c.Put(3,3); c.Get(1) => -1
