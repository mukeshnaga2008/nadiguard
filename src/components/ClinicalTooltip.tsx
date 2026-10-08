import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  term: 'SBP' | 'Shock Index' | 'Blood-loss velocity' | 'Trajectory' | 'Escalation Debt';
  children?: React.ReactNode;
}

const DEFINITIONS: Record<string, { title: string; explanation: string; context: string }> = {
  'SBP': {
    title: 'Systolic Blood Pressure (SBP)',
    explanation: 'Systolic blood pressure — the upper number in a blood-pressure measurement.',
    context: 'Normal resting post-delivery SBP typically spans 100–120 mmHg. A declining SBP in postpartum hemorrhage may be a late compensatory indicator of hypovolemia.'
  },
  'Shock Index': {
    title: 'Shock Index (SI)',
    explanation: 'Heart rate divided by systolic blood pressure. Used here only as a prototype physiological trend feature.',
    context: 'In obstetric care, SI values exceeding 0.90–1.00 correlate with significant acute volume loss, often alerting clinicians earlier than blood pressure drop alone.'
  },
  'Blood-loss velocity': {
    title: 'Blood-Loss Velocity (mL/min)',
    explanation: 'Change in quantified blood loss over time.',
    context: 'Calculated as (Current Blood Loss - Previous Blood Loss) / Elapsed Minutes. Velocity acceleration highlights active arterial/venous bleeding.'
  },
  'Trajectory': {
    title: 'Maternal Trajectory',
    explanation: 'How observations change over time.',
    context: 'Rather than evaluating isolated static thresholds, trajectory intelligence analyzes multi-parameter rate of drift over the post-delivery window.'
  },
  'Escalation Debt': {
    title: 'Escalation Debt (Phase 2)',
    explanation: 'Measure the gap between deterioration and response timing.',
    context: 'Accumulates when physiologic deterioration outpaces clinical bedside intervention, quantifying delay before irreversible shock occurs.'
  }
};

export const ClinicalTooltip: React.FC<TooltipProps> = ({ term, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const def = DEFINITIONS[term] || {
    title: term,
    explanation: 'Clinical feature metric in prototype.',
    context: 'Prototype simulation feature.'
  };

  return (
    <span 
      className="relative inline-flex items-center gap-1 cursor-pointer group"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onClick={() => setIsOpen(!isOpen)}
    >
      {children || <span>{term}</span>}
      <HelpCircle className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 transition-colors" />

      {isOpen && (
        <span 
          role="tooltip"
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-left text-xs pointer-events-none transition-all duration-150 animate-in fade-in"
        >
          <span className="block font-semibold text-cyan-300 mb-1">{def.title}</span>
          <span className="block text-slate-200 mb-1.5 font-medium">{def.explanation}</span>
          <span className="block text-slate-400 text-[11px] leading-relaxed border-t border-slate-800 pt-1.5">
            {def.context}
          </span>
          <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-900"></span>
        </span>
      )}
    </span>
  );
};
