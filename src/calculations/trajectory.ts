/**
 * NADIGUARD AI — Trajectory Intelligence Engine
 * 
 * Extracts temporal features from maternal observation streams.
 * Detects occult deterioration long before overt decompensation occurs.
 */

import { Observation, Trajectory, TrajectoryClass } from '../types';
import { calculateShockIndex, calculatePulsePressure, calculateMeanArterialPressure } from './vitals';

export function calculateTrajectory(observations: Observation[]): Trajectory {
  if (!observations || observations.length === 0) {
    return {
      trajectoryClass: 'DATA_GAP_UNCERTAIN',
      shockIndexVelocity: 0,
      pulsePressureNarrowing: 0,
      bloodLossAcceleration: 0,
      mapSlope: 0,
      projectedCompromiseMinutes: null,
      direction: 'STABLE',
      confidenceBandLower: 0,
      confidenceBandUpper: 0
    };
  }

  // Sort observations chronologically
  const sorted = [...observations].sort((a, b) => a.minutesPostpartum - b.minutesPostpartum);
  const latest = sorted[sorted.length - 1];
  const earliest = sorted[0];

  const currentSI = calculateShockIndex(latest.vitals.heartRate, latest.vitals.systolicBP);
  const currentPP = calculatePulsePressure(latest.vitals.systolicBP, latest.vitals.diastolicBP);
  const currentMAP = calculateMeanArterialPressure(latest.vitals.systolicBP, latest.vitals.diastolicBP);

  // If only 1 observation available, base on initial status
  if (sorted.length === 1) {
    const isHighSI = currentSI >= 0.9;
    const isLowPP = currentPP < 30;
    const initialClass: TrajectoryClass = isHighSI || isLowPP 
      ? 'OCCULT_DETERIORATION' 
      : 'STABLE_PHYSIOLOGIC';

    return {
      trajectoryClass: initialClass,
      shockIndexVelocity: 0,
      pulsePressureNarrowing: 0,
      bloodLossAcceleration: 0,
      mapSlope: 0,
      projectedCompromiseMinutes: isHighSI ? 30 : null,
      direction: isHighSI ? 'DRIFTING' : 'STABLE',
      confidenceBandLower: Math.max(0.4, currentSI - 0.15),
      confidenceBandUpper: currentSI + 0.15
    };
  }

  // Multi-point temporal feature extraction
  const prev = sorted[sorted.length - 2];
  const deltaMinutes = Math.max(1, latest.minutesPostpartum - prev.minutesPostpartum);
  const deltaHours = deltaMinutes / 60;

  const prevSI = calculateShockIndex(prev.vitals.heartRate, prev.vitals.systolicBP);
  const prevPP = calculatePulsePressure(prev.vitals.systolicBP, prev.vitals.diastolicBP);
  const prevMAP = calculateMeanArterialPressure(prev.vitals.systolicBP, prev.vitals.diastolicBP);

  // 1. Shock Index Velocity (delta SI / hour)
  const siVelocity = Number(((currentSI - prevSI) / deltaHours).toFixed(2));

  // 2. Pulse Pressure Narrowing (delta PP mmHg)
  const ppDelta = currentPP - prevPP; // negative means narrowing

  // 3. MAP Slope (mmHg / hour)
  const mapSlope = Number(((currentMAP - prevMAP) / deltaHours).toFixed(1));

  // 4. Blood Loss Velocity & Acceleration
  const prevLossRate = prev.bloodLoss.lossRateMlMin || 0;
  const currentLossRate = latest.bloodLoss.lossRateMlMin || 0;
  const bloodLossAcceleration = Number(((currentLossRate - prevLossRate) / deltaMinutes).toFixed(2));

  // 5. Total baseline drift
  const baselineSI = calculateShockIndex(earliest.vitals.heartRate, earliest.vitals.systolicBP);
  const totalSIDrift = currentSI - baselineSI;

  // 6. Classification Logic
  let trajectoryClass: TrajectoryClass = 'STABLE_PHYSIOLOGIC';
  let direction: Trajectory['direction'] = 'STABLE';
  let projectedMinutes: number | null = null;

  if (currentSI >= 1.1 || latest.vitals.systolicBP < 85 || latest.bloodLoss.cumulativeLossMl >= 1000) {
    trajectoryClass = 'OVERT_SHOCK';
    direction = 'CRITICAL_DIVERGENCE';
    projectedMinutes = 10;
  } else if (
    currentSI >= 0.88 || 
    siVelocity >= 0.3 || 
    (currentLossRate >= 4.0 && currentPP < 32) || 
    totalSIDrift >= 0.25
  ) {
    trajectoryClass = 'OCCULT_DETERIORATION';
    direction = siVelocity > 0.5 ? 'CRITICAL_DIVERGENCE' : 'DRIFTING';
    
    // Extrapolate time until Shock Index hits critical 1.1
    if (siVelocity > 0) {
      const remainingSIDistance = Math.max(0, 1.1 - currentSI);
      const hoursToCritical = remainingSIDistance / siVelocity;
      projectedMinutes = Math.max(5, Math.min(120, Math.round(hoursToCritical * 60)));
    } else {
      projectedMinutes = 45;
    }
  } else if (siVelocity <= -0.15 && currentLossRate < 1.0) {
    trajectoryClass = 'STABLE_PHYSIOLOGIC';
    direction = 'IMPROVING';
    projectedMinutes = null;
  } else {
    trajectoryClass = 'STABLE_PHYSIOLOGIC';
    direction = 'STABLE';
    projectedMinutes = null;
  }

  // Confidence interval bounds around current SI
  const uncertainty = Math.min(0.25, 0.05 + (deltaMinutes > 30 ? 0.12 : 0.02));
  const confidenceBandLower = Number(Math.max(0.4, currentSI - uncertainty).toFixed(2));
  const confidenceBandUpper = Number((currentSI + uncertainty).toFixed(2));

  return {
    trajectoryClass,
    shockIndexVelocity: siVelocity,
    pulsePressureNarrowing: ppDelta,
    bloodLossAcceleration,
    mapSlope,
    projectedCompromiseMinutes: projectedMinutes,
    direction,
    confidenceBandLower,
    confidenceBandUpper
  };
}
