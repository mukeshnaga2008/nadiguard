/**
 * NADIGUARD AI — Risk State & Explainability Engine
 * 
 * Synthesizes multi-stream hemodynamic, trajectory, and confidence signals
 * into an interpretable risk tier with transparent, weighted causal drivers.
 */

import { Observation, Trajectory, RiskAssessment, RiskTier, ExplainabilityFactor, DataConfidence } from '../types';
import { calculateMEOWS, calculateShockIndex, calculatePulsePressure, calculateMeanArterialPressure } from './vitals';

export function calculateRiskAssessment(
  observations: Observation[],
  trajectory: Trajectory,
  confidence: DataConfidence,
  timeString: string = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
): RiskAssessment {
  if (!observations || observations.length === 0) {
    return {
      compositeScore: 10,
      tier: 'NORMAL',
      meowsScore: 0,
      shockIndex: 0.6,
      pulsePressure: 40,
      meanArterialPressure: 85,
      primaryDrivers: [],
      secondaryDrivers: [],
      reassessmentWindowMinutes: 15,
      lastAssessedAt: timeString
    };
  }

  const latest = observations[observations.length - 1];
  const meows = calculateMEOWS(latest.vitals);
  const si = calculateShockIndex(latest.vitals.heartRate, latest.vitals.systolicBP);
  const pp = calculatePulsePressure(latest.vitals.systolicBP, latest.vitals.diastolicBP);
  const map = calculateMeanArterialPressure(latest.vitals.systolicBP, latest.vitals.diastolicBP);

  let rawScore = 0;
  const drivers: ExplainabilityFactor[] = [];

  // 1. Shock Index Driver
  if (si >= 1.1) {
    rawScore += 40;
    drivers.push({
      id: 'drv-si-crit',
      factor: `Critical Shock Index (${si})`,
      weight: 0.40,
      direction: 'ELEVATING',
      clinicalRationale: 'Heart rate significantly exceeds systolic BP, indicating severe occult hypovolemic shock.'
    });
  } else if (si >= 0.9) {
    rawScore += 25;
    drivers.push({
      id: 'drv-si-warn',
      factor: `Elevated Shock Index (${si})`,
      weight: 0.28,
      direction: 'ELEVATING',
      clinicalRationale: 'Tachycardia with compensated systolic BP signals early occult hypovolemia prior to BP collapse.'
    });
  } else if (si < 0.7) {
    rawScore += 0;
    drivers.push({
      id: 'drv-si-norm',
      factor: `Reassuring Shock Index (${si})`,
      weight: 0.15,
      direction: 'ATTENUATING',
      clinicalRationale: 'Cardiovascular compensatory reserve intact within expected postpartum baseline.'
    });
  }

  // 2. Trajectory Dynamics Driver
  if (trajectory.shockIndexVelocity >= 0.3) {
    rawScore += 20;
    drivers.push({
      id: 'drv-traj-vel',
      factor: `Accelerating SI Drift (+${trajectory.shockIndexVelocity}/hr)`,
      weight: 0.22,
      direction: 'ELEVATING',
      clinicalRationale: 'Rapid rate of hemodynamic deterioration outpaces normal physiological adaptation.'
    });
  }

  // 3. Pulse Pressure Narrowing
  if (pp < 30) {
    rawScore += 18;
    drivers.push({
      id: 'drv-pp-narrow',
      factor: `Narrowed Pulse Pressure (${pp} mmHg)`,
      weight: 0.18,
      direction: 'ELEVATING',
      clinicalRationale: 'Diminished stroke volume accompanied by intense peripheral vasoconstriction.'
    });
  }

  // 4. Cumulative Blood Loss & Velocity
  const cumulativeLoss = latest.bloodLoss.cumulativeLossMl;
  if (cumulativeLoss >= 1000) {
    rawScore += 35;
    drivers.push({
      id: 'drv-qbl-sev',
      factor: `Postpartum Hemorrhage (${cumulativeLoss} mL)`,
      weight: 0.35,
      direction: 'ELEVATING',
      clinicalRationale: 'Blood loss exceeds major PPH threshold requiring rapid multi-disciplinary protocol execution.'
    });
  } else if (cumulativeLoss >= 500) {
    rawScore += 18;
    drivers.push({
      id: 'drv-qbl-mod',
      factor: `Excess Blood Loss (${cumulativeLoss} mL)`,
      weight: 0.20,
      direction: 'ELEVATING',
      clinicalRationale: 'Cumulative blood loss exceeds physiologic postpartum threshold; uterotonic response indicated.'
    });
  }

  // 5. Uterine Tone
  if (latest.bloodLoss.uterineTone === 'ATONIC' || latest.bloodLoss.uterineTone === 'BOGGY_RELAXED') {
    rawScore += 12;
    drivers.push({
      id: 'drv-ut-tone',
      factor: 'Uterine Atony / Boggy Fundus',
      weight: 0.15,
      direction: 'ELEVATING',
      clinicalRationale: 'Myometrial relaxation is the primary etiology of early postpartum hemorrhage.'
    });
  }

  // 6. MEOWS Component
  if (meows.hasRedTrigger) {
    rawScore += 25;
    drivers.push({
      id: 'drv-meows-red',
      factor: `MEOWS Red Trigger (Score: ${meows.score})`,
      weight: 0.25,
      direction: 'ELEVATING',
      clinicalRationale: 'Extreme vital sign threshold breach requiring immediate obstetrician presence.'
    });
  } else if (meows.score >= 2) {
    rawScore += 12;
    drivers.push({
      id: 'drv-meows-yellow',
      factor: `MEOWS Trigger (Score: ${meows.score})`,
      weight: 0.12,
      direction: 'ELEVATING',
      clinicalRationale: 'Multiple borderline physiological parameters compounding maternal vulnerability.'
    });
  }

  // 7. Symptoms (Epigastric pain, headache, diaphoresis)
  if (latest.symptoms && latest.symptoms.length > 0) {
    if (latest.symptoms.includes('DIAPHORESIS') || latest.symptoms.includes('AIR_HUNGER')) {
      rawScore += 10;
      drivers.push({
        id: 'drv-symp-shock',
        factor: 'Autonomic Symptoms (Diaphoresis / Air hunger)',
        weight: 0.10,
        direction: 'ELEVATING',
        clinicalRationale: 'Sympathetic hyperactivity indicating advanced compensatory circulatory failure.'
      });
    }
    if (latest.symptoms.includes('SEVERE_HEADACHE') || latest.symptoms.includes('VISUAL_DISTURBANCE')) {
      rawScore += 15;
      drivers.push({
        id: 'drv-symp-preeclamp',
        factor: 'Neurological Symptoms (Headache / Scotomata)',
        weight: 0.16,
        direction: 'ELEVATING',
        clinicalRationale: 'Cerebral vascular irritability indicative of severe preeclampsia or impending eclampsia.'
      });
    }
  }

  // 8. Confidence Penalty (Uncertainty raises evaluation priority)
  if (confidence.verificationStatus === 'UNCERTAIN') {
    rawScore += 15;
    drivers.push({
      id: 'drv-conf-gap',
      factor: `Prolonged Observation Gap (${confidence.gapMinutes} min)`,
      weight: 0.14,
      direction: 'ELEVATING',
      clinicalRationale: 'High epistemic uncertainty prevents safe de-escalation; urgent bedside check required.'
    });
  }

  // Normalize composite score 0-100
  const compositeScore = Math.max(0, Math.min(100, rawScore));

  // Determine Risk Tier
  let tier: RiskTier = 'NORMAL';
  let reassessmentWindowMinutes = 30;

  if (confidence.verificationStatus === 'UNCERTAIN') {
    tier = 'UNCERTAIN';
    reassessmentWindowMinutes = 15;
  } else if (compositeScore >= 60 || si >= 1.1 || meows.hasRedTrigger) {
    tier = 'CRITICAL_RED';
    reassessmentWindowMinutes = 5;
  } else if (compositeScore >= 32 || si >= 0.88 || meows.score >= 2) {
    tier = 'ESCALATE_AMBER';
    reassessmentWindowMinutes = 15;
  } else if (compositeScore >= 18) {
    tier = 'EVALUATING';
    reassessmentWindowMinutes = 20;
  } else {
    tier = 'NORMAL';
    reassessmentWindowMinutes = 30;
  }

  // Sort drivers by weight descending
  const sortedDrivers = [...drivers].sort((a, b) => b.weight - a.weight);
  const primaryDrivers = sortedDrivers.slice(0, 3);
  const secondaryDrivers = sortedDrivers.slice(3, 7);

  return {
    compositeScore,
    tier,
    meowsScore: meows.score,
    shockIndex: si,
    pulsePressure: pp,
    meanArterialPressure: map,
    primaryDrivers,
    secondaryDrivers,
    reassessmentWindowMinutes,
    lastAssessedAt: timeString
  };
}
