# Counting

### C1 | Clicks per domain | domains | M | P::ace
An analytics team has click counts per host. A prep guide lists this family; no candidate report was found.

@part Clicks per exact domain
`counts` holds `"<clicks>,<host>"` entries; a host can appear more than once. Return host → total clicks.
@constraints counts fit in int.
@hints
- Split on the comma and accumulate.
@idea
- `GetValueOrDefault` then add.
@code
public class Solution
{
    public Dictionary<string, int> ByHost(string[] counts)
    {
        var total = new Dictionary<string, int>();
        foreach (var line in counts)
        {
            var p = line.Split(',');
            total[p[1]] = total.GetValueOrDefault(p[1]) + int.Parse(p[0]);
        }
        return total;
    }
}
@time O(n)
@space O(hosts)
@mistakes
- `Add` throwing on a repeated host.
@pattern Aggregate into a dictionary.
@ex
new Solution().ByHost(["5,a.com","3,b.org","2,a.com"]) => {"a.com":7,"b.org":3}

@part Include parent domains
A click on `mail.shop.com` also counts for `shop.com` and `com`. Return totals for every domain level.
@constraints at most 10 labels per host.
@hints
- Every suffix after a dot is a domain.
@idea
- Add the count, then cut off the first label and repeat.
@code
public class Solution
{
    public Dictionary<string, int> ByDomain(string[] counts)
    {
        var total = new Dictionary<string, int>();
        foreach (var line in counts)
        {
            var p = line.Split(',');
            int clicks = int.Parse(p[0]);
            for (string d = p[1]; d != null; d = d.Contains('.') ? d[(d.IndexOf('.') + 1)..] : null)
                total[d] = total.GetValueOrDefault(d) + clicks;
        }
        return total;
    }
}
@time O(n · labels)
@space O(domains)
@mistakes
- Splitting on dots and counting each label alone ("shop" is not a domain).
@pattern Suffix expansion.
@ex
new Solution().ByDomain(["4,mail.shop.com","6,shop.com","1,blog.org"]) => {"blog.org":1,"com":10,"mail.shop.com":4,"org":1,"shop.com":10}

@part Ad conversion
`clicks` items are `[ip, adText]`, `buyers` are user ids, `ipOfUser` maps user id to ip (`[user, ip]`). Return `"bought of clicked adText"` for each ad, sorted by ad text.
@constraints one ip per user; a click from an unknown ip is not a purchase.
@hints
- Build the set of buying IPs first.
@idea
- Join buyers → ips, then group clicks by ad and count matches.
@code
public class Solution
{
    public string[] Conversion(string[][] clicks, string[] buyers, string[][] ipOfUser)
    {
        var ipByUser = ipOfUser.ToDictionary(x => x[0], x => x[1]);
        var buyingIps = buyers.Where(ipByUser.ContainsKey).Select(u => ipByUser[u]).ToHashSet();

        return clicks.GroupBy(c => c[1])
                     .OrderBy(g => g.Key, StringComparer.Ordinal)
                     .Select(g => $"{g.Count(c => buyingIps.Contains(c[0]))} of {g.Count()} {g.Key}")
                     .ToArray();
    }
}
@time O(c + b + a log a)
@space O(c + users)
@mistakes
- Searching the buyer list for every click: O(c·b).
@pattern Hash join.
@ex
new Solution().Conversion([["1.1","Shoes"],["2.2","Shoes"],["1.1","Hats"]], ["u1"], [["u1","1.1"],["u2","2.2"]]) => ["1 of 1 Hats","1 of 2 Shoes"]

### C2 | Vote counting | votes | M | P::
An internal poll system.

@part Winner
Return the candidate with most votes, ties broken alphabetically.
@constraints at least one vote.
@hints
- Group and order.
@idea
- Count, then order by count desc and name.
@code
public class Solution
{
    public string Winner(string[] votes) =>
        votes.GroupBy(v => v)
             .OrderByDescending(g => g.Count()).ThenBy(g => g.Key, StringComparer.Ordinal)
             .First().Key;
}
@time O(n + c log c)
@space O(c)
@mistakes
- Counting with `votes.Count(x => x == v)` inside a loop: O(n²).
@pattern Frequency then max.
@ex
new Solution().Winner(["bo","al","bo","al","cy"]) => "al"

@part One vote per voter
Ballots are `[voter, candidate]` in order; only a voter's last ballot counts. Return candidate → votes.
@constraints up to 100,000 ballots.
@hints
- A dictionary keyed by voter overwrites.
@idea
- Store the last choice per voter, then count.
@code
public class Solution
{
    public Dictionary<string, int> Tally(string[][] ballots)
    {
        var last = new Dictionary<string, string>();
        foreach (var b in ballots) last[b[0]] = b[1];      // later ballot replaces earlier
        return last.Values.GroupBy(c => c).ToDictionary(g => g.Key, g => g.Count());
    }
}
@time O(n)
@space O(voters)
@mistakes
- Counting every ballot.
@pattern Deduplicate by key, then count.
@ex
new Solution().Tally([["v1","al"],["v2","bo"],["v1","bo"]]) => {"bo":2}

@part Ranked-choice runoff
Each ballot is a ranked list. Repeatedly eliminate the candidate with fewest first choices (tie: alphabetically last goes) until one has a strict majority. Return the winner.
@constraints every ballot ranks all candidates.
@hints
- Each round, count the first non-eliminated name of every ballot.
@idea
- Loop rounds with an `out` set.
@code
public class Solution
{
    public string Runoff(string[][] ballots)
    {
        var eliminated = new HashSet<string>();
        while (true)
        {
            var count = ballots[0].Where(c => !eliminated.Contains(c)).ToDictionary(c => c, _ => 0);
            foreach (var b in ballots) count[b.First(c => !eliminated.Contains(c))]++;

            var top = count.MaxBy(p => p.Value);
            if (top.Value * 2 > ballots.Length || count.Count == 1) return top.Key;

            eliminated.Add(count.OrderBy(p => p.Value)
                                .ThenByDescending(p => p.Key, StringComparer.Ordinal).First().Key);
        }
    }
}
@time O(c² · b)
@space O(c)
@mistakes
- Forgetting candidates with zero first choices.
@pattern Iterative simulation.
@ex
new Solution().Runoff([["al","bo","cy"],["al","bo","cy"],["bo","al","cy"],["bo","al","cy"],["cy","bo","al"]]) => "bo"

### C3 | Product sales ranking | sales | M | P::
Orders arrive as `[product, quantity, price]` strings.

@part Revenue per product
Return product → revenue (integers).
@constraints quantity and price are non-negative integers.
@hints
- Accumulate quantity × price.
@idea
- One pass with a dictionary.
@code
public class Solution
{
    public Dictionary<string, long> Revenue(string[][] orders)
    {
        var total = new Dictionary<string, long>();
        foreach (var o in orders)
            total[o[0]] = total.GetValueOrDefault(o[0]) + long.Parse(o[1]) * long.Parse(o[2]);
        return total;
    }
}
@time O(n)
@space O(products)
@mistakes
- `int` overflow on money totals.
@pattern Aggregation.
@ex
new Solution().Revenue([["pen","3","2"],["ink","1","9"],["pen","1","2"]]) => {"ink":9,"pen":8}

@part Top k by units
Return the k product names with most units sold, ties alphabetical.
@constraints 1 <= k <= number of products.
@hints
- GroupBy then Sum.
@idea
- Order by total units desc, then name; take k.
@code
public class Solution
{
    public string[] TopUnits(string[][] orders, int k) =>
        orders.GroupBy(o => o[0])
              .Select(g => (name: g.Key, units: g.Sum(o => int.Parse(o[1]))))
              .OrderByDescending(p => p.units).ThenBy(p => p.name, StringComparer.Ordinal)
              .Take(k).Select(p => p.name).ToArray();
}
@time O(n + p log p)
@space O(p)
@mistakes
- Ranking by number of orders instead of units.
@pattern Group, aggregate, take top k.
@ex
new Solution().TopUnits([["pen","3","2"],["ink","5","9"],["cap","3","1"]], 2) => ["ink","cap"]

@part Live leader
Process orders one by one and report the leading product by units after each.
@constraints quantities are positive.
@hints
- Totals only grow, so only the updated product can take the lead.
@idea
- Update one total and compare it with the leader.
@code
public class Solution
{
    public string[] Leaders(string[][] orders)
    {
        var units = new Dictionary<string, int>();
        var leaders = new string[orders.Length];
        string best = null;
        for (int i = 0; i < orders.Length; i++)
        {
            string p = orders[i][0];
            units[p] = units.GetValueOrDefault(p) + int.Parse(orders[i][1]);
            if (best == null || units[p] > units[best] ||
                (units[p] == units[best] && string.CompareOrdinal(p, best) < 0)) best = p;
            leaders[i] = best;
        }
        return leaders;
    }
}
@time O(n)
@space O(products)
@mistakes
- Re-sorting all products after every order.
@pattern Incremental maximum.
@ex
new Solution().Leaders([["pen","2","1"],["ink","3","1"],["pen","1","1"],["pen","1","1"]]) => ["pen","ink","ink","pen"]
