const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

test('combined-run help does not read config or launch a site', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'combined-help-'));
  try {
    for (const file of ['auto-apply-all.js', 'runner-args.js']) {
      fs.copyFileSync(path.join(__dirname, file), path.join(folder, file));
    }
    // Reading this as a config file fails, so the fixture also detects unwanted setup work.
    fs.mkdirSync(path.join(folder, '.env'));
    for (const flag of ['--help', '-h']) {
      const result = spawnSync(process.execPath, [path.join(folder, 'auto-apply-all.js'), flag], { cwd: folder, encoding: 'utf8', timeout: 5000 });
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stdout, /Usage:/);
      assert.match(result.stdout, /--dry-run/);
      assert.match(result.stdout, /--live/);
      assert.match(result.stdout, /--max-applications/);
      assert.doesNotMatch(result.stdout, /=== NAUKRI|=== WELLFOUND/);
      assert.equal(result.stderr, '');
    }
    assert.deepEqual(fs.readdirSync(folder).sort(), ['.env', 'auto-apply-all.js', 'runner-args.js']);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
});
