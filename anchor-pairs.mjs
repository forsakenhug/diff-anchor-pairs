const lineNumber = n => Number.isSafeInteger(n) && n > 0;
const missing = line => ({ status: 'not-in-hunk', old: null, new: null, line });

/**
 * Resolve a comment anchor in one file from arrays of normalized hunk rows.
 * A changed line has null on its other side; context rows have both numbers.
 */
export function pairAnchor(hunks, { side, line }) {
  if (!['old', 'new'].includes(side) || !lineNumber(line)) {
    throw new TypeError('Choose old or new and a positive line number.');
  }
  const other = side === 'old' ? 'new' : 'old';
  let found;
  for (const rows of hunks) {
    rows.forEach((row, index) => {
      if (!row || !(row.old === null || lineNumber(row.old)) ||
          !(row.new === null || lineNumber(row.new)) || (row.old === null && row.new === null)) {
        throw new TypeError('Invalid hunk row: use two line numbers, or null on the missing side.');
      }
      if (row[side] === line) {
        if (found) throw new Error('Ambiguous anchor: line occurs in more than one hunk row.');
        found = { rows, index };
      }
    });
  }
  if (!found) return missing(line);
  const { rows, index } = found;
  if (rows[index][other] !== null) return { status: 'context', old: rows[index].old, new: rows[index].new };
  const context = row => row.old !== null && row.new !== null;
  let start = index, end = index + 1;
  while (start > 0 && !context(rows[start - 1])) start--;
  while (end < rows.length && !context(rows[end])) end++;
  const run = rows.slice(start, end);
  const old = run.filter(row => row.old !== null).map(row => row.old);
  const updated = run.filter(row => row.new !== null).map(row => row.new);
  if (old.length !== updated.length) {
    return { status: 'unpaired', old: side === 'old' ? line : null, new: side === 'new' ? line : null };
  }
  const ordinal = (side === 'old' ? old : updated).indexOf(line);
  return { status: 'ordinal', old: old[ordinal], new: updated[ordinal] };
}