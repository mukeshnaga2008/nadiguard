/**
 * NADIGUARD AI — Simulation Scenarios & Interactive Teaching Modules
 * 
 * Section 41 Requirements:
 * SCENARIO 1: NG-027 STABLE (80 → 120 → 145 → 155 mL, HR 78 → 80 → 79 → 78, SBP 116 → 116 → 118 → 118, State: GREEN)
 * SCENARIO 2: NG-024 DETERIORATING (80 → 190 → 310 → 430 mL, HR 78 → 89 → 99 → 109, SBP 116 → 111 → 105 → 99, State: GREEN → AMBER → RED)
 * SCENARIO 3: NG-031 RESPONSE DELAY (worsening trajectory, delayed response, Escalation Debt increases: 48 → 67 → 84)
 * SCENARIO 4: NG-038 DATA GAP (critical observations missing/stale, State: UNCERTAIN)
 */

import { SimulationScenario } from '../types';

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  // =========================================================
  // SCENARIO 1: NG-027 · STABLE PHYSIOLOGIC PATTERN
  // =========================================================
  {
    id: 'scn-01',
    code: 'STABLE_PHYSIOLOGIC',
    title: 'Scenario 1: NG-027 · Stable Postpartum Pattern',
    patientId: 'NG-027',
    clinicalArchetype: 'PHYSIOLOGIC_RECOVERY',
    description: 'Postpartum recovery with stable lochial loss and steady hemodynamic equilibrium. State remains GREEN throughout.',
    scriptedTimelineLengthMinutes: 45,
    steps: [
      {
        stepIndex: 0,
        minutesPostpartum: 0,
        description: 'T+0m: Delivery completed. Blood loss 80 mL. HR 78 bpm. SBP 116 mmHg. State: GREEN.',
        observationSnippet: {
          minutesPostpartum: 0,
          timestamp: '13:00'
        }
      },
      {
        stepIndex: 1,
        minutesPostpartum: 15,
        description: 'T+15m: Lochia steady. Blood loss 120 mL (+40 mL). HR 80 bpm. SBP 116 mmHg. State: GREEN.',
        observationSnippet: {
          minutesPostpartum: 15,
          timestamp: '13:15'
        }
      },
      {
        stepIndex: 2,
        minutesPostpartum: 30,
        description: 'T+30m: Uterine contraction maintained. Blood loss 145 mL (+25 mL). HR 79 bpm. SBP 118 mmHg. State: GREEN.',
        observationSnippet: {
          minutesPostpartum: 30,
          timestamp: '13:30'
        }
      },
      {
        stepIndex: 3,
        minutesPostpartum: 45,
        description: 'T+45m: Normal recovery confirmed. Blood loss 155 mL (+10 mL). HR 78 bpm. SBP 118 mmHg. State: GREEN.',
        observationSnippet: {
          minutesPostpartum: 45,
          timestamp: '13:45'
        }
      }
    ]
  },

  // =========================================================
  // SCENARIO 2: NG-024 · DETERIORATING TRAJECTORY
  // =========================================================
  {
    id: 'scn-02',
    code: 'OCCULT_DETERIORATION',
    title: 'Scenario 2: NG-024 · Deteriorating Maternal Trajectory',
    patientId: 'NG-024',
    clinicalArchetype: 'OCCULT_POSTPARTUM_HEMORRHAGE',
    description: 'Early occult trajectory divergence: blood loss accelerates, heart rate drifts upward while systolic BP drops. State progresses from GREEN → AMBER → RED.',
    scriptedTimelineLengthMinutes: 45,
    steps: [
      {
        stepIndex: 0,
        minutesPostpartum: 0,
        description: 'T+0m: Baseline. Blood loss 80 mL. HR 78 bpm. SBP 116 mmHg. Shock Index 0.67. State: GREEN.',
        observationSnippet: {
          minutesPostpartum: 0,
          timestamp: '14:15'
        }
      },
      {
        stepIndex: 1,
        minutesPostpartum: 15,
        description: 'T+15m: Occult blood loss begins. Blood loss 190 mL (+110 mL). HR drifts to 89 bpm. SBP 111 mmHg. SI 0.80. State: GREEN (Diverging).',
        observationSnippet: {
          minutesPostpartum: 15,
          timestamp: '14:30'
        }
      },
      {
        stepIndex: 2,
        minutesPostpartum: 30,
        description: 'T+30m: Trajectory divergence alert! Blood loss 310 mL (+120 mL). HR 99 bpm. SBP 105 mmHg. SI 0.94. State: AMBER. Reassessment overdue timer begins.',
        observationSnippet: {
          minutesPostpartum: 30,
          timestamp: '14:45'
        }
      },
      {
        stepIndex: 3,
        minutesPostpartum: 45,
        description: 'T+45m: Critical decompensation: Blood loss 430 mL (+120 mL). HR 109 bpm. SBP 99 mmHg. SI 1.10. State: RED. Immediate rapid response required.',
        observationSnippet: {
          minutesPostpartum: 45,
          timestamp: '15:00'
        }
      }
    ]
  },

  // =========================================================
  // SCENARIO 3: NG-031 · RESPONSE DELAY & ESCALATION DEBT
  // =========================================================
  {
    id: 'scn-03',
    code: 'RESPONSE_DELAY',
    title: 'Scenario 3: NG-031 · Response Delay & Escalation Debt',
    patientId: 'NG-031',
    clinicalArchetype: 'SEVERE_PREECLAMPSIA_DELAY',
    description: 'Uses the same worsening trajectory as NG-024, but clinical team response is delayed. Escalation Debt increases progressively (48 → 67 → 84) as the response clock runs.',
    scriptedTimelineLengthMinutes: 45,
    steps: [
      {
        stepIndex: 0,
        minutesPostpartum: 0,
        description: 'T+0m: Baseline. Blood loss 80 mL. HR 78 bpm. SBP 116 mmHg. State: GREEN. Normal starting point.',
        observationSnippet: {
          minutesPostpartum: 0,
          timestamp: '14:00'
        }
      },
      {
        stepIndex: 1,
        minutesPostpartum: 15,
        description: 'T+15m: Hemodynamic drift begins: Blood loss 190 mL. HR 89 bpm. SBP 111 mmHg. Early alert generated.',
        observationSnippet: {
          minutesPostpartum: 15,
          timestamp: '14:15'
        }
      },
      {
        stepIndex: 2,
        minutesPostpartum: 30,
        description: 'T+30m: Trajectory diverges: Blood loss 310 mL. HR 99 bpm. SBP 105 mmHg. Alert unacknowledged. Response delay accumulates (Debt rises to 67).',
        observationSnippet: {
          minutesPostpartum: 30,
          timestamp: '14:30'
        }
      },
      {
        stepIndex: 3,
        minutesPostpartum: 45,
        description: 'T+45m: Severe delay past protocol window: Blood loss 430 mL. HR 109 bpm. SBP 99 mmHg. Response clock 16 min overdue. Escalation Debt compounds to 84 (Critical multiplier 1.24x).',
        observationSnippet: {
          minutesPostpartum: 45,
          timestamp: '14:45'
        }
      }
    ]
  },

  // =========================================================
  // SCENARIO 4: NG-038 · DATA GAP & EPISTEMIC UNCERTAINTY
  // =========================================================
  {
    id: 'scn-04',
    code: 'DATA_GAP_UNCERTAIN',
    title: 'Scenario 4: NG-038 · Data Gap (No False Confidence)',
    patientId: 'NG-038',
    clinicalArchetype: 'RURAL_DATA_GAP_UNCERTAIN',
    description: 'Critical observations become stale or missing. NadiGuard avoids false reassurance: rather than displaying green, the state safely switches to UNCERTAIN.',
    scriptedTimelineLengthMinutes: 45,
    steps: [
      {
        stepIndex: 0,
        minutesPostpartum: 0,
        description: 'T+0m: Arrival vitals recorded. Blood loss estimated at 100 mL. HR 78 bpm. SBP 112 mmHg. Data confidence: HIGH.',
        observationSnippet: {
          minutesPostpartum: 0,
          timestamp: '13:25'
        }
      },
      {
        stepIndex: 1,
        minutesPostpartum: 15,
        description: 'T+15m: Partial check. HR 82 bpm. Blood loss estimate visual. Freshness window closing.',
        observationSnippet: {
          minutesPostpartum: 15,
          timestamp: '13:40'
        }
      },
      {
        stepIndex: 2,
        minutesPostpartum: 30,
        description: 'T+30m: Data gap develops: Blood loss 28 min old. Heart rate unrecorded. Blood pressure missing. Data Confidence drops to LOW. State: UNCERTAIN.',
        observationSnippet: {
          minutesPostpartum: 30,
          timestamp: '13:55'
        }
      },
      {
        stepIndex: 3,
        minutesPostpartum: 45,
        description: 'T+45m: Critical data silence: “Missing or stale data should not create false reassurance.” System displays UNCERTAIN: “Repeat assessment required before relying on current trajectory estimate.”',
        observationSnippet: {
          minutesPostpartum: 45,
          timestamp: '14:10'
        }
      }
    ]
  }
];
