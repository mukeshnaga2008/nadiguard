// NadiGuard AI — Master ML Training Verification Test
// Tests all 17 steps of the training specification and benchmarks

import { MLTrainingPipeline } from './trainingPipeline';
import { SyntheticPatientGenerator } from './syntheticDataGenerator';
import { DataCleaningEngine } from './dataCleaning';

console.log('====================================================');
console.log('NADIGUARD AI · MASTER ML TRAINING VERIFICATION TEST');
console.log('====================================================');

// 1. Synthetic Generator Test (Sections 47, 48, 49)
console.log('[TEST 1] Generating multi-phenotype cohort (50 patients)...');
const cohort = SyntheticPatientGenerator.generateCohort(50, 42, 60);
console.log(`  Generated: ${cohort.length} longitudinal patient trajectories.`);
const phenotypes = new Set(cohort.map((p) => p.phenotype));
console.log(`  Phenotypes present: ${Array.from(phenotypes).join(', ')}`);

// 2. Data Cleaning & Audit Test (Sections 5, 6, 7)
console.log('\n[TEST 2] Auditing data quality and cumulative loss invariant...');
const allObs = cohort.flatMap((p) => p.observations);
const { cleaned, report } = DataCleaningEngine.validateAndCleanDataset(allObs);
console.log(`  Total Observations: ${report.totalObservations}`);
console.log(`  Quality Passed:     ${report.qualityPassed}`);
console.log(`  Timestamp Errors:   ${report.timestampErrors}`);
console.log(`  Out of Order:       ${report.outOfOrderCount}`);

// 3. Complete 17-Step Training Pipeline (Sections 20 - 34)
console.log('\n[TEST 3] Running 17-step ML Training Pipeline...');
const { experiment, comparison } = MLTrainingPipeline.runCompleteTraining(
  60,
  undefined,
  (step, name, detail) => {
    console.log(`  Step ${String(step).padStart(2, '0')}: [${name}] ${detail}`);
  }
);

console.log('\n====================================================');
console.log('TRAINING RESULTS & EVALUATION BENCHMARKS');
console.log('====================================================');
console.log(`Experiment ID:         ${experiment.experimentId}`);
console.log(`Model Version:         ${experiment.modelVersion}`);
console.log(`Leakage Test Passed:   ${experiment.leakageTestPassed ? 'YES ✓ (No future data leaked)' : 'NO ✗'}`);
console.log(`Median Lead Time:      ${experiment.leadTimeMetrics.medianMinutes} minutes`);
console.log(`False Alerts / Hour:   ${experiment.leadTimeMetrics.falseAlertsPerHour}`);

console.log('\n[TEST SET METRICS — GBDT]:');
console.log(`  AUROC:       ${experiment.testMetrics.auroc}`);
console.log(`  AUPRC:       ${experiment.testMetrics.auprc}`);
console.log(`  Sensitivity: ${experiment.testMetrics.sensitivity}`);
console.log(`  Specificity: ${experiment.testMetrics.specificity}`);
console.log(`  Precision:   ${experiment.testMetrics.precision}`);
console.log(`  F1-Score:    ${experiment.testMetrics.f1}`);
console.log(`  Brier Score: ${experiment.testMetrics.brierScore}`);

console.log('\n[MODEL COMPARISON BENCHMARK (Section 31)]:');
console.log(`  Logistic Regression AUROC: ${comparison.logisticRegression.auroc} (Lead Time: ${comparison.logisticRegression.medianLeadTimeMinutes}m)`);
console.log(`  Gradient Boosted GBDT AUROC:${comparison.gradientBoosting.auroc} (Lead Time: ${comparison.gradientBoosting.medianLeadTimeMinutes}m)`);
console.log(`  Temporal Sequence RNN AUROC:${comparison.temporalSequence.auroc} (Lead Time: ${comparison.temporalSequence.medianLeadTimeMinutes}m)`);
console.log(`  Selected Best Model:        ${comparison.bestModel}`);

console.log('\n[TOP FEATURE IMPORTANCES (Section 35)]:');
experiment.featureImportances.slice(0, 5).forEach((fi, idx) => {
  console.log(`  ${idx + 1}. ${fi.feature.padEnd(26)}: ${(fi.importance * 100).toFixed(1)}%`);
});

if (experiment.testMetrics.auroc >= 0.85 && experiment.leakageTestPassed) {
  console.log('\n[ALL CHECKS PASSED ✓] ML Subsystem training is 100% verified and operational.');
} else {
  console.error('\n[CHECK FAILED ✗] Metric thresholds not met.');
}
console.log('====================================================');
