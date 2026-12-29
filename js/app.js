(() => {
  const DATA = window.CONTENT;
  const $ = (id) => document.getElementById(id);
  const DIFF = { E: "Easy", M: "Medium", H: "Hard" };

  // localStorage can be unavailable (private mode); the page must still work.
  const store = {
    get(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
  };
  const solved = new Set(store.get("solved", []));
  let section = store.get("section", "leetcode");

  const ABOUT = {
    leetcode: `<p>Types are ordered by how much each category shows up in MeetAssist's
      <a href="https://meetassist.io/interview-questions/algorithms">algorithms bank</a> (1,351 questions from 631 interviews, read in Dec 2026);
      the order inside a group is editorial. <strong>There is no ranking for "senior .NET coding"</strong>: MeetAssist does not cross level with language,
      and only about 16% of its algorithm questions are tagged Senior. The most repeated coding tasks are basic (palindrome check 19 interviews,
      reverse a string 17, Two Sum 9). <em>Reported by candidates</em> = an equivalent task appears on the linked MeetAssist page; it is not proof the exact
      LeetCode problem was asked. Statements are rewritten in our own words.</p>`,
    karat: `<p>Karat describes a <a href="https://karat.com/candidate-experience/">60-minute interview</a>: a short intro, about 10 minutes of discussion and
      about 40 minutes of programming. Each problem here unlocks in three parts; try to finish part 1 in 10 minutes. These are <strong>practice problems,
      not Karat's questions</strong>. <em>Reported by candidates</em> marks a topic with public reports (link on each card; some forum and repository pages
      could only be seen as search excerpts). Prep-company summaries alone count as <em>representative</em>, and so does most part 3 material.</p>`,
    discussion: `<p>100 .NET questions selected from the 420 in MeetAssist's <a href="https://meetassist.io/interview-questions/csharp-dotnet">C#/.NET bank</a>
      (130 interviews), favoring those tagged Senior, plus 5 from its <a href="https://meetassist.io/interview-questions/system-design">system design bank</a>.
      Questions are reworded and the answers are ours, not MeetAssist's. Most were asked in only one interview. Answer out loud first, then open the model answer.</p>`,
  };

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const KEYWORDS = new Set(("abstract as async await base bool break byte case catch char class const continue decimal default delegate do double else enum " +
    "event false finally float for foreach get if in init int interface internal is lock long namespace new null object out override params private protected " +
    "public readonly record ref return sealed set short static string struct switch this throw true try typeof uint ulong using var virtual void volatile when " +
    "where while yield").split(" "));
  const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\$?@?"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+')|(\b\d[\d_.]*[LMmfd]?\b)|([A-Za-z_]\w*)|([\s\S])/g;
  function highlight(code) {
    return code.replace(TOKEN, (m, com, str, num, word) => {
      if (com) return `<span class="com">${esc(m)}</span>`;
      if (str) return `<span class="str">${esc(m)}</span>`;
      if (num) return `<span class="num">${m}</span>`;
      if (word) return KEYWORDS.has(m) ? `<span class="kw">${m}</span>` : /^[A-Z]/.test(m) ? `<span class="typ">${m}</span>` : m;
      return esc(m);
    });
  }
  const pre = (code) => `<pre><code>${highlight(code)}</code></pre>`;

  const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // Small markdown subset: paragraphs, "- " lists and ``` fences.
  function md(text) {
    return (text || "").split("```").map((chunk, i) => {
      if (i % 2) return pre(chunk.replace(/^\w*\n/, "").replace(/\n$/, ""));
      return chunk.trim().split(/\n{2,}/).filter(Boolean).map((block) => {
        const lines = block.split("\n");
        const first = lines.findIndex((l) => l.startsWith("- "));
        if (first < 0) return `<p>${inline(lines.join(" "))}</p>`;
        const lead = first ? `<p>${inline(lines.slice(0, first).join(" "))}</p>` : "";
        return lead + `<ul>${lines.slice(first).map((l) => `<li>${inline(l.replace(/^- /, ""))}</li>`).join("")}</ul>`;
      }).join("");
    }).join("");
  }

  const reveal = (title, html) => `<details class="reveal"><summary>${title}</summary>${html}</details>`;
  const list = (items, tag = "ul") => `<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${tag}>`;

  const depth = (p) =>
    `<h4>In more detail</h4>${md(p.detail)}<h4>Topics you need to know</h4>
     <p class="topics">${p.topics.map((t) => `<span class="tag">${inline(t)}</span>`).join(" ")}</p>`;

  function partHtml(p, i, many) {
    const examples = p.ex ? `<h4>Examples</h4>${pre(p.ex.map((c) => {
      const at = c.lastIndexOf(" => ");
      return `${c.slice(0, at)}\n  // -> ${c.slice(at + 4)}`;
    }).join("\n"))}` : "";
    return (many ? `<h3>Part ${i + 1}: ${inline(p.title)}</h3>` : "") + md(p.text) + examples +
      (p.constraints ? `<h4>Constraints</h4>${md(p.constraints)}` : "") +
      (p.buggy ? `<h4>Starter code (has bugs)</h4>${pre(p.buggy)}` : "") +
      (p.hints || []).map((h, n) => reveal(`Hint ${n + 1}`, `<p>${inline(h)}</p>`)).join("") +
      reveal(p.code ? "Answer and explanation" : "Model answer",
        p.code
          ? `<h4>Step by step</h4>${list(p.idea, "ol")}<h4>C# solution</h4>${pre(p.code)}
             <h4>Complexity</h4><p><strong>Time:</strong> ${inline(p.time)}<br><strong>Space:</strong> ${inline(p.space)}</p>
             <h4>Common mistakes</h4>${list(p.mistakes)}<h4>Solving pattern</h4><p>${inline(p.pattern)}</p>${depth(p)}`
          : md(p.answer || p.idea.join("\n")) + depth(p));
  }

  function labelHtml(item) {
    const { reported, count, sources } = item.label;
    const links = sources.map((u, i) => `<a href="${u}" target="_blank" rel="noopener">source ${i + 1}</a>`).join(" · ");
    const n = count ? ` Seen in ${count} interview${count > 1 ? "s" : ""}.` : "";
    return `<p class="muted">${reported ? "Reported by candidates." : "Representative practice problem."}${n} ${links}</p>`;
  }

  function cardHtml(item) {
    const num = item.section === "leetcode" ? `${item.num}. ` : "";
    const lc = item.section === "leetcode"
      ? `<p><a href="https://leetcode.com/problems/${item.slug}/" target="_blank" rel="noopener">Original on LeetCode ↗</a>${item.premium ? " (premium)" : ""}</p>` : "";
    return `<details class="card" data-id="${item.id}">
      <summary><span class="title">${num}${esc(item.title)}</span>
        <span class="tag">${esc(item.topic)}</span>
        ${item.difficulty !== "-" ? `<span class="tag ${item.difficulty}">${DIFF[item.difficulty]}</span>` : ""}
        <span class="tag ${item.label.reported ? "R" : ""}">${item.label.reported ? "reported by candidates" : "representative"}</span>
        ${item.senior ? `<span class="tag">senior</span>` : ""}
        <label class="solved"><input type="checkbox" ${solved.has(item.id) ? "checked" : ""}> solved</label>
      </summary><div class="body"></div></details>`;
  }

  // Bodies are built on first open so the initial render stays fast.
  function fill(card, item) {
    const body = card.querySelector(".body");
    if (body.childElementCount) return;
    const lc = item.section === "leetcode"
      ? `<p><a href="https://leetcode.com/problems/${item.slug}/" target="_blank" rel="noopener">Original on LeetCode ↗</a>${item.premium ? " (premium)" : ""}</p>` : "";
    const many = item.parts.length > 1;
    const parts = item.parts.map((p, i) => partHtml(p, i, many));
    // Later parts stay closed, like in the interview.
    const joined = parts.map((h, i) => (i ? reveal(`Unlock part ${i + 1}`, h) : h)).join("");
    body.innerHTML = labelHtml(item) + lc + md(item.intro) + joined;
  }

  const haystack = new Map(DATA.map((i) => [i.id,
    `${i.num} ${i.title} ${i.topic} ${i.intro} ${i.parts.map((p) => `${p.title} ${p.text || ""} ${(p.topics || []).join(" ")}`).join(" ")}`.toLowerCase()]));

  function render() {
    const q = $("search").value.trim().toLowerCase();
    const topic = $("topic").value, diff = $("difficulty").value, label = $("label").value, status = $("status").value;
    const all = DATA.filter((i) => i.section === section);
    const shown = all.filter((i) =>
      (!q || haystack.get(i.id).includes(q)) && (!topic || i.topic === topic) && (!diff || i.difficulty === diff) &&
      (!label || (label === "R") === i.label.reported) && (!status || (status === "done") === solved.has(i.id)));
    let last = "", html = "";
    for (const item of shown) {
      if (item.topic !== last) html += `<h2>${esc((last = item.topic))}</h2>`;
      html += cardHtml(item);
    }
    $("list").innerHTML = html || "<p>Nothing matches these filters.</p>";
    $("count").textContent = `${shown.length} shown · ${all.filter((i) => solved.has(i.id)).length} of ${all.length} solved`;
  }

  function show(next) {
    section = next;
    store.set("section", section);
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("active", b.dataset.section === section));
    $("about").innerHTML = ABOUT[section];
    const topics = [...new Set(DATA.filter((i) => i.section === section).map((i) => i.topic))];
    $("topic").innerHTML = `<option value="">All types</option>` + topics.map((t) => `<option>${esc(t)}</option>`).join("");
    $("difficulty").hidden = section === "discussion";
    $("difficulty").value = "";
    render();
  }

  $("tabs").addEventListener("click", (e) => e.target.dataset.section && show(e.target.dataset.section));
  ["search", "topic", "difficulty", "label", "status"].forEach((id) => $(id).addEventListener("input", render));
  $("list").addEventListener("toggle", (e) => {
    if (e.target.classList.contains("card") && e.target.open) fill(e.target, DATA.find((i) => i.id === e.target.dataset.id));
  }, true);
  $("list").addEventListener("change", (e) => {
    const card = e.target.closest(".card");
    if (!card || e.target.type !== "checkbox") return;
    solved[e.target.checked ? "add" : "delete"](card.dataset.id);
    store.set("solved", [...solved]);
    const all = DATA.filter((i) => i.section === section);
    $("count").textContent = `${document.querySelectorAll("#list .card").length} shown · ${all.filter((i) => solved.has(i.id)).length} of ${all.length} solved`;
  });

  const setTheme = (t) => { document.documentElement.dataset.theme = t; };
  setTheme(store.get("theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  $("theme").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(t);
    store.set("theme", t);
  });
  show(section);
})();
