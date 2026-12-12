// NadiGuard AI — Temporal Feature Extraction Engine
// Implements Specification Sections 8, 9, 10, 11, 12, 13
// Strict Invariant: No data leakage (uses strictly observations <= t)

import { RawObservationInput, TemporalFeatureVector } from './types';

// Demo symptom weights (Explicitly marked: DEMO CONFIGURATION — NOT CLINICAL STANDARD)
export const SYMPTOM_WEIGHTS: Record<string, number> = {
  increasedBleeding: 3.5,
  fainting: 3.0,
  alteredConsciousness: 3.5,
  pallor: 2.0,
  dizziness: 1.5,
  weakness: 1.0,
  abdominalPain: 1.5,
  other: 0.5
};

export class TemporalFeatureEngine {
  /**
   * Extracts the rich longitudinal feature vector for the latest observation
   * preserving strict chronological sequence and avoiding lookahead leakage.
   */
  public static extractFeatures(
    history: RawObservationInput[],
    baselineHR = 78,
    baselineSBP = 118
  ): TemporalFeatureVector {
    if (!history || history.length === 0) {
      throw new Error('Observation history cannot be empty for feature extraction');
    }

    // Sort chronologically to guarantee temporal order (Section 5)
    const sorted = [...history].sort(
      (a, b) => a.minutesPostpartum - b.minutesPostpartum
    );

    const current = sorted[sorted.length - 1];
    const prev = sorted.length > 1 ? sorted[sorted.length - 2] : null;
    const prevPrev = sorted.length > 2 ? sorted[sorted.length - 3] : null;

    // 8.1 Cumulative Blood Loss (L_t)
    let cumulativeLoss = 0;
    for (let i = 0; i < sorted.length; i++) {
      const obs = sorted[i];
      if (obs.bloodLossType === 'cumulative') {
        cumulativeLoss = obs.bloodLossMl;
      } else {
        cumulativeLoss += obs.bloodLossMl;
      }
    }

    // Calculate previous cumulative loss
    let prevCumulativeLoss = 0;
    if (prev) {
      for (let i = 0; i < sorted.length - 1; i++) {
        const obs = sorted[i];
        if (obs.bloodLossType === 'cumulative') {
          prevCumulativeLoss = obs.bloodLossMl;
        } else {
          prevCumulativeLoss += obs.bloodLossMl;
        }
      }
    }

    // Δt in hours for velocity and acceleration
    const dtMin = prev ? Math.max(current.minutesPostpartum - prev.minutesPostpartum, 1) : 15;
    const dtHours = dtMin / 60.0;

    // 8.2 Blood-loss velocity (mL/hr)
    const currentVelocity = prev
      ? Math.max(0, (cumulativeLoss - prevCumulativeLoss) / dtHours)
      : (cumulativeLoss / Math.max(current.minutesPostpartum / 60.0, 0.25));

    // Calculate previous velocity for acceleration
    let prevVelocity = 0;
    if (prev && prevPrev) {
      const dtPrevMin = Math.max(prev.minutesPostpartum - prevPrev.minutesPostpartum, 1);
      const dtPrevHours = dtPrevMin / 60.0;
      let prevPrevCumulative = 0;
      for (let i = 0; i < sorted.length - 2; i++) {
        const obs = sorted[i];
        prevPrevCumulative = obs.bloodLossType === 'cumulative' ? obs.bloodLossMl : prevPrevCumulative + obs.bloodLossMl;
      }
      prevVelocity = Math.max(0, (prevCumulativeLoss - prevPrevCumulative) / dtPrevHours);
    } else {
      prevVelocity = currentVelocity * 0.7;
    }

    // 8.3 Blood-loss acceleration (mL/hr²)
    const acceleration = (currentVelocity - prevVelocity) / dtHours;

    // 8.4 Shock Index (HR / SBP)
    const safeSBP = Math.max(current.systolicBP, 40);
    const shockIndex = Number((current.heartRate / safeSBP).toFixed(2));

    // 8.5 Heart rate change & drift
    const hrChange = current.heartRate - baselineHR;
    const hrDrift = Number(((current.heartRate - baselineHR) / baselineHR).toFixed(3));

    // 8.6 Systolic BP change & drift
    const sbpChange = current.systolicBP - baselineSBP;
    const sbpDrift = Number(((current.systolicBP - baselineSBP) / baselineSBP).toFixed(3));

    // 8.7 Slopes (per hour)
    const sbpSlope = prev
      ? Number(((current.systolicBP - prev.systolicBP) / dtHours).toFixed(2))
      : 0;
    const hrSlope = prev
      ? Number(((current.heartRate - prev.heartRate) / dtHours).toFixed(2))
      : 0;

    // 8.8 Mean Arterial Pressure (MAP)
    const meanArterialPressure = Number(
      ((current.systolicBP + 2 * current.diastolicBP) / 3).toFixed(1)
    );

    // 9. Symptom Score
    let symptomScore = 0;
    if (current.symptoms) {
      Object.entries(current.symptoms).forEach(([key, val]) => {
        if (val && SYMPTOM_WEIGHTS[key]) {
          symptomScore += SYMPTOM_WEIGHTS[key];
        }
      });
    }

    // 12. Trend Consistency (direction persistence)
    let consistentMoves = 0;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].heartRate >= sorted[i - 1].heartRate) {
        consistentMoves++;
      }
    }
    const trendConsistency = sorted.length > 1
      ? Number((consistentMoves / (sorted.length - 1)).toFixed(2))
      : 1.0;

    // 10. Time-based metadata & observation density
    const obsInLast60 = sorted.filter(
      (o) => current.minutesPostpartum - o.minutesPostpartum <= 60
    ).length;

    // Missingness count of optional features
    let missingness = 0;
    if (current.spo2 === undefined) missingness++;
    if (current.temperature === undefined) missingness++;

    return {
      patientId: current.patientId,
      timestamp: current.timestamp,
      minutesPostpartum: current.minutesPostpartum,
      cumulativeLossMl: Math.round(cumulativeLoss),
      velocityMlHr: Math.round(currentVelocity),
      accelerationMlHr2: Math.round(acceleration),
      shockIndex,
      hrChange,
      hrDrift,
      sbpChange,
      sbpDrift,
      sbpSlope,
      hrSlope,
      meanArterialPressure,
      symptomScore,
      trendConsistency,
      observationDensity: obsInLast60,
      missingnessCount: missingness
    };
  }
}
