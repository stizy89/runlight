# Runlight

Inspect a JSON trace in your browser. Find the slowest step and separate work from the time between attempts.

**Try it** · Download the ZIP from Code, extract it and open `index.html` in a modern desktop browser. Choose **Load sample**. No install, server or API key required.

The synthetic research run finishes in 12 seconds. Select **Fetch citations** to see the failed attempt, the six-second pause and the successful retry. Select **Read field notes** to compare a step running in parallel.

```text
12000 ms elapsed
Fetch citations 8000 ms = 2000 ms work + 6000 ms waiting
```

## Drop in your own trace

Save this as `trace.json`. Drop it on the page or choose **Open JSON**. Use Tab and Enter to inspect steps.

```json
[
  {"step":"Fetch","start":0,"end":900,"status":"failed"},
  {"step":"Fetch","start":6900,"end":8000}
]
```

Use 1–2,000 objects in a file up to 2 MB. Start and end are nonnegative safe integer milliseconds on one clock, with end after start. Status is `ok` (default) or `failed`. Give each step a distinct name of up to 120 characters. Repeat that name only for sequential attempts.

## Timing model

Grouping by name keeps exports small. The entire gap between attempts counts as retry delay, so queue time can look like backoff. Overlapping attempts of the same name are rejected. Distinct steps can overlap. Elapsed time spans the earliest start through the latest end, so adding row durations can overcount. The longest row needn't be on the critical path.

The viewer reads files in memory, renders labels as text and makes no network requests. Convert provider-specific exports to the format above first.

Run the timing tests with Node.js 20 or newer using `node --test test.js`.
