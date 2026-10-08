import React from 'react';
import { WifiOff, Database, ShieldCheck } from 'lucide-react';
import { useClinicalStore } from '../store/clinicalStore';

export const OfflineBanner: React.FC = () => {
  const { isOfflineMode, toggleOfflineMode, patients } = useClinicalStore();

  const totalObservations = patients.reduce((acc, p) => acc + p.observations.length, 0);

  if (!isOfflineMode) {
    return null;
  }

  return (
    <div className="bg-amber-950/70 border-b border-amber-500/30 px-4 py-2.5 text-xs text-amber-200 backdrop-blur-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
          <span className="font-bold tracking-wide uppercase text-amber-300 flex items-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5" />
            Offline Mode Active
          </span>
          <span className="hidden md:inline text-amber-100/90 font-medium border-l border-amber-600/40 pl-2.5">
            Core monitoring continues locally. Observations will synchronize when connectivity is restored.
          </span>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1.5 text-amber-200/80 bg-amber-900/50 px-2 py-0.5 rounded border border-amber-700/50">
            <Database className="w-3 h-3 text-cyan-400" />
            <span>Local Vault: <strong>{totalObservations}</strong> observations cached</span>
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Storage: LocalStorage Active</span>
          </span>
          <button
            onClick={toggleOfflineMode}
            className="px-2.5 py-1 bg-amber-800/80 hover:bg-amber-700 text-white rounded font-medium transition cursor-pointer border border-amber-500/40"
          >
            Restore Online
          </button>
        </div>
      </div>
    </div>
  );
};
