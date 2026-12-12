// NadiGuard AI — ML Subsystem Types
// Research Prototype — Strictly for Temporal Pattern Recognition & Decision Support
// Conforms to ML Training & Inference Specification Sections 1 - 62

export interface RawObservationInput {
  patientId?: string;
  timestamp: string; // ISO or HH:MM
  minutesPostpartum?: number;
  bloodLossMl: number;
  bloodLossType?: 'incremental' | 'cumulative';
  heartRate: number;
  systolicBP: number;
  diastolicBP: number;
  spo2?: number;
  temperature?: number;
  symptoms?: string[] | {
    dizziness?: boolean;
    weakness?: boolean;
    fainting?: boolean;
    increasedBleeding?: boolean;
    abdominalPain?: boolean;
    pallor?: boolean;
    alteredConsciousness?: boolean;
    other?: boolean;
  };
  deliveryDatetime?: string;
  modeOfDelivery?: string;
  clinicalNotes?: string;
}

export interface TemporalFeatureVector {
  patientId: string;
  timestamp: string;
  minutesPostpartum: number;
  
  // 8.1 - 8.3 Blood loss dynamics
  cumulativeLossMl: number;        // L_t
  velocityMlHr: number;            // V_t (mL/hr)
  accelerationMlHr2: number;       // A_t (mL/hr²)
  
  // 8.4 - 8.8 Hemodynamic dynamics
  shockIndex: number;              // SI_t = HR / SBP
  hrChange: number;                // ΔHR = HR_t - HR_baseline
  hrDrift: number;                 // HRDrift = (HR_t - HR_base) / HR_base
  sbpChange: number;               // ΔSBP = SBP_t - SBP_baseline
  sbpDrift: number;                // SBPDrift = (SBP_t - SBP_base) / SBP_base
  sbpSlope: number;                // ΔSBP / Δt (mmHg/hr)
  hrSlope: number;                 // ΔHR / Δt (bpm/hr)
  meanArterialPressure: number;    // MAP = (SBP + 2*DBP)/3
  
  // 9. Symptom representation
  symptomScore: number;            // Weighted demo score Σ α_j S_j
  
  // 10 - 12 Trend consistency & temporal metadata
  trendConsistency: number;        // Directional persistence ratio [0, 1]
  observationDensity: number;      // Count in last 60 minutes
  missingnessCount: number;        // Number of unrecorded optional features
}

export interface FeatureContribution {
  featureName: string;
  displayName: string;
  value: number;
  unit: string;
  contributionWeight: number; // Positive = pushes toward deterioration
  direction: 'UPWARD' | 'DOWNWARD' | 'STABLE';
}

export interface MLModelPrediction {
  trajectoryScore: number; // 0 - 100 prototype risk estimate
  trajectoryDirection: 'STABLE' | 'DRIFTING' | 'ACCELERATING';
  modelConfidence: number; // 0 - 1.0 calibration confidence
  featureContributions: FeatureContribution[];
  topDrivers: string[];
  uncertaintyFlags: string[];
  modelVersion: string;
  predictionHorizonMin: number;
  probability?: number;    // 0.0 - 1.0 calibrated probability
}

export interface DataConfidenceScore {
  completeness: number; // 0 - 1.0
  freshness: number;    // 0 - 1.0
  consistency: number;  // 0 - 1.0
  requiredObservations: number; // 0 - 1.0
  overallScore: number; // 0 - 100%
  status: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN';
}

export interface TrajectoryRiskStateResult {
  riskState: 'GREEN' | 'AMBER' | 'RED' | 'UNCERTAIN';
  stateLabel: string;
  mlPrediction: MLModelPrediction;
  dataConfidence: DataConfidenceScore;
  whatChanged?: any;
  overrideApplied: boolean;
  overrideReason?: string;
}

export interface MLEvaluationMetrics {
  auroc: number;
  auprc: number;
  sensitivity: number;
  specificity: number;
  precision: number;
  recall: number;
  f1: number;
  brierScore: number;
  medianLeadTimeMinutes: number;
  falseAlertsPerHour: number;
  sampleCount: number;
  modelVersion?: string;
}

// Section 6: Data Quality Audit
export interface DataQualityReport {
  totalObservations: number;
  uniquePatients: number;
  timestampErrors: number;
  outOfOrderCount: number;
  missingValueCounts: Record<string, number>;
  impossibleValueCounts: {
    negativeBloodLoss: number;
    invertedBloodPressure: number; // SBP <= DBP
    extremeHeartRate: number;       // HR < 30 or HR > 240
    extremeBloodPressure: number;   // SBP < 40 or SBP > 260
  };
  staleCount: number;
  qualityPassed: boolean;
  generatedAt: string;
}

// Section 25: Training Configuration Schema
export interface TrainingConfig {
  randomSeed: number;
  trainFraction: number;      // 0.70
  validationFraction: number; // 0.15
  testFraction: number;       // 0.15
  predictionHorizonMin: number; // e.g. 60 min
  modelType: 'LOGISTIC_REGRESSION' | 'GRADIENT_BOOSTED_TREES' | 'TEMPORAL_SEQUENCE';
  featureList: (keyof TemporalFeatureVector)[];
  normalizationMethod: 'Z_SCORE' | 'MIN_MAX' | 'NONE';
  missingValueStrategy: 'INDICATOR_AND_IMPUTE' | 'ZERO_FILL' | 'FORWARD_FILL';
  classWeightStrategy: 'BALANCED' | 'EQUAL' | 'CUSTOM';
  learningRate: number;
  numEstimators: number;
  maxDepth: number;
  regularizationL2: number;
  calibrationMethod: 'PLATT_SCALING' | 'ISOTONIC' | 'NONE';
  modelVersion: string;
  datasetVersion: string;
}

// Section 23: Preprocessor State
export interface PreprocessorState {
  means: Record<string, number>;
  stdDevs: Record<string, number>;
  fittedOnTrainSamples: number;
  fittedAt: string;
}

// Section 49: Synthetic Patient Cohort Trajectory
export interface SyntheticPatientTrajectory {
  patientId: string;
  phenotype: 'STABLE_RECOVERY' | 'RAPID_HEMORRHAGE' | 'DELAYED_DECOMPENSATION' | 'DATA_GAP_STALE' | 'COMPENSATORY_SEPSIS';
  observations: RawObservationInput[];
  adjudicatedEventOccurred: boolean;
  adjudicatedEventMinute?: number;
}

// Labeled Sample for Training
export interface LabeledObservationSample {
  patientId: string;
  timestamp: string;
  minutesPostpartum: number;
  features: TemporalFeatureVector;
  featureArray: number[]; // Normalized numeric vector
  targetLabel: 0 | 1;     // Event within horizon H
  futureEventMinute?: number;
}

// Split Container
export interface DatasetSplits {
  train: LabeledObservationSample[];
  validation: LabeledObservationSample[];
  test: LabeledObservationSample[];
  trainPatientIds: string[];
  valPatientIds: string[];
  testPatientIds: string[];
}

// Section 50: Training Experiment Record
export interface ModelExperimentRecord {
  experimentId: string;
  timestamp: string;
  datasetVersion: string;
  modelVersion: string;
  modelType: string;
  config: TrainingConfig;
  preprocessor: PreprocessorState;
  trainMetrics: MLEvaluationMetrics;
  valMetrics: MLEvaluationMetrics;
  testMetrics: MLEvaluationMetrics;
  featureImportances: { feature: string; importance: number }[];
  leakageTestPassed: boolean;
  leadTimeMetrics: {
    medianMinutes: number;
    q25Minutes: number;
    q75Minutes: number;
    falseAlertsPerHour: number;
  };
}

// Section 31: Model Comparison Container
export interface ModelComparisonResult {
  logisticRegression: MLEvaluationMetrics;
  gradientBoosting: MLEvaluationMetrics;
  temporalSequence: MLEvaluationMetrics;
  bestModel: string;
  evaluatedOnPatientsCount: number;
  evaluatedOnSamplesCount: number;
}
