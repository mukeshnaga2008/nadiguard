/**
 * NADIGUARD AI — Escalation Debt Engine
 * 
 * Signature: "When deterioration outpaces response."
 * 
 * Mathematical Formulation:
 * ED_t = TR_t * (1 + lambda * D_t)
 * 
 * TR_t: prototype trajectory risk (0 - 100)
 * D_t: documented response delay (minutes elapsed beyond recommended window)
 * lambda: prototype coefficient (e.g. 0.015)
 * 
 * IMPORTANT SAFETY POSITION:
 * CONCEPTUAL PROTOTYPE METRIC · NOT CLINICALLY VALIDATED
 */

import { Alert, ProtocolTask, EscalationDebt, DebtSeverity } from '../types';

export function calculateEscalationDebt(
  patientId: string,
  alerts: Alert[],
  protocolTasks: ProtocolTask[],
  currentPostpartumMinutes: number,
  baseTrajectoryRisk: number = 72
): EscalationDebt {
  const activeUnacknowledgedAlerts = alerts.filter(a => !a.acknowledged && !a.resolved);
  const overdueProtocolTasks = protocolTasks.filter(t => !t.completed && t.overdue);

  // 1. Calculate documented response delay (D_t) in minutes
  let maxAlertDelayMinutes = 0;
  activeUnacknowledgedAlerts.forEach(alert => {
    const elapsedSinceTrigger = Math.max(0, currentPostpartumMinutes - alert.minutesPostpartum);
    const overdue = Math.max(0, elapsedSinceTrigger - alert.responseDeadlineMinutes);
    if (overdue > maxAlertDelayMinutes) {
      maxAlertDelayMinutes = overdue;
    }
  });

  // Check overdue protocol task delay
  const taskDelay = overdueProtocolTasks.length > 0 ? overdueProtocolTasks.length * 5 : 0;
  const totalMinutesOverdue = Math.max(maxAlertDelayMinutes, taskDelay);

  // 2. Parameters for Escalation Debt formula: ED_t = TR_t * (1 + lambda * D_t)
  const trajectoryRisk = baseTrajectoryRisk;
  const lambdaCoefficient = 0.015;
  const delayMinutes = totalMinutesOverdue;

  // Formula application
  const rawED = trajectoryRisk * (1 + lambdaCoefficient * delayMinutes);
  const debtScore = Math.min(100, Math.round(rawED));

  // Compounding risk multiplier
  const compoundingMultiplier = Number((1.0 + lambdaCoefficient * delayMinutes).toFixed(2));

  // Determine severity tier
  let severity: DebtSeverity = 'NONE';
  if (debtScore >= 80 || delayMinutes >= 15) {
    severity = 'CRITICAL';
  } else if (debtScore >= 65 || delayMinutes >= 10) {
    severity = 'SEVERE';
  } else if (debtScore >= 50 || delayMinutes >= 5) {
    severity = 'MODERATE';
  } else if (debtScore > 0 || delayMinutes > 0) {
    severity = 'LOW';
  }

  // Response status
  let responseStatus = 'ON SCHEDULE';
  if (totalMinutesOverdue > 0) {
    responseStatus = overdueProtocolTasks.some(t => t.id === 'pph-t1' || t.id === 'pph-t3')
      ? 'REASSESSMENT OVERDUE'
      : 'ACTION WINDOW CLOSING';
  }

  // Dynamic Debt Progression Timeline (showing 3 sequential snapshots)
  // E.g. for NG-024: 48 -> 67 -> 84 as delay accumulated
  const debtTimeline: number[] = [
    Math.max(20, Math.round(trajectoryRisk * 0.65)),
    Math.max(35, Math.round(trajectoryRisk * 0.9)),
    debtScore
  ];

  let mitigatingActionPending = 'Protocols on schedule. No escalation debt.';
  if (severity === 'CRITICAL') {
    mitigatingActionPending = 'CRITICAL RESPONSE DELAY: Immediate Senior Obstetrician code blue and rapid response team dispatch required.';
  } else if (severity === 'SEVERE') {
    mitigatingActionPending = 'MANDATORY ACTION OVERDUE: Acknowledge alert, administer 2nd-line uterotonic/IV bolus, and assign dedicated response lead.';
  } else if (severity === 'MODERATE') {
    mitigatingActionPending = 'Action window closing: Bedside midwife review and repeat vital signs due immediately.';
  } else if (severity === 'LOW') {
    mitigatingActionPending = 'Pending acknowledgement of active clinical notice.';
  }

  return {
    patientId,
    trajectoryRisk,
    responseDelayMinutes: delayMinutes,
    lambdaCoefficient,
    debtScore,
    debtTimeline,
    totalMinutesOverdue,
    severity,
    compoundingMultiplier,
    responseStatus,
    overdueTasks: overdueProtocolTasks,
    mitigatingActionPending
  };
}
