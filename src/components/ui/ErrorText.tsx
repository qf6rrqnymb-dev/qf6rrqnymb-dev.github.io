/** audit §9 item 3 — validation errors always use `danger` (BrickRed), never system red. */
export function ErrorText({ children }: { children: string }) {
  return <p className="text-sm text-danger">{children}</p>;
}
