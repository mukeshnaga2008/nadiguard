import React from 'react';
import { useProtocolStore } from '../stores/protocolStore';
import { usePatientStore } from '../stores/patientStore';
import { useUIStore } from '../stores/uiStore';
import {
  ClipboardCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  Check,
  Zap,
  ArrowRight,
  UserCheck,
  Timer,
  Send
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';

export const ProtocolFidelityPage: React.FC = () => {
  const navigate = useNavigate();
  const { selectedPatientId, getPatientById } = usePatientStore();
  const { getTasksForPatient, toggleTask, getProtocolFidelity } = useProtocolStore();
  const { clinicianName, activeRole } = useUIStore();

  const patient = getPatientById(selectedPatientId);
  const tasks = getTasksForPatient(selectedPatientId);
  const fidelity = getProtocolFidelity(selectedPatientId);

  const handleToggle = (taskId: string) => {
    toggleTask(selectedPatientId, taskId, clinicianName);
  };

  // Response State Machine Steps
  const responseChain = [
    { step: 'ALERT GENERATED', status: 'COMPLETE', time: '14:45', role: 'Algorithm', eventId: 'EV-01' },
    { step: 'ACKNOWLEDGED', status: 'COMPLETE', time: '14:48', role: 'Sister S. Rao (Midwife)', eventId: 'EV-02' },
    { step: 'REASSESSED', status: 'OVERDUE', time: 'Target: 14:55', role: 'Bedside Midwife', eventId: 'EV-03' },
    { step: 'CLINICIAN NOTIFIED', status: 'PENDING', time: 'Awaiting Reassess', role: 'Obstetrician', eventId: 'EV-04' },
    { step: 'REFERRAL INITIATED', status: 'PENDING', time: 'Contingent', role: 'Triage Lead', eventId: 'EV-05' }
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-teal-400" />
            <h1 className="text-xl font-bold tracking-tight text-slate-100">
              Response Monitoring & Protocol Fidelity
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Patient: {patient?.name} ({patient?.id}) · Ward: {patient?.wardUnit} · Bed {patient?.bedNumber}
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => navigate(`/patient/${selectedPatientId}`)}>
            <span>View Patient Monitor</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>

      {/* 2. Response State Machine & Live Response Clock */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/90 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-teal-400 font-bold">
              RESPONSE STATE MACHINE
            </div>
            <h3 className="text-sm font-bold text-slate-100 mt-0.5">
              Closed-Loop Care Pathway Progression
            </h3>
          </div>

          {/* Response Clock derived from simulation */}
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-950 border border-amber-500/40">
            <Timer className="w-4 h-4 text-amber-400" />
            <div>
              <div className="text-[9px] font-mono text-slate-400 uppercase">SINCE ALERT TRIGGER</div>
              <div className="text-base font-bold font-mono text-amber-400 leading-none">04:32</div>
            </div>
          </div>
        </div>

        {/* Horizontal Pipeline Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
          {responseChain.map((node) => (
            <div
              key={node.step}
              className={`p-3 rounded-lg border text-xs font-mono space-y-1 ${
                node.status === 'COMPLETE'
                  ? 'bg-teal-950/20 border-teal-500/40 text-teal-300'
                  : node.status === 'OVERDUE'
                  ? 'bg-rose-950/20 border-rose-500/50 text-rose-300'
                  : 'bg-slate-950/50 border-slate-800 text-slate-500'
              }`}
            >
              <div className="text-[9px] text-slate-400 font-bold uppercase">{node.eventId}</div>
              <div className="font-bold text-slate-200 truncate">{node.step}</div>
              <div className="text-[10px]">{node.status}</div>
              <div className="text-[9px] text-slate-500 pt-1 border-t border-slate-800/80 truncate">
                {node.role}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Protocol Task Bundle Checklist */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/90 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              WHO Postpartum Hemorrhage Bundle Compliance
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
              Fidelity Rate: <strong className="text-teal-300">{fidelity.fidelityPercentage}%</strong> ({fidelity.completedCount}/{fidelity.totalCount} completed)
            </p>
          </div>

          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
            Signed by {clinicianName}
          </span>
        </div>

        <div className="space-y-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              onClick={() => handleToggle(task.id)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                task.completed
                  ? 'bg-slate-900/40 border-teal-500/30 text-slate-300'
                  : task.overdue
                  ? 'bg-rose-950/20 border-rose-500/40 text-slate-100 hover:border-rose-400'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-5 h-5 rounded flex items-center justify-center mt-0.5 flex-shrink-0 border transition-colors ${
                    task.completed
                      ? 'bg-teal-600 border-teal-500 text-white'
                      : 'border-slate-700 bg-slate-950 hover:border-teal-500'
                  }`}
                >
                  {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-slate-100">{task.name}</span>
                    {task.mandatory && (
                      <span className="text-[9px] uppercase font-mono font-bold bg-amber-500/10 text-amber-300 px-1.5 py-0.2 rounded border border-amber-500/30">
                        Mandatory
                      </span>
                    )}
                    {task.overdue && !task.completed && (
                      <span className="text-[9px] uppercase font-mono font-bold bg-rose-500/20 text-rose-300 px-1.5 py-0.2 rounded border border-rose-500/40">
                        PROCESS GAP · OVERDUE
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {task.rationale}
                  </p>

                  {task.completed && task.completedBy && (
                    <div className="mt-1.5 text-[10px] font-mono text-teal-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Completed at {task.completedAt} by {task.completedBy}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="text-right flex-shrink-0 text-xs font-mono text-slate-500">
                Target: {task.targetWindowMinutes}m
              </div>
            </div>
          ))}
        </div>

        {/* Safety Disclaimer */}
        <div className="pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono italic">
          “Configured prototype workflow interval — replace with approved local protocol before real-world use. System identifies PROCESS GAPS to support quality learning rather than assigning individual staff failure.”
        </div>
      </div>

    </div>
  );
};
