import { describe, expect, it } from 'vitest';
import { getErrorMessage } from '../lib/errors';

describe('getErrorMessage', () => {
  it('returns the message of a real Error (e.g. thrown by src/data/*.ts)', () => {
    expect(getErrorMessage(new Error('โหลดรายการ subscription ไม่สำเร็จ: network error'))).toBe(
      'โหลดรายการ subscription ไม่สำเร็จ: network error',
    );
  });

  it('falls back to a generic Thai message for a non-Error throw', () => {
    expect(getErrorMessage('some string')).toBe('เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง');
  });

  it('falls back to a generic Thai message for an Error with an empty message', () => {
    expect(getErrorMessage(new Error(''))).toBe('เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง');
  });

  it('falls back to a generic Thai message for null/undefined', () => {
    expect(getErrorMessage(null)).toBe('เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง');
    expect(getErrorMessage(undefined)).toBe('เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง');
  });
});
