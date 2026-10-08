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
      bookingSBP: 116,
      bookingDBP: 74,
      bookingHR: 78,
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
          systolicBP: 116,
          diastolicBP: 74,
          heartRate: 78,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.8,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 80,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 80,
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
        derivedMAP: 88.0
      },
      {
        id: 'obs-024-2',
        patientId: 'NG-024',
        timestamp: '14:30',
        minutesPostpartum: 15,
        vitals: {
          systolicBP: 111,
          diastolicBP: 74,
          heartRate: 89,
          respiratoryRate: 18,
          oxygenSaturation: 98,
          temperature: 36.9,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 110,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 190,
          lossRateMlMin: 7.3,
          uterineTone: 'BOGGY_RELAXED',
          activeBleeding: true
        },
        symptoms: [],
        recordedBy: 'Sister S. Rao',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.80,
        derivedPulsePressure: 37,
        derivedMAP: 86.3
      },
      {
        id: 'obs-024-3',
        patientId: 'NG-024',
        timestamp: '14:45',
        minutesPostpartum: 30,
        vitals: {
          systolicBP: 105,
          diastolicBP: 72,
          heartRate: 99,
          respiratoryRate: 20,
          oxygenSaturation: 98,
          temperature: 36.7,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 120,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 310,
          lossRateMlMin: 8.0,
          uterineTone: 'BOGGY_RELAXED',
          activeBleeding: true
        },
        symptoms: ['PALLOR', 'DIZZINESS'],
        recordedBy: 'Sister S. Rao',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.94,
        derivedPulsePressure: 33,
        derivedMAP: 83.0
      },
      {
        id: 'obs-024-4',
        patientId: 'NG-024',
        timestamp: '15:00',
        minutesPostpartum: 45,
        vitals: {
          systolicBP: 99,
          diastolicBP: 70,
          heartRate: 109,
          respiratoryRate: 22,
          oxygenSaturation: 97,
          temperature: 36.5,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 120,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 430,
          lossRateMlMin: 8.0,
          uterineTone: 'ATONIC',
          activeBleeding: true
        },
        symptoms: ['PALLOR', 'DIAPHORESIS', 'RESTLESSNESS'],
        recordedBy: 'Sister S. Rao',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 1.10,
        derivedPulsePressure: 29,
        derivedMAP: 79.7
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
      bookingSBP: 116,
      bookingDBP: 74,
      bookingHR: 78,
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
          systolicBP: 116,
          diastolicBP: 74,
          heartRate: 78,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.6,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 80,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 80,
          lossRateMlMin: 0,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse R. Joseph',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.67,
        derivedPulsePressure: 42,
        derivedMAP: 88.0
      },
      {
        id: 'obs-027-2',
        patientId: 'NG-027',
        timestamp: '13:15',
        minutesPostpartum: 15,
        vitals: {
          systolicBP: 116,
          diastolicBP: 74,
          heartRate: 80,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.7,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 40,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 120,
          lossRateMlMin: 2.7,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse R. Joseph',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.69,
        derivedPulsePressure: 42,
        derivedMAP: 88.0
      },
      {
        id: 'obs-027-3',
        patientId: 'NG-027',
        timestamp: '13:30',
        minutesPostpartum: 30,
        vitals: {
          systolicBP: 118,
          diastolicBP: 76,
          heartRate: 79,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.8,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 25,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 145,
          lossRateMlMin: 1.7,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse R. Joseph',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.67,
        derivedPulsePressure: 42,
        derivedMAP: 90.0
      },
      {
        id: 'obs-027-4',
        patientId: 'NG-027',
        timestamp: '13:45',
        minutesPostpartum: 45,
        vitals: {
          systolicBP: 118,
          diastolicBP: 76,
          heartRate: 78,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.8,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 10,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 155,
          lossRateMlMin: 0.7,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse R. Joseph',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.66,
        derivedPulsePressure: 42,
        derivedMAP: 90.0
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
  // Matching worsening trajectory as NG-024 with delayed response & compounding Escalation Debt
  // ==========================================
  {
    id: 'NG-031',
    name: 'Meera Krishnan',
    age: 25,
    gravida: 1,
    para: 0,
    deliveryTimestamp: '14:00',
    deliveryType: 'SPONTANEOUS_VAGINAL',
    deliverySummary: 'Spontaneous vaginal delivery with occult lochial acceleration and unmanaged bedside delay. Uterus relaxed.',
    bedNumber: 'HDU-01',
    wardUnit: 'High Dependency Obstetric Unit',
    primaryMidwife: 'Nurse K. Patel, RN',
    assignedObstetrician: 'Dr. Suresh Nair, MS (Obs)',
    baseline: {
      bookingSBP: 116,
      bookingDBP: 74,
      bookingHR: 78,
      gestationalWeeks: 38,
      hemoglobinGdl: 11.2
    },
    observations: [
      {
        id: 'obs-031-1',
        patientId: 'NG-031',
        timestamp: '14:00',
        minutesPostpartum: 0,
        vitals: {
          systolicBP: 116,
          diastolicBP: 74,
          heartRate: 78,
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperature: 36.8,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 80,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 80,
          lossRateMlMin: 0,
          uterineTone: 'FIRM_CONTRACTED',
          activeBleeding: false
        },
        symptoms: [],
        recordedBy: 'Nurse K. Patel',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.67,
        derivedPulsePressure: 42,
        derivedMAP: 88.0
      },
      {
        id: 'obs-031-2',
        patientId: 'NG-031',
        timestamp: '14:15',
        minutesPostpartum: 15,
        vitals: {
          systolicBP: 111,
          diastolicBP: 72,
          heartRate: 89,
          respiratoryRate: 18,
          oxygenSaturation: 98,
          temperature: 36.9,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 110,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 190,
          lossRateMlMin: 7.3,
          uterineTone: 'BOGGY_RELAXED',
          activeBleeding: true
        },
        symptoms: ['PALLOR'],
        recordedBy: 'Nurse K. Patel',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.80,
        derivedPulsePressure: 39,
        derivedMAP: 85.0
      },
      {
        id: 'obs-031-3',
        patientId: 'NG-031',
        timestamp: '14:30',
        minutesPostpartum: 30,
        vitals: {
          systolicBP: 105,
          diastolicBP: 68,
          heartRate: 99,
          respiratoryRate: 20,
          oxygenSaturation: 97,
          temperature: 37.0,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 120,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 310,
          lossRateMlMin: 8.0,
          uterineTone: 'BOGGY_RELAXED',
          activeBleeding: true
        },
        symptoms: ['PALLOR', 'RESTLESSNESS'],
        recordedBy: 'Nurse K. Patel',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 0.94,
        derivedPulsePressure: 37,
        derivedMAP: 80.3
      },
      {
        id: 'obs-031-4',
        patientId: 'NG-031',
        timestamp: '14:45',
        minutesPostpartum: 45,
        vitals: {
          systolicBP: 99,
          diastolicBP: 64,
          heartRate: 109,
          respiratoryRate: 22,
          oxygenSaturation: 96,
          temperature: 37.1,
          consciousness: 'ALERT'
        },
        bloodLoss: {
          measuredLossMl: 120,
          collectionMethod: 'CALIBRATED_DRAPE',
          cumulativeLossMl: 430,
          lossRateMlMin: 8.0,
          uterineTone: 'ATONIC',
          activeBleeding: true
        },
        symptoms: ['PALLOR', 'DIAPHORESIS', 'RESTLESSNESS'],
        recordedBy: 'Nurse K. Patel',
        recordedByRole: 'STAFF_MIDWIFE',
        verificationState: 'VERIFIED',
        derivedShockIndex: 1.10,
        derivedPulsePressure: 35,
        derivedMAP: 75.7
      }
    ],
    activeAlerts: [
      {
        id: 'alt-031-1',
        patientId: 'NG-031',
        tier: 'AMBER',
        title: 'Hemodynamic Divergence: Shock Index 0.94',
        summary: 'Heart rate drifted to 99 bpm with SBP 105 mmHg at T+30m. Blood loss velocity accelerating.',
        clinicalRule: 'SI >= 0.90 + QBL > 300 mL within 30 min',
        triggeredAt: '14:30',
        minutesPostpartum: 30,
        acknowledged: true,
        acknowledgedBy: 'Nurse K. Patel',
        acknowledgedAt: '14:38',
        responseDeadlineMinutes: 10,
        escalatedToSenior: false,
        resolved: false
      },
      {
        id: 'alt-031-2',
        patientId: 'NG-031',
        tier: 'RED',
        title: 'CRITICAL: Occult Hemorrhage with Response Delay (SI 1.10)',
        summary: 'Critical threshold breach at 14:45. Bedside reassessment is overdue. Escalation Debt compounded to 84 (Critical).',
        clinicalRule: 'SI >= 1.10 + Loss > 400 mL + Overdue Response Protocol',
        triggeredAt: '14:45',
        minutesPostpartum: 45,
        acknowledged: false,
        responseDeadlineMinutes: 5,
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
        timestamp: '14:30',
        minutesPostpartum: 30,
        minutesElapsedFromTrigger: 0,
        clinicalNote: 'AMBER Alert: Hemodynamic divergence detected.'
      },
      {
        id: 'resp-031-2',
        patientId: 'NG-031',
        eventType: 'ALERT_TRIGGERED',
        actor: 'NadiGuard Real-Time Monitor',
        actorRole: 'AUTOMATED_ALGORITHM',
        timestamp: '14:45',
        minutesPostpartum: 45,
        minutesElapsedFromTrigger: 0,
        clinicalNote: 'RED Alert: Critical decompensation. Response overdue timer active.'
      }
    ],
    protocolTasks: PROTOCOL_PPH_STAGE1,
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
    if (rawPatient.id === 'NG-031') currentPostpartumMinutes = 61;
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
