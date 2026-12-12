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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return patients;
    }

    return patients.filter((p) => {
      const matchId = p.id.toLowerCase().includes(trimmed);
      const matchName = p.name.toLowerCase().includes(trimmed);
      const matchState = p.riskAssessment.tier.toLowerCase().includes(trimmed);
      const matchClass = p.trajectory.trajectoryClass.toLowerCase().includes(trimmed);
      const matchBed = p.bedNumber.toLowerCase().includes(trimmed);
      return matchId || matchName || matchState || matchClass || matchBed;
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
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-start justify-center pt-14 sm:pt-20 px-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[80vh] text-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 bg-slate-50/70">
          <Search className="w-5 h-5 text-teal-700 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patient ID (e.g. NG-024), state, alerts, protocols, simulation..."
            className="w-full bg-transparent text-sm sm:text-base text-slate-900 placeholder-slate-400 focus:outline-none font-sans"
          />
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono bg-white text-slate-500 border border-slate-200">
              ESC
            </kbd>
          )}
        </div>

        {/* Search Results List */}
        <div className="overflow-y-auto p-3 space-y-2.5 flex-1">
          {results.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="text-sm font-semibold text-slate-700">No matching clinical records</div>
              <p className="text-xs text-slate-400 max-w-xs mx-auto font-mono">
                Try searching “NG-024”, “Red”, “Amber”, “Uncertain”, or “Priya”.
              </p>
            </div>
          ) : (
            results.map((patient: Patient) => {
              const latestObs = patient.observations[patient.observations.length - 1];
              const riskBadge = getRiskTierBadge(patient.riskAssessment.tier);

              return (
                <div
                  key={patient.id}
                  className="p-3.5 rounded-xl bg-slate-50/60 border border-slate-200 hover:border-teal-500 hover:bg-white transition-all space-y-2.5 group shadow-2xs"
                >
                  {/* Top Line: ID, Name, State Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-white text-teal-900 px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
                        {patient.id}
                      </span>
                      <span className="font-bold text-sm text-slate-900">{patient.name}</span>
                      <span className="text-xs text-slate-500 font-mono">(Bed {patient.bedNumber})</span>
                    </div>

                    <span className={cn('text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border', riskBadge.bg, riskBadge.text, riskBadge.border)}>
                      {patient.riskAssessment.tier === 'CRITICAL_RED' ? 'RED' : patient.riskAssessment.tier === 'ESCALATE_AMBER' ? 'AMBER' : 'GREEN'}
                    </span>
                  </div>

                  {/* Vitals Summary Line */}
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-600 bg-white p-2 rounded-lg border border-slate-100">
                    <span>Loss: <strong className="text-rose-700">{latestObs?.bloodLoss.cumulativeLossMl || 0} mL</strong></span>
                    <span>HR: <strong className="text-slate-800">{latestObs?.vitals.heartRate || 0} bpm</strong></span>
                    <span>BP: <strong className="text-slate-800">{latestObs?.vitals.systolicBP}/{latestObs?.vitals.diastolicBP}</strong></span>
                    <span>SI: <strong className="text-teal-800">{patient.riskAssessment.shockIndex.toFixed(2)}</strong></span>
                  </div>

                  {/* Quick Action Navigation Buttons */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-mono text-slate-400">
                      {patient.deliveryTimestamp} · {patient.deliveryType}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleSelectPatient(patient.id, 'monitor')}
                        className="px-2.5 py-1 rounded bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Activity className="w-3 h-3 text-teal-700" />
                        <span>Trajectory</span>
                      </button>

                      <button
                        onClick={() => handleSelectPatient(patient.id, 'continuity')}
                        className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Passport</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchDialog;
