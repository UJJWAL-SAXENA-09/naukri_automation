const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

// Exercise the actual entry point without requiring browser dependencies or profile data.
test('invalid application limits stop the runner before browser setup', () => {
  for (const value of ['0', '-1', '1.5', '', 'five', '9007199254740992']) {
    const result = spawnSync(process.execPath, [path.join(__dirname, 'auto-apply-runner.js'), 'naukri', `--max-applications=${value}`], { encoding: 'utf8', timeout: 5000 });
    assert.equal(result.status, 2, result.stderr);
    assert.match(result.stderr, /--max-applications must be a positive safe integer/);
    assert.doesNotMatch(result.stderr, /Cannot find module/);
  }
});

test('application limits parse independently of browser dependencies', () => {
  const { parseApplicationLimit } = require('./runner-args');
  assert.equal(parseApplicationLimit(['naukri', '--show']), null);
  assert.equal(parseApplicationLimit(['naukri', '--max-applications=5']), 5);
  assert.equal(parseApplicationLimit(['--max-applications=9007199254740991']), Number.MAX_SAFE_INTEGER);
  assert.throws(() => parseApplicationLimit(['--max-applications', '5']), /--max-applications must be a positive safe integer/);
  assert.throws(() => parseApplicationLimit(['--max-applications=5', '--max-applications=6']), /only once/);
});

test('invalid combined-run caps are rejected before starting either site', () => {
  for (const args of [
    ['--max-applications=0'],
    ['--max-applications=-1'],
    ['--max-applications', '5'],
    ['--max-applications=5', '--max-applications=6'],
  ]) {
    const result = spawnSync(process.execPath, [path.join(__dirname, 'auto-apply-all.js'), '--dry-run', ...args], { encoding: 'utf8', timeout: 5000 });
    assert.equal(result.status, 2, result.stderr);
    assert.match(result.stderr, /--max-applications/);
    assert.doesNotMatch(result.stdout, /Running Naukri|=== NAUKRI|=== WELLFOUND/);
    assert.doesNotMatch(result.stderr, /finished with exit code|Cannot find module/);
  }
});
