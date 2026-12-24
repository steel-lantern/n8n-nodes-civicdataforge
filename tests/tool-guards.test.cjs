const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { CivicDataForge } = require('../dist/nodes/CivicDataForge/CivicDataForge.node.js');
const { PRODUCTS } = require('../dist/nodes/CivicDataForge/core.js');

const ROOT = path.resolve(__dirname, '..');

test('node opts into usableAsTool, new steps use version 2, and every product has its own filter example', () => {
	const { description: d } = new CivicDataForge();
	assert.equal(d.usableAsTool, true);
	assert.equal(d.defaultVersion, 2);
	const values = d.properties.find((p) => p.name === 'product').options.map((o) => o.value);
	assert.deepEqual(values, Object.keys(PRODUCTS));
	const filters = d.properties.filter((p) => p.name === 'filters');
	assert.deepEqual(filters.flatMap((f) => f.displayOptions.show.product), values);
	for (const f of filters) assert.equal(f.default, PRODUCTS[f.displayOptions.show.product[0]].example);
});

test('package.json has zero external runtime dependencies for n8n Cloud verification', () => {
	const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
	assert.equal(pkg.dependencies, undefined);
	assert.deepEqual(pkg.peerDependencies, { 'n8n-workflow': '*' });
	assert.equal(pkg.publishConfig.access, 'public');
	assert.equal(pkg.publishConfig.provenance, true);
});

test('source files contain no eslint-disable inline suppressions', () => {
	const files = [
		path.join(ROOT, 'credentials', 'CivicDataForgeApi.credentials.ts'),
		path.join(ROOT, 'nodes', 'CivicDataForge', 'CivicDataForge.node.ts'),
		path.join(ROOT, 'nodes', 'CivicDataForge', 'core.ts'),
	];
	for (const file of files) {
		const content = fs.readFileSync(file, 'utf8');
		assert.equal(/eslint-disable/.test(content), false, `Found eslint-disable in ${file}`);
	}
});
