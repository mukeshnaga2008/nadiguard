// NadiGuard AI — Data Confidence Engine & Epistemic Uncertainty
// Implements Specification Section 15 & Section 39
// Invariant: Missing or stale data MUST override model into UNCERTAIN (No false reassurance)

import { RawObservationInput, DataConfidenceScore } from './types';

export class DataConfidenceEngine {
  public static evaluateConfidence(
    observations: RawObservationInput[],
    currentMinutesPostpartum: number
  ): DataConfidenceScore {
    if (!observations || observations.length === 0) {
      return {
        completeness: 0,
        freshness: 0,
        consistency: 0,
        requiredObservations: 0,
        overallScore: 0,
        status: 'UNCERTAIN'
      };
    }

    const latest = observations[observations.length - 1];

    // 1. Freshness: Exponential temporal decay based on recency
    const obsMin = latest.minutesPostpartum !== undefined ? latest.minutesPostpartum : currentMinutesPostpartum;
    const elapsedSinceLastObs = Math.max(0, currentMinutesPostpartum - obsMin);
    // Half-life of 25 minutes
    const freshness = Math.max(0, Math.min(1, Math.exp(-0.693 * (elapsedSinceLastObs / 25.0))));

    // 2. Completeness: Presence of core clinical measurements
    let completePoints = 0;
    const totalPoints = 6;
    if (latest.bloodLossMl !== undefined && latest.bloodLossMl >= 0) completePoints++;
    if (latest.heartRate && latest.heartRate > 30 && latest.heartRate < 240) completePoints++;
    if (latest.systolicBP && latest.systolicBP > 40 && latest.systolicBP < 260) completePoints++;
    if (latest.diastolicBP && latest.diastolicBP > 20 && latest.diastolicBP < 160) completePoints++;
    if (latest.spo2 !== undefined) completePoints++;
    if (latest.temperature !== undefined) completePoints++;
    const completeness = completePoints / totalPoints;

    // 3. Consistency: Physiological plausibility and valid relationship checks
    let consistency = 1.0;
    if (latest.systolicBP <= latest.diastolicBP) {
      consistency -= 0.5; // Impossible hemodynamics
    }
    if (latest.bloodLossMl < 0) {
      consistency -= 0.5; // Negative loss error
    }
    consistency = Math.max(0, consistency);

    // 4. Required Observations: Count of longitudinal sequence points
    const requiredObservations = Math.min(1.0, observations.length / 3.0);

    // Weighted aggregate score
    const wCompleteness = 0.30;
    const wFreshness = 0.35;
    const wConsistency = 0.20;
    const wRequired = 0.15;

    const aggregateScore =
      wCompleteness * completeness +
      wFreshness * freshness +
      wConsistency * consistency +
      wRequired * requiredObservations;

    const overallScore = Math.round(aggregateScore * 100);

    // Determine status (Section 39 safety override rule)
    let status: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN' = 'HIGH';
    if (freshness < 0.30 || completeness < 0.50 || consistency < 0.60 || observations.length < 2) {
      status = 'UNCERTAIN';
    } else if (overallScore >= 75) {
      status = 'HIGH';
    } else if (overallScore >= 50) {
      status = 'MEDIUM';
    } else {
      status = 'LOW';
    }

    return {
      completeness: Number(completeness.toFixed(2)),
      freshness: Number(freshness.toFixed(2)),
      consistency: Number(consistency.toFixed(2)),
      requiredObservations: Number(requiredObservations.toFixed(2)),
      overallScore,
      status
    };
  }
}
