export function generateBubbleSortSteps(input) {
  const arr = [...input];
  const n = arr.length;
  const steps = [{ type: 'init', array: [...arr] }];

  if (n <= 1) {
    steps.push({ type: 'done', array: [...arr] });
    return steps;
  }

  for (let i = 0; i < n - 1; i++) {
    let swappedAny = false;
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ type: 'compare', array: [...arr], i: j, j: j + 1 });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swappedAny = true;
        steps.push({ type: 'swap', array: [...arr], i: j, j: j + 1 });
      }
    }
    steps.push({ type: 'settle', array: [...arr], settledIndex: n - i - 1 });
    if (!swappedAny) break;
  }
  steps.push({ type: 'done', array: [...arr] });
  return steps;
}
