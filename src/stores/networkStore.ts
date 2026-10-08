/**
 * NADIGUARD AI — Network & Local-First Sync Store
 * 
 * Supports offline-first clinical functionality in rural primary care units
 * and austere bandwidth environments with explicit outbox inspection.
 */

import { create } from 'zustand';
import { OfflineEvent, SyncEvent } from '../types';

export type BandwidthTier = 'OFFLINE' | '2G_EDGE' | '3G' | '4G_FIBER';

export interface NetworkStoreState {
  isOnline: boolean;
  bandwidthTier: BandwidthTier;
  outbox: OfflineEvent[];
  syncHistory: SyncEvent[];
  isSyncing: boolean;
  lastSyncedAt: string | null;

  // Actions
  setIsOnline: (online: boolean) => void;
  setBandwidthTier: (tier: BandwidthTier) => void;
  toggleOfflineMode: () => void;
  queueOfflineAction: (action: OfflineEvent['action'], payload: unknown, patientId: string) => void;
  triggerSync: () => Promise<void>;
  clearOutbox: () => void;
}

export const useNetworkStore = create<NetworkStoreState>((set, get) => ({
  isOnline: true,
  bandwidthTier: '4G_FIBER',
  outbox: [],
  syncHistory: [
    {
      id: 'sync-init-1',
      timestamp: '14:30',
      direction: 'OUTBOUND',
      itemCount: 4,
      status: 'SUCCESS',
      latencyMs: 140,
      conflictCount: 0
    }
  ],
  isSyncing: false,
  lastSyncedAt: '14:30',

  setIsOnline: (online) => set({ isOnline: online, bandwidthTier: online ? '4G_FIBER' : 'OFFLINE' }),

  setBandwidthTier: (tier) => set({
    bandwidthTier: tier,
    isOnline: tier !== 'OFFLINE'
  }),

  toggleOfflineMode: () => {
    const nextOnline = !get().isOnline;
    set({
      isOnline: nextOnline,
      bandwidthTier: nextOnline ? '4G_FIBER' : 'OFFLINE'
    });
  },

  queueOfflineAction: (action, payload, patientId) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newEvent: OfflineEvent = {
      id: `off-${Date.now()}`,
      timestamp: timeNow,
      patientId,
      action,
      payload,
      syncStatus: get().isOnline ? 'SYNCED' : 'SYNC_PENDING'
    };

    set((state) => ({
      outbox: [newEvent, ...state.outbox]
    }));
  },

  triggerSync: async () => {
    const { isOnline, outbox } = get();
    if (!isOnline || outbox.length === 0) return;

    set({ isSyncing: true });

    // Simulate realistic network sync latency
    await new Promise((resolve) => setTimeout(resolve, 800));

    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const syncEvent: SyncEvent = {
      id: `sync-${Date.now()}`,
      timestamp: timeNow,
      direction: 'OUTBOUND',
      itemCount: outbox.length,
      status: 'SUCCESS',
      latencyMs: 240,
      conflictCount: 0
    };

    set((state) => ({
      isSyncing: false,
      lastSyncedAt: timeNow,
      outbox: state.outbox.map((item) => ({ ...item, syncStatus: 'SYNCED' })),
      syncHistory: [syncEvent, ...state.syncHistory]
    }));
  },

  clearOutbox: () => set({ outbox: [] })
}));
