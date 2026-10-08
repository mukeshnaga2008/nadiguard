import React from 'react';
import { 
  Activity, 
  Bed, 
  TrendingUp, 
  ShieldAlert, 
  FileText, 
  Sliders, 
  PlusCircle, 
  Bell, 
  HelpCircle,
  Building2,
  Layers,
  Sparkles
} from 'lucide-react';

export function HeaderNav({ 
  activeView, 
  onNavigate, 
  onOpenObservationModal, 
  hasActiveAlert = true,
  onOpenAlert 
}) {
  const navItems = [
    { id: 'landing', label: '10s Overview', icon: Sparkles },
    { id: 'command', label: 'Ward Triage', icon: Bed },
    { id: 'patient', label: 'Bed 04 (Sunita)', icon: Activity },
    { id: 'trajectory', label: 'Trajectory', icon: TrendingUp },
    { id: 'debt', label: 'Escalation Debt™', icon: Layers, highlight: true },
    { id: 'alert', label: 'Clinical Alert', icon: ShieldAlert, badge: hasActiveAlert },
    { id: 'referral', label: 'SBAR Referral', icon: FileText },
    { id: 'simulation', label: 'Sandbox', icon: Sliders }
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50">
      
      {/* Top Clinical Facility & Status Bar */}
      <div className="bg-slate-950 px-4 sm:px-6 py-1.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-slate-300">
            <Building2 className="w-3.5 h-3.5 text-teal-500" />
            <strong>Sub-District Hospital Badlapur</strong> (FRU #204)
          </span>
          <span className="text-slate-600">|</span>
          <span>Postpartum Ward A (Beds 1–6)</span>
          <span className="text-slate-600">|</span>
          <span className="text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            FHIR v4 Telemetry Sync Active
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono">
          <span>Duty Midwife: <strong>Nurse Priya S.</strong></span>
          <span className="text-slate-600">|</span>
          <span>Server: 11:20 AM IST</span>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          
          {/* Logo & Product Brand */}
          <button 
            onClick={() => onNavigate('landing')} 
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-white">NadiGuard</span>
                <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-teal-900 text-teal-300 border border-teal-700">AI</span>
              </div>
              <span className="text-[9px] uppercase tracking-wider text-slate-400 block -mt-0.5">
                Maternal Trajectory Intelligence
              </span>
            </div>
          </button>

          {/* Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer relative ${
                    isActive
                      ? 'bg-slate-800 text-teal-300 font-semibold shadow-xs border border-slate-700'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  } ${item.highlight && !isActive ? 'text-amber-300 hover:text-amber-200' : ''}`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-400' : ''}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse ml-0.5" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2">
            
            {/* Rapid Observation Entry CTA */}
            <button
              onClick={onOpenObservationModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Record Observation</span>
            </button>

            {/* Alert Bell */}
            <button
              onClick={onOpenAlert}
              className={`p-2 rounded-lg border transition cursor-pointer relative ${
                hasActiveAlert 
                  ? 'bg-rose-950/60 border-rose-500/50 text-rose-300 hover:bg-rose-900/60 animate-pulse' 
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
              title="View Active Tier-2 Escalation Alert"
            >
              <Bell className="w-4 h-4" />
              {hasActiveAlert && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border border-slate-900" />
              )}
            </button>

          </div>

        </div>
      </div>

      {/* Mobile nav row */}
      <div className="md:hidden flex items-center overflow-x-auto px-4 py-2 bg-slate-950 border-t border-slate-800 gap-1">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                isActive ? 'bg-slate-800 text-teal-400 font-semibold' : 'text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

    </header>
  );
}
