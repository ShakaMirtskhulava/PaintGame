/** Programmatic painting accuracy — no AI. */

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Compare player canvas to reference.
 * Samples a downscaled grid and scores color similarity + coverage of non-paper pixels.
 */
export function scorePainting(
  player: HTMLCanvasElement,
  reference: HTMLCanvasElement,
  sampleSize = 64,
): number {
  const tmpP = document.createElement('canvas');
  const tmpR = document.createElement('canvas');
  tmpP.width = tmpR.width = sampleSize;
  tmpP.height = tmpR.height = sampleSize;
  const tp = tmpP.getContext('2d')!;
  const tr = tmpR.getContext('2d')!;
  tp.imageSmoothingEnabled = true;
  tr.imageSmoothingEnabled = true;
  tp.drawImage(player, 0, 0, sampleSize, sampleSize);
  tr.drawImage(reference, 0, 0, sampleSize, sampleSize);

  const pd = tp.getImageData(0, 0, sampleSize, sampleSize).data;
  const rd = tr.getImageData(0, 0, sampleSize, sampleSize).data;

  // Paper tone of empty canvas
  const paper = { r: 255, g: 253, b: 248 };
  let colorScore = 0;
  let weightSum = 0;
  let coveredRef = 0;
  let coveredMatch = 0;

  for (let i = 0; i < pd.length; i += 4) {
    const pr = pd[i];
    const pg = pd[i + 1];
    const pb = pd[i + 2];
    const rr = rd[i];
    const rg = rd[i + 1];
    const rb = rd[i + 2];

    const refDistPaper = colorDist(rr, rg, rb, paper.r, paper.g, paper.b);
    const playerDistPaper = colorDist(pr, pg, pb, paper.r, paper.g, paper.b);
    const isRefPaint = refDistPaper > 28;
    const isPlayerPaint = playerDistPaper > 28;

    // Weight painted reference pixels higher
    const w = isRefPaint ? 2.4 : 0.55;
    weightSum += w;

    const dist = colorDist(pr, pg, pb, rr, rg, rb);
    // Soft falloff — close colors still score well
    const similarity = clamp(1 - dist / 180, 0, 1);
    colorScore += similarity * w;

    if (isRefPaint) {
      coveredRef++;
      if (isPlayerPaint && dist < 90) coveredMatch++;
    }
  }

  const colorAcc = weightSum > 0 ? colorScore / weightSum : 0;
  const shapeAcc = coveredRef > 0 ? coveredMatch / coveredRef : 0.5;

  // Blend: color fidelity + whether painted areas land on the right spots
  const accuracy = clamp(colorAcc * 0.62 + shapeAcc * 0.38, 0, 1);
  return Math.round(accuracy * 100);
}

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

export function payForAccuracy(maxPay: number, accuracy: number): number {
  return Math.round(maxPay * (accuracy / 100));
}
