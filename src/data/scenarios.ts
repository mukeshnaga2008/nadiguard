/**
 * NADIGUARD AI — Simulation Scenarios & Interactive Teaching Modules
 */

import { SimulationScenario } from '../types';

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'scn-01',
    code: 'OCCULT_PPH_ATONY',
    title: 'Occult Postpartum Hemorrhage with Narrowing Pulse Pressure',
    patientId: 'NG-024',
    clinicalArchetype: 'OCCULT_POSTPARTUM_HEMORRHAGE',
    description: 'Demonstrates how early tachycardia and narrowing pulse pressure expose occult internal/masked blood loss before overt hypotension crashes.',
    scriptedTimelineLengthMinutes: 60,
    steps: [
      {
        stepIndex: 0,
        minutesPostpartum: 0,
        description: 'T+0m: Delivery completed. Baseline vitals stable. Blood loss 120 mL.',
        observationSnippet: {
          minutesPostpartum: 0,
          timestamp: '14:15'
        }
      },
      {
        stepIndex: 1,
        minutesPostpartum: 15,
        description: 'T+15m: Occult blood loss begins. Heart rate creeps to 88 bpm. Drape shows 280 mL cumulative.',
        observationSnippet: {
          minutesPostpartum: 15,
          timestamp: '14:30'
        }
      },
      {
        stepIndex: 2,
        minutesPostpartum: 30,
        description: 'T+30m: Shock Index crosses 1.0 threshold (HR 102 / SBP 102). NadiGuard triggers AMBER Trajectory Divergence alert.',
        observationSnippet: {
          minutesPostpartum: 30,
          timestamp: '14:45'
        }
      },
      {
        stepIndex: 3,
        minutesPostpartum: 45,
        description: 'T+45m: Severe decompensation: SI 1.25, SBP drops to 94 mmHg, Pulse Pressure narrows to 22 mmHg. RED Critical alert.',
        observationSnippet: {
          minutesPostpartum: 45,
          timestamp: '15:00'
        }
      }
    ]
  },
  {
    id: 'scn-02',
    code: 'PREECLAMPSIA_DELAY',
    title: 'Hypertensive Urgency with Accumulating Escalation Debt',
    patientId: 'NG-031',
    clinicalArchetype: 'SEVERE_PREECLAMPSIA_DELAY',
    description: 'Highlights the response clock and escalation debt mechanism. Demonstrates compounding risk multiplier when Magnesium Sulfate administration is delayed.',
    scriptedTimelineLengthMinutes: 60,
    steps: [
      {
        stepIndex: 0,
        minutesPostpartum: 0,
        description: 'T+0m: Post-emergency cesarean. BP 148/94. Mild frontal headache noted.',
        observationSnippet: { minutesPostpartum: 0, timestamp: '14:00' }
      },
      {
        stepIndex: 1,
        minutesPostpartum: 20,
        description: 'T+20m: BP climbs to 158/102. Headache intensifies.',
        observationSnippet: { minutesPostpartum: 20, timestamp: '14:20' }
      },
      {
        stepIndex: 2,
        minutesPostpartum: 40,
        description: 'T+40m: Severe hypertension (168/110) + visual scotomata. RED alert triggered. 10-minute response clock starts.',
        observationSnippet: { minutesPostpartum: 40, timestamp: '14:40' }
      },
      {
        stepIndex: 3,
        minutesPostpartum: 60,
        description: 'T+60m: Clock expired 20 min ago without MgSO4 loading. Escalation Debt reaches CRITICAL (Multiplier 1.45x).',
        observationSnippet: { minutesPostpartum: 60, timestamp: '15:00' }
      }
    ]
  },
  {
    id: 'scn-03',
    code: 'RURAL_DATA_GAP',
    title: 'Rural Transfer with Epistemic Uncertainty & Data Gap',
    patientId: 'NG-038',
    clinicalArchetype: 'RURAL_DATA_GAP_UNCERTAIN',
    description: 'Illustrates how NadiGuard prevents false reassurance when vitals are missing or estimated visually, expanding confidence bounds and prompting bedside action.',
    scriptedTimelineLengthMinutes: 95,
    steps: [
      {
        stepIndex: 0,
        minutesPostpartum: 0,
        description: 'T+0m: Arrival from sub-center. Visual blood loss estimated at 200 mL.',
        observationSnippet: { minutesPostpartum: 0, timestamp: '13:25' }
      },
      {
        stepIndex: 1,
        minutesPostpartum: 30,
        description: 'T+30m: Incomplete observation recorded (missing SpO2/temp). Blood loss visual 350 mL.',
        observationSnippet: { minutesPostpartum: 30, timestamp: '13:55' }
      },
      {
        stepIndex: 2,
        minutesPostpartum: 95,
        description: 'T+95m: 65 minutes without vitals. Algorithmic confidence drops to 38%. Prompt for immediate verification.',
        observationSnippet: { minutesPostpartum: 95, timestamp: '15:00' }
      }
    ]
  }
];
