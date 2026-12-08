# HC 360 — People & Workforce OS

HC 360 is a public-development initiative exploring reusable workforce-management building blocks for multi-site organizations. This independent repository does not contain any employer's private HRMS implementation or real employee data.

## Current status

**Early development preview (0.1.0-dev).** The first working module is a dependency-free JavaScript employee directory and headcount toolkit. No package-registry release or external adoption figures are currently claimed. The project is public for review; a reuse license is pending selection.

## Quick start

Requires Node.js 22 or newer. No runtime dependencies or external services are required.

```sh
git clone https://github.com/AymanASRSHR/hc360-oss.git
cd hc360-oss
npm test
npm run demo
```

## API

| Export | Purpose |
|---|---|
| `createDirectory(records)` | Validate, deduplicate, project and freeze workforce records. |
| `listEmployees(directory, filters)` | Filter records by explicit entity scope, search, department or status. |
| `summarizeHeadcount(directory, filters)` | Count scoped records by status and department. |

```js
import { createDirectory, summarizeHeadcount } from './src/index.js';
const directory = createDirectory([
  { id: 'DEMO-1', displayName: 'Sample Employee', entityId: 'demo', department: 'Operations', position: 'Coordinator', status: 'active' }
]);
console.log(summarizeHeadcount(directory, { authorizedEntityIds: ['demo'] }));
```

Entity IDs must be derived from a trusted server-side identity context. The toolkit is not a production authorization service and does not authenticate users, persist records or integrate with payroll.

## Public development roadmap

- [x] Establish separate public repository.
- [x] Implement independently developed directory and headcount toolkit with synthetic demo.
- [x] Include automated unit tests.
- [ ] Select an approved open-source license.
- [ ] Publish a tagged version and package-registry release after licensing.
- [ ] Add API adapters and additional privacy-preserving workforce metrics.
- [ ] Develop a community through genuine external contributions and feedback.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

A reuse license has not been selected. No permission to reuse or distribute this code beyond applicable platform terms is implied by this public preview.
