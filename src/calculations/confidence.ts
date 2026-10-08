/**
 * NADIGUARD AI — Data Confidence Engine
 * 
 * Core safety principle:
 * “No reliable data means no false confidence.”
 * Never allow missing critical information to silently produce reassuring Green status.
 * The state engine explicitly supports: HIGH, MEDIUM, LOW, UNCERTAIN.
 */

import { Observation, DataConfidence, DataConfidenceLevel, DataVariableStatus } from '../types';

export function calculateDataConfidence(
  observations: Observation[],
  currentPostpartumMinutes: number
): DataConfidence {
  // If zero observations, immediate UNCERTAIN state
  if (!observations || observations.length === 0) {
    const defaultVariables: DataVariableStatus[] = [
      { name: 'Blood Pressure', category: 'BLOOD_PRESSURE', status: 'MISSING' },
      { name: 'Heart Rate', category: 'HEART_RATE', status: 'MISSING' },
      { name: 'Quantified Blood Loss', category: 'BLOOD_LOSS', status: 'MISSING' },
      { name: 'Symptom Assessment', category: 'SYMPTOMS', status: 'MISSING' },
      { name: 'Observation Interval', category: 'TIMING', status: 'MISSING' }
    ];

    return {
      overallScore: 0,
      gapMinutes: currentPostpartumMinutes,
      missingVariables: ['Blood Pressure', 'Heart Rate', 'Blood Loss', 'Uterine Tone'],
      recencyPenalty: 100,
      sensorReliability: 0,
      uncertaintyBandWidth: 0.9,
      verificationStatus: 'UNCERTAIN',
      variables: defaultVariables,
      recommendationPrompt: 'Repeat assessment required before relying on the current trajectory estimate. Zero baseline records found.'
    };
  }

  const sorted = [...observations].sort((a, b) => a.minutesPostpartum - b.minutesPostpartum);
  const latest = sorted[sorted.length - 1];

  // Calculate elapsed time gap since last verified bedside vitals
  const gapMinutes = Math.max(0, currentPostpartumMinutes - latest.minutesPostpartum);
  
  let score = 100;
  const missingVariables: string[] = [];
  let recencyPenalty = 0;

  // Variables breakdown
  const variables: DataVariableStatus[] = [];

  // 1. Blood Pressure evaluation
  const bpStale = gapMinutes > 30;
  variables.push({
    name: 'Blood Pressure',
    category: 'BLOOD_PRESSURE',
    status: bpStale ? 'STALE' : 'AVAILABLE',
    valueDisplay: `${latest.vitals.systolicBP}/${latest.vitals.diastolicBP} mmHg`,
    minutesAgo: gapMinutes
  });
  if (bpStale) {
    score -= Math.min(35, gapMinutes * 0.8);
    missingVariables.push('Current Blood Pressure (Stale)');
  }

  // 2. Heart Rate evaluation
  variables.push({
    name: 'Heart Rate',
    category: 'HEART_RATE',
    status: gapMinutes > 30 ? 'STALE' : 'AVAILABLE',
    valueDisplay: `${latest.vitals.heartRate} bpm`,
    minutesAgo: gapMinutes
  });

  // 3. Blood Loss quantification method & recency
  const isVisualEstimate = latest.bloodLoss.collectionMethod === 'VISUAL_ESTIMATE';
  variables.push({
    name: 'Blood Loss Assessment',
    category: 'BLOOD_LOSS',
    status: isVisualEstimate ? 'INCONSISTENT' : gapMinutes > 35 ? 'STALE' : 'AVAILABLE',
    valueDisplay: `${latest.bloodLoss.cumulativeLossMl} mL (${latest.bloodLoss.collectionMethod.replace('_', ' ')})`,
    minutesAgo: gapMinutes
  });
  if (isVisualEstimate) {
    score -= 25;
    missingVariables.push('Calibrated blood loss (visual estimate has known ±40% error margin)');
  }

  // 4. Missing respiratory rate or SpO2
  if (!latest.vitals.respiratoryRate) {
    score -= 15;
    missingVariables.push('Respiratory rate');
  }
  if (!latest.vitals.oxygenSaturation) {
    score -= 10;
    missingVariables.push('Oxygen saturation (SpO2)');
  }

  // 5. Prolonged observation silence penalty (>45m)
  if (gapMinutes > 45) {
    recencyPenalty = Math.min(60, Math.round((gapMinutes - 45) * 1.5) + 25);
    score -= recencyPenalty;
  }

  const overallScore = Math.max(0, Math.min(100, Math.round(score)));

  // State determination: HIGH | MEDIUM | LOW | UNCERTAIN
  // Critical safety rule: If gap > 45m or score < 40 or visual estimate with data gap, state MUST be UNCERTAIN
  let verificationStatus: DataConfidenceLevel = 'HIGH';
  if (gapMinutes >= 45 || overallScore < 45 || isVisualEstimate && gapMinutes > 25) {
    verificationStatus = 'UNCERTAIN';
  } else if (overallScore < 70 || gapMinutes > 25) {
    verificationStatus = 'LOW';
  } else if (overallScore < 85 || gapMinutes > 15) {
    verificationStatus = 'MEDIUM';
  } else {
    verificationStatus = 'HIGH';
  }

  const uncertaintyBandWidth = Number(((100 - overallScore) / 100 * 0.5 + 0.05).toFixed(2));

  let recommendationPrompt = 'All required observations available. High confidence in trajectory projection.';
  if (verificationStatus === 'UNCERTAIN') {
    recommendationPrompt = 'Repeat assessment required before relying on the current trajectory estimate. Missing or stale data produces UNCERTAIN status.';
  } else if (verificationStatus === 'LOW') {
    recommendationPrompt = 'Bedside vital signs verification overdue. Re-check BP and calibrated drape to narrow uncertainty bounds.';
  } else if (verificationStatus === 'MEDIUM') {
    recommendationPrompt = 'Next scheduled postpartum vital check due within 10 minutes.';
  }

  return {
    overallScore,
    gapMinutes,
    missingVariables,
    recencyPenalty,
    sensorReliability: 96,
    uncertaintyBandWidth,
    verificationStatus,
    variables,
    recommendationPrompt
  };
}
