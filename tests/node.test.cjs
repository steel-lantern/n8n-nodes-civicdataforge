const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CivicDataForge } = require('../dist/nodes/CivicDataForge/CivicDataForge.node.js');
const { CivicDataForgeApi } = require('../dist/credentials/CivicDataForgeApi.credentials.js');

function createContext(rows, authHandler, continueOnFail = false, typeVersion = 2) {
	const calls = [];
	return {
		calls,
		getInputData: () => rows.map(() => ({ json: {} })),
		getNodeParameter: (name, i, fallback) => {
			if (!(name in rows[i]) && fallback !== undefined) return fallback;
			if (!(name in rows[i])) throw new Error(`Missing param ${name}`);
			return rows[i][name];
		},
		getNode: () => ({
			name: 'CivicDataForge',
			type: 'n8n-nodes-civicdataforge.civicDataForge',
			typeVersion,
			position: [0, 0],
			parameters: {},
		}),
		continueOnFail: () => continueOnFail,
		helpers: {
			httpRequestWithAuthentication: async (credName, opts) => {
				calls.push({ credName, opts });
				return authHandler(opts);
			},
		},
	};
}

test('node executes authenticated Apify sync run and links pairedItem for multiple rows', async () => {
	const ctx = createContext(
		[{ product: 'buildingPermits', filters: '{"cities":["austin"]}', limit: 2, maxSpendUsd: 1 }],
		async () => [
			{ permit_number: 'P-1001', city: 'austin' },
			{ permit_number: 'P-1002', city: 'austin' },
		],
	);

	const [out] = await CivicDataForge.prototype.execute.call(ctx);
	assert.equal(ctx.calls.length, 1);
	assert.equal(ctx.calls[0].credName, 'civicDataForgeApi');
	assert.equal(ctx.calls[0].opts.method, 'POST');
	assert.ok(ctx.calls[0].opts.url.includes('18hyegDfTBICzushC/run-sync-get-dataset-items'));
	assert.equal(out.length, 2);
	assert.deepEqual(out[0], { json: { permit_number: 'P-1001', city: 'austin' }, pairedItem: { item: 0 } });
	assert.deepEqual(out[1], { json: { permit_number: 'P-1002', city: 'austin' }, pairedItem: { item: 0 } });
});

test('node throws NodeOperationError on validation failure when continueOnFail is false', async () => {
	const ctx = createContext([{ product: 'buildingPermits', filters: 'not json', maxSpendUsd: 1 }], async () => []);
	await assert.rejects(() => CivicDataForge.prototype.execute.call(ctx), /Filters must be a valid JSON object/);
	assert.equal(ctx.calls.length, 0);
});

test('node returns linked error item when continueOnFail is true', async () => {
	const ctx = createContext(
		[{ product: 'sanctionsCheck', filters: '{"names":"Example"}', maxSpendUsd: 1 }],
		async () => {
			throw new Error('Upstream rate limited');
		},
		true,
	);
	const [out] = await CivicDataForge.prototype.execute.call(ctx);
	assert.deepEqual(out, [{ json: { error: 'Upstream rate limited' }, pairedItem: { item: 0 } }]);
});

test('credential uses masked Apify token, Bearer header, and read-only /v2/users/me test', () => {
	const cred = new CivicDataForgeApi();
	assert.equal(cred.name, 'civicDataForgeApi');
	assert.equal(cred.properties[0].name, 'apifyToken');
	assert.equal(cred.properties[0].typeOptions.password, true);
	assert.equal(cred.authenticate.properties.headers.Authorization, '=Bearer {{$credentials.apifyToken}}');
	assert.equal(cred.test.request.baseURL, 'https://api.apify.com');
	assert.equal(cred.test.request.url, '/v2/users/me');
	assert.equal(cred.test.request.method, 'GET');
	assert.equal(cred.test.request.disableFollowRedirect, true);
});

test('a step saved with an older version says what to do and starts nothing', async () => {
	const ctx = createContext([{ operation: 'buildingPermits', product: 'buildingPermits', maxSpendUsd: 1 }], async () => [], false, 1);
	await assert.rejects(() => CivicDataForge.prototype.execute.call(ctx), /add the CivicDataForge node again/);
	assert.equal(ctx.calls.length, 0);
});
