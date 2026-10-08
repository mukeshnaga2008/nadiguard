import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore, ClinicalRole } from '../stores/uiStore';
import {
  HeartPulse,
  Eye,
  Stethoscope,
  Send,
  ShieldCheck,
  CheckCircle2,
  HardDrive,
  Cpu,
  UserCheck,
  ArrowRight,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

interface RoleOption {
  role: ClinicalRole;
  label: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeRole, setActiveRole } = useUIStore();
  const [selectedRole, setSelectedRole] = useState<ClinicalRole>('CLINICAL_OBSERVER');

  const roles: RoleOption[] = [
    {
      role: 'CLINICAL_OBSERVER',
      label: 'Clinical Observer',
      name: 'Sister S. Rao, RM',
      description: 'Records bedside vitals, quantitative blood loss, uterine tone, and triggers initial trajectory points.',
      icon: <Eye className="w-5 h-5 text-teal-400" />
    },
    {
      role: 'CLINICAL_REVIEWER',
      label: 'Clinical Reviewer',
      name: 'Dr. Anita Mehta, MD (Obs)',
      description: 'Evaluates rate-of-change trajectory alerts, inspects observable drivers, and leads emergency bundle escalation.',
      icon: <Stethoscope className="w-5 h-5 text-indigo-400" />
    },
    {
      role: 'REFERRAL_COORDINATOR',
      label: 'Referral Coordinator',
      name: 'Sister K. Patel, BSc(N)',
      description: 'Coordinates inter-facility transport, manages receiving facility beds, and emits cryptographic Continuity Passports.',
      icon: <Send className="w-5 h-5 text-sky-400" />
    },
    {
      role: 'QUALITY_SAFETY',
      label: 'Quality & Safety',
      name: 'Prof. R. Sengupta, MD (Perinatology)',
      description: 'Audits Escalation Debt trends, analyzes counterfactual response curves, and identifies system process gaps.',
      icon: <ShieldCheck className="w-5 h-5 text-amber-400" />
    }
  ];

  const handleEnterEnvironment = (roleToUse: ClinicalRole = selectedRole) => {
    const roleObj = roles.find((r) => r.role === roleToUse) || roles[0];
    setActiveRole(roleToUse, `${roleObj.name} (${roleObj.label})`);
    navigate('/command-center');
  };

  return (
    <div className="py-8 sm:py-14 max-w-4xl mx-auto flex flex-col items-center px-4 space-y-10 selection:bg-teal-500/30">
      
      {/* 1. Header Emblem & Title */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-500/10 border border-teal-500/40 text-teal-400 shadow-xl shadow-teal-950/40 mx-auto">
          <HeartPulse className="w-7 h-7 animate-pulse" />
        </div>

        <div>
          <span className="text-[10px] font-mono font-bold tracking-widest text-teal-400 uppercase bg-teal-500/10 px-2.5 py-0.5 rounded border border-teal-500/30">
            SIMULATED LOCAL AUTHENTICATION
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-100 mt-2 font-display">
            ACCESS NADIGUARD
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mt-1 font-mono">
            Choose your clinical role to evaluate role-tailored safety monitoring and escalation tracking.
          </p>
        </div>
      </div>

      {/* 2. Role Choices Cards (4 Roles from Section 16) */}
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
          <span>SELECT DEMO CLINICAL ROLE:</span>
          <span className="text-teal-400">4 Simulation Profiles Available</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {roles.map((r) => {
            const isSelected = selectedRole === r.role;
            return (
              <div
                key={r.role}
                onClick={() => setSelectedRole(r.role)}
                className={cn(
                  'p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 text-left',
                  isSelected
                    ? 'bg-slate-900 border-teal-500/80 shadow-lg shadow-teal-950/40 ring-1 ring-teal-500/50'
                    : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex-shrink-0">
                    {r.icon}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100">{r.label}</span>
                      {isSelected && (
                        <span className="text-[10px] font-mono bg-teal-500/20 text-teal-300 px-1.5 py-0.2 rounded border border-teal-500/40 font-bold">
                          SELECTED
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-teal-300">{r.name}</div>
                    <p className="text-xs text-slate-400 leading-relaxed pt-1">
                      {r.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] font-mono text-slate-500">
                  <span>Role Key: {r.role}</span>
                  <span className={isSelected ? 'text-teal-400 font-bold' : 'text-slate-500'}>
                    {isSelected ? 'Ready to Enter' : 'Click to Select'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Primary & Secondary Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md pt-2">
        <Button
          size="lg"
          variant="primary"
          onClick={() => handleEnterEnvironment(selectedRole)}
          className="w-full text-xs sm:text-sm font-bold uppercase tracking-wider py-3 shadow-xl shadow-teal-950/50"
        >
          <span>ENTER DEMO ENVIRONMENT</span>
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>

        <Button
          size="lg"
          variant="clinical"
          onClick={() => handleEnterEnvironment('CLINICAL_OBSERVER')}
          className="w-full text-xs sm:text-sm font-semibold py-3 border-slate-700 hover:border-slate-500"
        >
          <span>CONTINUE AS DEMO USER</span>
        </Button>
      </div>

      {/* 4. Trust Cards (LOCAL-FIRST, EXPLAINABLE, HUMAN-IN-THE-LOOP) */}
      <div className="w-full space-y-2 pt-4">
        <div className="text-center text-[10px] font-mono tracking-wider text-slate-500 uppercase">
          FOUNDATIONAL SAFETY GUARANTEES
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="inline-flex p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <HardDrive className="w-4 h-4" />
            </div>
            <div className="font-mono text-xs font-bold text-slate-100 uppercase tracking-wide">
              LOCAL-FIRST
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              100% Client-side browser execution. Works completely offline without cloud API dependency.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="inline-flex p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="font-mono text-xs font-bold text-slate-100 uppercase tracking-wide">
              EXPLAINABLE
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Deterministic causal attribution. All risk signals derive from observable hemodynamic features.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="inline-flex p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="font-mono text-xs font-bold text-slate-100 uppercase tracking-wide">
              HUMAN-IN-THE-LOOP
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Designed as clinical decision support. Requires licensed human clinician confirmation at every step.
            </p>
          </div>
        </div>
      </div>

      {/* 5. Safety Statement (Section 16 Exact Requirement) */}
      <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-center max-w-xl w-full space-y-1.5">
        <div className="flex items-center justify-center gap-1.5 text-amber-400 text-xs font-mono font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>RESEARCH & DEMONSTRATION NOTICE</span>
        </div>
        <p className="text-xs text-amber-200/90 leading-relaxed font-sans font-medium">
          “This environment contains synthetic demonstration data and must not be used for clinical decision-making.”
        </p>
      </div>

    </div>
  );
};

export default LoginPage;
