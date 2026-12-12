import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import {
  FlaskConical,
  Play,
  Pause,
  RotateCcw,
  Clock,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Check,
  Info,
  Download,
  FileSpreadsheet
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { cn } from '../lib/utils';

type ScenarioId = 'NG-027' | 'NG-024' | 'NG-031' | 'NG-038';

export const SimulationLabPage: React.FC = () => {
  const navigate = useNavigate();
  const { nurseName } = useUIStore();

  const [selectedScenario, setSelectedScenario] = useState<ScenarioId>('NG-024');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(2); // 0 to 4
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<Array<{
    timestamp: string;
    scenario: string;
    patientName: string;
    action: string;
    recordedByNurse: string;
    riskTier: string;
    escalationDebt: string;
    responseLatency: string;
  }>>([]);

  const scenarios: Record<ScenarioId, { title: string; subtitle: string; patientName: string; tag: string; tagColor: string }> = {
    'NG-027': { title: 'Scenario 1', subtitle: 'NG-027', patientName: 'Priya Sharma', tag: 'Stable', tagColor: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    'NG-024': { title: 'Scenario 2', subtitle: 'NG-024', patientName: 'Aaradhya Varma', tag: 'Rapid Deterioration', tagColor: 'text-rose-700 bg-rose-50 border-rose-200' },
    'NG-031': { title: 'Scenario 3', subtitle: 'NG-031', patientName: 'Lakshmi Devi', tag: 'Response Delay', tagColor: 'text-amber-700 bg-amber-50 border-amber-200' },
    'NG-038': { title: 'Scenario 4', subtitle: 'NG-038', patientName: 'Sunita Bai', tag: 'Incomplete Data', tagColor: 'text-purple-700 bg-purple-50 border-purple-200' }
  };

  // Trajectory series for each scenario
  const scenarioTrajectories: Record<ScenarioId, Array<{ t: string; loss: number; hr: number; sbp: number; si: number }>> = {
    'NG-027': [
      { t: '10:00', loss: 75, hr: 74, sbp: 118, si: 0.63 },
      { t: '10:15', loss: 90, hr: 74, sbp: 118, si: 0.63 },
      { t: '10:30', loss: 105, hr: 75, sbp: 117, si: 0.64 },
      { t: '10:45', loss: 115, hr: 75, sbp: 118, si: 0.64 },
      { t: '11:00', loss: 120, hr: 76, sbp: 118, si: 0.64 }
    ],
    'NG-024': [
      { t: '10:00', loss: 80, hr: 78, sbp: 116, si: 0.67 },
      { t: '10:15', loss: 190, hr: 89, sbp: 111, si: 0.80 },
      { t: '10:30', loss: 310, hr: 99, sbp: 105, si: 0.94 },
      { t: '10:45', loss: 430, hr: 109, sbp: 99, si: 1.10 },
      { t: '11:00', loss: 560, hr: 118, sbp: 92, si: 1.28 }
    ],
    'NG-031': [
      { t: '10:00', loss: 120, hr: 80, sbp: 114, si: 0.70 },
      { t: '10:15', loss: 165, hr: 84, sbp: 112, si: 0.75 },
      { t: '10:30', loss: 210, hr: 88, sbp: 110, si: 0.80 },
      { t: '10:45', loss: 240, hr: 90, sbp: 109, si: 0.83 },
      { t: '11:00', loss: 265, hr: 92, sbp: 108, si: 0.85 }
    ],
    'NG-038': [
      { t: '10:00', loss: 95, hr: 78, sbp: 115, si: 0.68 },
      { t: '10:15', loss: 110, hr: 80, sbp: 114, si: 0.70 },
      { t: '10:30', loss: 130, hr: 82, sbp: 112, si: 0.73 },
      { t: '10:45', loss: 145, hr: 85, sbp: 110, si: 0.77 },
      { t: '11:00', loss: 160, hr: 86, sbp: 110, si: 0.78 }
    ]
  };

  const scenarioStates: Record<ScenarioId, {
    riskState: string;
    riskBadge: string;
    escalationDebt: (step: number) => string;
    responseClock: (step: number) => string;
  }> = {
    'NG-027': {
      riskState: 'STABLE (NORMAL)',
      riskBadge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      escalationDebt: () => '0',
      responseClock: () => '00:00 (On-schedule)'
    },
    'NG-024': {
      riskState: 'AMBER → RED',
      riskBadge: 'bg-rose-100 text-rose-800 border-rose-300',
      escalationDebt: (step) => (step === 0 ? '12' : step === 1 ? '36' : step === 2 ? '67' : step === 3 ? '84' : '96'),
      responseClock: (step) => (step === 0 ? '00:00' : step === 1 ? '02:15' : step === 2 ? '08:23' : '14:32')
    },
    'NG-031': {
      riskState: 'AMBER (DELAY)',
      riskBadge: 'bg-amber-100 text-amber-800 border-amber-300',
      escalationDebt: (step) => (step === 0 ? '10' : step === 1 ? '24' : step === 2 ? '38' : '48'),
      responseClock: (step) => (step === 0 ? '02:00' : step === 1 ? '06:15' : '12:18')
    },
    'NG-038': {
      riskState: 'UNCERTAIN (DATA GAP)',
      riskBadge: 'bg-purple-100 text-purple-800 border-purple-300',
      escalationDebt: () => '24 ?',
      responseClock: () => '06:45 (Sensor check)'
    }
  };

  // Dynamic PPH Criteria Assessment based on active scenario and step
  const getScenarioPPHAssessment = (scenarioId: ScenarioId, step: number) => {
    if (scenarioId === 'NG-027') {
      return {
        status: 'NO' as const,
        statusText: 'PPH: NO',
        detail: 'Blood loss 120 mL · Normal vitals',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
      };
    }
    if (scenarioId === 'NG-031') {
      return {
        status: 'REVIEW' as const,
        statusText: 'PPH: REVIEW',
        detail: 'Blood loss 265 mL · Compensating',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-300'
      };
    }
    if (scenarioId === 'NG-038') {
      return {
        status: 'REVIEW' as const,
        statusText: 'PPH: REVIEW (Data Gap)',
        detail: 'Vitals incomplete · Clinical review req',
        badgeClass: 'bg-purple-100 text-purple-800 border-purple-300'
      };
    }
    // NG-024 (Rapid deterioration)
    if (step === 0) {
      return {
        status: 'NO' as const,
        statusText: 'PPH: NO',
        detail: 'Blood loss 80 mL · Within limits',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
      };
    }
    if (step === 1) {
      return {
        status: 'REVIEW' as const,
        statusText: 'PPH: REVIEW',
        detail: 'Loss 190 mL · SI 0.80',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-300'
      };
    }
    if (step === 2 || step === 3) {
      return {
        status: 'YES' as const,
        statusText: 'PPH: YES (Condition B)',
        detail: `Loss ${step === 2 ? '310' : '430'} mL ≥ 300 + SI ${step === 2 ? '0.94' : '1.10'}`,
        badgeClass: 'bg-rose-600 text-white border-rose-700'
      };
    }
    return {
      status: 'YES' as const,
      statusText: 'PPH: YES (Condition A)',
      detail: 'Major loss 560 mL ≥ 500 mL',
      badgeClass: 'bg-rose-700 text-white border-rose-800'
    };
  };

  const currentPPH = getScenarioPPHAssessment(selectedScenario, currentStep);

  const activeSeries = scenarioTrajectories[selectedScenario] || scenarioTrajectories['NG-024'];
  const currentData = activeSeries.slice(0, currentStep + 1);

  // Auto-play timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStep((prev) => (prev < 4 ? prev + 1 : 0));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleAction = (act: string) => {
    const timeNow = new Date().toLocaleTimeString();
    const dateNow = new Date().toLocaleDateString();
    const newRecord = {
      timestamp: `${dateNow} ${timeNow}`,
      scenario: selectedScenario,
      patientName: scenarios[selectedScenario].patientName,
      action: act,
      recordedByNurse: nurseName || 'Sister S. Rao, RM',
      riskTier: selectedScenario === 'NG-027' ? 'STABLE' : selectedScenario === 'NG-024' ? 'RED' : selectedScenario === 'NG-031' ? 'AMBER' : 'UNCERTAIN',
      pphAssessment: currentPPH.statusText,
      escalationDebt: scenarioStates[selectedScenario].escalationDebt(currentStep),
      responseLatency: scenarioStates[selectedScenario].responseClock(currentStep)
    };

    const updatedLogs = [newRecord, ...auditLogs];
    setAuditLogs(updatedLogs);
    setActionFeedback(act);

    // Generate and download CSV / Excel file
    const csvContent = [
      'Timestamp,Scenario ID,Patient Name,Response Action,Attending Nurse,Risk Tier,PPH Criteria Assessment,Escalation Debt,Response Latency',
      ...updatedLogs.map(
        (r) => `"${r.timestamp}","${r.scenario}","${r.patientName}","${r.action}","${r.recordedByNurse}","${r.riskTier}","${(r as any).pphAssessment || currentPPH.statusText}","${r.escalationDebt}","${r.responseLatency}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Response_Action_Audit_Log_${selectedScenario}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setTimeout(() => setActionFeedback(null), 4000);
  };

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-5xl mx-auto">
      
      {/* Top Header & Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/continuity/NG-024')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Continuity Passport"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Simulation Lab
            </h2>
            <p className="text-xs text-slate-500">
              Interactive clinical deterioration & response lag stress testing
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/offline')}
            className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white py-2 px-4 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span>Offline Center</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. SCENARIO SELECTION ROW (4 CARDS) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {(Object.keys(scenarios) as ScenarioId[]).map((sid) => {
          const sc = scenarios[sid];
          const isSelected = selectedScenario === sid;
          return (
            <div
              key={sid}
              onClick={() => {
                setSelectedScenario(sid);
                setCurrentStep(2);
              }}
              className={cn(
                'p-4 rounded-xl border cursor-pointer transition-all shadow-xs text-left',
                isSelected
                  ? 'border-2 border-sky-400 bg-sky-50/50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              )}
            >
              <div className="text-[10px] font-mono text-slate-400 uppercase font-semibold">
                {sc.title}
              </div>
              <div className="text-base font-extrabold text-slate-900 font-mono mt-0.5">
                {sc.subtitle}
              </div>
              <div className="text-xs text-slate-500 font-medium truncate">
                {sc.patientName}
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded border', sc.tagColor)}>
                  {sc.tag}
                </span>
                <span className={cn(
                  'text-[9px] font-extrabold px-1.5 py-0.5 rounded border font-mono uppercase',
                  sid === 'NG-027' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                  sid === 'NG-024' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                  sid === 'NG-031' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                  'bg-purple-50 text-purple-800 border-purple-200'
                )}>
                  {sid === 'NG-027' ? 'PPH: NO · GREEN' :
                   sid === 'NG-024' ? 'PPH: YES · RED' :
                   sid === 'NG-031' ? 'PPH: REVIEW · AMBER' :
                   'PPH: REVIEW · UNCERTAIN'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* 2. RECONSTRUCTED TRAJECTORY CHART + CURRENT STATE */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left: Reconstructed Trajectory Chart */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase font-mono">
              Reconstructed Trajectory (T+0 to T+60)
            </h3>
            <span className="text-[11px] font-mono text-slate-500">
              Step {currentStep + 1} of 5
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={currentData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="t" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis domain={[50, 600]} stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="loss" stroke="#e11d48" strokeWidth={2.5} dot={{ r: 3, fill: '#e11d48' }} name="Blood Loss (mL)" />
                <Line type="monotone" dataKey="hr" stroke="#10b981" strokeWidth={2} dot={{ r: 3, fill: '#10b981' }} name="HR (bpm)" />
                <Line type="monotone" dataKey="sbp" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 3, fill: '#0ea5e9' }} name="SBP (mmHg)" />
                <Line type="monotone" dataKey="si" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3, fill: '#8b5cf6' }} name="Shock Index" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-600 pt-1 border-t border-slate-100">
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Blood Loss</div>
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> HR</div>
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> SBP</div>
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Shock Index</div>
          </div>
        </div>

        {/* Right: Current State Card matching Image 5 */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          <h3 className="text-xs font-bold text-[#0e2a47] uppercase font-mono">
            Current State
          </h3>

          <div className="space-y-4">
            
            {/* Risk Transition Pill */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-800 font-semibold">Risk State</span>
              <span className={cn('text-xs font-bold font-mono px-2 py-0.5 rounded border', scenarioStates[selectedScenario].riskBadge)}>
                {scenarioStates[selectedScenario].riskState}
              </span>
            </div>

            {/* PPH Criteria Assessment Dynamic State */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-800 font-semibold">PPH Criteria</span>
                <span className={cn('text-xs font-extrabold font-mono px-2 py-0.5 rounded border shadow-2xs', currentPPH.badgeClass)}>
                  {currentPPH.statusText}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {currentPPH.detail}
              </div>
            </div>

            {/* Escalation Debt */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 font-semibold block">Escalation Debt</span>
              <div className={cn(
                'text-3xl font-extrabold font-mono mt-1',
                selectedScenario === 'NG-027' ? 'text-emerald-600' : 'text-rose-600'
              )}>
                {scenarioStates[selectedScenario].escalationDebt(currentStep)}
              </div>
            </div>

            {/* Response Clock */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 font-semibold block">Response Clock</span>
              <div className="text-2xl font-bold text-amber-600 font-mono mt-1">
                {scenarioStates[selectedScenario].responseClock(currentStep)}
              </div>
            </div>

          </div>

          {actionFeedback && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                <span>{actionFeedback} recorded in Excel audit log!</span>
              </div>
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            </div>
          )}
        </div>

      </div>

      {/* ========================================================= */}
      {/* 3. BOTTOM CONTROLS & RESPONSE TRIGGERS MATCHING IMAGE 5 */}
      {/* ========================================================= */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Playback Scrubber Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-4 py-2 rounded-lg bg-[#102a43] hover:bg-[#0c1f35] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            onClick={() => setCurrentStep((prev) => Math.min(prev + 1, 4))}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
          >
            +5 min
          </button>

          <button
            onClick={() => setCurrentStep((prev) => Math.min(prev + 2, 4))}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
          >
            +15 min
          </button>

          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentStep(0);
            }}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 shadow-2xs transition-colors"
            title="Reset simulation to baseline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Response Triggers */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400 mr-1 hidden md:inline">
            Response Actions:
          </span>
          <button
            onClick={() => handleAction('Alert Acknowledged')}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
          >
            Acknowledge
          </button>
          <button
            onClick={() => handleAction('Bedside Reassessment')}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
          >
            Reassess
          </button>
          <button
            onClick={() => handleAction('Clinician Notified')}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
          >
            Notify
          </button>
          <button
            onClick={() => handleAction('Referral Dispatched')}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
          >
            Refer
          </button>
        </div>

      </div>

      {/* Navigation Bar */}
      <div className="pt-4 flex items-center justify-between border-t border-slate-200">
        <button
          onClick={() => navigate('/continuity/NG-024')}
          className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Continuity Passport</span>
        </button>

        <button
          onClick={() => navigate('/offline')}
          className="bg-[#0e2a47] hover:bg-[#0a1e33] text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <span>Offline Center</span>
          <ArrowRight className="w-4 h-4 text-teal-400" />
        </button>
      </div>

      {/* Safety Disclaimer matching Image 5 */}
      <div className="pt-2 text-center text-xs text-slate-400 leading-relaxed">
        Synthetic demonstration environment for testing clinical decision support workflows. Not real clinical patient data.
      </div>

    </div>
  );
};
