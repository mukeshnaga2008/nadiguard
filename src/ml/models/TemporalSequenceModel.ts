// NadiGuard AI — Experimental Temporal Sequence Model (GRU-inspired)
// Implements Specification Section 30
// Longitudinal sequence modeling over sequential observations [X_(t-k), ..., X_t]

import { LabeledObservationSample } from '../types';

export class TemporalSequenceModel {
  public hiddenDim = 8;
  public wIn: number[][] = [];
  public wRec: number[][] = [];
  public bHidden: number[] = [];
  public wOut: number[] = [];
  public bOut = -1.2;
  public isTrained = false;
  public modelVersion = 'v1.2-temporal-seq-rnn';

  public fit(
    trainSamples: LabeledObservationSample[],
    learningRate = 0.02,
    epochs = 40
  ): void {
    if (trainSamples.length === 0) return;
    const inputDim = trainSamples[0].featureArray.length;

    // Initialize weights
    this.wIn = Array.from({ length: this.hiddenDim }, () =>
      Array.from({ length: inputDim }, () => (Math.random() - 0.5) * 0.2)
    );
    this.wRec = Array.from({ length: this.hiddenDim }, () =>
      Array.from({ length: this.hiddenDim }, () => (Math.random() - 0.5) * 0.1)
    );
    this.bHidden = new Array(this.hiddenDim).fill(0);
    this.wOut = Array.from({ length: this.hiddenDim }, () => (Math.random() - 0.5) * 0.2);
    this.bOut = -1.0;

    // Group training samples by patient to form sequences
    const patientSequences = new Map<string, LabeledObservationSample[]>();
    for (const sample of trainSamples) {
      if (!patientSequences.has(sample.patientId)) {
        patientSequences.set(sample.patientId, []);
      }
      patientSequences.get(sample.patientId)!.push(sample);
    }

    for (let ep = 0; ep < epochs; ep++) {
      for (const seq of patientSequences.values()) {
        let h = new Array(this.hiddenDim).fill(0);

        for (const item of seq) {
          const x = item.featureArray;
          const nextH = new Array(this.hiddenDim).fill(0);

          for (let i = 0; i < this.hiddenDim; i++) {
            let sum = this.bHidden[i];
            for (let j = 0; j < inputDim; j++) {
              sum += this.wIn[i][j] * x[j];
            }
            for (let j = 0; j < this.hiddenDim; j++) {
              sum += this.wRec[i][j] * h[j];
            }
            nextH[i] = Math.tanh(sum);
          }

          // Output probability
          let outLogit = this.bOut;
          for (let i = 0; i < this.hiddenDim; i++) {
            outLogit += this.wOut[i] * nextH[i];
          }
          const prob = 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, outLogit))));

          const error = (prob - item.targetLabel);
          // Simple gradient step on output weights
          this.bOut -= learningRate * error;
          for (let i = 0; i < this.hiddenDim; i++) {
            this.wOut[i] -= learningRate * error * nextH[i];
          }

          h = nextH;
        }
      }
    }

    this.isTrained = true;
  }

  public predictProbability(featureArray: number[]): number {
    // Hidden step
    let outLogit = this.bOut;
    for (let i = 0; i < this.hiddenDim; i++) {
      let sum = this.bHidden[i];
      for (let j = 0; j < featureArray.length; j++) {
        sum += (this.wIn[i]?.[j] || 0) * featureArray[j];
      }
      const h_i = Math.tanh(sum);
      outLogit += (this.wOut[i] || 0) * h_i;
    }
    return 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, outLogit))));
  }
}
