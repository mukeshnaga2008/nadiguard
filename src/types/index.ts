/**
 * NADIGUARD AI — Core Domain Type Definitions
 * 
 * Safety Notice: Synthetic simulation and decision-support prototype models.
 * Not for direct clinical diagnosis or unvalidated clinical execution.
 */

// ==========================================
// 1. VITAL SIGNS & OBSERVATIONS
// ==========================================

export type ConsciousnessLevel = 'ALERT' | 'VOICE' | 'PAIN' | 'UNRESPONSIVE';

export interface VitalSign {
  systolicBP: number;          // mmHg (e.g. 118)
  diastolicBP: number;         // mmHg (e.g. 76)
  heartRate: number;           // bpm (e.g. 82)
  respiratoryRate: number;     // breaths/min (e.g. 18)
  oxygenSaturation: number;    // % SpO2 (e.g. 98)
  temperature: number;         // °C (e.g. 36.8)
  consciousness: ConsciousnessLevel;
}

export type BloodLossMethod = 'CALIBRATED_DRAPE' | 'GRAVIMETRIC_SCALE' | 'VISUAL_ESTIMATE';
export type UterineTone = 'FIRM_CONTRACTED' | 'BOGGY_RELAXED' | 'ATONIC' | 'FLUCTUANT';

export interface BloodLossObservation {
  measuredLossMl: number;       // Direct observation (mL)
  collectionMethod: BloodLossMethod;
  cumulativeLossMl: number;     // Running total since delivery
  lossRateMlMin: number;        // Velocity over latest window
  uterineTone: UterineTone;
  activeBleeding: boolean;
}

export type SymptomType = 
  | 'PALLOR'
  | 'DIAPHORESIS'
  | 'DIZZINESS'
  | 'SEVERE_HEADACHE'
  | 'VISUAL_DISTURBANCE'
  | 'EPIGASTRIC_PAIN'
  | 'RESTLESSNESS'
  | 'AIR_HUNGER'
  | 'HYPOTHERMIA_PERIPHERAL'
  | 'OLIGURIA';

export interface Symptom {
  id: string;
  type: SymptomType;
  label: string;
  onsetMinutesPostpartum: number;
  severity: 'MILD' | 'MODERATE' | 'SEVERE';
  notedBy: string;
}

export type VerificationState = 'VERIFIED' | 'UNVERIFIED' | 'FLAGGED_ANOMALY';

export interface Observation {
  id: string;
  patientId: string;
  timestamp: string;             // ISO string or formatted HH:mm
  minutesPostpartum: number;     // e.g. 0, 15, 30, 45, 60
  vitals: VitalSign;
  bloodLoss: BloodLossObservation;
  symptoms: SymptomType[];
  clinicalNotes?: string;
  recordedBy: string;
  recordedByRole: 'STAFF_MIDWIFE' | 'TRIAGE_LEAD' | 'OBSTETRICIAN' | 'AUTOMATED_MONITOR';
  verificationState: VerificationState;
  derivedShockIndex?: number;
  derivedPulsePressure?: number;
  derivedMAP?: number;
}

// ==========================================
// 2. TRAJECTORY & RISK ASSESSMENT
// ==========================================

export type TrajectoryClass = 
  | 'STABLE_PHYSIOLOGIC'
  | 'OCCULT_DETERIORATION'
  | 'OVERT_SHOCK'
  | 'RESPONSE_DELAYED'
  | 'DATA_GAP_UNCERTAIN';

export interface Trajectory {
  trajectoryClass: TrajectoryClass;
  shockIndexVelocity: number;       // Delta SI per hour
  pulsePressureNarrowing: number;   // Delta PP mmHg
  bloodLossAcceleration: number;   // Delta (mL/min)/min
  mapSlope: number;                 // mmHg/hour trend
  projectedCompromiseMinutes: number | null; // e.g. decompensation ETA if uncorrected
  direction: 'IMPROVING' | 'STABLE' | 'DRIFTING' | 'CRITICAL_DIVERGENCE';
  confidenceBandLower: number;      // Confidence interval bounds
  confidenceBandUpper: number;
}

export type RiskTier = 
  | 'GREEN' 
  | 'AMBER' 
  | 'RED' 
  | 'UNCERTAIN'
  | 'NORMAL' 
  | 'EVALUATING' 
  | 'ESCALATE_AMBER' 
  | 'CRITICAL_RED';

export interface ExplainabilityFactor {
  id: string;
  factor: string;
  weight: number;                   // 0.0 - 1.0 relative contribution
  direction: 'ELEVATING' | 'ATTENUATING';
  clinicalRationale: string;
}

export interface RiskAssessment {
  compositeScore: number;           // 0 - 100
  tier: RiskTier;
  meowsScore: number;
  shockIndex: number;
  pulsePressure: number;
  meanArterialPressure: number;
  primaryDrivers: ExplainabilityFactor[];
  secondaryDrivers: ExplainabilityFactor[];
  reassessmentWindowMinutes: number;
  lastAssessedAt: string;
}

// ==========================================
// 3. DATA CONFIDENCE
// ==========================================

export type DataConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN';

export interface DataVariableStatus {
  name: string;
  category: 'BLOOD_PRESSURE' | 'HEART_RATE' | 'BLOOD_LOSS' | 'SYMPTOMS' | 'TIMING';
  status: 'AVAILABLE' | 'STALE' | 'MISSING' | 'INCONSISTENT';
  valueDisplay?: string;
  minutesAgo?: number;
}

export interface DataConfidence {
  overallScore: number;              // 0 - 100%
  gapMinutes: number;                // Minutes since last confirmed vitals
  missingVariables: string[];        // e.g. ['respiratoryRate', 'consciousness']
  recencyPenalty: number;
  sensorReliability: number;         // 0 - 100%
  uncertaintyBandWidth: number;      // Higher when confidence is low
  verificationStatus: DataConfidenceLevel;
  variables: DataVariableStatus[];
  recommendationPrompt: string;
}

// ==========================================
// 4. ALERTS & RESPONSE EVENTS
// ==========================================

export type AlertTier = 'INFO' | 'AMBER' | 'RED';

export interface Alert {
  id: string;
  patientId: string;
  tier: AlertTier;
  title: string;
  summary: string;
  clinicalRule: string;              // e.g. "SI > 0.9 + QBL > 300mL within 40m"
  triggeredAt: string;
  minutesPostpartum: number;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  responseDeadlineMinutes: number;
  escalatedToSenior: boolean;
  resolved: boolean;
}

export type ResponseWorkflowStep = 
  | 'ALERT_GENERATED'
  | 'ACKNOWLEDGED'
  | 'REASSESSED'
  | 'CLINICIAN_NOTIFIED'
  | 'REFERRAL_INITIATED';

export interface ResponseWorkflowStatus {
  step: ResponseWorkflowStep;
  status: 'COMPLETED' | 'PENDING' | 'OVERDUE' | 'NOT_APPLICABLE';
  timestamp?: string;
  actorRole?: string;
  eventId?: string;
}

export interface ResponseEvent {
  id: string;
  patientId: string;
  alertId?: string;
  eventType: 
    | 'ALERT_TRIGGERED'
    | 'ACKNOWLEDGED'
    | 'BEDSIDE_REASSESSMENT'
    | 'UTEROTONIC_ADMINISTERED'
    | 'IV_ACCESS_ESTABLISHED'
    | 'TRANEXAMIC_ACID_ORDERED'
    | 'SENIOR_OBSTETRICIAN_CALLED'
    | 'BLOOD_BANK_CALLED'
    | 'TRANSFER_DECISION'
    | 'SIMULATION_MANUAL_NOTE';
  actor: string;
  actorRole: string;
  timestamp: string;
  minutesPostpartum: number;
  minutesElapsedFromTrigger: number;
  clinicalNote?: string;
}

// ==========================================
// 5. PROTOCOL TASKS & ESCALATION DEBT
// ==========================================

export type ProtocolPhase = 'STAGE_1_RECOGNITION' | 'STAGE_2_RESUSCITATION' | 'STAGE_3_INVASIVE_SURGICAL';

export interface ProtocolTask {
  id: string;
  protocolCode: string;              // e.g. "WHO_PPH_01"
  name: string;
  phase: ProtocolPhase;
  targetWindowMinutes: number;       // Recommended window (e.g. 10 mins)
  mandatory: boolean;
  completed: boolean;
  completedAt?: string;
  completedBy?: string;
  overdue: boolean;
  rationale: string;
}

export type DebtSeverity = 'NONE' | 'LOW' | 'MODERATE' | 'SEVERE' | 'CRITICAL';

export interface EscalationDebt {
  patientId: string;
  // Mathematical Formulation: ED_t = TR_t * (1 + lambda * D_t)
  trajectoryRisk: number;            // TR_t: 0 - 100
  responseDelayMinutes: number;      // D_t: Documented delay past recommended window
  lambdaCoefficient: number;         // lambda: Prototype scaling coefficient (e.g. 0.015)
  debtScore: number;                 // ED_t: Computed escalation debt
  debtTimeline: number[];            // Progression e.g. [48, 67, 84]
  totalMinutesOverdue: number;
  severity: DebtSeverity;
  compoundingMultiplier: number;     // e.g. 1.0x -> 1.4x risk acceleration
  responseStatus: string;            // e.g. "REASSESSMENT OVERDUE"
  overdueTasks: ProtocolTask[];
  mitigatingActionPending: string;
}

// ==========================================
// 6. PATIENT & CONTINUITY PASSPORT
// ==========================================

export interface BaselineVitals {
  bookingSBP: number;
  bookingDBP: number;
  bookingHR: number;
  gestationalWeeks: number;
  hemoglobinGdl: number;
}

export interface Patient {
  id: string;                        // e.g. "NG-024"
  name: string;
  age: number;
  gravida: number;
  para: number;
  deliveryTimestamp: string;
  deliveryType: 'SPONTANEOUS_VAGINAL' | 'INSTRUMENTAL_VAGINAL' | 'EMERGENCY_CESAREAN' | 'ELECTIVE_CESAREAN';
  deliverySummary: string;
  bedNumber: string;
  wardUnit: string;
  primaryMidwife: string;
  assignedObstetrician: string;
  baseline: BaselineVitals;
  observations: Observation[];
  trajectory: Trajectory;
  riskAssessment: RiskAssessment;
  dataConfidence: DataConfidence;
  activeAlerts: Alert[];
  responseTimeline: ResponseEvent[];
  protocolTasks: ProtocolTask[];
  escalationDebt: EscalationDebt;
  isSimulatedDisconnection?: boolean;
}

export interface SBARSection {
  situation: string;
  background: string;
  assessment: string;
  recommendation: string;
}

export interface ContinuityPassport {
  id: string;
  patientId: string;
  patientName: string;
  generatedAt: string;
  generatingFacility: string;
  receivingFacility: string;
  dispatchUrgency: 'ROUTINE' | 'URGENT' | 'CRITICAL_LIFE_THREAT';
  sbar: SBARSection;
  vitalAuditSummary: {
    baselineBP: string;
    latestBP: string;
    peakHR: number;
    shockIndex: number;
    cumulativeBloodLossMl: number;
    bloodLossMethod: string;
  };
  interventionsCompleted: string[];
  pendingHighPriorityActions: string[];
  offlineVerificationHash: string;
  qrPayload: string;
}

// ==========================================
// 7. SIMULATION & OFFLINE INFRASTRUCTURE
// ==========================================

export interface SimulationScenario {
  id: string;
  code: string;
  title: string;
  patientId: string;
  description: string;
  clinicalArchetype: 
    | 'OCCULT_POSTPARTUM_HEMORRHAGE' 
    | 'PHYSIOLOGIC_RECOVERY'
    | 'SEVERE_PREECLAMPSIA_DELAY'
    | 'RURAL_DATA_GAP_UNCERTAIN';
  scriptedTimelineLengthMinutes: number;
  steps: {
    stepIndex: number;
    minutesPostpartum: number;
    description: string;
    observationSnippet: Partial<Observation>;
  }[];
}

export interface OfflineEvent {
  id: string;
  timestamp: string;
  patientId: string;
  action: 'NEW_OBSERVATION' | 'ACKNOWLEDGE_ALERT' | 'COMPLETE_PROTOCOL' | 'TRANSFER_RECORD';
  payload: unknown;
  syncStatus: 'LOCAL_ONLY' | 'SYNC_PENDING' | 'SYNCED' | 'CONFLICT';
}

export interface SyncEvent {
  id: string;
  timestamp: string;
  direction: 'OUTBOUND' | 'INBOUND';
  itemCount: number;
  status: 'SUCCESS' | 'ERROR' | 'PARTIAL';
  latencyMs: number;
  conflictCount: number;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  actionType: string;
  targetPatientId: string;
  details: string;
  cryptographicHash: string;
}
