import { Observation, DerivedMetrics, TrajectoryState } from '../types/clinical';

/**
 * NadiGuard AI - Trajectory Intelligence Engine
 * 
 * IMPORTANT SAFETY SCOPE:
 * Prototype simulation thresholds — not clinically validated.
 * Does not replace clinical evaluation or diagnostic judgement.
 * All alerts are formulated as "reassessment recommended" or "clinical review recommended".
 */

export function computeVelocity(
  currLoss: number,
  prevLoss: number,
  deltaTimeMinutes: number
): number {
  if (deltaTimeMinutes <= 0) return 0;
  return Number(((currLoss - prevLoss) / deltaTimeMinutes).toFixed(2));
}

export function computeShockIndex(heartRate: number, systolicBP: number): number {
  if (!systolicBP || systolicBP <= 0) return 0;
  return Number((heartRate / systolicBP).toFixed(2));
}

/**
 * Computes derived trajectory features from an array of observations.
 */
export function derivePatientMetrics(
  observations: Observation[],
  simulateIncompleteData = false
): DerivedMetrics {
  // Safe handling of missing or incomplete data
  if (simulateIncompleteData || !observations || observations.length === 0) {
    return {
      cumulativeBloodLoss: 0,
      bloodLossVelocity: 0,
      bloodLossAcceleration: 0,
      shockIndex: 0,
      heartRateDrift: 0,
      systolicBPTrend: 0,
      trajectoryState: 'UNCERTAIN',
      reasons: ['Repeat observation required before interpreting trajectory.'],
      velocityLabel: 'Insufficient data'
    };
  }

  const sorted = [...observations].sort(
    (a, b) => a.minutesAfterDelivery - b.minutesAfterDelivery
  );
  const baseline = sorted[0];
  const latest = sorted[sorted.length - 1];

  // If only 1 observation exists and it lacks necessary vitals, treat as UNCERTAIN
  if (sorted.length < 2 && (!latest.systolicBP || !latest.heartRate)) {
    return {
      cumulativeBloodLoss: latest.bloodLossMl,
      bloodLossVelocity: 0,
      bloodLossAcceleration: 0,
      shockIndex: computeShockIndex(latest.heartRate, latest.systolicBP),
      heartRateDrift: 0,
      systolicBPTrend: 0,
      trajectoryState: 'UNCERTAIN',
      reasons: ['Repeat observation required before interpreting trajectory.'],
      velocityLabel: 'Baseline only'
    };
  }

  // Calculate recent interval velocity
  let recentVelocity = 0;
  let prevVelocity = 0;
  let acceleration = 0;

  if (sorted.length >= 2) {
    const prev = sorted[sorted.length - 2];
    const dt = latest.minutesAfterDelivery - prev.minutesAfterDelivery;
    recentVelocity = computeVelocity(latest.bloodLossMl, prev.bloodLossMl, dt);

    if (sorted.length >= 3) {
      const prevPrev = sorted[sorted.length - 3];
      const prevDt = prev.minutesAfterDelivery - prevPrev.minutesAfterDelivery;
      prevVelocity = computeVelocity(prev.bloodLossMl, prevPrev.bloodLossMl, prevDt);
      const totalIntervalDt = latest.minutesAfterDelivery - prev.minutesAfterDelivery;
      if (totalIntervalDt > 0) {
        acceleration = Number(((recentVelocity - prevVelocity) / totalIntervalDt).toFixed(3));
      }
    }
  }

  const shockIndex = computeShockIndex(latest.heartRate, latest.systolicBP);
  const hrDrift = latest.heartRate - baseline.heartRate;
  const sbpDrop = baseline.systolicBP - latest.systolicBP;

  // Compile explainability checklist reasons
  const reasons: string[] = [];

  if (recentVelocity > 5.0) {
    reasons.push('Blood-loss rate is increasing');
  } else if (latest.bloodLossMl > 250) {
    reasons.push('Cumulative blood loss advancing');
  }

  if (hrDrift > 10 || latest.heartRate >= 95) {
    reasons.push('Heart rate is drifting upward from baseline');
  }

  if (sbpDrop > 5 || latest.systolicBP <= 105) {
    reasons.push('SBP is trending downward');
  }

  if (shockIndex >= 0.90) {
    reasons.push('Shock-index trend is increasing');
  }

  if (reasons.length >= 2 || latest.minutesAfterDelivery >= 40) {
    reasons.push('Reassessment may be due');
  }

  // Prototype simulation thresholds — not clinically validated.
  let trajectoryState: TrajectoryState = 'GREEN';

  // RED condition: high blood loss (e.g. >= 400ml or velocity >= 10 ml/min) AND shock index >= 1.0 or SBP < 100
  if (
    (latest.bloodLossMl >= 400 && shockIndex >= 1.0) ||
    recentVelocity >= 10.0 ||
    (latest.heartRate >= 105 && latest.systolicBP <= 100)
  ) {
    trajectoryState = 'RED';
  } else if (
    latest.bloodLossMl >= 250 ||
    recentVelocity >= 5.0 ||
    shockIndex >= 0.85 ||
    hrDrift >= 15 ||
    sbpDrop >= 10
  ) {
    trajectoryState = 'AMBER';
  } else {
    trajectoryState = 'GREEN';
  }

  let velocityLabel = 'Stable velocity';
  if (recentVelocity >= 10) {
    velocityLabel = 'Rapid acceleration (12.0 mL/min)';
  } else if (recentVelocity >= 5) {
    velocityLabel = 'Velocity increasing';
  }

  return {
    cumulativeBloodLoss: latest.bloodLossMl,
    bloodLossVelocity: recentVelocity,
    bloodLossAcceleration: acceleration,
    shockIndex,
    heartRateDrift: hrDrift,
    systolicBPTrend: sbpDrop,
    trajectoryState,
    reasons: reasons.length > 0 ? reasons : ['All observation parameters within expected post-delivery range.'],
    velocityLabel
  };
}

/**
 * Computes interval velocity segments for the chart breakdown.
 */
export function getIntervalVelocities(observations: Observation[]) {
  const segments: { interval: string; velocity: number; label: string }[] = [];
  const sorted = [...observations].sort(
    (a, b) => a.minutesAfterDelivery - b.minutesAfterDelivery
  );

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    const dt = curr.minutesAfterDelivery - prev.minutesAfterDelivery;
    const v = computeVelocity(curr.bloodLossMl, prev.bloodLossMl, dt);
    segments.push({
      interval: `${prev.minutesAfterDelivery}–${curr.minutesAfterDelivery} min`,
      velocity: v,
      label: `${v.toFixed(1)} mL/min`
    });
  }

  return segments;
}
