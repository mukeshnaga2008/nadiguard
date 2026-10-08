import React from 'react';
import {
  BarChart3,
  TrendingDown,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Users,
  Award,
  Zap,
  Activity,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const QualityInsightsPage: React.FC = () => {
  const distributionData = [
    { category: '< 5 min', count: 18, benchmark: 6 },
    { category: '5-15 min', count: 8, benchmark: 14 },
    { category: '15-30 min', count: 2, benchmark: 12 },
    { category: '> 30 min (Overdue)', count: 1, benchmark: 9 }
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-teal-400 font-bold">
            POPULATION-LEVEL AUDIT & QUALITY LEARNING
          </span>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 mt-0.5 uppercase">
            FROM SIGNALS TO SAFETY LEARNING
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Synthetic demonstration metrics · Bridging frontline observations and maternal safety governance
          </p>
        </div>

        <div className="text-xs font-mono text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded border border-teal-500/30">
          SYNTHETIC DEMO METRICS
        </div>
      </div>

      {/* 2. Top Metric Ticker */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center font-mono text-xs">
        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Monitored</div>
          <div className="text-base font-bold text-slate-100 mt-0.5">24 Cases</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Trajectory Shifts</div>
          <div className="text-base font-bold text-amber-400 mt-0.5">7 Detected</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Data Gaps</div>
          <div className="text-base font-bold text-purple-400 mt-0.5">3 Flagged</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Response Delays</div>
          <div className="text-base font-bold text-rose-400 mt-0.5">2 Logged</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Chains Closed</div>
          <div className="text-base font-bold text-teal-400 mt-0.5">22 Verified</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
          <div className="text-[9px] text-slate-400 uppercase">Passports Emitted</div>
          <div className="text-base font-bold text-teal-400 mt-0.5">4 SBARs</div>
        </div>

        <div className="p-2.5 rounded bg-slate-900 border border-slate-800 col-span-2 sm:col-span-1">
          <div className="text-[9px] text-slate-400 uppercase">Offline Events</div>
          <div className="text-base font-bold text-teal-300 mt-0.5">14 Synced</div>
        </div>
      </div>

      {/* 3. Distribution Chart */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 font-mono">
            Response Delay Distribution (Minutes Past Alert Trigger)
          </h3>
          <span className="text-[10px] font-mono text-slate-500">NadiGuard vs Baseline</span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distributionData} margin={{ top: 10, right: 20, bottom: 20, left: -10 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="category" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 10 }} unit=" cases" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  fontSize: '11px',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="count" name="NadiGuard Closed-Loop (Cases)" fill="#0d9488" radius={[4, 4, 0, 0]} />
              <Bar dataKey="benchmark" name="Historical Baseline (Cases)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. FOUR IMPACT STORY CARDS */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          The Four Pillars of Clinical Transformation
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase text-teal-400">01 · EARLIER VISIBILITY</span>
            <div className="text-sm font-bold text-slate-100">Changing trajectories become visible.</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Catches occult shock index divergence and narrowing pulse pressure 30 minutes before overt blood pressure collapse.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase text-amber-400">02 · BETTER EXPLANATION</span>
            <div className="text-sm font-bold text-slate-100">Alerts show observable drivers.</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Deterministic causal attribution. Clinicians immediately see whether blood loss velocity, HR drift, or atony triggered the tier.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase text-rose-400">03 · CLOSED-LOOP RESPONSE</span>
            <div className="text-sm font-bold text-slate-100">Actions are tracked after alerts.</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Monitors whether the team actually responds. Quantifies Escalation Debt when care bundles lag behind physiological time.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase text-purple-400">04 · CONTINUITY</span>
            <div className="text-sm font-bold text-slate-100">The clinical story travels with her.</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Emits structured SBAR referral passports with cryptographic offline QR verification to eliminate blind handovers.
            </p>
          </div>
        </div>
      </div>

      {/* 5. FEASIBILITY & ROADMAP TO CLINICAL VALIDATION */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 font-mono border-b border-slate-800 pb-2">
          Feasibility: Designed to Become Validation-Ready
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <strong className="text-teal-400 block font-mono">Current Architecture Strengths:</strong>
            <ul className="list-disc list-inside space-y-1 text-slate-300">
              <li>Offline-first local-first PWA execution</li>
              <li>Modular, deterministic TypeScript calculation engine</li>
              <li>Local IndexedDB structured storage</li>
              <li>Configurable protocol intervals & bundles</li>
              <li>Strict Human-in-the-loop verification design</li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <strong className="text-amber-400 block font-mono">Future Roadmap to Clinical Validation:</strong>
            <ul className="list-disc list-inside space-y-1 text-slate-300">
              <li>Retrospective dataset benchmarking on real-world cohorts</li>
              <li>Formal Human Factors & usability validation with midwives</li>
              <li>Hospital Information System (HIS / HL7 / FHIR) adaptors</li>
              <li>Clinical ethics and institutional review board governance</li>
            </ul>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 font-mono italic">
          “NadiGuard is deliberately designed to become validation-ready rather than pretending to already be clinically certified.”
        </div>
      </div>

    </div>
  );
};
