// NadiGuard AI — Logistic Regression Baseline Model
// Implements Specification Section 28
// Transparent linear benchmark: p = 1 / (1 + e^(-z))

import { LabeledObservationSample } from '../types';

export class LogisticRegressionModel {
  public weights: number[] = [];
  public bias = -1.5;
  public featureNames: string[] = [];
  public isTrained = false;

  public fit(
    trainSamples: LabeledObservationSample[],
    learningRate = 0.05,
    epochs = 100,
    regL2 = 0.01,
    classWeight = 2.0
  ): void {
    if (trainSamples.length === 0) return;

    const numFeatures = trainSamples[0].featureArray.length;
    this.weights = new Array(numFeatures).fill(0).map(() => (Math.random() - 0.5) * 0.1);
    this.bias = -1.0;

    for (let epoch = 0; epoch < epochs; epoch++) {
      let gradBias = 0;
      const gradWeights = new Array(numFeatures).fill(0);

      for (const sample of trainSamples) {
        const x = sample.featureArray;
        const y = sample.targetLabel;
        const p = this.predictProbability(x);
        const w = y === 1 ? classWeight : 1.0;
        const error = (p - y) * w;

        gradBias += error;
        for (let j = 0; j < numFeatures; j++) {
          gradWeights[j] += error * x[j] + regL2 * this.weights[j];
        }
      }

      const n = trainSamples.length;
      this.bias -= (learningRate * gradBias) / n;
      for (let j = 0; j < numFeatures; j++) {
        this.weights[j] -= (learningRate * gradWeights[j]) / n;
      }
    }

    this.isTrained = true;
  }

  public predictProbability(featureArray: number[]): number {
    let z = this.bias;
    for (let j = 0; j < featureArray.length; j++) {
      z += (this.weights[j] || 0) * (featureArray[j] || 0);
    }
    // Sigmoid function
    return 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, z))));
  }
}
