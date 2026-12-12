import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../stores/uiStore';
import { useAuthStore } from '../stores/authStore';
import { usePatientStore } from '../stores/patientStore';
import { X, User, ArrowRight, Check } from 'lucide-react';

interface GoogleAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const GoogleAccountModal: React.FC<GoogleAccountModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const navigate = useNavigate();
  const { setActiveRole, login } = useUIStore();
  const { signInWithGoogleAccount } = useAuthStore();
  const { loadUserDataForEmail } = usePatientStore();

  const [view, setView] = useState<'CHOOSE_ACCOUNT' | 'ENTER_CUSTOM' | 'SIGNING_IN'>('CHOOSE_ACCOUNT');
  const [customEmail, setCustomEmail] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  if (!isOpen) return null;

  const accounts = [
    {
      name: 'Sister Priya Sharma, RM',
      email: 'priya.sharma.maternity@gmail.com',
      avatarBg: 'bg-blue-600',
      initials: 'P',
      role: 'CLINICAL_OBSERVER' as const,
      roleTitle: 'Sister Priya Sharma, RM (Clinical Observer)'
    },
    {
      name: 'Dr. Anita Mehta, MD (Obs)',
      email: 'anita.mehta.obs@hospital.org',
      avatarBg: 'bg-purple-600',
      initials: 'A',
      role: 'CLINICAL_REVIEWER' as const,
      roleTitle: 'Dr. Anita Mehta, MD (Clinical Reviewer)'
    },
    {
      name: 'Sister K. Patel, BSc(N)',
      email: 'k.patel.referrals@gmail.com',
      avatarBg: 'bg-emerald-600',
      initials: 'K',
      role: 'REFERRAL_COORDINATOR' as const,
      roleTitle: 'Sister K. Patel, BSc(N) (Referral Coordinator)'
    }
  ];

  const handleSelectAccount = (account: typeof accounts[0]) => {
    setSelectedUser(account.name);
    setView('SIGNING_IN');
    setTimeout(() => {
      signInWithGoogleAccount({
        name: account.name,
        email: account.email,
        role: account.role,
        facility: 'St. Mary’s Maternity Hospital · Ward 3'
      });
      login({
        name: account.name,
        nurseName: account.name.includes('Sister') ? account.name : 'Sister S. Rao, RM',
        email: account.email,
        role: account.role,
        facility: 'St. Mary’s Maternity Hospital · Ward 3'
      });
      loadUserDataForEmail(account.email);
      setActiveRole(account.role, account.roleTitle);
      onSuccess();
    }, 1000);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail) return;
    setSelectedUser(customEmail);
    setView('SIGNING_IN');
    setTimeout(() => {
      const parsedName = customEmail.split('@')[0].replace(/[._]/g, ' ');
      const capName = parsedName.charAt(0).toUpperCase() + parsedName.slice(1);
      const nurseTitle = capName.includes('Sister') ? capName : `Sister ${capName}, RM`;

      signInWithGoogleAccount({
        name: capName,
        email: customEmail,
        role: 'CLINICAL_OBSERVER',
        facility: 'St. Mary’s Maternity Hospital · Ward 3'
      });
      login({
        name: capName,
        nurseName: nurseTitle,
        email: customEmail,
        role: 'CLINICAL_OBSERVER',
        facility: 'St. Mary’s Maternity Hospital · Ward 3'
      });
      loadUserDataForEmail(customEmail);
      setActiveRole('CLINICAL_OBSERVER', `${capName} (Clinical Observer)`);
      onSuccess();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Google Header */}
        <div className="p-8 pb-4 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Google Logo SVG */}
          <div className="flex justify-center mb-4">
            <svg className="w-10 h-10" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
          </div>

          <h2 className="text-2xl font-normal text-slate-800">
            Sign in with Google
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            to continue to <span className="font-semibold text-teal-800">NadiGuard AI</span>
          </p>
        </div>

        {/* Content Views */}
        <div className="px-8 pb-8 pt-2">
          
          {/* VIEW 1: CHOOSE ACCOUNT */}
          {view === 'CHOOSE_ACCOUNT' && (
            <div className="space-y-2">
              <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                {accounts.map((acc) => (
                  <button
                    key={acc.email}
                    onClick={() => handleSelectAccount(acc)}
                    className="w-full py-3.5 px-3 flex items-center gap-3.5 hover:bg-slate-50 transition-colors text-left group"
                  >
                    <div
                      className={`w-9 h-9 rounded-full ${acc.avatarBg} text-white flex items-center justify-center font-medium text-sm flex-shrink-0 shadow-xs`}
                    >
                      {acc.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                        {acc.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {acc.email}
                      </div>
                    </div>
                  </button>
                ))}

                {/* Option: Use another account */}
                <button
                  onClick={() => setView('ENTER_CUSTOM')}
                  className="w-full py-3.5 px-3 flex items-center gap-3.5 hover:bg-slate-50 transition-colors text-left group"
                >
                  <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-medium text-slate-700 group-hover:text-blue-600 transition-colors">
                    Use another account
                  </div>
                </button>
              </div>

              <div className="pt-4 text-xs text-slate-500 leading-relaxed text-left">
                To continue, Google will share your name, email address, language preference, and profile picture with NadiGuard AI.
              </div>
            </div>
          )}

          {/* VIEW 2: ENTER CUSTOM EMAIL */}
          {view === 'ENTER_CUSTOM' && (
            <form onSubmit={handleCustomSubmit} className="space-y-5 text-left">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Email or phone
                </label>
                <input
                  type="email"
                  required
                  autoFocus
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  placeholder="Enter your Gmail or hospital email"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setView('CHOOSE_ACCOUNT')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  ← Choose from list
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  Next
                </button>
              </div>
            </form>
          )}

          {/* VIEW 3: SIGNING IN PROGRESS */}
          {view === 'SIGNING_IN' && (
            <div className="py-8 flex flex-col items-center justify-center space-y-4 text-center">
              <div className="w-12 h-12 rounded-full border-3 border-blue-600 border-t-transparent animate-spin" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-800">
                  Signing in to NadiGuard AI...
                </div>
                <div className="text-xs text-slate-500">
                  Authenticating as <span className="font-semibold text-slate-700">{selectedUser}</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-8 py-3.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>English (United States)</span>
          <div className="flex items-center gap-3">
            <span>Help</span>
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>

      </div>
    </div>
  );
};
