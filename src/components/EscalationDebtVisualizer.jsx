import React, { useState } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Activity, 
  HelpCircle, 
  CheckCircle2, 
  Zap, 
  ArrowRight,
  ShieldCheck,
  Flame,
  Gauge
} from 'lucide-react';
import { HOURLY_TIMELINE } from '../data/clinicalData';

export function EscalationDebtVisualizer({ 
  currentDebt = 84, 
  onActionClick,
  compact = false 
}) {
  const [activeScenario, setActiveScenario] = useState('delayed'); // 'delayed' vs 'timely'
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Data for Delayed vs Timely response comparison
  const dataPoints = HOURLY_TIMELINE.map((item, index) => {
    const isTimely = activeScenario === 'timely';
    
    // In timely scenario, care response matches deterioration promptly after T+4h
    const timelyResponse = index <= 2 
      ? item.careResponseLevel 
      : Math.min(95, item.deteriorationScore + 15);
      
    const timelyDeterioration = index <= 2 
      ? item.deteriorationScore 
      : Math.max(12, item.deteriorationScore - (index - 2) * 18);

    const detScore = isTimely ? timelyDeterioration : item.deteriorationScore;
    const respScore = isTimely ? timelyResponse : item.careResponseLevel;
    const debt = Math.max(0, detScore - respScore);

    return {
      time: item.time,
      label: item.label,
      deterioration: detScore,
      response: respScore,
      debt: isTimely ? Math.max(0, debt * 0.2) : item.escalationDebt,
      shockIndex: item.shockIndex,
      notes: item.notes
    };
  });

  // Calculate SVG dimensions
  const svgWidth = 640;
  const svgHeight = 220;
  const padding = { top: 25, right: 30, bottom: 35, left: 45 };
  const graphWidth = svgWidth - padding.left - padding.right;
  const graphHeight = svgHeight - padding.top - padding.bottom;

  const maxVal = 100;
  const numPoints = dataPoints.length;

  const getX = (idx) => padding.left + (idx / (numPoints - 1)) * graphWidth;
  const getY = (val) => padding.top + graphHeight - (val / maxVal) * graphHeight;

  // Generate SVG paths
  const detPoints = dataPoints.map((p, i) => `${getX(i)},${getY(p.deterioration)}`).join(' ');
  const respPoints = dataPoints.map((p, i) => `${getX(i)},${getY(p.response)}`).join(' ');

  // Gap polygon path between Deterioration and Response
  const gapPath = () => {
    let forward = dataPoints.map((p, i) => `${getX(i)},${getY(p.deterioration)}`).join(' L ');
    let backward = [...dataPoints].reverse().map((p, i) => {
      const origIdx = numPoints - 1 - i;
      return `${getX(origIdx)},${getY(p.response)}`;
    }).join(' L ');
    return `M ${forward} L ${backward} Z`;
  };

  const calculatedDebt = activeScenario === 'timely' ? 6 : currentDebt;

  return (
    <div className={`bg-white rounded-xl border ${calculatedDebt > 50 ? 'border-rose-300 shadow-rose-100/50' : 'border-slate-200'} shadow-lg overflow-hidden transition-all duration-300`}>
      
      {/* Header with Visual Identity Pill */}
      <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-sm">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                Escalation Debt™ <span className="text-amber-400 font-mono text-xs font-normal">Trajectory Gap Analysis</span>
              </h2>
              <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                calculatedDebt > 50 
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse' 
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}>
                {calculatedDebt > 50 ? 'CRITICAL DEBT ACCUMULATION' : 'MINIMAL DEBT (CONTROLLED)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              Physiologic Deterioration Velocity vs. Care Response Execution Latency
            </p>
          </div>
        </div>

        {/* Interactive Scenario Toggle for Judges */}
        <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700">
          <button
            onClick={() => setActiveScenario('delayed')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition ${
              activeScenario === 'delayed'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Observed Ward Delay (35m)
          </button>
          <button
            onClick={() => setActiveScenario('timely')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition ${
              activeScenario === 'timely'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Counterfactual: Timely Response
          </button>
        </div>
      </div>

      {/* Main Metric & Visual Area */}
      <div className="p-5">
        
        {/* Metric Ribbon: Instant Comprehension */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Accumulated Escalation Debt
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={`text-2xl font-black font-mono ${calculatedDebt > 50 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {calculatedDebt}
              </span>
              <span className="text-xs text-slate-500 font-medium">debt units</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${calculatedDebt > 50 ? 'bg-rose-600' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, (calculatedDebt / 90) * 100)}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Clinical Care Latency
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black font-mono text-slate-900">
                {activeScenario === 'delayed' ? '35' : '< 6'}
              </span>
              <span className="text-xs text-slate-500 font-medium">minutes delay</span>
            </div>
            <span className="text-[11px] text-amber-700 font-medium flex items-center gap-1 mt-1">
              <Clock className="w-3 h-3 inline text-amber-600" />
              {activeScenario === 'delayed' ? 'Recommended: ≤ 10 min' : 'Within golden window'}
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Shock Index Velocity
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black font-mono text-slate-900">
                {activeScenario === 'delayed' ? '1.21' : '0.78'}
              </span>
              <span className={`text-xs font-semibold ${activeScenario === 'delayed' ? 'text-rose-600' : 'text-emerald-600'}`}>
                {activeScenario === 'delayed' ? '↑ Critical' : '✓ Controlled'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              Normal cutoff &lt; 0.70
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Intervention Window
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className={`text-xl font-bold font-mono ${activeScenario === 'delayed' ? 'text-rose-600' : 'text-emerald-600'}`}>
                {activeScenario === 'delayed' ? '12 min left' : 'Secure'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              Before coagulopathic drift
            </span>
          </div>

        </div>

        {/* Unforgettable Dual-Trajectory Visualization Canvas */}
        <div className="relative bg-slate-950 rounded-xl p-3 border border-slate-800 shadow-inner">
          
          {/* Legend and Visual Clues */}
          <div className="flex flex-wrap items-center justify-between text-xs pb-2 border-b border-slate-800/80 px-2 gap-2">
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5 text-rose-400">
                <span className="w-3 h-1 bg-rose-500 rounded" />
                <span>Patient Deterioration Trajectory (Shock Index + Bleed)</span>
              </div>
              <div className="flex items-center gap-1.5 text-teal-400">
                <span className="w-3 h-1 bg-teal-400 rounded" />
                <span>Care-Response Execution Level</span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-300">
                <span className="w-3 h-3 bg-gradient-to-t from-amber-500/40 to-rose-500/50 border border-amber-400/60 rounded-xs" />
                <span className="font-semibold underline decoration-amber-400">The Escalation Debt Gap (Area)</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 font-mono">
              Hover points to inspect bedside observations
            </div>
          </div>

          {/* SVG Canvas */}
          <div className="w-full overflow-x-auto">
            <svg 
              viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
              className="w-full h-auto min-w-[580px] select-none"
            >
              <defs>
                {/* Gradient for Escalation Debt Gap */}
                <linearGradient id="debtGapGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.5" />
                  <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.15" />
                </linearGradient>

                <linearGradient id="deteriorationStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="60%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
                
                <pattern id="debtHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" strokeWidth="1.5" strokeOpacity="0.3" />
                </pattern>
              </defs>

              {/* Grid Lines */}
              {[20, 40, 60, 80].map((v) => (
                <g key={v}>
                  <line 
                    x1={padding.left} 
                    y1={getY(v)} 
                    x2={svgWidth - padding.right} 
                    y2={getY(v)} 
                    stroke="#1e293b" 
                    strokeDasharray="4 4" 
                    strokeWidth="1"
                  />
                  <text 
                    x={padding.left - 8} 
                    y={getY(v) + 3} 
                    fill="#64748b" 
                    fontSize="9" 
                    textAnchor="end" 
                    fontFamily="monospace"
                  >
                    {v}%
                  </text>
                </g>
              ))}

              {/* The Signature Escalation Debt Gap Polygon Fill */}
              <path 
                d={gapPath()} 
                fill="url(#debtGapGrad)" 
                className="transition-all duration-500"
              />
              <path 
                d={gapPath()} 
                fill="url(#debtHatch)" 
                className="transition-all duration-500"
              />

              {/* Critical Alert Threshold Zone (Horizontal Warning Line) */}
              <line 
                x1={padding.left} 
                y1={getY(50)} 
                x2={svgWidth - padding.right} 
                y2={getY(50)} 
                stroke="#e11d48" 
                strokeWidth="1" 
                strokeDasharray="6 3" 
                strokeOpacity="0.7"
              />
              <text 
                x={svgWidth - padding.right} 
                y={getY(50) - 5} 
                fill="#f43f5e" 
                fontSize="9" 
                textAnchor="end" 
                fontFamily="sans-serif"
                fontWeight="bold"
              >
                CRITICAL THRESHOLD (SHOCK INDEX ≥ 1.0)
              </text>

              {/* Patient Deterioration Curve */}
              <polyline 
                fill="none" 
                stroke="url(#deteriorationStroke)" 
                strokeWidth="3.5" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                points={detPoints}
              />

              {/* Care Response Line (Step/Curve) */}
              <polyline 
                fill="none" 
                stroke="#14b8a6" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeDasharray="5 3"
                points={respPoints}
              />

              {/* Data points */}
              {dataPoints.map((p, i) => {
                const x = getX(i);
                const yDet = getY(p.deterioration);
                const yResp = getY(p.response);
                const isHovered = hoveredPoint === i;

                return (
                  <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredPoint(i)} onMouseLeave={() => setHoveredPoint(null)}>
                    {/* Deterioration Node */}
                    <circle 
                      cx={x} 
                      cy={yDet} 
                      r={isHovered ? 6 : 4} 
                      fill="#e11d48" 
                      stroke="#ffffff" 
                      strokeWidth="1.5"
                      className="transition-all"
                    />

                    {/* Response Node */}
                    <circle 
                      cx={x} 
                      cy={yResp} 
                      r={isHovered ? 5 : 3.5} 
                      fill="#14b8a6" 
                      stroke="#0f172a" 
                      strokeWidth="1.5"
                      className="transition-all"
                    />

                    {/* Vertical connecting line on hover */}
                    {isHovered && (
                      <line 
                        x1={x} 
                        y1={padding.top} 
                        x2={x} 
                        y2={svgHeight - padding.bottom} 
                        stroke="#94a3b8" 
                        strokeWidth="1" 
                        strokeDasharray="2 2"
                      />
                    )}

                    {/* X-axis labels */}
                    <text 
                      x={x} 
                      y={svgHeight - padding.bottom + 16} 
                      fill="#94a3b8" 
                      fontSize="9" 
                      textAnchor="middle" 
                      fontFamily="monospace"
                      fontWeight={isHovered ? "bold" : "normal"}
                    >
                      {p.time}
                    </text>
                  </g>
                );
              })}

              {/* Visual Annotation Callout for Escalation Debt Gap at Peak */}
              {activeScenario === 'delayed' && (
                <g transform={`translate(${getX(5)}, ${getY(54)})`}>
                  <rect x="-80" y="-30" width="160" height="24" rx="4" fill="#020617" stroke="#f59e0b" strokeWidth="1" />
                  <text x="0" y="-14" fill="#fbbf24" fontSize="10" textAnchor="middle" fontWeight="bold">
                    Escalation Debt: +84 Units
                  </text>
                  <line x1="0" y1="-6" x2="0" y2="10" stroke="#f59e0b" strokeWidth="1.5" />
                </g>
              )}
            </svg>
          </div>

          {/* Hover Details Card */}
          {hoveredPoint !== null && (
            <div className="mt-2 bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-300 flex items-center justify-between">
              <div>
                <span className="font-semibold text-white mr-2">{dataPoints[hoveredPoint].label} ({dataPoints[hoveredPoint].time}):</span>
                <span>{dataPoints[hoveredPoint].notes}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] shrink-0">
                <span className="text-rose-400 font-semibold">Shock Index: {dataPoints[hoveredPoint].shockIndex}</span>
                <span className="text-amber-400 font-semibold">Debt: {dataPoints[hoveredPoint].debt} pts</span>
              </div>
            </div>
          )}

        </div>

        {/* Clinical Rationale: Why This Is Not a Generic Risk Score */}
        <div className="mt-4 p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-lg text-xs text-amber-950 flex items-start gap-3">
          <div className="w-5 h-5 rounded-full bg-amber-200 flex items-center justify-center shrink-0 mt-0.5 text-amber-800 font-bold">
            !
          </div>
          <div>
            <span className="font-bold text-amber-900">Why Escalation Debt is fundamentally different from a static risk score:</span>
            <p className="mt-0.5 text-slate-700 leading-relaxed">
              Standard MEOWS or static prediction models only score the current point in time (e.g. "Risk: 82%"). 
              <strong> Escalation Debt calculates the integral of physiologic deterioration over time unaddressed by clinical intervention. </strong>
              It reflects compounding clinical urgency: a patient in shock for 35 minutes requires exponentially more aggressive intervention than one who just began drifting 5 minutes ago.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
