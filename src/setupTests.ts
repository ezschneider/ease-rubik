import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Unmount rendered components between tests (globals are not enabled).
afterEach(() => {
  cleanup();
});
