"""Builds js/data/content.js and the C# test project from content/*.md.

The code shown on the page is exactly the code that gets compiled and tested.
Run:  python tools/build.py  &&  dotnet run --project tests
"""
import json
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MA = "https://meetassist.io/interview-questions/"
PAGES = {
    "as": MA + "algorithms/arrays-strings", "bc": MA + "algorithms/basics-complexity",
    "ls": MA + "algorithms/lists-stacks-queues", "hc": MA + "algorithms/hashing-collections",
    "ss": MA + "algorithms/searching-sorting", "tg": MA + "algorithms/trees-graphs-heaps",
    "at": MA + "algorithms/algorithm-techniques", "ap": MA + "algorithms/applied-algorithms",
    "net": MA + "csharp-dotnet",
    "cs": "https://meetassist.io/interview-questions/csharp-dotnet/csharp-language", "async": "https://meetassist.io/interview-questions/csharp-dotnet/async-threading", "web": "https://meetassist.io/interview-questions/csharp-dotnet/aspnet-web",
    "arch": "https://meetassist.io/interview-questions/csharp-dotnet/architecture-production", "mem": "https://meetassist.io/interview-questions/csharp-dotnet#memory-resources", "di": "https://meetassist.io/interview-questions/csharp-dotnet#design-di-testing",
    "linq": "https://meetassist.io/interview-questions/csharp-dotnet#linq-data", "auth": "https://meetassist.io/interview-questions/csharp-dotnet#authentication-security", "fund": "https://meetassist.io/interview-questions/csharp-dotnet#dotnet-fundamentals", "sd": MA + "system-design",
    "furman": "https://github.com/FurmanSK/karat-interview",
    "ace": "https://www.aceround.app/blog/karat-interview-ai-guide/",
    "fast": "https://www.fastprep.io/karat-interview",
    "lc653886": "https://leetcode.com/discuss/post/653886/karat-online-interview/",
}
LISTS = {"hints", "idea", "mistakes"}
RAW = {"code", "buggy", "ex", "t"}


def parse_label(text):
    """'R:9:as' = reported (count 9, page as); 'R::fast,ace' = reported; 'P::ace' = representative."""
    bits = (text.strip() + "::").split(":")
    return {
        "reported": bits[0] == "R",
        "count": int(bits[1]) if bits[1] else None,
        "sources": [PAGES[k] for k in bits[2].split(",") if k],
    }


def parse_file(path):
    topic, items, item, part, key = None, [], None, None, "text"
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("# ") and topic is None:
            topic = line[2:].strip()
        elif line.startswith("### "):
            f = [x.strip() for x in line[4:].split("|")]
            item = {"num": f[0], "title": f[1], "slug": f[2], "difficulty": f[3],
                    "label": parse_label(f[4]), "premium": "premium" in f[5:],
                    "race": "race" in f[5:], "senior": "senior" in f[5:], "topic": topic, "intro": [], "parts": []}
            items.append(item)
            part, key = None, "intro"
        elif line.startswith("@part"):
            part = {"title": line[5:].strip(), "text": []}
            item["parts"].append(part)
            key = "text"
        elif re.match(r"@(detail|topics|answer|constraints|hints|idea|time|space|mistakes|pattern|code|buggy|ex|t)\b", line):
            if part is None:
                part = {"title": "", "text": item["intro"]}
                item["intro"] = []
                item["parts"].append(part)
            name, _, rest = line[1:].partition(" ")
            key = name
            part.setdefault(key, [])
            if rest.strip():
                part[key].append(rest.strip())
        elif item is not None:
            (item["intro"] if part is None else part[key]).append(line)
    for it in items:
        it["intro"] = "\n".join(it["intro"]).strip()
        for p in it["parts"]:
            for k, v in list(p.items()):
                if k == "title":
                    continue
                if k in LISTS:
                    p[k] = [x.lstrip("- ").strip() for x in v if x.strip()]
                elif k in ("ex", "t"):
                    p[k] = [x.strip() for x in v if x.strip()]
                else:
                    p[k] = "\n".join(v).strip("\n")
    return items


def split_case(case):
    left, expected = case.rsplit(" => ", 1)
    setup, sep, expr = left.rpartition("; ")
    return (setup + ";" if sep else ""), expr, expected


def cs_string(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def test_class(ns, p, code, item):
    body = []
    for i, case in enumerate(p.get("ex", []) + p.get("t", [])):
        setup, expr, expected = split_case(case)
        body.append(f"        H.Check({cs_string(ns + ' #' + str(i + 1))}, {cs_string(expected)}, "
                    f"() => {{ {setup} return (object?)({expr}); }}, {200 if item['race'] else 1});")
    return (f"namespace {ns}\n{{\n{code}\n\npublic static class Tests\n{{\n    public static void Run()\n    {{\n"
            + "\n".join(body) + "\n    }\n}\n}\n")


def write_tests(items):
    out = ROOT / "tests" / "Generated"
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    runs = []
    for n, item in enumerate(items):
        for j, p in enumerate(item["parts"]):
            if "code" not in p:
                continue
            ns = f"{item['section']}_{re.sub(r'[^A-Za-z0-9]', '_', item['num'])}_{j + 1}"
            (out / f"{ns}.cs").write_text("using static Harness.H;\nusing Harness;\n" + test_class(ns, p, p["code"], item),
                                          encoding="utf-8")
            runs.append(f"        {ns}.Tests.Run();")
            if p.get("buggy") and not item["race"]:
                bad = ns + "_buggy"
                (out / f"{bad}.cs").write_text("using static Harness.H;\nusing Harness;\n" + test_class(bad, p, p["buggy"], item),
                                               encoding="utf-8")
                runs.append(f"        H.ExpectFailure({cs_string(bad)}, {bad}.Tests.Run);")
    (out / "All.cs").write_text("using Harness;\n\npublic static class All\n{\n    public static void Run()\n    {\n"
                                + "\n".join(runs) + "\n    }\n}\n", encoding="utf-8")


def load_details():
    """content/details/*.md: '### <id>[.part]', free text, then '@topics a; b; c'."""
    found, key = {}, None
    for path in sorted((ROOT / "content" / "details").glob("*.md")):
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.startswith("### "):
                key = line[4:].strip()
                if key in found:
                    sys.exit(f"duplicate detail {key}")
                found[key] = {"text": [], "topics": []}
            elif line.startswith("@topics "):
                found[key]["topics"] = [t.strip() for t in line[8:].split(";") if t.strip()]
            elif key:
                found[key]["text"].append(line)
    return found


def add_details(items, problems):
    details = load_details()
    for it in items:
        for n, p in enumerate(it["parts"]):
            key = it["id"] + (f".{n + 1}" if len(it["parts"]) > 1 else "")
            d = details.pop(key, None)
            if not d and p.get("detail") and p.get("topics"):
                p["topics"] = [t.strip() for t in p["topics"].split(";")]
                continue
            if not d or not d["topics"] or not "".join(d["text"]).strip():
                problems.append(f"{key}: missing detail or topics")
                continue
            p["detail"] = "\n".join(d["text"]).strip()
            p["topics"] = d["topics"]
    problems += [f"detail without exercise: {k}" for k in details]


def main():
    items, problems = [], []
    for section in ("leetcode", "karat", "discussion"):
        for path in sorted((ROOT / "content" / section).glob("*.md")):
            for it in parse_file(path):
                it["section"] = section
                it["id"] = f"{section}-{it['num']}"
                items.append(it)
    for it in items:
        if it["section"] == "discussion":
            continue
        for p in it["parts"]:
            for need in ("hints", "idea", "time", "space", "mistakes", "pattern", "code", "ex", "constraints"):
                if not p.get(need):
                    problems.append(f"{it['id']} {p['title']}: missing {need}")
            for case in p.get("ex", []) + p.get("t", []):
                if " => " not in case:
                    problems.append(f"{it['id']}: bad case {case}")
    add_details(items, problems)
    order = {}
    for i in items:
        order.setdefault((i["section"], i["topic"]), len(order))
    items.sort(key=lambda i: (order[(i["section"], i["topic"])], i["section"] == "discussion" and not i["senior"]))
    ids = [i["id"] for i in items]
    problems += [f"duplicate id {i}" for i in set(ids) if ids.count(i) > 1]
    if problems:
        sys.exit("\n".join(problems))
    write_tests(items)
    data = ROOT / "js" / "data"
    data.mkdir(parents=True, exist_ok=True)
    public = [{k: v for k, v in i.items() if k != "race"} for i in items]
    for i in public:
        i["parts"] = [{k: v for k, v in p.items() if k != "t"} for p in i["parts"]]
    (data / "content.js").write_text("window.CONTENT = " + json.dumps(public, ensure_ascii=False) + ";\n", encoding="utf-8")
    count = {}
    for i in items:
        count.setdefault((i["section"], i["topic"]), []).append(i)
    for (section, topic), group in count.items():
        hard = sum(1 for g in group if g["difficulty"] == "H")
        print(f"{section:11} {topic:28} {len(group):3} problems, {hard} hard")
    print("total items:", len(items), "| parts:", sum(len(i["parts"]) for i in items))


if __name__ == "__main__":
    main()
