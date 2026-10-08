/**
 * NADIGUARD AI — UI & Shell State Store
 */

import { create } from 'zustand';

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
  activeRole: ClinicalRole;
  clinicianName: string;
  sidebarCollapsed: boolean;
  safetyBannerDismissed: boolean;
  audioAlertsEnabled: boolean;
  activeModal: string | null;
  modalPayload: any;
  juryDemoMode: boolean;

  // Actions
  setActiveRole: (role: ClinicalRole, name?: string) => void;
  toggleSidebar: () => void;
  setSafetyBannerDismissed: (dismissed: boolean) => void;
  toggleAudioAlerts: () => void;
  openModal: (modalId: string, payload?: any) => void;
  closeModal: () => void;
  toggleJuryDemoMode: () => void;
}

export const useUIStore = create<UIStoreState>((set) => ({
  activeRole: 'CLINICAL_OBSERVER',
  clinicianName: 'Sister S. Rao, RM (Clinical Observer)',
  sidebarCollapsed: false,
  safetyBannerDismissed: false,
  audioAlertsEnabled: false,
  activeModal: null,
  modalPayload: null,
  juryDemoMode: true,

  setActiveRole: (role, name) => {
    let defaultName = 'Clinician';
    if (role === 'CLINICAL_OBSERVER' || role === 'STAFF_MIDWIFE') defaultName = 'Sister S. Rao, RM (Clinical Observer)';
    if (role === 'CLINICAL_REVIEWER' || role === 'OBSTETRICIAN') defaultName = 'Dr. Anita Mehta, MD (Clinical Reviewer)';
    if (role === 'REFERRAL_COORDINATOR' || role === 'TRIAGE_LEAD') defaultName = 'Sister K. Patel, BSc(N) (Referral Coordinator)';
    if (role === 'QUALITY_SAFETY' || role === 'QUALITY_AUDITOR') defaultName = 'Prof. R. Sengupta, MD (Quality & Safety)';

    set({ activeRole: role, clinicianName: name || defaultName });
  },

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  setSafetyBannerDismissed: (dismissed) => set({ safetyBannerDismissed: dismissed }),

  toggleAudioAlerts: () => set((state) => ({ audioAlertsEnabled: !state.audioAlertsEnabled })),

  openModal: (modalId, payload = null) => set({ activeModal: modalId, modalPayload: payload }),

  closeModal: () => set({ activeModal: null, modalPayload: null }),

  toggleJuryDemoMode: () => set((state) => ({ juryDemoMode: !state.juryDemoMode }))
}));
