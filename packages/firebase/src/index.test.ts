import { describe, expect, it } from 'vitest';
import * as firebase from './index';

describe('@spese/firebase', () => {
  it('si carica', () => {
    expect(firebase).toBeDefined();
  });
});
