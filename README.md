# Senior .NET Interview Practice

Open `index.html` in a browser. No server or installation is needed.

## Editing exercises

Exercises live in `content/**/*.md`. The C# shown on the page is the C# that gets tested.
After editing:

```powershell
python tools/build.py
```

```powershell
dotnet run --project tests
```

`build.py` regenerates `js/data/content.js` and `tests/Generated/`.
Label codes: `R:count:page` = reported by candidates, `P::page` = representative.

The "In more detail" text and topic lists are in `content/details/`, keyed by exercise id (and part number).

## Sources and attribution

Study material for personal, non-commercial use. Exercise statements and answers are written in our own words; problem names come from LeetCode and the question selection draws on MeetAssist and the public sources linked on each card. Not affiliated with LeetCode, Karat or MeetAssist.
