'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateProject, assertProject, materializeScreen, evaluateCondition, wrapLegacySnapshot } = require('../../v2/contracts/project-contract.cjs');
const report = require('../fixtures/contracts/report-reference.json');
const service = require('../fixtures/contracts/service-request.json');
const copy = value => JSON.parse(JSON.stringify(value));
const state = (project, id) => project.flow.states.find(s => s.id === id);
const node = (project, id) => project.form.nodes.find(n => n.id === id);
const rejects = (project, code) => {
  const result = validateProject(project);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(e => e.code === code), JSON.stringify(result.errors));
  assert.ok(result.errors.every(e => typeof e.path === 'string' && typeof e.message === 'string'));
};

test('two unrelated multi-screen scenarios validate without changing their data', () => {
  for (const fixture of [report, service]) {
    const before = copy(fixture);
    assert.deepEqual(validateProject(fixture), { valid: true, errors: [] });
    assert.equal(assertProject(fixture), fixture);
    assert.deepEqual(fixture, before);
  }
  assert.notDeepEqual(report.form.nodes.map(n => n.component?.name), service.form.nodes.map(n => n.component?.name));
});

test('accumulated report values preserve type and multiple selected accounts', () => {
  const screen = materializeScreen(report, 'accounts-selected');
  assert.equal(screen.values.type, 'list');
  assert.equal(screen.values.period, 'week');
  assert.deepEqual(screen.values.accounts, ['account-A', 'account-B', 'account-C']);
  screen.values.accounts.push('mutated');
  assert.equal(materializeScreen(report, 'accounts-selected').values.accounts.length, 3);
});

test('explicit empty value resets inherited data without losing unaffected values', () => {
  const screen = materializeScreen(service, 'remote-again');
  assert.equal(screen.values.contact, 'Анна');
  assert.equal(screen.values.onsite, false);
  assert.equal(screen.values.address, '');
  assert.equal(screen.visible['address-group'], false);
});

test('errors and notifications inherit when omitted and clear on [] and null', () => {
  const p = copy(service);
  state(p, 'address-error').patch.notification = { message: 'Не отправлено' };
  state(p, 'onsite-filled').baseStateId = 'address-error';
  assert.equal(materializeScreen(p, 'onsite-filled').errors.length, 0);
  assert.equal(materializeScreen(p, 'onsite-filled').notification.message, 'Не отправлено');
  state(p, 'onsite-filled').patch.notification = null;
  assert.equal(materializeScreen(p, 'onsite-filled').notification, null);
  delete state(p, 'onsite-filled').patch.errors;
  assert.equal(materializeScreen(p, 'onsite-filled').errors[0].targetId, 'address-group');
});

test('component properties merge by component and property key', () => {
  const p = copy(service);
  state(p, 'blank').patch.properties = { contact: { Label: 'Новый контакт', Required: true } };
  state(p, 'remote').patch.properties = { contact: { Required: false } };
  assert.deepEqual(materializeScreen(p, 'remote').properties.contact, { Label: 'Новый контакт', Required: false });
});

test('predicates express conditional groups and compound guards without eval', () => {
  const predicate = node(service, 'address-group').visibleWhen;
  assert.equal(evaluateCondition(service, 'remote', predicate), false);
  assert.equal(evaluateCondition(service, 'onsite-empty', predicate), true);
  const guard = service.flow.transitions.find(t => t.id === 'validate-address').guard.condition;
  assert.equal(evaluateCondition(service, 'onsite-empty', guard), true);
  assert.equal(evaluateCondition(service, 'onsite-filled', guard), false);
  assert.equal(evaluateCondition(service, 'remote', { op: 'any', args: [{ op: 'present', nodeId: 'contact' }, { op: 'present', nodeId: 'address' }] }), true);
});

test('presence treats false and zero as values, and empty scalar/array as absent', () => {
  const p = copy(service);
  assert.equal(evaluateCondition(p, 'blank', { op: 'present', nodeId: 'onsite' }), true);
  for (const [value, expected] of [[0, true], [null, false], ['', false], [[], false], [['x'], true]]) {
    state(p, 'blank').patch.values.contact = value;
    assert.equal(evaluateCondition(p, 'blank', { op: 'present', nodeId: 'contact' }), expected);
  }
  assert.equal(evaluateCondition(report, 'accounts-selected', { op: 'eq', nodeId: 'accounts', value: ['account-A', 'account-B', 'account-C'] }), true);
});

const invalidCases = [
  ['future schema', p => { p.schemaVersion = 2; }, 'VERSION'],
  ['empty identifier', p => { p.id = ' '; }, 'ID'],
  ['non-integer revision', p => { p.revision = 1.1; }, 'REVISION'],
  ['unknown field', p => { p.arbitraryBehavior = true; }, 'UNKNOWN_FIELD'],
  ['duplicate namespace id', p => { p.form.nodes.push(copy(p.form.nodes[0])); }, 'DUPLICATE_ID'],
  ['unknown provenance', p => { p.requirements[0].sourceRefs = ['missing']; }, 'REFERENCE'],
  ['missing provenance', p => { p.requirements[0].sourceRefs = []; }, 'PROVENANCE'],
  ['unknown parent', p => { node(p, 'contact').parentId = 'missing'; }, 'REFERENCE'],
  ['leaf parent', p => { node(p, 'contact-group').parentId = 'contact'; }, 'PARENT'],
  ['containment cycle', p => { node(p, 'contact-group').parentId = 'address-group'; node(p, 'address-group').parentId = 'contact-group'; }, 'CONTAINMENT_CYCLE'],
  ['unknown inherited state', p => { state(p, 'remote').baseStateId = 'missing'; }, 'REFERENCE'],
  ['inheritance cycle', p => { state(p, 'blank').baseStateId = 'remote'; }, 'STATE_CYCLE'],
  ['cross-screen inheritance', p => { state(p, 'review-remote').baseStateId = 'remote'; }, 'BASE_SCREEN'],
  ['cross-screen patch', p => { state(p, 'remote').patch.values.summary = 'not this screen'; }, 'TARGET_SCREEN'],
  ['unknown state value target', p => { state(p, 'blank').patch.values.missing = 'x'; }, 'REFERENCE'],
  ['group value target', p => { state(p, 'blank').patch.values['contact-group'] = 'x'; }, 'TARGET_KIND'],
  ['object field value', p => { state(p, 'blank').patch.values.contact = { text: 'unsupported' }; }, 'TYPE'],
  ['unknown variant', p => { state(p, 'address-error').patch.variants.address = 'invented/error'; }, 'UNSUPPORTED_VARIANT'],
  ['unknown property', p => { state(p, 'blank').patch.properties = { contact: { Imaginary: true } }; }, 'UNSUPPORTED_PROPERTY'],
  ['wrong property type', p => { node(p, 'contact').properties.Required = 'yes'; }, 'PROPERTY_TYPE'],
  ['unknown predicate op', p => { node(p, 'address-group').visibleWhen = { op: 'eval', code: 'true' }; }, 'CONDITION_OP'],
  ['unknown predicate target', p => { node(p, 'address-group').visibleWhen.nodeId = 'missing'; }, 'REFERENCE'],
  ['unknown predicate field', p => { node(p, 'address-group').visibleWhen.extra = true; }, 'UNKNOWN_FIELD'],
  ['empty compound predicate', p => { node(p, 'address-group').visibleWhen = { op: 'all', args: [] }; }, 'CONDITION'],
  ['unproven conditional guard', p => { p.flow.transitions[0].guard = { requirementIds: [], condition: { op: 'present', nodeId: 'contact' } }; }, 'GUARD'],
  ['missing transition endpoint', p => { p.flow.transitions[0].to = 'missing'; }, 'REFERENCE'],
  ['unreachable state', p => { p.flow.states.push({ ...copy(p.flow.states[0]), id: 'orphan' }); }, 'UNREACHABLE'],
  ['unknown coverage link', p => { p.coverage[0].nodeIds = ['missing']; }, 'REFERENCE'],
  ['missing required map', p => { delete state(p, 'blank').patch.values; }, 'TYPE'],
  ['invalid baseline', p => { p.baseline = { frameId: '1:2', signature: 'sig', revision: 10 }; }, 'BASELINE']
];
for (const [name, mutate, code] of invalidCases) test(`rejects ${name}`, () => { const p = copy(service); mutate(p); rejects(p, code); });

test('actual library-backed groups may expose variants and properties', () => {
  const p = copy(service);
  p.capabilities.push({ nodeId: 'contact-group', variantKeys: ['island/default'], properties: { Expanded: { type: 'BOOLEAN' } } });
  node(p, 'contact-group').properties = { Expanded: true };
  state(p, 'blank').patch.variants['contact-group'] = 'island/default';
  assert.equal(validateProject(p).valid, true);
});

test('prototype method names are unsupported properties unless explicitly declared', () => {
  const p = copy(service);
  state(p, 'blank').patch.properties = { contact: { toString: true } };
  rejects(p, 'UNSUPPORTED_PROPERTY');
  p.capabilities.find(c => c.nodeId === 'contact').properties.toString = { type: 'BOOLEAN' };
  assert.equal(validateProject(p).valid, true);
  assert.equal(materializeScreen(p, 'blank').properties.contact.toString, true);
  state(p, 'blank').patch.properties.contact.toString = 'wrong type';
  rejects(p, 'PROPERTY_TYPE');
});

test('prototype method names remain usable component ids without inheriting phantom values', () => {
  const p = JSON.parse(JSON.stringify(service).replaceAll('"contact"', '"toString"'));
  delete state(p, 'blank').patch.values.toString;
  assert.equal(validateProject(p).valid, true);
  assert.equal(evaluateCondition(p, 'blank', { op: 'present', nodeId: 'toString' }), false);
  assert.equal(evaluateCondition(p, 'remote', { op: 'present', nodeId: 'toString' }), true);
  assert.equal(evaluateCondition(p, 'remote', { op: 'eq', nodeId: 'toString', value: 'Анна' }), true);
  state(p, 'blank').patch.properties = { toString: { Label: 'Контакт', Required: true } };
  state(p, 'remote').patch.properties = { toString: { Required: false } };
  const properties = materializeScreen(p, 'remote').properties;
  assert.equal(Object.hasOwn(properties, 'toString'), true);
  assert.deepEqual(properties.toString, { Label: 'Контакт', Required: false });
});

test('approval requires current revision, baseline, coverage and no blocking questions', () => {
  const p = copy(service);
  p.baseline = { frameId: '1:2', signature: 'canvas-fingerprint', revision: 1 };
  p.approval = { projectRevision: 1, baselineSignature: 'canvas-fingerprint' };
  assert.equal(validateProject(p).valid, true);
  p.revision = 2; rejects(p, 'STALE_APPROVAL');
  p.approval.projectRevision = 2;
  p.baseline.signature = 'changed'; rejects(p, 'STALE_APPROVAL');
  p.approval.baselineSignature = 'changed';
  p.questions.push({ id: 'unknown', text: 'Условие отправки неизвестно', blocking: true }); rejects(p, 'BLOCKING_QUESTION');
  p.questions[0].blocking = false;
  p.coverage[0].nodeIds = []; rejects(p, 'UNCOVERED_REQUIREMENT');
});

test('flow may return to a previous state; transition cycles are not inheritance cycles', () => {
  assert.equal(validateProject(service).valid, true);
  const p = copy(service);
  p.flow.transitions.push({ id: 'return', from: 'remote', to: 'blank', actor: 'user', event: 'Начать заново', guard: null, requirementIds: [] });
  assert.equal(validateProject(p).valid, true);
});

test('validator safely rejects malformed input, cycles, accessors and prototype keys', () => {
  for (const value of [undefined, null, [], {}, true, Infinity, new Date(), new Map()]) assert.equal(validateProject(value).valid, false);
  const cycle = copy(service); cycle.cycle = cycle; rejects(cycle, 'INVALID_JSON');
  const nan = copy(service); state(nan, 'blank').patch.values.contact = NaN; rejects(nan, 'INVALID_JSON');
  const accessor = copy(service); Object.defineProperty(accessor, 'evil', { enumerable: true, get() { throw new Error('must not execute'); } }); rejects(accessor, 'INVALID_JSON');
  const hidden = copy(service); Object.defineProperty(hidden, 'toJSON', { get() { throw new Error('must not execute'); } }); rejects(hidden, 'INVALID_JSON');
  const sparse = copy(service); sparse.questions = new Array(1); rejects(sparse, 'INVALID_JSON');
  const pollution = JSON.parse('{"__proto__":{"polluted":true}}'); rejects(pollution, 'INVALID_JSON');
  assert.equal({}.polluted, undefined);
});

test('standalone predicate API rejects unsafe JSON and unsupported expressions', () => {
  const cycle = { op: 'not' }; cycle.arg = cycle;
  assert.throws(() => evaluateCondition(service, 'blank', cycle), /safe finite JSON/);
  const getter = {}; Object.defineProperty(getter, 'op', { enumerable: true, get() { throw new Error('getter executed'); } });
  assert.throws(() => evaluateCondition(service, 'blank', getter), /safe finite JSON/);
  assert.throws(() => evaluateCondition(service, 'blank', { op: 'eq', nodeId: 'contact', value: Infinity }), /safe finite JSON/);
  assert.throws(() => evaluateCondition(service, 'blank', { op: 'eval', code: 'true' }), /Unsupported/);
  assert.throws(() => evaluateCondition(service, 'blank', { op: 'present', nodeId: 'summary' }), /another screen/);
  assert.throws(() => materializeScreen(service, 'missing'), /Unknown/);
});

test('legacy wrapper preserves archive data and removes authority of old approval', () => {
  const legacy = { version: 1, ui: { task: 'Задача', transcript: [] }, state: { prepared: { items: [{ uid: 3, id: 8, variantGroup: 0 }], variantGroups: [[{ id: '1:2', key: 'library/component' }]] }, flow: { states: [{ name: 'Old independent state' }] }, flowApproved: true, approvedSource: { signature: 'old-signature' } } };
  const before = copy(legacy);
  const envelope = wrapLegacySnapshot(legacy);
  assert.equal(envelope.status, 'requires-adoption');
  assert.equal(envelope.approval, null);
  assert.equal(envelope.kind, 'legacy-session-archive');
  assert.deepEqual(envelope.legacySnapshot, before);
  assert.equal(envelope.project, undefined);
  assert.deepEqual(legacy, before);
  envelope.legacySnapshot.state.flowApproved = false;
  assert.equal(legacy.state.flowApproved, true);
  assert.equal(validateProject(envelope).valid, false);
});

test('legacy wrapper fails closed on unsupported or corrupted snapshots', () => {
  for (const snapshot of [null, {}, { version: 2, ui: {}, state: {} }, { version: 1, ui: {}, state: null }, { version: 1, ui: [], state: {} }]) assert.throws(() => wrapLegacySnapshot(snapshot));
  const snapshot = { version: 1, ui: {}, state: {} }; snapshot.state.loop = snapshot;
  assert.throws(() => wrapLegacySnapshot(snapshot));
});
