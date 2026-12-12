// NadiGuard AI — Gradient-Boosted Trees Classifier (GBDT)
// Implements Specification Sections 17, 29, 35, 36
// Core MVP Trainable Supervised ML Model with 2nd-Order Gradient Boosting & Feature Attribution

import { LabeledObservationSample, FeatureContribution, MLModelPrediction } from '../types';

export interface DecisionStump {
  featureIndex: number;
  featureName: string;
  threshold: number;
  leftValue: number;  // Prediction for x <= threshold
  rightValue: number; // Prediction for x > threshold
  gain: number;
}

export class GradientBoostedTreesModel {
  public trees: DecisionStump[] = [];
  public basePrediction = 0; // log-odds of prior
  public featureNames: string[] = [];
  public learningRate = 0.15;
  public isTrained = false;
  public modelVersion = 'v1.2-temporal-gbdt';

  public fit(
    trainSamples: LabeledObservationSample[],
    featureNames: string[],
    numEstimators = 25,
    learningRate = 0.15,
    classWeight = 3.0,
    regLambda = 1.0
  ): void {
    if (trainSamples.length === 0) return;

    this.featureNames = featureNames;
    this.learningRate = learningRate;
    this.trees = [];

    const numSamples = trainSamples.length;
    const numFeatures = featureNames.length;

    // Prior probability & initial log-odds
    const positiveCount = trainSamples.filter((s) => s.targetLabel === 1).length;
    const p0 = Math.max(0.05, Math.min(0.95, positiveCount / numSamples));
    this.basePrediction = Math.log(p0 / (1 - p0));

    // Raw model logits initialized to base log-odds
    const rawScores = new Array(numSamples).fill(this.basePrediction);

    for (let iter = 0; iter < numEstimators; iter++) {
      // 1. Calculate 1st (g_i) and 2nd order (h_i) gradients
      const g = new Array(numSamples);
      const h = new Array(numSamples);

      for (let i = 0; i < numSamples; i++) {
        const prob = 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, rawScores[i]))));
        const y = trainSamples[i].targetLabel;
        const w = y === 1 ? classWeight : 1.0;
        // Logistic loss gradient: p - y
        g[i] = (prob - y) * w;
        // Hessian: p * (1 - p)
        h[i] = Math.max(0.01, prob * (1 - prob) * w);
      }

      let bestGain = -Infinity;
      let bestStump: DecisionStump | null = null;

      // 2. Find optimal split across all features
      for (let fIdx = 0; fIdx < numFeatures; fIdx++) {
        const values = trainSamples.map((s) => s.featureArray[fIdx]);
        const minVal = Math.min(...values);
        const maxVal = Math.max(...values);
        if (maxVal === minVal) continue;

        const candidateSteps = 16;
        for (let s = 1; s < candidateSteps; s++) {
          const thresh = minVal + (s / candidateSteps) * (maxVal - minVal);

          let gL = 0;
          let hL = 0;
          let gR = 0;
          let hR = 0;
          let countL = 0;
          let countR = 0;

          for (let i = 0; i < numSamples; i++) {
            if (trainSamples[i].featureArray[fIdx] <= thresh) {
              gL += g[i];
              hL += h[i];
              countL++;
            } else {
              gR += g[i];
              hR += h[i];
              countR++;
            }
          }

          if (countL < 2 || countR < 2) continue;

          // 2nd-order split gain formula (XGBoost standard)
          const gTot = gL + gR;
          const hTot = hL + hR;
          const gain = 0.5 * (
            (gL * gL) / (hL + regLambda) +
            (gR * gR) / (hR + regLambda) -
            (gTot * gTot) / (hTot + regLambda)
          );

          if (gain > bestGain) {
            bestGain = gain;
            bestStump = {
              featureIndex: fIdx,
              featureName: featureNames[fIdx],
              threshold: thresh,
              leftValue: -gL / (hL + regLambda),
              rightValue: -gR / (hR + regLambda),
              gain
            };
          }
        }
      }

      if (bestStump) {
        this.trees.push(bestStump);
        // Update raw logits
        for (let i = 0; i < numSamples; i++) {
          const xVal = trainSamples[i].featureArray[bestStump.featureIndex];
          const update = xVal <= bestStump.threshold ? bestStump.leftValue : bestStump.rightValue;
          rawScores[i] += this.learningRate * update;
        }
      }
    }

    this.isTrained = true;
  }

  public predictProbability(featureArray: number[]): number {
    let score = this.basePrediction;
    for (const tree of this.trees) {
      const xVal = featureArray[tree.featureIndex];
      const leaf = xVal <= tree.threshold ? tree.leftValue : tree.rightValue;
      score += this.learningRate * leaf;
    }
    // Sigmoid
    return 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, score))));
  }

  /**
   * Generates full explainable prediction with feature contributions.
   */
  public predictDetailed(
    featureArray: number[],
    unnormalizedFeatures: Record<string, number>
  ): MLModelPrediction {
    let rawScore = this.basePrediction;
    const featureAttributions: Record<string, number> = {};

    for (const name of this.featureNames) {
      featureAttributions[name] = 0;
    }

    for (const tree of this.trees) {
      const xVal = featureArray[tree.featureIndex];
      const leaf = xVal <= tree.threshold ? tree.leftValue : tree.rightValue;
      const step = this.learningRate * leaf;
      rawScore += step;
      featureAttributions[tree.featureName] = (featureAttributions[tree.featureName] || 0) + step;
    }

    const prob = 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, rawScore))));
    const trajectoryScore = Math.round(prob * 100);

    const featureContributions: FeatureContribution[] = this.featureNames.map((name) => {
      const attr = featureAttributions[name] || 0;
      const rawVal = unnormalizedFeatures[name] ?? 0;
      return {
        featureName: name,
        displayName: this.formatDisplayName(name),
        value: Number(rawVal.toFixed(2)),
        unit: this.getUnit(name),
        contributionWeight: Number((attr * 100).toFixed(1)),
        direction: attr > 0.05 ? 'UPWARD' : attr < -0.05 ? 'DOWNWARD' : 'STABLE'
      };
    });

    featureContributions.sort((a, b) => Math.abs(b.contributionWeight) - Math.abs(a.contributionWeight));
    const topDrivers = featureContributions
      .filter((fc) => fc.contributionWeight > 0)
      .slice(0, 3)
      .map((fc) => `${fc.displayName} (${fc.value} ${fc.unit})`);

    const trajectoryDirection =
      trajectoryScore >= 70 ? 'ACCELERATING' : trajectoryScore >= 40 ? 'DRIFTING' : 'STABLE';

    return {
      trajectoryScore,
      trajectoryDirection,
      modelConfidence: Number((0.85 + Math.abs(prob - 0.5) * 0.25).toFixed(2)),
      featureContributions,
      topDrivers: topDrivers.length > 0 ? topDrivers : ['Stable physiological trajectory'],
      uncertaintyFlags: [],
      modelVersion: this.modelVersion,
      predictionHorizonMin: 60,
      probability: Number(prob.toFixed(3))
    };
  }

  public getFeatureImportances(): { feature: string; importance: number }[] {
    const gainMap: Record<string, number> = {};
    for (const tree of this.trees) {
      gainMap[tree.featureName] = (gainMap[tree.featureName] || 0) + tree.gain;
    }
    const totalGain = Object.values(gainMap).reduce((a, b) => a + b, 0) || 1;
    return this.featureNames
      .map((f) => ({
        feature: this.formatDisplayName(f),
        importance: Number(((gainMap[f] || 0) / totalGain).toFixed(3))
      }))
      .sort((a, b) => b.importance - a.importance);
  }

  private formatDisplayName(key: string): string {
    const map: Record<string, string> = {
      velocityMlHr: 'Blood-Loss Velocity',
      accelerationMlHr2: 'Blood-Loss Acceleration',
      shockIndex: 'Shock Index',
      hrDrift: 'Heart-Rate Drift',
      sbpDrift: 'Systolic BP Drift',
      sbpSlope: 'SBP Descent Slope',
      hrSlope: 'HR Ascent Slope',
      symptomScore: 'Symptom Burden',
      trendConsistency: 'Trend Persistence',
      cumulativeLossMl: 'Cumulative Blood Loss',
      meanArterialPressure: 'Mean Arterial Pressure'
    };
    return map[key] || key;
  }

  private getUnit(key: string): string {
    const map: Record<string, string> = {
      velocityMlHr: 'mL/hr',
      accelerationMlHr2: 'mL/hr²',
      shockIndex: '',
      hrDrift: '%',
      sbpDrift: '%',
      sbpSlope: 'mmHg/hr',
      hrSlope: 'bpm/hr',
      symptomScore: 'pts',
      cumulativeLossMl: 'mL',
      meanArterialPressure: 'mmHg'
    };
    return map[key] || '';
  }
}
