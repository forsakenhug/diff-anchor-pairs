# Diff Anchor Pairs

Map a line comment to the corresponding split point in a rendered before/after diff. Unified hunks often list every deleted line in a replacement before any added line; pairing with the closest row in patch order can move a comment to its neighbor.

Use your diff parser to supply **one file** as a list of hunks. Within each hunk, a row has `{ old, new }`: positive one-based line numbers for present sides and `null` for an absent side. Keep context rows, which separate runs.

```js
import { pairAnchor } from './anchor-pairs.mjs';

const hunks = [[
  { old: 14, new: null }, { old: 15, new: null },
  { old: null, new: 20 }, { old: null, new: 21 },
]];
pairAnchor(hunks, { side: 'new', line: 20 });
// { status: 'ordinal', old: 14, new: 20 }
```

An equal-length replacement is paired by order, scoped to its contiguous run within one hunk. This is a positioning rule, not a claim that two lines mean the same thing. Use `status: 'unpaired'` for insertions, deletions and unequal runs, where a counterpart would be a guess. Context rows return both explicit line numbers. Lines outside the supplied hunks have `status: 'not-in-hunk'`. The helper consumes already parsed rows; it does not parse git patches or render Markdown.

Run `node --test anchor-pairs.test.mjs`. The fixtures include adjacent replacement items and unchanged context; they do not run kit-ui.