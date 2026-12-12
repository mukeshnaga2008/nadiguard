import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import {
  ClipboardCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Info,
  Check,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Calculator,
  UserCheck,
  RotateCcw,
  Sparkles,
  FileCheck
} from 'lucide-react';
import { cn } from '../lib/utils';

interface ProtocolItem {
  id: string;
  title: string;
  description: string;
  phase: string;
  targetWindow: string;
  status: 'Completed' | 'Overdue' | 'Pending';
  completedTime?: string;
  completedBy?: string;
  mandatory: boolean;
}

export const ProtocolFidelityPage: React.FC = () => {
  const navigate = useNavigate();
  const { patients, selectedPatientId, setSelectedPatientId } = usePatientStore();
  const { nurseName, clinicianName } = useUIStore();

  const [activePatientId, setActivePatientId] = useState(selectedPatientId || 'NG-024');
  const [completionNotice, setCompletionNotice] = useState<string | null>(null);

  const activePatient = useMemo(() => {
    return patients.find((p) => p.id === activePatientId) || patients[0];
  }, [patients, activePatientId]);

  // Initial protocol tasks mapped per patient
  const initialProtocolByPatient: Record<string, ProtocolItem[]> = {
    'NG-024': [
      {
        id: 'p-024-1',
        title: 'Calibrated Drape Placement & Quantitative Blood Loss',
        description: 'Placed calibrated V-drape to replace visual subjective estimate with ml volume metric.',
        phase: 'Stage 1: Recognition',
        targetWindow: '0-5 min',
        status: 'Completed',
        completedTime: '14:20',
        completedBy: 'Sister S. Rao, RM',
        mandatory: true
      },
      {
        id: 'p-024-2',
        title: 'Alert Acknowledged & Obstetric Lead Notified',
        description: 'Trajectorial alert verified. Obstetrician Dr. Anita Mehta notified of lochial acceleration.',
        phase: 'Stage 1: Recognition',
        targetWindow: '5-10 min',
        status: 'Completed',
        completedTime: '14:31',
        completedBy: 'Sister S. Rao, RM',
        mandatory: true
      },
      {
        id: 'p-024-3',
        title: 'Bimanual Uterine Massage & Clot Evacuation',
        description: 'Vigorous fundal massage, expulsion of retained lochial clots, check for cervical lacerations.',
        phase: 'Stage 2: Resuscitation',
        targetWindow: '10-15 min',
        status: 'Overdue',
        completedTime: undefined,
        mandatory: true
      },
      {
        id: 'p-024-4',
        title: 'Second-Line Uterotonic Administration (Oxytocin 20 IU / Misoprostol)',
        description: 'Rapid infusion of 20 IU Oxytocin in 500 mL normal saline + 800 mcg sublingual misoprostol.',
        phase: 'Stage 2: Resuscitation',
        targetWindow: '15-20 min',
        status: 'Pending',
        completedTime: undefined,
        mandatory: true
      },
      {
        id: 'p-024-5',
        title: 'Large-Bore 16G IV Cannulation & Fluid Resuscitation',
        description: 'Secure second wide-bore IV access, send STAT Crossmatch 2 units PRBCs, initiate warm crystalloids.',
        phase: 'Stage 2: Resuscitation',
        targetWindow: '15-25 min',
        status: 'Pending',
        completedTime: undefined,
        mandatory: true
      }
    ],
    'NG-027': [
      {
        id: 'p-027-1',
        title: 'Hourly Post-Op Vitals & Pad Inspection',
        description: 'Confirm hemodynamic stability and normal postoperative hemostasis.',
        phase: 'Stage 1: Routine PACU',
        targetWindow: '0-60 min',
        status: 'Completed',
        completedTime: '14:00',
        completedBy: 'Nurse R. Joseph',
        mandatory: true
      },
      {
        id: 'p-027-2',
        title: 'Uterine Fundus Height & Tone Verification',
        description: 'Confirm firm contracted fundus 2cm below umbilicus with minimal lochia rubra.',
        phase: 'Stage 1: Routine PACU',
        targetWindow: '0-60 min',
        status: 'Completed',
        completedTime: '14:05',
        completedBy: 'Nurse R. Joseph',
        mandatory: true
      },
      {
        id: 'p-027-3',
        title: 'Post-Cesarean Bladder Catheter & Urine Output Audit',
        description: 'Clear diuresis verified (>30 mL/hr). Patient warm and alert.',
        phase: 'Stage 2: PACU Discharge',
        targetWindow: '60-120 min',
        status: 'Completed',
        completedTime: '14:15',
        completedBy: 'Nurse R. Joseph',
        mandatory: true
      }
    ],
    'NG-031': [
      {
        id: 'p-031-1',
        title: 'Blood Loss Rate Re-measurement',
        description: 'Re-inspect drape and lochial pads to assess current bleeding velocity.',
        phase: 'Stage 1: Recognition',
        targetWindow: '0-10 min',
        status: 'Completed',
        completedTime: '14:38',
        completedBy: 'Nurse K. Patel',
        mandatory: true
      },
      {
        id: 'p-031-2',
        title: 'Repeat Vital Signs & Shock Index Recalculation',
        description: 'Assess if SI continues to drift above 0.90 after fundal rubbing.',
        phase: 'Stage 1: Recognition',
        targetWindow: '10-20 min',
        status: 'Overdue',
        completedTime: undefined,
        mandatory: true
      },
      {
        id: 'p-031-3',
        title: 'Uterotonic Augmentation',
        description: 'Oxytocin 10 IU IM / IV bolus to restore tonicity.',
        phase: 'Stage 2: Action',
        targetWindow: '15-25 min',
        status: 'Pending',
        completedTime: undefined,
        mandatory: true
      }
    ],
    'NG-038': [
      {
        id: 'p-038-1',
        title: 'Immediate Bedside Vitals (Full MEOWS Battery)',
        description: 'Restore signal integrity and close 65-minute epistemic blind spot.',
        phase: 'Stage 1: Signal Restoration',
        targetWindow: '0-10 min',
        status: 'Overdue',
        completedTime: undefined,
        mandatory: true
      },
      {
        id: 'p-038-2',
        title: 'Calibrated Collection Drape Placement & Fundal Check',
        description: 'Replace subjective visual bleeding estimate with quantitative metric.',
        phase: 'Stage 1: Signal Restoration',
        targetWindow: '0-10 min',
        status: 'Overdue',
        completedTime: undefined,
        mandatory: true
      }
    ]
  };

  // State of tasks for all patients
  const [patientProtocols, setPatientProtocols] = useState<Record<string, ProtocolItem[]>>(initialProtocolByPatient);

  const currentItems = patientProtocols[activePatientId] || initialProtocolByPatient['NG-024'];

  // Toggle or Complete a protocol task
  const handleToggleItem = (itemId: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const signingNurse = nurseName || clinicianName || 'Sister S. Rao, RM';

    setPatientProtocols((prev) => {
      const patientList = prev[activePatientId] || [];
      const updated = patientList.map((item) => {
        if (item.id !== itemId) return item;

        if (item.status === 'Completed') {
          // Re-open
          return {
            ...item,
            status: 'Pending' as const,
            completedTime: undefined,
            completedBy: undefined
          };
        } else {
          // Mark complete
          return {
            ...item,
            status: 'Completed' as const,
            completedTime: timeNow,
            completedBy: signingNurse
          };
        }
      });
      return { ...prev, [activePatientId]: updated };
    });

    const targetItem = currentItems.find((i) => i.id === itemId);
    const newStatus = targetItem?.status === 'Completed' ? 'reopened' : 'signed off as COMPLETED';
    setCompletionNotice(`Task "${targetItem?.title.slice(0, 32)}..." was ${newStatus} by ${signingNurse} at ${timeNow}!`);
    setTimeout(() => setCompletionNotice(null), 3500);
  };

  // -------------------------------------------------------------
  // DYNAMIC FORMULA CALCULATIONS
  // -------------------------------------------------------------
  // 1. Fidelity Score Formula: (Completed Mandatory / Total Mandatory) * 100%
  const mandatoryItems = currentItems.filter((i) => i.mandatory);
  const completedMandatory = mandatoryItems.filter((i) => i.status === 'Completed');
  const fidelityScore = Math.round((completedMandatory.length / Math.max(mandatoryItems.length, 1)) * 100);

  // 2. Process Gaps Count
  const overdueCount = currentItems.filter((i) => i.status === 'Overdue').length;
  const pendingCount = currentItems.filter((i) => i.status === 'Pending').length;
  const totalGaps = overdueCount + pendingCount;

  // 3. Dynamic Escalation Debt Reduction Formula:
  // ED_t = TR_t * (1 + lambda * D_t)
  // Base TR_t = 72 for NG-024, lambda = 0.015
  // Overdue D_t is 5.5 min per overdue task.
  const baseTR = activePatientId === 'NG-024' ? 72 : activePatientId === 'NG-031' ? 45 : 12;
  const currentDelayMinutes = overdueCount * 5.5;
  const lambda = 0.015;
  const liveEscalationDebt = Math.round(baseTR * (1 + lambda * currentDelayMinutes));
  const debtRepaymentAmount = Math.max(0, 84 - liveEscalationDebt);

  return (
    <div className="space-y-6 text-left selection:bg-teal-500/20 max-w-5xl mx-auto">
      
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/command-center')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Back to Command Center"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight">
              Protocol Fidelity & Care Bundle Engine
            </h2>
            <p className="text-xs text-slate-500">
              Interactive clinical bundle audit · Dynamic adherence calculation & Escalation Debt repayment
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedPatientId(activePatientId);
              navigate(`/continuity/${activePatientId}`);
            }}
            className="bg-[#102a43] hover:bg-[#0c1f35] text-white py-2 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span>Continuity Passport</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Patient Switcher & Attending Midwife Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            PPH
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Audited Patient</div>
            <div className="text-xs font-bold text-slate-900">
              {activePatient?.name} ({activePatient?.id}) · {activePatient?.bedNumber || 'LDR Bed'}
            </div>
          </div>
        </div>

        {/* Patient Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg text-xs font-semibold">
          {patients.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setActivePatientId(p.id);
                setSelectedPatientId(p.id);
              }}
              className={cn(
                'px-3 py-1 rounded-md transition-all text-xs',
                activePatientId === p.id
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {p.id}: {p.name.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Attending Nurse Sign-off Chip */}
        <div className="flex items-center gap-2 text-xs bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-200 text-teal-900">
          <UserCheck className="w-4 h-4 text-teal-700" />
          <span>Signing Midwife: <strong>{nurseName || 'Sister S. Rao, RM'}</strong></span>
        </div>
      </div>

      {/* Live Feedback Toast Banner */}
      {completionNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center gap-2.5 animate-fade-in shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span className="font-semibold">{completionNotice}</span>
        </div>
      )}

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ========================================================= */}
        {/* LEFT COLUMN: INTERACTIVE CHECKLIST + WORKFLOW TIMELINE */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 space-y-4">
          
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase tracking-wider font-mono">
              Care Bundle Checklist (Click to Sign Off Tasks)
            </h3>
            <span className="text-[11px] text-teal-700 font-semibold">
              Interactive Sign-Off
            </span>
          </div>

          {/* Checklist Items */}
          <div className="space-y-3">
            {currentItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleToggleItem(item.id)}
                className={cn(
                  'p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer shadow-xs hover:shadow-md select-none',
                  item.status === 'Completed'
                    ? 'bg-emerald-50/70 border-emerald-200 hover:border-emerald-300'
                    : item.status === 'Overdue'
                    ? 'bg-rose-50/80 border-rose-300 hover:border-rose-400'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-transform hover:scale-110',
                      item.status === 'Completed'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : item.status === 'Overdue'
                        ? 'bg-rose-100 text-rose-700 border border-rose-300'
                        : 'bg-slate-100 text-slate-400 border border-slate-300'
                    )}
                  >
                    {item.status === 'Completed' && <Check className="w-4 h-4 stroke-[3]" />}
                    {item.status === 'Overdue' && <AlertTriangle className="w-4 h-4" />}
                    {item.status === 'Pending' && <Clock className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <span>{item.title}</span>
                      {item.mandatory && (
                        <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                          Mandatory
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-2">
                      <span>Phase: {item.phase}</span>
                      <span>·</span>
                      <span>Target: {item.targetWindow}</span>
                      {item.completedBy && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-700 font-semibold">Signed: {item.completedBy} ({item.completedTime})</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                  <span
                    className={cn(
                      'text-xs font-bold px-3 py-1 rounded-full font-mono shadow-2xs',
                      item.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : item.status === 'Overdue'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    )}
                  >
                    {item.status === 'Completed' ? '✓ Completed' : item.status === 'Overdue' ? '⚠ Overdue (Click)' : 'Pending (Click)'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Workflow Timeline Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase tracking-wider font-mono">
              Live Clinical Audit Trail
            </h3>

            <div className="divide-y divide-slate-100">
              {currentItems.map((item) => (
                <div
                  key={`timeline-${item.id}`}
                  className={cn(
                    'py-2 px-2 flex items-center justify-between text-xs transition-colors rounded-lg',
                    item.status === 'Overdue' && 'bg-rose-50/70 font-bold text-rose-800'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'w-2 h-2 rounded-full',
                        item.status === 'Completed'
                          ? 'bg-emerald-500'
                          : item.status === 'Overdue'
                          ? 'bg-rose-500 animate-pulse'
                          : 'bg-slate-300'
                      )}
                    />
                    <span className="text-slate-800">{item.title.slice(0, 38)}...</span>
                  </div>
                  <span className="font-mono text-slate-500 text-[11px]">
                    {item.completedTime || item.targetWindow}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: PROTOCOL FIDELITY GAUGE + FORMULA AUDIT */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Top Card: Protocol Fidelity Gauge */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col items-center justify-center text-center space-y-4">
            <h3 className="text-xs font-bold text-[#0e2a47] uppercase tracking-wider font-mono">
              Bundle Fidelity Score
            </h3>

            {/* Dynamic Donut Gauge SVG */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={cn(
                    fidelityScore >= 80 ? "text-emerald-600" :
                    fidelityScore >= 50 ? "text-teal-600" :
                    "text-amber-500"
                  )}
                  strokeDasharray={`${fidelityScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute text-center">
                <div className="text-3xl font-extrabold text-[#0e2a47] font-mono">
                  {fidelityScore}%
                </div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase">
                  Fidelity
                </div>
              </div>
            </div>

            {/* Metrics Breakdown */}
            <div className="pt-3 border-t border-slate-100 w-full grid grid-cols-3 gap-2 text-xs text-slate-600 px-1 text-center">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">Completed</span>
                <span className="font-extrabold text-emerald-600 font-mono text-sm">{completedMandatory.length}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">Overdue Gaps</span>
                <span className="font-extrabold text-rose-600 font-mono text-sm">{overdueCount}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">Total Steps</span>
                <span className="font-extrabold text-slate-800 font-mono text-sm">{mandatoryItems.length}</span>
              </div>
            </div>
          </div>

          {/* Dynamic Escalation Debt Reduction Card */}
          <div className="bg-gradient-to-br from-[#0c1f38] to-[#14325a] text-white rounded-2xl p-5 shadow-xs space-y-3 border border-sky-900/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Debt Repayment Impact</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-sky-500/20 text-sky-200 border border-sky-500/30">
                Formula Engine
              </span>
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between items-center text-slate-300">
                <span>Base Trajectory Risk (TR<sub>t</sub>):</span>
                <span className="font-mono font-bold text-white">{baseTR}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>Overdue Delay (D<sub>t</sub>):</span>
                <span className="font-mono font-bold text-amber-300">{currentDelayMinutes} min</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>Compound Delay Factor:</span>
                <span className="font-mono font-bold text-teal-300">1 + (0.015 × {currentDelayMinutes})</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-sky-800 text-sm font-bold">
                <span className="text-white">Live Escalation Debt:</span>
                <span className={cn(
                  "font-mono text-base",
                  liveEscalationDebt > 75 ? "text-rose-400" :
                  liveEscalationDebt > 40 ? "text-amber-400" :
                  "text-emerald-400"
                )}>
                  {liveEscalationDebt} ↑
                </span>
              </div>
            </div>

            <p className="text-[11px] text-sky-200/80 leading-relaxed pt-1">
              Marking overdue bundle items completed directly decreases <strong className="text-amber-300">D<sub>t</sub></strong>, instantly reducing clinical Escalation Debt!
            </p>
          </div>

          {/* Mathematical Formula Audit Disclosure Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-teal-600" />
              <h3 className="text-xs font-bold text-[#0e2a47] uppercase tracking-wider font-mono">
                Mathematical Formulations
              </h3>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-[11px]">1. Protocol Fidelity Score</div>
                <div className="font-mono text-teal-800 font-extrabold mt-0.5">
                  Fidelity = (N<sub>completed</sub> / N<sub>total</sub>) × 100%
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-[11px]">2. Escalation Debt Engine</div>
                <div className="font-mono text-rose-700 font-extrabold mt-0.5">
                  ED<sub>t</sub> = TR<sub>t</sub> × (1 + λ × D<sub>t</sub>)
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  λ = 0.015 min<sup>-1</sup> compounding delay penalty
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedPatientId(activePatientId);
                navigate(`/continuity/${activePatientId}`);
              }}
              className="w-full mt-2 bg-[#102a43] hover:bg-[#0c1f35] text-white py-2.5 rounded-lg text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5"
            >
              <span>Export Protocol to Continuity Passport</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
