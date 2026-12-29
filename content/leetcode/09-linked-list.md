# Linked List

### 206 | Reverse Linked List | reverse-linked-list | E | R:4:ls
Reverse a singly linked list and return the new head.

Signature: `ListNode ReverseList(ListNode head)`
@constraints 0 to 5,000 nodes; ListNode has val and next.
@hints
- You must remember the next node before you overwrite the pointer.
- Three references: previous, current, next.
@idea
- Walk the list, pointing each node back to the previous one.
@code
public class Solution
{
    public ListNode ReverseList(ListNode head)
    {
        ListNode previous = null;
        while (head != null)
        {
            var next = head.next;   // save before overwriting
            head.next = previous;
            previous = head;
            head = next;
        }
        return previous;
    }
}
@time O(n)
@space O(1)
@mistakes
- Losing the rest of the list by assigning `next` too early.
- Returning `head`, which is null at the end.
@pattern In-place pointer reversal.
@ex
new Solution().ReverseList(Chain(1,2,3,4)) => [4,3,2,1]
@t
new Solution().ReverseList(Chain()) => null

### 21 | Merge Two Sorted Lists | merge-two-sorted-lists | E | R:3:ls
Merge two sorted linked lists into one sorted list, reusing the nodes.

Signature: `ListNode MergeTwoLists(ListNode list1, ListNode list2)`
@constraints each list has 0 to 50 nodes, sorted ascending.
@hints
- A dummy head removes the special case for the first node.
- Attach whatever remains at the end.
@idea
- Repeatedly attach the smaller front node.
- Append the non-empty remainder.
@code
public class Solution
{
    public ListNode MergeTwoLists(ListNode list1, ListNode list2)
    {
        var dummy = new ListNode();
        var tail = dummy;

        while (list1 != null && list2 != null)
        {
            if (list1.val <= list2.val) { tail.next = list1; list1 = list1.next; }
            else { tail.next = list2; list2 = list2.next; }
            tail = tail.next;
        }
        tail.next = list1 ?? list2;   // at most one still has nodes
        return dummy.next;
    }
}
@time O(n + m)
@space O(1)
@mistakes
- Forgetting the remainder.
- Returning `dummy` instead of `dummy.next`.
@pattern Dummy head + merge.
@ex
new Solution().MergeTwoLists(Chain(1,4,6), Chain(2,3,9)) => [1,2,3,4,6,9]
@t
new Solution().MergeTwoLists(Chain(), Chain(0)) => [0]

### 141 | Linked List Cycle | linked-list-cycle | E | P
Does the list contain a cycle? Use O(1) memory.

Signature: `bool HasCycle(ListNode head)`
@constraints 0 to 10,000 nodes.
@hints
- Two runners at different speeds.
- If there is a loop, the fast one laps the slow one.
@idea
- Slow moves 1, fast moves 2.
- Meeting means a cycle; fast reaching null means none.
@code
public class Solution
{
    public bool HasCycle(ListNode head)
    {
        ListNode slow = head, fast = head;
        while (fast?.next != null)
        {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;   // same node, not same value
        }
        return false;
    }
}
@time O(n)
@space O(1)
@mistakes
- Comparing values instead of references.
- Checking equality before the first move.
@pattern Fast and slow pointers (Floyd).
@ex
var a = Chain(1,2,3); a.next.next.next = a.next; new Solution().HasCycle(a) => true
new Solution().HasCycle(Chain(1,2,3)) => false
@t
new Solution().HasCycle(Chain()) => false

### 19 | Remove Nth Node From End of List | remove-nth-node-from-end-of-list | M | P
Remove the n-th node counting from the end, in one pass.

Signature: `ListNode RemoveNthFromEnd(ListNode head, int n)`
@constraints 1 <= n <= length <= 30.
@hints
- Keep two pointers n nodes apart.
- A dummy node handles removing the head.
@idea
- Advance the lead pointer n steps.
- Move both until the lead is at the last node; the trailing one is just before the target.
@code
public class Solution
{
    public ListNode RemoveNthFromEnd(ListNode head, int n)
    {
        var dummy = new ListNode(0, head);
        ListNode lead = dummy, behind = dummy;

        for (int i = 0; i < n; i++) lead = lead.next;   // create the gap
        while (lead.next != null)
        {
            lead = lead.next;
            behind = behind.next;
        }
        behind.next = behind.next.next;                 // unlink the target
        return dummy.next;
    }
}
@time O(n)
@space O(1)
@mistakes
- Crashing when the head is removed (no dummy).
- Gap off by one.
@pattern Two pointers with a fixed gap.
@ex
new Solution().RemoveNthFromEnd(Chain(1,2,3,4,5), 2) => [1,2,3,5]
@t
new Solution().RemoveNthFromEnd(Chain(1), 1) => null

### 23 | Merge k Sorted Lists | merge-k-sorted-lists | H | P
Merge k sorted linked lists into one.

Signature: `ListNode MergeKLists(ListNode[] lists)`
@constraints 0 <= k <= 10,000; up to 10,000 nodes in total.
@hints
- You always need the smallest of k front nodes.
- PriorityQueue holds at most one node per list.
@idea
- Enqueue every list head.
- Dequeue the smallest, attach it, enqueue its successor.
@code
public class Solution
{
    public ListNode MergeKLists(ListNode[] lists)
    {
        var heap = new PriorityQueue<ListNode, int>();
        foreach (var head in lists)
            if (head != null) heap.Enqueue(head, head.val);

        var dummy = new ListNode();
        var tail = dummy;
        while (heap.Count > 0)
        {
            var node = heap.Dequeue();
            tail = tail.next = node;
            if (node.next != null) heap.Enqueue(node.next, node.next.val);
        }
        return dummy.next;
    }
}
@time O(N log k)
@space O(k)
@mistakes
- Merging lists one by one: O(N·k).
- Enqueuing null heads.
@pattern K-way merge with a heap.
@ex
new Solution().MergeKLists([Chain(1,5), Chain(2,6), Chain(0,3)]) => [0,1,2,3,5,6]
@t
new Solution().MergeKLists([]) => null
