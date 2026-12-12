/**
 * NADIGUARD AI — UI & Shell State Store
 * Manages authentic clinical user profiles, active attending nurse, role authorization, and logout.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ClinicalRole = 
  | 'CLINICAL_OBSERVER'
  | 'CLINICAL_REVIEWER'
  | 'REFERRAL_COORDINATOR'
  | 'QUALITY_SAFETY'
  | 'STAFF_MIDWIFE'
  | 'TRIAGE_LEAD'
  | 'OBSTETRICIAN'
  | 'QUALITY_AUDITOR';

export interface UIStoreState {
  isAuthenticated: boolean;
  activeRole: ClinicalRole;
  clinicianName: string;
  nurseName: string;
  userEmail: string;
  userFacility: string;
  loginTimestamp: string;
  sidebarCollapsed: boolean;
  safetyBannerDismissed: boolean;
  audioAlertsEnabled: boolean;
  activeModal: string | null;
  modalPayload: any;
  juryDemoMode: boolean;

  // Actions
  setActiveRole: (role: ClinicalRole, name?: string) => void;
  setNurseName: (name: string) => void;
  login: (userData: {
    name: string;
    role?: ClinicalRole;
    email?: string;
    nurseName?: string;
    facility?: string;
  }) => void;
  logout: () => void;
  toggleSidebar: () => void;
  setSafetyBannerDismissed: (dismissed: boolean) => void;
  toggleAudioAlerts: () => void;
  openModal: (modalId: string, payload?: any) => void;
  closeModal: () => void;
  toggleJuryDemoMode: () => void;
}

export const useUIStore = create<UIStoreState>()(
  persist(
    (set) => ({
      isAuthenticated: true,
      activeRole: 'CLINICAL_OBSERVER',
      clinicianName: 'Sister S. Rao, RM (Clinical Observer)',
      nurseName: 'Sister S. Rao, RM',
      userEmail: 'sr.rao@stmarys-maternity.org',
      userFacility: 'St. Mary’s Maternity Hospital · Ward 3',
      loginTimestamp: 'Today, 09:00 AM',
      sidebarCollapsed: false,
      safetyBannerDismissed: false,
      audioAlertsEnabled: false,
      activeModal: null,
      modalPayload: null,
      juryDemoMode: true,

      setActiveRole: (role, name) => {
        let defaultName = 'Clinician';
        let defaultNurse = 'Sister S. Rao, RM';
        if (role === 'CLINICAL_OBSERVER' || role === 'STAFF_MIDWIFE') {
          defaultName = 'Sister S. Rao, RM (Clinical Observer)';
          defaultNurse = 'Sister S. Rao, RM';
        }
        if (role === 'CLINICAL_REVIEWER' || role === 'OBSTETRICIAN') {
          defaultName = 'Dr. Anita Mehta, MD (Clinical Reviewer)';
          defaultNurse = 'Sister S. Rao, RM';
        }
        if (role === 'REFERRAL_COORDINATOR' || role === 'TRIAGE_LEAD') {
          defaultName = 'Sister K. Patel, BSc(N) (Referral Coordinator)';
          defaultNurse = 'Sister K. Patel, BSc(N)';
        }
        if (role === 'QUALITY_SAFETY' || role === 'QUALITY_AUDITOR') {
          defaultName = 'Prof. R. Sengupta, MD (Quality & Safety)';
          defaultNurse = 'Sister S. Rao, RM';
        }

        set({
          activeRole: role,
          clinicianName: name || defaultName,
          nurseName: defaultNurse,
          isAuthenticated: true
        });
      },

      setNurseName: (name: string) => set({ nurseName: name }),

      login: (userData) => {
        const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        set({
          isAuthenticated: true,
          clinicianName: userData.name,
          activeRole: userData.role || 'CLINICAL_OBSERVER',
          nurseName: userData.nurseName || userData.name,
          userEmail: userData.email || 'clinician@hospital.org',
          userFacility: userData.facility || 'St. Mary’s Maternity Hospital · Ward 3',
          loginTimestamp: `Today, ${timeNow}`
        });
      },

      logout: () => {
        set({
          isAuthenticated: false,
          clinicianName: 'Guest Clinician',
          nurseName: 'Unassigned',
          userEmail: '',
          loginTimestamp: ''
        });
      },

      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSafetyBannerDismissed: (dismissed) => set({ safetyBannerDismissed: dismissed }),

      toggleAudioAlerts: () => set((state) => ({ audioAlertsEnabled: !state.audioAlertsEnabled })),

      openModal: (modalId, payload = null) => set({ activeModal: modalId, modalPayload: payload }),

      closeModal: () => set({ activeModal: null, modalPayload: null }),

      toggleJuryDemoMode: () => set((state) => ({ juryDemoMode: !state.juryDemoMode }))
    }),
    {
      name: 'nadiguard_ui_state'
    }
  )
);
