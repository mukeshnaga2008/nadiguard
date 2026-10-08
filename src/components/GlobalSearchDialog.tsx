import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatientStore } from '../stores/patientStore';
import { useAlertStore } from '../stores/alertStore';
import {
  Search,
  X,
  Activity,
  AlertTriangle,
  FileText,
  FlaskConical,
  ClipboardCheck,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Zap,
  TrendingUp,
  User
} from 'lucide-react';
import { getTrajectoryBadge, getRiskTierBadge, cn } from '../lib/utils';
import { Patient } from '../types';

export interface GlobalSearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchDialog: React.FC<GlobalSearchDialogProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { patients, setSelectedPatientId } = usePatientStore();
  const { alerts } = useAlertStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Search Results
  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      // Default to all patients when query is empty
      return patients;
    }

    return patients.filter((p) => {
      const matchId = p.id.toLowerCase().includes(trimmed);
      const matchName = p.name.toLowerCase().includes(trimmed);
      const matchState = p.riskAssessment.tier.toLowerCase().includes(trimmed);
      const matchClass = p.trajectory.trajectoryClass.toLowerCase().includes(trimmed);
      const matchBed = p.bedNumber.toLowerCase().includes(trimmed);
      const matchAlert = p.activeAlerts?.some(
        (a) => a.title.toLowerCase().includes(trimmed) || a.clinicalRule.toLowerCase().includes(trimmed)
      );
      const matchProtocol = p.protocolTasks?.some(
        (t) => t.name.toLowerCase().includes(trimmed) || t.rationale.toLowerCase().includes(trimmed)
      );
      const matchConfidence = p.dataConfidence.verificationStatus.toLowerCase().includes(trimmed);

      return (
        matchId ||
        matchName ||
        matchState ||
        matchClass ||
        matchBed ||
        matchAlert ||
        matchProtocol ||
        matchConfidence
      );
    });
  }, [patients, query]);

  if (!isOpen) return null;

  const handleSelectPatient = (patientId: string, destination: string = 'monitor') => {
    setSelectedPatientId(patientId);
    onClose();
    if (destination === 'monitor') {
      navigate(`/patient/${patientId}`);
    } else if (destination === 'continuity') {
      navigate(`/continuity/${patientId}`);
    } else if (destination === 'simulation') {
      navigate('/simulation');
    } else if (destination === 'protocol') {
      navigate('/protocol');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Clinical Search"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-14 sm:pt-20 px-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[80vh] text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800 bg-slate-950/80">
          <Search className="w-5 h-5 text-teal-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patient ID (e.g. NG-024), state, alerts, protocols, simulation..."
            className="w-full bg-transparent text-sm sm:text-base text-slate-100 placeholder-slate-500 focus:outline-none font-sans"
          />
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-400 border border-slate-700">
              ESC
            </kbd>
          )}
        </div>

        {/* Search Results List */}
        <div className="overflow-y-auto p-3 space-y-2.5 flex-1">
          {results.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Search className="w-8 h-8 text-slate-600 mx-auto" />
              <div className="text-sm font-semibold text-slate-300">No matching clinical records</div>
              <p className="text-xs text-slate-500 max-w-xs mx-auto font-mono">
                Try searching “NG-024”, “Red”, “Amber”, “Uncertain”, “PPH”, or “Shock Index”.
              </p>
            </div>
          ) : (
            results.map((patient: Patient) => {
              const latestObs = patient.observations[patient.observations.length - 1];
              const riskBadge = getRiskTierBadge(patient.riskAssessment.tier);
              const trajBadge = getTrajectoryBadge(patient.trajectory.trajectoryClass);
              const activeAlert = patient.activeAlerts?.find((a) => !a.resolved);

              return (
                <div
                  key={patient.id}
                  className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-teal-500/50 transition-all space-y-2.5 group"
                >
                  {/* Top Line: ID, Name, State Badge, Trajectory Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-slate-900 text-teal-300 px-2 py-0.5 rounded border border-slate-700">
                        {patient.id}
                      </span>
                      <span className="font-bold text-sm text-slate-100">{patient.name}</span>
                      <span className="text-xs text-slate-500 font-mono">({patient.bedNumber})</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          'text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border',
                          riskBadge.bg,
                          riskBadge.text,
                          riskBadge.border
                        )}
                      >
                        {riskBadge.label}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] font-mono px-2 py-0.5 rounded border hidden sm:inline-block',
                          trajBadge.bg,
                          trajBadge.text,
                          trajBadge.border
                        )}
                      >
                        {trajBadge.label}
                      </span>
                    </div>
                  </div>

                  {/* Section 67 Required Return Attributes Card:
                      - Latest Observation
                      - Active Alert
                      - Escalation Debt
                      - Response Status */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                    <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                      <div className="text-[9px] text-slate-400 uppercase">Latest Vitals</div>
                      <div className="text-xs font-bold text-slate-200 mt-0.5">
                        {latestObs ? `${latestObs.vitals.systolicBP}/${latestObs.vitals.diastolicBP} · ${latestObs.vitals.heartRate} bpm` : 'Missing'}
                      </div>
                      <div className="text-[9px] text-slate-500">Loss: {latestObs?.bloodLoss.cumulativeLossMl || 0} mL</div>
                    </div>

                    <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                      <div className="text-[9px] text-slate-400 uppercase">Shock Index</div>
                      <div className="text-xs font-bold text-teal-300 mt-0.5">
                        {patient.riskAssessment.shockIndex.toFixed(2)}
                      </div>
                      <div className="text-[9px] text-slate-500">Confidence: {patient.dataConfidence.verificationStatus}</div>
                    </div>

                    <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                      <div className="text-[9px] text-slate-400 uppercase">Escalation Debt</div>
                      <div className={cn(
                        'text-xs font-bold mt-0.5',
                        patient.escalationDebt.debtScore >= 60 ? 'text-rose-400' : 'text-amber-400'
                      )}>
                        {patient.escalationDebt.debtScore} ↑ (Delay: +{patient.escalationDebt.responseDelayMinutes}m)
                      </div>
                      <div className="text-[9px] text-slate-500">Multiplier: {patient.escalationDebt.compoundingMultiplier}x</div>
                    </div>

                    <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                      <div className="text-[9px] text-slate-400 uppercase">Response Status</div>
                      <div className={cn(
                        'text-xs font-bold mt-0.5 truncate',
                        patient.escalationDebt.totalMinutesOverdue > 0 ? 'text-rose-400' : 'text-teal-300'
                      )}>
                        {patient.escalationDebt.responseStatus}
                      </div>
                      <div className="text-[9px] text-slate-500">Clock: 04:32</div>
                    </div>
                  </div>

                  {/* Active Alert Row if present */}
                  {activeAlert && (
                    <div className="p-2 rounded-lg bg-rose-950/20 border border-rose-500/30 flex items-center justify-between text-xs font-mono text-rose-300">
                      <div className="flex items-center gap-1.5 truncate">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                        <span className="font-bold">ALERT:</span>
                        <span className="truncate">{activeAlert.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 flex-shrink-0">Rule: {activeAlert.clinicalRule}</span>
                    </div>
                  )}

                  {/* Action Navigation Buttons */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                    <span className="text-[10px] font-mono text-slate-500">
                      Delivery: {patient.deliveryTimestamp} ({patient.deliveryType.replace('_', ' ')})
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleSelectPatient(patient.id, 'continuity')}
                        className="px-2 py-1 rounded text-[11px] font-mono text-slate-300 hover:text-teal-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-colors flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3 text-teal-400" />
                        <span>Passport</span>
                      </button>

                      <button
                        onClick={() => handleSelectPatient(patient.id, 'monitor')}
                        className="px-2.5 py-1 rounded text-[11px] font-mono font-bold text-white bg-teal-600 hover:bg-teal-500 transition-colors flex items-center gap-1 shadow-sm"
                      >
                        <span>Open Patient</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-950/90 flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span>Search patients, alerts, protocol tasks, and trajectory state</span>
          <span>Press ESC to close</span>
        </div>
      </div>
    </div>
  );
};
