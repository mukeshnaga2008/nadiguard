import React, { useState } from 'react';
import { ShieldAlert, Info, ChevronDown, ChevronUp } from 'lucide-react';

export const GlobalSafetyBanner: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div 
      role="banner"
      aria-label="Clinical Prototype Safety Notice"
      className="bg-amber-950/40 border-b border-amber-500/30 text-amber-200/90 backdrop-blur-md px-4 py-2 transition-all duration-200"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs">
        
        {/* Core Notice */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <ShieldAlert className="w-3.5 h-3.5" />
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 truncate">
            <span className="font-bold tracking-wider text-[11px] uppercase bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/20">
              SYNTHETIC DEMO ENVIRONMENT
            </span>
            <span className="text-slate-300">
              Prototype for research and hackathon demonstration.
            </span>
            <span className="text-amber-400/90 font-medium hidden sm:inline">
              Not for clinical decision-making.
            </span>
          </div>
        </div>

        {/* Secondary Detail Toggle */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 font-medium transition-colors"
            aria-expanded={isExpanded}
          >
            <Info className="w-3 h-3" />
            <span className="hidden md:inline">Safety Disclaimers</span>
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

      </div>

      {/* Expanded Safety Context Accordion */}
      {isExpanded && (
        <div className="max-w-7xl mx-auto pt-2 pb-1 border-t border-amber-500/20 mt-2 text-[11px] text-slate-300/90 grid grid-cols-1 md:grid-cols-3 gap-3 leading-relaxed">
          <div className="p-2 rounded bg-slate-900/60 border border-amber-500/20">
            <strong className="text-amber-300 block mb-0.5">Non-Diagnostic Device</strong>
            This software is an engineering prototype. It does not replace certified clinical judgment, licensed obstetric triage, or standard operating hospital protocols.
          </div>
          <div className="p-2 rounded bg-slate-900/60 border border-amber-500/20">
            <strong className="text-amber-300 block mb-0.5">Synthetic Patient Data</strong>
            All patient records (NG-024, NG-027, NG-031, NG-038) and timelines are synthetic demonstrations engineered for testing deterioration detection pipelines.
          </div>
          <div className="p-2 rounded bg-slate-900/60 border border-amber-500/20">
            <strong className="text-amber-300 block mb-0.5">Offline-First Architecture</strong>
            Calculations run locally in-browser via pure deterministic algorithms. No external medical or EHR APIs are accessed during this demonstration.
          </div>
        </div>
      )}
    </div>
  );
};
