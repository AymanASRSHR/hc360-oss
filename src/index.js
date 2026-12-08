/**
 * Original dependency-free workforce directory utilities.
 * Callers must establish authorized entity IDs from a trusted identity context.
 * This module is not an authentication or authorization service.
 */
const statuses = new Set(['active', 'onboarding', 'inactive']);

function nonempty(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(field + ' must be a non-empty string');
  }
  return value.trim();
}

function record(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Employee record must be an object');
  }
  const status = nonempty(input.status, 'status');
  if (!statuses.has(status)) throw new RangeError('Unsupported employment status');
  // Explicit projection prevents silent disclosure of payroll, identity or other fields.
  return Object.freeze({
    id: nonempty(input.id, 'id'),
    displayName: nonempty(input.displayName, 'displayName'),
    entityId: nonempty(input.entityId, 'entityId'),
    department: nonempty(input.department, 'department'),
    position: nonempty(input.position, 'position'),
    status
  });
}

export function createDirectory(employees) {
  if (!Array.isArray(employees)) throw new TypeError('Employees must be an array');
  const records = employees.map(record);
  const ids = new Set();
  for (const employee of records) {
    if (ids.has(employee.id)) throw new RangeError('Duplicate employee ID: ' + employee.id);
    ids.add(employee.id);
  }
  return Object.freeze(records);
}

/**
 * Return only employees within an explicit, trusted entity scope.
 * Empty scope returns nothing; absence of scope is an error.
 */
export function listEmployees(directory, { authorizedEntityIds, search = '', status, department } = {}) {
  if (!Array.isArray(authorizedEntityIds)) throw new TypeError('authorizedEntityIds is required');
  const scope = new Set(authorizedEntityIds.map(id => nonempty(id, 'entityId')));
  if (typeof search !== 'string') throw new TypeError('search must be a string');
  if (status !== undefined && !statuses.has(status)) throw new RangeError('Unsupported employment status');
  if (department !== undefined) nonempty(department, 'department');
  const needle = search.trim().toLowerCase();
  return Object.freeze(createDirectory(directory).filter(employee => {
    if (!scope.has(employee.entityId)) return false;
    if (status !== undefined && employee.status !== status) return false;
    if (department !== undefined && employee.department !== department.trim()) return false;
    return !needle || [employee.id, employee.displayName, employee.position, employee.department]
      .some(value => value.toLowerCase().includes(needle));
  }).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Summarize the same scoped records by employment status and department. */
export function summarizeHeadcount(directory, filters) {
  const employees = listEmployees(directory, filters);
  const byStatus = { active: 0, onboarding: 0, inactive: 0 };
  const departments = new Map();
  for (const employee of employees) {
    byStatus[employee.status]++;
    departments.set(employee.department, (departments.get(employee.department) ?? 0) + 1);
  }
  const byDepartment = [...departments.entries()]
    .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([department, count]) => Object.freeze({ department, count }));
  return Object.freeze({
    total: employees.length,
    byStatus: Object.freeze(byStatus),
    byDepartment: Object.freeze(byDepartment)
  });
}
