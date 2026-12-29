using System.Collections;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;

// Same shapes LeetCode gives you.
public class ListNode
{
    public int val;
    public ListNode next;
    public ListNode(int val = 0, ListNode next = null) { this.val = val; this.next = next; }
}

public class TreeNode
{
    public int val;
    public TreeNode left, right;
    public TreeNode(int val = 0, TreeNode left = null, TreeNode right = null) { this.val = val; this.left = left; this.right = right; }
}

namespace Harness
{
    public class Out
    {
        private readonly StringBuilder _sb = new();
        public void Add(string s) { lock (_sb) _sb.Append(s); }
        public Action P(string s) => () => Add(s);
        public Action<int> Num => n => Add(n.ToString());
        public string Text { get { lock (_sb) return _sb.ToString(); } }
    }

    public static class H
    {
        public static int Passed, Failed;
        private static bool _quiet;
        private static readonly JsonSerializerOptions Json = new() { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping };

        public static ListNode Chain(params int[] values)
        {
            ListNode head = null;
            for (int i = values.Length - 1; i >= 0; i--) head = new ListNode(values[i], head);
            return head;
        }

        public static TreeNode Tree(params int?[] v)
        {
            if (v.Length == 0 || v[0] is null) return null;
            var root = new TreeNode(v[0].Value);
            var queue = new Queue<TreeNode>();
            queue.Enqueue(root);
            for (int i = 1; i < v.Length;)
            {
                var node = queue.Dequeue();
                if (i < v.Length && v[i++] is int l) queue.Enqueue(node.left = new TreeNode(l));
                if (i < v.Length && v[i++] is int r) queue.Enqueue(node.right = new TreeNode(r));
            }
            return root;
        }

        /// <summary>Runs an in-place method and returns the mutated argument.</summary>
        public static T After<T>(T value, Action<T> mutate) { mutate(value); return value; }

        public static void Par(params Action[] actions)
        {
            var threads = actions.Select(a => new Thread(() => a()) { IsBackground = true }).ToList();
            threads.ForEach(t => t.Start());
            foreach (var t in threads)
                if (!t.Join(2000)) throw new TimeoutException("deadlock");
        }

        private static object Plain(object o)
        {
            switch (o)
            {
                case null: return null;
                case string s: return s;
                case ListNode n:
                    var list = new List<int>();
                    for (; n != null; n = n.next) list.Add(n.val);
                    return list;
                case TreeNode t:
                    var values = new List<int?>();
                    var q = new Queue<TreeNode>();
                    q.Enqueue(t);
                    while (q.Count > 0)
                    {
                        var x = q.Dequeue();
                        values.Add(x?.val);
                        if (x != null) { q.Enqueue(x.left); q.Enqueue(x.right); }
                    }
                    while (values.Count > 0 && values[^1] is null) values.RemoveAt(values.Count - 1);
                    return values;
                case IDictionary d:
                    var sorted = new SortedDictionary<string, object>(StringComparer.Ordinal);
                    foreach (DictionaryEntry e in d) sorted[e.Key.ToString()] = Plain(e.Value);
                    return sorted;
                case IEnumerable e: return e.Cast<object>().Select(Plain).ToList();
                case System.Runtime.CompilerServices.ITuple t:
                    return Enumerable.Range(0, t.Length).Select(i => Plain(t[i])).ToList();
                default: return o;
            }
        }

        public static void Check(string name, string expected, Func<object> run, int repeat = 1)
        {
            string actual = null;
            try
            {
                for (int i = 0; i < repeat; i++)
                {
                    var task = Task.Factory.StartNew(run, TaskCreationOptions.LongRunning);
                    if (!task.Wait(5000)) { actual = "<timeout>"; break; }
                    actual = JsonSerializer.Serialize(Plain(task.Result), Json);
                    if (actual != expected) break;
                }
            }
            catch (Exception ex) { actual = "<" + ex.GetBaseException().GetType().Name + ": " + ex.GetBaseException().Message + ">"; }

            if (actual == expected) Passed++;
            else
            {
                Failed++;
                if (!_quiet) Console.WriteLine($"FAIL {name}: expected {expected} got {actual}");
            }
        }

        /// <summary>A "buggy" starter must fail at least one test, otherwise the exercise is pointless.</summary>
        public static void ExpectFailure(string name, Action tests)
        {
            int passed = Passed, failed = Failed;
            _quiet = true;
            tests();
            _quiet = false;
            bool caught = Failed > failed;
            Passed = passed;
            Failed = failed;
            if (caught) Passed++;
            else { Failed++; Console.WriteLine($"FAIL {name}: buggy code passes every test"); }
        }
    }

    public static class Program
    {
        public static int Main()
        {
            All.Run();
            Console.WriteLine($"passed {H.Passed}, failed {H.Failed}");
            return H.Failed == 0 ? 0 : 1;
        }
    }
}
