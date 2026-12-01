/** Remove decorative chapter prefixes; keep the meaningful editorial label. */
export function editorialLabel(label: string): string {
  return label.replace(/^\s*\d{1,2}(?:\.\d{1,2})?\s*[—–-]\s*/u, "");
}
