import React, { useState } from 'react';
import { usePatientStore } from '../stores/patientStore';
import {
  RotateCcw,
  History,
  Clock,
  HelpCircle,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const SafetyReplayPage: React.FC = () => {
  const { patients, selectedPatientId, getPatientById } = usePatientStore();
  const patient = getPatientById(selectedPatientId) || patients[0];

  const [selectedCause, setSelectedCause] = useState<string>('Equipment availability');

  const causes = [
    'Alert routing',
    'Role ownership',
    'Data availability',
    'Equipment availability',
    'Communication',
    'Referral coordination'
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-teal-400" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              SAFETY REPLAY & QUALITY AUDIT
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            “Learn from the workflow. Improve the system.” · Turn completed clinical scenarios into quality insights
          </p>
        </div>

        <div className="text-xs font-mono text-teal-300">
          Case: <strong>{patient.id} ({patient.name})</strong>
        </div>
      </div>

      {/* 2. Process Gap & Delay Detection Card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-rose-500/40 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-rose-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300 font-mono">
              Process Gap Identified (Zero Staff Blame)
            </h3>
          </div>
          <span className="text-xs font-mono text-rose-400 font-bold">LAG: +9 MINUTES</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono text-center">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase">Reassessment Due</div>
            <div className="text-sm font-bold text-slate-200 mt-1">10:22</div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase">Completed At</div>
            <div className="text-sm font-bold text-amber-400 mt-1">10:31</div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-rose-500/40">
            <div className="text-slate-400 text-[10px] uppercase">Documented Process Gap</div>
            <div className="text-base font-bold text-rose-400 mt-1">9 Minutes Overdue</div>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          NadiGuard specifically measures system intervals to uncover hospital workflow bottlenecks rather than penalizing frontline healthcare workers.
        </p>
      </div>

      {/* 3. Interactive Quality Reviewer Questions */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <HelpCircle className="w-4 h-4 text-teal-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
            QUALITY AUDIT: “What part of the workflow slowed response?”
          </h3>
        </div>

        <p className="text-xs text-slate-400">
          The system does not claim to guess unrecorded real-world physical causes. Clinical auditors manually annotate the underlying operational obstacle:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {causes.map((cause) => (
            <button
              key={cause}
              onClick={() => setSelectedCause(cause)}
              className={`p-3 rounded-xl border text-xs font-mono transition-all text-left ${
                selectedCause === cause
                  ? 'bg-teal-950/30 border-teal-500 text-teal-200 font-bold'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="truncate">{cause}</div>
              {selectedCause === cause && (
                <div className="text-[10px] text-teal-400 font-normal mt-1">Annotated by Auditor ✓</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Complete Response Chain Timeline */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
            Exact Response Chain Execution Timestamps
          </h3>
          <span className="text-xs font-mono text-slate-500">Audit Verified</span>
        </div>

        <div className="space-y-2">
          {[
            { step: 'Observation', time: '10:10', delta: '+0m', note: 'Calibrated drape placed' },
            { step: 'Alert Generated', time: '10:15', delta: '+5m', note: 'AMBER Trajectory divergence trigger' },
            { step: 'Acknowledgement', time: '10:17', delta: '+2m', note: 'Sister S. Rao confirmed alert' },
            { step: 'Reassessment Due', time: '10:22', delta: '+5m', note: 'Target window' },
            { step: 'Reassessment Completed', time: '10:31', delta: '+9m Process Gap', note: 'Fundal massage completed' },
            { step: 'Notification', time: '10:33', delta: '+2m', note: 'Obstetrician notified' },
            { step: 'Referral Initiated', time: '10:38', delta: '+5m', note: 'Continuity Passport emitted' }
          ].map((item, i) => (
            <div key={i} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="text-teal-400 font-bold">{item.time}</span>
                <span className="text-slate-200 font-semibold">{item.step}</span>
                <span className="text-slate-500">· {item.note}</span>
              </div>
              <span className="text-slate-400 text-[11px]">{item.delta}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Quality Improvement Analytics Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-center font-mono text-xs">
        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Avg Response Delay</div>
          <div className="text-base font-bold text-amber-300 mt-1">4.2 min</div>
        </div>

        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Median Ack.</div>
          <div className="text-base font-bold text-teal-300 mt-1">1.8 min</div>
        </div>

        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Overdue Reassess.</div>
          <div className="text-base font-bold text-rose-300 mt-1">1 Case</div>
        </div>

        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Incomplete Chains</div>
          <div className="text-base font-bold text-slate-300 mt-1">0</div>
        </div>

        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Data Gaps</div>
          <div className="text-base font-bold text-purple-300 mt-1">1 Case</div>
        </div>

        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Handover Rate</div>
          <div className="text-base font-bold text-teal-300 mt-1">100%</div>
        </div>
      </div>

    </div>
  );
};
