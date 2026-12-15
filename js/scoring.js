export const metrics = ['Placement','Selection','Trajectory'];
export const videoWeights = [40,35,25];
export const dnaWeights = [40,40,20];

function weightedSum(values, weights) {
  return values.reduce((sum, value, i) => sum + value * weights[i], 0);
}

// The published scorecard rounds exact half points to the nearest even integer.
export function indexScore(values) {
  if (values.length !== videoWeights.length || !videoWeights.every((_, i) => Number.isFinite(values[i]) && values[i] >= 0 && values[i] <= 100)) return null;
  const total = weightedSum(values, videoWeights);
  return total % 200 === 50 ? Math.floor(total/100) : Math.round(total/100);
}

export function dnaScore(values) {
  return Math.round(weightedSum(values,dnaWeights)/100);
}
