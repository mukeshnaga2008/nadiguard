import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore, ClinicalRole } from '../stores/uiStore';
import {
  HeartPulse,
  ArrowLeft,
  User,
  Stethoscope,
  Send,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';

interface RoleCard {
  role: ClinicalRole;
  title: string;
  description: string;
  icon: React.ReactNode;
}

export const RoleSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeRole, setActiveRole } = useUIStore();
  const [selectedRole, setSelectedRole] = useState<ClinicalRole>(activeRole || 'CLINICAL_OBSERVER');

  const roleOptions: RoleCard[] = [
    {
      role: 'CLINICAL_OBSERVER',
      title: 'Clinical Observer',
      description: 'Monitor patients and enter observations',
      icon: <User className="w-5 h-5 text-sky-600" />
    },
    {
      role: 'CLINICAL_REVIEWER',
      title: 'Clinical Reviewer',
      description: 'Review trends and alerts',
      icon: <Stethoscope className="w-5 h-5 text-sky-600" />
    },
    {
      role: 'REFERRAL_COORDINATOR',
      title: 'Referral Coordinator',
      description: 'Manage escalations and referrals',
      icon: <Send className="w-5 h-5 text-sky-600" />
    },
    {
      role: 'QUALITY_SAFETY',
      title: 'Quality & Safety',
      description: 'View insights and quality metrics',
      icon: <ShieldCheck className="w-5 h-5 text-sky-600" />
    }
  ];

  const handleAccess = () => {
    const roleNames: Record<ClinicalRole, string> = {
      CLINICAL_OBSERVER: 'Sister Priya Sharma, RM (Clinical Observer)',
      CLINICAL_REVIEWER: 'Dr. Anita Mehta, MD (Clinical Reviewer)',
      REFERRAL_COORDINATOR: 'Sister K. Patel, BSc(N) (Referral Coordinator)',
      QUALITY_SAFETY: 'Prof. R. Sengupta, MD (Quality & Safety)'
    };
    setActiveRole(selectedRole, roleNames[selectedRole]);
    // Move to Step 3: Patient Details Entry
    navigate('/patient-intake');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ebf5fb] via-[#f3f8fd] to-[#ffffff] flex flex-col justify-between p-4 sm:p-6 lg:p-10 font-sans selection:bg-teal-500/20">
      
      {/* Top Header */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between pb-3">
        <span className="text-xs font-semibold text-slate-500">Clinical Role & Access</span>
        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            onClick={() => navigate('/')}
            className="text-slate-400 hover:text-slate-600"
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-md mx-auto my-auto space-y-3">
        
        {/* Title above Card */}
        <h2 className="text-xl font-bold text-[#0e2a47] tracking-tight text-left pl-1">
          Role & Access Selection
        </h2>

        {/* White Rounded Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 sm:p-8 relative">
          
          {/* Back Arrow Button */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="absolute top-6 left-6 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors"
            title="Go back to Sign In"
          >
            <ArrowLeft className="w-5 h-5 text-[#0e2a47]" />
          </button>

          {/* Centered Brand Emblem & Subtitle */}
          <div className="flex flex-col items-center text-center space-y-1.5 pt-1 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white shadow-md shadow-teal-500/20 mb-1">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="font-extrabold tracking-tight text-xl text-[#0e2a47]">
              NadiGuard AI
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Maternal Safety Intelligence
            </p>
            <h4 className="text-base font-bold text-[#0e2a47] pt-2">
              Choose your access
            </h4>
          </div>

          {/* 4 Role Selection Cards */}
          <div className="space-y-3">
            {roleOptions.map((option) => {
              const isSelected = selectedRole === option.role;
              return (
                <div
                  key={option.role}
                  onClick={() => setSelectedRole(option.role)}
                  className={cn(
                    'w-full flex items-center justify-between p-3.5 sm:p-4 rounded-xl cursor-pointer transition-all border text-left',
                    isSelected
                      ? 'border-2 border-sky-400 bg-sky-50/40 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50/50'
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors',
                        isSelected ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-600'
                      )}
                    >
                      {option.icon}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {option.title}
                      </div>
                      <div className="text-xs text-slate-500 font-normal">
                        {option.description}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={cn(
                      'w-4 h-4 flex-shrink-0 transition-colors',
                      isSelected ? 'text-sky-600' : 'text-slate-300'
                    )}
                  />
                </div>
              );
            })}
          </div>

          {/* Action Button: Access NadiGuard */}
          <button
            type="button"
            onClick={handleAccess}
            className="w-full mt-6 bg-[#102a43] hover:bg-[#0c1f35] active:bg-[#0a1829] text-white py-3 rounded-lg font-semibold text-sm transition-all shadow-md shadow-slate-900/10 flex items-center justify-center gap-2"
          >
            <span>Access NadiGuard</span>
          </button>

        </div>
      </div>

      {/* Bottom Footer */}
      <div className="w-full max-w-md mx-auto pt-6 text-center text-xs text-slate-400">
        Local-First Simulation · Research Prototype
      </div>

    </div>
  );
};
