/**
 * Uniformly sample an array down to at most `maxPoints` items.
 * Always keeps the first and last elements so the overall shape is preserved.
 */
export function samplePoints<T>(points: T[], maxPoints: number): T[] {
  if (points.length <= maxPoints) return points;
  if (maxPoints < 2) return [points[0]];

  const result: T[] = [points[0]];
  const step = (points.length - 1) / (maxPoints - 1);

  for (let i = 1; i < maxPoints - 1; i++) {
    const idx = Math.round(i * step);
    result.push(points[idx]);
  }

  result.push(points[points.length - 1]);
  return result;
}
