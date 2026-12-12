/**
 * NADIGUARD AI — Patient State Store
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Patient, Observation, RiskTier } from '../types';
import { getInitialDemoCohort } from '../data/patients';
import { runClinicalPipeline } from '../calculations';

export interface PatientStoreState {
  patients: Patient[];
  selectedPatientId: string;
  searchQuery: string;
  filterTier: RiskTier | 'ALL';

  // Core Actions
  setSelectedPatientId: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setFilterTier: (tier: RiskTier | 'ALL') => void;
  
  // Nurse Email Data Isolation
  activeUserEmail: string;
  loadUserDataForEmail: (email: string) => void;

  // Clinical Operations
  addObservation: (patientId: string, obsData: {
    vitals: Observation['vitals'];
    bloodLoss: Observation['bloodLoss'];
    symptoms?: Observation['symptoms'];
    recordedBy: string;
    clinicalNotes?: string;
  }) => void;
  
  updatePatientInfo: (id: string, updates: Partial<Patient>) => void;
  recalculatePatient: (patientId: string) => void;
  resetToDemoDefaults: () => void;
  
  // Selectors
  getSelectedPatient: () => Patient | undefined;
  getPatientById: (id: string) => Patient | undefined;
}

export const usePatientStore = create<PatientStoreState>()(
  persist(
    (set, get) => ({
      patients: (() => {
        try {
          const lastEmail = localStorage.getItem('nadiguard_last_email')?.trim().toLowerCase();
          if (lastEmail) {
            const stored = localStorage.getItem(`nadiguard_patients_${lastEmail}`);
            if (stored) {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
          }
        } catch (e) {}
        return getInitialDemoCohort();
      })(),
      selectedPatientId: 'NG-024',
      searchQuery: '',
      filterTier: 'ALL',
      activeUserEmail: (() => {
        try {
          return localStorage.getItem('nadiguard_last_email')?.trim().toLowerCase() || 'you@hospital.org';
        } catch (e) {
          return 'you@hospital.org';
        }
      })(),

      loadUserDataForEmail: (email: string) => {
        const cleanEmail = email.trim().toLowerCase();
        try {
          localStorage.setItem('nadiguard_last_email', cleanEmail);
          const stored = localStorage.getItem(`nadiguard_patients_${cleanEmail}`);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              set({ patients: parsed, activeUserEmail: cleanEmail });
              return;
            }
          }
          // First time registration or empty store for this email: initialize and persist
          const initialCohort = getInitialDemoCohort();
          localStorage.setItem(`nadiguard_patients_${cleanEmail}`, JSON.stringify(initialCohort));
          set({ patients: initialCohort, activeUserEmail: cleanEmail });
        } catch (e) {
          console.error('Error loading nurse data', e);
          set({ activeUserEmail: cleanEmail });
        }
      },

      setSelectedPatientId: (id: string) => set({ selectedPatientId: id }),
      setSearchQuery: (query: string) => set({ searchQuery: query }),
      setFilterTier: (tier) => set({ filterTier: tier }),

      addObservation: (patientId, obsData) => {
        const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        set((state) => {
          const updated = state.patients.map((patient) => {
            if (patient.id !== patientId) return patient;

            const prevObs = patient.observations;
            const lastObs = prevObs[prevObs.length - 1];
            const nextMinutes = lastObs ? lastObs.minutesPostpartum + 15 : 0;

            const newObservation: Observation = {
              id: `obs-${patientId}-${Date.now()}`,
              patientId,
              timestamp: timeNow,
              minutesPostpartum: nextMinutes,
              vitals: obsData.vitals,
              bloodLoss: obsData.bloodLoss,
              symptoms: obsData.symptoms || [],
              clinicalNotes: obsData.clinicalNotes,
              recordedBy: obsData.recordedBy,
              recordedByRole: 'STAFF_MIDWIFE',
              verificationState: 'VERIFIED'
            };

            const allObs = [...prevObs, newObservation];
            const pipelineRes = runClinicalPipeline({
              id: patient.id,
              observations: allObs,
              activeAlerts: patient.activeAlerts,
              protocolTasks: patient.protocolTasks
            }, nextMinutes);

            return {
              ...patient,
              observations: allObs,
              trajectory: pipelineRes.trajectory,
              riskAssessment: pipelineRes.riskAssessment,
              dataConfidence: pipelineRes.dataConfidence,
              escalationDebt: pipelineRes.escalationDebt
            };
          });

          try {
            localStorage.setItem(`nadiguard_patients_${state.activeUserEmail}`, JSON.stringify(updated));
          } catch (e) {}

          return { patients: updated };
        });
      },

      updatePatientInfo: (id, updates) => {
        set((state) => {
          const updated = state.patients.map((p) => (p.id === id ? { ...p, ...updates } : p));
          try {
            localStorage.setItem(`nadiguard_patients_${state.activeUserEmail}`, JSON.stringify(updated));
          } catch (e) {}
          return { patients: updated };
        });
      },

      recalculatePatient: (patientId) => {
        set((state) => {
          const updated = state.patients.map((patient) => {
            if (patient.id !== patientId) return patient;
            const lastObs = patient.observations[patient.observations.length - 1];
            const mins = lastObs ? lastObs.minutesPostpartum : 0;
            const res = runClinicalPipeline(patient, mins);
            return {
              ...patient,
              trajectory: res.trajectory,
              riskAssessment: res.riskAssessment,
              dataConfidence: res.dataConfidence,
              escalationDebt: res.escalationDebt
            };
          });
          return { patients: updated };
        });
      },

      resetToDemoDefaults: () => {
        set({
          patients: getInitialDemoCohort(),
          selectedPatientId: 'NG-024',
          searchQuery: '',
          filterTier: 'ALL'
        });
      },

      getSelectedPatient: () => {
        const { patients, selectedPatientId } = get();
        return patients.find((p) => p.id === selectedPatientId) || patients[0];
      },

      getPatientById: (id: string) => {
        return get().patients.find((p) => p.id === id);
      }
    }),
    {
      name: 'nadiguard-patient-store'
    }
  )
);
