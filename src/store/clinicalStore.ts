import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Patient, ScenarioType } from '../types/clinical';

const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'P-1024',
    name: 'Elena Rostova',
    age: 29,
    parity: 'G2 P2',
    deliveryTimeFormatted: '42 minutes ago',
    deliveryTimestamp: '13:50',
    deliveryMode: 'Vaginal delivery',
    alertAcknowledgedAt: null,
    reassessmentCompletedAt: null,
    clinicianNotifiedAt: null,
    currentResponseLabel: 'Reassessment',
    simulateIncompleteData: false,
    observations: [
      {
        id: 'obs-1024-1',
        timestamp: '13:50',
        minutesAfterDelivery: 0,
        bloodLossMl: 80,
        heartRate: 78,
        systolicBP: 116,
        symptoms: ['Mild fatigue normal post-delivery']
      },
      {
        id: 'obs-1024-2',
        timestamp: '14:10',
        minutesAfterDelivery: 20,
        bloodLossMl: 190,
        heartRate: 89,
        systolicBP: 111,
        symptoms: ['Lochia moderate rubra']
      },
      {
        id: 'obs-1024-3',
        timestamp: '14:30',
        minutesAfterDelivery: 40,
        bloodLossMl: 310,
        heartRate: 99,
        systolicBP: 105,
        symptoms: ['Mild dizziness on repositioning', 'Uterine tone slightly boggy']
      }
    ],
    timeline: [
      {
        id: 'tl-1',
        type: 'DELIVERY',
        title: 'Spontaneous Vaginal Delivery',
        description: 'Term healthy infant delivered. Placenta intact with active 3rd stage management.',
        timestamp: '13:50',
        severity: 'normal'
      },
      {
        id: 'tl-2',
        type: 'OBSERVATION_RECORDED',
        title: 'Immediate Postpartum Baseline',
        description: 'Vitals stable. Quantified blood loss 80 mL. Uterus firm.',
        timestamp: '13:50',
        severity: 'normal'
      },
      {
        id: 'tl-3',
        type: 'OBSERVATION_RECORDED',
        title: 'T+20m Bedside Check',
        description: 'Blood loss 190 mL (velocity 5.5 mL/min). HR 89, SBP 111.',
        timestamp: '14:10',
        severity: 'normal'
      },
      {
        id: 'tl-4',
        type: 'TRAJECTORY_CHANGED',
        title: 'Trajectory Drift Detected',
        description: 'Blood loss velocity sustained at 6.0 mL/min. Shock Index increased from 0.67 to 0.94.',
        timestamp: '14:30',
        severity: 'caution'
      },
      {
        id: 'tl-5',
        type: 'ALERT_GENERATED',
        title: 'AMBER Reassessment Recommendation',
        description: 'Evolving trajectory triggers recommendation for physical reassessment.',
        timestamp: '14:31',
        severity: 'caution'
      }
    ]
  },
  {
    id: 'P-1027',
    name: 'Amina Diallo',
    age: 33,
    parity: 'G1 P1',
    deliveryTimeFormatted: '65 minutes ago',
    deliveryTimestamp: '13:25',
    deliveryMode: 'Vaginal delivery',
    alertAcknowledgedAt: '13:55',
    reassessmentCompletedAt: '14:05',
    clinicianNotifiedAt: null,
    currentResponseLabel: 'On track',
    simulateIncompleteData: false,
    observations: [
      {
        id: 'obs-1027-1',
        timestamp: '13:25',
        minutesAfterDelivery: 0,
        bloodLossMl: 80,
        heartRate: 78,
        systolicBP: 116
      },
      {
        id: 'obs-1027-2',
        timestamp: '13:45',
        minutesAfterDelivery: 20,
        bloodLossMl: 120,
        heartRate: 80,
        systolicBP: 116
      },
      {
        id: 'obs-1027-3',
        timestamp: '14:05',
        minutesAfterDelivery: 40,
        bloodLossMl: 145,
        heartRate: 79,
        systolicBP: 118
      },
      {
        id: 'obs-1027-4',
        timestamp: '14:30',
        minutesAfterDelivery: 65,
        bloodLossMl: 155,
        heartRate: 78,
        systolicBP: 118
      }
    ],
    timeline: [
      {
        id: 'tl-27-1',
        type: 'DELIVERY',
        title: 'Spontaneous Vaginal Delivery',
        description: 'Uncomplicated delivery. Healthy maternal status.',
        timestamp: '13:25',
        severity: 'normal'
      },
      {
        id: 'tl-27-2',
        type: 'OBSERVATION_RECORDED',
        title: 'Stable Trajectory Confirmed',
        description: 'Cumulative loss 155 mL. Shock index stable at 0.66.',
        timestamp: '14:30',
        severity: 'normal'
      }
    ]
  },
  {
    id: 'P-1031',
    name: 'Priya Sharma',
    age: 31,
    parity: 'G3 P2',
    deliveryTimeFormatted: '50 minutes ago',
    deliveryTimestamp: '13:40',
    deliveryMode: 'Vaginal delivery',
    alertAcknowledgedAt: null,
    reassessmentCompletedAt: null,
    clinicianNotifiedAt: null,
    currentResponseLabel: 'Urgent review',
    simulateIncompleteData: false,
    observations: [
      {
        id: 'obs-1031-1',
        timestamp: '13:40',
        minutesAfterDelivery: 0,
        bloodLossMl: 80,
        heartRate: 78,
        systolicBP: 116
      },
      {
        id: 'obs-1031-2',
        timestamp: '14:00',
        minutesAfterDelivery: 20,
        bloodLossMl: 190,
        heartRate: 89,
        systolicBP: 111
      },
      {
        id: 'obs-1031-3',
        timestamp: '14:20',
        minutesAfterDelivery: 40,
        bloodLossMl: 310,
        heartRate: 99,
        systolicBP: 105
      },
      {
        id: 'obs-1031-4',
        timestamp: '14:30',
        minutesAfterDelivery: 50,
        bloodLossMl: 430,
        heartRate: 109,
        systolicBP: 99
      }
    ],
    timeline: [
      {
        id: 'tl-31-1',
        type: 'DELIVERY',
        title: 'Spontaneous Vaginal Delivery',
        description: 'Precipitous delivery. Placental delivery complete.',
        timestamp: '13:40',
        severity: 'normal'
      },
      {
        id: 'tl-31-2',
        type: 'ALERT_GENERATED',
        title: 'RED Urgent Review Alert Triggered',
        description: 'Cumulative blood loss 430 mL with velocity 12 mL/min. Shock Index 1.10.',
        timestamp: '14:31',
        severity: 'urgent'
      },
      {
        id: 'tl-31-3',
        type: 'TRAJECTORY_CHANGED',
        title: 'Response Action Delayed',
        description: 'Alert generated but awaiting bedside clinical acknowledgement.',
        timestamp: '14:32',
        severity: 'urgent'
      }
    ]
  }
];

export interface ClinicalStoreState {
  patients: Patient[];
  selectedPatientId: string;
  isOfflineMode: boolean;
  simulationStep: number;
  simulationScenario: ScenarioType;
  simulationIsPlaying: boolean;
  activeNavTab: 'landing' | 'command' | 'patient' | 'simulation' | 'jury';

  // Actions
  setSelectedPatientId: (id: string) => void;
  setActiveNavTab: (tab: 'landing' | 'command' | 'patient' | 'simulation' | 'jury') => void;
  toggleOfflineMode: () => void;
  setSimulateIncompleteData: (patientId: string, val: boolean) => void;

  // Clinical Response Actions
  acknowledgeAlert: (patientId: string) => void;
  reassessPatient: (patientId: string) => void;
  notifyClinician: (patientId: string) => void;

  // Simulation Controls
  setSimulationScenario: (scenario: ScenarioType) => void;
  setSimulationStep: (step: number) => void;
  toggleSimulationPlay: () => void;
  advanceSimulationStep: () => void;
  resetPatientToBaseline: (patientId: string) => void;
  resetAllToDemoDefaults: () => void;
}

export const useClinicalStore = create<ClinicalStoreState>()(
  persist(
    (set, get) => ({
      patients: INITIAL_PATIENTS,
      selectedPatientId: 'P-1024',
      isOfflineMode: false,
      simulationStep: 2, // Step 2 corresponds to 40 min / 310 mL
      simulationScenario: 'DETERIORATING',
      simulationIsPlaying: false,
      activeNavTab: 'landing',

      setSelectedPatientId: (id) => set({ selectedPatientId: id }),

      setActiveNavTab: (tab) => set({ activeNavTab: tab }),

      toggleOfflineMode: () =>
        set((state) => ({ isOfflineMode: !state.isOfflineMode })),

      setSimulateIncompleteData: (patientId, val) =>
        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId ? { ...p, simulateIncompleteData: val } : p
          )
        })),

      acknowledgeAlert: (patientId) => {
        const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        set((state) => ({
          patients: state.patients.map((p) => {
            if (p.id !== patientId) return p;
            const newEvent = {
              id: `tl-ack-${Date.now()}`,
              type: 'ACKNOWLEDGEMENT' as const,
              title: 'Alert Acknowledged',
              description: `Bedside midwife reviewed trajectory drift indicator. Reassessment protocol queued.`,
              timestamp: timeNow,
              severity: 'caution' as const,
              actor: 'Staff Midwife'
            };
            return {
              ...p,
              alertAcknowledgedAt: timeNow,
              timeline: [...p.timeline, newEvent]
            };
          })
        }));
      },

      reassessPatient: (patientId) => {
        const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        set((state) => ({
          patients: state.patients.map((p) => {
            if (p.id !== patientId) return p;
            const newEvent = {
              id: `tl-reassess-${Date.now()}`,
              type: 'REASSESSMENT' as const,
              title: 'Physical Reassessment Completed',
              description: `Fundal massage performed; calibrated collection bag checked; repeat vitals documented.`,
              timestamp: timeNow,
              severity: 'normal' as const,
              actor: 'Primary Care Midwife'
            };
            return {
              ...p,
              reassessmentCompletedAt: timeNow,
              currentResponseLabel: 'Reassessed',
              timeline: [...p.timeline, newEvent]
            };
          })
        }));
      },

      notifyClinician: (patientId) => {
        const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        set((state) => ({
          patients: state.patients.map((p) => {
            if (p.id !== patientId) return p;
            const newEvent = {
              id: `tl-notify-${Date.now()}`,
              type: 'CLINICIAN_NOTIFIED' as const,
              title: 'Senior Obstetrician Notified',
              description: `Structured SBAR handoff transmitted. On-call obstetric team alerted to bedside.`,
              timestamp: timeNow,
              severity: 'urgent' as const,
              actor: 'Charge Midwife'
            };
            return {
              ...p,
              clinicianNotifiedAt: timeNow,
              currentResponseLabel: 'Escalated',
              timeline: [...p.timeline, newEvent]
            };
          })
        }));
      },

      setSimulationScenario: (scenario) => {
        set({ simulationScenario: scenario, simulationStep: 0, simulationIsPlaying: false });
      },

      setSimulationStep: (step) => {
        set({ simulationStep: step });
      },

      toggleSimulationPlay: () => {
        set((state) => ({ simulationIsPlaying: !state.simulationIsPlaying }));
      },

      advanceSimulationStep: () => {
        const { simulationStep, selectedPatientId } = get();
        if (simulationStep < 3) {
          const nextStep = simulationStep + 1;
          set({ simulationStep: nextStep });

          // Update P-1024's active observation count according to the step
          if (selectedPatientId === 'P-1024') {
            const stepObs = [
              {
                id: 'obs-1024-1',
                timestamp: '13:50',
                minutesAfterDelivery: 0,
                bloodLossMl: 80,
                heartRate: 78,
                systolicBP: 116
              },
              {
                id: 'obs-1024-2',
                timestamp: '14:10',
                minutesAfterDelivery: 20,
                bloodLossMl: 190,
                heartRate: 89,
                systolicBP: 111
              },
              {
                id: 'obs-1024-3',
                timestamp: '14:30',
                minutesAfterDelivery: 40,
                bloodLossMl: 310,
                heartRate: 99,
                systolicBP: 105
              },
              {
                id: 'obs-1024-4',
                timestamp: '14:40',
                minutesAfterDelivery: 50,
                bloodLossMl: 430,
                heartRate: 109,
                systolicBP: 99
              }
            ];

            const activeObs = stepObs.slice(0, nextStep + 1);
            set((state) => ({
              patients: state.patients.map((p) =>
                p.id === 'P-1024'
                  ? {
                      ...p,
                      observations: activeObs,
                      deliveryTimeFormatted: `${activeObs[activeObs.length - 1].minutesAfterDelivery} minutes ago`
                    }
                  : p
              )
            }));
          }
        } else {
          set({ simulationIsPlaying: false });
        }
      },

      resetPatientToBaseline: (patientId) => {
        set((state) => ({
          simulationStep: 0,
          simulationIsPlaying: false,
          patients: state.patients.map((p) => {
            if (p.id !== patientId) return p;
            return {
              ...p,
              deliveryTimeFormatted: '0 minutes ago',
              alertAcknowledgedAt: null,
              reassessmentCompletedAt: null,
              clinicianNotifiedAt: null,
              observations: [p.observations[0]]
            };
          })
        }));
      },

      resetAllToDemoDefaults: () => {
        set({
          patients: INITIAL_PATIENTS,
          selectedPatientId: 'P-1024',
          simulationStep: 2,
          simulationScenario: 'DETERIORATING',
          simulationIsPlaying: false,
          isOfflineMode: false
        });
      }
    }),
    {
      name: 'nadiguard-clinical-storage'
    }
  )
);
