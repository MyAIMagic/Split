/** A fixed clock and an ID maker that counts up: id-1, id-2, ... */
export function fixedDeps(now = 1000) {
  let count = 0;
  return {
    now: () => now,
    newId: () => {
      count += 1;
      return `id-${count}`;
    },
  };
}
