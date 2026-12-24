const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PRODUCTS, buildActorPlan, normalizeDatasetItems } = require('../dist/nodes/CivicDataForge/core.js');

test('every product runs by its permanent id, with a working example, the row limit and the spending limit', () => {
	assert.equal(Object.keys(PRODUCTS).length, 15);
	assert.equal(new Set(Object.values(PRODUCTS).map((p) => p.actorId)).size, 15);
	for (const [key, p] of Object.entries(PRODUCTS)) {
		const plan = buildActorPlan(key, p.example, 7, 0.5);
		assert.equal(plan.url, `https://api.apify.com/v2/acts/${p.actorId}/run-sync-get-dataset-items?timeout=280&maxTotalChargeUsd=0.5`);
		assert.deepEqual(plan.body, { ...JSON.parse(p.example), ...(p.limitField ? { [p.limitField]: 7 } : {}) });
	}
});

test('nothing is sent on bad filters, an unknown product, a bad limit or a missing spending limit', () => {
	const code = (...a) => { try { buildActorPlan(...a); return null; } catch (e) { return e.code; } };
	assert.equal(code('buildingPermits', '{"cities":', 5, 1), 'FILTERS_NOT_JSON');
	assert.equal(code('buildingPermits', '[1]', 5, 1), 'FILTERS_NOT_JSON');
	assert.equal(code('googleAdsTransparency', '{}', 5, 1), 'UNKNOWN_PRODUCT');
	assert.equal(code('constructor', '{}', 5, 1), 'UNKNOWN_PRODUCT');
	for (const bad of [0, -1, 1.5, 'x', undefined]) assert.equal(code('buildingPermits', '{}', bad, 1), 'BAD_LIMIT');
	for (const bad of [-1, 'x']) assert.equal(code('buildingPermits', '{}', 5, bad), 'BAD_SPENDING_LIMIT');
	assert.equal(code('buildingPermits', { cities: ['austin'] }, 5, 1), null);
	for (const none of [0, undefined]) assert.ok(!buildActorPlan('buildingPermits', '{}', 5000, none).url.includes('maxTotalChargeUsd'), 'a big order is never cut short by a limit nobody set');
});

test('rows come back as they are; one object is one row; nothing is no rows', () => {
	assert.deepEqual(normalizeDatasetItems([{ a: 1 }, 2]), [{ a: 1 }, { value: 2 }]);
	assert.deepEqual(normalizeDatasetItems({ a: 1 }), [{ a: 1 }]);
	assert.deepEqual(normalizeDatasetItems(null), []);
});

test('live: every product is public on Apify, and every example field, choice and limit is in its form', async () => {
	for (const [key, p] of Object.entries(PRODUCTS)) {
		const get = async (path) => { const r = await fetch(`https://api.apify.com/v2/acts/${p.actorId}${path}`); assert.equal(r.status, 200, key); return (await r.json()).data; };
		const actor = await get(''), build = await get('/builds/default'), raw = build.inputSchema ?? build.actorDefinition.input;
		assert.equal(actor.isPublic, true, key);
		assert.equal(actor.username, 'civicdataforge', key);
		const fields = (typeof raw === 'string' ? JSON.parse(raw) : raw).properties;
		for (const [f, v] of Object.entries(JSON.parse(p.example))) {
			assert.ok(fields[f], `${key}: ${f}`);
			const allowed = fields[f].enum ?? fields[f].items?.enum;
			if (allowed) for (const x of [v].flat()) assert.ok(allowed.includes(x), `${key}: ${f} = ${x}`);
		}
		if (p.limitField) assert.equal(fields[p.limitField]?.type, 'integer', key);
	}
});
