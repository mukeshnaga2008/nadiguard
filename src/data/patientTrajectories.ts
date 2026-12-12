/**
 * NADIGUARD AI — Dynamic Patient Trajectory Matrix & Clinical Profiles
 * 
 * Provides dynamically tailored, medically coherent trajectory time-series,
 * delta comparisons, protocol bundle fidelity, and SBAR continuity passports
 * for all four cohort patients (RED, GREEN, AMBER, UNCERTAIN) as well as
 * dynamic calculations for custom intake patients.
 */

import { Patient, RiskTier } from '../types';

export interface TrajectoryDataPoint {
  time: string;
  bloodLoss: number;
  hr: number;
  sbp: number;
  shockIndex: number;
}

export interface ParameterDelta {
  parameter: string;
  prior: string;
  current: string;
  delta: string;
  direction: string;
  meaning: string;
}

export interface ProtocolBundleItem {
  id: string;
  title: string;
  subtitle: string;
  statusText: string;
  statusType: 'COMPLETED' | 'OVERDUE' | 'ACTIVE' | 'PENDING';
}

export interface TimelineMilestone {
  time: string;
  summary: string;
  pphStatus: 'YES' | 'NO' | 'REVIEW';
  isCurrent?: boolean;
  isGap?: boolean;
}

export interface PatientTrajectoryProfile {
  tier: RiskTier;
  tierLabel: string;
  postpartumDuration: string;
  confidencePct: number;
  confidenceTier: string;
  completeness: number;
  freshness: number;
  consistency: number;
  requiredObs: number;
  escalationDebt: string;
  responseClock: string;
  fullTrajectory: TrajectoryDataPoint[];
  chartData: TrajectoryDataPoint[];
  whatChanged: {
    title: string;
    description: string;
    deltas: Array<{ text: string; isAlert: boolean }>;
    table: ParameterDelta[];
    transitionNotice: {
      title: string;
      conditionText: string;
      signalText: string;
    };
  };
  velocities: {
    bloodLossVelocity: string;
    bloodLossNote: string;
    hrAcceleration: string;
    hrNote: string;
    pulsePressure: string;
    pulsePressureNote: string;
    shockIndex: string;
    shockIndexNote: string;
  };
  timelineMilestones: TimelineMilestone[];
  protocol: {
    name: string;
    targetWindow: string;
    fidelityScore: number;
    items: ProtocolBundleItem[];
  };
  sbar: {
    situation: string;
    background: string;
    assessment: string;
    pphCriteria: 'YES' | 'NO' | 'REVIEW';
    recommendation: string;
    verifiedRole: string;
  };
}

export function getPatientTrajectoryProfile(
  patient: Patient,
  nurseName?: string,
  timelineWindow: '15m' | '30m' | 'full' = '15m'
): PatientTrajectoryProfile {
  const patientId = patient?.id || 'NG-024';

  // =========================================================================
  // 1. PATIENT NG-024: Aaradhya Varma (RED / Deteriorating Trajectory)
  // =========================================================================
  if (patientId === 'NG-024') {
    const obsList = patient?.observations && patient.observations.length > 0 ? patient.observations : [];
    const fullTrajectory: TrajectoryDataPoint[] = obsList.length > 0
      ? obsList.map(obs => ({
          time: obs.timestamp,
          bloodLoss: obs.bloodLoss?.cumulativeLossMl || 0,
          hr: obs.vitals?.heartRate || 80,
          sbp: obs.vitals?.systolicBP || 120,
          shockIndex: Number(((obs.vitals?.heartRate || 80) / Math.max(obs.vitals?.systolicBP || 120, 1)).toFixed(2))
        }))
      : [
          { time: '14:15', bloodLoss: 80, hr: 78, sbp: 116, shockIndex: 0.67 },
          { time: '14:30', bloodLoss: 190, hr: 89, sbp: 111, shockIndex: 0.80 },
          { time: '14:45', bloodLoss: 310, hr: 99, sbp: 105, shockIndex: 0.94 },
          { time: '15:00', bloodLoss: 430, hr: 109, sbp: 99, shockIndex: 1.10 }
        ];

    const chartData =
      timelineWindow === '15m'
        ? fullTrajectory.slice(-2)
        : timelineWindow === '30m'
        ? fullTrajectory.slice(-3)
        : fullTrajectory;

    const liveConfidence = patient?.dataConfidence?.overallScore ?? 78;
    const liveConfidenceTier = liveConfidence >= 70 ? 'High' : liveConfidence >= 40 ? 'Moderate' : 'Low';
    const liveDebt = patient?.escalationDebt?.debtScore ? `${patient.escalationDebt.debtScore} ↑` : '84 ↑';
    const liveClock = patient?.escalationDebt?.totalMinutesOverdue ? `${patient.escalationDebt.totalMinutesOverdue}:00 overdue` : '04:32';

    return {
      tier: 'RED',
      tierLabel: 'Deteriorating trajectory *',
      postpartumDuration: `${(obsList[obsList.length - 1]?.minutesPostpartum) || 45}m postpartum`,
      confidencePct: liveConfidence,
      confidenceTier: liveConfidenceTier,
      completeness: patient?.dataConfidence?.completenessScore ?? 100,
      freshness: patient?.dataConfidence?.freshnessScore ?? 90,
      consistency: patient?.dataConfidence?.consistencyScore ?? 80,
      requiredObs: 75,
      escalationDebt: liveDebt,
      responseClock: liveClock,
      fullTrajectory,
      chartData,
      whatChanged: {
        title: 'Occult Blood Loss Acceleration Triggered Transition: AMBER → RED',
        description:
          'Between 14:30 and 15:00, lochial blood loss rapidly accelerated from 190 mL to 430 mL with compensatory tachycardia (89 → 109 bpm) and narrowing pulse pressure (29 mmHg). Shock index crossed the critical 0.90 threshold and now rests at 1.10.',
        deltas: [
          { text: 'Blood loss rate accelerated (190 → 430 mL, loss rate 8.0 mL/min)', isAlert: true },
          { text: 'Heart rate trending upward (89 → 109 bpm, compensatory reflex)', isAlert: true },
          { text: 'SBP trending downward (111 → 99 mmHg, impending vascular decompensation)', isAlert: true },
          { text: 'Shock index breached critical boundary (0.80 → 1.10)', isAlert: true }
        ],
        table: [
          {
            parameter: 'Blood Loss',
            prior: '190 mL',
            current: '430 mL',
            delta: '+240 mL',
            direction: 'Accelerating ↑',
            meaning: 'Active lochial postpartum hemorrhage exceeding drape collection capacity'
          },
          {
            parameter: 'Heart Rate',
            prior: '89 bpm',
            current: '109 bpm',
            delta: '+20 bpm',
            direction: 'Rising ↑',
            meaning: 'Sympathetic compensatory reflex to maintain cardiac output under volume depletion'
          },
          {
            parameter: 'Systolic BP',
            prior: '111 mmHg',
            current: '99 mmHg',
            delta: '-12 mmHg',
            direction: 'Falling ↓',
            meaning: 'Early loss of systemic vascular compensation; approaching hypotension'
          },
          {
            parameter: 'Shock Index',
            prior: '0.80',
            current: '1.10',
            delta: '+0.30',
            direction: 'Critical ↑',
            meaning: 'Crossed 0.90 threshold; high likelihood of occult severe hypovolemia'
          },
          {
            parameter: 'Uterine Tone',
            prior: 'Boggy relaxed',
            current: 'Atonic',
            delta: '—',
            direction: 'Worsening ↓',
            meaning: 'Primary uterine atony requiring continuous bimanual compression'
          }
        ],
        transitionNotice: {
          title: 'PPH Criteria Engine: Transition to "YES"',
          conditionText:
            'Condition B Triggered: Postpartum blood loss reached 430 mL (≥ 300 mL threshold) concurrent with abnormal hemodynamics: Shock Index 1.10 (≥ 0.90) and tachycardia (109 bpm).',
          signalText:
            'Dual Signal Alignment: Guideline criteria assessment confirms guideline breach while trajectory temporal velocity detected accelerating drift 20 minutes prior.'
        }
      },
      velocities: {
        bloodLossVelocity: '+8.0 mL/min',
        bloodLossNote: 'Threshold: >1.5 mL/min (Accelerating ↑)',
        hrAcceleration: '+0.67 bpm/min',
        hrNote: '89 → 109 bpm (Compensatory tachycardia)',
        pulsePressure: '29 mmHg',
        pulsePressureNote: 'Down from 42 mmHg (Occult vasoconstriction)',
        shockIndex: '1.10',
        shockIndexNote: 'Normal: <0.70 · Critical threshold: >0.90'
      },
      timelineMilestones: [
        { time: '14:15', summary: '80 mL · SI 0.67', pphStatus: 'NO' },
        { time: '14:30', summary: '190 mL · SI 0.80', pphStatus: 'NO' },
        { time: '14:45', summary: '310 mL · SI 0.94', pphStatus: 'REVIEW' },
        { time: '15:00', summary: '430 mL · SI 1.10', pphStatus: 'YES', isCurrent: true }
      ],
      protocol: {
        name: 'Stage 1 PPH Care Bundle (FIGO / WHO)',
        targetWindow: 'Complete all 5 bundle elements within 15 minutes of trigger',
        fidelityScore: 72,
        items: [
          {
            id: 'p1',
            title: '1. Wide-bore IV Access (16G cannula)',
            subtitle: 'Rapid infusion of 500 mL Ringer Lactate initiated',
            statusText: 'Completed (14:32)',
            statusType: 'COMPLETED'
          },
          {
            id: 'p2',
            title: '2. Oxytocin 20 IU in 500 mL RL',
            subtitle: 'Uterotonic infusion active at 125 mL/hr',
            statusText: 'Completed (14:35)',
            statusType: 'COMPLETED'
          },
          {
            id: 'p3',
            title: '3. Tranexamic Acid (TXA 1g IV over 10 min)',
            subtitle: 'Recommended within 3 hours of birth — overdue by 48 min',
            statusText: 'OVERDUE (14:40)',
            statusType: 'OVERDUE'
          },
          {
            id: 'p4',
            title: '4. Continuous Uterine Massage & Bimanual Compression',
            subtitle: 'Midwife active at bedside',
            statusText: 'Active Ongoing',
            statusType: 'ACTIVE'
          },
          {
            id: 'p5',
            title: '5. Bladder Decompression & Calibrated Drape Weighing',
            subtitle: 'Foley catheter in situ; drain 150 mL clear urine',
            statusText: 'Completed (14:38)',
            statusType: 'COMPLETED'
          }
        ]
      },
      sbar: {
        situation: `Patient NG-024 (${patient.name}, 28y, P2L2) experiencing deteriorating postpartum trajectory with cumulative blood loss 430 mL, Shock Index 1.10, and escalating debt (84 min).`,
        background: 'Term spontaneous vaginal delivery at 14:15 with mediolateral episiotomy. Active 3rd stage management with Oxytocin 10 IU. Baseline SBP 116, HR 78, Hb 11.8 g/dL.',
        assessment: 'PPH Criteria: YES (Condition B Met). Severe uterine atony, decompensating shock index (1.10), narrowing pulse pressure (29 mmHg). High concern for occult hemorrhage.',
        pphCriteria: 'YES',
        recommendation: 'Immediate Senior Bedside Review. Administer IV Tranexamic Acid 1g stat; crossmatch 2 units PRBC; prepare intrauterine balloon tamponade (Bakri).',
        verifiedRole: nurseName || 'Sister S. Rao, RM'
      }
    };
  }

  // =========================================================================
  // 2. PATIENT NG-027: Sunita Deshmukh (GREEN / Stable Trajectory)
  // =========================================================================
  if (patientId === 'NG-027') {
    const obsList = patient?.observations && patient.observations.length > 0 ? patient.observations : [];
    const fullTrajectory: TrajectoryDataPoint[] = obsList.length > 0
      ? obsList.map((obs) => ({
          time: obs.timestamp,
          bloodLoss: obs.bloodLoss?.cumulativeLossMl || 0,
          hr: obs.vitals?.heartRate || 78,
          sbp: obs.vitals?.systolicBP || 116,
          shockIndex: Number(((obs.vitals?.heartRate || 78) / Math.max(obs.vitals?.systolicBP || 116, 1)).toFixed(2))
        }))
      : [
          { time: '13:00', bloodLoss: 80, hr: 78, sbp: 116, shockIndex: 0.67 },
          { time: '13:15', bloodLoss: 120, hr: 80, sbp: 116, shockIndex: 0.69 },
          { time: '13:30', bloodLoss: 145, hr: 79, sbp: 118, shockIndex: 0.67 },
          { time: '13:45', bloodLoss: 155, hr: 78, sbp: 118, shockIndex: 0.66 }
        ];

    const chartData =
      timelineWindow === '15m'
        ? fullTrajectory.slice(-2)
        : timelineWindow === '30m'
        ? fullTrajectory.slice(-3)
        : fullTrajectory;

    const liveConfidence = patient?.dataConfidence?.overallScore ?? 96;
    const liveConfidenceTier = liveConfidence >= 70 ? 'High' : liveConfidence >= 40 ? 'Moderate' : 'Low';
    const debtNum = patient?.escalationDebt?.debtScore;
    const liveDebt = typeof debtNum === 'number' ? (debtNum > 0 ? `${debtNum} ↑` : '0') : '0';
    const liveClock = patient?.escalationDebt?.totalMinutesOverdue ? `${patient.escalationDebt.totalMinutesOverdue}:00 overdue` : '00:00';

    return {
      tier: 'GREEN',
      tierLabel: 'Compensated / stable trajectory',
      postpartumDuration: `${(obsList[obsList.length - 1]?.minutesPostpartum) || 105}m postpartum`,
      confidencePct: liveConfidence,
      confidenceTier: liveConfidenceTier,
      completeness: patient?.dataConfidence?.completenessScore ?? 100,
      freshness: patient?.dataConfidence?.freshnessScore ?? 98,
      consistency: patient?.dataConfidence?.consistencyScore ?? 95,
      requiredObs: 92,
      escalationDebt: liveDebt,
      responseClock: liveClock,
      fullTrajectory,
      chartData,
      whatChanged: {
        title: 'Physiological Recovery & Stable Hemodynamics: NORMAL PHYSIOLOGY',
        description:
          'Between 13:00 and 13:45, lochial blood loss plateaued from 120 mL to 155 mL with a calm loss rate of 0.7 mL/min. Blood pressure remains normotensive (118/76 mmHg) with resting heart rate 78 bpm. Fundus is firmly contracted below umbilicus with zero escalation debt.',
        deltas: [
          { text: 'Blood loss plateaued (120 → 155 mL, normal lochial oozing)', isAlert: false },
          { text: 'Heart rate steady in resting range (80 → 78 bpm)', isAlert: false },
          { text: 'SBP normotensive and consistent (116 → 118 mmHg)', isAlert: false },
          { text: 'Shock index stable in safe physiological zone (0.69 → 0.66)', isAlert: false }
        ],
        table: [
          {
            parameter: 'Blood Loss',
            prior: '120 mL',
            current: '155 mL',
            delta: '+35 mL',
            direction: 'Plateaued →',
            meaning: 'Expected physiological lochia; no active uterine bleeding'
          },
          {
            parameter: 'Heart Rate',
            prior: '80 bpm',
            current: '78 bpm',
            delta: '-2 bpm',
            direction: 'Resting →',
            meaning: 'Normal autonomic equilibrium and absence of hypovolemic stress'
          },
          {
            parameter: 'Systolic BP',
            prior: '116 mmHg',
            current: '118 mmHg',
            delta: '+2 mmHg',
            direction: 'Normotensive →',
            meaning: 'Stable cardiac output and vascular tone'
          },
          {
            parameter: 'Shock Index',
            prior: '0.69',
            current: '0.66',
            delta: '-0.03',
            direction: 'Optimal →',
            meaning: 'Well below 0.70 threshold; reassuring microcirculatory perfusion'
          },
          {
            parameter: 'Uterine Tone',
            prior: 'Firm contracted',
            current: 'Firm & Contracted',
            delta: '—',
            direction: 'Optimal →',
            meaning: 'Fundus hard, midline, and firmly contracted with minimal lochia rubra'
          }
        ],
        transitionNotice: {
          title: 'PPH Criteria Engine: "NO" (Criteria Not Met)',
          conditionText:
            'Normal Hemodynamic Recovery: Cumulative blood loss 155 mL is well below the 500 mL vaginal and 1000 mL cesarean thresholds. Vital signs within healthy physiological ranges.',
          signalText:
            'Favorable Trajectory Concordance: Trajectory intelligence reports stable compensatory slope with zero overdue response debt.'
        }
      },
      velocities: {
        bloodLossVelocity: '+0.7 mL/min',
        bloodLossNote: 'Expected post-cesarean lochia (<1.5 mL/min)',
        hrAcceleration: '-0.05 bpm/min',
        hrNote: '78 bpm (Resting recovery)',
        pulsePressure: '42 mmHg',
        pulsePressureNote: 'Stable stroke volume (Normal: 35-50 mmHg)',
        shockIndex: '0.66',
        shockIndexNote: 'Normal physiological range (0.50 - 0.70)'
      },
      timelineMilestones: [
        { time: '13:00', summary: '80 mL · SI 0.67', pphStatus: 'NO' },
        { time: '13:15', summary: '120 mL · SI 0.69', pphStatus: 'NO' },
        { time: '13:30', summary: '145 mL · SI 0.67', pphStatus: 'NO' },
        { time: '13:45', summary: '155 mL · SI 0.66', pphStatus: 'NO', isCurrent: true }
      ],
      protocol: {
        name: 'Routine Post-Cesarean 4th Stage Care (PACU Protocol)',
        targetWindow: 'Vital signs every 15m; fundal checks every 30m in recovery unit',
        fidelityScore: 100,
        items: [
          {
            id: 'pacu-1',
            title: '1. Hourly Post-Op Vitals & Calibrated Pad Inspection',
            subtitle: 'Normotensive, temperature 36.8°C, surgical dressing dry and intact',
            statusText: 'Completed (13:15)',
            statusType: 'COMPLETED'
          },
          {
            id: 'pacu-2',
            title: '2. Fundal Height & Uterine Tone Assessment',
            subtitle: 'Fundus hard, well contracted 2cm below umbilicus',
            statusText: 'Completed (13:30)',
            statusType: 'COMPLETED'
          },
          {
            id: 'pacu-3',
            title: '3. Post-Cesarean Bladder Output Verification',
            subtitle: 'Foley drain bag drained 180 mL clear amber urine',
            statusText: 'Completed (13:45)',
            statusType: 'COMPLETED'
          },
          {
            id: 'pacu-4',
            title: '4. Maternal Skin-to-Skin Bonding Facilitated',
            subtitle: 'Infant warm, latching well at breast in PACU',
            statusText: 'Active Ongoing',
            statusType: 'ACTIVE'
          },
          {
            id: 'pacu-5',
            title: '5. Post-Operative Pain Score & Multimodal Analgesia',
            subtitle: 'VAS Pain Score 2/10; IV Paracetamol running smoothly',
            statusText: 'Completed (13:45)',
            statusType: 'COMPLETED'
          }
        ]
      },
      sbar: {
        situation: `Patient NG-027 (${patient.name}, 31y, P1L1) in PACU following elective LSCS. Experiencing uneventful physiological recovery with zero escalation debt.`,
        background: 'Elective lower segment cesarean section at 13:00 for breech presentation. Estimated intraoperative blood loss 350 mL. Baseline BP 116/74, HR 78, Hb 12.2 g/dL.',
        assessment: 'PPH Criteria: NO (PPH criteria not currently met). Hemodynamically stable, normotensive (BP 118/76), resting pulse (78 bpm), Shock Index 0.66. Fundus firm.',
        pphCriteria: 'NO',
        recommendation: 'Complete mandatory 2-hour PACU recovery protocol. Prepare safe transition to Maternity Postnatal Ward at 15:00 if vitals remain stable.',
        verifiedRole: nurseName || 'Nurse R. Joseph, RN'
      }
    };
  }

  // =========================================================================
  // 3. PATIENT NG-031: Meera Krishnan (AMBER / Response Delay Trajectory)
  // =========================================================================
  if (patientId === 'NG-031') {
    const obsList = patient?.observations && patient.observations.length > 0 ? patient.observations : [];
    const fullTrajectory: TrajectoryDataPoint[] = obsList.length > 0
      ? obsList.map((obs) => ({
          time: obs.timestamp,
          bloodLoss: obs.bloodLoss?.cumulativeLossMl || 0,
          hr: obs.vitals?.heartRate || 89,
          sbp: obs.vitals?.systolicBP || 105,
          shockIndex: Number(((obs.vitals?.heartRate || 89) / Math.max(obs.vitals?.systolicBP || 105, 1)).toFixed(2))
        }))
      : [
          { time: '14:00', bloodLoss: 80, hr: 78, sbp: 116, shockIndex: 0.67 },
          { time: '14:15', bloodLoss: 190, hr: 89, sbp: 111, shockIndex: 0.80 },
          { time: '14:30', bloodLoss: 310, hr: 99, sbp: 105, shockIndex: 0.94 },
          { time: '14:45', bloodLoss: 430, hr: 109, sbp: 99, shockIndex: 1.10 }
        ];

    const chartData =
      timelineWindow === '15m'
        ? fullTrajectory.slice(-2)
        : timelineWindow === '30m'
        ? fullTrajectory.slice(-3)
        : fullTrajectory;

    const liveConfidence = patient?.dataConfidence?.overallScore ?? 82;
    const liveConfidenceTier = liveConfidence >= 70 ? 'High' : liveConfidence >= 40 ? 'Moderate' : 'Low';
    const debtNum = patient?.escalationDebt?.debtScore;
    const liveDebt = typeof debtNum === 'number' ? (debtNum > 0 ? `${debtNum} ↑` : '0') : '54 ↑';
    const liveClock = patient?.escalationDebt?.totalMinutesOverdue ? `${patient.escalationDebt.totalMinutesOverdue}:00 overdue` : '02:15';

    return {
      tier: 'AMBER',
      tierLabel: 'Trajectory changing / response lag',
      postpartumDuration: `${(obsList[obsList.length - 1]?.minutesPostpartum) || 90}m postpartum`,
      confidencePct: liveConfidence,
      confidenceTier: liveConfidenceTier,
      completeness: patient?.dataConfidence?.completenessScore ?? 100,
      freshness: patient?.dataConfidence?.freshnessScore ?? 88,
      consistency: patient?.dataConfidence?.consistencyScore ?? 75,
      requiredObs: 80,
      escalationDebt: liveDebt,
      responseClock: liveClock,
      fullTrajectory,
      chartData,
      whatChanged: {
        title: 'Escalation Debt Compounding: Persistent Response Lag in Stage 1 Care',
        description:
          'Between 14:15 and 14:45, lochial blood loss increased from 190 mL to 430 mL while compensatory tachycardia accelerated (89 → 109 bpm) and SBP dropped to 99 mmHg. An AMBER alert triggered at 14:30, but required bedside response interventions have lagged, compounding Escalation Debt to 54.',
        deltas: [
          { text: 'Lochial blood loss accumulating (190 → 430 mL with uterine relaxation)', isAlert: true },
          { text: 'Compensatory tachycardia widening (89 → 109 bpm)', isAlert: true },
          { text: 'Systolic BP dropping toward hypotension (111 → 99 mmHg)', isAlert: true },
          { text: 'Escalation Debt compounding (+54 min institutional response delay)', isAlert: true }
        ],
        table: [
          {
            parameter: 'Blood Loss',
            prior: '190 mL',
            current: '430 mL',
            delta: '+240 mL',
            direction: 'Rising ↑',
            meaning: 'Ongoing postpartum bleeding with lochial pooling in relaxed lower uterine segment'
          },
          {
            parameter: 'Heart Rate',
            prior: '89 bpm',
            current: '109 bpm',
            delta: '+20 bpm',
            direction: 'Tachycardia ↑',
            meaning: 'Sympathetic tachycardic drive responding to acute intravascular lochial loss'
          },
          {
            parameter: 'Systolic BP',
            prior: '111 mmHg',
            current: '99 mmHg',
            delta: '-12 mmHg',
            direction: 'Falling ↓',
            meaning: 'Borderline hypotension indicating compensatory vasoconstrictor fatigue'
          },
          {
            parameter: 'Shock Index',
            prior: '0.80',
            current: '1.10',
            delta: '+0.30',
            direction: 'Elevated ↑',
            meaning: 'Crossed 0.90 threshold at 14:30; response protocol initiation overdue'
          },
          {
            parameter: 'Uterine Tone',
            prior: 'Boggy relaxed',
            current: 'Atonic',
            delta: '—',
            direction: 'Deteriorating ↓',
            meaning: 'Fundus soft requiring urgent continuous physical and pharmacological stimulation'
          }
        ],
        transitionNotice: {
          title: 'PPH Criteria Engine: "YES" / Urgent Bedside Action',
          conditionText:
            'Guideline Alert: Blood loss reached 430 mL concurrent with Shock Index 1.10 (≥ 0.90). Hemodynamic divergence confirmed by mathematical pipeline.',
          signalText:
            'Critical Gap Alert: While trajectory was flagged at 14:30, bedside interventions (TXA & obstetrician review) have accumulated 54 minutes of Escalation Debt.'
        }
      },
      velocities: {
        bloodLossVelocity: '+8.0 mL/min',
        bloodLossNote: 'Threshold: >1.5 mL/min (Persistent lochial flow)',
        hrAcceleration: '+0.67 bpm/min',
        hrNote: 'Compensatory tachycardia in progress',
        pulsePressure: '35 mmHg',
        pulsePressureNote: 'Down from 42 mmHg (Narrowing pulse pressure)',
        shockIndex: '1.10',
        shockIndexNote: 'Threshold breach with documented response delay'
      },
      timelineMilestones: [
        { time: '14:00', summary: '80 mL · SI 0.67', pphStatus: 'NO' },
        { time: '14:15', summary: '190 mL · SI 0.80', pphStatus: 'NO' },
        { time: '14:30', summary: '310 mL · SI 0.94', pphStatus: 'REVIEW' },
        { time: '14:45', summary: '430 mL · SI 1.10', pphStatus: 'YES', isCurrent: true }
      ],
      protocol: {
        name: 'Stage 1 PPH Care Bundle (Response Overdue)',
        targetWindow: 'Complete all elements within 10 minutes of AMBER trigger',
        fidelityScore: 58,
        items: [
          {
            id: 'p31-1',
            title: '1. Wide-bore IV Cannula 16G',
            subtitle: 'Infusion of crystalloids running at bedside',
            statusText: 'Completed (14:35)',
            statusType: 'COMPLETED'
          },
          {
            id: 'p31-2',
            title: '2. Fundal Massage & Oxytocin Infusion',
            subtitle: 'Initiated 20 IU in 500 mL RL',
            statusText: 'Completed (14:38)',
            statusType: 'COMPLETED'
          },
          {
            id: 'p31-3',
            title: '3. Tranexamic Acid (TXA 1g IV)',
            subtitle: 'Overdue by 7 minutes — awaiting midwife verification',
            statusText: 'PENDING VERIFICATION',
            statusType: 'OVERDUE'
          },
          {
            id: 'p31-4',
            title: '4. Calibrated Drape Gravimetric Weighing',
            subtitle: 'Drape in situ, active continuous lochia quantification',
            statusText: 'Active Ongoing',
            statusType: 'ACTIVE'
          },
          {
            id: 'p31-5',
            title: '5. Senior Obstetrician Bedside Escalation',
            subtitle: 'Call placed at 14:30, physical arrival overdue by 8 minutes',
            statusText: 'OVERDUE (14:37)',
            statusType: 'OVERDUE'
          }
        ]
      },
      sbar: {
        situation: `Patient NG-031 (${patient.name}, 25y, P1L0) in HDU experiencing acute lochial deterioration with rising Shock Index (1.10) and unmanaged response lag (Escalation Debt 54).`,
        background: 'Spontaneous vaginal delivery at 14:00. Uterus relaxed with occult lochial pooling. Baseline BP 116/74, HR 78, Hb 11.2 g/dL.',
        assessment: 'PPH Criteria: YES (Condition B Met). Hemodynamic divergence detected at 14:30. Institutional response delayed: TXA and senior review overdue.',
        pphCriteria: 'YES',
        recommendation: 'Immediate bedside arrival of Senior Obstetrician. Stat administration of IV Tranexamic Acid 1g; reassess uterine contractility.',
        verifiedRole: nurseName || 'Nurse K. Patel, RN'
      }
    };
  }

  // =========================================================================
  // 4. PATIENT NG-038: Kavita Bai (UNCERTAIN / Data-Gap Trajectory)
  // =========================================================================
  if (patientId === 'NG-038') {
    const obsList = patient?.observations && patient.observations.length > 0 ? patient.observations : [];
    const fullTrajectory: TrajectoryDataPoint[] = obsList.length > 0
      ? obsList.map((obs) => ({
          time: obs.timestamp,
          bloodLoss: obs.bloodLoss?.cumulativeLossMl || 0,
          hr: obs.vitals?.heartRate || 87,
          sbp: obs.vitals?.systolicBP || 108,
          shockIndex: Number(((obs.vitals?.heartRate || 87) / Math.max(obs.vitals?.systolicBP || 108, 1)).toFixed(2))
        }))
      : [
          { time: '13:25', bloodLoss: 200, hr: 82, sbp: 110, shockIndex: 0.75 },
          { time: '13:40', bloodLoss: 270, hr: 87, sbp: 108, shockIndex: 0.81 },
          { time: '13:55', bloodLoss: 350, hr: 92, sbp: 106, shockIndex: 0.87 }
        ];

    const chartData =
      timelineWindow === '15m'
        ? fullTrajectory.slice(-2)
        : timelineWindow === '30m'
        ? fullTrajectory.slice(-2)
        : fullTrajectory;

    const liveConfidence = patient?.dataConfidence?.overallScore ?? 28;
    const liveConfidenceTier = liveConfidence >= 70 ? 'High' : liveConfidence >= 40 ? 'Moderate' : 'Low (Data Gap)';
    const debtNum = patient?.escalationDebt?.debtScore;
    const liveDebt = typeof debtNum === 'number' ? (debtNum > 0 ? `${debtNum} ?` : '0') : '42 ?';
    const liveClock = patient?.escalationDebt?.totalMinutesOverdue ? `${patient.escalationDebt.totalMinutesOverdue}:00 overdue` : '00:00';

    return {
      tier: 'UNCERTAIN',
      tierLabel: 'Uncertain trajectory / data gap',
      postpartumDuration: `${(obsList[obsList.length - 1]?.minutesPostpartum) || 70}m postpartum`,
      confidencePct: liveConfidence,
      confidenceTier: liveConfidenceTier,
      completeness: patient?.dataConfidence?.completenessScore ?? 45,
      freshness: patient?.dataConfidence?.freshnessScore ?? 30,
      consistency: patient?.dataConfidence?.consistencyScore ?? 50,
      requiredObs: 20,
      escalationDebt: liveDebt,
      responseClock: liveClock,
      fullTrajectory,
      chartData,
      whatChanged: {
        title: 'High Epistemic Uncertainty: 30-Minute Data Gap & Visual Blood Loss Estimate',
        description:
          'Patient transferred from primary health center with unquantified visual lochia estimate (350 mL) and an unmonitored 30-minute vital gap between 13:25 and 13:55. Borderline tachycardia (92 bpm) and shock index 0.87 detected without continuous collection drape. Epistemic fallback forces UNCERTAIN risk tier.',
        deltas: [
          { text: 'Blood loss uncalibrated (200 → 350 mL, visual estimation only)', isAlert: true },
          { text: 'Prolonged monitoring gap (30 minutes without documented vitals)', isAlert: true },
          { text: 'Heart rate drifting upward (82 → 92 bpm, borderline tachycardia)', isAlert: true },
          { text: 'Data Confidence severely degraded (28% - epistemic penalty applied)', isAlert: true }
        ],
        table: [
          {
            parameter: 'Blood Loss',
            prior: '200 mL',
            current: '350 mL',
            delta: '+150 mL',
            direction: 'Uncertain ?',
            meaning: 'Visual lochial pad count without calibrated collection drape; high risk of underestimation'
          },
          {
            parameter: 'Heart Rate',
            prior: '82 bpm',
            current: '92 bpm',
            delta: '+10 bpm',
            direction: 'Drifting ↑',
            meaning: 'Borderline tachycardia, with missing intermediate observations during transfer'
          },
          {
            parameter: 'Systolic BP',
            prior: '110 mmHg',
            current: '106 mmHg',
            delta: '-4 mmHg',
            direction: 'Uncertain ?',
            meaning: 'Single manual sphygmomanometer reading; continuous automated NIBP needed'
          },
          {
            parameter: 'Shock Index',
            prior: '0.75',
            current: '0.87',
            delta: '+0.12',
            direction: 'Borderline ↑',
            meaning: 'Approaching 0.90 threshold under high data missingness penalty'
          },
          {
            parameter: 'Uterine Tone',
            prior: 'Boggy relaxed',
            current: 'Boggy',
            delta: '—',
            direction: 'Unconfirmed ?',
            meaning: 'Reported boggy at PHC; formal fundal palpation at receiving facility pending'
          }
        ],
        transitionNotice: {
          title: 'PPH Criteria Engine: "REVIEW" (Data Gap / Uncalibrated Loss)',
          conditionText:
            'Epistemic Guardrail Active: Due to visual estimation and 30-minute observation missingness, deterministic criteria cannot rule out PPH. Clinical review mandated.',
          signalText:
            'Safety Protocol: When data confidence falls below 40%, NadiGuard automatically overrides algorithmic optimization with conservative manual verification.'
        }
      },
      velocities: {
        bloodLossVelocity: '+5.0 mL/min (Estimated)',
        bloodLossNote: 'Visual pad count (Uncalibrated drape required)',
        hrAcceleration: '+0.33 bpm/min',
        hrNote: 'Extrapolated across unmonitored gap',
        pulsePressure: '40 mmHg',
        pulsePressureNote: 'Single manual reading (Baseline uncertain)',
        shockIndex: '0.87',
        shockIndexNote: 'Data confidence 28% (Epistemic penalty applied)'
      },
      timelineMilestones: [
        { time: '13:25', summary: '200 mL · SI 0.75', pphStatus: 'REVIEW' },
        { time: '13:40', summary: 'Missing Data Gap (15m)', pphStatus: 'REVIEW', isGap: true },
        { time: '13:55', summary: '350 mL · SI 0.87', pphStatus: 'REVIEW', isCurrent: true }
      ],
      protocol: {
        name: 'Rural Triage Intake & Mandatory Data Acquisition Protocol',
        targetWindow: 'Complete full multi-parameter vitals & drape within 10 min',
        fidelityScore: 40,
        items: [
          {
            id: 'p38-1',
            title: '1. Apply Calibrated Under-Buttocks Collection Drape',
            subtitle: 'Replace visual pads with gravimetric calibrated pouch',
            statusText: 'URGENTLY PENDING',
            statusType: 'OVERDUE'
          },
          {
            id: 'p38-2',
            title: '2. Multi-Parameter Vital Signs (HR, NIBP, RR, SpO2, Temp)',
            subtitle: 'Respiratory rate and SpO2 currently missing from intake log',
            statusText: 'INCOMPLETE',
            statusType: 'OVERDUE'
          },
          {
            id: 'p38-3',
            title: '3. Fundal Height & Uterine Tone Palpation',
            subtitle: 'Uterine fundus soft/boggy; initiate gentle massage',
            statusText: 'Completed (13:56)',
            statusType: 'COMPLETED'
          },
          {
            id: 'p38-4',
            title: '4. Emergency Point-of-Care Hemoglobin / Hematocrit',
            subtitle: 'Blood sample drawn at intake; awaiting rapid centrifuge',
            statusText: 'Active Ongoing',
            statusType: 'ACTIVE'
          },
          {
            id: 'p38-5',
            title: '5. Peripheral IV Line Placement (18G cannula)',
            subtitle: '18G cannula placed in left forearm, patent and secured',
            statusText: 'Completed (13:58)',
            statusType: 'COMPLETED'
          }
        ]
      },
      sbar: {
        situation: `Patient NG-038 (${patient.name}, 36y, P4L4) rural triage transfer presenting with high clinical uncertainty, 30-min data gap, and visual blood loss estimate 350 mL.`,
        background: 'Grand multipara delivered at primary health center at 13:25. Transferred for observation. Past history of postpartum hemorrhage in 3rd delivery. Baseline Hb 9.4 g/dL.',
        assessment: 'PPH Criteria: REVIEW (Data Gap). High epistemic uncertainty (Data Confidence 28%). Borderline Shock Index 0.87 with unverified blood loss.',
        pphCriteria: 'REVIEW',
        recommendation: 'Immediate bedside data acquisition: replace visual pads with calibrated drape, complete continuous multi-parameter vitals, urgent obstetric evaluation.',
        verifiedRole: nurseName || 'Sister B. Kumari, ANM'
      }
    };
  }

  // =========================================================================
  // 5. GENERIC / USER-ENTERED PATIENT DYNAMIC DERIVATION
  // =========================================================================
  const observations = patient?.observations || [];
  const fullTrajectory: TrajectoryDataPoint[] = observations.map((obs) => ({
    time: obs.timestamp,
    bloodLoss: obs.bloodLoss.cumulativeLossMl,
    hr: obs.vitals.heartRate,
    sbp: obs.vitals.systolicBP,
    shockIndex: Number((obs.derivedShockIndex || obs.vitals.heartRate / obs.vitals.systolicBP).toFixed(2))
  }));

  const chartData =
    timelineWindow === '15m'
      ? fullTrajectory.slice(-3)
      : timelineWindow === '30m'
      ? fullTrajectory.slice(-5)
      : fullTrajectory;

  const latestObs = observations[observations.length - 1];
  const firstObs = observations[0] || latestObs;
  const currentSI = fullTrajectory.length > 0 ? fullTrajectory[fullTrajectory.length - 1].shockIndex : 0.70;
  const currentLoss = latestObs ? latestObs.bloodLoss.cumulativeLossMl : 120;
  const isRed = currentSI >= 0.90 || currentLoss >= 500;
  const isAmber = (currentSI >= 0.80 || currentLoss >= 300) && !isRed;

  const derivedTier: RiskTier = isRed ? 'RED' : isAmber ? 'AMBER' : 'GREEN';

  return {
    tier: derivedTier,
    tierLabel: isRed ? 'Deteriorating trajectory *' : isAmber ? 'Trajectory changing / response lag' : 'Compensated / stable trajectory',
    postpartumDuration: `${latestObs?.minutesPostpartum || 45}m postpartum`,
    confidencePct: patient?.dataConfidence?.overallScore ?? 85,
    confidenceTier: (patient?.dataConfidence?.overallScore ?? 85) >= 70 ? 'High' : 'Moderate',
    completeness: patient?.dataConfidence?.completenessScore ?? 100,
    freshness: patient?.dataConfidence?.freshnessScore ?? 90,
    consistency: patient?.dataConfidence?.consistencyScore ?? 85,
    requiredObs: 80,
    escalationDebt: typeof patient?.escalationDebt?.debtScore === 'number'
      ? (patient.escalationDebt.debtScore > 0 ? `${patient.escalationDebt.debtScore} ↑` : '0')
      : isRed ? '72 ↑' : isAmber ? '35 ↑' : '0',
    responseClock: patient?.escalationDebt?.totalMinutesOverdue ? `${patient.escalationDebt.totalMinutesOverdue}:00 overdue` : (isRed ? '05:00' : '00:00'),
    fullTrajectory,
    chartData: chartData.length > 0 ? chartData : [{ time: '12:00', bloodLoss: 100, hr: 80, sbp: 120, shockIndex: 0.67 }],
    whatChanged: {
      title: `${patient?.name || 'Patient'} Observation Trajectory Review`,
      description: `Cumulative blood loss currently at ${currentLoss} mL with latest heart rate ${latestObs?.vitals.heartRate || 80} bpm and SBP ${latestObs?.vitals.systolicBP || 116} mmHg. Shock index calculated at ${currentSI.toFixed(2)}.`,
      deltas: [
        { text: `Blood loss total: ${currentLoss} mL`, isAlert: currentLoss >= 300 },
        { text: `Heart rate: ${latestObs?.vitals.heartRate || 80} bpm`, isAlert: (latestObs?.vitals.heartRate || 80) >= 100 },
        { text: `Systolic BP: ${latestObs?.vitals.systolicBP || 116} mmHg`, isAlert: (latestObs?.vitals.systolicBP || 116) <= 90 },
        { text: `Shock index: ${currentSI.toFixed(2)}`, isAlert: currentSI >= 0.90 }
      ],
      table: [
        {
          parameter: 'Blood Loss',
          prior: `${firstObs?.bloodLoss.cumulativeLossMl || 0} mL`,
          current: `${currentLoss} mL`,
          delta: `+${currentLoss - (firstObs?.bloodLoss.cumulativeLossMl || 0)} mL`,
          direction: currentLoss >= 300 ? 'Rising ↑' : 'Stable →',
          meaning: 'Measured postpartum lochial blood loss'
        },
        {
          parameter: 'Heart Rate',
          prior: `${firstObs?.vitals.heartRate || 75} bpm`,
          current: `${latestObs?.vitals.heartRate || 80} bpm`,
          delta: `${(latestObs?.vitals.heartRate || 80) - (firstObs?.vitals.heartRate || 75)} bpm`,
          direction: (latestObs?.vitals.heartRate || 80) >= 95 ? 'Tachycardia ↑' : 'Stable →',
          meaning: 'Autonomic compensation tracking'
        },
        {
          parameter: 'Systolic BP',
          prior: `${firstObs?.vitals.systolicBP || 120} mmHg`,
          current: `${latestObs?.vitals.systolicBP || 116} mmHg`,
          delta: `${(latestObs?.vitals.systolicBP || 116) - (firstObs?.vitals.systolicBP || 120)} mmHg`,
          direction: 'Normotensive →',
          meaning: 'Perfusion pressure stability'
        },
        {
          parameter: 'Shock Index',
          prior: `${firstObs ? (firstObs.vitals.heartRate / firstObs.vitals.systolicBP).toFixed(2) : '0.65'}`,
          current: `${currentSI.toFixed(2)}`,
          delta: `${(currentSI - (firstObs ? firstObs.vitals.heartRate / firstObs.vitals.systolicBP : 0.65)).toFixed(2)}`,
          direction: currentSI >= 0.90 ? 'Alert ↑' : 'Optimal →',
          meaning: 'Microcirculatory perfusion index'
        }
      ],
      transitionNotice: {
        title: `PPH Criteria Evaluation for ${patient?.name || 'Patient'}`,
        conditionText: `Evaluated across ${observations.length} time-series observations against FIGO / WHO definitions.`,
        signalText: 'Clinical decision-support prototype. Bedside clinician review required.'
      }
    },
    velocities: {
      bloodLossVelocity: `${latestObs?.bloodLoss.lossRateMlMin || 1.2} mL/min`,
      bloodLossNote: 'Threshold: >1.5 mL/min',
      hrAcceleration: '+0.15 bpm/min',
      hrNote: 'Hemodynamic trend',
      pulsePressure: `${(latestObs?.vitals.systolicBP || 116) - (latestObs?.vitals.diastolicBP || 74)} mmHg`,
      pulsePressureNote: 'Normal stroke volume',
      shockIndex: currentSI.toFixed(2),
      shockIndexNote: currentSI >= 0.90 ? 'Critical boundary breach' : 'Stable range'
    },
    timelineMilestones: observations.map((obs) => ({
      time: obs.timestamp,
      summary: `${obs.bloodLoss.cumulativeLossMl} mL · SI ${(obs.vitals.heartRate / obs.vitals.systolicBP).toFixed(2)}`,
      pphStatus: obs.bloodLoss.cumulativeLossMl >= 500 ? 'YES' : obs.bloodLoss.cumulativeLossMl >= 300 ? 'REVIEW' : 'NO'
    })),
    protocol: {
      name: isRed ? 'Stage 1 PPH Care Bundle (FIGO / WHO)' : 'Routine Postpartum Maternal Care',
      targetWindow: 'Complete observations according to institutional protocol',
      fidelityScore: isRed ? 75 : 95,
      items: [
        {
          id: 'gen-1',
          title: '1. Multi-Parameter Vital Signs Check',
          subtitle: 'Continuous hemodynamic monitoring',
          statusText: 'Completed',
          statusType: 'COMPLETED'
        },
        {
          id: 'gen-2',
          title: '2. Fundal Palpation & Uterine Tone Check',
          subtitle: 'Assess contractility and lochial flow',
          statusText: 'Completed',
          statusType: 'COMPLETED'
        },
        {
          id: 'gen-3',
          title: '3. Calibrated Drape Gravimetric Weighing',
          subtitle: 'Quantify cumulative lochial loss',
          statusText: 'Active Ongoing',
          statusType: 'ACTIVE'
        }
      ]
    },
    sbar: {
      situation: `Patient ${patient?.id || 'NG-024'} (${patient?.name || 'Aaradhya Varma'}, ${patient?.age || 28}y, P${patient?.para || 1}L${patient?.para || 1}) currently monitored in ${patient?.bedNumber || 'LDR-04'}.`,
      background: `Delivery timestamp ${patient?.deliveryTimestamp || '14:15'}. Baseline BP ${patient?.baseline?.bookingSBP || 116}/${patient?.baseline?.bookingDBP || 74}, HR ${patient?.baseline?.bookingHR || 78}.`,
      assessment: `PPH Criteria: ${isRed ? 'YES' : isAmber ? 'REVIEW' : 'NO'}. Current blood loss ${currentLoss} mL with Shock Index ${currentSI.toFixed(2)}.`,
      pphCriteria: isRed ? 'YES' : isAmber ? 'REVIEW' : 'NO',
      recommendation: 'Continue regular bedside monitoring and vital sign trajectory assessments per protocol.',
      verifiedRole: nurseName || patient?.primaryMidwife || 'Staff Midwife'
    }
  };
}
