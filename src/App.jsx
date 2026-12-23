import React, { useEffect, useMemo, useState } from 'react';
import { generateSortSteps, SORT_META } from './algorithms/sorting.js';
import { PATH_META, runPathfinding } from './algorithms/pathfinding.js';

const ROWS = 11;
const COLS = 21;
const START = [5, 2];
const END = [5, 18];

function randomArray(count = 16) {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 88) + 12);
}

function defaultWalls() {
  const walls = new Set();
  for (let r = 2; r <= 8; r += 1) walls.add(`${r},10`);
  walls.delete('5,10');
  for (let c = 6; c <= 14; c += 1) {
    if (c !== 10) walls.add(`2,${c}`);
  }
  return walls;
}

export default function App() {
  const [mode, setMode] = useState('sort');

  // Sorting state
  const [sortAlgo, setSortAlgo] = useState('merge');
  const [seedArray, setSeedArray] = useState(() => randomArray(16));
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(180);

  const steps = useMemo(() => generateSortSteps(sortAlgo, seedArray), [sortAlgo, seedArray]);
  const current = steps[Math.min(stepIdx, steps.length - 1)];

  useEffect(() => {
    if (!playing || mode !== 'sort') return undefined;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setStepIdx((i) => Math.min(i + 1, steps.length - 1)), speedMs);
    return () => clearTimeout(timer);
  }, [playing, stepIdx, steps.length, speedMs, mode]);

  // Pathfinding state
  const [pathAlgo, setPathAlgo] = useState('astar');
  const [walls, setWalls] = useState(() => defaultWalls());
  const [trace, setTrace] = useState({ visited: new Set(), path: new Set(), stats: null });

  const toggleWall = (r, c) => {
    if ((r === START[0] && c === START[1]) || (r === END[0] && c === END[1])) return;
    const key = `${r},${c}`;
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    setTrace({ visited: new Set(), path: new Set(), stats: null });
  };

  const executePath = () => {
    const result = runPathfinding(pathAlgo, ROWS, COLS, START, END, walls);
    setTrace({
      visited: new Set(result.visitedOrder),
      path: new Set(result.path),
      stats: {
        found: result.found,
        visitedCount: result.visitedOrder.length,
        pathLength: result.path.length > 0 ? result.path.length - 1 : 0,
      },
    });
  };

  const maxVal = Math.max(...current.array, 1);

  return (
    <main className="app">
      <header>
        <div>
          <h1>AlgoLens</h1>
          <p className="subtitle">Step-by-step Sorting &amp; Graph Pathfinding Visualizer</p>
        </div>
        <div className="tabs" role="tablist" aria-label="Visualizer mode">
          <button type="button" role="tab" aria-selected={mode === 'sort'} className={mode === 'sort' ? 'active' : ''} onClick={() => setMode('sort')}>
            Sorting Lab
          </button>
          <button type="button" role="tab" aria-selected={mode === 'path'} className={mode === 'path' ? 'active' : ''} onClick={() => setMode('path')}>
            Pathfinding Grid
          </button>
        </div>
      </header>

      {mode === 'sort' ? (
        <section className="card" aria-label="Sorting visualizer">
          <div className="controls">
            <select
              aria-label="Sorting algorithm"
              value={sortAlgo}
              onChange={(e) => {
                setSortAlgo(e.target.value);
                setStepIdx(0);
                setPlaying(false);
              }}
            >
              {Object.entries(SORT_META).map(([k, m]) => (
                <option key={k} value={k}>{m.label}</option>
              ))}
            </select>
            <button type="button" className="primary" onClick={() => setPlaying((p) => !p)}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" disabled={stepIdx === 0} onClick={() => { setPlaying(false); setStepIdx((i) => Math.max(0, i - 1)); }}>
              Step Back
            </button>
            <button type="button" disabled={stepIdx >= steps.length - 1} onClick={() => { setPlaying(false); setStepIdx((i) => Math.min(steps.length - 1, i + 1)); }}>
              Step Next
            </button>
            <button type="button" onClick={() => { setPlaying(false); setSeedArray(randomArray(16)); setStepIdx(0); }}>
              New Array
            </button>
            <label style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              Speed
              <input type="range" min="40" max="500" step="20" value={540 - speedMs} onChange={(e) => setSpeedMs(540 - Number(e.target.value))} />
            </label>
          </div>

          <div className="meta-bar">
            <span>Time: <strong>{SORT_META[sortAlgo].time}</strong></span>
            <span>Space: <strong>{SORT_META[sortAlgo].space}</strong></span>
            <span>Stable: <strong>{SORT_META[sortAlgo].stable ? 'Yes' : 'No'}</strong></span>
            <span>Step: <strong>{stepIdx + 1} / {steps.length}</strong></span>
          </div>

          <div className="bars">
            {current.array.map((value, idx) => {
              const cls = current.sorted.includes(idx)
                ? 'bar sorted'
                : current.swapped.includes(idx)
                  ? 'bar swapped'
                  : current.active.includes(idx)
                    ? 'bar active'
                    : 'bar';
              return (
                <div key={idx} className={cls} style={{ height: `${Math.max(12, (value / maxVal) * 100)}%` }}>
                  {value}
                </div>
              );
            })}
          </div>
          <div className="note" role="status">{current.note}</div>
        </section>
      ) : (
        <section className="card" aria-label="Pathfinding visualizer">
          <div className="controls">
            <select aria-label="Pathfinding algorithm" value={pathAlgo} onChange={(e) => setPathAlgo(e.target.value)}>
              {Object.entries(PATH_META).map(([k, m]) => (
                <option key={k} value={k}>{m.label}</option>
              ))}
            </select>
            <button type="button" className="primary" onClick={executePath}>Run Search</button>
            <button type="button" onClick={() => { setWalls(defaultWalls()); setTrace({ visited: new Set(), path: new Set(), stats: null }); }}>
              Reset Maze
            </button>
            <button type="button" onClick={() => { setWalls(new Set()); setTrace({ visited: new Set(), path: new Set(), stats: null }); }}>
              Clear Walls
            </button>
          </div>

          <div className="meta-bar">
            <span>Complexity: <strong>{PATH_META[pathAlgo].time}</strong></span>
            <span>Optimal Shortest Path: <strong>{PATH_META[pathAlgo].guaranteesShortest ? 'Yes' : 'No'}</strong></span>
            {trace.stats && (
              <>
                <span>Visited: <strong>{trace.stats.visitedCount}</strong></span>
                <span>Steps: <strong>{trace.stats.found ? trace.stats.pathLength : 'No path'}</strong></span>
              </>
            )}
          </div>

          <div className="grid" style={{ gridTemplateColumns: `repeat(${COLS}, 28px)` }}>
            {Array.from({ length: ROWS }, (_, r) =>
              Array.from({ length: COLS }, (_, c) => {
                const key = `${r},${c}`;
                const isStart = r === START[0] && c === START[1];
                const isEnd = r === END[0] && c === END[1];
                let cls = 'cell';
                if (isStart) cls += ' start';
                else if (isEnd) cls += ' end';
                else if (walls.has(key)) cls += ' wall';
                else if (trace.path.has(key)) cls += ' path';
                else if (trace.visited.has(key)) cls += ' visited';
                return (
                  <button
                    key={key}
                    type="button"
                    className={cls}
                    aria-label={isStart ? 'Start node' : isEnd ? 'Target node' : `Cell ${r},${c}`}
                    onClick={() => toggleWall(r, c)}
                  />
                );
              })
            )}
          </div>

          <div className="legend">
            <span><i className="dot" style={{ background: '#34d399' }} />Start</span>
            <span><i className="dot" style={{ background: '#fb7185' }} />Goal</span>
            <span><i className="dot" style={{ background: '#020617', border: '1px solid #475569' }} />Wall (click to toggle)</span>
            <span><i className="dot" style={{ background: '#0284c7' }} />Visited</span>
            <span><i className="dot" style={{ background: '#facc15' }} />Shortest/Found Path</span>
          </div>
        </section>
      )}
    </main>
  );
}
