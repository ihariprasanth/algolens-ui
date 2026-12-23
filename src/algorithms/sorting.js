export const SORT_META = {
  bubble: { label: 'Bubble Sort', time: 'O(n²)', space: 'O(1)', stable: true },
  insertion: { label: 'Insertion Sort', time: 'O(n²)', space: 'O(1)', stable: true },
  merge: { label: 'Merge Sort', time: 'O(n log n)', space: 'O(n)', stable: true },
  quick: { label: 'Quick Sort', time: 'O(n log n) avg', space: 'O(log n)', stable: false },
};

function snap(arr, active = [], swapped = [], sorted = [], note = '') {
  return { array: [...arr], active, swapped, sorted: [...sorted], note };
}

export function generateSortSteps(algo, input) {
  const arr = [...input];
  const steps = [snap(arr, [], [], [], 'Initial array state')];

  if (algo === 'bubble') {
    const sorted = new Set();
    for (let i = 0; i < arr.length; i += 1) {
      let didSwap = false;
      for (let j = 0; j < arr.length - 1 - i; j += 1) {
        steps.push(snap(arr, [j, j + 1], [], sorted, `Compare index ${j} (${arr[j]}) and ${j + 1} (${arr[j + 1]})`));
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          didSwap = true;
          steps.push(snap(arr, [], [j, j + 1], sorted, `Swap index ${j} and ${j + 1}`));
        }
      }
      sorted.add(arr.length - 1 - i);
      if (!didSwap) {
        for (let k = 0; k < arr.length; k += 1) sorted.add(k);
        steps.push(snap(arr, [], [], sorted, 'No swaps in pass — array already sorted'));
        break;
      }
    }
    return steps;
  }

  if (algo === 'insertion') {
    const sorted = new Set([0]);
    for (let i = 1; i < arr.length; i += 1) {
      let j = i;
      while (j > 0) {
        steps.push(snap(arr, [j - 1, j], [], sorted, `Compare ${arr[j - 1]} and ${arr[j]}`));
        if (arr[j - 1] > arr[j]) {
          [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
          steps.push(snap(arr, [], [j - 1, j], sorted, `Shift ${arr[j - 1]} left`));
          j -= 1;
        } else {
          break;
        }
      }
      sorted.add(i);
    }
    steps.push(snap(arr, [], [], new Set(arr.map((_, idx) => idx)), 'Insertion sort complete'));
    return steps;
  }

  if (algo === 'merge') {
    function mergeSort(l, r) {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      mergeSort(l, mid);
      mergeSort(mid + 1, r);
      const merged = [];
      let i = l;
      let j = mid + 1;
      while (i <= mid && j <= r) {
        steps.push(snap(arr, [i, j], [], [], `Compare left ${arr[i]} and right ${arr[j]}`));
        if (arr[i] <= arr[j]) merged.push(arr[i++]);
        else merged.push(arr[j++]);
      }
      while (i <= mid) merged.push(arr[i++]);
      while (j <= r) merged.push(arr[j++]);
      for (let k = 0; k < merged.length; k += 1) {
        arr[l + k] = merged[k];
        steps.push(snap(arr, [], [l + k], [], `Write ${merged[k]} to index ${l + k}`));
      }
    }
    mergeSort(0, arr.length - 1);
    steps.push(snap(arr, [], [], new Set(arr.map((_, idx) => idx)), 'Merge sort complete'));
    return steps;
  }

  if (algo === 'quick') {
    const sorted = new Set();
    function quick(lo, hi) {
      if (lo >= hi) {
        if (lo === hi) sorted.add(lo);
        return;
      }
      const pivot = arr[hi];
      let i = lo;
      for (let j = lo; j < hi; j += 1) {
        steps.push(snap(arr, [j, hi], [], sorted, `Compare ${arr[j]} against pivot ${pivot}`));
        if (arr[j] < pivot) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          steps.push(snap(arr, [], [i, j], sorted, `Move ${arr[i]} left of pivot boundary`));
          i += 1;
        }
      }
      [arr[i], arr[hi]] = [arr[hi], arr[i]];
      sorted.add(i);
      steps.push(snap(arr, [], [i, hi], sorted, `Place pivot ${pivot} at final index ${i}`));
      quick(lo, i - 1);
      quick(i + 1, hi);
    }
    quick(0, arr.length - 1);
    steps.push(snap(arr, [], [], new Set(arr.map((_, idx) => idx)), 'Quick sort complete'));
    return steps;
  }

  throw new Error(`Unsupported sorting algorithm: ${algo}`);
}
