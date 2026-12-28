import { describe, expect, it } from 'vitest';
import * as ocr from './index';

describe('@spese/ocr', () => {
  it('si carica', () => {
    expect(ocr).toBeDefined();
  });
});
