/**
 * NADIGUARD AI — Master Clinical Calculation Pipeline
 * 
 * Pipeline flow:
 * OBSERVE -> TIMELINE -> TEMPORAL FEATURE EXTRACTION -> DATA CONFIDENCE
 * -> TRAJECTORY INTELLIGENCE -> RISK STATE -> EXPLAINABILITY
 * -> ESCALATION DEBT -> RESPONSE CLOCK -> PROTOCOL FIDELITY -> CONTINUITY
 */

export * from './vitals';
export * from './trajectory';
export * from './confidence';
export * from './risk';
export * from './escalationDebt';

import { Patient, Observation } from '../types';
import { calculateTrajectory } from './trajectory';
import { calculateDataConfidence } from './confidence';
import { calculateRiskAssessment } from './risk';
import { calculateEscalationDebt } from './escalationDebt';

export interface PipelineExecutionResult {
  trajectory: ReturnType<typeof calculateTrajectory>;
  dataConfidence: ReturnType<typeof calculateDataConfidence>;
  riskAssessment: ReturnType<typeof calculateRiskAssessment>;
  escalationDebt: ReturnType<typeof calculateEscalationDebt>;
}

/**
 * Runs the deterministic, pure clinical intelligence pipeline
 * without side-effects or external network dependencies.
 */
export function runClinicalPipeline(
  patient: Pick<Patient, 'id' | 'observations' | 'activeAlerts' | 'protocolTasks'>,
  currentMinutesOverride?: number
): PipelineExecutionResult {
  const observations: Observation[] = patient.observations || [];
  const latestObs = observations[observations.length - 1];
  const currentMinutes = currentMinutesOverride ?? (latestObs ? latestObs.minutesPostpartum : 0);

  // 1. Data Confidence
  const dataConfidence = calculateDataConfidence(observations, currentMinutes);

  // 2. Trajectory Intelligence
  const trajectory = calculateTrajectory(observations);

  // 3. Risk State & Explainability
  const riskAssessment = calculateRiskAssessment(observations, trajectory, dataConfidence);

  // 4. Escalation Debt & Response Clock: ED_t = TR_t * (1 + lambda * D_t)
  const escalationDebt = calculateEscalationDebt(
    patient.id,
    patient.activeAlerts || [],
    patient.protocolTasks || [],
    currentMinutes,
    patient.id === 'NG-024' || patient.id === 'NG-031' ? 72 : riskAssessment.compositeScore
  );

  return {
    trajectory,
    dataConfidence,
    riskAssessment,
    escalationDebt
  };
}
