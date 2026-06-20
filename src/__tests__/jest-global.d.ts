/**
 * @types/jest only provides `declare namespace jest` — TypeScript treats that as
 * type-only and reports TS2708 ("Cannot use namespace as a value") when jest.mock()
 * is called at module level. Declaring jest as a const (matching the actual runtime
 * global that jest-expo injects) fixes the error without changing any behavior.
 */
declare const jest: import('@jest/environment').Jest;
