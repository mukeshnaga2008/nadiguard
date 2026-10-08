import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore, ClinicalRole } from '../stores/uiStore';
import { ShieldCheck, UserCheck, Stethoscope, HeartPulse, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeRole, setActiveRole } = useUIStore();

  const roles: { role: ClinicalRole; name: string; title: string; desc: string; icon: React.ReactNode }[] = [
    {
      role: 'STAFF_MIDWIFE',
      name: 'Sister S. Rao, RM',
      title: 'Bedside Staff Midwife',
      desc: 'Records real-time calibrated observations, palpates uterine tone, initiates primary uterotonic bundle.',
      icon: <HeartPulse className="w-5 h-5 text-teal-400" />
    },
    {
      role: 'TRIAGE_LEAD',
      name: 'Sister K. Patel, BSc(N)',
      title: 'Labour Ward Triage Lead',
      desc: 'Monitors unit-wide risk matrix, coordinates transfer beds, oversees rapid response mobilization.',
      icon: <UserCheck className="w-5 h-5 text-sky-400" />
    },
    {
      role: 'OBSTETRICIAN',
      name: 'Dr. Anita Mehta, MD (Obs)',
      title: 'Consultant Obstetrician',
      desc: 'Receives critical escalations, reviews explainability drivers, directs surgical and transfusion interventions.',
      icon: <Stethoscope className="w-5 h-5 text-indigo-400" />
    },
    {
      role: 'QUALITY_AUDITOR',
      name: 'Prof. R. Sengupta, MD (Perinatology)',
      title: 'Clinical Quality & Safety Auditor',
      desc: 'Inspects escalation debt metrics, counterfactual delay averted modeling, and protocol fidelity compliance.',
      icon: <FileSpreadsheet className="w-5 h-5 text-amber-400" />
    }
  ];

  const handleSelectRole = (role: ClinicalRole, name: string) => {
    setActiveRole(role, name);
    navigate('/command-center');
  };

  return (
    <div className="py-8 sm:py-16 max-w-3xl mx-auto flex flex-col items-center">
      <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/40 flex items-center justify-center text-teal-400 mb-4">
        <ShieldCheck className="w-6 h-6" />
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 text-center tracking-tight">
        Clinical Station Authentication
      </h1>
      <p className="text-xs sm:text-sm text-slate-400 text-center mt-1.5 max-w-md">
        Select a verified clinical role to explore role-calibrated views and permissions across the NadiGuard network.
      </p>

      {/* Role Switcher Cards */}
      <div className="w-full space-y-3 mt-8">
        {roles.map((r) => {
          const isSelected = activeRole === r.role;
          return (
            <div
              key={r.role}
              onClick={() => handleSelectRole(r.role, r.name)}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                isSelected
                  ? 'bg-slate-900 border-teal-500/60 shadow-md shadow-teal-950/20'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 flex-shrink-0">
                  {r.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-100">{r.title}</span>
                    <span className="text-[11px] font-mono text-teal-400">({r.name})</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {r.desc}
                  </p>
                </div>
              </div>

              <div className="flex-shrink-0">
                <Button size="sm" variant={isSelected ? 'primary' : 'outline'}>
                  <span>Access Station</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Direct Quick Launch */}
      <div className="mt-8 pt-6 border-t border-slate-800/80 w-full flex items-center justify-between text-xs text-slate-500">
        <span>Station ID: LABOUR-TRIAGE-NODE-01</span>
        <span>Local Offline Session Active</span>
      </div>
    </div>
  );
};
