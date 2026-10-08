/**
 * NADIGUARD AI — Centralized Synthetic Patient Cohort
 * 
 * Research & Hackathon Simulation Cohort.
 * All clinical data, patient identifiers, and trajectory timestamps are synthetic.
 */

import { Patient } from '../types';
import { runClinicalPipeline } from '../calculations';
import { PROTOCOL_PPH_STAGE1, PROTOCOL_PREECLAMPSIA } from './protocols';

export const RAW_DEMO_PATIENTS: Patient[] = [
  // ==========================================
  // PATIENT 1: NG-024 (Deteriorating Trajectory)
  // Occult PPH with rising Shock Index & narrowing Pulse Pressure
  // ==========================================
  {
    id: 'NG-024',
    name: 'Aaradhya Varma',
    age: 28,
    gravida: 2,
    para: 2,
    deliveryTimestamp: '14:15',
    deliveryType: 'SPONTANEOUS_VAGINAL',
    deliverySummary: 'Term 39w2d uncomplicated vaginal delivery with mediolateral episiotomy. Active 3rd stage management with Oxytocin 10 IU given.',
    bedNumber: 'LDR-04',
    wardUnit: 'Maternal Triage & Recovery',
    primaryMidwife: 'Sister S. Rao, RM',
    assignedObstetrician: 'Dr. Anita Mehta, MD (Obs)',
    baseline: {
      bookingSBP: 110,
      bookingDBP: 70,
      bookingHR: 74,
      gestationalWeeks: 39,
      hemoglobinGdl: 11.8
    },
    observations: [
      {
        id: 'obs-024-1',
        patientId: 'NG-024',
        timestamp: '14:15',
        minutesPostpartum: 0,
        vitals: {
          systolicBP: 114,
          diastolicBP: 72,
          heartRate: 76,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.8,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 120,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 120,
          lossRateMlMin: 0,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Sister S. Rao',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.67,
        derivedPulsePressure: 42,
        derivedMAP: 86.0
      },
      {
        id: 'obs-024-2',
        patientId: 'NG-024',
        timestamp: '14:30',
        minutesPostpartum: 15,
        vitals: {
          systolicBP: 108,
          diastolicBP: 74,
          heartRate: 88,
          respiratoryRate: 18,
          oxygenSaturation: 98,
          temperature: 36.9,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 160,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 280,
          lossRateMlMin: 10.7,
          uterineTone: 'BOGGY_RELAXED',
          activeBleeding: true
        },
        symptoms: [],
        recordedBy: 'Sister S. Rao',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.81,
        derivedPulsePressure: 34,
        derivedMAP: 85.3
      },
      {
        id: 'obs-024-3',
        patientId: 'NG-024',
        timestamp: '14:45',
        minutesPostpartum: 30,
        vitals: {
          systolicBP: 102,
          diastolicBP: 76,
          heartRate: 102,
          respiratoryRate: 20,
          oxygenSaturation: 98,
          temperature: 36.7,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 180,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 460,
          lossRateMlMin: 12.0,
          uterineTone: 'BOGGY_RELAXED',
          activeBleeding: true
        },
        symptoms: ['PALLOR', 'DIZZINESS'],
        recordedBy: 'Sister S. Rao',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 1.00,
        derivedPulsePressure: 26,
        derivedMAP: 84.7
      },
      {
        id: 'obs-024-4',
        patientId: 'NG-024',
        timestamp: '15:00',
        minutesPostpartum: 45,
        vitals: {
          systolicBP: 94,
          diastolicBP: 72,
          heartRate: 118,
          respiratoryRate: 22,
          oxygenSaturation: 97,
          temperature: 36.5,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 220,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 680,
          lossRateMlMin: 14.7,
          uterineTone: 'ATONIC',
          activeBleeding: true
        },
        symptoms: ['PALLOR', 'DIAPHORESIS', 'RESTLESSNESS'],
        recordedBy: 'Sister S. Rao',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 1.25,
        derivedPulsePressure: 22,
        derivedMAP: 79.3
      }
    ],
    activeAlerts: [
      {
        id: 'alt-024-1',
        patientId: 'NG-024',
        tier: 'AMBER',
        title: 'Hemodynamic Divergence: Shock Index ≥ 1.0',
        summary: 'Heart rate crossed systolic blood pressure at T+30m with narrowing pulse pressure (26 mmHg).',
        clinicalRule: 'SI >= 1.0 + QBL > 400 mL within 30 min',
        triggeredAt: '14:45',
        minutesPostpartum: 30,
        acknowledged: true,
        acknowledgedBy: 'Sister S. Rao',
        acknowledgedAt: '14:48',
        responseDeadlineMinutes: 10,
        escalatedToSenior: false,
        resolved: false
      },
      {
        id: 'alt-024-2',
        patientId: 'NG-024',
        tier: 'RED',
        title: 'CRITICAL: Rapid Occult Decompensation (SI 1.25)',
        summary: 'Pulse pressure collapsed to 22 mmHg, loss rate 14.7 mL/min, marked tachycardia (118 bpm). Immediate resuscitation required.',
        clinicalRule: 'SI >= 1.1 + QBL >= 600 mL + Atonic Uterus',
        triggeredAt: '15:00',
        minutesPostpartum: 45,
        acknowledged: false,
        responseDeadlineMinutes: 5,
        escalatedToSenior: true,
        resolved: false
      }
    ],
    responseTimeline: [
      {
        id: 'resp-024-1',
        patientId: 'NG-024',
        eventType: 'ALERT_TRIGGERED',
        actor: 'NadiGuard Real-Time Monitor',
        actorRole: 'AUTOMATED_ALGORITHM',
        timestamp: '14:45',
        minutesPostpartum: 30,
        minutesElapsedFromTrigger: 0,
        clinicalNote: 'AMBER alert generated based on rate-of-change trajectory divergence.'
      },
      {
        id: 'resp-024-2',
        patientId: 'NG-024',
        eventType: 'ACKNOWLEDGED',
        actor: 'Sister S. Rao',
        actorRole: 'STAFF_MIDWIFE',
        timestamp: '14:48',
        minutesPostpartum: 33,
        minutesElapsedFromTrigger: 3,
        clinicalNote: 'Bedside midwife verified calibrated drape and palpated boggy fundus.'
      },
      {
        id: 'resp-024-3',
        patientId: 'NG-024',
        eventType: 'BEDSIDE_REASSESSMENT',
        actor: 'Sister S. Rao',
        actorRole: 'STAFF_MIDWIFE',
        timestamp: '14:50',
        minutesPostpartum: 35,
        minutesElapsedFromTrigger: 5,
        clinicalNote: 'Uterine massage performed, expelled 100 mL clot. Second oxytocin bolus prepared.'
      }
    ],
    protocolTasks: PROTOCOL_PPH_STAGE1,
    // Trajectory, riskAssessment, dataConfidence, and escalationDebt are dynamically populated via runClinicalPipeline
    trajectory: {} as any,
    riskAssessment: {} as any,
    dataConfidence: {} as any,
    escalationDebt: {} as any
  },

  // ==========================================
  // PATIENT 2: NG-027 (Stable Trajectory)
  // Physiological recovery, high data confidence, zero escalation debt
  // ==========================================
  {
    id: 'NG-027',
    name: 'Sunita Deshmukh',
    age: 31,
    gravida: 1,
    para: 1,
    deliveryTimestamp: '13:00',
    deliveryType: 'ELECTIVE_CESAREAN',
    deliverySummary: 'Elective lower segment cesarean section for breech presentation. Estimated blood loss 350 mL. Stable intraoperative recovery.',
    bedNumber: 'PACU-02',
    wardUnit: 'Post-Anesthesia Care Unit',
    primaryMidwife: 'Nurse R. Joseph, RN',
    assignedObstetrician: 'Dr. Anita Mehta, MD (Obs)',
    baseline: {
      bookingSBP: 118,
      bookingDBP: 74,
      bookingHR: 72,
      gestationalWeeks: 38,
      hemoglobinGdl: 12.2
    },
    observations: [
      {
        id: 'obs-027-1',
        patientId: 'NG-027',
        timestamp: '13:00',
        minutesPostpartum: 0,
        vitals: {
          systolicBP: 118,
          diastolicBP: 74,
          heartRate: 74,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.6,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 350,
          collectionMethod: 'GRAVIMETRIC_SCALE',
          cumulativeLossMl: 350,
          lossRateMlMin: 0,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse R. Joseph',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.63,
        derivedPulsePressure: 44,
        derivedMAP: 88.7
      },
      {
        id: 'obs-027-2',
        patientId: 'NG-027',
        timestamp: '13:30',
        minutesPostpartum: 30,
        vitals: {
          systolicBP: 116,
          diastolicBP: 72,
          heartRate: 72,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.7,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 30,
          collectionMethod: 'GRAVIMETRIC_SCALE',
          cumulativeLossMl: 380,
          lossRateMlMin: 1.0,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse R. Joseph',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.62,
        derivedPulsePressure: 44,
        derivedMAP: 86.7
      },
      {
        id: 'obs-027-3',
        patientId: 'NG-027',
        timestamp: '14:00',
        minutesPostpartum: 60,
        vitals: {
          systolicBP: 120,
          diastolicBP: 76,
          heartRate: 70,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.8,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 20,
          collectionMethod: 'GRAVIMETRIC_SCALE',
          cumulativeLossMl: 400,
          lossRateMlMin: 0.6,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse R. Joseph',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.58,
        derivedPulsePressure: 44,
        derivedMAP: 90.7
      },
      {
        id: 'obs-027-4',
        patientId: 'NG-027',
        timestamp: '15:00',
        minutesPostpartum: 120,
        vitals: {
          systolicBP: 118,
          diastolicBP: 74,
          heartRate: 68,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.8,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 20,
          collectionMethod: 'GRAVIMETRIC_SCALE',
          cumulativeLossMl: 420,
          lossRateMlMin: 0.3,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse R. Joseph',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.58,
        derivedPulsePressure: 44,
        derivedMAP: 88.7
      }
    ],
    activeAlerts: [],
    responseTimeline: [
      {
        id: 'resp-027-1',
        patientId: 'NG-027',
        eventType: 'BEDSIDE_REASSESSMENT',
        actor: 'Nurse R. Joseph',
        actorRole: 'STAFF_MIDWIFE',
        timestamp: '14:00',
        minutesPostpartum: 60,
        minutesElapsedFromTrigger: 0,
        clinicalNote: 'Routine PACU vital check completed. Patient warm, resting comfortably.'
      }
    ],
    protocolTasks: [
      {
        id: 'pacu-t1',
        protocolCode: 'PACU_ROUTINE',
        name: 'Hourly Post-Op Vitals & Pad Inspection',
        phase: 'STAGE_1_RECOGNITION',
        targetWindowMinutes: 60,
        mandatory: true,
        completed: true,
        completedAt: '14:00',
        completedBy: 'Nurse R. Joseph',
        overdue: false,
        rationale: 'Confirm hemodynamic stability and normal postoperative hemostasis.'
      }
    ],
    trajectory: {} as any,
    riskAssessment: {} as any,
    dataConfidence: {} as any,
    escalationDebt: {} as any
  },

  // ==========================================
  // PATIENT 3: NG-031 (Response-Delay Trajectory)
  // Severe Postpartum Preeclampsia / Hypertensive Crisis with delayed protocol response
  // ==========================================
  {
    id: 'NG-031',
    name: 'Meera Krishnan',
    age: 25,
    gravida: 1,
    para: 0,
    deliveryTimestamp: '14:00',
    deliveryType: 'EMERGENCY_CESAREAN',
    deliverySummary: 'Emergency LSCS indicated for non-reassuring fetal heart sounds and maternal gestational hypertension. Clear amniotic fluid.',
    bedNumber: 'HDU-01',
    wardUnit: 'High Dependency Obstetric Unit',
    primaryMidwife: 'Nurse K. Patel, RN',
    assignedObstetrician: 'Dr. Suresh Nair, MS (Obs)',
    baseline: {
      bookingSBP: 130,
      bookingDBP: 84,
      bookingHR: 78,
      gestationalWeeks: 37,
      hemoglobinGdl: 10.9
    },
    observations: [
      {
        id: 'obs-031-1',
        patientId: 'NG-031',
        timestamp: '14:00',
        minutesPostpartum: 0,
        vitals: {
          systolicBP: 148,
          diastolicBP: 94,
          heartRate: 84,
          respiratoryRate: 18,
          oxygenSaturation: 98,
          temperature: 36.9,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 400,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 400,
          lossRateMlMin: 0,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: ['MILD_HEADACHE' as any],
        recordedBy: 'Nurse K. Patel',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.57,
        derivedPulsePressure: 54,
        derivedMAP: 112.0
      },
      {
        id: 'obs-031-2',
        patientId: 'NG-031',
        timestamp: '14:20',
        minutesPostpartum: 20,
        vitals: {
          systolicBP: 158,
          diastolicBP: 102,
          heartRate: 88,
          respiratoryRate: 18,
          oxygenSaturation: 98,
          temperature: 37.0,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 50,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 450,
          lossRateMlMin: 2.5,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: ['SEVERE_HEADACHE'],
        recordedBy: 'Nurse K. Patel',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.56,
        derivedPulsePressure: 56,
        derivedMAP: 120.7
      },
      {
        id: 'obs-031-3',
        patientId: 'NG-031',
        timestamp: '14:40',
        minutesPostpartum: 40,
        vitals: {
          systolicBP: 168,
          diastolicBP: 110,
          heartRate: 96,
          respiratoryRate: 20,
          oxygenSaturation: 97,
          temperature: 37.1,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 30,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 480,
          lossRateMlMin: 1.5,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: ['SEVERE_HEADACHE', 'VISUAL_DISTURBANCE'],
        recordedBy: 'Nurse K. Patel',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.57,
        derivedPulsePressure: 58,
        derivedMAP: 129.3
      },
      {
        id: 'obs-031-4',
        patientId: 'NG-031',
        timestamp: '15:00',
        minutesPostpartum: 60,
        vitals: {
          systolicBP: 174,
          diastolicBP: 114,
          heartRate: 102,
          respiratoryRate: 22,
          oxygenSaturation: 96,
          temperature: 37.2,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 20,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 500,
          lossRateMlMin: 1.0,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: ['SEVERE_HEADACHE', 'VISUAL_DISTURBANCE', 'EPIGASTRIC_PAIN'],
        recordedBy: 'Nurse K. Patel',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.59,
        derivedPulsePressure: 60,
        derivedMAP: 134.0
      }
    ],
    activeAlerts: [
      {
        id: 'alt-031-1',
        patientId: 'NG-031',
        tier: 'RED',
        title: 'CRITICAL: Severe Hypertensive Crisis & Imminent Eclampsia Signs',
        summary: 'Blood pressure reached 168/110 mmHg with neurological visual blurring at 14:40. Magnesium Sulfate loading dose pending for 20 minutes.',
        clinicalRule: 'SBP >= 160 or DBP >= 110 + Neurological symptoms',
        triggeredAt: '14:40',
        minutesPostpartum: 40,
        acknowledged: false,
        responseDeadlineMinutes: 10,
        escalatedToSenior: true,
        resolved: false
      }
    ],
    responseTimeline: [
      {
        id: 'resp-031-1',
        patientId: 'NG-031',
        eventType: 'ALERT_TRIGGERED',
        actor: 'NadiGuard Real-Time Monitor',
        actorRole: 'AUTOMATED_ALGORITHM',
        timestamp: '14:40',
        minutesPostpartum: 40,
        minutesElapsedFromTrigger: 0,
        clinicalNote: 'RED Alert: Hypertensive crisis threshold breach.'
      }
    ],
    protocolTasks: PROTOCOL_PREECLAMPSIA,
    trajectory: {} as any,
    riskAssessment: {} as any,
    dataConfidence: {} as any,
    escalationDebt: {} as any
  },

  // ==========================================
  // PATIENT 4: NG-038 (Data-Gap / Uncertain Trajectory)
  // Rural triage transfer, unquantified visual estimate, prolonged missing observation gap
  // ==========================================
  {
    id: 'NG-038',
    name: 'Kavita Bai',
    age: 36,
    gravida: 4,
    para: 4,
    deliveryTimestamp: '13:25',
    deliveryType: 'SPONTANEOUS_VAGINAL',
    deliverySummary: 'Grand multipara delivered at primary health center, transferred for observation. Prior history of postpartum hemorrhage.',
    bedNumber: 'TRIAGE-03',
    wardUnit: 'Rural Transfer Receiving Unit',
    primaryMidwife: 'Sister B. Kumari, ANM',
    assignedObstetrician: 'Dr. Suresh Nair, MS (Obs)',
    baseline: {
      bookingSBP: 112,
      bookingDBP: 70,
      bookingHR: 76,
      gestationalWeeks: 40,
      hemoglobinGdl: 9.4
    },
    observations: [
      {
        id: 'obs-038-1',
        patientId: 'NG-038',
        timestamp: '13:25',
        minutesPostpartum: 0,
        vitals: {
          systolicBP: 110,
          diastolicBP: 68,
          heartRate: 82,
          respiratoryRate: 18,
          oxygenSaturation: 98,
          temperature: 36.8,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 200,
          collectionMethod: 'VISUAL_ESTIMATE',
          cumulativeLossMl: 200,
          lossRateMlMin: 0,
          uterineTone: 'BOGGY_RELAXED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Sister B. Kumari',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'UNVERIFIED',
        derivedShockIndex: 0.75,
        derivedPulsePressure: 42,
        derivedMAP: 82.0
      },
      {
        id: 'obs-038-2',
        patientId: 'NG-038',
        timestamp: '13:55',
        minutesPostpartum: 30,
        vitals: {
          systolicBP: 106,
          diastolicBP: 66,
          heartRate: 92,
          respiratoryRate: 18,
          oxygenSaturation: 97,
          temperature: 36.7,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 150,
          collectionMethod: 'VISUAL_ESTIMATE',
          cumulativeLossMl: 350,
          lossRateMlMin: 5.0,
          uterineTone: 'BOGGY_RELAXED',
          activeBleeding: true
        },
        symptoms: ['PALLOR'],
        recordedBy: 'Sister B. Kumari',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'UNVERIFIED',
        derivedShockIndex: 0.87,
        derivedPulsePressure: 40,
        derivedMAP: 79.3
      }
      // Note: Deliberate data gap from 13:55 to current time 15:00 (65 minute silence)
    ],
    activeAlerts: [
      {
        id: 'alt-038-1',
        patientId: 'NG-038',
        tier: 'AMBER',
        title: 'DATA CONFIDENCE DEFICIT: Observation Gap > 60 Minutes',
        summary: 'No verified vital signs recorded for 65 minutes. Grand multipara with prior PPH history and visual bleeding estimate.',
        clinicalRule: 'GapMinutes > 45 + VisualEstimate Method',
        triggeredAt: '14:40',
        minutesPostpartum: 75,
        acknowledged: false,
        responseDeadlineMinutes: 15,
        escalatedToSenior: false,
        resolved: false
      }
    ],
    responseTimeline: [
      {
        id: 'resp-038-1',
        patientId: 'NG-038',
        eventType: 'ALERT_TRIGGERED',
        actor: 'NadiGuard Real-Time Monitor',
        actorRole: 'AUTOMATED_ALGORITHM',
        timestamp: '14:40',
        minutesPostpartum: 75,
        minutesElapsedFromTrigger: 0,
        clinicalNote: 'Algorithmic confidence degraded below 45%. Urgent bedside verification prompt issued.'
      }
    ],
    protocolTasks: [
      {
        id: 'obs-gap-t1',
        protocolCode: 'GAP_RESOLUTION',
        name: 'Immediate Bedside Vitals (Full MEOWS Battery)',
        phase: 'STAGE_1_RECOGNITION',
        targetWindowMinutes: 10,
        mandatory: true,
        completed: false,
        overdue: true,
        rationale: 'Restore signal integrity and close 65-minute epistemic blind spot.'
      },
      {
        id: 'obs-gap-t2',
        protocolCode: 'GAP_RESOLUTION',
        name: 'Calibrated Collection Drape Placement & Fundal Check',
        phase: 'STAGE_1_RECOGNITION',
        targetWindowMinutes: 10,
        mandatory: true,
        completed: false,
        overdue: true,
        rationale: 'Replace subjective visual bleeding estimate with quantitative metric.'
      }
    ],
    trajectory: {} as any,
    riskAssessment: {} as any,
    dataConfidence: {} as any,
    escalationDebt: {} as any
  }
];

/**
 * Initializes and computes initial pipeline outputs for all synthetic patients.
 */
export function getInitialDemoCohort(): Patient[] {
  return RAW_DEMO_PATIENTS.map(rawPatient => {
    // Current postpartum minutes at demo time (15:00)
    let currentPostpartumMinutes = 45;
    if (rawPatient.id === 'NG-024') currentPostpartumMinutes = 45;
    if (rawPatient.id === 'NG-027') currentPostpartumMinutes = 120;
    if (rawPatient.id === 'NG-031') currentPostpartumMinutes = 60;
    if (rawPatient.id === 'NG-038') currentPostpartumMinutes = 95;

    const pipelineResult = runClinicalPipeline(rawPatient, currentPostpartumMinutes);

    return {
      ...rawPatient,
      trajectory: pipelineResult.trajectory,
      riskAssessment: pipelineResult.riskAssessment,
      dataConfidence: pipelineResult.dataConfidence,
      escalationDebt: pipelineResult.escalationDebt
    };
  });
}
