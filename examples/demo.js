import { createDirectory, listEmployees, summarizeHeadcount } from '../src/index.js';

const directory = createDirectory([
  { id: 'EMP-001', displayName: 'Sample Employee A', entityId: 'demo-north', department: 'Operations', position: 'Coordinator', status: 'active' },
  { id: 'EMP-002', displayName: 'Sample Employee B', entityId: 'demo-north', department: 'HR', position: 'Specialist', status: 'onboarding' },
  { id: 'EMP-003', displayName: 'Sample Employee C', entityId: 'demo-south', department: 'Operations', position: 'Technician', status: 'active' }
]);

// In a real application derive this scope on the server, never from user input.
const filters = { authorizedEntityIds: ['demo-north'] };
console.log(JSON.stringify({
  employees: listEmployees(directory, filters),
  headcount: summarizeHeadcount(directory, filters)
}, null, 2));
