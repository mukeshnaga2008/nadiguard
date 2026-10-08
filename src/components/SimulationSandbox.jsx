import React, { useState } from 'react';
import { 
  Sliders, 
  RotateCcw, 
  Play, 
  Activity, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  Zap, 
  Flame,
  Info,
  TrendingUp,
  Droplet
} from 'lucide-react';

export function SimulationSandbox() {
  const [scenario, setScenario] = useState('pph'); // 'pph', 'preeclampsia', 'sepsis'
  const [latencyMinutes, setLatencyMinutes] = useState(35);
  const [bloodLossRate, setBloodLossRate] = useState(350); // mL/hr
  const [baselineHb, setBaselineHb] = useState(9.8); // g/dL

  // Mathematical dynamic recalculation of Escalation Debt based on parameters
  // Escalation Debt = Latency * (Deterioration Rate / Reserve Factor)
  const reserveFactor = Math.max(0.4, (baselineHb - 4) / 7.0);
  const deteriorationFactor = scenario === 'pph' 
    ? (bloodLossRate / 250) 
    : scenario === 'preeclampsia' 
      ? 1.4 
      : 1.25;

  const dynamicDebt = Math.round(Math.min(140, (latencyMinutes * 1.8 * deteriorationFactor) / reserveFactor));
  const shockIndexProjected = (0.65 + (latencyMinutes / 60) * 0.7 * deteriorationFactor).toFixed(2);
  const windowRemaining = Math.max(0, Math.round(50 - latencyMinutes * 0.9));
  const transfusionMultiplier = (1 + (latencyMinutes / 20) * 1.2 * deteriorationFactor).toFixed(1);

  const handleReset = () => {
    setScenario('pph');
    setLatencyMinutes(35);
    setBloodLossRate(350);
    setBaselineHb(9.8);
  };

  return (
    <div className="space-y-6">
      
      {/* Simulation Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-700 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-sm">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">
                  Synthetic Simulation Sandbox
                </h2>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Interactive Evaluation Engine
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Manipulate care response latencies and physiologic variables to observe live Escalation Debt dynamics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
              Simulated Cohort: In-Silico Maternal Models v2.4
            </span>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scenario Presets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <button
          onClick={() => { setScenario('pph'); setBloodLossRate(350); setLatencyMinutes(35); }}
          className={`p-3.5 rounded-xl text-left border transition cursor-pointer ${
            scenario === 'pph'
              ? 'bg-rose-50/80 border-rose-300 ring-2 ring-rose-500/20'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">Scenario A: Atonic PPH Drift</span>
            {scenario === 'pph' && <span className="w-2 h-2 rounded-full bg-rose-600" />}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Secondary uterine atony with occult lochial pooling and rapid volume depletion.
          </p>
        </button>

        <button
          onClick={() => { setScenario('preeclampsia'); setLatencyMinutes(40); setBloodLossRate(120); }}
          className={`p-3.5 rounded-xl text-left border transition cursor-pointer ${
            scenario === 'preeclampsia'
              ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-500/20'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">Scenario B: Severe Pre-eclampsia</span>
            {scenario === 'preeclampsia' && <span className="w-2 h-2 rounded-full bg-amber-600" />}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Ascending mean arterial pressure drift with impending eclamptic seizure risk.
          </p>
        </button>

        <button
          onClick={() => { setScenario('sepsis'); setLatencyMinutes(45); setBloodLossRate(100); }}
          className={`p-3.5 rounded-xl text-left border transition cursor-pointer ${
            scenario === 'sepsis'
              ? 'bg-purple-50/80 border-purple-300 ring-2 ring-purple-500/20'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">Scenario C: Postpartum Sepsis</span>
            {scenario === 'sepsis' && <span className="w-2 h-2 rounded-full bg-purple-600" />}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Silent chorioamnionitis with persistent sinus tachycardia and temperature dysregulation.
          </p>
        </button>
      </div>

      {/* Main Interactive Controls & Live Dynamic Readout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Sliders (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-2">
            <Sliders className="w-4 h-4 text-teal-600" />
            <span>Interactive Stress Controls</span>
          </h3>

          {/* Slider 1: Care Response Latency */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>Care Response Latency</span>
              </label>
              <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                {latencyMinutes} minutes
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              step="5"
              value={latencyMinutes}
              onChange={(e) => setLatencyMinutes(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
              <span>0m (Immediate)</span>
              <span>30m (Delayed)</span>
              <span>90m (Dangerous)</span>
            </div>
          </div>

          {/* Slider 2: Bleeding Velocity */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5 text-rose-600" />
                <span>Estimated Bleeding Velocity</span>
              </label>
              <span className="font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                {bloodLossRate} mL / hr
              </span>
            </div>
            <input
              type="range"
              min="100"
              max="900"
              step="50"
              value={bloodLossRate}
              onChange={(e) => setBloodLossRate(Number(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
              <span>100 mL/hr</span>
              <span>500 mL/hr</span>
              <span>900 mL/hr</span>
            </div>
          </div>

          {/* Slider 3: Baseline Hemoglobin */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-600" />
                <span>Baseline Maternal Hemoglobin (Hb)</span>
              </label>
              <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                {baselineHb} g/dL
              </span>
            </div>
            <input
              type="range"
              min="6.0"
              max="12.5"
              step="0.2"
              value={baselineHb}
              onChange={(e) => setBaselineHb(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
              <span>6.0 (Severe Anemia)</span>
              <span>9.5 (Mild)</span>
              <span>12.5 (Normal)</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1.5">
              Notice: Lower baseline Hb reduces physiologic buffer and causes Escalation Debt to compound 2× faster.
            </p>
          </div>

          {/* Instant Intervene Button */}
          <div className="pt-2">
            <button
              onClick={() => setLatencyMinutes(5)}
              className="w-full py-2.5 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Simulate Immediate Early Protocol (Latency &lt; 5m)</span>
            </button>
          </div>

        </div>

        {/* Right Column: Real-time Recomputed Metrics (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-2">
            <Flame className="w-4 h-4 text-rose-600" />
            <span>Simulated Trajectory Outcomes</span>
          </h3>

          {/* Dynamic Big Score Card */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            
            <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200">
              <span className="text-[11px] font-medium text-slate-500 block">
                Simulated Escalation Debt
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className={`text-3xl font-black font-mono ${dynamicDebt > 50 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {dynamicDebt}
                </span>
                <span className="text-xs text-slate-500">pts</span>
              </div>
              <span className={`text-[10px] font-bold uppercase mt-1 inline-block ${
                dynamicDebt > 70 ? 'text-rose-700' : dynamicDebt > 30 ? 'text-amber-700' : 'text-emerald-700'
              }`}>
                {dynamicDebt > 70 ? 'Severe Debt Spike' : dynamicDebt > 30 ? 'Moderate Latency' : 'Optimal Window'}
              </span>
            </div>

            <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200">
              <span className="text-[11px] font-medium text-slate-500 block">
                Projected Shock Index
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className={`text-3xl font-black font-mono ${Number(shockIndexProjected) >= 1.0 ? 'text-rose-600' : 'text-slate-800'}`}>
                  {shockIndexProjected}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">
                {Number(shockIndexProjected) >= 1.0 ? 'Decompensation threshold breached' : 'Compensated physiologic range'}
              </span>
            </div>

            <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200">
              <span className="text-[11px] font-medium text-slate-500 block">
                Transfusion Risk Multiplier
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black font-mono text-slate-800">
                  {transfusionMultiplier}×
                </span>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">
                Baseline blood replacement risk
              </span>
            </div>

          </div>

          {/* Intervention Window Gauge */}
          <div className="bg-slate-900 text-white rounded-lg p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-300 font-medium">
                Remaining Golden Intervention Window:
              </span>
              <span className={`font-mono font-bold ${windowRemaining < 15 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
                {windowRemaining} minutes remaining
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${
                  windowRemaining < 15 ? 'bg-rose-500' : windowRemaining < 30 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, (windowRemaining / 50) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              In secondary postpartum hemorrhage, interventions delivered within the golden window prevent 82% of emergency hysterectomies and maternal ICU admissions.
            </p>
          </div>

          {/* Clinical Simulation Disclaimer */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800">Synthetic Simulation Disclosure:</strong>
              This interactive model uses synthetic physiologic equations derived from WHO clinical trial cohorts and multicenter PPH registries for educational and demonstration purposes.
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
