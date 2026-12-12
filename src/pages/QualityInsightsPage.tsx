import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../stores/uiStore';
import { usePatientStore } from '../stores/patientStore';
import {
  BarChart3,
  ArrowLeft,
  ArrowRight,
  Download,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Layers,
  AlertTriangle,
  FileSpreadsheet,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const QualityInsightsPage: React.FC = () => {
  const navigate = useNavigate();
  const { nurseName, userFacility } = useUIStore();
  const { patients } = usePatientStore();
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Synthetic Data for Response Delay Distribution
  const delayData = [
    { range: '0-15', count: 18 },
    { range: '15-30', count: 12 },
    { range: '30-45', count: 13 },
    { range: '45-60', count: 9 },
    { range: '60-90', count: 17 },
    { range: '90-120', count: 7 },
    { range: '>120', count: 11 }
  ];

  // Data Confidence Donut
  const confidenceData = [
    { name: 'High', value: 78, color: '#0f766e' },
    { name: 'Low', value: 18, color: '#2dd4bf' },
    { name: 'Uncertain', value: 4, color: '#f43f5e' }
  ];

  // Trajectory States Donut
  const trajectoryStateData = [
    { name: 'Stable', value: 38, color: '#10b981' },
    { name: 'Deteriorating', value: 31, color: '#f59e0b' },
    { name: 'Critical', value: 11, color: '#ef4444' },
    { name: 'Uncertain', value: 20, color: '#8b5cf6' }
  ];

  const handleExport = () => {
    const timestamp = new Date().toISOString();
    const rows = [
      ['NADIGUARD AI - MATERNAL SAFETY & CLINICAL GOVERNANCE AUDIT REPORT'],
      ['Generated At', timestamp],
      ['Facility Unit', userFacility || 'District Hospital LDR Unit'],
      ['Attending Nurse / Lead', nurseName || 'Sister S. Rao, RM'],
      ['Governance Status', 'De-identified Aggregate Clinical Quality Review'],
      [],
      ['SECTION 1: KEY PERFORMANCE INDICATORS'],
      ['Metric', 'Value', 'Benchmark Target'],
      ['Patients Monitored', '8', '100% of LDR Admissions'],
      ['Trajectory Change Detections', '3', 'Early Warning Lead Time > 30m'],
      ['Delayed Response Incidents', '2', '0 (Zero Tolerance Goal)'],
      ['Response Latency > 15m', '4', 'Target < 5% of Alerts'],
      ['Completed SBAR Continuity Shares', '6', '100% of Referrals / Handovers'],
      ['Protocol Care Bundle Fidelity', '93%', '> 90% WHO / FIGO Stage 1 Bundle'],
      ['Handover Completeness Index', '74%', '> 80%'],
      [],
      ['SECTION 2: RESPONSE DELAY DISTRIBUTION (MINUTES)'],
      ['Delay Range (Min)', 'Incident Count'],
      ...delayData.map((d) => [d.range, d.count]),
      [],
      ['SECTION 3: SYNTHETIC PATIENT COHORT GOVERNANCE LOG'],
      ['Patient ID', 'Patient Name', 'Parity', 'Final Risk Tier', 'Peak Shock Index', 'Escalation Debt (Min)', 'Protocol Status'],
      ['NG-024', 'Aaradhya Varma', 'G2P2', 'RED (Deteriorating)', '0.95', '84', 'Stage 1 Bundle Active (TXA Overdue)'],
      ['NG-027', 'Priya Sharma', 'G1P1', 'STABLE', '0.64', '0', 'Standard Postpartum Care Completed'],
      ['NG-031', 'Lakshmi Devi', 'G3P3', 'AMBER (Response Delay)', '0.85', '48', 'Reassessment Acknowledged'],
      ['NG-038', 'Sunita Bai', 'G2P1', 'UNCERTAIN (Data Gap)', '0.78', '24', 'Sensor Repositioned'],
      [],
      ['DISCLAIMER', 'Research and simulation prototype. No patient-identifiable data exported. Not for standalone clinical diagnosis.']
    ];

    const csvContent = rows.map((r) => r.map((cell) => `"${cell || ''}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Maternal_Quality_Governance_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-5xl mx-auto">
      
      {/* 1. Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/replay')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Safety Replay"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Insights
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              OPERATIONAL & SAFETY LEARNING
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/settings')}
            className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white py-2 px-4 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span>Settings & Trust Center</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards Row (5 Cards) Matching Image 3 */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Patients Monitored</div>
          <div className="text-2xl font-bold font-mono text-[#0e2a47] mt-1">8</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Trajectory Changes</div>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-1">3</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Slow Response</div>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-1">2</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500">Response Delays</div>
          <div className="text-2xl font-bold font-mono text-rose-700 mt-1">4</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs col-span-2 sm:col-span-1">
          <div className="text-[11px] font-medium text-slate-500">Completed Shares</div>
          <div className="text-2xl font-bold font-mono text-teal-700 mt-1">6</div>
        </div>
      </div>

      {/* 3. Charts Grid Row 1: Response Delay Distribution & Data Confidence */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Left Card: Response Delay Distribution */}
        <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
            Response Delay Distribution
          </h3>
          <div className="h-52 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={delayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  cursor={{ fill: 'rgba(241, 245, 249, 0.4)' }}
                />
                <Bar dataKey="count" fill="#0284c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Card: Data Confidence Donut */}
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
          <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
            Data Confidence
          </h3>

          <div className="flex items-center justify-center gap-4 my-auto">
            <div className="relative w-36 h-36">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={confidenceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={62}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {confidenceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-bold font-mono text-[#0e2a47]">78%</span>
                <span className="text-[9px] text-slate-400">High</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0f766e]" />
                <span className="text-slate-700">High:</span>
                <span className="font-mono font-bold text-slate-900">78%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2dd4bf]" />
                <span className="text-slate-700">Low:</span>
                <span className="font-mono font-bold text-slate-900">18%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f43f5e]" />
                <span className="text-slate-700">Uncertain:</span>
                <span className="font-mono font-bold text-slate-900">4%</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 text-center pt-2 border-t border-slate-100">
            Assesses completeness, recency and physiologic coherence.
          </div>
        </div>

      </div>

      {/* 4. Charts Grid Row 2: Trajectory States, Protocol Completion & Handover Completeness */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Trajectory States Donut */}
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
            Trajectory States
          </h3>

          <div className="flex items-center justify-around gap-2 pt-2">
            <div className="relative w-32 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trajectoryStateData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={56}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {trajectoryStateData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
                <span className="text-slate-700">Stable:</span>
                <span className="font-mono font-bold text-slate-900">38%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                <span className="text-slate-700">Changing:</span>
                <span className="font-mono font-bold text-slate-900">31%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
                <span className="text-slate-700">Critical:</span>
                <span className="font-mono font-bold text-slate-900">11%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8b5cf6]" />
                <span className="text-slate-700">Uncertain:</span>
                <span className="font-mono font-bold text-slate-900">20%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Protocol Completion */}
        <div className="md:col-span-3 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
              Protocol Completion
            </h3>
            <p className="text-[11px] text-slate-500">Bundle step fidelity</p>
          </div>

          <div className="my-auto py-3">
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div className="bg-[#102a43] h-full rounded-full" style={{ width: '93%' }} />
            </div>
            <div className="text-center font-mono font-bold text-2xl text-[#0e2a47] mt-3">
              93%
            </div>
          </div>

          <div className="text-[10px] text-slate-400 text-center">
            PPH bundle tasks executed on schedule
          </div>
        </div>

        {/* Handover Completeness & Export Button */}
        <div className="md:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#0e2a47] tracking-tight">
              Handover Completeness
            </h3>
            <p className="text-[11px] text-slate-500">Continuity SBAR export</p>
          </div>

          <div className="my-auto py-2">
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div className="bg-sky-500 h-full rounded-full" style={{ width: '74%' }} />
            </div>
            <div className="text-center font-mono font-bold text-2xl text-[#0e2a47] mt-2">
              74%
            </div>
          </div>

          <button
            onClick={handleExport}
            className="w-full bg-[#102a43] hover:bg-[#0c1f35] text-white py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            {downloadSuccess ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                <span className="text-emerald-300">Report Downloaded (CSV)</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Export Quality Report</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* 5. Navigation Bar */}
      <div className="pt-4 flex items-center justify-between border-t border-slate-200">
        <button
          onClick={() => navigate('/replay')}
          className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Safety Replay</span>
        </button>

        <button
          onClick={() => navigate('/settings')}
          className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <span>Settings & Trust Center</span>
          <ArrowRight className="w-4 h-4 text-teal-400" />
        </button>
      </div>

    </div>
  );
};

export default QualityInsightsPage;
