import React, { useState } from 'react';
import { 
  TrendingUp, 
  Activity, 
  HelpCircle, 
  Calendar, 
  Download, 
  Layers, 
  Info,
  CheckCircle2,
  AlertTriangle,
  Stethoscope
} from 'lucide-react';
import { HOURLY_TIMELINE, PATIENT_RECORD } from '../data/clinicalData';
import { TrajectoryChart } from './TrajectoryChart';

export function TrajectoryDeepDiveView({ selectedIndex = 5, onSelectIndex }) {
  const [activeTab, setActiveTab] = useState('chart');

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-700 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">
                Multivariate Trajectory Engine · Deep Dive
              </h2>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-500/40">
                Continuous Physiological Modeling
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Longitudinal analysis of patient vital drift from baseline postpartum (T+0.25h) through current surveillance window
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono">Patient: {PATIENT_RECORD.name}</span>
            <span className="text-slate-600">|</span>
            <span className="text-teal-400 font-mono">MRN: {PATIENT_RECORD.mrn}</span>
          </div>
        </div>
      </div>

      {/* Main Trajectory Visualizer */}
      <TrajectoryChart 
        selectedPointIndex={selectedIndex}
        onSelectPoint={onSelectIndex}
      />

      {/* Clinical Explanation: Compensatory Shock vs Decompensated Shock */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
            <Stethoscope className="w-4 h-4 text-teal-600" />
            <span>The Silent Compensatory Phase (T+2h to T+4h)</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            In young postpartum mothers, robust sympathetic tone maintains systolic blood pressure near normal (118 → 112 mmHg) despite hidden blood loss of 500–700 mL.
            Single-point vital checklists score these values as normal.
            However, <strong>NadiGuard's trajectory derivative</strong> detects the telltale signs: subtle resting tachycardia (+16 bpm drift) and narrowing pulse pressure.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-rose-200 bg-rose-50/30 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-rose-900 uppercase tracking-wider mb-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>The Decompensatory Crash (T+5.5h onward)</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Once compensatory mechanisms fail, maternal cardiovascular collapse occurs precipitously.
            Shock Index breaches <strong>1.04</strong>, Mean Arterial Pressure drops below 75 mmHg, and lochia pad saturation accelerates.
            By calculating trajectory velocity, NadiGuard provides a <strong>45-minute early warning</strong> before irreversible hemorrhagic shock.
          </p>
        </div>

      </div>

      {/* Observation Telemetry Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Observation Telemetry Audit Log (T+0h to T+7h)
          </h3>
          <span className="text-[11px] text-slate-500 font-mono">
            8 Verified Time Windows Logged
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-[11px] font-mono text-slate-600 uppercase">
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">HR (bpm)</th>
                <th className="py-2.5 px-3">BP (mmHg)</th>
                <th className="py-2.5 px-3">MAP</th>
                <th className="py-2.5 px-3">Shock Index</th>
                <th className="py-2.5 px-3">Lochia (pads/h)</th>
                <th className="py-2.5 px-3">Tone</th>
                <th className="py-2.5 px-3">Esc. Debt</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {HOURLY_TIMELINE.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const isCritical = item.shockIndex >= 1.0;

                return (
                  <tr 
                    key={idx}
                    onClick={() => onSelectIndex && onSelectIndex(idx)}
                    className={`cursor-pointer transition ${
                      isSelected 
                        ? 'bg-teal-50 font-semibold' 
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-slate-900 font-sans font-medium">
                      {item.label}
                    </td>
                    <td className={`py-2.5 px-3 ${item.hr > 100 ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>
                      {item.hr}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {item.sbp}/{item.dbp}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {item.map}
                    </td>
                    <td className={`py-2.5 px-3 font-bold ${isCritical ? 'text-rose-600' : item.shockIndex > 0.7 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {item.shockIndex}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {item.lochiaPadsPerHour}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 font-sans truncate max-w-[140px]">
                      {item.uterineTone}
                    </td>
                    <td className={`py-2.5 px-3 font-bold ${item.escalationDebt > 40 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {item.escalationDebt}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                        isCritical 
                          ? 'bg-rose-100 text-rose-800' 
                          : item.shockIndex > 0.7 
                            ? 'bg-amber-100 text-amber-800' 
                            : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {isCritical ? 'Acute Drift' : item.shockIndex > 0.7 ? 'Compensatory' : 'Stable'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
