/**
 * NADIGUARD AI — Clinical Response Store
 * 
 * Tracks response events, active response clocks, and team communication.
 */

import { create } from 'zustand';
import { ResponseEvent } from '../types';

export interface ResponseStoreState {
  events: ResponseEvent[];
  activeClocks: Record<string, { alertId: string; targetMinutes: number; elapsedSeconds: number }>;

  // Actions
  recordEvent: (event: Omit<ResponseEvent, 'id' | 'timestamp'>) => void;
  startClock: (patientId: string, alertId: string, targetMinutes: number) => void;
  stopClock: (patientId: string) => void;
  getEventsForPatient: (patientId: string) => ResponseEvent[];
}

export const useResponseStore = create<ResponseStoreState>((set, get) => ({
  events: [],
  activeClocks: {},

  recordEvent: (eventData) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newEvent: ResponseEvent = {
      id: `resp-${Date.now()}`,
      timestamp: timeNow,
      ...eventData
    };

    set((state) => ({
      events: [newEvent, ...state.events]
    }));
  },

  startClock: (patientId, alertId, targetMinutes) => {
    set((state) => ({
      activeClocks: {
        ...state.activeClocks,
        [patientId]: { alertId, targetMinutes, elapsedSeconds: 0 }
      }
    }));
  },

  stopClock: (patientId) => {
    set((state) => {
      const rest = { ...state.activeClocks };
      delete rest[patientId];
      return { activeClocks: rest };
    });
  },

  getEventsForPatient: (patientId) => {
    return get().events.filter((e) => e.patientId === patientId);
  }
}));
