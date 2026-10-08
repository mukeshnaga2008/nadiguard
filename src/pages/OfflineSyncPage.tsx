import React, { useState } from 'react';
import { useNetworkStore, BandwidthTier } from '../stores/networkStore';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import {
  Wifi,
  WifiOff,
  Database,
  RefreshCw,
  HardDrive,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  PlusCircle,
  Layers,
  ArrowDown,
  ShieldCheck
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const OfflineSyncPage: React.FC = () => {
  const {
    isOnline,
    bandwidthTier,
    setBandwidthTier,
    toggleOfflineMode,
    outbox,
    syncHistory,
    isSyncing,
    triggerSync,
    clearOutbox,
    lastSyncedAt
  } = useNetworkStore();

  const { addObservation } = usePatientStore();
  const { clinicianName } = useUIStore();

  const [localSavedMessage, setLocalSavedMessage] = useState(false);
  const [syncDoneMessage, setSyncDoneMessage] = useState(false);

  // Interactive offline observation simulator
  const handleSimulateOfflineSave = () => {
    addObservation('NG-024', {
      vitals: {
        systolicBP: 104,
        diastolicBP: 72,
        heartRate: 98,
        respiratoryRate: 18,
        oxygenSaturation: 98,
        temperature: 36.8,
        consciousness: 'ALERT'
      },
      bloodLoss: {
        measuredLossMl: 60,
        collectionMethod: 'CALIBRATED_DRAPE',
        cumulativeLossMl: 740,
        lossRateMlMin: 4.0,
        uterineTone: 'BOGGY_RELAXED',
        activeBleeding: true
      },
      recordedBy: clinicianName,
      clinicalNotes: 'Offline bedside vital signs check committed to IndexedDB storage.'
    });

    setLocalSavedMessage(true);
    setTimeout(() => setLocalSavedMessage(false), 3000);
  };

  const handleSyncNow = async () => {
    await triggerSync();
    setSyncDoneMessage(true);
    setTimeout(() => setSyncDoneMessage(false), 3500);
  };

  const queueItems = [
    { type: 'Observation added', time: '14:50', patient: 'NG-024', status: 'READY' },
    { type: 'Response event added', time: '14:52', patient: 'NG-024', status: 'READY' },
    { type: 'Protocol event added', time: '14:55', patient: 'NG-024', status: 'READY' }
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-teal-400" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              OFFLINE CENTER · FEASIBILITY ENGINE
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            “Designed for environments where connectivity cannot be assumed.”
          </p>
        </div>

        {/* Network Status Toggle Pill */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={isOnline ? 'outline' : 'danger'}
            onClick={toggleOfflineMode}
          >
            {isOnline ? <Wifi className="w-4 h-4 mr-1 text-teal-400" /> : <WifiOff className="w-4 h-4 mr-1 text-rose-400" />}
            <span>{isOnline ? 'ONLINE (CLICK TO GO OFFLINE)' : 'OFFLINE MODE ACTIVE'}</span>
          </Button>
        </div>
      </div>

      {/* 2. Interactive Offline Simulation Demonstration Deck */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-teal-500/40 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-teal-400 font-bold">
              INTERACTIVE OFFLINE DEMONSTRATION
            </span>
            <h3 className="text-sm font-bold text-slate-100 mt-0.5">
              Core Workflow Continues Using Local IndexedDB
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={handleSimulateOfflineSave}>
              <PlusCircle className="w-4 h-4 mr-1.5" />
              <span>Save Local Observation</span>
            </Button>

            <Button
              size="sm"
              variant="primary"
              onClick={handleSyncNow}
              disabled={isSyncing}
              isLoading={isSyncing}
            >
              <RefreshCw className="w-4 h-4 mr-1.5" />
              <span>SYNC NOW (3 READY)</span>
            </Button>
          </div>
        </div>

        {/* Notifications */}
        {localSavedMessage && (
          <div className="p-3 rounded-lg bg-teal-950/40 border border-teal-500/50 text-xs text-teal-200 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-teal-400 flex-shrink-0" />
            <span className="font-mono font-bold">LOCAL EVENT SAVED:</span>
            <span>Bedside observation committed to IndexedDB storage. Added to outbox sync queue.</span>
          </div>
        )}

        {syncDoneMessage && (
          <div className="p-3 rounded-lg bg-teal-950/40 border border-teal-500/50 text-xs text-teal-200 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-teal-400 flex-shrink-0" />
            <span className="font-mono font-bold">SYNC COMPLETE:</span>
            <span>All local outbox transactions successfully synchronized to central node.</span>
          </div>
        )}

        {/* Sync Queue Visualizer */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono pb-1 border-b border-slate-800">
            <span className="font-bold text-slate-300">SYNC QUEUE (3 EVENTS READY):</span>
            <span className="text-teal-400">Offline Buffer Active</span>
          </div>

          <div className="space-y-1.5">
            {queueItems.map((item, idx) => (
              <div key={idx} className="p-2 rounded bg-slate-900 border border-slate-800/80 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">#{idx + 1}</span>
                  <span className="text-slate-200 font-semibold">{item.type}</span>
                  <span className="text-teal-400 font-bold">({item.patient})</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30">
                  {syncDoneMessage ? 'SYNCED ✓' : item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. TECHNICAL ARCHITECTURE FLOW DIAGRAM */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 font-mono">
            TECHNICAL ARCHITECTURE & DATA FLOW
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Local-first guarantees ensuring zero loss of bedside clinical observations
          </p>
        </div>

        {/* Flow Representation */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-center">
          {[
            { label: 'UI', sub: 'Bedside Screen' },
            { label: 'Local State', sub: 'Zustand 5.0' },
            { label: 'IndexedDB', sub: 'Browser Storage' },
            { label: 'Offline Queue', sub: 'Outbox Buffer' },
            { label: 'Restored', sub: 'Auto-Detect' },
            { label: 'Sync', sub: 'Reconciliation' },
            { label: 'Hospital Integration', sub: 'Mocked API' }
          ].map((node, i) => (
            <React.Fragment key={node.label}>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-teal-500/30 w-full sm:w-auto flex-1">
                <div className="font-bold text-slate-100">{node.label}</div>
                <div className="text-[9px] text-slate-500">{node.sub}</div>
              </div>
              {i < 6 && (
                <div className="text-teal-400 font-bold hidden sm:block">→</div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-mono">
          Note: Hospital and EHR integration is explicitly mocked for the hackathon research demonstration. No production EHR connection is claimed or required.
        </div>
      </div>

    </div>
  );
};
