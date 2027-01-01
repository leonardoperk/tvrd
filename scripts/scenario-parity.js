const fs = require('node:fs');
const path = require('node:path');

// PRs contain the synced specs. A draft delta may still describe tomorrow's app.
function scenarios(root) {
  const expected = new Set();
  for (const dir of fs.readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const source = fs.readFileSync(path.join(root, dir.name, 'spec.md'), 'utf8');
    let requirement;
    for (const line of source.split(/\r?\n/)) {
      const heading = line.match(/^###\s+Requirement:\s*(.+)$/);
      if (heading) requirement = heading[1].trim();
      const scenario = line.match(/^####\s+Scenario:\s*(.+)$/);
      if (!scenario) continue;
      const key = JSON.stringify([dir.name + '.spec.js', requirement, scenario[1].trim()]);
      if (!requirement || expected.has(key)) throw new Error('Invalid or duplicate scenario: ' + key);
      expected.add(key);
    }
  }
  if (!expected.size) throw new Error('No scenarios found in ' + root);
  return expected;
}

module.exports = class ScenarioParity {
  onBegin(config, suite) {
    this.suite = suite;
    this.root = config.rootDir;
  }

  async onEnd(result) {
    if (result.status !== 'passed') return;
    // Reporter exceptions alone do not fail a run.
    try {
      const expected = scenarios(path.join(__dirname, '../openspec/specs'));
      const count = expected.size;
      const errors = [];
      for (const test of this.suite.allTests()) {
        const file = path.relative(this.root, test.location.file);
        if (file === 'smoke.spec.js' || file === 'regressions.spec.js') continue;
        const key = JSON.stringify([file, test.parent.title, test.title]);
        if (!expected.delete(key)) errors.push('Extra or duplicate test: ' + key);
        if (test.expectedStatus !== 'passed' || test.outcome() !== 'expected')
          errors.push('Not passed: ' + key);
      }
      for (const key of expected) errors.push('Missing test: ' + key);
      if (errors.length) throw new Error(errors.join('\n'));
      console.log('Scenario parity passed:', count);
    } catch (error) {
      console.error('Scenario parity failed:', error.message);
      return { status: 'failed' };
    }
  }
};
