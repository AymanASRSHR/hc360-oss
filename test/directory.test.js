import test from 'node:test';
import assert from 'node:assert/strict';
import { createDirectory, listEmployees, summarizeHeadcount } from '../src/index.js';

const employee = (id, entityId, overrides = {}) => ({
  id, entityId, displayName: 'Sample ' + id, department: 'Operations',
  position: 'Coordinator', status: 'active', ...overrides
});
const directory = createDirectory([
  employee('C', 'south'),
  employee('B', 'north', { department: 'HR', status: 'onboarding' }),
  employee('A', 'north')
]);
const scope = { authorizedEntityIds: ['north'] };

test('scope isolates entities and produces deterministic order', () => {
  assert.deepEqual(listEmployees(directory, scope).map(e => e.id), ['A', 'B']);
});
test('empty scope denies all access', () => {
  assert.deepEqual(listEmployees(directory, { authorizedEntityIds: [] }), []);
});
test('missing scope fails closed', () => {
  assert.throws(() => listEmployees(directory), /authorizedEntityIds/);
});
test('invalid scope is rejected', () => {
  assert.throws(() => listEmployees(directory, { authorizedEntityIds: 'north' }), TypeError);
  assert.throws(() => listEmployees(directory, { authorizedEntityIds: [''] }), TypeError);
});
test('search is case insensitive and does not widen scope', () => {
  assert.deepEqual(listEmployees(directory, { ...scope, search: 'sample a' }).map(e => e.id), ['A']);
  assert.deepEqual(listEmployees(directory, { ...scope, search: 'Sample C' }), []);
});
test('status and department filters are combined', () => {
  assert.deepEqual(listEmployees(directory, { ...scope, status: 'onboarding', department: 'HR' }).map(e => e.id), ['B']);
  assert.deepEqual(listEmployees(directory, { ...scope, status: 'active', department: 'HR' }), []);
});
test('status validation rejects unknown values', () => {
  assert.throws(() => listEmployees(directory, { ...scope, status: 'unknown' }), RangeError);
  assert.throws(() => createDirectory([employee('X', 'north', { status: 'unknown' })]), RangeError);
});
test('invalid records and duplicate IDs are rejected', () => {
  assert.throws(() => createDirectory([null]), TypeError);
  assert.throws(() => createDirectory([employee('X', '')]), TypeError);
  assert.throws(() => createDirectory([employee('X', 'north'), employee('X', 'south')]), RangeError);
});
test('directory strips unapproved fields and snapshots input', () => {
  const raw = employee('X', 'north', { secret: 'not returned' });
  const result = createDirectory([raw]);
  raw.displayName = 'Changed';
  assert.equal(result[0].displayName, 'Sample X');
  assert.equal(Object.hasOwn(result[0], 'secret'), false);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result[0]), true);
  const listed = listEmployees([employee('Y', 'north', { secret: 'not returned' })], scope);
  assert.equal(Object.hasOwn(listed[0], 'secret'), false);
});
test('headcount counts only records in scope', () => {
  assert.deepEqual(summarizeHeadcount(directory, scope), {
    total: 2, byStatus: { active: 1, onboarding: 1, inactive: 0 },
    byDepartment: [{ department: 'HR', count: 1 }, { department: 'Operations', count: 1 }]
  });
});
test('headcount supports arbitrary department names without prototype pollution', () => {
  const weird = createDirectory([employee('X', 'north', { department: '__proto__' })]);
  assert.deepEqual(summarizeHeadcount(weird, scope).byDepartment, [{ department: '__proto__', count: 1 }]);
});
test('headcount respects empty scope', () => {
  assert.deepEqual(summarizeHeadcount(directory, { authorizedEntityIds: [] }), {
    total: 0, byStatus: { active: 0, onboarding: 0, inactive: 0 }, byDepartment: []
  });
});
