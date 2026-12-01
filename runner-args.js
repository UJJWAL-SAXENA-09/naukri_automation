/** Parse the optional per-run cap before loading profile or browser modules. */
function parseApplicationLimit(argv) {
  const flags = argv.filter((arg) => arg === '--max-applications' || arg.startsWith('--max-applications='));
  if (flags.length === 0) return null;
  if (flags.length > 1) throw new Error('Supply --max-applications only once.');
  const value = flags[0].slice('--max-applications='.length);
  const limit = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(limit) || limit < 1) {
    throw new Error('--max-applications must be a positive safe integer; use --max-applications=N.');
  }
  return limit;
}

module.exports = { parseApplicationLimit };
