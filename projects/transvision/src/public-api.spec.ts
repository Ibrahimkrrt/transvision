// Scaffold-verification spec only — no library behavior exists yet (see Task 2+).
// @angular/build's Vitest-based unit-test builder hard-fails with "No tests found"
// when a project has zero spec files (no passWithNoTests-equivalent option exists),
// so an empty library needs at least one trivial spec to keep `ng test` green.
// Safe to delete/replace once Task 2 adds the first real spec file.
import * as publicApi from './public-api';

describe('transvision public API', () => {
  it('loads without error', () => {
    expect(publicApi).toBeDefined();
  });
});
