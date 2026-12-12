// NadiGuard AI — Model Registry & Experiment Tracker
// Implements Specification Sections 50 & 51
// Serializes model parameters, feature schemas, training logs, and metrics

import { ModelExperimentRecord } from './types';

export class ModelRegistry {
  private static experiments: ModelExperimentRecord[] = [];

  public static registerExperiment(record: ModelExperimentRecord): void {
    this.experiments.unshift(record);
    // Persist in localStorage if in browser
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('nadiguard_ml_experiments', JSON.stringify(this.experiments.slice(0, 10)));
      } catch (e) {
        // storage quota fallback
      }
    }
  }

  public static getLatestExperiment(): ModelExperimentRecord | null {
    if (this.experiments.length > 0) return this.experiments[0];
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem('nadiguard_ml_experiments');
        if (stored) {
          this.experiments = JSON.parse(stored);
          return this.experiments[0] || null;
        }
      } catch (e) {}
    }
    return null;
  }

  public static listExperiments(): ModelExperimentRecord[] {
    return this.experiments;
  }
}
