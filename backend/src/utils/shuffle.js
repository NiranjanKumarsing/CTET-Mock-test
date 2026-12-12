/**
 * Fisher-Yates shuffle returning a new array.
 */
function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Compute difficulty target counts for a section of size `total`.
 */
function computeDifficultyTargets(total, dist = { EASY: 30, MODERATE: 50, DIFFICULT: 20 }) {
  const easy = Math.round((total * dist.EASY) / 100);
  const difficult = Math.round((total * dist.DIFFICULT) / 100);
  const moderate = Math.max(0, total - easy - difficult);
  return { EASY: easy, MODERATE: moderate, DIFFICULT: difficult };
}

module.exports = {
  shuffleArray,
  computeDifficultyTargets,
};
