import React, { useState } from 'react';
import { 
  Activity, 
  TrendingUp, 
  AlertCircle, 
  Heart, 
  Gauge, 
  HelpCircle,
  Maximize2
} from 'lucide-react';
import { HOURLY_TIMELINE } from '../data/clinicalData';

export function TrajectoryChart({ 
  timeline = HOURLY_TIMELINE, 
  selectedPointIndex = 5,
  onSelectPoint 
}) {
  const [activeMetric, setActiveMetric] = useState('shockIndex'); // 'shockIndex', 'hr_bp', 'lochia'

  const svgWidth = 640;
  const svgHeight = 220;
  const padding = { top: 25, right: 30, bottom: 35, left: 50 };
  const graphWidth = svgWidth - padding.left - padding.right;
  const graphHeight = svgHeight - padding.top - padding.bottom;

  const numPoints = timeline.length;
  const getX = (idx) => padding.left + (idx / (numPoints - 1)) * graphWidth;

  // Render metric curves
  const renderShockIndexView = () => {
    // Shock index ranges from 0.5 to 1.4
    const minSI = 0.5;
    const maxSI = 1.35;
    const getY = (si) => padding.top + graphHeight - ((si - minSI) / (maxSI - minSI)) * graphHeight;

    const points = timeline.map((p, i) => `${getX(i)},${getY(p.shockIndex)}`).join(' ');

    return (
      <>
        {/* Normal Threshold Zone (<0.7) */}
        <rect 
          x={padding.left} 
          y={getY(0.7)} 
          width={graphWidth} 
          height={getY(minSI) - getY(0.7)} 
          fill="#10b981" 
          fillOpacity="0.08" 
        />
        <line 
          x1={padding.left} 
          y1={getY(0.7)} 
          x2={svgWidth - padding.right} 
          y2={getY(0.7)} 
          stroke="#10b981" 
          strokeWidth="1" 
          strokeDasharray="4 4" 
        />
        <text x={svgWidth - padding.right} y={getY(0.7) + 12} fill="#059669" fontSize="9" textAnchor="end" fontFamily="sans-serif">
          Normal Baseline (&lt;0.70)
        </text>

        {/* Critical FIGO Cutoff Line (1.0) */}
        <line 
          x1={padding.left} 
          y1={getY(1.0)} 
          x2={svgWidth - padding.right} 
          y2={getY(1.0)} 
          stroke="#e11d48" 
          strokeWidth="1.5" 
          strokeDasharray="4 3" 
        />
        <text x={svgWidth - padding.right} y={getY(1.0) - 5} fill="#e11d48" fontSize="9" textAnchor="end" fontWeight="bold">
          FIGO Critical Cutoff (≥1.00)
        </text>

        {/* Polyline */}
        <polyline 
          fill="none" 
          stroke="#e11d48" 
          strokeWidth="3" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          points={points} 
        />

        {/* Points */}
        {timeline.map((p, i) => {
          const x = getX(i);
          const y = getY(p.shockIndex);
          const isSelected = i === selectedPointIndex;
          const isCritical = p.shockIndex >= 1.0;

          return (
            <g key={i} className="cursor-pointer" onClick={() => onSelectPoint && onSelectPoint(i)}>
              {isSelected && (
                <circle cx={x} cy={y} r="8" fill="#e11d48" fillOpacity="0.25" className="animate-ping" />
              )}
              <circle 
                cx={x} 
                cy={y} 
                r={isSelected ? 6 : 4} 
                fill={isCritical ? "#e11d48" : p.shockIndex > 0.7 ? "#d97706" : "#059669"} 
                stroke="#ffffff" 
                strokeWidth="2" 
              />
              <text 
                x={x} 
                y={y - 8} 
                fill={isCritical ? "#e11d48" : "#334155"} 
                fontSize="9" 
                fontWeight={isSelected ? "bold" : "normal"}
                textAnchor="middle" 
                fontFamily="monospace"
              >
                {p.shockIndex}
              </text>
            </g>
          );
        })}
      </>
    );
  };

  const renderHrBpView = () => {
    // HR and BP from 50 to 140
    const minVal = 50;
    const maxVal = 135;
    const getY = (val) => padding.top + graphHeight - ((val - minVal) / (maxVal - minVal)) * graphHeight;

    const hrPoints = timeline.map((p, i) => `${getX(i)},${getY(p.hr)}`).join(' ');
    const sbpPoints = timeline.map((p, i) => `${getX(i)},${getY(p.sbp)}`).join(' ');
    const dbpPoints = timeline.map((p, i) => `${getX(i)},${getY(p.dbp)}`).join(' ');

    return (
      <>
        {/* Heart rate line (Rose) */}
        <polyline fill="none" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" points={hrPoints} />
        {/* SBP line (Blue) */}
        <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" points={sbpPoints} />
        {/* DBP line (Light blue) */}
        <polyline fill="none" stroke="#93c5fd" strokeWidth="1.5" strokeDasharray="3 3" points={dbpPoints} />

        {/* Nodes */}
        {timeline.map((p, i) => {
          const x = getX(i);
          const yHr = getY(p.hr);
          const ySbp = getY(p.sbp);
          const isSelected = i === selectedPointIndex;

          return (
            <g key={i} className="cursor-pointer" onClick={() => onSelectPoint && onSelectPoint(i)}>
              <circle cx={x} cy={yHr} r={isSelected ? 5 : 3.5} fill="#e11d48" stroke="#fff" strokeWidth="1.5" />
              <circle cx={x} cy={ySbp} r={isSelected ? 5 : 3.5} fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
            </g>
          );
        })}
      </>
    );
  };

  const renderLochiaView = () => {
    const minVal = 0;
    const maxVal = 4.0;
    const getY = (val) => padding.top + graphHeight - ((val - minVal) / (maxVal - minVal)) * graphHeight;
    const points = timeline.map((p, i) => `${getX(i)},${getY(p.lochiaPadsPerHour)}`).join(' ');

    return (
      <>
        <line x1={padding.left} y1={getY(2.0)} x2={svgWidth - padding.right} y2={getY(2.0)} stroke="#e11d48" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x={svgWidth - padding.right} y={getY(2.0) - 5} fill="#e11d48" fontSize="9" textAnchor="end" fontWeight="bold">
          High Pad Saturation (&gt;2 pads/hr)
        </text>
        <polyline fill="none" stroke="#b91c1c" strokeWidth="3" strokeLinecap="round" points={points} />
        {timeline.map((p, i) => {
          const x = getX(i);
          const y = getY(p.lochiaPadsPerHour);
          const isSelected = i === selectedPointIndex;
          return (
            <g key={i} className="cursor-pointer" onClick={() => onSelectPoint && onSelectPoint(i)}>
              <circle cx={x} cy={y} r={isSelected ? 6 : 4} fill="#b91c1c" stroke="#fff" strokeWidth="1.5" />
              <text x={x} y={y - 7} fill="#b91c1c" fontSize="9" textAnchor="middle" fontFamily="monospace">
                {p.lochiaPadsPerHour}
              </text>
            </g>
          );
        })}
      </>
    );
  };

  const selectedObservation = timeline[selectedPointIndex] || timeline[timeline.length - 1];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden">
      
      {/* Chart Sub-header and Metric Switcher */}
      <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-teal-600" />
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Evolving Multivariate Trajectory
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            (Continuous Longitudinal Trend)
          </span>
        </div>

        {/* View Switcher */}
        <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg text-xs font-medium">
          <button
            onClick={() => setActiveMetric('shockIndex')}
            className={`px-2.5 py-1 rounded-md transition ${
              activeMetric === 'shockIndex' 
                ? 'bg-white text-slate-900 shadow-xs font-semibold' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Shock Index (HR/SBP)
          </button>
          <button
            onClick={() => setActiveMetric('hr_bp')}
            className={`px-2.5 py-1 rounded-md transition ${
              activeMetric === 'hr_bp' 
                ? 'bg-white text-slate-900 shadow-xs font-semibold' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            HR vs. Blood Pressure
          </button>
          <button
            onClick={() => setActiveMetric('lochia')}
            className={`px-2.5 py-1 rounded-md transition ${
              activeMetric === 'lochia' 
                ? 'bg-white text-slate-900 shadow-xs font-semibold' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lochia Pad Velocity
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="p-4">
        
        {/* Dynamic Legend */}
        <div className="flex items-center justify-between text-xs text-slate-600 mb-2 px-1">
          {activeMetric === 'shockIndex' && (
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Normal (&lt;0.7)
              </span>
              <span className="flex items-center gap-1.5 text-amber-700 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Compensatory (0.7–0.99)
              </span>
              <span className="flex items-center gap-1.5 text-rose-700 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Decompensation (≥1.00)
              </span>
            </div>
          )}

          {activeMetric === 'hr_bp' && (
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-rose-700 font-medium">
                <span className="w-3 h-1 bg-rose-600 rounded" /> Heart Rate (bpm)
              </span>
              <span className="flex items-center gap-1.5 text-blue-700 font-medium">
                <span className="w-3 h-1 bg-blue-600 rounded" /> Systolic BP (mmHg)
              </span>
              <span className="flex items-center gap-1.5 text-sky-600 font-medium">
                <span className="w-3 h-1 border-t border-dashed border-sky-400" /> Diastolic BP
              </span>
            </div>
          )}

          {activeMetric === 'lochia' && (
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-rose-800 font-medium">
                <span className="w-3 h-1 bg-rose-800 rounded" /> Lochia Saturated Pads/Hr
              </span>
            </div>
          )}

          <span className="text-[11px] text-slate-400 font-mono">
            Click any point to view clinical snapshot
          </span>
        </div>

        {/* Chart SVG */}
        <div className="w-full overflow-x-auto bg-slate-50/50 rounded-lg border border-slate-200/80 p-2">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto min-w-[560px]">
            {/* Horizontal Grid lines */}
            {[0.25, 0.5, 0.75].map((ratio) => (
              <line 
                key={ratio}
                x1={padding.left} 
                y1={padding.top + graphHeight * ratio} 
                x2={svgWidth - padding.right} 
                y2={padding.top + graphHeight * ratio} 
                stroke="#e2e8f0" 
                strokeDasharray="4 4" 
              />
            ))}

            {/* Render selected metric view */}
            {activeMetric === 'shockIndex' && renderShockIndexView()}
            {activeMetric === 'hr_bp' && renderHrBpView()}
            {activeMetric === 'lochia' && renderLochiaView()}

            {/* X-axis timeline labels */}
            {timeline.map((p, i) => (
              <text 
                key={i}
                x={getX(i)} 
                y={svgHeight - padding.bottom + 18} 
                fill={i === selectedPointIndex ? "#0f172a" : "#64748b"} 
                fontSize="9" 
                textAnchor="middle" 
                fontFamily="monospace"
                fontWeight={i === selectedPointIndex ? "bold" : "normal"}
              >
                {p.time}
              </text>
            ))}
          </svg>
        </div>

        {/* Selected Point Clinical Inspection Box */}
        <div className="mt-3 bg-slate-900 text-white rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-mono font-bold">
              {selectedObservation.label}
            </span>
            <span className="text-slate-300">
              {selectedObservation.notes}
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="text-slate-400">HR: <strong className="text-white">{selectedObservation.hr}</strong> bpm</span>
            <span className="text-slate-400">BP: <strong className="text-white">{selectedObservation.sbp}/{selectedObservation.dbp}</strong></span>
            <span className="text-slate-400">MAP: <strong className="text-white">{selectedObservation.map}</strong></span>
            <span className="text-slate-400">SI: <strong className={selectedObservation.shockIndex >= 1.0 ? "text-rose-400" : "text-emerald-400"}>{selectedObservation.shockIndex}</strong></span>
          </div>
        </div>

      </div>

    </div>
  );
}
