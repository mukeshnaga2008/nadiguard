/**
 * NADIGUARD AI — Vitals & Hemodynamic Calculations
 * 
 * Safety Notice: Research/simulation calculations based on established obstetric
 * physiological concepts (Shock Index, MEOWS, MAP, Pulse Pressure).
 * Not clinically certified.
 */

import { VitalSign } from '../types';

export interface MEOWSTrigger {
  parameter: string;
  value: number | string;
  severity: 'YELLOW' | 'RED';
  description: string;
}

export interface MEOWSResult {
  score: number;
  triggers: MEOWSTrigger[];
  hasRedTrigger: boolean;
  yellowTriggerCount: number;
}

/**
 * Shock Index = Heart Rate / Systolic Blood Pressure
 * Normal postpartum baseline: 0.55 - 0.70
 * > 0.9: Early warning threshold for occult hypovolemia
 * > 1.0: Severe shock threshold requiring immediate escalation
 */
export function calculateShockIndex(hr: number, sbp: number): number {
  if (!sbp || sbp <= 0) return 0;
  return Number((hr / sbp).toFixed(2));
}

/**
 * Pulse Pressure = Systolic BP - Diastolic BP
 * Normal: 35 - 50 mmHg
 * < 30 mmHg: Narrowing pulse pressure, early sign of compensatory vasoconstriction
 */
export function calculatePulsePressure(sbp: number, dbp: number): number {
  return Math.max(0, sbp - dbp);
}

/**
 * Mean Arterial Pressure (MAP) = Diastolic BP + 1/3 (Systolic BP - Diastolic BP)
 * Target postpartum: >= 65 mmHg
 */
export function calculateMeanArterialPressure(sbp: number, dbp: number): number {
  return Number((dbp + (sbp - dbp) / 3).toFixed(1));
}

/**
 * Modified Early Obstetric Warning Score (MEOWS)
 * Research implementation of standard obstetric early warning thresholds.
 */
export function calculateMEOWS(vitals: VitalSign): MEOWSResult {
  const triggers: MEOWSTrigger[] = [];
  let score = 0;

  // 1. Systolic Blood Pressure
  if (vitals.systolicBP >= 160) {
    score += 3;
    triggers.push({
      parameter: 'Systolic BP',
      value: vitals.systolicBP,
      severity: 'RED',
      description: 'Severe systolic hypertension (≥160 mmHg)'
    });
  } else if (vitals.systolicBP >= 140) {
    score += 2;
    triggers.push({
      parameter: 'Systolic BP',
      value: vitals.systolicBP,
      severity: 'YELLOW',
      description: 'Moderate systolic hypertension (140-159 mmHg)'
    });
  } else if (vitals.systolicBP < 90) {
    score += 3;
    triggers.push({
      parameter: 'Systolic BP',
      value: vitals.systolicBP,
      severity: 'RED',
      description: 'Hypotension (<90 mmHg)'
    });
  } else if (vitals.systolicBP < 100) {
    score += 1;
    triggers.push({
      parameter: 'Systolic BP',
      value: vitals.systolicBP,
      severity: 'YELLOW',
      description: 'Borderline low systolic BP (90-99 mmHg)'
    });
  }

  // 2. Diastolic Blood Pressure
  if (vitals.diastolicBP >= 110) {
    score += 3;
    triggers.push({
      parameter: 'Diastolic BP',
      value: vitals.diastolicBP,
      severity: 'RED',
      description: 'Severe diastolic hypertension (≥110 mmHg)'
    });
  } else if (vitals.diastolicBP >= 90) {
    score += 2;
    triggers.push({
      parameter: 'Diastolic BP',
      value: vitals.diastolicBP,
      severity: 'YELLOW',
      description: 'Moderate diastolic hypertension (90-109 mmHg)'
    });
  }

  // 3. Heart Rate
  if (vitals.heartRate >= 120) {
    score += 3;
    triggers.push({
      parameter: 'Heart Rate',
      value: vitals.heartRate,
      severity: 'RED',
      description: 'Marked tachycardia (≥120 bpm)'
    });
  } else if (vitals.heartRate >= 100) {
    score += 2;
    triggers.push({
      parameter: 'Heart Rate',
      value: vitals.heartRate,
      severity: 'YELLOW',
      description: 'Mild tachycardia (100-119 bpm)'
    });
  } else if (vitals.heartRate < 50) {
    score += 2;
    triggers.push({
      parameter: 'Heart Rate',
      value: vitals.heartRate,
      severity: 'YELLOW',
      description: 'Bradycardia (<50 bpm)'
    });
  }

  // 4. Respiratory Rate
  if (vitals.respiratoryRate >= 25) {
    score += 3;
    triggers.push({
      parameter: 'Respiratory Rate',
      value: vitals.respiratoryRate,
      severity: 'RED',
      description: 'Tachypnea (≥25 bpm)'
    });
  } else if (vitals.respiratoryRate >= 21) {
    score += 1;
    triggers.push({
      parameter: 'Respiratory Rate',
      value: vitals.respiratoryRate,
      severity: 'YELLOW',
      description: 'Elevated RR (21-24 bpm)'
    });
  } else if (vitals.respiratoryRate < 10) {
    score += 3;
    triggers.push({
      parameter: 'Respiratory Rate',
      value: vitals.respiratoryRate,
      severity: 'RED',
      description: 'Bradypnea (<10 bpm)'
    });
  }

  // 5. Oxygen Saturation
  if (vitals.oxygenSaturation < 95) {
    score += 3;
    triggers.push({
      parameter: 'SpO2',
      value: `${vitals.oxygenSaturation}%`,
      severity: 'RED',
      description: 'Hypoxemia (<95%)'
    });
  }

  // 6. Consciousness (AVPU)
  if (vitals.consciousness !== 'ALERT') {
    score += 3;
    triggers.push({
      parameter: 'Consciousness',
      value: vitals.consciousness,
      severity: 'RED',
      description: 'Depressed sensorium (Voice / Pain / Unresponsive)'
    });
  }

  const hasRedTrigger = triggers.some(t => t.severity === 'RED');
  const yellowTriggerCount = triggers.filter(t => t.severity === 'YELLOW').length;

  return {
    score,
    triggers,
    hasRedTrigger,
    yellowTriggerCount
  };
}
