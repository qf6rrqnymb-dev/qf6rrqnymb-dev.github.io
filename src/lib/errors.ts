/**
 * REVIEW.md MAJOR finding: every `src/data/*.ts` function already throws an
 * `Error` with a good Thai message (network/RLS/offline failures included),
 * but the UI never read `mutation.error` / `query.error` anywhere — so a
 * failed save looked identical to a successful one. This is the single place
 * that turns "whatever a query/mutation threw" into a string safe to render,
 * so every page/form does it the same way instead of re-deriving it.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง';
}
