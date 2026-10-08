/**
 * NADIGUARD AI — Clinical Alert Store
 */

import { create } from 'zustand';
import { Alert, AlertTier } from '../types';
import { RAW_DEMO_PATIENTS } from '../data/patients';

export interface AlertStoreState {
  alerts: Alert[];
  tierFilter: AlertTier | 'ALL';

  // Actions
  acknowledgeAlert: (alertId: string, clinicianName: string) => void;
  resolveAlert: (alertId: string) => void;
  escalateAlert: (alertId: string) => void;
  setTierFilter: (tier: AlertTier | 'ALL') => void;
  getActiveAlertCount: () => { red: number; amber: number; total: number };
}

// Extract initial active alerts from demo cohort
const initialAlerts: Alert[] = RAW_DEMO_PATIENTS.flatMap((p) => p.activeAlerts);

export const useAlertStore = create<AlertStoreState>((set, get) => ({
  alerts: initialAlerts,
  tierFilter: 'ALL',

  acknowledgeAlert: (alertId, clinicianName) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === alertId
          ? {
              ...a,
              acknowledged: true,
              acknowledgedBy: clinicianName,
              acknowledgedAt: timeNow
            }
          : a
      )
    }));
  },

  resolveAlert: (alertId) => {
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, resolved: true } : a))
    }));
  },

  escalateAlert: (alertId) => {
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, escalatedToSenior: true } : a))
    }));
  },

  setTierFilter: (tier) => set({ tierFilter: tier }),

  getActiveAlertCount: () => {
    const active = get().alerts.filter((a) => !a.resolved);
    const red = active.filter((a) => a.tier === 'RED').length;
    const amber = active.filter((a) => a.tier === 'AMBER').length;
    return { red, amber, total: active.length };
  }
}));
