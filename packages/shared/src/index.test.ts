import { describe, expect, it } from 'vitest';
import * as shared from './index';

describe('@spese/shared', () => {
  it('si carica', () => {
    expect(shared).toBeDefined();
  });
});
