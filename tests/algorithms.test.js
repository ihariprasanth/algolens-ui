import { describe, expect, it } from 'vitest';
import { generateSortSteps } from '../src/algorithms/sorting.js';
import { runPathfinding } from '../src/algorithms/pathfinding.js';

describe('sorting step generators', () => {
  const sample = [42, 7, 19, 3, 88, 12, 7, 55];
  const expected = [...sample].sort((a, b) => a - b);

  for (const algo of ['bubble', 'insertion', 'merge', 'quick']) {
    it(`${algo} produces a correctly sorted final frame`, () => {
      const steps = generateSortSteps(algo, sample);
      expect(steps.length).toBeGreaterThan(1);
      expect(steps[steps.length - 1].array).toEqual(expected);
    });
  }
});

describe('pathfinding algorithms', () => {
  it('finds identical optimal length for BFS, Dijkstra, and A* on open/walled grid', () => {
    const walls = new Set(['1,2', '2,2', '3,2']);
    const bfs = runPathfinding('bfs', 5, 6, [2, 0], [2, 4], walls);
    const dijkstra = runPathfinding('dijkstra', 5, 6, [2, 0], [2, 4], walls);
    const astar = runPathfinding('astar', 5, 6, [2, 0], [2, 4], walls);
    expect(bfs.found).toBe(true);
    expect(dijkstra.found).toBe(true);
    expect(astar.found).toBe(true);
    expect(dijkstra.path.length).toBe(bfs.path.length);
    expect(astar.path.length).toBe(bfs.path.length);
    expect(astar.visitedOrder.length).toBeLessThanOrEqual(bfs.visitedOrder.length);
  });

  it('reports unreachable goal cleanly', () => {
    const walls = new Set(['0,1', '1,0', '1,1']);
    const res = runPathfinding('bfs', 3, 3, [0, 0], [2, 2], walls);
    expect(res.found).toBe(false);
    expect(res.path).toEqual([]);
  });
});
