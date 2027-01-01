import type { IssueCode, ValidationIssue } from "@/domain/checkout";

export type FieldErrors = Record<string, IssueCode | undefined>;

/** Reduce a validator's output to one message per field — the first wins. */
export function errorsFor(issues: readonly ValidationIssue[], show: boolean): FieldErrors {
  if (!show) return {};
  const map: FieldErrors = {};
  for (const issue of issues) {
    map[issue.field] ??= issue.code;
  }
  return map;
}
