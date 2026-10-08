import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Wifi, 
  WifiOff, 
  Clock, 
  Building2, 
  RotateCcw, 
  LayoutDashboard, 
  UserRound, 
  FlaskConical, 
  Compass 
} from 'lucide-react';
import { useClinicalStore } from '../store/clinicalStore';

export const HeaderNav: React.FC = () => {
  const { 
    activeNavTab, 
    setActiveNavTab, 
    isOfflineMode, 
    toggleOfflineMode, 
    resetAllToDemoDefaults 
  } = useClinicalStore();

  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        }) + ' · ' +
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-slate-950 border-b border-slate-800 text-slate-100 sticky top-0 z-40 select-none shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Left: Brand & System Indicator */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveNavTab('landing')}
              className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
            >
              <div className="h-9 w-9 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 group-hover:border-teal-400 group-hover:bg-teal-500/20 transition-all">
                <Activity className="w-5 h-5 text-teal-400 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg tracking-tight text-white group-hover:text-teal-300 transition-colors">
                    NadiGuard <span className="text-teal-400 font-extrabold text-xs uppercase tracking-wider px-1.5 py-0.5 rounded bg-teal-950 border border-teal-800/60">AI</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 tracking-wide font-medium hidden sm:block">
                  Maternal Trajectory Intelligence
                </p>
              </div>
            </button>

            {/* Offline-ready / Offline-mode Toggle Pill */}
            <button
              onClick={toggleOfflineMode}
              title={isOfflineMode ? "Switch to Online Mode" : "Simulate Offline Disconnection"}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border cursor-pointer transition-all duration-200 ${
                isOfflineMode 
                  ? 'bg-amber-950/80 text-amber-300 border-amber-600/60 hover:bg-amber-900' 
                  : 'bg-emerald-950/60 text-emerald-300 border-emerald-600/40 hover:bg-emerald-900/40'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${isOfflineMode ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              {isOfflineMode ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 ml-0.5" />
                  <span>● Offline Mode</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 ml-0.5" />
                  <span>● Offline-ready</span>
                </>
              )}
            </button>
          </div>

          {/* Center: Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveNavTab('command')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeNavTab === 'command'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Command Center
            </button>

            <button
              onClick={() => setActiveNavTab('patient')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeNavTab === 'patient'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <UserRound className="w-3.5 h-3.5" />
              Patients
            </button>

            <button
              onClick={() => setActiveNavTab('simulation')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeNavTab === 'simulation'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Simulation
            </button>

            <button
              onClick={() => setActiveNavTab('jury')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeNavTab === 'jury'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-amber-400 hover:text-amber-300 hover:bg-amber-950/40'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              Jury Tour (2 min)
            </button>
          </nav>

          {/* Right: Facility & Meta Status */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex flex-col text-right">
              <span className="flex items-center justify-end gap-1.5 text-xs text-slate-200 font-medium">
                <Building2 className="w-3.5 h-3.5 text-teal-400" />
                Facility: <span className="text-white font-semibold">Demo Maternity Unit</span>
              </span>
              <span className="flex items-center justify-end gap-1 text-[11px] text-slate-400 font-mono">
                <Clock className="w-3 h-3 text-slate-500" />
                {currentTime || 'Syncing clock...'}
              </span>
            </div>

            <button
              onClick={() => {
                resetAllToDemoDefaults();
              }}
              title="Reset Demo Simulation to Clean Baseline"
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
