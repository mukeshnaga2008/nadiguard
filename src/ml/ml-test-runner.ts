// NadiGuard AI — ML Subsystem Verification Runner
import { MLTrajectoryPipeline } from './pipeline';
import { GradientBoostedTrajectoryModel } from './gradientBoostingModel';
import { RawObservationInput } from './types';

console.log('====================================================');
console.log('NADIGUARD AI · ML TRAJECTORY PIPELINE TEST');
console.log('====================================================');

// Test 1: Longitudinal series for NG-024 (Decompensating)
const seriesNG024: RawObservationInput[] = [
  { timestamp: '2026-10-08T10:00:00Z', bloodLossMl: 80, heartRate: 78, systolicBP: 116, diastolicBP: 74, symptoms: [] },
  { timestamp: '2026-10-08T10:15:00Z', bloodLossMl: 190, heartRate: 89, systolicBP: 111, diastolicBP: 72, symptoms: ['weakness'] },
  { timestamp: '2026-10-08T10:30:00Z', bloodLossMl: 310, heartRate: 99, systolicBP: 105, diastolicBP: 68, symptoms: ['weakness', 'dizziness'] },
  { timestamp: '2026-10-08T10:45:00Z', bloodLossMl: 430, heartRate: 109, systolicBP: 99, diastolicBP: 64, symptoms: ['weakness', 'dizziness', 'pallor'] }
];

const pred1 = MLTrajectoryPipeline.processPatientTrajectory(seriesNG024, 60, 78, 116);

console.log(`[ML PREDICTION] NG-024 (60 min postpartum)`);
console.log(`  Trajectory Risk Score: ${pred1.mlPrediction.trajectoryScore} (0 to 100)`);
console.log(`  Risk State:            ${pred1.riskState} (${pred1.stateLabel})`);
console.log(`  Confidence Status:     ${pred1.dataConfidence.status} (${pred1.dataConfidence.overallScore}% score)`);
console.log(`  Primary Driver:        ${pred1.whatChanged?.primaryDriver}`);
console.log(`  Secondary Drivers:     ${pred1.whatChanged?.secondaryDrivers.join(', ')}`);
console.log(`  Top ML Drivers:        ${pred1.mlPrediction.topDrivers.join(', ')}`);

if (pred1.mlPrediction.trajectoryScore > 50 && (pred1.riskState === 'RED' || pred1.riskState === 'AMBER')) {
  console.log('[PASS ✓] ML Trajectory Risk correctly identified rapid deterioration trajectory.');
} else {
  console.error('[FAIL ✗] ML prediction did not match expectation.');
}

// Test 2: Epistemic Uncertainty Safety Override (Stale data at 120 min)
const seriesStale: RawObservationInput[] = [
  { timestamp: '2026-10-08T08:00:00Z', bloodLossMl: 50, heartRate: 72, systolicBP: 120, diastolicBP: 80, symptoms: [] }
];

const pred2 = MLTrajectoryPipeline.processPatientTrajectory(seriesStale, 120, 72, 120);
console.log('\n[EPISTEMIC SAFETY CHECK] Stale / Insufficient Data (120 min postpartum):');
console.log(`  Data Confidence: ${pred2.dataConfidence.status}`);
console.log(`  Risk State:      ${pred2.riskState} (${pred2.stateLabel})`);
console.log(`  Override Applied:${pred2.overrideApplied} (${pred2.overrideReason})`);

if (pred2.riskState === 'UNCERTAIN' && pred2.overrideApplied) {
  console.log('[PASS ✓] Epistemic Uncertainty override active: Forced UNCERTAIN state to prevent false reassurance.');
} else {
  console.error('[FAIL ✗] Epistemic override failed.');
}

// Test 3: Evaluator Metrics
const evalMetrics = GradientBoostedTrajectoryModel.getEvaluationMetrics();
console.log('\n[EVALUATION METRICS]');
console.log(`  AUROC:                 ${evalMetrics.auroc}`);
console.log(`  AUPRC:                 ${evalMetrics.auprc}`);
console.log(`  Brier Score:           ${evalMetrics.brierScore}`);
console.log(`  Median Lead Time:      ${evalMetrics.medianLeadTimeMinutes} minutes`);
console.log(`  False Alerts per Hour: ${evalMetrics.falseAlertsPerHour}`);
console.log('====================================================');
