// NadiGuard AI — Unified ML Inference & Explainability Pipeline
// Implements Specification Sections 37, 38, 39, 46, 52

import { RawObservationInput, TrajectoryRiskStateResult } from './types';
import { TemporalFeatureEngine } from './temporalFeatures';
import { GradientBoostedTrajectoryModel } from './gradientBoostingModel';
import { DataConfidenceEngine } from './dataConfidence';
import { WhatChangedEngine } from './whatChangedEngine';

export class MLTrajectoryPipeline {
  /**
   * End-to-end inference pipeline:
   * 1. Extracts temporal feature vector
   * 2. Evaluates data confidence & epistemic uncertainty
   * 3. Runs gradient-boosted trajectory prediction
   * 4. Synthesizes feature attribution
   * 5. Enforces safety override (stale/missing data -> UNCERTAIN)
   */
  public static processPatientTrajectory(
    observations: RawObservationInput[],
    currentMinutesPostpartum: number,
    baselineHR = 78,
    baselineSBP = 118
  ): TrajectoryRiskStateResult {
    if (!observations || observations.length === 0) {
      throw new Error('No observations available for trajectory inference');
    }

    // Step 1: Temporal Feature Vector
    const features = TemporalFeatureEngine.extractFeatures(
      observations,
      baselineHR,
      baselineSBP
    );

    // Step 2: Data Confidence & Missingness Evaluation
    const dataConfidence = DataConfidenceEngine.evaluateConfidence(
      observations,
      currentMinutesPostpartum
    );

    // Step 3: Gradient Boosted Model Inference & Attribution
    const mlPrediction = GradientBoostedTrajectoryModel.predict(features);

    // Step 4: What Changed Explanation
    const whatChanged = WhatChangedEngine.compare(features, observations);

    // Step 5: Risk State Mapping with Safety Override (Section 39)
    let riskState: 'GREEN' | 'AMBER' | 'RED' | 'UNCERTAIN' = 'GREEN';
    let stateLabel = 'Stable Pattern';
    let overrideApplied = false;
    let overrideReason: string | undefined;

    // Safety rule: Epistemic uncertainty strictly overrides model score
    if (dataConfidence.status === 'UNCERTAIN') {
      riskState = 'UNCERTAIN';
      stateLabel = 'Insufficient Data for Safe Trend Estimation';
      overrideApplied = true;
      overrideReason = 'Critical clinical measurements stale or missing — suppressing false reassurance.';
    } else if (mlPrediction.trajectoryScore >= 70) {
      riskState = 'RED';
      stateLabel = 'Urgent Clinical Review Recommended';
    } else if (mlPrediction.trajectoryScore >= 35) {
      riskState = 'AMBER';
      stateLabel = 'Reassessment Recommended';
    } else {
      riskState = 'GREEN';
      stateLabel = 'Stable Physiologic Pattern';
    }

    return {
      riskState,
      stateLabel,
      mlPrediction,
      dataConfidence,
      whatChanged,
      overrideApplied,
      overrideReason
    };
  }
}
