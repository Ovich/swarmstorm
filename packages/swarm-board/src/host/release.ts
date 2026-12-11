// Release order: shared by the board's wire contract and aiview's server, so both keep the newest release running.

/** -1, 0 or 1 as release `a` is older, the same or newer than `b`: numeric parts, a prerelease before its release. */
export function compareReleases(a: string, b: string): number {
  const [coreA, preA = ""] = a.split("-", 2);
  const [coreB, preB = ""] = b.split("-", 2);
  const partsA = coreA.split(".").map(Number);
  const partsB = coreB.split(".").map(Number);
  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const d = (partsA[i] || 0) - (partsB[i] || 0);
    if (d) return Math.sign(d);
  }
  if (preA === preB) return 0;
  if (!preA || !preB) return preA ? -1 : 1;
  return preA < preB ? -1 : 1;
}
