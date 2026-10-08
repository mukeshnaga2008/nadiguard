import React from 'react';
import { 
  Activity, 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  WifiOff, 
  SlidersHorizontal, 
  PlayCircle 
} from 'lucide-react';
import { useClinicalStore } from '../store/clinicalStore';

export const LandingView: React.FC = () => {
  const { setActiveNavTab, setSelectedPatientId } = useClinicalStore();

  const handleEnterCommand = () => {
    setActiveNavTab('command');
  };

  const handleViewDemoScenario = () => {
    setSelectedPatientId('P-1024');
    setActiveNavTab('patient');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      
      {/* Top Banner Disclaimer */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-2 text-center text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
          Clinical decision-support prototype • Synthetic simulation data • Not clinically validated.
        </span>
      </div>

      {/* Main Hero Section */}
      <div className="max-w-5xl mx-auto px-4 py-12 md:py-20 text-center flex-1 flex flex-col justify-center items-center">
        
        {/* Subtle Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-950/80 border border-teal-700/50 text-teal-300 text-xs font-semibold tracking-wide mb-8 shadow-inner">
          <Activity className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
          <span>OFFLINE-FIRST MATERNAL DETERIORATION GUARDIAN</span>
        </div>

        {/* Title & Tagline */}
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
          NadiGuard <span className="text-teal-400">AI</span>
        </h1>
        
        <p className="text-2xl md:text-3xl font-semibold text-slate-200 tracking-tight max-w-3xl mb-6">
          See deterioration earlier. <span className="text-teal-400">Escalate with clarity.</span>
        </p>

        {/* Verbatim Description */}
        <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10">
          An explainable clinical decision-support prototype for monitoring postpartum maternal deterioration.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center max-w-md mx-auto mb-16">
          <button
            onClick={handleEnterCommand}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm shadow-lg shadow-teal-900/30 flex items-center justify-center gap-2.5 transition-all duration-200 cursor-pointer hover:scale-[1.02]"
          >
            <span>Enter Command Center</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleViewDemoScenario}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all duration-200 cursor-pointer hover:border-slate-600"
          >
            <PlayCircle className="w-4 h-4 text-teal-400" />
            <span>View Demo Scenario</span>
          </button>
        </div>

        {/* Feature Architecture Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left w-full max-w-4xl">
          <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition">
            <div className="h-9 w-9 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 mb-3.5">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-1.5">Trajectory vs Static Cutoffs</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Monitors blood loss velocity and vital sign acceleration to detect physiological drift before severe decompensation.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition">
            <div className="h-9 w-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3.5">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-1.5">Explainable Rationale</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every alert delivers transparent, verifiable physiological reasons without opaque black-box scoring.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3.5">
              <WifiOff className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-1.5">Offline-First Bedside Tech</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Functions completely disconnected in low-bandwidth rural maternity units with local persistent caching.
            </p>
          </div>
        </div>

      </div>

      {/* Verbatim Bottom Disclaimer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-4 text-center">
        <p className="text-xs text-slate-500 font-mono tracking-wide">
          Clinical decision-support prototype • Synthetic simulation data • Not clinically validated.
        </p>
      </footer>

    </div>
  );
};
