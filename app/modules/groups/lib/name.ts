/** The name without spaces around it, or null if nothing is left. */
export function trimName(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" ? null : trimmed;
}
