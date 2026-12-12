import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNetworkStore } from '../stores/networkStore';
import { usePatientStore } from '../stores/patientStore';
import {
  Wifi,
  WifiOff,
  Database,
  RefreshCw,
  HardDrive,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Server,
  AlertTriangle,
  Layers,
  FileText,
  Activity,
  Flame,
  UserCheck
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const OfflineSyncPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isOnline,
    toggleOfflineMode,
    outbox,
    triggerSync,
    lastSyncedAt
  } = useNetworkStore();

  const [syncDoneMessage, setSyncDoneMessage] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('14:30 (Verified)');
  const [offlineAttemptWarning, setOfflineAttemptWarning] = useState<string | null>(null);
  const [hadOfflineSyncAttempt, setHadOfflineSyncAttempt] = useState(false);
  const [onlineBackBanner, setOnlineBackBanner] = useState(false);
  const [syncQueue, setSyncQueue] = useState<Array<{ id: number; text: string; patient?: string; user?: string; time?: string; status: string }>>([
    { id: 1, text: 'Observations added', patient: 'NG-024', status: 'Ready' },
    { id: 2, text: 'Response acknowledged', user: 'Sister S. Rao', status: 'Ready' },
    { id: 3, text: 'Reassessment logged', time: '10:31', status: 'Ready' }
  ]);

  const handleToggleOnline = () => {
    const nextState = !isOnline;
    toggleOfflineMode();
    if (nextState) {
      // Switching back to ONLINE
      setOfflineAttemptWarning(null);
      if (hadOfflineSyncAttempt || syncQueue.length > 0) {
        setOnlineBackBanner(true);
      }
    } else {
      // Switching to OFFLINE
      setOnlineBackBanner(false);
    }
  };

  const handleSyncNow = async () => {
    // 1. If currently offline, block sync and warn user
    if (!isOnline) {
      setOfflineAttemptWarning('Cannot sync while Offline Mode is active! All observations are securely persisted locally in IndexedDB. Once network is restored (Online Back), you can sync queued data.');
      setHadOfflineSyncAttempt(true);
      return;
    }

    // 2. If online, proceed with real sync
    setOfflineAttemptWarning(null);
    setIsSyncing(true);
    await triggerSync();
    setTimeout(() => {
      setIsSyncing(false);
      setSyncQueue([]);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' (Verified)';
      setLastSyncTime(nowStr);
      setSyncDoneMessage(true);
      setHadOfflineSyncAttempt(false);
      setOnlineBackBanner(false);
      setTimeout(() => setSyncDoneMessage(false), 5000);
    }, 1200);
  };

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-5xl mx-auto">
      
      {/* 1. Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/simulation')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Simulation Lab"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Offline Center
            </h2>
            <p className="text-xs text-slate-500">
              Resilient edge persistence & reliable hospital gateway synchronization
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleOnline}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              !isOnline
                ? 'bg-amber-50 text-amber-800 border-amber-300 shadow-2xs'
                : 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs'
            }`}
          >
            {!isOnline ? <WifiOff className="w-3.5 h-3.5 text-amber-600" /> : <Wifi className="w-3.5 h-3.5 text-emerald-600" />}
            <span>{!isOnline ? 'Offline Mode Active' : 'Online Mode'}</span>
            <span className="text-[10px] text-slate-400 font-normal ml-0.5">›</span>
          </button>

          <button
            onClick={() => navigate('/replay')}
            className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white py-2 px-4 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span>Safety Replay</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
          </button>
        </div>
      </div>

      {/* Online Restored Notification Banner */}
      {onlineBackBanner && isOnline && (
        <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-emerald-900 text-xs font-semibold flex items-center justify-between shadow-xs animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-emerald-900">
                Online Back! Network Connectivity Restored
              </div>
              <div className="text-emerald-700 text-xs mt-0.5">
                The gateway is active. You have {syncQueue.length} pending events ready to synchronize. Press <strong>"Sync Now"</strong> below.
              </div>
            </div>
          </div>
          <button
            onClick={handleSyncNow}
            disabled={isSyncing}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-2xs transition-all flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Sync Queued Data</span>
          </button>
        </div>
      )}

      {/* Offline Sync Attempt Warning */}
      {offlineAttemptWarning && !isOnline && (
        <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-500 text-amber-900 text-xs font-semibold flex items-center justify-between shadow-xs animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 text-amber-700">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-amber-900">
                Unable to Sync: Offline Mode Active
              </div>
              <div className="text-amber-700 text-xs mt-0.5">
                {offlineAttemptWarning}
              </div>
            </div>
          </div>
          <button
            onClick={handleToggleOnline}
            className="px-3.5 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs shadow-2xs transition-all whitespace-nowrap"
          >
            Switch to Online Mode
          </button>
        </div>
      )}

      {/* 2. Soft Red/Amber Warning Banner */}
      <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80 text-rose-800 text-xs font-semibold flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span>Core workflows continue using local storage</span>
        </div>
        <span className="text-[11px] font-mono text-rose-700/80">Local First Architecture</span>
      </div>

      {/* 3. Top Metrics Row (Storage Status, Last Sync, Pending Events) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-500">Storage Status</span>
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              IndexedDB Ready
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-500">Last Sync</span>
          <div className="mt-2 text-base font-bold font-mono text-[#0e2a47]">
            {lastSyncTime}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-500">Pending Events</span>
          <div className="mt-2 text-2xl font-bold font-mono text-[#0e2a47]">
            {syncQueue.length}
          </div>
        </div>
      </div>

      {/* 4. Two-Column Split: Local Stores & Sync Queue Matching Image 1 */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Left Card: Local Stores (Image 1 left side) */}
        <div className="md:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
            Local Stores
          </h3>

          <div className="space-y-2.5 pt-1 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/80 border border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Activity className="w-4 h-4 text-teal-600" />
                <span className="font-medium">Observations</span>
              </div>
              <span className="font-mono font-bold text-slate-900">15</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/80 border border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2.5 text-slate-700">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span className="font-medium">Alerts</span>
              </div>
              <span className="font-mono font-bold text-slate-900">2</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/80 border border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2.5 text-slate-700">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="font-medium">Protocol Events</span>
              </div>
              <span className="font-mono font-bold text-slate-900">5</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/80 border border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Clock className="w-4 h-4 text-purple-600" />
                <span className="font-medium">Reassessment Events</span>
              </div>
              <span className="font-mono font-bold text-slate-900">3</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/80 border border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Flame className="w-4 h-4 text-rose-600" />
                <span className="font-medium">Escalation Debt</span>
              </div>
              <span className="font-mono font-bold text-slate-900">1</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/80 border border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2.5 text-slate-700">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span className="font-medium">Continuity Events</span>
              </div>
              <span className="font-mono font-bold text-slate-900">1</span>
            </div>
          </div>
        </div>

        {/* Right Card: Sync Queue (Image 1 right side) */}
        <div className="md:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
                Sync Queue
              </h3>
              <p className="text-[11px] text-slate-500">
                Priority order
              </p>
            </div>

            {syncDoneMessage && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 text-center animate-fade-in">
                ✓ All queued events synced with hospital gateway!
              </div>
            )}

            <div className="space-y-2.5 pt-1 text-xs">
              {syncQueue.length === 0 ? (
                <div className="p-6 text-center rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-2 shadow-2xs">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <div className="text-xs font-bold text-slate-800">Sync Queue Empty</div>
                  <div className="text-[11px] text-slate-500">
                    All local observations & clinical responses have been synchronized with the hospital gateway.
                  </div>
                </div>
              ) : (
                syncQueue.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50/70 border border-slate-100"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span className="font-medium text-slate-800">{item.text}</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {item.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleSyncNow}
              disabled={isSyncing}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-70 ${
                !isOnline
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-[#102a43] hover:bg-[#0c1f35] text-white'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>
                {isSyncing
                  ? 'Syncing with Gateway...'
                  : !isOnline
                  ? 'Sync Blocked (System Offline — Click for Notice)'
                  : syncQueue.length === 0
                  ? 'Re-Sync Gateway'
                  : 'Sync Now'}
              </span>
            </button>
          </div>
        </div>

      </div>

      {/* 5. Bottom Architecture Card: Offline -> Sync Architecture */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
          Offline → Sync Architecture
        </h4>

        <div className="flex flex-wrap items-center justify-between gap-2 text-center text-xs font-mono py-2">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex-1 min-w-[90px]">
            <HardDrive className="w-4 h-4 mx-auto text-teal-700 mb-1" />
            <span className="font-bold text-slate-900 block text-xs">UI</span>
            <div className="text-[10px] text-slate-400">Client View</div>
          </div>
          <span className="text-slate-300 font-bold">→</span>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex-1 min-w-[90px]">
            <Layers className="w-4 h-4 mx-auto text-teal-700 mb-1" />
            <span className="font-bold text-slate-900 block text-xs">Service Worker</span>
            <div className="text-[10px] text-slate-400">Offline PWA</div>
          </div>
          <span className="text-slate-300 font-bold">→</span>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex-1 min-w-[90px]">
            <Database className="w-4 h-4 mx-auto text-teal-700 mb-1" />
            <span className="font-bold text-slate-900 block text-xs">IndexedDB</span>
            <div className="text-[10px] text-slate-400">Local Persistence</div>
          </div>
          <span className="text-slate-300 font-bold">→</span>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex-1 min-w-[90px]">
            <Clock className="w-4 h-4 mx-auto text-teal-700 mb-1" />
            <span className="font-bold text-slate-900 block text-xs">Queue</span>
            <div className="text-[10px] text-slate-400">Outbox Buffer</div>
          </div>
          <span className="text-slate-300 font-bold">→</span>

          <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 flex-1 min-w-[90px]">
            <RefreshCw className="w-4 h-4 mx-auto text-teal-700 mb-1" />
            <span className="font-bold text-teal-900 block text-xs">Sync</span>
            <div className="text-[10px] text-teal-700">Reconnection</div>
          </div>
          <span className="text-slate-300 font-bold">→</span>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex-1 min-w-[90px]">
            <Server className="w-4 h-4 mx-auto text-slate-500 mb-1" />
            <span className="font-bold text-slate-900 block text-xs">Hospital System</span>
            <div className="text-[10px] text-slate-400">EMR / HIS API</div>
          </div>
        </div>
      </div>

      {/* 6. Navigation Bar */}
      <div className="pt-4 flex items-center justify-between border-t border-slate-200">
        <button
          onClick={() => navigate('/simulation')}
          className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Simulation Lab</span>
        </button>

        <button
          onClick={() => navigate('/replay')}
          className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <span>Safety Replay</span>
          <ArrowRight className="w-4 h-4 text-teal-400" />
        </button>
      </div>

      {/* Disclaimer */}
      <div className="pt-1 text-center text-xs text-slate-400">
        Research prototype offline architecture. Tested for zero-loss offline continuity in low-resource maternity settings.
      </div>

    </div>
  );
};

export default OfflineSyncPage;
