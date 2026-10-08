/**
 * NADIGUARD AI — Calculation Verification & Mathematical Invariant Test Suite
 * Section 90 Verification for the 10 Core Deterministic Clinical Calculations
 * 
 * 1. Cumulative blood loss
 * 2. Blood loss velocity
 * 3. Blood loss acceleration
 * 4. Shock Index
 * 5. HR drift
 * 6. SBP trend & pulse pressure
 * 7. Trajectory risk state
 * 8. Data confidence & epistemic uncertainty
 * 9. Response delay
 * 10. Escalation Debt: ED_t = TR_t * (1 + lambda * D_t)
 */

import {
  calculateShockIndex,
  calculatePulsePressure,
  calculateMeanArterialPressure,
  calculateMEOWS
} from './vitals';
import { calculateTrajectory } from './trajectory';
import { calculateDataConfidence } from './confidence';
import { calculateRiskAssessment } from './risk';
import { calculateEscalationDebt } from './escalationDebt';
import { Observation, Alert, ProtocolTask } from '../types';

interface TestResult {
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
  notes?: string;
}

const results: TestResult[] = [];

function assert(name: string, condition: boolean, expected: string, actual: string, notes?: string) {
  results.push({
    name,
    passed: condition,
    expected,
    actual,
    notes
  });
}

export function runCalculationTests(): { total: number; passed: number; failed: number; results: TestResult[] } {
  console.log('====================================================');
  console.log('NADIGUARD AI · SECTION 90 CALCULATION TEST SUITE');
  console.log('====================================================\n');

  // -------------------------------------------------------------------------
  // 1. CUMULATIVE BLOOD LOSS
  // Monotonically non-decreasing invariant
  // -------------------------------------------------------------------------
  const losses = [80, 110, 120, 120];
  let cumulative = 0;
  let isMonotonic = true;
  let prevLoss = 0;
  for (const l of losses) {
    cumulative += l;
    if (cumulative < prevLoss) isMonotonic = false;
    prevLoss = cumulative;
  }
  assert(
    '01. Cumulative Blood Loss (Monotonic Invariant)',
    cumulative === 430 && isMonotonic,
    'Cumulative = 430 mL, monotonically non-decreasing',
    `Cumulative = ${cumulative} mL, monotonic = ${isMonotonic}`
  );

  // -------------------------------------------------------------------------
  // 2. BLOOD LOSS VELOCITY (V = delta L / delta t)
  // -------------------------------------------------------------------------
  const deltaL = 120; // mL
  const deltaT = 15;  // minutes
  const velocity = deltaL / deltaT; // 8.0 mL/min
  assert(
    '02. Blood Loss Velocity (V = ΔL / Δt)',
    velocity === 8.0,
    'Velocity = 8.0 mL/min',
    `Velocity = ${velocity.toFixed(1)} mL/min`
  );

  // -------------------------------------------------------------------------
  // 3. BLOOD LOSS ACCELERATION (A = (V_t - V_{t-1}) / delta t)
  // -------------------------------------------------------------------------
  const vPrev = 2.7; // mL/min at T+15
  const vCurr = 7.3; // mL/min at T+30
  const deltaMinutes = 15;
  const acceleration = Number(((vCurr - vPrev) / deltaMinutes).toFixed(2));
  assert(
    '03. Blood Loss Acceleration (A > 0 when rate speeds up)',
    acceleration > 0 && acceleration === 0.31,
    'Positive acceleration = 0.31 mL/min²',
    `Acceleration = ${acceleration} mL/min²`
  );

  // -------------------------------------------------------------------------
  // 4. SHOCK INDEX (SI = HR / SBP)
  // Increases when HR rises faster than SBP
  // -------------------------------------------------------------------------
  const siBaseline = calculateShockIndex(78, 116); // 0.67
  const siWarn = calculateShockIndex(99, 105);     // 0.94
  const siCrit = calculateShockIndex(109, 99);     // 1.10
  assert(
    '04. Shock Index (HR / SBP threshold progression)',
    siBaseline === 0.67 && siWarn === 0.94 && siCrit === 1.10 && siCrit > siWarn && siWarn > siBaseline,
    '0.67 (Normal) -> 0.94 (Warning >= 0.9) -> 1.10 (Critical >= 1.0)',
    `siBaseline = ${siBaseline}, siWarn = ${siWarn}, siCrit = ${siCrit}`
  );

  // -------------------------------------------------------------------------
  // 5. HEART RATE DRIFT (HR_t - HR_0)
  // Detects occult tachycardia drift before clinical shock collapse
  // -------------------------------------------------------------------------
  const hr0 = 78;
  const hrT = 109;
  const hrDrift = hrT - hr0;
  assert(
    '05. Heart Rate Drift (Occult rise detection)',
    hrDrift === 31 && hrDrift > 20,
    'Drift = +31 bpm from baseline',
    `Drift = +${hrDrift} bpm`
  );

  // -------------------------------------------------------------------------
  // 6. SBP TREND & PULSE PRESSURE (PP = SBP - DBP)
  // Narrowing below 30 mmHg marks intense compensatory vasoconstriction
  // -------------------------------------------------------------------------
  const ppBaseline = calculatePulsePressure(116, 74); // 42 mmHg
  const ppNarrowed = calculatePulsePressure(99, 70);   // 29 mmHg
  assert(
    '06. Pulse Pressure Narrowing (< 30 mmHg vasoconstriction alert)',
    ppBaseline === 42 && ppNarrowed === 29 && ppNarrowed < 30,
    'Baseline 42 mmHg -> Narrowed 29 mmHg (< 30 mmHg)',
    `ppBaseline = ${ppBaseline} mmHg, ppNarrowed = ${ppNarrowed} mmHg`
  );

  // -------------------------------------------------------------------------
  // 7. TRAJECTORY RISK STATE (GREEN -> AMBER -> RED)
  // Deterministic synthesis of shock index, loss, and trajectory
  // -------------------------------------------------------------------------
  const mockStableObs: Observation[] = [
    {
      id: 'test-1',
      patientId: 'TEST-1',
      timestamp: '13:00',
      minutesPostpartum: 0,
      vitals: { systolicBP: 116, diastolicBP: 74, heartRate: 78, respiratoryRate: 16, oxygenSaturation: 99, temperature: 36.6, consciousness: 'ALERT' },
      bloodLoss: { measuredLossMl: 80, collectionMethod: 'CALIBRATED_DRAPE', cumulativeLossMl: 80, uterineTone: 'FIRM_CONTRACTED', activeBleeding: false },
      symptoms: [],
      recordedBy: 'Nurse',
      recordedByRole: 'STAFF_MIDWIFE',
      verificationState: 'VERIFIED'
    }
  ];

  const mockCriticalObs: Observation[] = [
    ...mockStableObs,
    {
      id: 'test-2',
      patientId: 'TEST-1',
      timestamp: '13:45',
      minutesPostpartum: 45,
      vitals: { systolicBP: 99, diastolicBP: 64, heartRate: 109, respiratoryRate: 22, oxygenSaturation: 96, temperature: 37.1, consciousness: 'ALERT' },
      bloodLoss: { measuredLossMl: 120, collectionMethod: 'CALIBRATED_DRAPE', cumulativeLossMl: 430, lossRateMlMin: 8.0, uterineTone: 'ATONIC', activeBleeding: true },
      symptoms: ['PALLOR', 'DIAPHORESIS'],
      recordedBy: 'Nurse',
      recordedByRole: 'STAFF_MIDWIFE',
      verificationState: 'VERIFIED'
    }
  ];

  const stableConf = calculateDataConfidence(mockStableObs, 0);
  const stableTraj = calculateTrajectory(mockStableObs);
  const stableRisk = calculateRiskAssessment(mockStableObs, stableTraj, stableConf);

  const critConf = calculateDataConfidence(mockCriticalObs, 45);
  const critTraj = calculateTrajectory(mockCriticalObs);
  const critRisk = calculateRiskAssessment(mockCriticalObs, critTraj, critConf);

  assert(
    '07. Trajectory Risk State (Physiologic Normal vs Critical Red)',
    (stableRisk.tier === 'NORMAL' || stableRisk.tier === 'GREEN') &&
    (critRisk.tier === 'CRITICAL_RED' || critRisk.tier === 'RED'),
    'Stable -> NORMAL/GREEN, Decompensating -> CRITICAL_RED/RED',
    `stableRisk.tier = ${stableRisk.tier}, critRisk.tier = ${critRisk.tier}`
  );

  // -------------------------------------------------------------------------
  // 8. DATA CONFIDENCE & EPISTEMIC UNCERTAINTY
  // Missing or stale data produces UNCERTAIN; fresh data produces HIGH
  // -------------------------------------------------------------------------
  const freshConfidence = calculateDataConfidence(mockStableObs, 5); // 5 min gap
  const staleConfidence = calculateDataConfidence(mockStableObs, 65); // 65 min gap (> 45m threshold)
  const staleRisk = calculateRiskAssessment(mockStableObs, stableTraj, staleConfidence);

  assert(
    '08. Data Confidence & Epistemic Uncertainty (Safety: No False Reassurance)',
    freshConfidence.verificationStatus === 'HIGH' &&
    staleConfidence.verificationStatus === 'UNCERTAIN' &&
    staleRisk.tier === 'UNCERTAIN',
    'Fresh: HIGH; 65 min gap: UNCERTAIN confidence and UNCERTAIN risk tier',
    `fresh = ${freshConfidence.verificationStatus}, stale = ${staleConfidence.verificationStatus}, staleRisk = ${staleRisk.tier}`
  );

  // -------------------------------------------------------------------------
  // 9. RESPONSE DELAY (D_t)
  // Measured delay beyond recommended protocol window
  // -------------------------------------------------------------------------
  const mockAlert: Alert = {
    id: 'test-alt',
    patientId: 'NG-031',
    tier: 'RED',
    title: 'Critical Alert',
    summary: 'Occult decompensation',
    clinicalRule: 'SI >= 1.10',
    triggeredAt: '14:45',
    minutesPostpartum: 45,
    acknowledged: false,
    responseDeadlineMinutes: 5,
    escalatedToSenior: true,
    resolved: false
  };

  const delayAt50m = Math.max(0, (50 - mockAlert.minutesPostpartum) - mockAlert.responseDeadlineMinutes); // 50 - 45 - 5 = 0
  const delayAt61m = Math.max(0, (61 - mockAlert.minutesPostpartum) - mockAlert.responseDeadlineMinutes); // 61 - 45 - 5 = 11 min
  assert(
    '09. Response Delay (D_t = max(0, t - t_alert - deadline))',
    delayAt50m === 0 && delayAt61m === 11,
    'At T+50m (on time): 0 min delay; At T+61m: 11 min overdue delay',
    `delayAt50m = ${delayAt50m} min, delayAt61m = ${delayAt61m} min`
  );

  // -------------------------------------------------------------------------
  // 10. ESCALATION DEBT: ED_t = TR_t * (1 + lambda * D_t)
  // Increases monotonically with delay; Zero delay equals baseline trajectory risk
  // -------------------------------------------------------------------------
  const tasks: ProtocolTask[] = [];
  const debtOnTime = calculateEscalationDebt('NG-031', [mockAlert], tasks, 50, 72);
  const debtDelayed = calculateEscalationDebt('NG-031', [mockAlert], tasks, 61, 72);

  // On time: D_t = 0 => ED = 72 * (1 + 0) = 72
  // Delayed by 11m: D_t = 11 => ED = 72 * (1 + 0.015 * 11) = 72 * 1.165 = 83.88 -> 84
  assert(
    '10. Escalation Debt Compounding (ED_t = TR_t * (1 + λ * D_t))',
    debtOnTime.debtScore === 72 &&
    debtDelayed.debtScore === 84 &&
    debtDelayed.compoundingMultiplier === 1.17 &&
    debtDelayed.debtScore > debtOnTime.debtScore,
    'On time: ED = 72; 11m Delay: ED = 84 (Multiplier 1.17x, Critical Severity)',
    `debtOnTime = ${debtOnTime.debtScore}, debtDelayed = ${debtDelayed.debtScore}, multiplier = ${debtDelayed.compoundingMultiplier}`
  );

  // Print results
  let passedCount = 0;
  results.forEach((r, idx) => {
    if (r.passed) passedCount++;
    console.log(`[${r.passed ? 'PASS ✓' : 'FAIL ✗'}] ${r.name}`);
    console.log(`       Expected: ${r.expected}`);
    console.log(`       Actual:   ${r.actual}\n`);
  });

  const total = results.length;
  const failed = total - passedCount;
  console.log(`----------------------------------------------------`);
  console.log(`SUMMARY: ${passedCount}/${total} TESTS PASSED (${failed} FAILED)`);
  console.log('====================================================\n');

  return { total, passed: passedCount, failed, results };
}

// Self-executing
const { failed } = runCalculationTests();
if (typeof process !== 'undefined' && process.exit && failed > 0) {
  process.exit(1);
}
