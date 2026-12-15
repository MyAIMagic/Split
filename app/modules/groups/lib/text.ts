/** The text without spaces around it, or null if nothing is left. */
export function trimText(text: string): string | null {
  const trimmed = text.trim();
  return trimmed === "" ? null : trimmed;
}
