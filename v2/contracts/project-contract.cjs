'use strict';

// D01 contract boundary only. Pixso runtime does not load this module yet.
// All functions are pure; ids are project-local stable identifiers, never catalog positions.
const VERSION = 1;
const unsafe = new Set(['__proto__', 'constructor', 'prototype']);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const scalar = value => value === null || typeof value === 'string' || typeof value === 'boolean' ||
  (typeof value === 'number' && Number.isFinite(value));
const fieldValue = value => scalar(value) || (Array.isArray(value) && value.every(scalar));
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const identifier = value => nonempty(value) && !unsafe.has(value);
const clone = value => JSON.parse(JSON.stringify(value));

function jsonProblem(value, path = '$', active = new Set()) {
  if (scalar(value)) return null;
  if (!Array.isArray(value) && !object(value)) return path;
  if (active.has(value)) return path;
  active.add(value);
  if (Object.getOwnPropertySymbols(value).length) return path;
  const keys = Object.getOwnPropertyNames(value);
  if (Array.isArray(value) && (Object.keys(value).length !== value.length || Object.keys(value).some(key => String(Number(key)) !== key || !Number.isInteger(Number(key)) || Number(key) < 0 || Number(key) >= value.length))) return path;
  for (const key of keys) {
    if (Array.isArray(value) && key === 'length') continue;
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (unsafe.has(key) || !descriptor || !descriptor.enumerable || !('value' in descriptor)) return `${path}.${key}`;
    const bad = jsonProblem(descriptor.value, `${path}.${key}`, active);
    if (bad) return bad;
  }
  active.delete(value);
  return null;
}

/** Validate a project without mutation or exceptions, including malformed JSON-like input. */
function validateProject(project) {
  const errors = [];
  const fail = (code, path, message) => errors.push({ code, path, message });
  try {
    const bad = jsonProblem(project);
    if (bad) return { valid: false, errors: [{ code: 'INVALID_JSON', path: bad, message: 'Expected safe, finite JSON data without cycles or accessors.' }] };
    if (!object(project)) return { valid: false, errors: [{ code: 'TYPE', path: '$', message: 'Expected project object.' }] };
    if (project.schemaVersion !== VERSION) fail('VERSION', '$.schemaVersion', 'Unsupported project schema version.');
    if (!identifier(project.id)) fail('ID', '$.id', 'Expected nonempty project id.');
    if (!Number.isInteger(project.revision) || project.revision < 1) fail('REVISION', '$.revision', 'Expected positive integer revision.');
    if (!['create', 'edit'].includes(project.mode)) fail('ENUM', '$.mode', 'Expected create or edit.');
    const list = (value, path) => {
      if (!Array.isArray(value)) { fail('TYPE', path, 'Expected array.'); return []; }
      return value;
    };
    const enumeration = (value, options, path) => { if (!options.includes(value)) fail('ENUM', path, `Expected one of ${options.join(', ')}.`); };
    const text = (value, path) => { if (!nonempty(value)) fail('TEXT', path, 'Expected nonempty text.'); };
    const keys = (value, allowed, path) => {
      if (object(value)) Object.keys(value).forEach(key => { if (!allowed.includes(key)) fail('UNKNOWN_FIELD', `${path}.${key}`, 'Unknown contract field.'); });
    };
    keys(project, ['schemaVersion', 'id', 'revision', 'mode', 'sources', 'requirements', 'decisions', 'questions', 'form', 'capabilities', 'flow', 'coverage', 'baseline', 'approval'], '$');
    keys(project.form, ['nodes'], '$.form'); keys(project.flow, ['entryStateIds', 'states', 'transitions'], '$.flow');
    const index = (items, path) => {
      const result = new Map();
      items.forEach((item, i) => {
        if (!object(item)) { fail('TYPE', `${path}[${i}]`, 'Expected object.'); return; }
        if (!identifier(item.id)) fail('ID', `${path}[${i}].id`, 'Expected nonempty safe id.');
        else if (result.has(item.id)) fail('DUPLICATE_ID', `${path}[${i}].id`, 'Duplicate id in namespace.');
        else result.set(item.id, item);
      });
      return result;
    };
    const ref = (id, map, path) => {
      if (!identifier(id) || !map.has(id)) { fail('REFERENCE', path, 'Unknown or invalid reference.'); return undefined; }
      return map.get(id);
    };
    const refs = (value, map, path) => list(value, path).forEach((id, i) => ref(id, map, `${path}[${i}]`));
    const records = (value, path, visit) => {
      if (!object(value)) { fail('TYPE', path, 'Expected object map.'); return; }
      Object.entries(value).forEach(([key, item]) => visit(item, key, `${path}.${key}`));
    };
    const sources = index(list(project.sources, '$.sources'), '$.sources');
    const requirements = index(list(project.requirements, '$.requirements'), '$.requirements');
    const decisions = index(list(project.decisions, '$.decisions'), '$.decisions');
    const questions = index(list(project.questions, '$.questions'), '$.questions');
    const nodes = index(list(project.form?.nodes, '$.form.nodes'), '$.form.nodes');
    const states = index(list(project.flow?.states, '$.flow.states'), '$.flow.states');
    const transitions = index(list(project.flow?.transitions, '$.flow.transitions'), '$.flow.transitions');
    sources.forEach((s, id) => {
      keys(s, ['id', 'kind', 'title', 'locator', 'revision'], `sources.${id}`);
      enumeration(s.kind, ['document', 'brief', 'reference', 'canvas'], `sources.${id}.kind`);
      text(s.title, `sources.${id}.title`);
      if (s.locator !== undefined) text(s.locator, `sources.${id}.locator`);
      if (s.revision !== undefined) text(s.revision, `sources.${id}.revision`);
    });
    requirements.forEach((r, id) => {
      keys(r, ['id', 'kind', 'text', 'sourceRefs'], `requirements.${id}`);
      enumeration(r.kind, ['field', 'structure', 'behavior', 'validation', 'outcome'], `requirements.${id}.kind`);
      text(r.text, `requirements.${id}.text`);
      refs(r.sourceRefs, sources, `requirements.${id}.sourceRefs`);
      if (Array.isArray(r.sourceRefs) && !r.sourceRefs.length) fail('PROVENANCE', `requirements.${id}.sourceRefs`, 'Requirement needs source evidence.');
    });
    decisions.forEach((d, id) => {
      keys(d, ['id', 'text', 'status', 'requirementIds'], `decisions.${id}`);
      text(d.text, `decisions.${id}.text`);
      enumeration(d.status, ['accepted', 'rejected'], `decisions.${id}.status`);
      refs(d.requirementIds, requirements, `decisions.${id}.requirementIds`);
    });
    questions.forEach((q, id) => {
      keys(q, ['id', 'text', 'blocking'], `questions.${id}`);
      text(q.text, `questions.${id}.text`);
      if (typeof q.blocking !== 'boolean') fail('TYPE', `questions.${id}.blocking`, 'Expected boolean.');
    });
    const screenOf = id => {
      const seen = new Set();
      let n = nodes.get(id);
      while (n && !seen.has(n.id)) {
        if (n.kind === 'screen') return n.id;
        seen.add(n.id); n = nodes.get(n.parentId);
      }
      return undefined;
    };
    const condition = (c, path, screenId) => {
      if (!object(c)) { fail('CONDITION', path, 'Expected predicate object.'); return; }
      if (['eq', 'present'].includes(c.op)) {
        keys(c, c.op === 'eq' ? ['op', 'nodeId', 'value'] : ['op', 'nodeId'], path);
        const n = ref(c.nodeId, nodes, `${path}.nodeId`);
        if (n && n.kind !== 'component') fail('TARGET_KIND', `${path}.nodeId`, 'Predicate reads component value.');
        if (n && screenOf(c.nodeId) !== screenId) fail('TARGET_SCREEN', `${path}.nodeId`, 'Predicate target belongs to another screen.');
        if (c.op === 'eq' && !fieldValue(c.value)) fail('TYPE', `${path}.value`, 'Expected scalar or scalar array.');
      } else if (['all', 'any'].includes(c.op)) {
        keys(c, ['op', 'args'], path);
        const args = list(c.args, `${path}.args`);
        if (!args.length) fail('CONDITION', `${path}.args`, 'Compound predicate needs arguments.');
        args.forEach((arg, i) => condition(arg, `${path}.args[${i}]`, screenId));
      } else if (c.op === 'not') {
        keys(c, ['op', 'arg'], path); condition(c.arg, `${path}.arg`, screenId);
      } else fail('CONDITION_OP', `${path}.op`, 'Unsupported predicate operation.');
    };
    nodes.forEach((n, id) => {
      const path = `form.nodes.${id}`;
      keys(n, ['id', 'kind', 'parentId', 'component', 'binding', 'copy', 'properties', 'visibleWhen', 'requirementIds'], path);
      enumeration(n.kind, ['screen', 'group', 'component'], `${path}.kind`);
      refs(n.requirementIds, requirements, `${path}.requirementIds`);
      if (n.kind === 'screen') {
        if (n.parentId !== null) fail('PARENT', `${path}.parentId`, 'Screen must have null parent.');
      } else {
        const parent = ref(n.parentId, nodes, `${path}.parentId`);
        if (parent && !['screen', 'group'].includes(parent.kind)) fail('PARENT', `${path}.parentId`, 'Only screen/group may contain nodes.');
      }
      const seen = new Set([id]); let parentId = n.parentId;
      while (nodes.has(parentId)) {
        if (seen.has(parentId)) { fail('CONTAINMENT_CYCLE', path, 'Containment cycle.'); break; }
        seen.add(parentId); parentId = nodes.get(parentId).parentId;
      }
      if ((n.kind === 'component' || n.component !== undefined) && (!object(n.component) || !identifier(n.component.key) || !nonempty(n.component.name))) fail('COMPONENT', `${path}.component`, 'Library component needs stable key and name.');
      if (n.kind === 'screen' && n.component !== undefined) fail('COMPONENT', `${path}.component`, 'Screen is not a library component.');
      if (n.component !== undefined) keys(n.component, ['key', 'name'], `${path}.component`);
      if (n.binding !== undefined && (!object(n.binding) || !identifier(n.binding.nodeId))) fail('BINDING', `${path}.binding`, 'Binding needs real canvas node id.');
      if (n.binding !== undefined) keys(n.binding, ['nodeId'], `${path}.binding`);
      if (n.visibleWhen !== undefined) condition(n.visibleWhen, `${path}.visibleWhen`, screenOf(id));
      if (n.copy !== undefined) records(n.copy, `${path}.copy`, (v, k, p) => { if (!scalar(v)) fail('TYPE', p, 'Expected scalar copy value.'); });
    });
    const capabilities = new Map();
    list(project.capabilities, '$.capabilities').forEach((c, i) => {
      const path = `capabilities[${i}]`;
      if (!object(c)) { fail('TYPE', path, 'Expected capability object.'); return; }
      keys(c, ['nodeId', 'variantKeys', 'properties'], path);
      const n = ref(c.nodeId, nodes, `${path}.nodeId`);
      if (n && !n.component) fail('CAPABILITY', path, 'Capabilities belong to library-backed component or group.');
      if (capabilities.has(c.nodeId)) fail('DUPLICATE_CAPABILITY', path, 'Duplicate component capability record.');
      capabilities.set(c.nodeId, c);
      const variants = list(c.variantKeys, `${path}.variantKeys`);
      variants.forEach((key, j) => { if (!identifier(key)) fail('ID', `${path}.variantKeys[${j}]`, 'Expected stable variant key.'); });
      if (new Set(variants).size !== variants.length) fail('DUPLICATE_VARIANT', `${path}.variantKeys`, 'Duplicate variant key.');
      records(c.properties, `${path}.properties`, (definition, key, p) => {
        if (!object(definition)) fail('TYPE', p, 'Expected property definition.');
        else { keys(definition, ['type'], p); enumeration(definition.type, ['TEXT', 'BOOLEAN'], `${p}.type`); }
      });
    });
    function checkProperties(value, nodeId, path) {
      records(value, path, (v, key, p) => {
        const definitions = capabilities.get(nodeId)?.properties;
        const definition = object(definitions) && Object.hasOwn(definitions, key) ? definitions[key] : undefined;
        if (!definition) fail('UNSUPPORTED_PROPERTY', p, 'Property is not declared by component capability.');
        else if ((definition.type === 'TEXT' && typeof v !== 'string') || (definition.type === 'BOOLEAN' && typeof v !== 'boolean')) fail('PROPERTY_TYPE', p, 'Value does not match capability property type.');
      });
    }
    nodes.forEach((n, id) => { if (n.properties !== undefined) {
      if (!n.component) fail('CAPABILITY', `form.nodes.${id}.properties`, 'Only library-backed nodes have library properties.');
      checkProperties(n.properties, id, `form.nodes.${id}.properties`);
    } });
    states.forEach((s, id) => {
      const path = `flow.states.${id}`;
      keys(s, ['id', 'kind', 'screenId', 'baseStateId', 'patch', 'requirementIds'], path);
      enumeration(s.kind, ['default', 'interaction', 'validation', 'processing', 'success', 'system-error'], `${path}.kind`);
      const screen = ref(s.screenId, nodes, `${path}.screenId`);
      if (screen && screen.kind !== 'screen') fail('SCREEN', `${path}.screenId`, 'State must belong to screen.');
      refs(s.requirementIds, requirements, `${path}.requirementIds`);
      if (s.baseStateId !== null) {
        const base = ref(s.baseStateId, states, `${path}.baseStateId`);
        if (base && base.screenId !== s.screenId) fail('BASE_SCREEN', `${path}.baseStateId`, 'Inherited states must belong to same screen.');
      }
      const seen = new Set([id]); let baseId = s.baseStateId;
      while (states.has(baseId)) {
        if (seen.has(baseId)) { fail('STATE_CYCLE', path, 'State inheritance cycle.'); break; }
        seen.add(baseId); baseId = states.get(baseId).baseStateId;
      }
      if (!object(s.patch)) { fail('TYPE', `${path}.patch`, 'Expected patch object.'); return; }
      keys(s.patch, ['values', 'visible', 'variants', 'properties', 'errors', 'notification'], `${path}.patch`);
      const target = (nodeId, p, componentOnly = true) => {
        const n = ref(nodeId, nodes, p);
        if (n && screenOf(nodeId) !== s.screenId) fail('TARGET_SCREEN', p, 'Target is outside state screen.');
        if (n && componentOnly && n.kind !== 'component') fail('TARGET_KIND', p, 'Expected component target.');
      };
      records(s.patch.values, `${path}.patch.values`, (v, nodeId, p) => { target(nodeId, p); if (!fieldValue(v)) fail('TYPE', p, 'Expected scalar or scalar array field value.'); });
      records(s.patch.visible, `${path}.patch.visible`, (v, nodeId, p) => { target(nodeId, p, false); if (typeof v !== 'boolean') fail('TYPE', p, 'Expected visibility boolean.'); });
      records(s.patch.variants, `${path}.patch.variants`, (v, nodeId, p) => {
        target(nodeId, p, false);
        if (!capabilities.get(nodeId)?.variantKeys?.includes(v)) fail('UNSUPPORTED_VARIANT', p, 'Variant key is not available for component.');
      });
      records(s.patch.properties, `${path}.patch.properties`, (v, nodeId, p) => { target(nodeId, p, false); checkProperties(v, nodeId, p); });
      if (s.patch.errors !== undefined) list(s.patch.errors, `${path}.patch.errors`).forEach((e, i) => {
        const p = `${path}.patch.errors[${i}]`;
        if (!object(e)) { fail('TYPE', p, 'Expected validation message.'); return; }
        keys(e, ['targetId', 'message'], p);
        target(e.targetId, `${p}.targetId`, false); text(e.message, `${p}.message`);
      });
      if (s.patch.notification !== undefined && s.patch.notification !== null) {
        if (!object(s.patch.notification)) fail('TYPE', `${path}.patch.notification`, 'Expected notification object or null.');
        else { keys(s.patch.notification, ['message'], `${path}.patch.notification`); text(s.patch.notification.message, `${path}.patch.notification.message`); }
      }
    });
    transitions.forEach((t, id) => {
      const path = `flow.transitions.${id}`;
      keys(t, ['id', 'from', 'to', 'actor', 'event', 'guard', 'requirementIds'], path);
      ref(t.from, states, `${path}.from`); ref(t.to, states, `${path}.to`);
      enumeration(t.actor, ['user', 'system'], `${path}.actor`); text(t.event, `${path}.event`);
      refs(t.requirementIds, requirements, `${path}.requirementIds`);
      if (t.guard !== null) {
        if (!object(t.guard)) fail('TYPE', `${path}.guard`, 'Expected guard object or null.');
        else {
          keys(t.guard, ['requirementIds', 'condition'], `${path}.guard`);
          refs(t.guard.requirementIds, requirements, `${path}.guard.requirementIds`);
          condition(t.guard.condition, `${path}.guard.condition`, states.get(t.from)?.screenId);
          if (Array.isArray(t.guard.requirementIds) && !t.guard.requirementIds.length) fail('GUARD', `${path}.guard`, 'Conditional transition needs requirement evidence.');
        }
      }
    });
    const entries = list(project.flow?.entryStateIds, '$.flow.entryStateIds');
    entries.forEach((id, i) => ref(id, states, `flow.entryStateIds[${i}]`));
    if (states.size && !entries.length) fail('ENTRY', 'flow.entryStateIds', 'Flow with states needs entry.');
    const reachable = new Set(entries.filter(id => states.has(id))); const queue = [...reachable];
    for (let i = 0; i < queue.length; i++) transitions.forEach(t => {
      if (t.from === queue[i] && states.has(t.to) && !reachable.has(t.to)) { reachable.add(t.to); queue.push(t.to); }
    });
    states.forEach((s, id) => { if (!reachable.has(id)) fail('UNREACHABLE', `flow.states.${id}`, 'State is unreachable from flow entries.'); });
    const coverage = new Map();
    list(project.coverage, '$.coverage').forEach((c, i) => {
      const path = `coverage[${i}]`;
      if (!object(c)) { fail('TYPE', path, 'Expected coverage record.'); return; }
      keys(c, ['requirementId', 'nodeIds', 'stateIds', 'transitionIds'], path);
      ref(c.requirementId, requirements, `${path}.requirementId`);
      if (coverage.has(c.requirementId)) fail('DUPLICATE_COVERAGE', path, 'Duplicate coverage record.');
      coverage.set(c.requirementId, c);
      refs(c.nodeIds, nodes, `${path}.nodeIds`); refs(c.stateIds, states, `${path}.stateIds`); refs(c.transitionIds, transitions, `${path}.transitionIds`);
    });
    if (project.baseline !== null) {
      const b = project.baseline;
      keys(b, ['frameId', 'signature', 'revision'], '$.baseline');
      if (!object(b) || !identifier(b.frameId) || !nonempty(b.signature) || !Number.isInteger(b.revision) || b.revision < 1 || b.revision > project.revision) fail('BASELINE', '$.baseline', 'Expected valid canvas baseline at known project revision.');
    }
    if (project.approval !== null) {
      const a = project.approval;
      keys(a, ['projectRevision', 'baselineSignature'], '$.approval');
      if (!object(a) || a.projectRevision !== project.revision || !object(project.baseline) || a.baselineSignature !== project.baseline.signature) fail('STALE_APPROVAL', '$.approval', 'Approval must match current project revision and baseline signature.');
      if ([...questions.values()].some(q => q.blocking)) fail('BLOCKING_QUESTION', '$.approval', 'Blocking questions prevent approval.');
      if (!states.size || !nodes.size) fail('EMPTY_APPROVAL', '$.approval', 'Cannot approve empty form/flow.');
      requirements.forEach((r, id) => {
        const c = coverage.get(id);
        if (!c || ![c.nodeIds, c.stateIds, c.transitionIds].some(v => Array.isArray(v) && v.length)) fail('UNCOVERED_REQUIREMENT', `coverage.${id}`, 'Approved project needs linked coverage for every requirement.');
      });
    }
  } catch (error) {
    fail('MALFORMED', '$', 'Malformed contract data.');
  }
  return { valid: errors.length === 0, errors };
}

function assertProject(project) {
  const result = validateProject(project);
  if (!result.valid) {
    const error = new Error(result.errors.map(e => `${e.code} ${e.path}: ${e.message}`).join('\n'));
    error.errors = result.errors;
    throw error;
  }
  return project;
}

/** Resolve inheritance only, never infer values from business text or traverse transitions.
 * Maps merge by key (properties merge per component); errors replace if supplied.
 * Omitted errors/notification inherit, []/null explicitly clear them; ''/null values reset.
 */
function materializeScreen(project, stateId) {
  assertProject(project);
  const states = new Map(project.flow.states.map(s => [s.id, s]));
  if (!states.has(stateId)) throw new Error('Unknown screen state: ' + stateId);
  const chain = []; let state = states.get(stateId);
  while (state) { chain.unshift(state); state = states.get(state.baseStateId); }
  const result = { id: stateId, screenId: states.get(stateId).screenId, values: {}, visible: {}, variants: {}, properties: {}, errors: [], notification: null };
  for (const { patch } of chain) {
    for (const key of ['values', 'visible', 'variants']) Object.assign(result[key], clone(patch[key]));
    for (const [nodeId, properties] of Object.entries(patch.properties)) result.properties[nodeId] = { ...(Object.hasOwn(result.properties, nodeId) ? result.properties[nodeId] : {}), ...clone(properties) };
    if (patch.errors !== undefined) result.errors = clone(patch.errors);
    if (patch.notification !== undefined) result.notification = clone(patch.notification);
  }
  return result;
}

/** Archive a v1 history snapshot losslessly; this is not semantic adoption or runtime migration.
 * Legacy approvals remain archive data only. Re-adoption must resolve canvas/library identities.
 */
function wrapLegacySnapshot(snapshot) {
  if (jsonProblem(snapshot) || !object(snapshot) || snapshot.version !== 1 || !object(snapshot.ui) || !object(snapshot.state)) throw new Error('Unsupported or malformed legacy snapshot.');
  return { schemaVersion: VERSION, kind: 'legacy-session-archive', status: 'requires-adoption', approval: null, legacySnapshot: clone(snapshot) };
}

/** Evaluate a validated bounded predicate AST against explicit/inherited values.
 * Presence excludes undefined/null/empty string/empty array; 0 and false are present.
 * Equality is exact JSON scalar/array equality, without coercion or text evaluation.
 */
function evaluateCondition(project, stateId, condition) {
  assertProject(project);
  if (jsonProblem(condition)) throw new Error('Predicate must contain safe finite JSON without cycles or accessors.');
  // Reuse contract predicate validation rather than accepting an unchecked expression.
  const state = project.flow.states.find(s => s.id === stateId);
  if (!state) throw new Error('Unknown screen state: ' + stateId);
  const probe = clone(project);
  probe.flow.transitions.push({ id: uniqueProbeId(project), from: stateId, to: stateId, actor: 'system', event: 'Predicate validation', guard: { requirementIds: project.requirements.length ? [project.requirements[0].id] : [], condition }, requirementIds: [] });
  // A standalone expression is not a new business guard: only inspect predicate errors.
  const result = validateProject(probe);
  const conditionPath = `flow.transitions.${probe.flow.transitions.at(-1).id}.guard.condition`;
  const problems = result.errors.filter(error => error.path.startsWith(conditionPath) || ['INVALID_JSON', 'MALFORMED'].includes(error.code));
  if (problems.length) throw new Error(problems.map(error => error.message).join('\n'));
  const values = materializeScreen(project, stateId).values;
  const evaluate = c => {
    if (c.op === 'eq') return Object.hasOwn(values, c.nodeId) && JSON.stringify(values[c.nodeId]) === JSON.stringify(c.value);
    if (c.op === 'present') { const value = Object.hasOwn(values, c.nodeId) ? values[c.nodeId] : undefined; return value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && value.length === 0); }
    if (c.op === 'not') return !evaluate(c.arg);
    if (c.op === 'all') return c.args.every(evaluate);
    if (c.op === 'any') return c.args.some(evaluate);
    throw new Error('Unsupported predicate operation.');
  };
  return evaluate(condition);
}
function uniqueProbeId(project) {
  const ids = new Set(project.flow.transitions.map(t => t.id));
  let id = 'predicate-probe'; while (ids.has(id)) id += '-'; return id;
}

module.exports = { VERSION, validateProject, assertProject, materializeScreen, evaluateCondition, wrapLegacySnapshot };
