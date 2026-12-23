export const PATH_META = {
  bfs: { label: 'Breadth-First Search (BFS)', time: 'O(V + E)', guaranteesShortest: true },
  dfs: { label: 'Depth-First Search (DFS)', time: 'O(V + E)', guaranteesShortest: false },
  dijkstra: { label: 'Dijkstra', time: 'O((V + E) log V)', guaranteesShortest: true },
  astar: { label: 'A* (Manhattan)', time: 'Heuristic guided', guaranteesShortest: true },
};

const DIRS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

const keyOf = (r, c) => `${r},${c}`;

function reconstructPath(parent, startKey, endKey) {
  const path = [];
  let cur = endKey;
  while (cur && cur !== startKey) {
    path.push(cur);
    cur = parent.get(cur);
  }
  if (cur === startKey) {
    path.push(startKey);
    return path.reverse();
  }
  return [];
}

export function runPathfinding(algo, rows, cols, start, end, walls) {
  const startKey = keyOf(start[0], start[1]);
  const endKey = keyOf(end[0], end[1]);
  const visitedOrder = [];
  const parent = new Map();
  const seen = new Set();

  const inBounds = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols && !walls.has(keyOf(r, c));
  const heuristic = (r, c) => Math.abs(r - end[0]) + Math.abs(c - end[1]);

  if (algo === 'bfs') {
    const queue = [start];
    seen.add(startKey);
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      const k = keyOf(r, c);
      visitedOrder.push(k);
      if (k === endKey) break;
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        const nk = keyOf(nr, nc);
        if (inBounds(nr, nc) && !seen.has(nk)) {
          seen.add(nk);
          parent.set(nk, k);
          queue.push([nr, nc]);
        }
      }
    }
  } else if (algo === 'dfs') {
    const stack = [start];
    while (stack.length > 0) {
      const [r, c] = stack.pop();
      const k = keyOf(r, c);
      if (seen.has(k)) continue;
      seen.add(k);
      visitedOrder.push(k);
      if (k === endKey) break;
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        const nk = keyOf(nr, nc);
        if (inBounds(nr, nc) && !seen.has(nk)) {
          if (!parent.has(nk)) parent.set(nk, k);
          stack.push([nr, nc]);
        }
      }
    }
  } else if (algo === 'dijkstra' || algo === 'astar') {
    const dist = new Map([[startKey, 0]]);
    const frontier = [{ r: start[0], c: start[1], g: 0, f: algo === 'astar' ? heuristic(start[0], start[1]) : 0 }];
    while (frontier.length > 0) {
      frontier.sort((a, b) => a.f - b.f || a.g - b.g);
      const cur = frontier.shift();
      const k = keyOf(cur.r, cur.c);
      if (seen.has(k)) continue;
      seen.add(k);
      visitedOrder.push(k);
      if (k === endKey) break;
      for (const [dr, dc] of DIRS) {
        const nr = cur.r + dr;
        const nc = cur.c + dc;
        const nk = keyOf(nr, nc);
        if (!inBounds(nr, nc)) continue;
        const ng = cur.g + 1;
        if (ng < (dist.get(nk) ?? Infinity)) {
          dist.set(nk, ng);
          parent.set(nk, k);
          const f = algo === 'astar' ? ng + heuristic(nr, nc) : ng;
          frontier.push({ r: nr, c: nc, g: ng, f });
        }
      }
    }
  } else {
    throw new Error(`Unsupported pathfinding algorithm: ${algo}`);
  }

  const path = reconstructPath(parent, startKey, endKey);
  return { visitedOrder, path, found: path.length > 0 };
}
