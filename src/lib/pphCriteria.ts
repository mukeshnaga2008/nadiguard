/**
 * NADIGUARD AI — PPH Criteria Assessment Engine
 * 
 * Clinical Decision-Support Prototype Module.
 * Deterministic, explainable, and guideline-configurable criteria for
 * assessing postpartum haemorrhage (PPH) threshold criteria from patient observations.
 * 
 * IMPORTANT SAFETY NOTICE:
 * Guideline-configured prototype logic • Not clinically validated
 * This is a clinical decision-support prototype, not an autonomous diagnostic system.
 */

import { Observation, Patient } from '../types';

export type PPHStatus = 'YES' | 'NO' | 'REVIEW';

export interface PPHAssessment {
  status: PPHStatus;
  reasons: string[];
  evaluatedAt: string;
  dataComplete: boolean;
  cumulativeLossMl: number;
  shockIndex: number;
  heartRate: number;
  systolicBP: number;
  conditionMet: 'CONDITION_A' | 'CONDITION_B' | 'CONDITION_C' | 'CONDITION_D';
  safetyDisclaimer: string;
}

/**
 * Single Configurable Clinical Criteria Object
 * Keep clinical thresholds in ONE configuration object so they can later
 * be adapted to institutional or local guideline protocols.
 */
export const PPH_CONFIG = {
  // Condition A: High Blood Loss Major Threshold (mL)
  bloodLossThresholdMl: 500,

  // Condition B: Lower Blood Loss Threshold (mL) with abnormal vitals
  lowerBloodLossThresholdMl: 300,
  requireAbnormalVitalSignsForLowerThreshold: true,

  // Physiological Abnormal Thresholds
  shockIndexThreshold: 0.9,
  tachycardiaThresholdBpm: 100,
  hypotensionSbpThresholdMmHg: 90,
  narrowPulsePressureThresholdMmHg: 30,

  // Required clinical observation fields for data completeness
  requiredFields: ['cumulativeLossMl', 'heartRate', 'systolicBP'] as const,

  // Safety metadata
  label: 'Guideline-configured prototype logic • Not clinically validated'
};

/**
 * Checks if vital signs or symptoms satisfy the abnormal physiology criteria
 */
export function hasConcerningPhysiology(
  hr: number,
  sbp: number,
  dbp?: number,
  symptoms?: string[]
): { isAbnormal: boolean; triggers: string[] } {
  const triggers: string[] = [];

  const shockIndex = sbp > 0 ? hr / sbp : 0;
  if (shockIndex >= PPH_CONFIG.shockIndexThreshold) {
    triggers.push(`Shock Index elevated (${shockIndex.toFixed(2)} ≥ ${PPH_CONFIG.shockIndexThreshold})`);
  }

  if (hr >= PPH_CONFIG.tachycardiaThresholdBpm) {
    triggers.push(`Tachycardia present (${hr} bpm ≥ ${PPH_CONFIG.tachycardiaThresholdBpm})`);
  }

  if (sbp <= PPH_CONFIG.hypotensionSbpThresholdMmHg && sbp > 0) {
    triggers.push(`Hypotension present (SBP ${sbp} mmHg ≤ ${PPH_CONFIG.hypotensionSbpThresholdMmHg})`);
  }

  if (dbp !== undefined && sbp > 0) {
    const pulsePressure = sbp - dbp;
    if (pulsePressure <= PPH_CONFIG.narrowPulsePressureThresholdMmHg) {
      triggers.push(`Narrow pulse pressure (${pulsePressure} mmHg ≤ ${PPH_CONFIG.narrowPulsePressureThresholdMmHg})`);
    }
  }

  if (symptoms && symptoms.length > 0) {
    const criticalSymptoms = symptoms.filter((s) =>
      ['DIZZINESS', 'PALLOR', 'FAINTING', 'RESTLESSNESS', 'AIR_HUNGER'].includes(s.toUpperCase())
    );
    if (criticalSymptoms.length > 0) {
      triggers.push(`Clinical symptoms reported (${criticalSymptoms.join(', ')})`);
    }
  }

  return {
    isAbnormal: triggers.length > 0,
    triggers
  };
}

/**
 * Pure, deterministic evaluation of PPH Criteria from patient timeline observations
 */
export function evaluatePPHCriteria(
  observationsOrPatient: Observation[] | Patient | undefined | null,
  overrideEvaluationTime?: string
): PPHAssessment {
  const evaluatedAt = overrideEvaluationTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const disclaimer = 'Guideline-configured prototype logic • Not clinically validated • Clinician review required';

  // Extract observations array
  let observations: Observation[] = [];
  if (Array.isArray(observationsOrPatient)) {
    observations = observationsOrPatient;
  } else if (observationsOrPatient && 'observations' in observationsOrPatient) {
    observations = observationsOrPatient.observations || [];
  }

  // CONDITION C — INSUFFICIENT DATA
  if (!observations || observations.length === 0) {
    return {
      status: 'REVIEW',
      reasons: ['Required clinical observations are incomplete (no observations recorded).'],
      evaluatedAt,
      dataComplete: false,
      cumulativeLossMl: 0,
      shockIndex: 0,
      heartRate: 0,
      systolicBP: 0,
      conditionMet: 'CONDITION_C',
      safetyDisclaimer: disclaimer
    };
  }

  const latestObs = observations[observations.length - 1];
  const bloodLoss = latestObs.bloodLoss;
  const vitals = latestObs.vitals;

  // Verify completeness of required observations
  const hasLoss = bloodLoss && typeof bloodLoss.cumulativeLossMl === 'number';
  const hasHR = vitals && typeof vitals.heartRate === 'number' && vitals.heartRate > 0;
  const hasSBP = vitals && typeof vitals.systolicBP === 'number' && vitals.systolicBP > 0;

  if (!hasLoss || !hasHR || !hasSBP) {
    const missing: string[] = [];
    if (!hasLoss) missing.push('quantified cumulative blood loss');
    if (!hasHR) missing.push('heart rate');
    if (!hasSBP) missing.push('systolic blood pressure');

    return {
      status: 'REVIEW',
      reasons: [
        'Required clinical observations are incomplete.',
        `Missing parameters: ${missing.join(', ')}.`
      ],
      evaluatedAt,
      dataComplete: false,
      cumulativeLossMl: hasLoss ? bloodLoss.cumulativeLossMl : 0,
      shockIndex: 0,
      heartRate: hasHR ? vitals.heartRate : 0,
      systolicBP: hasSBP ? vitals.systolicBP : 0,
      conditionMet: 'CONDITION_C',
      safetyDisclaimer: disclaimer
    };
  }

  const cumulativeLossMl = bloodLoss.cumulativeLossMl;
  const hr = vitals.heartRate;
  const sbp = vitals.systolicBP;
  const dbp = vitals.diastolicBP;
  const shockIndex = sbp > 0 ? Number((hr / sbp).toFixed(2)) : 0;
  const symptoms = (latestObs.symptoms as string[]) || [];

  // CONDITION A — HIGH BLOOD LOSS
  // If cumulative postpartum blood loss reaches the configured major threshold (>= 500 mL)
  if (cumulativeLossMl >= PPH_CONFIG.bloodLossThresholdMl) {
    return {
      status: 'YES',
      reasons: [
        'Configured postpartum blood-loss criterion met.',
        `Cumulative blood loss (${cumulativeLossMl} mL) reaches major threshold (≥ ${PPH_CONFIG.bloodLossThresholdMl} mL).`
      ],
      evaluatedAt: latestObs.timestamp || evaluatedAt,
      dataComplete: true,
      cumulativeLossMl,
      shockIndex,
      heartRate: hr,
      systolicBP: sbp,
      conditionMet: 'CONDITION_A',
      safetyDisclaimer: disclaimer
    };
  }

  // CONDITION B — LOWER BLOOD LOSS + ABNORMAL PHYSIOLOGY
  // If blood loss reaches lower threshold (>= 300 mL) AND concerning physiological observations
  const physiology = hasConcerningPhysiology(hr, sbp, dbp, symptoms);
  if (cumulativeLossMl >= PPH_CONFIG.lowerBloodLossThresholdMl && physiology.isAbnormal) {
    return {
      status: 'YES',
      reasons: [
        'Configured blood-loss criterion with concerning physiological observations.',
        `Blood loss reaches lower threshold (${cumulativeLossMl} mL ≥ ${PPH_CONFIG.lowerBloodLossThresholdMl} mL).`,
        ...physiology.triggers
      ],
      evaluatedAt: latestObs.timestamp || evaluatedAt,
      dataComplete: true,
      cumulativeLossMl,
      shockIndex,
      heartRate: hr,
      systolicBP: sbp,
      conditionMet: 'CONDITION_B',
      safetyDisclaimer: disclaimer
    };
  }

  // Check if observations are borderline or incomplete for review
  if (cumulativeLossMl >= PPH_CONFIG.lowerBloodLossThresholdMl && !physiology.isAbnormal) {
    // Blood loss reached 300mL but vitals are normal so far — clinical reassessment recommended
    return {
      status: 'REVIEW',
      reasons: [
        'Clinical review required: Blood loss reached secondary surveillance threshold (≥ 300 mL).',
        `Current vitals are compensated (Shock Index: ${shockIndex}), but close monitoring is required.`
      ],
      evaluatedAt: latestObs.timestamp || evaluatedAt,
      dataComplete: true,
      cumulativeLossMl,
      shockIndex,
      heartRate: hr,
      systolicBP: sbp,
      conditionMet: 'CONDITION_C',
      safetyDisclaimer: disclaimer
    };
  }

  // CONDITION D — CRITERIA NOT MET
  // If sufficient information is available and none of configured criteria are met
  return {
    status: 'NO',
    reasons: [
      'Current observations do not meet the configured PPH criteria.',
      `Cumulative blood loss (${cumulativeLossMl} mL < ${PPH_CONFIG.lowerBloodLossThresholdMl} mL) within expected range.`,
      `Physiological parameters remain compensated (HR: ${hr} bpm, SBP: ${sbp} mmHg, Shock Index: ${shockIndex}).`
    ],
    evaluatedAt: latestObs.timestamp || evaluatedAt,
    dataComplete: true,
    cumulativeLossMl,
    shockIndex,
    heartRate: hr,
    systolicBP: sbp,
    conditionMet: 'CONDITION_D',
    safetyDisclaimer: disclaimer
  };
}
