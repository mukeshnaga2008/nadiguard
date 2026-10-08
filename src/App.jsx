import React from 'react';
import { useClinicalStore } from './store/clinicalStore';
import { HeaderNav } from './components/HeaderNav';
import { OfflineBanner } from './components/OfflineBanner';
import { LandingView } from './components/LandingView';
import { CommandCenterView } from './components/CommandCenterView';
import { PatientMonitoringView } from './components/PatientMonitoringView';
import { SimulationLabView } from './components/SimulationLabView';
import { JuryDemoAssistant } from './components/JuryDemoAssistant';
import { ShieldCheck } from 'lucide-react';

export function App() {
  const { activeNavTab } = useClinicalStore();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-950">
      
      {/* Top Clinical Header */}
      <HeaderNav />

      {/* Offline Status Banner (Shown whenever offline mode is toggled) */}
      <OfflineBanner />

      {/* Primary Screen Router */}
      <main className="flex-1 pb-16">
        {activeNavTab === 'landing' && <LandingView />}
        {activeNavTab === 'command' && <CommandCenterView />}
        {activeNavTab === 'patient' && <PatientMonitoringView />}
        {activeNavTab === 'simulation' && <SimulationLabView />}
        {activeNavTab === 'jury' && <JuryDemoAssistant isEmbedded={true} />}
      </main>

      {/* Floating Jury Demo Assistant widget (Always handy during hackathon demonstrations) */}
      {activeNavTab !== 'jury' && <JuryDemoAssistant isEmbedded={false} />}

      {/* Standardized Bottom Disclaimer on all screens */}
      {activeNavTab !== 'landing' && (
        <footer className="border-t border-slate-900 bg-slate-950 py-4 px-4 text-center">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              <span>Clinical decision-support prototype • Synthetic simulation data • Not clinically validated.</span>
            </div>
            <div className="text-[11px] text-slate-600 font-mono">
              NadiGuard AI · First 50% Build · Offline-First PWA Architecture
            </div>
          </div>
        </footer>
      )}

    </div>
  );
}

export default App;
